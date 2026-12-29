'use strict'
const {randomBytes}=require('node:crypto')
const ownerMail='disabled@example.invalid'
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
 return {id,name,invite,friends:[],avatar:0,skin:0,finishes:Array(18).fill(0),admin:false,developer:false,banEnd:0,reason:'',email:'',credits:0,
  stats:{played:0,wins:0,kills:0,deaths:0},inventory:{guns:[],agents:[0,1,2,3],skins:[0,1,2,3,4,5],items:[0,0,0,0,0],cases:[0,0,0]}}
}
function encode(p){
 const {id,name,credits,admin,developer,...fields}=p
 return {...fields,uid:id,nickname:name,alias:lower(name),balance:credits,role:role(p),isBanned:banned(p)}
}
function decode(snap){
 if(!snap?.exists)return null
 const {uid,nickname,balance,alias,role,isBanned,...fields}=snap.data()
 return {...fields,id:snap.id,name:nickname,credits:balance,admin:role==='admin',developer:role==='developer'}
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
 const tails=new Map()
 function update(id,edit,create=false){
  requireThat(validUid(id),'Проверь UID')
  function change(old){
   requireThat(create||old,'Нет такого игрока')
   const p=old||fresh(id,'')
   edit(p)
   return p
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
   const p=change(old),key=lower(p.name)
   if(alias!==key){
    const name=names.doc(key),reserved=await tx.get(name)
    requireThat(!reserved.exists||reserved.get('uid')===id,busy)
    tx.set(name,{uid:id})
    if(alias)tx.delete(names.doc(alias))
   }
   const doc=encode(p)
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
 function profile(p){return {id:p.id,name:p.name,invite:p.invite,friends:p.friends,avatar:p.avatar,skin:p.skin,finishes:p.finishes,credits:p.credits,stats:p.stats,inventory:p.inventory,role:role(p)}}
 function summary(p){return {id:p.id,name:p.name,role:role(p),ban:banned(p)?banNotice(p):null}}
 return {fire,find,lookup,update,login,profile,summary,log,forgetGuest:id=>cache.delete(id),async close(){await Promise.allSettled([...jobs])}}
}
module.exports={accounts,role,nickname,verifier,verifyIdentity,banned,banNotice,requireThat,Denied,validUid}
