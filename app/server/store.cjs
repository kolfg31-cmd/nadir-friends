'use strict'
const fs=require('node:fs'),path=require('node:path')
const {randomBytes}=require('node:crypto')
const {requireThat,Denied,banned,validUid}=require('./accounts.cjs')
const page=fs.readFileSync(path.join(__dirname,'topup.html'))
const defaultPacks=[{credits:100,rub:99},{credits:550,rub:449},{credits:1200,rub:899}]
const positive=n=>Number.isSafeInteger(n)&&n>=1&&n<=1000000
function createShop(db,options,notify){
 const card=String(options.card||'').replace(/[ -]/g,'')
 const packages=options.packages??defaultPacks
 requireThat(Array.isArray(packages)&&packages.length>0&&packages.length<=9&&packages.every(p=>positive(p?.credits)&&positive(p?.rub)),'Проверь NADIR_PACKAGES')
 requireThat(!card||/^\d{12,19}$/.test(card),'Проверь NADIR_TRANSFER_CARD')
 const enabled=!!card
 const catalog=packages.map(({credits,rub})=>({id:credits+'-'+rub,credits,rub}))
 const fire=db.fire,orders=fire?.collection('topups')
 let total=0
 const count=()=>total
 async function recount(){
  if(!fire)return
  total=(await orders.where('state','==','pending').count().get()).data().count
  notify()
 }
 if(enabled)recount().catch(e=>console.error('Topup count',e.code))
 const limits=new Map()
 function limit(req){
  const addr=req.socket.remoteAddress,now=Date.now()
  if(limits.size>2048)for(const [ip,b] of limits)if(b.until<=now)limits.delete(ip)
  const bucket=limits.get(addr)
  if(!bucket||bucket.until<=now)limits.set(addr,{until:now+60000,n:1})
  else requireThat(++bucket.n<=90,'Слишком много запросов. Подожди минуту.')
 }
 async function prepare(d){
  requireThat(enabled,'Владелец сервера ещё не подключил переводы.')
  const pack=catalog.find(p=>p.id===d.pack)
  requireThat(pack,'Пакет изменился. Обнови страницу.')
  const player=validUid(d.player)&&await db.lookup(d.player,true)
  requireThat(player&&!banned(player),'Проверь UID постоянного профиля.')
  const ticket=randomBytes(24).toString('hex'),id='ND-'+randomBytes(6).toString('hex').toUpperCase()
  const limit=fire.collection('topupLimits').doc(player.id)
  await fire.runTransaction(async tx=>{
   const row=await tx.get(limit),now=Date.now(),recent=(row.data()?.recent||[]).filter(t=>t>now-3600000)
   requireThat(recent.length<8,'Проверь предыдущую заявку.')
   tx.set(limit,{recent:[...recent,now]})
   tx.create(orders.doc(id),{ticket,player:player.id,name:player.name,credits:pack.credits,rub:pack.rub,state:'draft',created:now})
  })
  return {id,ticket,card,credits:pack.credits,rub:pack.rub,state:'draft'}
 }
 async function lookup(d,submit){
  requireThat(enabled&&typeof d.ticket==='string'&&/^[a-f0-9]{48}$/.test(d.ticket))
  const row=(await orders.where('ticket','==',d.ticket).limit(1).get()).docs[0]
  requireThat(row,'Заявка не найдена')
  const result=await fire.runTransaction(async tx=>{
   const {credits,rub,state}= (await tx.get(row.ref)).data()
   if(submit&&state==='draft'){
    requireThat(d.ack===true,'Подтверди отправку заявки.')
    tx.update(row.ref,{state:'pending',submitted:Date.now()})
    return {id:row.id,credits,rub,state:'pending'}
   }
   return {id:row.id,credits,rub,state,...(state==='draft'?{card}:{})}
  })
  if(submit)await recount()
  return result
 }
 async function list(){
  if(!fire)return {count:0,rows:[]}
  const pending=await orders.where('state','==','pending').limit(100).get()
  const done=await orders.orderBy('decided','desc').limit(20).get()
  const rows=[...pending.docs,...done.docs].map(s=>{const {ticket,...data}=s.data();return {id:s.id,...data}})
  await recount()
  return {count:count(),rows}
 }
 async function review(actor,d){
  requireThat(fire&&actor&&(actor.admin||actor.developer)&&!banned(actor))
  requireThat(typeof d.order==='string'&&/^ND-[A-F0-9]{12}$/.test(d.order)&&typeof d.approve==='boolean','Некорректная заявка')
  const receipt=d.approve?String(d.receipt||'').trim().toUpperCase():null
  if(d.approve)requireThat(/^[A-Z0-9_-]{4,48}$/.test(receipt),'Укажи уникальную метку перевода от 4 до 48 знаков')
  const result=await fire.runTransaction(async tx=>{
   const ref=orders.doc(d.order),row=(await tx.get(ref)).data()
   requireThat(row?.state==='pending','Заявка уже обработана либо не отправлена')
   requireThat(row.player!==actor.id,'Свою заявку должен проверить другой администратор')
   const staff=(await tx.get(fire.collection('users').doc(actor.id))).data()
   requireThat(['admin','developer'].includes(staff?.role)&&!staff.isBanned)
   if(d.approve){
    const ledger=fire.collection('receipts').doc('r-'+receipt),user=fire.collection('users').doc(row.player)
    requireThat(!(await tx.get(ledger)).exists,'Этот перевод уже учтён')
    requireThat(d.rub===row.rub&&d.credits===row.credits,'Сумма изменилась. Обнови список.')
    const balance=(await tx.get(user)).get('balance')+row.credits
    requireThat(Number.isSafeInteger(balance),'Проверь баланс')
    tx.create(ledger,{order:d.order});tx.update(user,{balance})
   }
   const state=d.approve?'credited':'rejected'
   tx.update(ref,{state,decided:Date.now(),reviewer:actor.id,receipt})
   return {player:row.player,state}
  })
  db.log(actor.id,'topup.'+result.state,result.player,d.order)
  await db.update(result.player,()=>{})
  await recount()
  return result
 }
 async function handle(req,res,endpoint){
  const json=(data,status=200)=>{
   res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'})
   res.end(JSON.stringify(data))
  }
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('X-Frame-Options','DENY')
  try{
   if(req.method==='GET'&&(endpoint==='/topup'||endpoint==='/topup/')){
    res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
    res.setHeader('Content-Type','text/html; charset=utf-8')
    return res.end(page)
   }
   if(req.method==='GET'&&endpoint==='/shop/catalog')return json({enabled,packages:catalog})
   if(req.method!=='POST'||!['/shop/prepare','/shop/report','/shop/status'].includes(endpoint))return json({error:'Нет такого адреса'},404)
   requireThat(req.headers['content-type']?.split(';')[0]==='application/json'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'),'Неверный формат запроса')
   limit(req)
   const chunks=[];let size=0
   for await(const buf of req){size+=buf.length;requireThat(size<2048,'Запрос слишком длинный');chunks.push(buf)}
   const data=JSON.parse(Buffer.concat(chunks).toString('utf8'))
   requireThat(data&&typeof data==='object'&&!Array.isArray(data),'Проверь запрос')
   return json(await (endpoint==='/shop/prepare'?prepare(data):lookup(data,endpoint==='/shop/report')))
  }catch(e){
   if(!res.headersSent)json({error:e instanceof Denied?e.message:'Не удалось обработать запрос. Попробуй ещё раз.'},e instanceof Denied||e instanceof SyntaxError?400:500)
  }
 }
 return {enabled,count,list,review,handle}
}
module.exports={createShop}
