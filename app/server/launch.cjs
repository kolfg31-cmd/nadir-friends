'use strict'
const http=require('node:http'),os=require('node:os'),path=require('node:path'),fs=require('node:fs')
const {randomUUID}=require('node:crypto')
const {read,publicAddress}=require('./settings.cjs')
const {createService}=require('./server.cjs')
const {connect}=require('./firebase.cjs')
const {sectors,modes}=require('./arena.cjs')
const local='127.0.0.1'
function lan(ip){
 const [a,b]=ip.split('.').map(Number)
 return [10,25,26].includes(a)||a===192&&b===168||a===172&&b>=16&&b<=31||a===169&&b===254
}
function bind(server,port,host){
 return new Promise((ok,fail)=>{
  const error=e=>{e.port=port;fail(e)}
  server.once('error',error)
  server.listen(port,host,()=>{server.off('error',error);ok()})
 })
}
function errorText(e){
 if(e.code==='EADDRINUSE'||e.code==='EACCES')return 'Порт '+e.port+' занят или недоступен. Закрой предыдущий запуск или измени порт в config.json.'
 return e instanceof SyntaxError?'Ошибка в конфигурации. Проверь синтаксис JSON.':e.message
}
async function launch(cfg=read(),options={}){
 const n=cfg.network,logs=[],secret=randomUUID(),owner='http://'+local+':'+n.dashboard
 const dashboard=fs.readFileSync(path.join(__dirname,'monitor.html'),'utf8').replaceAll('NONCE_TOKEN',secret)
 const log=text=>{
  const line=new Date().toLocaleTimeString('ru-RU')+'   '+text
  if(!options.quiet)console.log(line)
  logs.unshift(line);if(logs.length>75)logs.pop()
 }
 const creds=options.identity||await connect(cfg.firebase)
 const allow=options.edge?.allow||(ip=>ip===local||creds.guestOnly&&n.listen==='0.0.0.0'&&(lan(ip)||n.extraClients.includes(ip)))
 const shop={...cfg.shop}
 if(!creds.guestOnly){
  const provider=require('./tbank.cjs').gateway(options.paymentEnv||process.env,n.publicUrl)
  if(provider)shop.gateway=provider
 }
 const privateFile=path.join(__dirname,'..','.private','shop.json')
 if(!creds.guestOnly&&!options.edge&&fs.existsSync(privateFile)){
  const privateShop=JSON.parse(fs.readFileSync(privateFile,'utf8').replace(/^\uFEFF/,''))
  if(privateShop.enabled===true)Object.assign(shop,{phone:privateShop.phone,prices:privateShop.prices})
 }
 const app=createService({...creds,shop,allow,log,edge:options.edge})
 const urls=[...new Set([publicAddress(cfg),'http://'+local+':'+n.master,...(creds.guestOnly&&n.listen==='0.0.0.0'?Object.values(os.networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&lan(x.address)).map(x=>'http://'+x.address+':'+n.master):[])])]
 let last=process.cpuUsage(),stamp=performance.now(),cpu=0,stopping=false
 const meter=setInterval(()=>{
  const now=performance.now(),usage=process.cpuUsage()
  cpu=Math.min(100,(usage.user+usage.system-last.user-last.system)/1000/(now-stamp)*100/os.availableParallelism())
  stamp=now;last=usage
 },1000)
 const busy=new Set()
 async function restart(port){
  const s=cfg.servers.find(s=>s.port===port)
  if(stopping||!s||busy.has(port))throw Error('Арена недоступна')
  busy.add(port)
  try{
   await app.stopNode(port)
   if(!stopping)await app.startNode(s,n.listen)
  }catch(e){log(errorText(e));throw e}
  finally{busy.delete(port)}
 }
 const running=a=>a.game.phase==='battle'&&!a.game.winner&&a.members.size>0
 function status(){
  const nodes=cfg.servers.map(s=>{
   const server=app.hosts.get(s.port),rooms=[...server?.games||[]]
   return {name:s.name,port:s.port,map:sectors[s.map].name,mode:modes[s.mode].name,up:!!server,busy:busy.has(s.port),players:rooms.reduce((sum,a)=>sum+a.members.size,0),matches:rooms.filter(running).length,rooms:rooms.length}
  })
  return {master:n.master,nodes,online:app.online.size,active:[...app.arenas.values()].filter(running).length,
   cpu:+cpu.toFixed(1),ram:Math.round(process.memoryUsage.rss()/1048576),uptime:Math.round(process.uptime()),
   logs:logs.slice(),urls,guest:!!creds.guestOnly,shop:app.shopEnabled}
 }
 function handleMonitor(req,res,remote=false){
  return serve(req,res,remote).catch(()=>{if(!res.headersSent)res.writeHead(500);res.end()})
 }
 async function serve(req,res,remote){
  const origin=remote?'https://'+req.headers.host:owner
  res.setHeader('Cache-Control','no-store')
  res.setHeader('Content-Security-Policy',"default-src 'none'; script-src 'nonce-"+secret+"'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Cross-Origin-Resource-Policy','same-origin')
  res.setHeader('Referrer-Policy','no-referrer')
  const send=(code,message,type='text/plain')=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8'});res.end(message)}
  if((!remote&&(req.socket.remoteAddress!==local||req.headers.host!==owner.slice(7)))||req.headers.origin&&req.headers.origin!==origin)return send(403,'Доступ только на этом ПК')
  if(req.method==='GET'&&req.url==='/')return send(200,remote?dashboard.replaceAll("fetch('/","fetch('/manage/").replaceAll("'http://127.0.0.1:'+d.master+","location.origin+") : dashboard,'text/html')
  if(req.method==='GET'&&req.url==='/status')return send(200,JSON.stringify(remote?{...status(),urls:[origin]}:status()),'application/json')
  const m=/^\/restart\/(\d{4,5})$/.exec(req.url)
  if(req.method==='POST'&&m){
   if(req.headers.origin!==origin||req.headers['x-nadir']!==secret)return send(403,'Запрос отклонён')
   try{await restart(Number(m[1]));return send(200,'Арена перезапущена')}
   catch(e){return send(409,errorText(e))}
  }
  send(404,'Страница не найдена')
 }
 const monitor=http.createServer((req,res)=>handleMonitor(req,res))
 if(options.edge)options.edge.manage=(req,res)=>handleMonitor(req,res,true)
 async function stop(){
  if(stopping)return
  stopping=true;clearInterval(meter)
  await new Promise(done=>{monitor.close(done);monitor.closeAllConnections()})
  await app.stop()
  await creds.dispose?.()
 }
 try{
  await bind(monitor,n.dashboard,local)
  await bind(app.service,n.master,options.edge?.bind||n.listen)
  for(const s of cfg.servers)await app.startNode(s,n.listen)
  log('Мастер · TCP '+n.master+' · '+(creds.guestOnly?'гостевой режим':'Firebase'))
  log('Магазин · '+(shop.gateway?'Оплата скинов через Т-Банк':app.shopEnabled?'Проверка переводов вручную':'Только просмотр'))
  if(!options.edge)log('Панель · '+owner)
  if(!options.edge)log('Сайт · http://127.0.0.1:'+n.master+'/topup')
  if(!options.edge)for(const u of urls)log('Играть · '+u+'/play/')
  if(!options.edge&&!creds.guestOnly&&!n.publicUrl)log('Для аккаунтов на других устройствах нужен HTTPS через локальный прокси.')
  return {app,monitor,status,stop,restart}
 }catch(e){await stop();throw e}
}
async function main(){
 try{
  const c=read()
  if(process.argv.includes('--check')){console.log('Config OK');return}
  if(process.argv.includes('--local')){c.network.listen=local;c.network.publicUrl=''}
  const runtime=await launch(c,{identity:process.argv.includes('--guest')?{guestOnly:true}:undefined})
  if(process.argv.includes('--smoke')){
   try{
    for(const port of [c.network.master,...c.servers.map(s=>s.port)]){
     for(const route of ['/config','/play/','/play/game.js','/topup','/shop/catalog']){
      const r=await fetch('http://127.0.0.1:'+port+route)
      if(!r.ok)throw Error('HTTP '+port+route)
      await r.arrayBuffer()
     }
    }
    await runtime.restart(c.servers[0].port)
    console.log('Smoke OK')
   }finally{await runtime.stop()}
   return
  }
  console.log('R + Enter — перезапустить всё. Q + Enter — остановить.')
  let stopping=false
  async function end(code){
   if(stopping)return
   stopping=true
   await runtime.stop()
   process.exit(code)
  }
  process.once('SIGINT',()=>end(0));process.once('SIGTERM',()=>end(0))
  require('node:readline').createInterface({input:process.stdin,terminal:false}).on('line',line=>{
   if(/^r$/i.test(line.trim()))end(42)
   if(/^q$/i.test(line.trim()))end(0)
  })
 }catch(e){console.error(errorText(e));process.exitCode=1}
}
module.exports={launch,main,errorText,lan}
if(require.main===module)main()

