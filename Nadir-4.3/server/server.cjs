'use strict'
const http=require('node:http'),fs=require('node:fs'),path=require('node:path')
const {randomBytes,randomInt,randomUUID}=require('node:crypto')
const {matchmaker,roomOptions,checkPassword,directory}=require('./search.cjs')
const {WebSocketServer}=require('ws')
const {Arena,modes,guns,consumables,tests,root,finishCount,normalizeFinishes}=require('./arena.cjs')
const {createShop}=require('./store.cjs')
const {connect,googleBridge}=require('./firebase.cjs')
const {accounts,ownerMail,nickname,role,Denied,requireThat,banned,banNotice}=require('./accounts.cjs')
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function code(){return 'N'+Array.from({length:15},()=>alphabet[randomInt(32)]).join('')}
function integer(n,max){return Number.isSafeInteger(n)&&n>=0&&n<=max}
function safeInput(d){
 if(![d.x,d.z,d.a,d.pitch].every(v=>Number.isFinite(v)&&Math.abs(v)<1e6))return false
 if(!['life','action','swap','slot','pick','use','item','grapple','jump','dash','burst','dropId','seq'].every(k=>integer(d[k],2147483647)))return false
 return typeof d.fire==='boolean'&&typeof d.crouch==='boolean'
}
function createService({firebase,fire,auth,verify,guestOnly=false,edges=[],shop={},log=()=>{},allow=()=>true,edge=null}){
 if(guestOnly){
  requireThat(!firebase&&!fire&&!auth&&!verify,'Гостевой сервер работает отдельно')
  verify=async id=>({id,developer:false,google:false,mail:''})
 }else requireThat(typeof verify==='function','Настрой Firebase')
 const google=googleBridge(verify,auth)
 const instance=randomUUID()
 const db=accounts(fire),online=new Map(),arenas=new Map()
 function rosterEntry(p,dev){
  const v=online.get(p.id)
  return {...db.summary(p,dev),online:!!v,seat:v?.ref,ticket:v?.arena?.game.round,phase:v?.arena?.game.phase||(v?'menu':'offline')}
 }
 function directoryChange(p){
  for(const v of online.values()){
   if(!v.watchingRoster)continue
   const viewer=db.find(v.id)
   if(viewer&&!banned(viewer)&&(viewer.developer||viewer.admin))v.send({type:'directoryChange',entry:rosterEntry(p,viewer.developer)})
  }
 }
 // The master owns authentication, the room index and the matchmaking queue.
 // Each dedicated server owns a listener, a room set and a simulation timer.
 const hosts=new Map(),local={games:new Set()}
 function register(arena,node){
  node=node||[...hosts.values()].sort((a,b)=>a.games.size-b.games.size)[0]||local
  arena.node=node;node.games.add(arena);arenas.set(arena.code,arena)
 }
 function forget(arena){arena.node?.games.delete(arena);arenas.delete(arena.code)}
 const store=createShop(db,guestOnly?{}:{...shop,edge:!!edge},()=>{
  const count=store.count()
  for(const peer of online.values()){
   const p=db.find(peer.id)
   if(p?.admin||p?.developer)peer.send({type:'orders',count})
  }
 },user=>{
  const peer=online.get(user.id)
  if(peer?.player)Object.assign(peer.player,{skin:user.skin,agentQuality:user.agentQuality,finishQuality:user.finishQuality,finishes:normalizeFinishes(user.finishes)})
  peer?.pushProfile()
 })
 const queue=matchmaker((peers,mode,map)=>{
  requireThat(peers.every(v=>!v.closed&&v.ws.readyState===1&&!v.arena&&online.get(v.id)===v&&!banned(db.find(v.id))))
  let id=code();while(arenas.has(id))id=code()
  const arena=new Arena(id,peers[0],mode,db,{title:'Автоподбор',map,access:'match'})
  try{
   for(const v of peers)arena.join(v)
   arena.locked=true;arena.friends=false
   arena.reset(mode,true)
   register(arena)
   arena.broadcast({type:'matched',code:id,frame:arena.frame()})
  }catch(error){
   forget(arena)
   for(const v of peers)if(v.arena===arena)v.arena=v.player=v.input=null
   throw error
  }
 })
 const playRoot=fs.existsSync(path.join(__dirname,'play','index.html'))?path.join(__dirname,'play'):path.join(root,'assets')
 const clientFiles=new Map([['/play/','index.html'],['/play/index.html','index.html'],['/play/three.mjs','three.mjs'],['/play/game.js','game.js']])
 const callback=fs.readFileSync(path.join(__dirname,'callback.html'))
 const handle=(req,res)=>{
  if(edge&&edge.http(req,res))return
  if(!allow(req.socket.remoteAddress,req)){res.writeHead(403);return res.end('HTTPS required')}
  if(req.url==='/'&&req.method==='GET'){res.writeHead(302,{Location:'/play/'});return res.end()}
  res.setHeader('Access-Control-Allow-Origin','*');res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer')
  const endpoint=req.url.split('?')[0]
  if(endpoint==='/favicon.ico'){res.writeHead(204);return res.end()}
  if(endpoint==='/play'){res.writeHead(302,{Location:'/play/'});return res.end()}
  if(req.method==='GET'&&clientFiles.has(endpoint)){
   res.removeHeader('Access-Control-Allow-Origin')
   res.setHeader('X-Frame-Options','DENY')
   res.setHeader('Permissions-Policy','xr-spatial-tracking=(self), microphone=(self)')
   const file=clientFiles.get(endpoint)
   res.setHeader('Content-Type',file.endsWith('html')?'text/html; charset=utf-8':'text/javascript; charset=utf-8')
   return fs.createReadStream(path.join(playRoot,file)).on('error',()=>{res.statusCode=404;res.end()}).pipe(res)
  }
  if(endpoint==='/topup'||endpoint==='/topup/'||endpoint.startsWith('/shop/')){
   res.removeHeader('Access-Control-Allow-Origin')
   return store.handle(req,res,endpoint)
  }
  if(endpoint==='/google'&&auth){
   res.removeHeader('Access-Control-Allow-Origin')
   return google.issue(req,res)
  }
  if(req.method==='GET'&&endpoint==='/callback'){
   res.setHeader('X-Frame-Options','DENY')
   res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' https://apis.google.com; style-src 'unsafe-inline'; frame-src https://*.firebaseapp.com https://accounts.google.com "+(firebase?'https://'+firebase.authDomain:'')+"; connect-src 'self' https://*.googleapis.com; frame-ancestors 'none'; base-uri 'none'")
   res.setHeader('Content-Type','text/html; charset=utf-8');return res.end(callback)
  }
  if(req.method==='GET'&&endpoint==='/signin.js'){
   res.setHeader('Content-Type','text/javascript; charset=utf-8')
   return res.end(fs.readFileSync(path.join(__dirname,'signin.js')))
  }
  if(req.method==='GET'&&endpoint==='/config'){
   res.setHeader('Content-Type','application/json');return res.end(JSON.stringify({version:'3.4',build:'3.6',vr:true,firebase,guestOnly,edges,instance,nodes:[...hosts.keys()]}))
  }
  res.writeHead(404);res.end()
 }
 const switchKeys=new Map()
 const compressFrames=!!(guestOnly&&edge?.compressFrames)
 const perMessageDeflate=compressFrames?{
  clientNoContextTakeover:true,serverNoContextTakeover:true,threshold:1024,
  zlibDeflateOptions:{level:2,memLevel:5},concurrencyLimit:4
 }:false
 const wsServer=new WebSocketServer({noServer:true,path:'/arena',maxPayload:16384,perMessageDeflate})
 function listener(node){
  const srv=http.createServer(handle)
  srv.on('upgrade',(req,socket,head)=>{
   if(!allow(socket.remoteAddress,req)||edge&&!edge.upgrade(req,wsServer.clients.size))return socket.destroy()
   wsServer.handleUpgrade(req,socket,head,ws=>{
    ws.entry=node;wsServer.emit('connection',ws,req)
   })
  })
  return srv
 }
 const service=listener(local)
 function exit(peer,reason){
  queue.cancel(peer)
  const arena=peer.arena
  if(arena){
   arena.remove(peer)
   if(!arena.members.size){
    if(arena.dedicated){arena.friends=true;arena.reset(arena.node.mode,false)}
    else forget(arena)
   }
   else arena.broadcast(arena.frame())
   if(reason)peer.send({type:'exit',reason})
  }
 }
 function disconnect(peer,reason){
  peer.monitor?.();peer.monitor=null
  if(online.get(peer.id)===peer)online.delete(peer.id)
  exit(peer)
  if(guestOnly&&peer.id)db.forgetGuest(peer.id)
  if(reason)peer.send({type:'expired',reason})
  peer.closed=true;peer.token=null;peer.ws.close()
 }
 async function authenticate(peer,token,name,background=false){
  const identity=await verify(token)
  if(background&&peer.token!==token)return
  requireThat(!peer.closed&&(!peer.id||identity.id===peer.id),'Нужен новый вход')
  const previous=peer.id&&db.find(peer.id)
  const u=await db.login(identity,name)
  requireThat(!peer.closed&&(!peer.id||peer.id===u.id),'Нужен новый вход')
  const old=online.get(u.id)
  if(old&&old!==peer)disconnect(old,'Аккаунт открыт на другом устройстве')
  peer.id=u.id;peer.token=token;peer.checked=Date.now();peer.google=identity.google;peer.email=identity.mail
  if(online.get(peer.id)!==peer)log('Вход · '+u.name+' · '+peer.ws._socket?.localPort)
  online.set(peer.id,peer)
  if(!old)directoryChange(u)
  if(!peer.monitor&&db.fire?.collection){
   const ref=db.fire.collection('users').doc(u.id)
   if(ref.onSnapshot)peer.monitor=ref.onSnapshot(snap=>{
    if(peer.closed||online.get(u.id)!==peer)return
    const doc=snap.data()
    if(doc?.isBanned&&(!doc.banEnd||doc.banEnd>Date.now())){
     disconnect(peer,'Блокировка · '+(doc.reason||'Решение модератора'))
     return
    }
    const before=db.find(u.id),after=db.applyAccess(u.id,doc)
    if(before&&after&&role(before)!==role(after)){
     if(peer.player){
      if(before.developer&&!after.developer&&peer.arena.game.phase==='battle'&&!peer.arena.game.winner)peer.arena.tools(peer,{})
      if(before.developer!==after.developer)peer.arena.world.developerLoadout(peer.player,!!after.developer)
      peer.player.badge=role(after)
      peer.arena.broadcast(peer.arena.frame())
     }
     peer.pushProfile();directoryChange(after)
    }
   },()=>{peer.monitor=null})
  }
  if(peer.player){
   if(peer.player.badge==='developer'&&!u.developer){
    peer.arena.world.developerLoadout(peer.player,false)
    if(peer.arena.game.phase==='battle'&&!peer.arena.game.winner)peer.arena.tools(peer,{})
    if(modes[peer.arena.game.mode].experimental)exit(peer,'Ранний доступ отключён')
   }
   if(peer.player)Object.assign(peer.player,{badge:role(u),skin:u.skin,agentQuality:u.agentQuality,finishQuality:u.finishQuality,finishes:normalizeFinishes(u.finishes)})
  }
  if(previous&&(role(previous)!==role(u)||previous.email!==u.email))peer.pushProfile()
  return peer.profile()
 }
 function rooms(){
  return Array.from(arenas.values(),a=>({code:a.code,title:a.title,map:a.map,canMove:!a.locked&&!a.practice&&a.access!=='match'&&!a.game.winner&&a.members.size<modes[a.game.mode].capacity,owner:a.leader?.player?.name||'Сервер',mode:a.game.mode,phase:a.game.winner?'over':a.game.phase,locked:a.locked,
   players:a.players.map(p=>({name:p.name,bot:p.bot,ref:p.id}))}))
 }
 async function staff(peer,d){
  const u=db.find(peer.id)
  requireThat(u&&!banned(u)&&(u.developer||u.admin))
  requireThat(u.developer||['directory','list','kick','ban'].includes(d.op))
  if(d.op==='orders')return store.list()
  if(d.op==='review'){
   const order=await store.review(u,d)
   online.get(order.player)?.pushProfile()
   return order.state
  }
  if(d.op==='directory'){
   const page=await db.directory(d.after,u.developer)
   requireThat(online.get(u.id)===peer&&role(db.find(u.id))===role(u))
   peer.watchingRoster=true
   return {...page,players:page.players.map(p=>{
    const v=online.get(p.id)
    return {...p,online:!!v,seat:v?.ref,ticket:v?.arena?.game.round,phase:v?.arena?.game.phase||(v?'menu':'offline')}
   })}
  }
  if(d.op==='list')return {servers:rooms(),players:Array.from(online.values(),v=>({...rosterEntry(db.find(v.id),u.developer),ping:v.rtt??null,room:v.arena?.code}))}
  if(d.op==='server'){
   requireThat(u.developer)
   const arena=arenas.get(d.code)
   requireThat(arena,'Сервер уже закрыт')
   switch(d.action){
    case 'lock':arena.locked=true;break
    case 'unlock':arena.locked=false;break
    case 'restart':arena.reset(arena.game.mode,true);break
    case 'close':for(const v of [...arena.members.values()])exit(v,'Сервер закрыт разработчиком');break
    default:throw new Denied('Неизвестная команда')
   }
   db.log(u.id,d.action,d.code);return true
  }
  if(d.op==='tools'||d.op==='bot'){
   requireThat(u.developer&&peer.arena,'Открой свой сетевой матч')
   if(d.op==='tools')peer.arena.tools(peer,d)
   else peer.arena.addBot(d.x,d.z,!!d.roof)
   db.log(u.id,d.op,peer.arena.code);return true
  }
  const p=await db.lookup(d.target,!u.developer)
  requireThat(online.get(u.id)===peer&&role(db.find(u.id))===role(u))
  requireThat(p,'Проверь ник, UID или почту')
  const live=online.get(p.id)
  if(d.op==='find')return db.summary(p)
  if(d.op==='move'){
   const dest=arenas.get(d.code)
   requireThat(u.developer&&live&&(!p.developer||p.id===u.id),'Игрок не в сети')
   requireThat(dest&&dest!==live.arena&&dest.access!=='match'&&!dest.practice,'Выбери другую открытую комнату')
   dest.checkJoin(live)
   exit(live);dest.join(live)
   live.send({type:'moved',code:dest.code,frame:dest.frame()})
   db.log(u.id,'move',p.id,d.code);return db.summary(p)
  }
  if(d.op==='kick'){
   requireThat(live?.arena&&!p.developer&&p.email?.toLowerCase()!==ownerMail&&(u.developer||!p.admin))
   requireThat(live!==peer&&(!d.ticket||live.arena.game.round===d.ticket),'Матч уже сменился')
   const reason=String(d.reason||'').trim().slice(0,120)
   exit(live,'Отключён модератором'+(reason?' · '+reason:''));db.log(u.id,'kick',p.id);return db.summary(p)
  }
  if(d.op==='grant'){
   requireThat(u.developer)
   const {kind,index:i,count=1}=d
   requireThat(integer(i,100)&&integer(count,99)&&count>=1,'Проверь количество')
   const type=kind==='skin'?'agent':kind
   const player=await db.update(p.id,user=>{
    const inv=user.inventory
    if(type==='agent'&&i<4){requireThat(inv.agents.includes(i),'Агент доступен в магазине');user.skin=i}
    else if(type==='finish'&&i<finishCount){
     requireThat(integer(d.weapon,guns.length-1),'Выбери оружие')
     requireThat(inv.skins.includes(i),'Окраска доступна в магазине')
     user.finishes[d.weapon]=i
    }else if(type==='gun'&&guns[i]){if(!inv.guns.includes(i))inv.guns.push(i)}
    else if(type==='item'&&consumables[i]||type==='case'&&i<3){
     const bag=type==='item'?inv.items:inv.cases
     requireThat(bag[i]+count<=999,'Склад заполнен')
     bag[i]+=count
    }else throw new Denied('Неизвестный предмет')
   })
   const v=online.get(p.id),arena=v?.arena
   let applied=false
   if(arena){
    if(type==='finish'){v.player.finishes=normalizeFinishes(player.finishes);applied=true}
    if(type==='gun'||type==='agent')applied=arena.grant(v,type==='agent'?'skin':type,i,count)
    if(type==='item')applied=await arena.deliver(v,true)
   }
   db.log(u.id,d.op,p.id,[type,i,count,d.weapon].join('/'));v?.pushProfile()
   return {applied,player:db.summary(player)}
  }
  const changed=await db.moderate(u,p.id,target=>{
   requireThat(!target.developer&&target.email?.toLowerCase()!==ownerMail&&target.id!==u.id&&(u.developer||!target.admin))
   if(d.op==='role'){
    requireThat(u.developer&&typeof d.admin==='boolean')
    requireThat(d.expectedAdmin==null||d.expectedAdmin===target.admin,'Права уже изменились')
    target.admin=d.admin
   }else if(d.op==='ban'){
    const reason=String(d.reason||'').trim()
    requireThat(reason.length>0&&reason.length<=160&&integer(d.minutes,5256000),'Укажи причину и срок в минутах')
    target.reason=reason;target.banEnd=d.minutes?Date.now()+d.minutes*60000:Number.MAX_SAFE_INTEGER
   }else if(d.op==='unban'){target.reason='';target.banEnd=0}
   else throw new Denied('Неизвестное действие')
  })
  db.log(u.id,d.op,p.id,JSON.stringify([changed.admin,changed.reason,changed.banEnd]))
  const v=online.get(p.id)
  if(v){
   if(banned(changed))disconnect(v,banNotice(changed))
   else{if(v.player)v.player.badge=role(changed);v.pushProfile()}
  }
  directoryChange(changed)
  return db.summary(changed,u.developer)
 }
 async function rpc(peer,d){
  if(d.op==='probe')return instance
  if(d.op==='guest'&&guestOnly&&!peer.id)return authenticate(peer,randomUUID(),d.name)
  if(d.op==='exchange'&&auth&&!peer.id)return google.redeem(d.code,d.proof)
  if(d.op==='auth'&&!guestOnly)return authenticate(peer,d.token,d.name)
  requireThat(peer.id&&!peer.closed&&online.get(peer.id)===peer,'Войди в профиль')
  const p=db.find(peer.id),a=peer.arena
  requireThat(!banned(p),banNotice(p))
  if(d.op==='closeDirectory'){peer.watchingRoster=false;return true}
  if(d.op==='shopPass'){requireThat(!guestOnly);return store.issuePass(p)}
  if(d.op==='openCase'){
   requireThat(!guestOnly)
   await db.update(peer.id,user=>require('./products.cjs').openCase(user,d.index))
   return peer.profile()
  }
  if(d.op==='browse')return {ping:peer.rtt??null,rooms:directory(arenas,peer,p,d.code)}
  if(d.op==='search'){queue.search(peer,p,d);return true}
  if(d.op==='cancel'){queue.cancel(peer);return true}
  if(d.op==='accept'){queue.accept(peer,d.id);return true}
  if(d.op==='contacts'){
   requireThat(!guestOnly&&Array.isArray(d.friends)&&d.friends.length<=100,'Максимум 100 друзей')
   const seen=new Set([p.invite])
   const list=d.friends.map(f=>{
    requireThat(typeof f?.peer==='string'&&/^[A-HJ-NP-Z2-9]{16}$/.test(f.peer)&&!seen.has(f.peer)&&typeof f.secret==='string'&&/^[A-HJ-NP-Z2-9]{24}$/.test(f.secret),'Проверь код друга')
    seen.add(f.peer)
    return {peer:f.peer,secret:f.secret,name:String(f.name||'').slice(0,16)}
   })
   await db.update(peer.id,user=>{user.friends=list})
   return true
  }
  if(d.op==='style'||d.op==='profile'){
   const saved=await db.update(peer.id,user=>{
    const q=d.quality??4
    const owns=(kind,i)=>i===0||integer(q,4)&&user.inventory.variants.includes(kind+'-'+i+'-q'+q)
    if(d.op==='profile'){
     user.name=nickname(d.name)
     requireThat(integer(d.avatar,7)&&d.skin===user.skin,'Проверь аватар')
     user.avatar=d.avatar;user.skin=d.skin
    }else if(d.kind==='agent'){
     requireThat(integer(d.index,3)&&owns('agent',d.index),'Сначала купи агента в магазине')
     user.agentQuality=q
     user.skin=d.index
    }else{
     requireThat(d.kind==='weapon'&&integer(d.weapon,guns.length-1)&&integer(d.index,5)&&owns('finish',d.index),'Сначала купи окраску в магазине')
     user.finishes[d.weapon]=d.index;user.finishQuality[d.weapon]=q
    }
   })
   if(d.op==='profile')directoryChange(saved)
   if(peer.player)Object.assign(peer.player,{name:saved.name,avatar:saved.avatar,skin:saved.skin,agentQuality:saved.agentQuality,finishQuality:saved.finishQuality,finishes:normalizeFinishes(saved.finishes)})
   return peer.profile()
  }
  if(d.op==='leave'){exit(peer);return true}
  if(d.op==='create'||d.op==='join'){
   requireThat(!a&&!queue.has(peer),'Сначала выйди из лобби или останови поиск')
   let dest=arenas.get(d.code)
   if(d.op==='create'){
    requireThat(Object.hasOwn(modes,d.mode),'Неизвестный режим')
    if(modes[d.mode].experimental)requireThat(p.developer)
    const options=await roomOptions(d,p)
    requireThat(!peer.closed&&online.get(peer.id)===peer)
    let id=code();while(arenas.has(id))id=code()
    dest=new Arena(id,peer,d.mode,db,options)
   }else if(dest){
    await checkPassword(dest,peer,d.password)
    requireThat(!peer.closed&&online.get(peer.id)===peer&&arenas.get(d.code)===dest,'Лобби уже закрыто')
    requireThat(dest.access!=='match','Состав уже утверждён')
   }
   requireThat(dest,'Нет лобби с таким кодом на этом сервере')
   dest.join(peer);if(d.op==='create')register(dest,peer.ws.entry===local?null:peer.ws.entry)
   if(d.op==='create'&&d.practice){
    dest.locked=dest.practice=true;dest.reset(d.mode,true)
   }
   if(peer.delivery){await peer.delivery;peer.delivery=null;requireThat(peer.arena===dest,'Лобби закрыто')}
   return {code:dest.code,frame:dest.frame()}
  }
  if(['start','mode','friends'].includes(d.op)){
   requireThat(a&&a.leader===peer)
   if(d.op==='friends')a.friends=!!d.enabled
   else if(d.op==='start'){
    requireThat(a.game.phase==='lobby'||a.game.winner,'Бой уже начался')
    const bots=d.bots??0
    requireThat(Number.isInteger(bots)&&bots>=0&&bots<=16&&(!bots||a.access!=='match'),'Выбери от 0 до 16 ботов')
    requireThat(a.members.size+bots>=2||p.developer,'Пригласи друга или добавь ботов')
    a.reset(a.game.mode,true,bots)
   }else{
    requireThat(!a.dedicated,'Режим фиксирован настройками сервера')
    requireThat(a.game.phase==='lobby','Уже начался бой')
    a.reset(d.mode,false)
   }
   a.broadcast(a.frame());return true
  }
  requireThat(p.admin||p.developer)
  // Recheck the provider before privileged mutations, including removal of a linked identity.
  await authenticate(peer,peer.token)
  return staff(peer,d)
 }
 wsServer.on('connection',ws=>{
  let peer={ws,opened:Date.now(),ref:randomBytes(8).toString('hex'),last:Date.now(),checked:Date.now(),alive:true,
   sendText(str,frame=false){if(this.ws.readyState===1&&this.ws.bufferedAmount<512000)this.ws.send(str,{compress:compressFrames&&frame})},
   send(value){this.sendText(JSON.stringify(value))},
   profile(){const p=db.find(this.id);return {...db.profile(p),guest:guestOnly,ref:this.ref,email:this.email,google:this.google,early:p.developer?tests:[],store:store.enabled,pending:p.developer||p.admin?store.count():0}},
   pushProfile(){this.send({type:'profile',profile:this.profile()})}}
  ws.pilot=peer
 let quota=140,calls=0,pending=0,serial=Promise.resolve()
  ws.on('pong',data=>{
   if(ws!==peer.ws||data.toString()!==peer.beat)return
   peer.alive=true
   const ms=Math.max(1,Math.round(performance.now()-peer.pingAt))
   peer.rtt=peer.rtt===undefined?ms:Math.round(peer.rtt*.65+ms*.35)
  })
  peer.ping=()=>{
   if(peer.ws.readyState!==1)return
   peer.alive=false;peer.pingAt=performance.now();peer.beat=randomBytes(8).toString('hex')
   peer.ws.ping(peer.beat)
  }
  peer.ping()
  ws.on('error',()=>ws.terminate())
  ws.on('close',()=>{
   if(peer.ws!==ws)return
   if(peer.switchKey)switchKeys.delete(peer.switchKey)
   if(peer.id)log('Выход · '+(db.find(peer.id)?.name||peer.ref))
   peer.monitor?.();peer.monitor=null
   peer.closed=true;peer.token=null;exit(peer)
   if(online.get(peer.id)===peer){
    online.delete(peer.id)
    if(guestOnly)db.forgetGuest(peer.id)
   }
  })
  ws.on('message',(buf,binary)=>{
   if(binary||peer.closed||peer.ws!==ws)return
   if(Date.now()-peer.last>1000){quota=140;calls=0;peer.last=Date.now()}
   if(--quota<0)return ws.close(1008)
   let d
   try{d=JSON.parse(buf)}catch{return}
   if(!d||typeof d!=='object')return
   // Move an already authenticated session to a fresh socket before the
   // hosting proxy's request deadline. Never send the ticket in a URL.
   if(edge&&d.type==='switchSocket'){
    const owner=switchKeys.get(d.key)
    if(peer.id||pending||calls||!owner||owner.closed||owner.ws.readyState!==1||
       owner.switchUntil<Date.now()||online.get(owner.id)!==owner)return ws.close(1008)
    switchKeys.delete(d.key);owner.switchKey=null
    const old=owner.ws
    peer.closed=true;peer=owner;peer.ws=ws;ws.pilot=peer;old.pilot=null
    peer.opened=Date.now();peer.alive=true
    peer.send({type:'switched'});peer.ping()
    // The client closes its previous socket after receiving the acknowledgement.
    setTimeout(()=>{if(old.readyState===1)old.close(1000)},5000).unref()
    return
   }
   if(d.type==='rpc'&&integer(d.req,2147483647)){
    if(++calls>18||pending>=6)return peer.send({type:'result',req:d.req,error:'Слишком часто'})
    pending++
    serial=serial.then(async()=>{
     if(peer.closed)return
     try{peer.send({type:'result',req:d.req,result:await rpc(peer,d)})}
     catch(err){peer.send({type:'result',req:d.req,error:err instanceof Denied?err.message:'Ошибка сервера. Проверь подключение.'})}
     finally{pending--}
    })
    return
   }
   if(!peer.arena||online.get(peer.id)!==peer)return
   const a=peer.arena
   if(d.type==='input'&&safeInput(d)&&d.round===a.game.round&&d.seq>(peer.input?.seq||0)){
    peer.input={...d,stamp:performance.now()}
   }else if(d.type==='voice'&&typeof d.data==='string'&&d.data.length<=5000&&/^[a-zA-Z0-9+/]+=*$/.test(d.data)||
            d.type==='text'&&typeof d.text==='string'&&d.text.length<=150){
    for(const q of a.members.values())if(q!==peer)q.send({type:d.type,from:peer.ref,text:d.type==='text'?d.text:undefined,data:d.type==='voice'?d.data:undefined})
   }
  })
 })
 function step(node){
  const now=performance.now()
  for(const a of node.games){
   if(!a.members.size)continue
   try{
    a.step(now)
    if(!a.sent||now-a.sent>=(a.game.phase==='battle'&&!a.game.winner?64:800)){
     a.sent=now;a.broadcast(a.frame())
    }
   }catch(e){
    console.error('Arena stopped:',e.name)
    for(const peer of [...a.members.values()])exit(peer,'Ошибка матча')
   }
  }
 }
 const tick=setInterval(()=>{queue.tick();step(local)},1000/30)
 async function startNode(spec,bind){
  const node={...spec,games:new Set(),started:Date.now()}
  const srv=node.service=listener(node)
  await new Promise((ok,fail)=>{
   const error=e=>{e.port=spec.port;fail(e)}
   srv.once('error',error)
   srv.listen(spec.port,bind,()=>{srv.off('error',error);ok()})
  })
  node.port=srv.address().port
  try{
   const a=new Arena(code(),null,spec.mode,db,{title:spec.name,map:spec.map,access:'public'})
   a.dedicated=true;node.home=a
   register(a,node);hosts.set(node.port,node)
   node.timer=setInterval(()=>step(node),1000/30)
   log('Арена · '+spec.name+' · TCP '+node.port)
   return node
  }catch(e){srv.close();throw e}
 }
 async function stopNode(port){
  const node=hosts.get(port)
  if(!node)return
  hosts.delete(port);clearInterval(node.timer)
  for(const a of [...node.games]){
   for(const v of [...a.members.values()])exit(v,'Перезапуск игрового сервера')
   forget(a)
  }
  for(const ws of wsServer.clients)if(ws.entry===node)ws.terminate()
  await new Promise(done=>{node.service.close(done);node.service.closeAllConnections()})
  log('Остановлен · TCP '+port)
 }
 const pulse=setInterval(()=>{
  for(const ws of wsServer.clients){
   const peer=ws.pilot
   if(!peer)continue
   if(!peer.alive&&performance.now()-peer.pingAt>14000||!peer.id&&Date.now()-peer.checked>15000){ws.terminate();continue}
   if(peer.alive)peer.ping()
   if(edge&&peer.id&&!peer.closed&&Date.now()-peer.opened>=(edge.rotateAfter||3000000)&&(!peer.switchUntil||peer.switchUntil<Date.now())){
    if(peer.switchKey)switchKeys.delete(peer.switchKey)
    peer.switchKey=randomBytes(32).toString('base64url');peer.switchUntil=Date.now()+20000
    switchKeys.set(peer.switchKey,peer);peer.send({type:'switchOffer',key:peer.switchKey})
   }
   if(peer.id&&!peer.closed&&Date.now()-peer.checked>=60000){
    const token=peer.token
    authenticate(peer,token,undefined,true).catch(()=>{if(!peer.closed&&token===peer.token)disconnect(peer,'Войди повторно для проверки аккаунта')})
   }
  }
 },5000)
 async function stop(){
  clearInterval(tick);clearInterval(pulse)
  await Promise.all([...hosts.keys()].map(stopNode))
  for(const peer of online.values())disconnect(peer,'Сервер остановлен')
  for(const ws of wsServer.clients)ws.terminate()
  wsServer.close();await new Promise(r=>{service.close(r);service.closeAllConnections()});await store.close();await db.close()
 }
 return {service,stop,arenas,online,db,queue,hosts,startNode,stopNode,shopEnabled:store.enabled}
}
module.exports={createService}
if(require.main===module)require('./launch.cjs').main()
