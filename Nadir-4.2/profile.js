const caseNames=['Орбита','Реактор','Полярная ночь']
const guestName=nick
const badges={developer:'Разработчик',admin:'Администратор',player:'Игрок'}
const avatarTints=['#5df1e6','#ff844b','#a1b5ff','#e5ef74','#ffa2cb','#ffd348','#77baff','#acff8f']
function portrait(i){
 const tint=avatarTints[i]||avatarTints[0]
 const ornaments=[
  '<path d="M33 8h14v22H33z"/>','<path d="m9 10 20 9-11 13zm62 0L51 19l11 13z"/>',
  '<circle cx="40" cy="21" r="10"/>','<path d="M16 21 40 7l24 14-24 10z"/>'
 ]
 const glass=i%2?'<path d="m20 36 17 4v7H24zm40 0-17 4v7h13z"/>':'<rect x="21" y="35" rx="6" width="38" height="10"/>'
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="112" height="112" viewBox="0 0 80 80"><rect width="80" height="80" rx="13" fill="#121e32"/><circle cx="40" cy="42" r="33" fill="'+tint+'" opacity=".22"/><g fill="'+tint+'"><path d="M5 80v-8l23-12h24l23 12v8z"/><rect x="8" y="31" width="64" height="18" rx="6"/><path d="M13 30Q17 12 40 12t27 18v19L52 64H28L13 49z" fill="#c6d9e3"/>'+ornaments[i%4]+'<rect x="15" y="27" width="50" height="27" rx="11" fill="#0b1629"/>'+glass+'<path d="M31 53h18l5 8-7 6H33l-7-6z" fill="#3c5170"/><path d="M34 59h12" stroke="'+tint+'" stroke-width="3"/></g></svg>'
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
}
let avatar=read('guestAvatar',0),editingAvatar=avatar
function chooseAvatar(i){
 editingAvatar=i
 $('pilotPhoto').src=portrait(i)
 Array.from($('faces').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
}
avatarTints.forEach((_,i)=>{
 const btn=document.createElement('button'),image=document.createElement('img')
 image.alt='Шлем '+(i+1);image.src=portrait(i);btn.append(image)
 btn.onclick=()=>chooseAvatar(i);$('faces').append(btn)
})
function renderProfile(){
 const dev=pilot?.role==='developer',admin=pilot?.role==='admin',signed=!!pilot
 $('player').textContent=$('pilotName').textContent=nick
 $('profile').querySelector('img').src=portrait(avatar)
 $('nick').value=nick;chooseAvatar(avatar)
 $('identity').textContent=signed?'Уровень '+pilotLevel(pilot.stats)+' · '+(pilot.guest?'Гостевая сессия':pilot.email+(pilot.google?' · Google':'')):'Гостевой профиль на устройстве'
 $('rank').className=admin?'rank admin':'rank';$('rank').hidden=!admin&&!dev;$('rank').textContent=badges[pilot?.role]||''
 $('copyId').hidden=!pilot?.gameId;$('copyId').textContent=pilot?.gameId?'ID '+pilot.gameId:''
 const stats=pilot?.stats||read('soloStats',{played:0,wins:0,kills:0,deaths:0})
 $('records').replaceChildren()
 for(const [key,label] of [['played','Матчи'],['wins','Победы'],['kills','Убийства'],['deaths','Гибели']]){
  const el=document.createElement('div'),num=document.createElement('b')
  num.textContent=stats[key];el.append(num,label);$('records').append(el)
 }
 $('statScope').textContent=pilot?.guest?'В гостевом режиме уровень и статистика сохраняются до отключения.':signed?'Завершённые сетевые матчи без инструментов тестирования':'Статистика тренировок на этом устройстве'
 $('pilotName').title=nick
 $('collection').hidden=!signed||pilot.guest
 if(signed){
  const inv=pilot.inventory
  $('openCases').replaceChildren()
  inv.cases.forEach((count,i)=>{
   if(!count||pilot.guest)return
   const btn=document.createElement('button')
   btn.textContent='Открыть «'+caseNames[i]+'» · '+['2 аптечки и бронепластина','2 ускорителя и 2 гранаты','бронепластина и 2 щита'][i]
   btn.onclick=async()=>{btn.disabled=true;try{applyPilot(await rpc('openCase',{index:i}));$('authMsg').textContent='Предметы добавлены на склад'}catch(e){$('authMsg').textContent=e.message;btn.disabled=false}}
   $('openCases').append(btn)
  })
  $('balance').textContent=pilot.credits+' кр.'
  $('topupLink').hidden=!pilot.store
  $('stored').textContent=['Оружие · '+(inv.guns.map(i=>guns[i].name).join(', ')||'—'),
   'Агенты · '+inv.agents.map(i=>skins[i]).join(', '),
   'Окраски · '+inv.skins.map(i=>gunFinishes[i].name).join(', '),
   'Кейсы · '+inv.cases.map((n,i)=>caseNames[i]+' × '+n).join(', '),
   'На следующий бой · '+(inv.items.map((n,i)=>n?consumables[i].name+' × '+n:'').filter(Boolean).join(', ')||'—')].join('\n')
 }
 $('homeRoster').hidden=!dev&&!admin
 $('homeRoster').textContent=dev?'Панель разработчика':'Список игроков'
 $('bagStaff').hidden=$('openStaff').hidden=$('roomStaff').hidden=!dev
 $('openStaff').textContent=$('roomStaff').textContent=dev?'Панель разработчика':'Модерация'
 updateOrderCount()
 $('early').hidden=!dev;$('loginForm').hidden=signed;$('logout').hidden=!signed
 $('visitor').hidden=signed||!config?.guestOnly
 $('credentials').hidden=!!config?.guestOnly
 $('google').hidden=signed||!!config?.guestOnly
 $('logout').textContent=pilot?.guest?'Выйти с сервера':'Выйти из аккаунта'
 $('config').open=!config?.server;$('endpoint').value=config?.server||(location.pathname.startsWith('/play/')?location.origin:defaultHub)
 $('connectionTitle').textContent=config?.server?'Сервер · '+new URL(config.server).host:'Подключить сервер'
 if(webArena)webArena.profile()
}
function updateEarly(){
 for(const id of ['mode','roomMode']){
  const box=$(id),value=box.value
  box.querySelectorAll('[data-early]').forEach(n=>n.remove())
  for(const name of pilot?.early||[]){
   if(!modes[name]?.experimental)continue
   const option=new Option('★ '+rules(name).name,name)
   option.dataset.early='1';box.add(option)
  }
  if([...box.options].some(o=>o.value===value))box.value=value
 }
 if(!state)selectMode($('mode').value)
}
function applyPilot(data){
 const changed=pilot?.role!==data.role
 pilot=data;switchContacts(data);finishes=normalizeFinishes(data.finishes);clientId=data.ref;nick=data.name;avatar=data.avatar
 if(skin!==data.skin||mascot.quality!==data.agentQuality)setSkin(data.skin,data.agentQuality)
 window.dispatchEvent(new Event('nadir:inventory'))
 if(changed){
  $('staff').close();$('labPanel').close();$('playerDirectory').close();closeDirectory()
  updateEarly()
 }
 renderProfile();broadcastStatus()
}
function soloRecord(frame,player){
 const stats=read('soloStats',{played:0,wins:0,kills:0,deaths:0})
 stats.played++;stats.kills+=player.points;stats.deaths+=player.eliminated||0
 if(frame.winner===player.id||frame.winningTeam===player.team)stats.wins++
 save('soloStats',stats)
 if(webArena&&pilot)pilot.stats=stats
}
$('profile').onclick=()=>{renderProfile();show('account')}
$('copyId').onclick=()=>copy(pilot.gameId)
function authAction(id,fn){
 $(id).onclick=async()=>{
  if($('account').dataset.busy)return
  $('account').dataset.busy='1';$('authMsg').textContent='';$(id).disabled=true
  try{await fn()}catch(e){$('authMsg').textContent=authError(e)}
  finally{delete $('account').dataset.busy;$(id).disabled=false}
 }
}
authAction('setup',()=>setupEndpoint($('endpoint').value))
authAction('visitor',loginVisitor)
authAction('save',async()=>{
 const name=clean($('nick').value).slice(0,16)
 if(!name)throw Error('Введи позывной')
 if(webArena&&session)await webArena.saveProfile(name,editingAvatar)
 else if(pilot)applyPilot(await rpc('profile',{name,skin,avatar:editingAvatar}))
 else{nick=name;avatar=editingAvatar;save('guestAvatar',avatar);save('name',name);renderProfile();broadcastStatus()}
 $('editPilot').open=false;$('authMsg').textContent='Изменения сохранены'
})
function authError(e){
 if(!e.code)return e.message
 return ({'auth/invalid-email':'Проверь адрес почты','auth/invalid-credential':'Проверь почту и пароль','auth/user-not-found':'Проверь почту и пароль','auth/wrong-password':'Проверь почту и пароль','auth/weak-password':'Пароль слишком простой','auth/email-already-in-use':'Этот адрес уже зарегистрирован. Войди или восстанови пароль.','auth/too-many-requests':'Подожди немного и повтори вход','auth/network-request-failed':'Нет связи с Firebase','auth/user-disabled':'Вход отключён'})[e.code]||'Ошибка Firebase · '+e.code
}
function enteredEmail(){
 const email=$('email').value.trim()
 if(!email||!$('email').checkValidity())throw Error('Введи почту')
 return email
}
for(const id of ['register','login'])authAction(id,async()=>{
 const email=enteredEmail(),password=$('password').value
 if(!password)throw Error('Введи пароль')
 if(id==='register'&&password.length<8)throw Error('Нужно хотя бы 8 символов в пароле')
 const auth=await getAccount(),F=NadirFirebase
 const {user}=await (id==='register'?F.createUserWithEmailAndPassword:F.signInWithEmailAndPassword)(auth,email,password)
 $('password').value=''
 if(!user.emailVerified){
  try{await F.sendEmailVerification(user)}finally{await F.signOut(auth)}
  $('authMsg').textContent='Подтверди адрес по ссылке из письма и войди с паролем.'
  return
 }
 await logged(user)
})
authAction('resetPassword',async()=>{
 const email=enteredEmail()
 try{await NadirFirebase.sendPasswordResetEmail(await getAccount(),email)}
 catch(e){if(e.code!=='auth/user-not-found')throw e}
 $('authMsg').textContent='Если аккаунт существует, письмо для сброса пароля будет отправлено на эту почту.'
})
authAction('google',beginGoogle);authAction('finish',finishGoogle)
$('copyAuth').onclick=()=>copy($('authLink').value)
authAction('logout',async()=>{
 await Promise.race([cloudContacts?.offline().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,1100))])
 await webArena?.away?.()
 if(firebaseAuth)await NadirFirebase.signOut(firebaseAuth)
 if(webArena)webArena.logout()
 restoreGuest()
 $('authMsg').textContent='Выход выполнен'
})
$('account').addEventListener('close',()=>{$('password').value=''})
async function copyShop(sku=''){
 try{
  const key=await rpc('shopPass')
  await copy(config.server+'/topup#'+new URLSearchParams({pass:key,sku}))
  $('authMsg').textContent='Личная ссылка на магазин действует 15 минут. Не пересылай её.'
 }catch(e){$('authMsg').textContent=e.message}
}
$('topupLink').onclick=()=>copyShop()
function updateOrderCount(){
 const count=pilot?.pending||0
 $('ordersTab').textContent=count?'Заявки · '+count:'Заявки'
 $('openStaff').textContent=(pilot?.role==='developer'?'Панель разработчика':'Модерация')+(count?' · '+count:'')
}
renderProfile()
setTimeout(async()=>{
 if(webArena)return webArena.start()
 if(pilot||room||state||starting||$('account').dataset.busy)return
 const page=location.pathname.startsWith('/play/')
 const origin=page?location.origin:config?.server||defaultHub
 $('account').dataset.busy='1'
 try{
  await setupEndpoint(origin,true)
  if(pilot?.guest)$('status').textContent='Гостевой вход · '+new URL(origin).host
 }catch(e){
  if(config?.server||page)$('authMsg').textContent=authError(e)
 }finally{delete $('account').dataset.busy}
},0)
