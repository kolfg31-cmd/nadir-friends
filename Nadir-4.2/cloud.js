// Registered matches run on the account server. Guest rooms retain the original protocol.
const defaultHub='NADIR_DEFAULT_ORIGIN'
const localRef=clientId
let config=read('firebaseServer',null),session=null,pilot=null,verifier='',firebaseAuth=null
try{localStorage.removeItem('nadir.auth')}catch{}
let socket=null,rpcNumber=0,renewTimer
const pendingCalls=new Map()
function rpc(op,fields={}){
 if(webArena)return webArena.rpc(op,fields)
 return new Promise((resolve,reject)=>{
  if(socket?.readyState!==1)return reject(Error('Нет связи с сервером аккаунтов'))
  const req=++rpcNumber
  const timer=setTimeout(()=>{pendingCalls.delete(req);reject(Error('Сервер не ответил'))},17000)
  pendingCalls.set(req,{resolve,reject,timer})
  socket.send(JSON.stringify({...fields,type:'rpc',op,req}))
 })
}
function dropSocket(){
 const old=socket;socket=null;old?.close()
 for(const call of pendingCalls.values()){clearTimeout(call.timer);call.reject(Error('Соединение закрыто'))}
 pendingCalls.clear()
}
function restoreGuest(reason=''){
 webArena?.stopPresence?.();$('playerDirectory').close();closeDirectory()
 clearTimeout(renewTimer)
 resetFinder(true)
 if(room?.managed)leaveGame()
 dropSocket()
 session=pilot=null;clientId=localRef;verifier='';switchContacts(null)
 $('email').value=''
 $('confirm').hidden=true;$('authCode').value=$('authLink').value=$('password').value=''
 $('wardrobe').close();$('staff').close();$('labPanel').close();finishes=normalizeFinishes([])
 nick=read('name',guestName);avatar=read('guestAvatar',0);setSkin(0);updateEarly()
 renderProfile();broadcastStatus()
 if(reason){$('authMsg').textContent=reason;tip(reason)}
}
function cloudFrame(data){
 if(!room?.managed||data.seq<=received||!Object.hasOwn(modes,data.mode)||!data.players.some(p=>p.id===clientId))return
 received=data.seq;lastHost=performance.now();data.drops=unpackDrops(data.drops)
 updateState(data,lastHost)
}
// Optional regional gateways must terminate on this same arena service. Probes carry no credentials.
async function quickestRoute(){
 const primary=config.server
 if(!config.edges?.length)return primary
 const origins=[...new Set([primary,...config.edges])]
 const results=[],sockets=[]
 let finish
 const done=new Promise(resolve=>finish=resolve)
 const cutoff=setTimeout(finish,4200)
 let grace
 await Promise.race([done,Promise.allSettled(origins.map(origin=>new Promise(resolve=>{
  const ws=new WebSocket(origin.replace(/^http/,'ws')+'/arena')
  sockets.push(ws)
  let then,instance,count=0
  const times=[]
  const probe=()=>{then=performance.now();ws.send(JSON.stringify({type:'rpc',op:'probe',req:++count}))}
  ws.onopen=probe;ws.onclose=resolve
  ws.onmessage=e=>{
   const data=JSON.parse(e.data)
   if(data.req!==count||typeof data.result!=='string')return ws.close()
   times.push(performance.now()-then);instance=data.result
   if(count<3)return probe()
   results.push({origin,instance,ping:times.sort((a,b)=>a-b)[1]})
   if(origin===primary)grace=setTimeout(finish,380)
   resolve()
  }
 })))])
 clearTimeout(cutoff);clearTimeout(grace)
 for(const ws of sockets)ws.close()
 const local=results.find(v=>v.origin===primary)
 return local?results.filter(v=>v.instance===local.instance).sort((a,b)=>a.ping-b.ping)[0].origin:primary
}
function rotateCloudSocket(old,key){
 if(old!==socket||old.readyState!==1||typeof key!=='string')return
 const next=new WebSocket(old.url)
 const timer=setTimeout(()=>next.close(),15000)
 next.onclose=()=>clearTimeout(timer)
 next.onopen=()=>{
  if(old!==socket)return next.close()
  next.send(JSON.stringify({type:'switchSocket',key}))
 }
 next.onmessage=e=>{
  if(old!==socket||JSON.parse(e.data).type!=='switched')return next.close()
  clearTimeout(timer)
  next.onmessage=old.onmessage;next.onclose=old.onclose;socket=next
  old.close(1000)
 }
}
async function attachSocket(){
 dropSocket()
 const route=await quickestRoute()
 return new Promise((resolve,reject)=>{
  const conn=socket=new WebSocket(route.replace(/^http/,'ws')+'/arena')
  const timer=setTimeout(()=>{conn.close();reject(Error('Сервер аккаунтов не отвечает'))},11000)
  conn.onopen=()=>{clearTimeout(timer);resolve()}
  conn.onclose=function(){
   clearTimeout(timer);reject(Error('Нет подключения к серверу аккаунтов'))
   if(this===socket){if(pilot)restoreGuest('Связь с сервером прервалась. Войди снова.');else dropSocket()}
  }
  conn.onmessage=function(e){
   if(this!==socket)return
   const d=JSON.parse(e.data)
   if(d.type==='switchOffer')return rotateCloudSocket(this,d.key)
   if(d.type==='result'){
    const call=pendingCalls.get(d.req)
    if(!call)return
    clearTimeout(call.timer);pendingCalls.delete(d.req)
    if(d.error)call.reject(Error(d.error));else call.resolve(d.result)
   }else if(d.type==='expired')restoreGuest(d.reason)
   else if(d.type==='queue')queueEvent(d)
   else if(d.type==='moved'){
    if(room?.managed){room=null;leaveGame()}
    enterArena(d,'moved');tip('Разработчик перенёс тебя в другую комнату')
   }
   else if(d.type==='orders'&&pilot){pilot.pending=d.count;updateOrderCount()}
   else if(d.type==='warning')tip(d.reason)
   else if(d.type==='matched')enterArena(d,'matched')
   else if(d.type==='profile')applyPilot(d.profile)
   else if(d.type==='directoryChange'&&canModerate()&&directoryActive())ingestRoster([d.entry])
   else if(d.type==='exit'&&room?.managed)leaveGame(d.reason)
   else if(d.type==='frame')cloudFrame(d)
   else if(room?.managed&&(d.type==='text'||d.type==='voice'))receive(d)
  }
 })
}
async function cloudJoin(mode,code,options={}){
 if(mode==='guest'&&!/^N[A-HJ-NP-Z2-9]{15}$/.test(code))throw Error('Для профиля нужен код сетевого сервера N…')
 let result
 try{result=await rpc(mode==='guest'?'join':'create',{code,mode:$('mode').value,map:$('soloMap').value,practice:mode==='solo',...options})}
 catch(e){
  if(mode==='guest'&&e.message==='Нужен пароль'&&!options.password){askPassword(code);return}
  throw e
 }
 enterArena(result,mode)
}
function enterArena(result,mode){
 resetFinder(true)
 renderSector(result.frame.map||'frontier')
 host=solo=false;received=0;lastHost=performance.now()
 room={managed:true,code:result.code,ready:()=>socket?.readyState===1,
  send:async packet=>{
   if(packet.type==='bye'){await rpc('leave').catch(()=>{});return}
   if(socket?.readyState===1&&socket.bufferedAmount<200000)socket.send(JSON.stringify(packet))
  },close:()=>{}}
 $('social').close();$('labPanel').close();$('account').close();$('menu').hidden=true
 cloudFrame(result.frame)
 if(result.frame.phase==='lobby')openLobby()
 if(ownsRoom()&&mode==='host')rpc('friends',{enabled:$('allow').checked}).catch(e=>tip(e.message))
 sendFrame();broadcastStatus()
}
function ownsRoom(){return host||!!(room?.managed&&state?.lead===clientId)}
function useCloud(op,d){rpc(op,d).catch(e=>tip(e.message))}
function privateGameHost(host){
 const v=host.split('.').map(Number)
 return v.length===4&&v.every(n=>Number.isInteger(n)&&n>=0&&n<=255)&&([10,25,26].includes(v[0])||v[0]===192&&v[1]===168||v[0]===172&&v[1]>=16&&v[1]<=31||v[0]===169&&v[1]===254)
}
async function setupEndpoint(value,auto=false){
 let server
 try{server=new URL(value.trim())}catch{throw Error('Введи полный адрес сервера, начиная с https://')}
 const unsecured=server.protocol==='http:'&&!['localhost','127.0.0.1'].includes(server.hostname)
 if(!['https:','http:'].includes(server.protocol)||unsecured&&!privateGameHost(server.hostname))throw Error('Для внешнего сервера нужен HTTPS')
 if(/^\/play\/?$/.test(server.pathname))server.pathname='/'
 if(server.username||server.password||server.pathname!=='/'||server.search||server.hash)throw Error('Нужен адрес сервера без пути')
 if(unsecured&&window.isSecureContext){
  if(window.chrome?.webview&&!auto){
   window.chrome.webview.postMessage('guest:'+server.origin)
   return
  }
  throw Error('Для гостевой игры открой '+server.origin+'/play/ в браузере')
 }
 const cold=server.hostname.endsWith('.onrender.com')
 const spinner=$(auto?'status':'authMsg'),abort=new AbortController()
 const timer=setTimeout(()=>abort.abort(),cold?95000:auto?2600:10000)
 let canceled=false,notice,details
 if(cold){
  notice=document.createElement('span')
  notice.textContent='Запускаем сервер. Это может занять около минуты. '
  details=document.createElement('button')
  details.type='button';details.textContent=auto?'Пропустить':'Отмена'
  details.onclick=()=>{canceled=true;abort.abort()}
  spinner.replaceChildren(notice,details)
 }
 let response
 try{
  const res=await fetch(server.origin+'/config',{cache:'no-store',redirect:'error',signal:abort.signal})
  if(!res.ok)throw Error('Сервер не ответил')
  response=await res.json()
 }catch(err){
  if(canceled)return
  if(cold)throw Error('Сервер ещё не готов. Повтори вход в профиле или создай лобби без подключения.')
  throw err
 }finally{
  clearTimeout(timer);notice?.remove();details?.remove()
 }
 const {firebase,version,edges,guestOnly}=response
 if(unsecured&&(!guestOnly||firebase))throw Error('Вход в аккаунт требует HTTPS')
 if(auto&&(pilot||room||state||starting))return
 if(auto&&config?.firebase&&(guestOnly||firebase?.projectId!==config.firebase.projectId))throw Error('Проект Firebase изменился. Подтверди адрес сервера в профиле.')
 if(version!=='3.4'||(guestOnly!==true&&(!firebase?.apiKey||!firebase?.authDomain||!firebase?.projectId||!firebase?.appId)))throw Error('Проверь настройки сервера «Надир»')
 const routes=Array.isArray(edges)?edges.filter(v=>typeof v==='string'&&/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(v)).slice(0,5):[]
 if(firebaseAuth&&config?.server!==server.origin)await NadirFirebase.signOut(firebaseAuth)
 config={server:server.origin,firebase:guestOnly?null:firebase,guestOnly:guestOnly===true,edges:unsecured?[]:routes}
 firebaseAuth=null
 save('firebaseServer',config);verifier='';$('confirm').hidden=true;renderProfile()
 $('authMsg').textContent='Подключён '+server.host
 if(config.guestOnly)await loginVisitor();else await resumeAccount()
}
async function loginVisitor(){
 if(!config?.guestOnly||pilot)return
 await attachSocket()
 try{applyPilot(await rpc('guest',{name:nick}));$('authMsg').textContent='Гостевой вход до отключения от сервера'}
 catch(e){dropSocket();throw e}
}
async function getAccount(){
 if(!config?.firebase)throw Error('Сначала подключи сервер с Firebase')
 if(!firebaseAuth){
  const F=NadirFirebase,name='nadir-'+config.server+'-'+config.firebase.projectId
  const app=F.getApps().find(a=>a.name===name)||F.initializeApp(config.firebase,name)
  firebaseAuth=F.initializeAuth(app,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]})
  firebaseAuth.languageCode='ru'
 }
 await firebaseAuth.authStateReady()
 return firebaseAuth
}
async function resumeAccount(){
 if(!config?.firebase||pilot||room||state||starting)return
 const auth=await getAccount()
 if(auth.currentUser?.emailVerified&&!pilot&&!room)await logged(auth.currentUser)
}
async function logged(user){
 $('password').value=''
 if(!user?.emailVerified)throw Error('Подтверди почту по ссылке из письма и войди снова.')
 if(webArena)return webArena.login(user)
 const fresh=!pilot,token=await user.getIdToken(fresh)
 if(firebaseAuth?.currentUser!==user||fresh&&room)return
 if(fresh){await attachSocket();if(room||firebaseAuth?.currentUser!==user){dropSocket();return}}
 let profile
 try{profile=await rpc('auth',{token,name:$('nick').value||nick})}
 catch(e){if(fresh)dropSocket();throw e}
 if(firebaseAuth?.currentUser!==user){dropSocket();return}
 session=user;clearTimeout(renewTimer);applyPilot(profile)
 $('confirm').hidden=true;$('authLink').value=$('authCode').value=verifier=''
 $('authMsg').textContent='Профиль подключён'
 renewTimer=setTimeout(async()=>{
  if(session!==user)return
  try{await user.getIdToken(true);if(session===user)await logged(user)}
  catch{if(session===user)restoreGuest('Не удалось продлить сессию. Проверь подключение.')}
 },45*60*1000)
}
async function authChallenge(secret){
 const digest=await crypto.subtle.digest('SHA-256',codec.encode(secret))
 return btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')
}
async function beginGoogle(){
 if(webArena)return webArena.google()
 await getAccount()
 verifier=randomCode(64)
 const url=config.server+'/callback#'+await authChallenge(verifier)
 $('authLink').value=url;$('authCode').value='';$('confirm').hidden=false
 await copy(url);$('authCode').scrollIntoView({block:'nearest'})
}
async function finishGoogle(){
 const code=$('authCode').value.trim()
 if(!verifier||!code)throw Error('Вставь код со страницы входа')
 const auth=await getAccount()
 await attachSocket()
 let key
 try{key=await rpc('exchange',{code,proof:verifier})}finally{dropSocket()}
 const {user}=await NadirFirebase.signInWithCustomToken(auth,key)
 await logged(user)
}
