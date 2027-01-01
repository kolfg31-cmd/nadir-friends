function look(dx,dy,phone=false){
 const scale=Number($('sense').value)*(phone?.00048:.0002)*sightSensitivity()
 view.a+=dx*scale;view.pitch=clamp(view.pitch-dy*scale,-1.28,1.28)
}
function shoot(){if(isPlaying()){sound();dryFire();firing=true;burst++;if(!host)sendFrame()}}
function equip(i){
 if(!isPlaying()||!me.owned.includes(i)||i===slot)return
 slot=i;swap++;zoom=false
 if(!host)sendFrame()
}
function switchWeapon(delta=1){
 if(!isPlaying())return
 const list=me.owned
 equip(list[(list.indexOf(slot)+list.length+delta)%list.length])
}
function direction(){
 const x=joyX+Number(buttons.has('KeyD'))-Number(buttons.has('KeyA'))
 const z=-joyZ+Number(buttons.has('KeyW'))-Number(buttons.has('KeyS'))
 const a=xrActive?xrHeading:view.a
 return [x*Math.cos(a)+z*Math.sin(a),x*Math.sin(a)-z*Math.cos(a)]
}
function jump(){
 if(me?.flying&&isPlaying()){view.floor=Math.min(40,view.floor+1.5);sendFrame();return}
 const now=performance.now()
 if(!isPlaying()||view.jet||view.hook)return
 if(view.fall||now-jumpAt<jumpMs+65){
  if(view.fall||now-jumpAt>190)consume(8)
  return
 }
 jumpAt=view.takeoff=now;jumpCount++;view.crouch=false
 if(!host)sendFrame()
}
function duck(){
 if(me?.flying&&isPlaying()){view.floor=Math.max(0,view.floor-1.5);sendFrame();return}
 if(!isPlaying()||view.hook||view.jet)return
 view.crouch=!view.crouch
 if(!host)sendFrame()
}
function grapple(){
 if(!isPlaying()||me.flying||view.jet)return
 const now=performance.now()
 if(now<view.hookReady)return tip('Гарпун · '+Math.ceil((view.hookReady-now)/1000)+' с')
 if(!pullToRoof(view,now))return tip('Наведи на здание в пределах 28 м')
 hookCount++;hookSync=now+view.hook.ms+290;zoom=false;dashUntil=0
 if(!host)sendFrame()
}
function dash(){
 const t=performance.now()
 if(!isPlaying()||me.flying||view.hook||t<dashReady)return false
 view.crouch=false
 const [x,z]=direction(),len=Math.hypot(x,z)
 dashX=len>.08?x/len:Math.sin(view.a);dashZ=len>.08?z/len:-Math.cos(view.a)
 dashUntil=t+480;dashReady=t+1750;dashCount++
 if(!host)sendFrame()
 return true
}
function bindDrag(el,start,drag,up){
 let pointer=null,x,y
 el.onpointerdown=e=>{
  if(pointer!==null)return
  if(el!==canvas||e.pointerType!=='mouse')e.preventDefault()
  pointer=e.pointerId;x=e.clientX;y=e.clientY
  try{el.setPointerCapture(pointer)}catch{}
  start(e)
 }
 el.onpointermove=e=>{
  if(pointer!==e.pointerId)return
  drag(e,e.clientX-x,e.clientY-y);x=e.clientX;y=e.clientY
 }
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{
  if(pointer!==e.pointerId)return
  pointer=null;up()
 }
}
function stick(e,start=false){
 const r=$('pad').getBoundingClientRect(),radius=r.width*.4
 let x=(e.clientX-r.left-r.width/2)/radius,z=(e.clientY-r.top-r.height/2)/radius
 const length=Math.hypot(x,z),len=Math.max(1,length);joyX=x/len;joyZ=z/len
 if(start)stickArmed=length<=.85
 else if(length<.8)stickArmed=true
 if(!start&&stickArmed&&length>1.7&&$('dashGesture').checked){stickArmed=false;dash()}
 $('stick').style.transform='translate('+joyX*radius+'px,'+joyZ*radius+'px)'
}
bindDrag($('pad'),e=>stick(e,true),e=>stick(e),()=>{joyX=joyZ=0;stickArmed=false;$('stick').style.transform=''})
bindDrag($('fire'),shoot,(e,x,y)=>look(x,y,true),()=>firing=false)
bindDrag($('jump'),jump,(e,x,y)=>{if(isPlaying())look(x,y,true)},()=>{})
bindDrag(canvas,e=>{
 if(!isPlaying()||e.pointerType==='touch')return
 if(!document.pointerLockElement)captureAim()
},(e,x,y)=>{if(isPlaying()&&!document.pointerLockElement)look(x,y,e.pointerType==='touch')},()=>{})
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onmousedown=e=>{
 if(!isPlaying()||e.sourceCapabilities?.firesTouchEvents)return
 if(e.button===0)shoot()
 if(e.button===2&&!guns[me.gun].melee)zoom=true
}
canvas.onwheel=e=>switchWeapon(e.deltaY<0?-1:1)
document.addEventListener('mousemove',e=>{if(document.pointerLockElement&&isPlaying())look(e.movementX,e.movementY)})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)resetKeys()})
document.addEventListener('mouseup',e=>{if(e.button===0)firing=false;if(e.button===2)zoom=false})
$('load').onclick=()=>action++;$('swap').onclick=()=>switchWeapon()
function bindTap(el,fn){
 let press=null
 el.onpointerdown=e=>{
  if(press||e.button!==0||!isPlaying())return
  const r=el.getBoundingClientRect()
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)>r.width*.50)return
  e.preventDefault();press=e.pointerId
  try{el.setPointerCapture(press)}catch{}
 }
 el.onpointercancel=el.onlostpointercapture=e=>{if(press===e.pointerId)press=null}
 el.onpointerup=e=>{
  if(e.pointerId!==press)return
  press=null
  const r=el.getBoundingClientRect()
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<=r.width*.52)fn()
 }
}
bindTap($('dash'),dash);bindTap($('crouch'),duck);bindTap($('hook'),grapple)
$('bagHook').onclick=()=>{$('bag').close();grapple()}
$('aim').onclick=()=>{if(isPlaying()&&!guns[me.gun].melee)zoom=!zoom}
function toggleKeyGuide(){
 if($('keyGuide').open)return $('keyGuide').close()
 $('staffShortcut').hidden=!canModerate()
 show('keyGuide')
}
for(const btn of document.querySelectorAll('.keyHelp'))btn.onclick=toggleKeyGuide
// Capture the pointer on return from the last dialog only. Some browsers require a fresh click after Esc.
let locking42=false
function captureAim(){
 if(touch||xrActive||state?.phase!=='battle'||state.winner||modal()||document.hidden||document.pointerLockElement||locking42||!canvas.requestPointerLock)return
 locking42=true
 try{
  const result=canvas.requestPointerLock()
  Promise.resolve(result).catch(()=>{}).finally(()=>{locking42=false})
 }catch{locking42=false}
}
document.addEventListener('close',captureAim,true)
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===canvas&&(modal()||state?.phase!=='battle'||state.winner))document.exitPointerLock?.()})
document.addEventListener('click',e=>{if(e.isTrusted&&!modal())captureAim()})
window.addEventListener('focus',captureAim)
const bindings42={Audio:'KeyM',Mic:'KeyV',Chat:'Enter',Options:'KeyP',Bag:'KeyI'}
const bindList42=['Enter','KeyM','KeyV','KeyP','KeyI','KeyJ','KeyK','KeyN','KeyO','KeyU','KeyY','Backquote','BracketLeft','BracketRight']
const label42=key=>({Backquote:'Ё',BracketLeft:'[',BracketRight:']'}[key]||key.replace('Key',''))
const saved42=read('keyboard42',null)
if(saved42&&Object.keys(bindings42).every(k=>bindList42.includes(saved42[k]))&&new Set(Object.keys(bindings42).map(k=>saved42[k])).size===5)
 for(const k in bindings42)bindings42[k]=saved42[k]
for(const [id,key] of Object.entries({Jet:'KeyJ',Molotov:'KeyU',Flash:'KeyY'})){
 const available=k=>!Object.values(bindings42).includes(k)
 bindings42[id]=[saved42?.[id],key,...bindList42].find(k=>bindList42.includes(k)&&available(k))
}
function syncKeys42(){
 for(const [id,key] of Object.entries(bindings42)){
  $('key'+id).textContent=label42(key)
  $('bind'+id).value=key
 }
}
for(const [id,text] of Object.entries({Audio:'Звук',Mic:'Микрофон',Chat:'Чат',Options:'Настройки',Bag:'Инвентарь',Jet:'Реактивный ранец',Molotov:'Молотов',Flash:'Светошумовая'})){
 const row=document.createElement('label'),select=document.createElement('select')
 row.textContent=text;select.id='bind'+id
 for(const key of bindList42)select.append(new Option(label42(key),key))
 select.onchange=()=>{
  const swap=Object.keys(bindings42).find(k=>bindings42[k]===select.value)
  if(swap)bindings42[swap]=bindings42[id]
  bindings42[id]=select.value;save('keyboard42',bindings42);syncKeys42()
 }
 row.append(select);$('controls42').append(row)
}
syncKeys42()
function menuBind(e){
 if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||e.target?.closest?.('textarea,input:not([type=checkbox]):not([type=range]),[contenteditable=true]'))return false
 const key=Object.keys(bindings42).find(k=>bindings42[k]===e.code)
 if(!key)return false
 const active=state?.phase==='battle',top=xrDialogs.filter(d=>d.open).at(-1)?.id
 if(!active&&!['Audio','Mic','Options'].includes(key)&&!(key==='Chat'&&room))return false
 if(key==='Bag'&&top&&top!=='bag'||key==='Chat'&&top&&top!=='room'&&top!=='chat')return false
 e.preventDefault()
 if(e.repeat)return true
 if(key==='Options')top==='settings'?$('settings').close():openGraphics()
 if(key==='Jet')consume(8)
 if(key==='Molotov')consume(6)
 if(key==='Flash')consume(7)
 if(key==='Audio')$('audio').onclick()
 if(key==='Mic')toggleMic()
 if(key==='Chat')top==='chat'?$('chat').close():chat()
 if(key==='Bag')top==='bag'?$('bag').close():openBag()
 return true
}
window.onkeydown=e=>{
 if(menuBind(e))return
 if((e.code==='Quote'||['э','Э'].includes(e.key))&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,[contenteditable=true]')){
  e.preventDefault();if(!e.repeat)toggleKeyGuide()
  return
 }
 if(e.code==='F8'&&!e.repeat&&(isDeveloper()||pilot?.role==='admin')){
  e.preventDefault()
  if($('staff').open)return $('staff').close()
  if($('playerDirectory').open)return $('playerDirectory').close()
  openStaff(state?.phase==='battle'?'testing':'management')
  return
 }
 if(me?.flying&&(e.code==='Space'||e.code==='KeyC')&&isPlaying()){e.preventDefault();buttons.add(e.code);return}
 if(e.code==='Space'&&state?.phase==='battle'&&!modal()){
  e.preventDefault()
  if(!e.repeat)jump()
  return
 }
 if(!state||modal()||state.phase==='lobby'||e.repeat)return
 if(e.code==='Escape'&&dropUntil>performance.now())dropUntil=0
 if(e.code==='Tab'){e.preventDefault();$('board').hidden=false}
 if(e.code==='KeyQ')switchWeapon()
 if(e.code==='KeyC')duck()
 if(e.code==='KeyG')grapple()
 if(e.code==='KeyR')action++
 if(e.code==='KeyE')collect()
 if(e.code==='KeyH')consume(0)
 if(e.code==='KeyB')consume(1)
 if(e.code==='KeyF')consume(2)
 if(e.code==='KeyT')consume(3)
 if(e.code==='KeyZ')consume(5)
 if(e.code==='KeyX')consume(4)
 if(e.code.startsWith('Digit'))equip(Number(e.code.slice(5))-1)
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')dash()
 if(e.code==='KeyL')openLobby()
 buttons.add(e.code)
}
window.onkeyup=e=>{
 buttons.delete(e.code)
 if(e.code==='Tab')$('board').hidden=true
 if(e.code==='Space'&&state?.phase==='battle'&&!modal())e.preventDefault()
}
window.addEventListener('blur',resetKeys)
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMic();resetKeys()}})
window.addEventListener('pagehide',stopMic)
function drive(dt,t){
 if(me?.hp&&!me.flying&&state.phase==='battle')verticalStep(view,t)
 if(view.hook){moving=false;return}
 if(!isPlaying()){moving=false;return}
 const [x,z]=direction(),len=Math.hypot(x,z)
 if(me.flying){
  const step=dt*10/Math.max(1,len),forward=x*Math.sin(view.a)-z*Math.cos(view.a)
  view.x=clamp(view.x+x*step,-arenaHalf+.5,arenaHalf-.5)
  view.z=clamp(view.z+z*step,-arenaHalf+.5,arenaHalf-.5)
  view.floor=clamp(view.floor+step*forward*Math.sin(view.pitch)+dt*9*(Number(buttons.has('Space'))-Number(buttons.has('KeyC'))),0,40)
  moving=false;return
 }
 const slow=me.effects43?.[4]>0?.55:1
 const speed=dt*slow*(view.jet?8.4:view.crouch?2.85:me.sprint?8.8:5.8)/Math.max(1,len)
 const dashTime=Math.max(0,Math.min(dt,(dashUntil-t+dt*1000)/1000,(t-dashUntil+480)/1000))
 const dx=dashTime?dashX*dashTime*slow*16.4:x*speed,dz=dashTime?dashZ*dashTime*slow*16.4:z*speed
 moving=len>.05||dashTime>0
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25))
 for(let i=0;i<steps;i++)move(view,dx/steps,dz/steps)
}
let scoreCache=''
function renderScore(){
 const mode=state.mode,goal=rules(mode).goal
 const top=standings(state.players)[0],countdown=Math.ceil(state.drop/1000)
 const objective=objectiveLabel(state,me),alive=state.players.filter(p=>p.hp).length
 const key=JSON.stringify([mode,me.team,me.points,top.name,top.points,state.totals,countdown,objective,alive])
 if(key===scoreCache)return
 scoreCache=key
 const race=mode==='race'
 $('score').className=mode
 $('tierInfo').hidden=$('tierTrack').hidden=!race
 if(rules(mode).teams){
  const [a,b]=state.totals
  $('score').style.setProperty('--side',squads[me.team].color)
  $('scoreMain').textContent=squads[0].name+'  '+a+'  —  '+b+'  '+squads[1].name
  $('scoreDetail').textContent=objective||'Ты за «'+squads[me.team].name+'» · до '+goal
 }else{
  $('scoreMain').textContent=race?'Гонка · Уровень '+Math.min(goal,me.points+1)+' / '+goal:'Ты  '+me.points+' / '+goal
  $('scoreDetail').textContent='Лидер · '+top.name+' · '+top.points
  if(race){
   $('tierInfo').textContent=me.points>=goal?'Финиш':me.points===goal-1?'Последнее очко до победы':'Далее · '+raceWeapon(me.points+1).name
   $('tierFill').style.width=Math.min(100,100*me.points/goal)+'%'
  }
 }
 if(mode==='survival'){$('scoreMain').textContent='В живых · '+alive;$('scoreDetail').textContent=objective}
 if(countdown>0)$('scoreMain').textContent='Старт · '+countdown
}
function hud(t){
 status43(t)
 $('drop').hidden=t>=dropUntil
 $('play').style.visibility=$('tools').style.visibility=t<dropUntil?'hidden':'visible'
 if(!me||state.phase==='lobby')return
 renderScore()
 $('vitals').textContent=(me.flying?'↑ ':'')+(me.god?'✚ ∞':(me.shield?'ЩИТ '+Math.ceil(me.guard/1000)+'с · ✚ ':'✚  ')+me.hp)+'  ◇ '+me.armor+(me.sprint?'  » '+Math.ceil(me.sprint/1000)+'с':'')
 $('ammo').textContent=guns[me.gun].name+'   '+(me.infinite||guns[me.gun].melee?'∞':me.load?'•••':me.ammo+' / '+(me.gun===backup||state.mode==='race'?'∞':me.reserve[me.gun]))
 $('respawn').textContent=state.mode==='survival'&&!me.hp&&!state.winner?'Ты выбыл · дождись финала':me.wait?'Возрождение · '+Math.ceil(me.wait/1000):room&&(!room.ready()||!host&&t-lastHost>3500)?'Связь…':''
 $('feed').textContent=feedLines.filter(v=>v[1]>t).map(v=>v[0]).join('\n')
 $('dash').style.opacity=t<dashReady?'.58':'1'
 $('cool').textContent=touch?'':me.flying?'ПОЛЁТ · ПРОБЕЛ ↑　C ↓　F8':(view.crouch?'C · ВСТАТЬ':'C · ПРИСЕСТЬ')+'　'+(t<dashReady?'» '+((dashReady-t)*.001).toFixed(1):'SHIFT · РЫВОК')+'　G · '+(t<view.hookReady?Math.ceil((view.hookReady-t)*.001)+' с':'ГАРПУН')+'　Э · КЛАВИШИ'
 $('cool').hidden=touch
 $('crouch').classList.toggle('lit',view.crouch)
 $('hook').classList.toggle('charging',t<view.hookReady)
 $('hook').classList.toggle('ready',t>=view.hookReady&&!!hookTarget(view))
 $('bagHook').textContent=t<view.hookReady?'Гарпун · '+Math.ceil((view.hookReady-t)/1000)+' с':'Гарпун · вверх или вниз до 28 м'
 $('bagHook').disabled=t<view.hookReady
 $('pad').classList.toggle('lit',t<dashUntil)
 $('jump').classList.toggle('air',t-jumpAt<jumpMs+65)
 $('aim').classList.toggle('lit',zoom)
 $('load').hidden=$('aim').hidden=!!guns[me.gun].melee
 $('swap').hidden=state.mode==='race'
 $('fire').classList.toggle('blade',!!guns[me.gun].melee)
 updateItems(t)
 if(!$('board').hidden)showRanking('board')
}
let previous=performance.now(),lastHUD=0
function loop(now,frame){
 const dt=clamp((now-previous)/1000,.001,.064);previous=now
 kick*=Math.exp(-dt*17)
 if(Number($('hurt').style.opacity)>.01)$('hurt').style.opacity*=Math.exp(-dt*6)
 if(xrActive&&!frame)return
 if(xrActive)vr.before(frame,dt,now)
 drive(dt,now);simulate(dt,now)
 if(now-lastHUD>67){hud(now);lastHUD=now}
 draw(now,dt)
}
resize();renderer.setAnimationLoop(loop)
