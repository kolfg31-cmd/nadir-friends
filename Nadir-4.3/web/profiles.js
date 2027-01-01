// Inserted inside NadirWebArena. Credentials stay in the Firebase SDK.
const userDoc=id=>F.doc(store,'users',id)
const gearDoc=id=>F.doc(store,'users',id,'settings','gear')
const arenaDoc=id=>F.doc(store,'arenaGear',id)
const indices=n=>Array.from({length:n},(_,i)=>i)
const stock=(list,n)=>indices(n).map(i=>Number.isSafeInteger(list?.[i])?clamp(list[i],0,999):0)
const grants=(role,inventory)=>({role,guns:inventory.guns,variants:inventory.variants})
const supplyPacks=[[2,1,0,0,0],[0,0,2,2,0],[0,1,0,0,2]]
function inventoryOf(doc,owner=false){
 const old=doc.inventory||{},items=stock(old.items,5),cases=stock(old.cases,3)
 const variants=[]
 function styles(kind,n){
  const list=[0]
  for(let i=1;i<n;i++)for(let q=0;q<5;q++){
   const k=kind+'-'+i,sku=k+'-q'+q
   if(owner||old.variants?.includes(sku)||doc.purchasedStyles?.[sku]===true||(q===4&&doc.purchasedStyles?.[k]===true)){
    variants.push(sku)
    if(!list.includes(i))list.push(i)
   }
  }
  return list
 }
 const available=indices(guns.length).filter(i=>owner||old.guns?.includes(i))
 return {items,cases:cases.map(n=>owner?Math.max(1,n):n),guns:available,agents:styles('agent',skins.length),skins:styles('finish',gunFinishes.length),variants}
}
function validLook(data,inventory){
 const variants=inventory.variants||[]
 const choose=(kind,i,q)=>{
  if(!Number.isInteger(i)||i<=0||i>=(kind==='agent'?skins.length:gunFinishes.length))return [0,4]
  const owns=value=>Number.isInteger(value)&&value>=0&&value<=4&&variants.includes(kind+'-'+i+'-q'+value)
  if(owns(q))return [i,q]
  for(let n=4;n>=0;n--)if(owns(n))return [i,n]
  return [0,4]
 }
 const [skin,agentQuality]=choose('agent',data.skin,data.agentQuality)
 const all=guns.map((_,i)=>choose('finish',data.finishes?.[i],data.finishQuality?.[i]))
 return {skin,agentQuality,finishes:all.map(a=>a[0]),finishQuality:all.map(a=>a[1])}
}
async function loadPlayer(user,snap,record,look){
 const id=user.uid,doc=snap.data()||{}
 // Only the verified owner can read this path, even if it is empty.
 // Never infer privileges from client settings, profile names or the email field.
 let owner=false
 try{await F.getDoc(F.doc(store,'webAccess','owner'));owner=true}
 catch(e){if(e.code!=='permission-denied')throw e}
 const role=owner?'developer':verifiedRole(user,doc)
 const inventory=inventoryOf(doc,owner)
 if(!owner&&role==='developer'){
  inventory.guns=indices(guns.length)
  await F.setDoc(arenaDoc(id),grants(role,inventory))
 }
 const name=clean(record.nickname).slice(0,16)||'Пилот'
 const registration={uid:id,email:user.email,nickname:name,avatar:record.avatar,role,isAdmin:false}
 if(owner){
  await F.runTransaction(store,async tx=>{
   const live=(await tx.get(userDoc(id))).data()||{}
   const full=inventoryOf(live,true)
   Object.assign(inventory,full)
   if(live.role!=='developer'||live.email!==user.email||JSON.stringify(live.inventory)!==JSON.stringify(full)){
    tx.set(userDoc(id),{...(!live.uid?registration:{}),email:user.email,role,isAdmin:false,inventory:full},{merge:true})
   }
   tx.set(arenaDoc(id),grants(role,full))
  })
 }else if(!snap.exists()){
  await F.runTransaction(store,async tx=>{
   if(!(await tx.get(userDoc(id))).exists())tx.set(userDoc(id),registration)
  })
 }
 return {id,name,avatar:record.avatar,role,isAdmin:role==='admin',owner,inventory,ref:localRef,email:user.email,gameId:doc.gameId||'',
  google:user.providerData.some(p=>p.providerId==='google.com'),credits:doc.balance||0,
  stats:read('soloStats',doc.stats||{played:0,wins:0,kills:0,deaths:0}),friends:[],invite:null,
  early:role==='developer'?Object.keys(modes).filter(k=>modes[k].experimental):[],...validLook(look||doc,inventory)}
}
function equip(player,info,load=false){
 if(!info||player.bot)return
 player.skin=info.skin;player.finishes=info.finishes;player.agentQuality=info.agentQuality
 player.finishQuality=info.finishQuality;player.badge=info.role
 if(load)player.arenaEquipped=true
 if(info.role==='developer'){
  if(load||!player.developerKit)developerLoadout(player)
  if(player.mode==='lab'&&load)player.items.fill(8)
  return
 }
 if(player.developerKit)developerLoadout(player,false)
 if(!load||player.mode==='race')return
 for(const i of info.inventory.guns){
  if(!guns[i]||!Number.isInteger(i))continue
  if(!player.owned.includes(i))player.owned.push(i)
  player.rounds[i]=guns[i].mag;player.reserve[i]=Math.max(player.reserve[i],guns[i].mag*3)
 }

}
function framePlayer(p,now){
 return {...snapshot(p,now),badge:p.badge,flying:!!p.flying,god:!!p.god,infinite:!!p.infinite}
}
async function issueSupplies(){
 const p=players.find(q=>q.id===clientId),current=pilot
 if(!p||!current.inventory.items.some(Boolean)||['race','lab'].includes(match.mode))return
 try{
  const items=await F.runTransaction(store,async tx=>{
   const ref=userDoc(current.id),doc=(await tx.get(ref)).data()
   const items=doc?.inventory?.items
   if(!items?.some(Boolean)||!players.includes(p)||!p.hp)return null
   tx.update(ref,{'inventory.items':[0,0,0,0,0]})
   return items
  })
  if(!items||pilot!==current)return
  current.inventory.items.fill(0)
  if(players.includes(p)&&p.hp)items.forEach((v,i)=>p.items[i]+=v)
  renderProfile()
 }catch{tip('Не удалось получить припасы. Они остались на складе.')}
}
function summary(id,data,record){
 return {id,name:record?.nickname||data.webName||data.nickname||'Пилот',role:data.role||'player',
  email:data.email||'',gameId:data.gameId||'',avatar:data.avatar||0,isAdmin:data.role==='admin',banEnd:data.banEnd||0,
  ban:data.isBanned&&(!data.banEnd||data.banEnd>Date.now())?'Блокировка · '+data.reason:null}
}
async function findUser(target){
 if(!target)throw Error('Введи игровой ID, UID, почту или ник')
 if(target===session.uid||target===pilot.name)return summary(pilot.id,pilot,{nickname:pilot.name})
 let doc
 if(/^[a-zA-Z0-9_-]{1,128}$/.test(target)){
  const direct=await F.getDoc(userDoc(target))
  if(direct.exists())doc=direct
 }
 if(!doc){
  const field=/^[1-9]\d{7}$/.test(target)?'gameId':target.includes('@')?'email':'nickname'
  const fieldValue=field==='email'?target.toLowerCase():target
  let docs=(await F.getDocs(F.query(F.collection(store,'users'),F.where(field,'==',fieldValue),F.limit(2)))).docs
  if(field==='nickname'){
   const renamed=(await F.getDocs(F.query(F.collection(store,'users'),F.where('webName','==',target),F.limit(2)))).docs
   docs=renamed.concat(docs.filter(d=>!d.data().webName))
  }
  if(docs.length>1)throw Error('Несколько совпадений. Введи UID или почту.')
  doc=docs[0]
 }
 if(!doc?.exists())throw Error('Профиль не найден. Попроси игрока войти в обновлённую игру.')
 const record=(await F.getDoc(settings(doc.id))).data()
 if(record&&record.nickname!==target&&doc.data().nickname===target)throw Error('Ник изменился. Используй ID или почту.')
 return summary(doc.id,doc.data(),record)
}
async function editPlayer(op,d){
 const id=d.target
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(id))throw Error('Проверь UID')
 const result=await F.runTransaction(store,async tx=>{
  const ref=userDoc(id),data=(await tx.get(ref)).data()
  if(!data)throw Error('Профиль не найден')
  const record=(await tx.get(settings(id))).data()
  if(op==='grant'){
   const inv=inventoryOf(data,id===session.uid&&pilot.owner)
   const {kind,index:i,count:n}=d
   const max={gun:guns.length,agent:skins.length,finish:gunFinishes.length,item:5,case:3}[kind]
   if(!max||!Number.isInteger(i)||i<0||i>=max||!Number.isInteger(n)||n<1||n>999)throw Error('Проверь предмет и количество')
   const styles={...data.purchasedStyles}
   if(kind==='item'||kind==='case'){
    const list=kind==='item'?inv.items:inv.cases
    if(list[i]+n>999)throw Error('Нет места на складе')
    list[i]+=n
   }else if(kind==='gun'){if(!inv.guns.includes(i))inv.guns.push(i)}
   else if(i)styles[kind+'-'+i+'-q4']=true
   const inventory=inventoryOf({inventory:inv,purchasedStyles:styles},id===session.uid&&pilot.owner)
   tx.update(ref,{inventory,purchasedStyles:styles})
   tx.set(arenaDoc(id),grants(data.role,inventory))
   return {player:summary(id,data,record),inventory}
  }
  if(id===session.uid||data.role==='developer')throw Error('Нельзя изменить права разработчика')
  if(op==='role'&&(typeof d.admin!=='boolean'||d.expectedAdmin!=null&&d.expectedAdmin!==(data.role==='admin')))throw Error('Права уже изменились. Проверь статус игрока.')
  if(op==='ban'&&(!String(d.reason||'').trim()||!Number.isInteger(d.minutes)||d.minutes<0||d.minutes>5256000))throw Error('Укажи причину и срок блокировки')
  const change=op==='role'?{role:d.admin?'admin':'player',isAdmin:d.admin}:op==='unban'?{isBanned:false,banEnd:0,reason:''}:
   {isBanned:true,banEnd:d.minutes?Date.now()+d.minutes*60000:Number.MAX_SAFE_INTEGER,reason:String(d.reason).slice(0,120)}
  tx.update(ref,change)
  if(op==='unban'||op==='ban')tx.set(actionDoc(id),{until:change.banEnd,ticket:''})
  if(change.role)tx.set(arenaDoc(id),grants(change.role,inventoryOf(data)))
  return summary(id,{...data,...change},record)
 })
 if(op==='grant'&&id===session.uid&&pilot?.id===id)applyPilot({...pilot,inventory:result.inventory})
 return result
}
function testTool(op,d,seat=clientId){
 const p=players.find(q=>q.id===seat)
 if(!host||!p||match.phase!=='battle'||match.winner)throw Error('Начни тренировку или создай свой бой')
 if(op==='tools'){
  if(p.flying&&!d.flying){
   const dest=floorLoot(p)
   Object.assign(p,{x:dest.x,z:dest.z,floor:0,fall:null,hook:null,grapple:0,jump:0,life:p.life+1})
  }
  if(d.flying)Object.assign(p,{jet:null,fall:null,hook:null,takeoff:-Infinity,crouch:false})
  p.flying=!!d.flying;p.god=!!d.god;p.infinite=!!d.infinite
  if(p.infinite){p.reload=0;for(const i of p.owned)p.rounds[i]=guns[i].mag}
 }else{
  const {x,z,roof}=d,floor=roof?roofUnder(x,z,60):0
  const previous=players.filter(q=>q.bot).length>=16?players.find(q=>q.bot):null
  if(roof&&!floor)throw Error('В этой точке нет крыши')
  if(!legal(x,z,floor)||players.some(q=>q!==previous&&q.hp&&Math.abs(q.floor-floor)<2&&Math.hypot(q.x-x,q.z-z)<1.15))throw Error('Точка занята или вне карты')
  if(previous)players.splice(players.indexOf(previous),1)
  const bot=makePlayer(randomCode(),'Дрон',players,true,match.mode)
  players.push(Object.assign(bot,{x,z,floor,shield:performance.now()+800}))
 }
 match.test=true
}
async function rpc(op,d){
 if(!session||session!==firebaseAuth.currentUser||pilot?.id!==session.uid)throw Error('Войди в профиль Firebase')
 if(op==='style'){
  const look=validLook(pilot,pilot.inventory),{index,weapon,quality}=d
  if(d.kind==='agent'){look.skin=index;look.agentQuality=quality}
  else {look.finishes[weapon]=index;look.finishQuality[weapon]=quality}
  const checked=validLook(look,pilot.inventory)
  if(JSON.stringify(checked)!==JSON.stringify(look))throw Error('Этот вариант пока закрыт')
  const current=pilot
  await F.setDoc(gearDoc(current.id),checked)
  if(pilot!==current)throw Error('Профиль изменился')
  return {...current,...checked}
 }
 if(op==='openCase'){
  const current=pilot
  const inventory=await F.runTransaction(store,async tx=>{
   const ref=userDoc(current.id),inv=inventoryOf((await tx.get(ref)).data(),current.owner)
   if(!inv.cases[d.index])throw Error('На складе нет этого набора')
   inv.cases[d.index]--
   inv.items=inv.items.map((n,i)=>n+supplyPacks[d.index][i])
   if(inv.items.some(n=>n>999))throw Error('Недостаточно места на складе')
   tx.update(ref,{inventory:inv})
   return inv
  })
  if(current!==pilot)throw Error('Профиль изменился')
  return {...current,inventory}
 }
 if(canModerate()){
  if(op==='kick'||op==='ban'&&!isDeveloper()&&d.permanent)return moderateSession(op,d)
 }
 if(!isDeveloper())throw Error('Требуется доступ разработчика')
 if(op==='find')return findUser(d.target)
 if(['ban','unban','grant','role'].includes(op))return editPlayer(op,d)
 if(op==='tools'||op==='bot')return !host&&room?.runTools?room.runTools(op,d):testTool(op,d)
 throw Error('Эта функция доступна на выделенном сервере')
}
// Separate the private users collection from a moderator-only name index.
const indexDoc=id=>F.doc(store,'pilotIndex',id),actionDoc=id=>F.doc(store,'arenaActions',id)
let profileStop,heartbeat,matchTicket='',presencePhase='menu'
function blockedNotice(data){
 const until=data.banEnd&&data.banEnd<Number.MAX_SAFE_INTEGER?'до '+new Date(data.banEnd).toLocaleString('ru-RU'):'бессрочно'
 return 'Аккаунт заблокирован '+until+' · '+(data.reason||'Решение модератора')
}
function verifiedRole(user,doc){
 const matches=doc.email?.toLowerCase()===user.email?.toLowerCase()
 return matches&&['developer','admin'].includes(doc.role)?doc.role:'player'
}
async function announceSeat(ticket=matchTicket,phase=presencePhase){
 matchTicket=ticket;presencePhase=phase
 if(!session||session.uid!==pilot?.id)return
 const ref=indexDoc(session.uid)
 await F.setDoc(ref,{name:pilot.name,role:pilot.role,seen:F.fireTime(),seat:phase==='offline'?'':clientId,ticket,phase})
}
function syncPresence(phase){
 if(session&&presencePhase!==phase)announceSeat(phase==='menu'?'':matchTicket,phase).catch(()=>{})
}
async function away(){
 if(!session)return
 await Promise.race([announceSeat('','offline').catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1300))])
}
function stopPresence(){
 profileStop?.();profileStop=null;clearInterval(heartbeat);matchTicket='';presencePhase='menu'
}
function startPresence(user){
 stopPresence()
 const sync=()=>announceSeat().catch(()=>{})
 const onVisible=()=>{if(!document.hidden&&user===session)sync()}
 document.addEventListener('visibilitychange',onVisible)
 sync();heartbeat=setInterval(()=>{if(!document.hidden||room)sync()},120000)
 const stop=F.onSnapshot(userDoc(user.uid),{includeMetadataChanges:true},snap=>{
  if(session!==user||!snap.exists()||snap.metadata.hasPendingWrites||snap.metadata.fromCache)return
  const data=snap.data()
  if(data.isBanned&&(!data.banEnd||data.banEnd>Date.now())){
   const reason=blockedNotice(data)
   if(room||state)leaveGame(reason)
   cloudContacts?.offline().catch(()=>{})
   announceSeat('','offline').catch(()=>{})
   restoreGuest(reason);F.signOut(firebaseAuth).catch(()=>{})
   return
  }
  if(matchTicket&&data.kickTicket===matchTicket&&room)leaveGame('Кик из матча · '+(data.kickReason||'Решение модератора'))
  const role=pilot?.owner?'developer':verifiedRole(user,data)
  if(pilot&&data.inventory){
   const inv=inventoryOf(data,pilot.owner)
   if(role==='developer')inv.guns=indices(guns.length)
   if(JSON.stringify(inv)!==JSON.stringify(pilot.inventory)){pilot.inventory=inv;renderProfile()}
  }
  if(pilot&&pilot.role!==role){
   applyPilot({...pilot,role,isAdmin:role==='admin',early:role==='developer'?Object.keys(modes).filter(k=>modes[k].experimental):[]})
   updateBadge(clientId,role)
   sync()
  }
 },()=>{})
 profileStop=()=>{document.removeEventListener('visibilitychange',onVisible);stop()}
}
function updateBadge(seat,role){
 const p=host&&players.find(q=>q.id===seat)
 if(p&&!!p.developerKit!==(role==='developer'))developerLoadout(p,role==='developer')
 for(const group of [players,state?.players]){
  const member=group?.find(p=>p.id===seat)
  if(member)member.badge=role
 }
 if(state&&me)refreshLobby()
}
async function moderateSession(op,d){
 const reason=clean(d.reason).slice(0,120),id=d.target
 if(!reason||id===session.uid||!/^[-a-zA-Z0-9_]{1,128}$/.test(id))throw Error('Проверь игрока и причину')
 const ban=op==='ban',ticket=ban?'':String(d.ticket||'')
 const until=ban?Number.MAX_SAFE_INTEGER:0
 await F.runTransaction(store,async tx=>{
  const current=(await tx.get(indexDoc(id))).data()
  if(!ban&&(!ticket||ticket!==current?.ticket))throw Error('Игрок уже покинул матч')
  if(current?.role==='developer'||!isDeveloper()&&current?.role==='admin')throw Error('Недостаточно прав')
  if(isDeveloper()){
   const account=(await tx.get(userDoc(id))).data()
   if(!account||account.role==='developer')throw Error('Этот аккаунт защищён')
  }
  tx.update(userDoc(id),ban?{isBanned:true,banEnd:until,reason}:{kickReason:reason,kickTicket:ticket})
  tx.set(actionDoc(id),{until,ticket})
 })
 return {id,ban:ban?reason:null}
}

// Friend codes are stable per account. A link lives once and both accounts observe it.
function watchContacts(user,preferred,render,fail){
 const uid=user.uid,records=new Map(),cards=new Map(),listeners=new Map(),stops=[]
 const ref=id=>F.doc(store,'friendCards',id)
 const codeRef=code=>F.doc(store,'friendCodes',code)
 const edge=(from,to)=>F.doc(store,'friendLinks',from+'~'+to)
 let active=true,code='',last='',clock
 const valid=()=>active&&session===user&&pilot?.id===uid
 const status=()=>{
  const s=ownStatus()
  return {name:pilot.name,phase:s.where,join:s.allowed&&room?.code?room.code:''}
 }
 function presence(force=false){
  if(!valid()||!code)return
  const info=status(),key=JSON.stringify(info)
  if(!force&&key===last)return
  last=key
  F.updateDoc(ref(uid),{...info,seen:F.fireTime()}).catch(()=>{last=''})
 }
 function update(){
  if(!valid())return
  const linked=new Set()
  for(const record of records.values()){
   if(!record.accepted)continue
   const other=record.from===uid?record.to:record.from
   linked.add(other)
   if(listeners.has(other))continue
   listeners.set(other,F.onSnapshot(ref(other),snap=>{
    if(!valid()||!listeners.has(other))return
    const v=snap.data()
    if(v)cards.set(other,{...v,seen:v.seen?.toMillis()})
    render(code,records,cards)
   },()=>{cards.delete(other);if(valid())render(code,records,cards)}))
  }
  for(const [id,stop] of listeners)if(!linked.has(id)){stop();listeners.delete(id);cards.delete(id)}
  render(code,records,cards)
 }
 async function start(){
  const current=(await F.getDoc(ref(uid))).data()
  if(!valid())return
  if(current)code=current.code
  else{
   code=await F.runTransaction(store,async tx=>{
    const existing=(await tx.get(ref(uid))).data()
    if(existing)return existing.code
    let choice=/^[A-HJ-NP-Z2-9]{16}$/.test(preferred)?preferred:randomCode()
    for(let i=0;i<4;i++){
     if(!(await tx.get(codeRef(choice))).exists()){
      if(!valid())throw Error('Профиль сменился')
      tx.set(codeRef(choice),{uid})
      tx.set(ref(uid),{code:choice,...status(),seen:F.fireTime()})
      return choice
     }
     choice=randomCode()
    }
    throw Error('Не удалось создать код друга')
   })
  }
  if(!valid())return
  presence(true)
  update()
  for(const field of ['from','to']){
   const query=F.query(F.collection(store,'friendLinks'),F.where(field,'==',uid))
   stops.push(F.onSnapshot(query,snapshot=>{
    if(!valid())return
    for(const {doc,type} of snapshot.docChanges()){
     if(type==='removed')records.delete(doc.id)
     else records.set(doc.id,{...doc.data(),id:doc.id})
    }
    update()
   },fail))
  }
  clock=setInterval(()=>{if(valid()&&(!document.hidden||room)&&listeners.size)presence(true)},60000)
 }
 const ready=start().catch(e=>{if(valid())fail(e)})
 async function send(peer){
  await ready
  if(!code||!valid())throw Error('Дождись подключения друзей')
  if(peer===code)throw Error('Это твой собственный код')
  const target=(await F.getDoc(codeRef(peer))).data()?.uid
  if(!target)throw Error('Код друга не найден. Попроси его войти в версию 4.2 и открыть «Друзья».')
  if(target===uid)throw Error('Это твой собственный код')
  if(records.size>=100)throw Error('Достигнут лимит в 100 контактов и заявок')
  await F.runTransaction(store,async tx=>{
   const outgoing=await tx.get(edge(uid,target)),incoming=await tx.get(edge(target,uid))
   if(outgoing.data()?.accepted||incoming.data()?.accepted)throw Error('Вы уже друзья')
   if(incoming.exists())throw Error('У тебя уже есть входящая заявка. Нажми «Принять».')
   if(outgoing.exists())throw Error('Заявка уже отправлена')
   if(!valid())throw Error('Профиль сменился')
   tx.set(edge(uid,target),{from:uid,to:target,fromCode:code,toCode:peer,name:pilot.name,accepted:false,created:F.fireTime()})
  })
 }
 async function respond(record,accept){
  const key=edge(record.from,record.to)
  await F.runTransaction(store,async tx=>{
   const current=(await tx.get(key)).data()
   if(!valid()||!current||current.accepted!==record.accepted||!current.created?.isEqual(record.created))throw Error('Список обновился. Проверь заявку снова.')
   if(accept)tx.update(key,{accepted:true})
   else tx.delete(key)
  })
 }
 async function join(other){
  const card=(await F.getDocFromServer(ref(other))).data()
  if(!valid()||!card?.join||card.seen?.toMillis()<Date.now()-152000)throw Error('Комната закрыта или друг вышел из игры')
  if(room||state)throw Error('Сначала выйди из текущего матча')
  await enter('guest',card.join)
 }
 return {send,respond,join,presence,close(){
  active=false;clearInterval(clock)
  for(const stop of [...stops,...listeners.values()])stop()
  listeners.clear();records.clear();cards.clear()
 },offline(){return code&&valid()?F.updateDoc(ref(uid),{join:'',phase:'Не в сети',seen:F.fireTime()}):Promise.resolve()}}
}


// MQTT carries gameplay only. A guest host never trusts roles sent in an input.
function guestBridge(transport,owner){
 const verified=new Set(),blocked=new Set(),tracking=new Map(),seen=new Map()
 const valid=s=>typeof s==='string'&&/^[A-HJ-NP-Z2-9]{16}$/.test(s)
 let ticket='',closed=false,heartbeat,ready,stopMine,writing=false
 const live=()=>!closed&&room?.code===transport.code
 const doc=(collection,seat)=>F.doc(store,collection,ticket+'_'+seat)
 async function publish(kind,d={}){
  if(!live()||!ticket||!session||!isDeveloper())throw Error('Нужен подтверждённый профиль разработчика')
  const command={kind,round:state?.round||'',nonce:randomCode(),created:F.fireTime(),flying:!!d.flying,
   god:!!d.god,infinite:!!d.infinite,roof:!!d.roof,x:d.x??0,z:d.z??0}
  writing=true
  try{await F.setDoc(doc('guestAuthority',clientId),command)}finally{writing=false}
 }
 function observe43(next){
  if(!live()||ticket||typeof next!=='string'||!/^[A-HJ-NP-Z2-9]{24}$/.test(next))return
  ticket=next
  if(!store)return
  stopMine=F.onSnapshot(doc('guestEvictions',clientId),s=>{
   if(live()&&!s.metadata.fromCache&&s.exists()&&!isDeveloper())leaveGame('Ты отключён от гостевого лобби разработчиком')
  },()=>{})
  ready=announceSeat(ticket,state?.phase==='battle'?'battle':'lobby')
  ready.then(()=>{
   if(!live()||!isDeveloper())return
   if(!owner)return publish('join')
  }).catch(()=>{if(live()&&isDeveloper())tip('Не удалось подтвердить права в гостевой комнате')})
  heartbeat=setInterval(()=>{
   if(!live())return
   if(!owner&&isDeveloper()&&!writing)publish('join').catch(()=>{})
   for(const [seat,trackingInfo] of tracking){
    if(verified.has(seat)&&performance.now()-trackingInfo.last>125000){
     verified.delete(seat);updateBadge(seat,'player')
    }
   }
  },50000)
 }
 function track43(seat,request){
  if(!store||!ticket||!owner||!valid(seat)||seat===clientId||blocked.has(seat))return
  if(!tracking.has(seat)){
   if(tracking.size>=rules(match.mode).capacity)return
   const info={last:0};tracking.set(seat,info)
   info.eviction=F.onSnapshot(doc('guestEvictions',seat),s=>{
    if(!live()||!s.exists()||s.metadata.fromCache||verified.has(seat))return
    blocked.add(seat);disconnectPlayer(seat)
   },()=>{})
  }
  const info=tracking.get(seat)
  if(!request||info.auth)return
  info.auth=F.onSnapshot(doc('guestAuthority',seat),{includeMetadataChanges:true},s=>{
   if(!live()||s.metadata.fromCache||s.metadata.hasPendingWrites||blocked.has(seat))return
   const command=s.data()
   if(!command||Math.abs(Date.now()-command.created?.toMillis())>125000||seen.get(seat)===command.nonce)return
   seen.set(seat,command.nonce);info.last=performance.now()
   verified.add(seat);updateBadge(seat,'developer')
   if(command.kind!=='join'&&command.round===match.round){
    try{testTool(command.kind,command,seat)}catch{}
   }
  },()=>{})
 }
 function forget43(seat){
  const info=tracking.get(seat)
  info?.eviction?.();info?.auth?.();tracking.delete(seat);verified.delete(seat)
 }
 async function runTools(kind,d){
  if(!ticket||owner||state?.phase!=='battle')throw Error('Нужна гостевая комната версии 4.3')
  await ready
  const round=state.round
  await publish(kind,d)
  if(kind==='bot')return
  for(let i=0;i<55&&live()&&round===state?.round;i++){
   if(me&&['god','flying','infinite'].every(k=>!!me[k]===!!d[k]))return
   await sleep(100)
  }
  throw Error('Ведущий не подтвердил команду')
 }
 async function guestKick(seat){
  if(!isDeveloper()||!live()||!ticket||!valid(seat)||seat===clientId||verified.has(seat)||
   !state?.players.some(p=>p.id===seat&&!p.bot&&p.badge!=='developer'))throw Error('Нет доступа к этому игроку')
  await ready
  await F.setDoc(doc('guestEvictions',seat),{created:F.fireTime()})
 }
 return {...transport,guest43:true,get ticket(){return ticket},observe43,track43,forget43,guestKick,runTools,
  blocked43:id=>blocked.has(id),
  verifiedLook:(id,look)=>verified.has(id)?{role:'developer',inventory:{guns:[]},...validLook(look,{variants:[]})}:null,
  close(){
   closed=true;clearInterval(heartbeat);stopMine?.()
   for(const seat of tracking.keys())forget43(seat)
   if(ticket&&ticket===matchTicket)announceSeat('','menu').catch(()=>{})
   transport.close()
  }}
}
