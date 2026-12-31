'use strict'
const {createHash}=require('node:crypto')
const {Denied,requireThat,banned,ownerMail,syncStyles}=require('./accounts.cjs')
const {eligible,deliverProduct}=require('./products.cjs')
const {paymentUrl}=require('./tbank.cjs')
const hash=s=>createHash('sha256').update(s).digest('hex')
const finalFailure=new Set(['REJECTED','CANCELED','REVERSED','DEADLINE_EXPIRED'])
const waiting=new Set(['creating','awaiting'])
const skin=p=>p?.kind==='finish'||p?.kind==='agent'
function identity(ticket){
 requireThat(typeof ticket==='string'&&/^[a-f0-9]{48}$/.test(ticket),'Не найден ключ заказа')
 const digest=hash(ticket)
 return {id:'NS-'+digest.slice(0,24),digest}
}
function present(row){
 const {id,state,title,sku,gameId,name,rub,expires}=row
 const result={id,state,title,sku,gameId,name,rub,expires}
 if(state==='awaiting'&&Date.now()<expires&&row.url)result.url=paymentUrl(row.url)
 return result
}
function skinOrders(db,bank,items,push){
 const fire=db.fire,orders=fire.collection('skinOrders'),locks=fire.collection('skinReservations')
 const reservations=row=>locks.doc(hash(row.player+'|'+row.sku))
 const inflight=new Map()
 async function recipient(value){
  const p=await db.byGameId(value)
  requireThat(p&&!banned(p)&&p.email,'Проверь восьмизначный ID из профиля игры.')
  requireThat(p.email!==ownerMail,'У владельца уже открыты все скины.')
  return {gameId:p.gameId,name:p.name}
 }
 async function checkout(d){
  const pack=items.find(p=>p.id===d.pack&&skin(p)&&p.rub)
  requireThat(pack&&pack.rub===d.rub,'Выбери скин заново и проверь актуальную цену.')
  const {id,digest}=identity(d.ticket),ref=orders.doc(id)
  const buyer=await db.byGameId(d.player)
  requireThat(buyer&&!banned(buyer)&&buyer.email&&buyer.email!==ownerMail,'Проверь получателя.')
  const now=Date.now(),row={id,digest,player:buyer.id,gameId:buyer.gameId,name:buyer.name,
   sku:pack.id,title:pack.name+' · '+pack.grade,rub:pack.rub,created:now,expires:now+30*60000,state:'creating'}
  const lock=reservations(row)
  const existing=await fire.runTransaction(async tx=>{
   const prior=(await tx.get(ref)).data()
   if(prior){
    requireThat(prior.digest===digest&&prior.player===buyer.id&&prior.sku===pack.id&&prior.rub===pack.rub,'Состав заказа изменился.')
    return prior
   }
   const user=(await tx.get(fire.collection('users').doc(buyer.id))).data()
   requireThat(user&&user.gameId===row.gameId&&user.nickname===row.name&&row.name===d.name&&!user.isBanned&&user.email!==ownerMail,'Профиль изменился. Проверь ID ещё раз.')
   eligible({...user,developer:user.role==='developer'},pack)
   const active=(await tx.get(lock)).data()
   if(active){
    const older=(await tx.get(orders.doc(active.id))).data()
    requireThat(older?.state==='creating'&&older.created<now-120000,'На этот скин уже есть заказ. Проверь его статус или дождись окончания срока оплаты.')
   }
   const limit=fire.collection('skinLimits').doc(buyer.id)
   const recent=((await tx.get(limit)).data()?.recent||[]).filter(ts=>ts>now-3600000)
   requireThat(recent.length<12,'Слишком много заказов. Попробуй позже.')
   if(active)tx.update(orders.doc(active.id),{state:'cancelled',decided:now})
   tx.set(limit,{recent:[...recent,now]})
   tx.create(ref,row)
   tx.set(lock,{id})
   return null
  })
  if(existing)return present(existing)
  // Never perform external operations in a retryable Firestore transaction.
  let invoice
  try{invoice=await bank.init(row)}catch{
   await fire.runTransaction(async tx=>{
    const current=(await tx.get(ref)).data(),reservation=(await tx.get(lock)).data()
    if(current.state!=='creating')return
    tx.update(ref,{state:'cancelled',decided:Date.now()})
    if(reservation?.id===id)tx.delete(lock)
   })
   return present({...row,state:'cancelled'})
  }
  const next={...invoice,state:'awaiting',nextCheck:Date.now()+60000}
  await fire.runTransaction(async tx=>{
   requireThat((await tx.get(ref)).get('state')==='creating'&&(await tx.get(lock)).get('id')===id,'Заказ уже закрыт')
   tx.update(ref,next)
  })
  return present({...row,...next})
 }
 async function reconcile(order){
  const status=await bank.status(order)
  const ref=orders.doc(order.id)
  const result=await fire.runTransaction(async tx=>{
   const current=(await tx.get(ref)).data()
   requireThat(current&&current.paymentId===order.paymentId&&current.rub===order.rub&&current.sku===order.sku&&current.player===order.player&&current.gameId===order.gameId)
   const confirmed=status==='CONFIRMED',refund=status==='REFUNDED',partial=status==='PARTIAL_REFUNDED'
   const updated={checked:Date.now(),bankStatus:status}
   const wasCredited=current.state==='credited'||current.state==='partial'
   if(current.state==='refunded'||current.state==='review'||wasCredited&&!refund&&!partial)return current
   if(!confirmed&&!refund&&!partial&&!finalFailure.has(status)){
    if(current.state==='awaiting')tx.update(ref,{...updated,nextCheck:Date.now()+180000})
    return {...current,...updated}
   }
   const lock=reservations(current)
   const reservation=(await tx.get(lock)).data()
   const user=fire.collection('users').doc(current.player)
   const doc=(await tx.get(user)).data()
   const mapping=(await tx.get(fire.collection('playerIds').doc(current.gameId))).data()
   const receipt=fire.collection('skinReceipts').doc('tb-'+current.paymentId)
   const ledger=(await tx.get(receipt)).data()
   const valid=doc&&doc.gameId===current.gameId&&mapping?.uid===current.player
   let state='cancelled'
   if(confirmed){
    // A changed identity, a competing payment or a mismatched reservation requires review.
    state='review'
    if(valid&&!ledger&&reservation?.id===current.id&&current.state==='awaiting'&&!doc.purchasedStyles?.[current.sku]&&doc.email!==ownerMail){
     let change
     try{change=deliverProduct(doc,current.sku)}catch(e){if(!(e instanceof Denied))throw e}
     if(change){
      tx.update(user,change)
      tx.create(receipt,{order:current.id,sku:current.sku,player:current.player,at:updated.checked})
      state='credited'
     }
    }
   }else if(refund){
    state='refunded'
    if(wasCredited){
     if(!valid||ledger?.order!==current.id)state='review'
     else{
      const purchasedStyles={...doc.purchasedStyles}
      delete purchasedStyles[current.sku]
      const p=syncStyles({...doc,purchasedStyles,developer:doc.role==='developer'})
      const {inventory,skin,finishes,agentQuality,finishQuality}=p
      tx.update(user,{purchasedStyles,inventory,skin,finishes,agentQuality,finishQuality})
      tx.update(receipt,{refunded:updated.checked})
     }
    }
   }else if(partial)state=wasCredited?'partial':'review'
   if(reservation?.id===current.id&&state!=='review')tx.delete(lock)
   const changes={...updated,state,decided:updated.checked,url:null,nextCheck:null}
   tx.update(ref,changes)
   return {...current,...changes}
  })
  if(['credited','refunded'].includes(result.state)){
   const player=await db.update(result.player,()=>{})
   push(player)
  }
  return result
 }
 function check(order){
  if(!inflight.has(order.id))inflight.set(order.id,reconcile(order).finally(()=>inflight.delete(order.id)))
  return inflight.get(order.id)
 }
 async function status(d){
  const {id,digest}=identity(d.ticket)
  let row=(await orders.doc(id).get()).data()
  requireThat(row&&row.digest===digest,'Заказ не найден')
  if(row.state==='creating'&&row.created<Date.now()-120000){
   row=await fire.runTransaction(async tx=>{
    const ref=orders.doc(id)
    const current=(await tx.get(ref)).data(),lock=reservations(current)
    if(current.state!=='creating')return current
    if((await tx.get(lock)).get('id')===id)tx.delete(lock)
    tx.update(ref,{state:'cancelled',decided:Date.now()})
    return {...current,state:'cancelled'}
   })
  }
  if(row.state==='awaiting'&&(!row.checked||row.checked<Date.now()-8000)){
   try{row=await check(row)}catch{return {...present(row),url:undefined,delayed:true}}
  }
  return present(row)
 }
 async function notify(data){
  bank.verify(data)
  const row=(await orders.doc(data.OrderId).get()).data()
  if(!row||row.state==='creating')throw Error('Retry notification')
  requireThat(bank.matches(row,data),'Сумма или платёж не совпадают')
  if(row.state==='refunded')return
  // A notification only prompts an authenticated status query, never a grant by itself.
  if(row.state==='credited'&&data.Status==='CONFIRMED')return
  if(!waiting.has(row.state)&&!['CONFIRMED','REFUNDED','PARTIAL_REFUNDED'].includes(data.Status))return
  if(inflight.has(row.id))await inflight.get(row.id)
  const saved=await check(row)
  if((data.Status==='CONFIRMED'&&waiting.has(saved.state))||(data.Status==='REFUNDED'&&!['review','refunded'].includes(saved.state)))throw Error('Status not final')
 }
 // Recover missed notifications even when the browser is closed or the process restarted.
 let recovering
 async function sweep(){
  const due=await orders.where('nextCheck','>',0).where('nextCheck','<=',Date.now()).limit(12).get()
  for(const doc of due.docs){
   const row=doc.data()
   if(row.state==='awaiting')await check(row).catch(()=>fire.runTransaction(async tx=>{
    if((await tx.get(doc.ref)).get('state')==='awaiting')tx.update(doc.ref,{nextCheck:Date.now()+300000})
   }))
  }
 }
 const timer=setInterval(()=>{
  if(!recovering)recovering=sweep().catch(()=>console.warn('Skin payment check deferred')).finally(()=>{recovering=null})
 },60000)
 timer.unref()
 return {recipient,checkout,status,notify,sweep,async close(){
  clearInterval(timer);await recovering;await Promise.allSettled([...inflight.values()])
 }}
}
module.exports={skinOrders,skin}
