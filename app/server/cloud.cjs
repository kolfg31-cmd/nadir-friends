'use strict'
// One public ingress. The scheduler, all three arenas and the local monitor
// stay in a single process so queue membership and battle state are shared.
const fs=require('node:fs'),path=require('node:path')
const {timingSafeEqual}=require('node:crypto')
const {read,validate}=require('./settings.cjs')
const {connect}=require('./firebase.cjs')
const {launch}=require('./launch.cjs')
const local='127.0.0.1'
function settings(env=process.env,initial=read()){
 const cfg=structuredClone(initial)
 const key=env.NADIR_PANEL_PASSWORD||''
 if(key&&!/^[A-Za-z0-9._~+/-]{32,160}$/.test(key))throw Error('Use 32–160 random ASCII characters for NADIR_PANEL_PASSWORD.')
 const port=Number(env.PORT||8080)
 const url=env.NADIR_PUBLIC_URL||env.RENDER_EXTERNAL_URL||(env.RAILWAY_PUBLIC_DOMAIN?'https://'+env.RAILWAY_PUBLIC_DOMAIN:'')
 Object.assign(cfg.network,{listen:local,master:port,publicUrl:url,firewall:false,extraClients:[]})
 // No local settings from a Windows dev machine cross the deployment boundary.
 cfg.firebase={apiKey:'',authDomain:'',projectId:'',appId:''}
 const auth=env.NADIR_AUTH||'guest'
 if(!['guest','firebase'].includes(auth))throw Error('NADIR_AUTH must be guest or firebase.')
 if(auth==='guest'&&(env.NADIR_TBANK_PASSWORD||env.NADIR_TBANK_TERMINAL||env.NADIR_TBANK_BEARER||env.NADIR_TBANK_MODE==='live'||env.NADIR_TRANSFER_CARD||env.NADIR_TRANSFER_PHONE||env.NADIR_FIREBASE_WEB||env.NADIR_FIREBASE_PROJECT||env.GOOGLE_APPLICATION_CREDENTIALS)){
  throw Error('Set NADIR_AUTH=firebase before connecting accounts or payments.')
 }
 if(auth==='firebase'){
  let data
  try{data=JSON.parse(env.NADIR_FIREBASE_WEB||'{}')}catch{throw Error('NADIR_FIREBASE_WEB must be JSON')}
  if(!data||typeof data!=='object'||data.private_key||data.client_email)throw Error('Only public Firebase settings are allowed in NADIR_FIREBASE_WEB.')
  for(const name of Object.keys(cfg.firebase))cfg.firebase[name]=data[name]||''
  cfg.firebase.projectId=cfg.firebase.projectId||env.NADIR_FIREBASE_PROJECT||''
  if(!cfg.firebase.projectId&&!env.GOOGLE_APPLICATION_CREDENTIALS)throw Error('Set NADIR_FIREBASE_PROJECT or mount a credential file.')
  if(env.GOOGLE_APPLICATION_CREDENTIALS&&!fs.existsSync(env.GOOGLE_APPLICATION_CREDENTIALS))throw Error('Missing Firebase Admin credential file.')
 }
 cfg.shop.card=env.NADIR_TRANSFER_CARD||''
 cfg.shop.phone=env.NADIR_TRANSFER_PHONE||''
 cfg.shop.prices=JSON.parse(env.NADIR_PRODUCT_PRICES||'{}')
 return {cfg:validate(cfg),key,auth}
}
function gateway({key,cfg},bind='0.0.0.0'){
 const expected=Buffer.from('Basic '+Buffer.from('nadir:'+key).toString('base64'))
 const trusted=cfg.network.publicUrl?new URL(cfg.network.publicUrl).host:''
 const attempts=new Map()
 const edge={
  bind,ready:false,
  allow(ip,req){
   if(ip===local&&bind===local)return true
   return req.headers['x-forwarded-proto']?.split(',')[0].trim()==='https'&&(!trusted||req.headers.host===trusted)
  },
  upgrade(req,count){
   if(!edge.ready||count>=100||req.url!=='/arena')return false
   const peer=req.headers['x-forwarded-for']?.split(',').pop().trim()||req.socket.remoteAddress
   const now=Date.now(),bucket=attempts.get(peer)
   if(bucket&&now<bucket.until)return ++bucket.n<=50
   if(attempts.size>=2048){
    for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k)
    if(attempts.size>=2048)return false
   }
   attempts.set(peer,{until:now+60000,n:1})
   return true
  },
  http(req,res){
   const route=req.url.split('?')[0]
   const reply=(status,text)=>{
    res.setHeader('Cache-Control','no-store')
    res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8'})
    res.end(text);return true
   }
   if((req.method==='GET'||req.method==='HEAD')&&route==='/healthz')return reply(edge.ready?200:503,edge.ready?'ok':'starting')
   if(!edge.ready)return reply(503,'Starting')
   if(!edge.allow(req.socket.remoteAddress,req))return reply(403,'Use HTTPS')
   if(!route.startsWith('/manage'))return false
   if(!key||!edge.manage)return reply(404,'Not found')
   const header=Buffer.from(req.headers.authorization||'')
   if(header.length!==expected.length||!timingSafeEqual(header,expected)){
    res.setHeader('WWW-Authenticate','Basic realm="Nadir Monitor"')
    return reply(401,'Authorization required')
   }
   if(route==='/manage'){res.setHeader('Location','/manage/');return reply(302,'')}
   if(!/^\/manage\/(?:status|restart\/[0-9]{4,5})?$/.test(route))return reply(404,'Not found')
   req.url=route.slice('/manage'.length)
   edge.manage(req,res);return true
  }
 }
 return edge
}
async function cloud(env=process.env,options={}){
 const params=settings(env,options.cfg)
 const {cfg,auth}=params,edge=gateway(params,options.bind)
 // Only public match snapshots for the guest-only budget service can opt in.
 edge.compressFrames=auth==='guest'&&env.NADIR_COMPRESS_FRAMES==='1'
 if(options.rotateAfter)edge.rotateAfter=options.rotateAfter
 const identity=auth==='guest'?{guestOnly:true}:await connect(cfg.firebase,{managed:true})
 const run=await launch(cfg,{identity,edge,quiet:options.quiet,paymentEnv:env})
 edge.ready=true
 const stop=run.stop
 run.stop=async()=>{edge.ready=false;await stop()}
 return run
}
async function main(){
 const run=await cloud()
 console.log('Nadir cloud ready on port '+run.app.service.address().port)
 let exiting=false
 async function end(){
  if(exiting)return
  exiting=true
  setTimeout(()=>process.exit(1),20000).unref()
  await run.stop()
  process.exit(0)
 }
 process.once('SIGINT',end);process.once('SIGTERM',end)
}
if(require.main===module)main().catch(e=>{
 // Do not echo secret values, request headers, account files or environment.
 console.error('Cloud startup failed.',e.code||e.name, /^(NADIR_|Set NADIR_|Missing Firebase|Use 32|Only public|config.json)/.test(e.message)?e.message:'Check ports, Firebase credentials and network access.')
 process.exit(1)
})
module.exports={settings,cloud,gateway}

