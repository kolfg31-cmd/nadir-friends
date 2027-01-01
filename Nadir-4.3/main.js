const $=id=>document.getElementById(id)
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
function read(key,fallback){try{return JSON.parse(localStorage.getItem('nadir.'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('nadir.'+key,JSON.stringify(value))}catch{}}
let nick=read('name','Пилот '+Math.floor(100+Math.random()*900)),toastTimer
function tip(message){
 const parent=document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].pop()||document.body
 parent.append($('notice'));$('notice').hidden=false;$('notice').textContent=message
 clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').hidden=true,3200)
}
async function copy(value){
 try{await navigator.clipboard.writeText(value);tip('Скопировано')}
 catch{
  const area=document.createElement('textarea');area.value=value
  ;(document.querySelector('dialog[open]')||document.body).append(area);area.select()
  const ok=document.execCommand('copy');area.remove();tip(ok?'Скопировано':'Выдели и скопируй код вручную')
 }
}
const modal=()=>document.querySelector('dialog[open]')
let room=null,state=null,me=null,host=false,solo=false,starting=false,leader='',lastHost=0,sequence=0,received=0,lastSent=0
let launchLock=0
let players=[],match={},dropUntil=0,roundId='',kick=0,moving=false,lastStep=0
const inputs=new Map(),seen=new Map(),flashes=new Map(),listeners=new Map()
const view={x:0,z:0,a:0,pitch:0,floor:0,crouch:false,hook:null,fall:null,takeoff:-Infinity,hookReady:0},buttons=new Set()
let hookCount=0,hookSync=0
let xrInput=null,xrActive=false,xrHeading=0
let firing=false,joyX=0,joyZ=0,swap=0,slot=0,action=0,burst=0,dashUntil=0,dashReady=0
let skin=0,pick=0,dropId=0,use=0,item=0,dashCount=0,zoom=false
let dashX=0,dashZ=0,stickArmed=true
let jumpCount=0,jumpAt=-Infinity,frameAt=0
function validSkin(value){return Number.isInteger(value)&&value>=0&&value<4?value:0}
skin=validSkin(skin)
let finishes=normalizeFinishes([])
function resetKeys(){
 buttons.clear();joyX=joyZ=0;firing=false;moving=false;$('stick').style.transform=''
 zoom=false;stickArmed=true
}
function show(id){
 resetKeys();document.exitPointerLock?.()
 if(!$(id).open){
  $(id).showModal()
  xrDialogs.push($(id));$(id).addEventListener('close',()=>{const i=xrDialogs.indexOf($(id));if(i>=0)xrDialogs.splice(i,1)},{once:true})
 }
}
function isPlaying(){return state?.phase==='battle'&&me?.hp>0&&!modal()&&Math.max(dropUntil,launchLock)<=performance.now()}
function chat(){
 if(!room)return tip('Чат доступен в сетевой игре')
 show('chat');$('history').scrollTop=$('history').scrollHeight;$('msg').focus()
}
const historyLines=[],feedLines=[]
function logLine(text){
 const msg=clean(text).slice(0,200)
 historyLines.push(msg);if(historyLines.length>80)historyLines.shift()
 $('history').textContent=historyLines.join('\n');$('history').scrollTop=$('history').scrollHeight
 feedLines.push([msg,performance.now()+4700])
 if(feedLines.length>4)feedLines.shift()
 if($('room').open&&!$('chat').open)tip(msg)
}
function say(){
 const text=clean($('msg').value).slice(0,150)
 if(!text||!room)return
 room.send({type:'text',text});logLine(nick+' · '+text);$('msg').value=''
}
$('chatBtn').onclick=$('roomChat').onclick=chat
$('post').onclick=say
$('msg').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)say()}
let ctx,listen=read("listen",true)!==false,stream,processor,source,wanted=false,micTimer
function voice(id,data){
 if(!ctx||!listen||typeof data!=='string'||data.length>5000)return
 let raw
 try{raw=atob(data)}catch{return}
 const audio=ctx.createBuffer(1,raw.length,8000),dest=audio.getChannelData(0)
 for(let i=0;i<raw.length;i++)dest[i]=(raw.charCodeAt(i)-128)/128
 const node=ctx.createBufferSource();node.buffer=audio;node.connect(mixer.master)
 const when=Math.max(ctx.currentTime+.015,listeners.get(id)||0)
 if(when>ctx.currentTime+.7)return
 node.start(when);listeners.set(id,when+audio.duration)
}
function stopMic(){
 wanted=false;clearTimeout(micTimer)
 stream?.getTracks().forEach(t=>t.stop());stream=null
 if(processor){processor.onaudioprocess=null;processor.disconnect();source.disconnect();processor=null}
 $('mic').classList.remove('live');$('roomMic').classList.remove('live');$('roomMic').textContent='Микр. выкл';syncAudioButtons()
}
async function toggleMic(){
 if(wanted)return stopMic()
 if(!room)return tip('Микрофон доступен в сетевой игре')
 wanted=true
 try{
  sound()
  const audio=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false})
  if(!wanted||!room||document.hidden){audio.getTracks().forEach(t=>t.stop());return}
  stream=audio;source=ctx.createMediaStreamSource(audio);processor=ctx.createScriptProcessor(4096,1,1)
  let buf='',acc=0,sum=0,count=0
  processor.onaudioprocess=e=>{
   for(let v of e.inputBuffer.getChannelData(0)){
    sum+=v;count++;acc+=8000
    if(acc>=ctx.sampleRate){acc-=ctx.sampleRate;buf+=String.fromCharCode(clamp(Math.round(128+sum/count*127),0,255));sum=count=0}
   }
   if(buf.length>=1400){room?.send({type:'voice',data:btoa(buf)});buf=''}
  }
  source.connect(processor);processor.connect(ctx.destination)
  $('mic').classList.add('live');$('roomMic').classList.add('live');$('roomMic').textContent='Микр. вкл';syncAudioButtons()
  micTimer=setTimeout(stopMic,60000)
 }catch{stopMic();tip('Проверь доступ к микрофону в настройках устройства')}
}
function syncAudioButtons(){
 $('audio').classList.toggle('muted',!listen)
 for(const [id,title,on] of [['optionsAudio','Звук',listen],['optionsMic','Микрофон',!!stream]]){
  $(id).textContent=title+(on?' · вкл':' · выкл')
  $(id).setAttribute('aria-pressed',String(on))
 }
}
$('optionsMic').onclick=$('mic').onclick=$('roomMic').onclick=toggleMic
$('optionsAudio').onclick=$('audio').onclick=()=>{
 listen=!listen;save('listen',listen);syncAudioButtons();sound();applyVolumes()
 tip(listen?'Звук включён':'Звук выключен')
}
syncAudioButtons()
function controls(){
 return {type:'input',...(room?.guest43&&isDeveloper()?{request43:true}:{}),seq:++sequence,altitude:view.floor,name:nick,skin,finishes:!host&&!room?.managed?finishes:undefined,...(!host&&room?.verifiedLook&&pilot?{agentQuality:pilot.agentQuality,finishQuality:pilot.finishQuality}:{}),round:roundId,x:round(view.x),z:round(view.z),a:view.a,pitch:view.pitch,...xrInput,life:me?.life,fire:firing&&isPlaying(),burst,action,swap,slot,pick,dropId,use,item,dash:dashCount,jump:jumpCount,crouch:view.crouch,grapple:hookCount}
}
const botNames=['Эхо','Барс','Иней','Спектр','Луна','Искатель','Кварц','Орбита','Туман','Риф','Эра','Радар','Блиц','Вихрь','Зенит','Рейд']
function desiredBots(){
 const count=Number($('lobbyBots').value)
 return Number.isInteger(count)?clamp(count,0,16):0
}
$('lobbyBots').value=String(clamp(Math.trunc(Number(read('bots42',0)))||0,0,16))
$('lobbyBots').oninput=()=>{
 $('botTotal').textContent=String(desiredBots())
 save('bots42',desiredBots())
}
$('lobbyBots').oninput()
$('fewerBots').onclick=()=>{$('lobbyBots').stepDown();$('lobbyBots').oninput()}
$('moreBots').onclick=()=>{$('lobbyBots').stepUp();$('lobbyBots').oninput()}
function selectMode(value){
 const mode=Object.hasOwn(modes,value)?value:'classic'
 $('mode').value=mode
 if($('modePick42').dataset.art)tile42('modePick42',mode)
 $('modeInfo').textContent=rules(mode).info
 $('modeHint').textContent=rules(mode).hint
 save('mode',mode)
}
selectMode(modes[read('mode','classic')]?.experimental?'classic':read('mode','classic'))
$('mode').onchange=()=>selectMode($('mode').value)
$('roomMode').innerHTML=$('mode').innerHTML
function rebuildRoster(list,now){
 const result=[]
 for(const q of list){
  const p=makePlayer(q.id,q.name,result,q.bot,match.mode)
  p.skin=q.skin;p.finishes=q.finishes;p.shield=now+600;result.push(p)
  if(webArena&&!p.bot)webArena.equip(p,p.id===clientId?pilot:room?.verifiedLook?.(p.id,q),true)
 }
 return result
}
$('roomMode').onchange=()=>{
 if(room?.managed)return useCloud('mode',{mode:$('roomMode').value})
 if(!host||match.phase!=='lobby')return
 const mode=$('roomMode').value
 if(players.length>rules(mode).capacity){
  $('roomMode').value=match.mode
  return tip('Для этого режима в лобби должно быть не больше 8 бойцов')
 }
 selectMode(mode);match.mode=mode
 const now=performance.now()
 players=rebuildRoster(players,now)
 updateState(frameData(now),now);refreshLobby();sendFrame()
}
function disconnectPlayer(id){
 room?.forget43?.(id)
 inputs.delete(id);players=players.filter(p=>p.id!==id)
 if(match.phase==='lobby'&&rules(match.mode).teams)players=rebuildRoster(players,performance.now())
}
function receive(data){
 const now=performance.now(),id=data.from
 if(!room||room.blocked43?.(id))return
 if(data.type==='text'||data.type==='voice'){
  const p=state?.players.find(q=>q.id===id)
  if(!p)return
  if(data.type==='text')logLine(p.name+' · '+clean(data.text).slice(0,150))
  else voice(id,data.data)
  return
 }
 if(host){
  if(data.type==='bye'){disconnectPlayer(id);return}
  if(data.type!=='input'||!Number.isSafeInteger(data.seq))return
  const old=inputs.get(id)
  if(old&&old.seq>=data.seq)return
  if(!old){
   if(match.mode==='survival'&&match.phase==='battle'&&!match.winner){room.send({type:'inProgress',target:id});return}
   if(players.filter(p=>!p.bot).length>=rules(match.mode).capacity){room.send({type:'full',target:id});return}
   const p=makePlayer(id,data.name,players,false,match.mode);p.shield=now+1800;p.skin=0
   players.push(p);logLine(p.name+' подключился')
  }
  room.track43?.(id,data.request43===true)
  const peer=players.find(p=>p.id===id)
  if(peer){
   const info=room.verifiedLook?.(id,data)
   if(info){webArena.equip(peer,info,!peer.arenaEquipped);peer.arenaEquipped=true}
   else{peer.skin=0;peer.finishes=normalizeFinishes([]);peer.badge=undefined}
  }
  inputs.set(id,{...data,stamp:now})
 }else{
  if(leader&&leader!==id)return
  if(data.type==='inProgress'&&data.target===clientId){leaveGame('Дождись следующего раунда выживания');return}
  if(data.type==='full'&&data.target===clientId){leaveGame('Все места заняты');return}
  if(data.type==='closed'){leaveGame('Ведущий вышел');return}
  if(data.type!=='frame'||data.seq<=received||!Object.hasOwn(modes,data.mode)||!Array.isArray(data.players)||data.players.length>rules(data.mode).capacity+16)return
  if(data.packed===42){
   if(data.players.some(v=>!Array.isArray(v)||v.length!==frameKeys.length))return
   data.players=data.players.map(v=>Object.fromEntries(frameKeys.map((k,i)=>[k,v[i]])))
  }
  if(data.players.some(p=>!p||typeof p.id!=='string')||!data.players.some(p=>p.id===clientId))return
  const machines=data.players.filter(p=>p.bot).length
  if(machines>16||data.players.length-machines>rules(data.mode).capacity)return
  for(const p of data.players)if(!p.bot){
   const look=p.id===clientId&&room.verifiedLook?pilot:room.verifiedLook?.(p.id,{skin:p.skin,agentQuality:p.aq,finishes:{[p.gun]:p.finish},finishQuality:{[p.gun]:p.fq}})
   p.skin=look?.skin||0;p.finish=look?.finishes?.[p.gun]||0
   p.aq=look?.agentQuality??4;p.fq=look?.finishQuality?.[p.gun]??4;p.badge=look?.role
  }
  room.observe43?.(data.guestTicket)
  leader=id;received=data.seq;lastHost=now
  data.drops=unpackDrops(data.drops)
  updateState(data,now)
 }
}
function updateState(next,now){
 frameAt=now
 const prev=state
 state=next
 if(prev?.phase!==next.phase)webArena?.syncPresence?.(next.phase==='battle'?'battle':'lobby')
 if(prev?.friends!==next.friends||prev?.phase!==next.phase||prev?.winner!==next.winner)broadcastStatus()
 const old=me
 me=next.players.find(p=>p.id===clientId)
 if(!me)return
 restoreDeveloper43(now)
 const fresh=roundId!==next.round
 if(fresh){
  resetImpacts()
  if(next.phase==='battle')$('choice42').close()
  setWreck(next.landing)
  launchLock=now+Math.max(0,next.drop||0)
  roundId=next.round;seen.clear();flashes.clear();swap=slot=action=burst=0
  dashReady=dashUntil=kick=pick=use=dashCount=0
  $('bag').close();$('wardrobe').close()
  resetKeys();$('board').hidden=true
  if(next.phase==='battle'){
   $('bagInfo').textContent=next.mode==='race'?'Оружие меняется за каждое очко. Уровень сохраняется после гибели. Запас патронов бесконечный.':'Бой продолжается. После гибели снаряжение остаётся на арене на 60 секунд.'
   document.body.classList.add('fightCursor');$('room').close();$('menu').hidden=true;$('play').hidden=false;$('tools').hidden=false
   $('mic').hidden=$('chatBtn').hidden=solo
   dropUntil=$('intro').checked&&!xrActive?launchLock:0
   $('drop').hidden=dropUntil<=now
   $('play').style.visibility=$('tools').style.visibility=dropUntil>now?'hidden':'visible'
  }
 }
 if(!fresh&&next.phase==='battle'&&next.drop>=0&&launchLock>now){
  // Correct late joins and drift from authoritative remaining time. Skip only hides the movie.
  launchLock=Math.min(launchLock,now+next.drop)
  if(dropUntil>now)dropUntil=launchLock
 }
 if(!old||old.life!==me.life||fresh){
  Object.assign(view,{x:me.x,z:me.z,a:me.a,pitch:0,floor:me.floor,crouch:false,hook:null,hookReady:0,fall:null,takeoff:-Infinity});firing=false;slot=me.gun
  hookCount=hookSync=0
  dashUntil=dashReady=0;zoom=false;jumpAt=-Infinity;jumpCount=0
 }else if(me.flying){
  view.crouch=false;view.hook=view.fall=null;jumpAt=view.takeoff=-Infinity
  if(!old.flying||Math.abs(me.floor-view.floor)>5||distance(me,view)>6)Object.assign(view,{x:me.x,z:me.z,floor:me.floor})
 }else if(me.grapple===hookCount&&!me.hook){
  if((view.hook&&!me.hookWait)||(!view.hook&&now>hookSync&&(distance(view,me)>(now<dashReady?9:4)||(!view.fall&&Math.abs(view.floor-me.floor)>.8)))){
   Object.assign(view,{x:me.x,z:me.z,floor:me.floor,hook:null,fall:null,hookReady:now+me.hookWait})
  }
 }
 const jetTime=me.effects43?.[0]||0
 if(jetTime&&!me.flying&&me.hp){
  const progress=clamp(1-jetTime/1550,0,1)
  view.jet={start:now+jetTime-1550,end:now+jetTime,y:me.floor-10.6*progress*(2-progress)}
  view.floor=me.floor;view.hook=view.fall=null;view.takeoff=jumpAt=-Infinity
 }else if(view.jet){view.jet=null;view.floor=me.floor}
 if(!fresh&&old&&me.note!==old.note&&me.message)tip(me.message)
 if(!fresh&&old&&old.gun!==me.gun){slot=me.gun;zoom=false}
 if(!me.hp||next.winner){$('bag').close();zoom=false;dashUntil=0;jumpAt=-Infinity;view.hook=null;view.crouch=false}
 if(old&&!fresh&&(me.hp<old.hp||me.armor<old.armor))$('hurt').style.opacity='.78'
 if(old&&me.hit!==old.hit&&!fresh)confirmImpact(me.confirm||['torso',0,0,0],now)
 if(old&&old.hp===0&&me.hp>0)resetKeys()
 if(next.events!==prev?.events&&next.log)logLine(next.log)
 for(const p of next.players){
  if(seen.has(p.id)&&seen.get(p.id)!==p.shot){
   const fired=p.shotGun??p.gun
   if(!guns[fired].melee){if(!guns[fired].rocket)trace(p,now);flashes.set(p.id,now+90)}else swingAt.set(p.id,now)
   if(p.id===clientId)kick=guns[fired].recoil??1
   hearShot(p,fired)
   if(p.ray?.length===9)strikeSurface(p.ray,now)
  }
  if(!fresh)combatEvents(p,prev?.players.find(q=>q.id===p.id),now)
  seen.set(p.id,p.shot)
 }
 if(next.winner&&!prev?.winner){
  if(solo&&!next.test)soloRecord(next,players.find(p=>p.id===clientId)||me)
  document.body.classList.remove('fightCursor');document.exitPointerLock?.();resetKeys();dropUntil=0
  const name=next.players.find(p=>p.id===next.winner)?.name||'Боец'
  if(rules(next.mode).teams){
   const team=squads[next.winningTeam]
   $('end').textContent=(next.winningTeam===me.team?'Победа! ':'Победила команда ')+team.name+' · '+(next.reason||next.totals.join(' — '))
  }else $('end').textContent=next.winner==='draw'?'Ничья':next.winner===clientId?'Победа!':'Победил '+name
  $('end').append(document.createElement('br'))
  const btn=document.createElement('button');btn.textContent='Лобби';btn.onclick=openLobby;$('end').append(btn);$('end').hidden=false
 }
 if(!next.winner)$('end').hidden=true
}
function frameData(now){
 return {type:'frame',...(room?.guest43?{guestTicket:room.ticket}:{}),seq:++sequence,elapsed:Math.max(0,Math.floor((now-match.start)/1000)),...match,...missionFrame(match),totals:match.totals.slice(),friends:$('allow').checked,phase:match.winner?'over':match.phase,drop:Math.max(0,Math.round((match.start||0)-now)),players:players.map(p=>webArena?webArena.framePlayer(p,now):snapshot(p,now)),drops:match.phase==='battle'?activeDrops(now,match.mode):[]}
}
function simulate(dt,now){
 if(!host||!players.length)return
 for(const [id,input] of inputs)if(now-input.stamp>16000){
  disconnectPlayer(id)
 }
 if(match.phase==='battle'&&!match.winner){
  for(const p of players){
   if(p.bot){if(now>=match.start)botThink(p,players,dt,now,match)}
   else{
    const input=p.id===clientId?controls():inputs.get(p.id)
    if(input&&input.round===match.round&&(!input.stamp||now-input.stamp<650))applyControl(p,input,dt,now,match)
    else{p.fire=false;if(p.hp&&!p.flying)verticalStep(p,now,match)}
   }
    if(now>=match.start){
     const before=p.life
     combat(p,players,Math.round(now),match)
     if(webArena&&!p.bot&&before!==p.life)webArena.equip(p,p.id===clientId?pilot:room?.verifiedLook?.(p.id,p),true)
     if(match.winner)break
    }
  }
  tickMission(match,players,now,dt)
 }
 if(now-lastStep>32){lastStep=now;updateState(frameData(now),now)}
}
// Large friend matches stay within the encrypted transport size limit.
const frameKeys='id index name life hp points gun shot hit range bot skin aq fq finish armor stride ray confirm wound dropId team reached shotGun vr magStep floor crouch grapple hook hookWait air owned rounds reserve items sprint note message x z a pitch ammo shield guard wait load badge flying god infinite effects43'.split(' ')
function packLargeMatch(frame){
 if(frame.players.length<=rules(frame.mode).capacity)return
 frame.packed=42
 frame.players=frame.players.map(p=>frameKeys.map(key=>p.bot&&['rounds','reserve','items','confirm','message'].includes(key)?null:p[key]))
}
function sendFrame(){
 const now=performance.now()
 if(!room)return
 if(host){
  if(inputs.size){
   const frame=frameData(now)
   frame.drops=frame.drops.map(d=>d.kind==='pack'?[d.id,d.x,d.z,d.variant]:d.id)
   packLargeMatch(frame)
   room.send(frame)
  }
 }else{
  if(now-lastHost>18000){leaveGame('Нет ответа от ведущего. Проверь код и интернет.');return}
  room.send(controls())
 }
}
setInterval(sendFrame,95)
function start(){
 if(room?.managed)return useCloud('start',{bots:desiredBots()})
 if(!host||match.phase==='battle'&&!match.winner)return
 const count=solo?0:desiredBots()
 if(!solo&&players.filter(p=>!p.bot).length+count<2)return tip('Пригласи друга или добавь ботов')
 const now=performance.now()
 match={mode:match.mode,map:activeSector,totals:[0,0],round:randomCode(8),phase:'battle',start:now+(solo&&!$('intro').checked?0:6000),winner:'',events:0}
 setWreck(null);initMission(match);resetSupplies()
 players=rebuildRoster(solo?players:players.filter(p=>!p.bot),match.start)
 for(let i=0;i<count;i++){
  const bot=makePlayer(randomCode(),botNames[i],players,true,match.mode)
  bot.shield=match.start+1450;players.push(bot)
 }
 if(count)match.test=true
 if(match.start>now)placeLanding(match,players)
 if(webArena&&pilot)webArena.issueSupplies()
 updateState(frameData(now),now);sendFrame();broadcastStatus()
}
async function enter(mode,friendCode){
 if(starting||room||state)return
 if($('account').dataset.busy)return tip('Дождись завершения входа')
 const code=codeOf(friendCode||$('code').value)
 if(mode==='guest'&&!code)return tip('Введи код лобби')
 starting=true;host=mode!=='guest';solo=mode==='solo'
 $('status').textContent=solo?'Подготовка…':'Соединяемся…'
 sound()
 try{
  if(pilot&&!webArena)return await cloudJoin(mode,code)
  if(mode==='guest'&&code.startsWith('N'))throw Error('Для этого лобби войди в аккаунт на том же сервере')
  if(modes[$('mode').value]?.experimental&&!pilot?.early?.includes($('mode').value))throw Error('Для раннего доступа нужен вход')
  renderSector(host?$('soloMap').value:guestSector(code))
  if(!solo)room=await openRoom(host?'':code,receive,mode==='firebase')
  if(host&&room?.guest43)room.observe43(randomCode(24))
  if(host){
   match={mode:$('mode').value,phase:'lobby',round:randomCode(8),totals:[0,0],events:0}
   players=[makePlayer(clientId,nick,[],false,match.mode)];players[0].skin=skin;players[0].finishes=finishes
   if(webArena&&pilot)webArena.equip(players[0],pilot,true)
   if(solo)for(const name of botNames.slice(0,rules(match.mode).capacity-1))players.push(makePlayer(randomCode(),name,players,true,match.mode))
   updateState(frameData(performance.now()),performance.now())
  }else lastHost=performance.now()
  $('social').close();$('menu').hidden=true
  if(solo)start()
  else{openLobby();sendFrame();broadcastStatus()}
 }catch(e){$('menu').hidden=false;tip(e.message);room?.close();room=null;host=solo=false}
 finally{starting=false;$('status').textContent=''}
}
function openLobby(){
 $('roomCode').textContent=room?format(room.code):'Тренировка'
 $('roomCode').hidden=solo||state?.access==='match'
 $('roomCode').disabled=!room
 $('roomChat').hidden=$('roomMic').hidden=$('roomFriends').hidden=solo
 $('allowBox').hidden=solo||state?.access==='match'
 refreshLobby();show('room')
}
function refreshLobby(){
 const mode=state?.mode
 $('roomMode').hidden=!!state?.dedicated||!ownsRoom()||state?.phase!=='lobby'
 $('roomPick42').hidden=$('roomMode').hidden
 if(mode&&$('roomPick42').dataset.art!==mode)tile42('roomPick42',mode)
 if(mode&&$('roomMode').value!==mode)$('roomMode').value=mode
 const humans=state?.players.filter(p=>!p.bot).length||0,robots=(state?.players.length||0)-humans
 $('botSetup').hidden=solo||!state||!ownsRoom()||state.access==='match'||state.phase==='battle'&&!state.winner
 $('roomTitle').textContent=mode?(state.title||rules(mode).name)+' · '+humans+'/'+rules(mode).capacity+(robots?' · Боты '+robots:''):'Лобби'
 $('roomInfo').textContent=mode?sectors[activeSector].name+' · '+(state.title?rules(mode).name+' · ':'')+rules(mode).info+' · '+rules(mode).hint:''
 $('launch').hidden=!ownsRoom()||state?.phase==='battle'&&!state?.winner
 $('launch').textContent=state?.winner?'Новый бой':'Начать бой'
 $('return').hidden=!state||state.phase==='lobby'
 $('conn').textContent=solo?'Бой с ботами':!room?.ready()?'Восстанавливаем соединение…':!state?'Ищем ведущего…':ownsRoom()?'Нажми код, чтобы скопировать. Ты управляешь доступом для всей комнаты.':state.friends?'Ведущий управляет стартом':'Ведущий ограничил вход по списку друзей'
 $('allow').disabled=!ownsRoom()&&!state?.friends
 if(state?.access==='match')$('conn').textContent='Состав подобран автоматически'
 if(state?.access==='private'||state?.access==='protected')$('conn').textContent+=' · Вход по паролю'
 showRanking('roster')
}
function showRanking(id){
 const box=$(id)
 if(!state){box.replaceChildren();box.dataset.list='';return}
 const list=standings(state.players)
 const line=p=>p.points+'　'+p.name+(p.vr?' · VR':'')+(p.id===clientId?'  ·  ты':p.bot?'  ·  бот':'')+(state.mode==='race'?'  /  '+raceWeapon(p.points).name:'')
 const withRanks=room?.managed||!!room?.verifiedLook||!!(webArena&&solo)
 const key=JSON.stringify([state.mode,state.totals,me.team,list.map(p=>[p.team,line(p),withRanks&&p.badge])])
 if(box.dataset.list===key)return
 box.dataset.list=key
 box.classList.toggle('split',rules(state.mode).teams)
 const playerRow=p=>{
  const row=document.createElement('div')
  row.textContent=line(p)
  if(withRanks&&(p.badge==='developer'||p.badge==='admin')){
   const tag=document.createElement('span')
   tag.className='rank '+p.badge;tag.textContent=badges[p.badge];row.append(' ',tag)
  }
  return row
 }
 if(!rules(state.mode).teams){
  if(withRanks)box.replaceChildren(...list.map(playerRow))
  else box.textContent=list.map(line).join('\n')
  return
 }
 box.replaceChildren()
 squads.forEach((s,i)=>{
  const group=list.filter(p=>p.team===i)
  const column=document.createElement('section'),title=document.createElement('strong')
  column.style.setProperty('--squad',s.color)
  title.textContent=(me.team===i?'◆ ':'')+s.name+' · '+state.totals[i]+'  ('+group.length+'/5)'
  column.append(title)
  for(const p of group){
   const row=playerRow(p)
   if(p.id===clientId)row.style.color=s.color
   column.append(row)
  }
  box.append(column)
 })
}
function leaveGame(reason=''){
 document.body.classList.remove('fightCursor')
 webArena?.syncPresence?.('menu')
 if(room){const current=room;current.send({type:host?'closed':'bye'}).finally(()=>setTimeout(current.close,200))}
 room=state=me=null;players=[];match={};inputs.clear();leader=roundId='';received=0;dropUntil=0;host=solo=false
 showRanking('roster');showRanking('board')
 stopMic();resetKeys();document.exitPointerLock?.()
 for(const d of document.querySelectorAll('dialog[open]'))d.close()
 for(const g of actors.values()){scene.remove(g.root);g.skeleton.dispose()}
 actors.clear();resetImpacts();setWreck(null);launchLock=0;historyLines.length=feedLines.length=0;$('history').textContent=''
 $('play').hidden=$('tools').hidden=$('drop').hidden=true;$('menu').hidden=false
 broadcastStatus();if(reason)tip(reason)
}
$('room').oncancel=e=>{if(!state||state.phase==='lobby')e.preventDefault()}
$('create').onclick=()=>pilot&&!webArena?openCreator():enter('host')
$('join').onclick=()=>enter('guest')
$('practice').onclick=()=>enter('solo')
$('launch').onclick=start;$('party').onclick=openLobby
$('leave').onclick=()=>leaveGame()
$('roomCode').onclick=()=>copy(room.code)
$('return').onclick=()=>$('room').close()
$('skip').onclick=()=>{dropUntil=0}
$('roomSettings').onclick=$('options').onclick=()=>show('settings')
$('codebar').onclick=()=>{$('board').hidden=!$('board').hidden}
for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close()
for(const id of ['sense','intro','allow','dashGesture','autoTake']){
 const el=$(id),prop=el.type==='checkbox'?'checked':'value'
 el[prop]=read(id,el[prop])
 
 el.onchange=()=>{save(id,el[prop]);if(id==='allow'){if(room?.managed&&ownsRoom())useCloud('friends',{enabled:el.checked});broadcastStatus()}}
}
$('touches').hidden=!touch
setInterval(()=>{if($('room').open)refreshLobby()},450)
