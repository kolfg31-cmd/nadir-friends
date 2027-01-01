'use strict'
const {randomBytes,createHash}=require('node:crypto')
const {Denied,requireThat,verifier}=require('./accounts.cjs')
// Only explicitly allowed public fields can reach the game or the web page.
async function discover(credential,projectId,appId=''){
 const {access_token}=await credential.getAccessToken()
 const base='https://firebase.googleapis.com/v1beta1/projects/'+projectId+'/webApps'
 const get=async url=>{
  const res=await fetch(url,{headers:{Authorization:'Bearer '+access_token},redirect:'error',signal:AbortSignal.timeout(10000)})
  if(!res.ok)throw Error('Firebase Management API · HTTP '+res.status+'. Укажи firebase в config.json или дай доступ на чтение настроек веб-приложения.')
  return res.json()
 }
 if(!appId){
  const list=await get(base)
  requireThat(list.apps?.length===1&&!list.nextPageToken,'В Firebase нужно одно веб-приложение или явно заданный firebase.appId в config.json')
  appId=list.apps[0].appId
 }
 return get(base+'/'+encodeURIComponent(appId)+'/config')
}
async function connect(cfg=require('./settings.cjs').read().firebase,{managed=false}={}){
 const fs=require('node:fs'),path=require('node:path')
 const local=path.join(process.env.LOCALAPPDATA||require('node:os').homedir(),'Nadir','firebase-admin.json')
 const file=process.env.GOOGLE_APPLICATION_CREDENTIALS||(managed?'':local)
 const hasKey=fs.existsSync(file)
 if(!managed&&!Object.values(cfg).some(Boolean)&&!hasKey&&!process.env.GOOGLE_APPLICATION_CREDENTIALS)return {guestOnly:true}
 requireThat(!process.env.FIREBASE_AUTH_EMULATOR_HOST&&!process.env.FIRESTORE_EMULATOR_HOST,'Для обычного сервера отключи переменные эмуляторов')
 const {initializeApp,applicationDefault,cert,deleteApp}=require('firebase-admin/app')
 let key
 if(hasKey)try{key=JSON.parse(fs.readFileSync(file,'utf8').replace(/^\uFEFF/,''))}catch{throw Error('Проверь JSON служебного аккаунта Firebase Admin')}
 const projectId=cfg.projectId||key?.project_id
 requireThat(typeof projectId==='string'&&/^[a-z0-9-]{5,32}$/.test(projectId),'Проверь firebase.projectId')
 requireThat(!key?.project_id||key.project_id===projectId,'Ключ сервера и веб-приложение относятся к разным проектам')
 if(!managed&&!hasKey&&!process.env.GOOGLE_APPLICATION_CREDENTIALS&&!fs.existsSync(path.join(process.env.APPDATA||'','gcloud','application_default_credentials.json')))
  throw Error('Нужны учётные данные Firebase Admin. Сохрани ключ в '+local)
 const credential=key?.type==='service_account'?cert(key):applicationDefault()
 const web=cfg.apiKey&&cfg.authDomain&&cfg.appId?cfg:await discover(credential,projectId,cfg.appId)
 const {apiKey,authDomain,appId}=web
 requireThat(web.projectId===projectId&&typeof apiKey==='string'&&/^[A-Za-z0-9_-]{20,}$/.test(apiKey)&&typeof authDomain==='string'&&/^[a-z0-9.-]+$/.test(authDomain)&&typeof appId==='string'&&appId.includes(':web:'),'Проверь веб-конфигурацию Firebase в config.json')
 const app=initializeApp({credential,projectId},'nadir-'+randomBytes(6).toString('hex'))
 const auth=require('firebase-admin/auth').getAuth(app)
 const fire=require('firebase-admin/firestore').getFirestore(app)
 try{
  await credential.getAccessToken()
  await fire.collection('users').limit(1).select().get()
 }catch{
  await deleteApp(app)
  throw Error('Не удалось подключиться к Firestore. Проверь интернет, доступ служебного аккаунта и базу (default).')
 }
 return {firebase:{apiKey,authDomain,projectId,appId},fire,auth,verify:verifier(auth),dispose:()=>deleteApp(app)}
}
// The browser only sees a public challenge. The game must prove possession of its secret.
function googleBridge(verify,auth){
 const codes=new Map()
 let reset=0,n=0
 async function issue(req,res){
  try{
   requireThat(auth&&req.method==='POST'&&req.headers['content-type']==='application/json'&&(!req.headers['sec-fetch-site']||req.headers['sec-fetch-site']==='same-origin'))
   const now=Date.now()
   if(now>=reset){n=0;reset=now+60000}
   for(const [code,row] of codes)if(row.expires<now)codes.delete(code)
   requireThat(++n<=120&&codes.size<512)
   let size=0;const chunks=[]
   for await(const buf of req){size+=buf.length;requireThat(size<16000);chunks.push(buf)}
   const {challenge,token}=JSON.parse(Buffer.concat(chunks).toString())
   requireThat(typeof challenge==='string'&&/^[\w-]{43}$/.test(challenge))
   const identity=await verify(token)
   requireThat(identity.google&&identity.method==='google.com')
   const code=randomBytes(12).toString('hex')
   codes.set(code,{challenge,token,expires:now+120000})
   res.end(code)
  }catch{res.writeHead(400);res.end('Ошибка входа Google')}
 }
 async function redeem(code,proof){
  const entry=codes.get(code)
  requireThat(entry&&entry.expires>Date.now()&&typeof proof==='string'&&entry.challenge===createHash('sha256').update(proof).digest('base64url'),'Код не подходит или устарел. Повтори вход.')
  codes.delete(code)
  const identity=await verify(entry.token)
  requireThat(identity.method==='google.com'&&identity.google)
  return auth.createCustomToken(identity.id)
 }
 return {issue,redeem}
}
module.exports={connect,googleBridge,discover}
