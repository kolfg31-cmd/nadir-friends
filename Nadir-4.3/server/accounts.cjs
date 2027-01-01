'use strict'
const {randomBytes,randomInt}=require('node:crypto')
const ownerMail='keeper@example.invalid'
const lower=v=>String(v||'').trim().normalize('NFKC').toLowerCase()
const validUid=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(v)&&!/^__.*__$/.test(v)
class Denied extends Error{}
function requireThat(condition,message='Недостаточно прав'){if(!condition)throw new Denied(message)}
function verifyIdentity(user,claims){
 const raw=user?.email,email=raw?.toLowerCase()
 requireThat(validUid(user?.uid)&&claims?.uid===user.uid&&!user.disabled,'Сессия истекла')
 requireThat(email&&user.emailVerified===true&&claims.email_verified===true&&claims.email?.toLowerCase()===email,'Подтверди почту и войди снова')
 const method=claims.firebase?.sign_in_provider
 const google=user.providerData.some(p=>p.providerId==='google.com')
 requireThat(method==='password'&&user.providerData.some(p=>p.providerId==='password')||google&&['google.com','custom'].includes(method),'Нужен вход по почте или Google')
 return {id:user.uid,developer:(/^[\x21-\x7e]+$/.test(raw)&&email===ownerMail)||(claims.role==='developer'&&user.customClaims?.role==='developer'),google,mail:email,method}
}
function verifier(auth){
 return async token=>{
  requireThat(typeof token==='string'&&token.length>10&&token.length<12000,'Нужен вход')
  try{
   const claims=await auth.verifyIdToken(token,true)
   return verifyIdentity(await auth.getUser(claims.uid),claims)
  }catch(e){if(e instanceof Denied)throw e;throw new Denied('Сессия Firebase недействительна. Войди снова.')}
 }
}
function nickname(value){
 const s=String(value||'').normalize('NFKC').trim().replace(/ +/g,' ')
 requireThat(/^[\p{L}\p{N}][\p{L}\p{N} _.\-]{1,15}$/u.test(s),'Ник от 2 до 16 букв или цифр. Можно добавить пробел, точку, дефис или подчёркивание.')
 return s
}
const role=p=>p.developer?'developer':p.admin?'admin':'player'
function banned(p){return p.banEnd>Date.now()}
function banNotice(p){
 const end=p.banEnd===Number.MAX_SAFE_INTEGER?'бессрочно':'до '+new Date(p.banEnd).toISOString().slice(0,16).replace('T',' ')+' UTC'
 return 'Блокировка '+end+' · '+p.reason
}
function fresh(id,name){
 const invite=Array.from(randomBytes(16),b=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b%32]).join('')
 return {id,name,invite,friends:[],avatar:0,skin:0,finishes:Array(19).fill(0),admin:false,developer:false,banEnd:0,reason:'',email:'',credits:0,
  stats:{played:0,wins:0,kills:0,deaths:0},inventory:{guns:[],agents:[0],skins:[0],items:[0,0,0,0,0],cases:[0,0,0]}}
}
// The old inventory contained every style by default. Only settled purchases survive migration.
function syncStyles(p){
 const full=p.developer===true&&p.email===ownerMail
 const permits=p.purchasedStyles||{}
 const variants=p.inventory.variants=[]
 const owned=(kind,count)=>{
  const list=[0]
  for(let i=1;i<count;i++){
   const key=kind+'-'+i
   for(let q=0;q<5;q++){
    const sku=key+'-q'+q
    if(full||permits[sku]===true||(q===4&&permits[key]===true)){
     variants.push(sku);if(!list.includes(i))list.push(i)
    }
   }
  }
  return list
 }
 p.inventory.agents=owned('agent',4)
 p.inventory.skins=owned('finish',6)
 if(!p.inventory.agents.includes(p.skin))p.skin=0
 p.finishes=Array.from({length:19},(_,i)=>p.inventory.skins.includes(p.finishes?.[i])?p.finishes[i]:0)
 if(full)p.inventory.guns=Array.from({length:p.finishes.length},(_,i)=>i)
 function match(kind,i,q){
  if(!i)return 4
  const prefix=kind+'-'+i+'-q'
  if(variants.includes(prefix+q))return Number(q)
  return Number(variants.findLast(key=>key.startsWith(prefix)).at(-1))
 }
 p.agentQuality=match('agent',p.skin,p.agentQuality)
 p.finishQuality=p.finishes.map((f,i)=>match('finish',f,p.finishQuality?.[i]))
 return p
}
function encode(p){
 const {id,name,credits,admin,developer,...fields}=p
 return {...fields,uid:id,nickname:name,alias:lower(name),balance:credits,role:role(p),isAdmin:role(p)==='admin',isBanned:banned(p)}
}
function decode(snap){
 if(!snap?.exists)return null
 const {uid,nickname,balance,alias,role,isAdmin,isBanned,...fields}=snap.data()
 const base=fields.invite?{}:fresh(snap.id,nickname)
 return {...base,...fields,id:snap.id,name:alias?nickname:'',credits:balance||0,admin:role==='admin',developer:role==='developer',
  banEnd:fields.banEnd||(isBanned?Number.MAX_SAFE_INTEGER:0)}
}
// The live simulation reads copies. All persistent mutations re-read users/{uid} inside a transaction.
function accounts(fire){
 const cache=new Map(),jobs=new Set(),users=fire?.collection('users'),names=fire?.collection('nicknames')
 const find=id=>structuredClone(cache.get(id)??null)
 const remember=p=>{cache.set(p.id,structuredClone(p));return p}
 const local=value=>find(value)||structuredClone([...cache.values()].find(p=>lower(p.name)===lower(value)||p.email&&p.email===String(value).toLowerCase())||null)
 const track=task=>{jobs.add(task);task.then(()=>jobs.delete(task),()=>jobs.delete(task));return task}
 async function lookup(value,exact=false){
  const key=String(value||'').trim()
  if(!key||key.length>320)return null
  if(!fire)return exact?find(key):local(key)
  if(!exact&&/^[1-9][0-9]{7}$/.test(key))return byGameId(key)
  if(validUid(key)){
   const snap=await users.doc(key).get()
   if(snap.exists)return decode(snap)
  }
  if(exact)return null
  const mail=key.includes('@')
  const rows=await users.where(mail?'email':'alias','==',mail?key.toLowerCase():lower(key)).limit(2).get()
  requireThat(rows.size<2,'Несколько совпадений. Введи UID.')
  return decode(rows.docs[0])
 }
 async function byGameId(value){
  const key=String(value??'').trim()
  if(!/^[1-9][0-9]{7}$/.test(key)||!fire)return null
  const record=await fire.collection('playerIds').doc(key).get()
  if(!record.exists||!validUid(record.get('uid')))return null
  const p=await lookup(record.get('uid'),true)
  return p?.gameId===key?p:null
 }
 const tails=new Map()
 function update(id,edit,create=false){
  requireThat(validUid(id),'Проверь UID')
  function change(old){
   requireThat(create||old,'Нет такого игрока')
   const p=old||fresh(id,'')
   syncStyles(p)
   edit(p)
   return syncStyles(p)
  }
  const busy='Этот ник уже занят'
  if(!fire){
   const p=change(find(id))
   const taken=local(p.name)
   requireThat(!taken||taken.id===id,busy)
   return remember(p)
  }
  const task=(tails.get(id)||Promise.resolve()).catch(()=>{}).then(()=>fire.runTransaction(async tx=>{
   const ref=users.doc(id),snap=await tx.get(ref),old=decode(snap),alias=old&&lower(old.name)
   const previousBan=old?.banEnd||0,p=change(old),key=lower(p.name)
   let reservation
   if(!p.gameId){
    for(let i=0;i<12;i++){
     const num=String(randomInt(10000000,100000000))
     const candidate=fire.collection('playerIds').doc(num)
     if(!(await tx.get(candidate)).exists){reservation=candidate;p.gameId=num;break}
    }
    requireThat(reservation,'Не удалось выделить игровой ID. Повтори вход.')
   }
   if(alias!==key){
    const name=names.doc(key),reserved=await tx.get(name)
    requireThat(!reserved.exists||reserved.get('uid')===id,busy)
    tx.set(name,{uid:id})
    if(alias)tx.delete(names.doc(alias))
   }
   if(reservation)tx.create(reservation,{uid:id})
   const doc=encode(p)
   if(previousBan!==p.banEnd)tx.set(fire.collection('arenaActions').doc(id),{until:p.banEnd||0,ticket:''})
   if(!snap.exists||!require('node:util').isDeepStrictEqual(snap.data(),doc))tx.set(ref,doc)
   return p
  })).then(remember)
  tails.set(id,task)
  const done=()=>{if(tails.get(id)===task)tails.delete(id)}
  task.then(done,done)
  return track(task)
 }
 async function login(identity,preferred){
  let name
  try{name=nickname(preferred)}catch{}
  const attempt=()=>update(identity.id,p=>{
   if(!p.name)p.name=name||'Пилот '+randomBytes(4).toString('hex')
   const assigned=!!(fire&&p.developer&&p.email===identity.mail&&p.email!==ownerMail&&!banned(p)&&!p.claimDeveloper)
   p.developer=identity.developer||assigned
   if(identity.developer&&identity.mail!==ownerMail)p.claimDeveloper=true
   else delete p.claimDeveloper
   if(p.developer||!banned(p)){p.banEnd=0;p.reason=''}
   if(p.developer)p.admin=false
   p.email=identity.mail||''
   if(p.developer&&p.email===ownerMail)p.inventory.cases=p.inventory.cases.map(n=>Math.max(1,n))
  },true)
  let p
  try{p=await attempt()}catch(e){
   if(!name||e.message!=='Этот ник уже занят')throw e
   name=null;p=await attempt()
  }
  requireThat(!banned(p),banNotice(p))
  return p
 }
 function log(actor,event,target,detail=''){
  if(fire)track(fire.collection('audit').add({at:Date.now(),actor,event,target,detail:String(detail).slice(0,300)}).catch(e=>console.error('Audit',e.code)))
 }
 function profile(p){return {id:p.id,gameId:p.gameId,agentQuality:p.agentQuality,finishQuality:p.finishQuality,name:p.name,invite:p.invite,friends:p.friends,avatar:p.avatar,skin:p.skin,finishes:p.finishes,credits:p.credits,stats:p.stats,inventory:p.inventory,role:role(p),isAdmin:role(p)==='admin'}}
 function summary(p,privateView=false){return {id:p.id,gameId:p.gameId,avatar:p.avatar,name:p.name||p.webName||'Пилот',
  role:role(p),isAdmin:role(p)==='admin',banEnd:p.banEnd,ban:banned(p)?banNotice(p):null,...(privateView?{email:p.email}:{})}}
 async function directory(after,privateView=false){
  requireThat(!after||validUid(after),'Некорректная страница')
  let rows
  if(fire){
   let q=users.orderBy('__name__')
   if(after)q=q.startAfter(after)
   rows=(await q.limit(100).get()).docs.map(doc=>({...decode(doc),name:doc.get('webName')||doc.get('nickname')||'Пилот'}))
  }else rows=[...cache.values()].filter(p=>!after||p.id>after).sort((a,b)=>a.id<b.id?-1:1).slice(0,100)
  return {players:rows.map(p=>summary(p,privateView)),after:rows.length===100?rows[99].id:null}
 }
 // Moderating an offline, web-only player must not provision a dedicated
 // nickname, rotate the invite or replace the inventory.
 function applyAccess(id,doc){
  const p=find(id)
  if(!p||!doc||p.email===ownerMail||doc.email?.toLowerCase()!==p.email)return p
  p.admin=doc.role==='admin';p.developer=doc.role==='developer'
  p.banEnd=doc.banEnd||(doc.isBanned?Number.MAX_SAFE_INTEGER:0);p.reason=doc.reason||''
  return remember(p)
 }
 async function moderate(actor,id,edit){
  if(!fire)return update(id,edit)
  const result=await fire.runTransaction(async tx=>{
   const ref=users.doc(id),current=decode(await tx.get(users.doc(actor.id)))
   const snap=await tx.get(ref),p=decode(snap)
   requireThat(current&&p&&!banned(current)&&role(current)===role(actor)&&current.email===actor.email)
   const originalRole=role(p)
   edit(p)
   const change={role:role(p),isAdmin:role(p)==='admin',isBanned:banned(p),banEnd:p.banEnd,reason:p.reason||''}
   tx.update(ref,change)
   if(originalRole!==change.role){
    const inventory=p.inventory||{}
    tx.set(fire.collection('arenaGear').doc(id),{role:change.role,guns:inventory.guns||[],variants:inventory.variants||[]})
   }else tx.set(fire.collection('arenaActions').doc(id),{until:change.banEnd,ticket:''})
   return {...p,name:p.name||snap.get('webName')||snap.get('nickname')}
  })
  if(cache.has(id))remember(result)
  return result
 }
 return {fire,find,lookup,directory,byGameId,update,login,applyAccess,moderate,profile,summary,log,forgetGuest:id=>cache.delete(id),async close(){await Promise.allSettled([...jobs])}}
}
module.exports={ownerMail,syncStyles,accounts,role,nickname,verifier,verifyIdentity,banned,banNotice,requireThat,Denied,validUid,encode}
