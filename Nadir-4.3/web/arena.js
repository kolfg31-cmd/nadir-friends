// Firebase Hosting edition. The lobby owner runs the same simulation as a guest host.
// Firestore rules guard all privileged writes. Match results stay local.
const NadirWebArena=(()=>{
 const F=NadirFirebase
 const site=__NADIR_PUBLIC_SETTINGS__
 const prefixes={frontier:'F',reactor:'K',docks:'L'}
 const sector=code=>Object.keys(prefixes).find(x=>prefixes[x]===code?.[0])
 let db,store,googleLabel='Войти через Google',windowsLogin,windowsProfile
 const android=location.origin==='https://nadir.invalid'
 /* PROFILE_ADAPTER */
 function settings(uid){return F.doc(store,'users',uid,'settings','web')}
 function profile(){
  const dev=pilot?.role==='developer'
  $('profile').querySelector('small').textContent=dev?'★ Разработчик ›':pilot?.role==='admin'?'Администратор ›':'Профиль ›'
  $('config').hidden=true
  $('loginForm').hidden=!!session
  $('logout').hidden=!session
  $('credentials').hidden=false
  $('google').hidden=!!session
  $('showQuick').textContent=session?'Лобби Firebase':googleLabel
  $('showRooms').textContent=session?'Профиль':'Вход по почте'
  $('create').textContent='Лобби с гостями'
  if(windowsProfile)windowsProfile()
  if(session){
   $('identity').textContent='Firebase · '+session.email
   $('statScope').textContent='Профиль и снаряжение сохранены в Firebase. Статистика тренировок хранится на устройстве.'
   if(dev){
    if($('early').parentNode.nextElementSibling!==$('collection'))$('collection').before($('early').parentNode)
    $('stored').textContent+='\nОткрыто вариантов · '+pilot.inventory.variants.length
    $('balance').textContent='Все предметы · '+pilot.inventory.variants.length+' вариантов'
   }
   if(pilot?.role==='admin')$('openStaff').hidden=$('roomStaff').hidden=true
  }
 }
 async function start(){
  config={firebase:site,guestOnly:false,server:location.origin}
  $('showQuick').onclick=()=>session?enter('firebase'):$('google').click()
  $('showRooms').onclick=()=>$('profile').click()
  $('showQuick').disabled=true
  $('config').hidden=true
  try{
   const app=F.initializeApp(site,'nadir-hosting')
   /* PACKAGED_AUTH */
   firebaseAuth=android||location.protocol==='file:'||location.hostname==='game.nadir.invalid'?F.initializeAuth(app,{persistence:[F.indexedDBLocalPersistence,F.browserLocalPersistence]}):F.getAuth(app)
   firebaseAuth.languageCode='ru'
   db=F.getDatabase(app)
   store=F.getFirestore(app)
   __NADIR_LOCAL_TEST__
   await firebaseAuth.authStateReady()
   if(!room&&!state&&!starting)await resumeAccount()
  }catch(e){$('authMsg').textContent=authError(e);tip('Проверь вход в профиле')}
  finally{$('showQuick').disabled=false;renderProfile()}
 }
 function deviceGoogle(){
  return new Promise((resolve,reject)=>{
   if(window.nadirGoogleResult)return reject(Error('Выбери аккаунт Google в открытом окне.'))
   const timeout=setTimeout(()=>window.nadirGoogleResult?.('','timeout'),120000)
   window.nadirGoogleResult=(token,error)=>{
    clearTimeout(timeout);delete window.nadirGoogleResult
    if(error==='cancel')return resolve(null)
    if(!token||error)return reject(Error('Google недоступен. Проверь аккаунт на телефоне и обнови сервисы Google Play. Можно войти по почте.'))
    resolve(F.signInWithCredential(firebaseAuth,F.GoogleAuthProvider.credential(token)))
   }
   location.href='nadir-auth://google'
  })
 }
 function logout(){if(android)location.href='nadir-auth://logout'}
 async function google(){
  if(!firebaseAuth)throw Error('Дождись подключения к Firebase')
  try{
   const provider=new F.GoogleAuthProvider()
   provider.setCustomParameters({prompt:'select_account'})
   const result=await (windowsLogin?windowsLogin():android?deviceGoogle():F.signInWithPopup(firebaseAuth,provider))
   if(!result)return
   await logged(result.user)
   tip('Вход выполнен · '+nick)
  }catch(e){
   if(['auth/popup-closed-by-user','auth/cancelled-popup-request'].includes(e.code))return
   if(!$('account').open)$('profile').click()
   if(e.code==='auth/popup-blocked')throw Error('Разреши всплывающие окна и повтори вход через Google.')
   throw e
  }
 }
 async function login(user){
  const key=settings(user.uid)
  const [data,player,look]=await Promise.all([F.getDoc(key),F.getDoc(userDoc(user.uid)),F.getDoc(gearDoc(user.uid))])
  const prior=player.data()||{}
  if(prior.isBanned&&(!prior.banEnd||prior.banEnd>Date.now())){
   await F.signOut(firebaseAuth)
   throw Error(blockedNotice(prior))
  }
  const record=data.data()||{nickname:clean(prior.nickname||nick).slice(0,16)||'Пилот',avatar:prior.avatar||0}
  if(!data.exists())await F.setDoc(key,record)
  const profile=await loadPlayer(user,player,record,look.data())
  if(firebaseAuth.currentUser!==user||room||state)return
  session=user;applyPilot(profile);startPresence(user)
  $('collection').open=profile.role==='developer'
  $('authMsg').textContent='Вход выполнен. Можно играть в лобби Firebase.'
 }
 async function saveProfile(name,face){
  const uid=session.uid
  await F.runTransaction(store,async tx=>{
   tx.set(settings(uid),{nickname:name,avatar:face})
   tx.update(userDoc(uid),{webName:name})
  })
  if(session?.uid!==uid)return
  applyPilot({...pilot,name,avatar:face});broadcastStatus();announceSeat().catch(()=>{})
 }
 async function open(code,onPacket){
  if(!session||session!==firebaseAuth?.currentUser)throw Error('Для лобби Firebase войди через Google или почту в профиле.')
  if(code&&!/^[FKL][A-HJ-NP-Z2-9]{15}$/.test(code))throw Error('Проверь 16 символов кода лобби.')
  const owner=!code,uid=session.uid,id=clientId
  const roomCode=code||prefixes[activeSector]+randomCode(15)
  const ch=await channel('firebase-room-1/'+roomCode)
  const path='rooms/'+ch.topic.split('/').pop()
  const root=F.ref(db,path),head=F.ref(db,path+'/owner'),peers=F.ref(db,path+'/peers'),mine=F.ref(db,path+'/peers/'+id)
  const cleanup=F.onDisconnect(owner?root:mine)
  const subs=[],seats=new Map(),access=new Map(),blocked=new Set()
  let ticket=''
  function remember(snap){
   const uid=snap.child('uid').val()
   if(typeof uid!=='string'||uid.includes('/'))return
   seats.set(snap.key,uid)
   if(access.has(uid))return
   access.set(uid,null)
   if(owner)subs.push(F.onSnapshot(actionDoc(uid),result=>{
    const action=result.data()
    if(closed||!action)return
    if(action.until>Date.now()||action.ticket&&action.ticket===ticket){
     blocked.add(uid)
     for(const [key,value] of seats)if(uid===value&&room?.code===roomCode)disconnectPlayer(key)
    }else blocked.delete(uid)
   },()=>{}))
   subs.push(F.onSnapshot(arenaDoc(uid),result=>{
    if(closed)return
    const gear=result.data()||{role:'player',variants:[],guns:[]}
    access.set(uid,gear)
    for(const [key,value] of seats)if(uid===value&&room?.code===roomCode)updateBadge(key,gear.role)
   },()=>{access.delete(uid)}))
  }
  function verifiedLook(id,look){
   const inventory=access.get(seats.get(id))
   if(!inventory)return null
   return {role:inventory.role,inventory,...validLook(look,inventory)}
  }
  let closed=false,online=false,active=false,created=false,busy=false,lead,offline,readyTimer
  const fail=()=>{
   if(!closed&&active&&room?.code===roomCode)leaveGame('Связь с лобби Firebase потеряна. Создай комнату заново.')
  }
  async function close(){
   if(closed)return
   closed=true
   if(ticket&&ticket===matchTicket)announceSeat('','menu').catch(()=>{})
   clearTimeout(offline);clearTimeout(readyTimer)
   for(const unsub of subs)unsub()
   if(created){
    try{await F.remove(owner?root:mine);await cleanup.cancel()}catch{}
   }
  }
  try{
   await new Promise((resolve,reject)=>{
    readyTimer=setTimeout(()=>reject(Error('Firebase не отвечает. Проверь интернет.')),12000)
    subs.push(F.onValue(F.ref(db,'.info/connected'),s=>{
     online=s.val()===true
     if(online){clearTimeout(readyTimer);resolve()}
     else if(active){clearTimeout(offline);offline=setTimeout(fail,1500)}
    }))
   })
   if(owner){
    lead=id
    await F.set(head,{uid,id,created:F.serverTimestamp()})
    created=true
    await cleanup.remove()
   }else{
    const meta=(await F.get(head)).val()
    if(!meta?.id)throw Error('Лобби не найдено. Проверь код и попроси друга остаться в игре.')
    lead=meta.id
   }
   const metaNow=(await F.get(head)).val(),stamp=metaNow?.created,receiver=metaNow?.uid
   ticket=String(stamp)+'-'+lead
   const ban=(await F.getDoc(actionDoc(uid)).catch(()=>null))?.data()
   if(ban?.until>Date.now()||ban?.ticket===ticket)throw Error('Доступ к этому матчу закрыт модератором')
   await F.set(mine,{uid})
   if(!owner){created=true;await cleanup.remove()}
   const extract=async snap=>{
    if(closed||snap.key===id)return
    remember(snap)
    const enc=snap.child('packet').val()
    if(typeof enc!=='string'||enc.length>32768)return
    try{
     const bytes=Uint8Array.from(atob(enc),c=>c.charCodeAt(0))
     const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},ch.key,bytes.slice(12))
     const msg=JSON.parse(decoder.decode(plain))
     if(closed||room?.code!==roomCode||msg.from!==snap.key)return
     if(['frame','closed','full','inProgress'].includes(msg.type)&&snap.key!==lead)return
     if(msg.type==='voice'&&(typeof msg.data!=='string'||msg.data.length>23000))return
     if(!blocked.has(seats.get(snap.key)))onPacket(msg)
    }catch{}
   }
   subs.push(F.onChildAdded(peers,extract,fail),F.onChildChanged(peers,extract,fail),
    F.onChildRemoved(peers,s=>{seats.delete(s.key);if(owner&&room?.code===roomCode&&s.key!==id)onPacket({type:'bye',from:s.key})},fail),
    F.onValue(head,s=>{if(s.val()?.id!==lead)fail()},fail))
   active=true
   announceSeat(ticket,'lobby').catch(()=>{})
   const send=async payload=>{
    if(closed||!online)return
    const frame=payload.type==='frame'||payload.type==='input'
    if(frame&&busy)return
    if(frame)busy=true
    try{
     const iv=crypto.getRandomValues(new Uint8Array(12))
     const cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv},ch.key,codec.encode(JSON.stringify({...payload,from:id})))
     const encoded=btoa(String.fromCharCode(...iv,...new Uint8Array(cipher)))
     if(!closed&&online&&encoded.length<=32768)await F.set(mine,{uid,packet:encoded})
    }catch{fail()}
    finally{if(frame)busy=false}
   }
   const handled=new Map()
   if(owner){
    const inbox=F.query(F.collection(store,'matchCommands'),F.where('receiver','==',uid))
    subs.push(F.onSnapshot(inbox,snap=>{
     for(const change of snap.docChanges()){
      const doc=change.doc,d=doc.data()
      if(change.type==='removed'||closed||d.answer||d.ticket!==ticket||room?.code!==roomCode||d.round!==match.round||
       seats.get(d.seat)!==doc.id||blocked.has(doc.id)||handled.get(doc.id)===d.nonce)continue
      handled.set(doc.id,d.nonce)
      let answer='ok'
      try{testTool(d.kind,d,d.seat)}catch(e){answer=e.message.slice(0,150)}
      F.runTransaction(store,async tx=>{
       const current=(await tx.get(doc.ref)).data()
       if(current?.nonce===d.nonce&&!current.answer)tx.update(doc.ref,{answer})
      }).catch(()=>{})
     }
    },()=>{}))
   }
   async function runTools(kind,d){
    if(closed||owner||!isDeveloper()||state?.phase!=='battle')throw Error('Нет доступа к матчу')
    const ref=F.doc(store,'matchCommands',uid),nonce=randomCode()
    const command={kind,receiver,ticket,seat:id,nonce,round:state.round,answer:'',created:F.fireTime(),
     flying:!!d.flying,infinite:!!d.infinite,god:!!d.god,roof:!!d.roof,x:d.x??0,z:d.z??0}
    await F.setDoc(ref,command)
    return new Promise((resolve,reject)=>{
     let stop
     const done=err=>{clearTimeout(timer);stop?.();if(err)reject(err);else resolve()}
     const timer=setTimeout(()=>done(Error('Ведущий не ответил. Нужна версия 4.3.')),6500)
     stop=F.onSnapshot(ref,s=>{
      const result=s.data()
      if(result?.nonce!==nonce)return done(Error('Команда заменена'))
      if(result.answer)done(result.answer==='ok'?null:Error(result.answer))
     },done)
    })
   }
   return {code:roomCode,ticket,runTools,accountFor:key=>key===id?uid:seats.get(key),ready:()=>online&&!closed,send,close,verifiedLook}
  }catch(e){
   await close()
   if(/permission/i.test(e.message))throw Error('Нет доступа к комнате. Войди в профиль и проверь код.')
   throw e
  }
 }
 // Only developers subscribe to private accounts. Keep presence independent:
 // an old heartbeat must never override a newer ban, nickname or role.
 function watchDirectory(fn,error){
  const dev=isDeveloper(),presence=new Map(),profiles=new Map(),stops=[]
  let active=true
  function watch(name,map,read){
   stops.push(F.onSnapshot(F.collection(store,name),snap=>{
    if(!active)return
    const changes=[]
    for(const {doc,type} of snap.docChanges()){
     const id=doc.id
     if(type==='removed')map.delete(id)
     else map.set(id,read(doc))
     const p=profiles.get(id),v=presence.get(id)
     changes.push(dev&&!p||!dev&&!v?{id,removed:true}:{...v,...p,id})
    }
    fn(changes)
   },error))
  }
  watch('pilotIndex',presence,doc=>{
   const v=doc.data(),seen=v.seen?.toMillis(),online=!!v.seat&&seen>Date.now()-152000
   return {name:v.name||'Пилот',role:v.role,seen,online,seat:online?v.seat:null,
    phase:online?v.phase||(v.ticket?'battle':'menu'):'offline',ticket:online?v.ticket:null}
  })
  if(dev)watch('users',profiles,doc=>summary(doc.id,doc.data()))
  return ()=>{active=false;for(const stop of stops)stop();profiles.clear();presence.clear()}
 }
 return {guestBridge,start,login,google,profile,open,sector,saveProfile,logout,rpc,equip,framePlayer,issueSupplies,stopPresence,watchDirectory,syncPresence,away,watchContacts}
})()
