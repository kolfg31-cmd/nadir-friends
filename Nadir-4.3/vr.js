// Remote tracked hands share the same arm solver as the screen client.
function vrGearSlot(point,h){
 const sites=[['pistol',.27,h-.72,0],['primary',.15,h-.32,-.21],['primary',.21,h-.13,.15],['knife',.15,h-.6,-.26],['grenade',-.17,h-.34,-.21],['magazine',-.24,h-.64,-.13]]
 let nearest='',distance=.205
 for(const  [name,x,y,z] of sites){
  const d=Math.hypot(point.x-x,point.y-y,point.z-z)
  if(d<distance){nearest=name;distance=d}
 }
 return nearest
}
function xrTurnStep(axis,snap,locked,dt){
 if(!snap)return [Math.abs(axis)>.16?axis*dt*1.94:0,false]
 if(Math.abs(axis)<.35)return [0,false]
 if(Math.abs(axis)>.72&&!locked)return [Math.sign(axis)*snap*Math.PI/180,true]
 return [0,locked]
}
const vr=(()=>{
 const V=T.Vector3,Q=T.Quaternion,up=new V(0,1,0)
 const base=group(scene),space=group(base),hud=group(base),body=group(base)
 base.visible=false
 const ui=makeXRPanel(hud)
 const head=new V(),prior=new V(),yawQ=new Q(),headQ=new Q(),gunQ=new Q(),delta=new V(),tmp=new V(),tmp2=new V(),rot=new T.Euler(0,0,0,'YXZ')
 const weaponRoot=group(base),gunOffset=group(weaponRoot),weaponCache=new Map()
 weaponRoot.scale.setScalar(.68)
 const flare=glow(weaponRoot,0,0,-1,.78,0xff9836)
 const optic=group(weaponRoot)
 const dot=part(optic,0,0,0,.009,.009,.009,'#ff5538',roundGeo)
 const halo=part(optic,0,0,0,.052,.052,1,'#ff8164',new T.RingGeometry(.45,.5,20))
 const bolt=part(weaponRoot,.093,.076,-.086,.072,.044,.135,'#96ffd7')
 const createMag=parent=>{
  const g=group(parent)
  part(g,0,0,0,.109,.254,.155,0x243447)
  part(g,0,-.112,0,.119,.052,.164,0xc0e2e4)
  part(g,0,.06,0,.113,.025,.16,cyan)
  mergeParts(g);return g
 }
 const attached=createMag(weaponRoot),held=createMag(base),discard=createMag(base)
 held.scale.setScalar(.68);discard.scale.setScalar(.68)
 const spark=part(base,0,0,0,.094,.114,.094,0xd66c36,rockGeo)
 const dots=[]
 for(const  [name,x,y,z,c] of [['pistol',.27,-.72,0,metal],['primary',.15,-.32,-.21,metal],['knife',.15,-.60,-.26,ivory],['grenade',-.17,-.34,-.21,0xe4723b],['magazine',-.24,-.64,-.13,dark]]){
  const g=group(body,x,y,z)
  const sphere=name==='grenade',clip=name==='magazine'
  part(g,0,0,0,.109,sphere?.115:.147,.09,c,sphere?rockGeo:cube)
  part(g,0,.046,0,.114,.018,.095,clip?amber:cyan)
  if(name==='pistol'||name==='knife')part(g,0,.085,.023,.078,.115,.068,dark).rotation.x=.48
  if(name==='primary')part(g,0,0,0,.216,.072,.068,0x3e5966)
  mergeParts(g);dots.push({name,g})
 }
 function controller(side){
  const hand=group(base),ray=group(base),sign=side==='right'?1:-1
  const glove=group(hand)
  part(glove,.014*sign,0,.013,.067,.095,.105,0x282e2e,armorPanel)
  part(glove,sign*.039,.004,.014,.031,.071,.074,0x545e5d,armorPanel)
  part(glove,-sign*.033,.028,-.011,.036,.034,.084,0x2d3536,armorPanel).rotation.y=sign*.41
  for(let i=0;i<4;i++){
   const y=.035-i*.023
   part(glove,sign*.023,y,-.041,.029,.022,.053,0x373f3d,armorPanel).rotation.y=sign*.34
   part(glove,-sign*.002,y,-.064,.052,.021,.022,0x202523,armorPanel)
   part(glove,-sign*.031,y,-.048,.019,.02,.036,0x283334,armorPanel).rotation.y=-sign*.31
   part(glove,sign*.041,y,-.03,.016,.018,.021,0x667069,rockGeo)
  }
  part(glove,0,.007,.084,.093,.099,.085,0x29302f,tube).rotation.x=Math.PI/2
  part(glove,0,.007,.056,.098,.101,.017,0x9c6834,tube).rotation.x=Math.PI/2
  mergeParts(glove)
  for(const m of glove.children)m.material=operatorMaterial('rubber')
  const line=part(ray,0,0,-.5,.002,.002,1,side==='right'?'#ff8b4e':'#64fff5')
  const point=part(ray,0,0,-1,.018,.018,.018,'#f2ffff',roundGeo)
  for(const a of [line,point]){
   a.material=a.material.clone();a.material.transparent=true;a.material.depthTest=false;a.material.depthWrite=false;a.renderOrder=998
  }
  return {hand,ray,line,point,side,down:[],tap:[],x:0,y:0}
 }
 const L=controller('left'),R=controller('right')
 const watchCanvas=document.createElement('canvas')
 watchCanvas.width=576;watchCanvas.height=304
 const watchMap=new T.CanvasTexture(watchCanvas);watchMap.colorSpace=T.SRGBColorSpace;watchMap.generateMipmaps=false;watchMap.minFilter=T.LinearFilter
 const display=new T.Mesh(new T.PlaneGeometry(.148,.078),new T.MeshBasicMaterial({map:watchMap,fog:false}))
 const watch=group(L.hand,0,.061,.099);watch.add(display);display.position.z=.006
 part(watch,0,0,-.009,.161,.09,.019,0x0b1621)
 watch.rotation.x=-.89
 const paintWatch=watchCanvas.getContext('2d')
 let lastWatch=0,clockStart=0,hint='',hintEnd=0
 function message(s){hint=s;hintEnd=performance.now()+2000;lastWatch=0}
 function updateWatch(t){
  if(t-lastWatch<100||!me||!watch.visible)return
  lastWatch=t
  const c=paintWatch
  const elapsed=state.elapsed??Math.max(0,Math.floor((t-clockStart)/1000))
  const time=String(Math.floor(elapsed/60)).padStart(2,'0')+':'+String(elapsed%60).padStart(2,'0')
  c.fillStyle='#061522';c.fillRect(0,0,576,304)
  c.fillStyle='#174255';c.fillRect(0,0,576,54)
  c.fillStyle='#d3ffff';c.font='bold 34px Arial';c.fillText('НАДИР  /  '+time,16,39)
  c.fillStyle='#ffae72';c.fillText(me.points+'   ·   '+$('fps').textContent,320,39,240)
  c.font='bold 42px Arial'
  for(const  [n,title,value,color] of [[0,'HP',me.hp,'#7affc4'],[1,'БР',me.armor,'#7adaff'],[2,'БК',me.ammo+' / '+(me.infinite||me.gun===backup||state.mode==='race'?'∞':me.reserve[me.gun]),'#ffae6f']]){
   const y=103+n*60
   c.fillStyle=color;c.fillText(title,16,y);c.fillText(value,101,y,195)
  }
  c.drawImage($('radar'),313,50,239,239)
  c.fillStyle='#e2ffff';c.font='bold 29px Arial'
  const note=me.load?'Перезарядка':stage===1?(holding?'Вставь магазин':'Хват · левый пояс'):stage===2?'Хват · потяни затвор':stage===3?'Затвор':!me.ammo&&!guns[me.gun].melee?'A · снять магазин':$('lootName').hidden?guns[me.gun].name:'X · '+$('lootName').textContent.replace('E · ','')
  c.fillText(t<hintEnd?hint:note,16,282,360);watchMap.needsUpdate=true
 }
 let session=null,yaw=0,locked=false,spawnKey='',height=operatorSize.eye,physicalDuck=false,steady=false,grenade=false,stage=0,holding=false,pulling=false,pullAt=0,release=false
 let block=true,weaponKey='',dropTime=-9999,tracked=false,lastShot=-1,needOrigin=true,active=false
 function pulse(h,power=.35){try{h.source?.gamepad?.hapticActuators?.[0]?.pulse(power,45)?.catch(()=>{})}catch{}}
 function clearGun(){
  stage=0;holding=pulling=steady=release=grenade=false
  attached.visible=held.visible=discard.visible=spark.visible=false
  dropTime=-9999;bolt.position.z=-.086
 }
 function setGun(){
  const key=me.gun+':'+me.finish+':'+me.fq
  if(weaponKey===key)return
  if(weaponKey.split(':')[0]!==String(me.gun))clearGun()
  weaponKey=key
  if(!weaponCache.has(key)){
   const model=new T.Group()
   weapon(model,me.gun,validFinish(me.finish),true);applyWear(model,me.fq)
   weaponCache.set(key,model)
  }
  gunOffset.clear();gunOffset.add(weaponCache.get(key))
  const small=barrels[me.gun]<.6
  attached.position.set(0,small?-.16:-.15,small?.022:-.21)
  attached.rotation.x=small?-.25:.22
  attached.scale.setScalar(small?.65:1)
  bolt.position.x=small?.069:.095
  flare.position.z=-barrels[me.gun]-.18
  const s=sights[me.gun]
  optic.visible=!!s&&s.kind!=='iron'
  if(optic.visible)optic.position.set(0,s.axis,s.kind==='scope'?-.36:s.rear-.026)
 }
 function place(node,pose){
  const p=pose.transform.position,o=pose.transform.orientation
  node.position.set(p.x,p.y,p.z).sub(head).applyQuaternion(yawQ)
  node.position.y+=height
  node.quaternion.set(o.x,o.y,o.z,o.w).premultiply(yawQ)
 }
 function readController(h,frame,reference){
  const s=h.source
  const ray=s&&frame.getPose(s.targetRaySpace,reference)
  const grip=s?.gripSpace&&frame.getPose(s.gripSpace,reference)
  h.ray.visible=h.hand.visible=!!(ray&&s.gamepad)
  if(h.hand.visible){place(h.hand,grip||ray);place(h.ray,ray)}
  const gamepad=h.hand.visible?s.gamepad:null
  for(let i=0;i<7;i++){
   const pressed=!!gamepad?.buttons[i]?.pressed||gamepad?.buttons[i]?.value>.67
   h.tap[i]=pressed&&!h.down[i];h.down[i]=!!pressed
  }
  const axes=gamepad?.axes
  const axis=i=>Math.abs(axes?.[i])>.15?axes[i]:0
  h.x=axis(axes?.length>=4?2:0);h.y=axis(axes?.length>=4?3:1)
 }
 function zone(hand){return vrGearSlot(tmp.copy(hand.position).applyAxisAngle(up,xrHeading),height)}
 function selectSlot(name){
  if(name==='grenade'){
   if(!me.items[3]||state.mode==='race'||stage){message('Нет гранат');return}
   grenade=!grenade;pulse(R);return
  }
  const sidearm=i=>i===backup||i===6||i===7
  const list=me.owned.filter(i=>name==='knife'?guns[i].melee:name==='pistol'?sidearm(i):name==='primary'?!guns[i].melee&&!sidearm(i):false)
  if(!list.length){if(name)message('Слот пуст');return}
  grenade=false
  const i=list[(list.indexOf(me.gun)+1)%list.length]
  equip(i);message(guns[i].name);pulse(R)
 }
 function physicalReload(now){
  const g=guns[me.gun],small=barrels[me.gun]<.6
  if(g.melee||grenade){magGuide.visible=attached.visible=held.visible=bolt.visible=false;return}
  if(me.load)stage=0
  if(stage===2&&me.magStep===0&&!me.load){stage=1;pulling=holding=false}
  if(stage===3&&me.magStep===0)stage=0
  if(!stage&&me.magStep&&!me.load)stage=me.magStep
  if(R.tap[4]&&!stage&&!me.load){
   if(me.ammo===g.mag)message('Магазин полон')
   else if(!me.reserve[me.gun]&&me.gun!==backup&&state.mode!=='race')message('Нужны патроны')
   else{
    stage=1;dropTime=now;steady=false;pulse(R)
    discard.position.copy(attached.position).multiplyScalar(.68).applyQuaternion(weaponRoot.quaternion).add(weaponRoot.position)
    discard.quaternion.copy(weaponRoot.quaternion)
   }
  }
  const age=(now-dropTime)/1000
  discard.visible=age<.45
  if(discard.visible){discard.position.y-=Math.max(.001,now-previousFrame)*.001*(.62+age*7);discard.rotateX(.04)}
  const grip=L.hand.visible&&L.down[1]
  const local=tmp2.copy(L.hand.position).sub(weaponRoot.position).applyQuaternion(inverse.copy(weaponRoot.quaternion).invert()).multiplyScalar(1/.68)
  if(stage===1){
   if(grip&&zone(L.hand)==='magazine')holding=true
   if(!grip)holding=false
   if(holding&&me.magStep===1&&local.distanceTo(attached.position)<.191){
    holding=false;stage=2;release=true;pulse(L,.6);pulse(R,.5)
   }
  }
  if(stage===2){
   if(!grip){release=false;pulling=false;bolt.position.z=-.086}
   else if(!release&&!pulling&&local.distanceTo(bolt.position)<.179){pullAt=local.z;pulling=true;pulse(L)}
   if(pulling){
    bolt.position.z=-.086+clamp(local.z-pullAt,0,.132)
    if(me.magStep===2&&local.z-pullAt>.104){
     stage=3;pulling=false;bolt.position.z=-.086;pulse(R,.75);message('Заряжено')
    }
   }
  }
  held.visible=holding&&grip
  if(held.visible){held.position.copy(L.hand.position);held.quaternion.copy(L.hand.quaternion)}
  attached.visible=stage!==1;bolt.visible=true
  bolt.material=stage===2?accentBolt:normalBolt
  magGuide.visible=stage===1
  magGuide.position.copy(attached.position)
 }
 const inverse=new Q(),normalBolt=bolt.material,accentBolt=new T.MeshBasicMaterial({color:0xff9a34})
 const magGuide=part(weaponRoot,0,0,0,.13,.23,.17,'#70ffff')
 magGuide.material=new T.MeshBasicMaterial({color:0x74ffe5,wireframe:true,transparent:true,opacity:.6})
 let previousFrame=0,lastSentStep=0
 function poseWeapon(dt,now,live){
  setGun()
  const origin=weaponRoot.position
  const support=live&&L.hand.visible&&L.down[1]&&!grenade&&!stage&&!guns[me.gun].melee
  const reach=delta.copy(L.hand.position).sub(R.hand.position),length=reach.length()
  tmp.set(0,0,-1).applyQuaternion(R.ray.quaternion)
  const locked=support&&length>.11&&length<.85&&reach.normalize().dot(tmp)>(steady?.38:.70)
  if(locked){
   const target=inverse.setFromUnitVectors(tmp,reach).multiply(R.ray.quaternion)
   if(!steady)pulse(L,.16)
   gunQ.slerp(target,1-Math.exp(-dt*23))
  }else gunQ.copy(R.ray.quaternion)
  steady=locked
  weaponRoot.quaternion.copy(gunQ).multiply(inverse.setFromAxisAngle(new V(1,0,0),kick*(locked?.027:.091)))
  origin.set(0,.073,-.038+kick*(locked?.008:.022)).applyQuaternion(weaponRoot.quaternion).add(R.hand.position)
  rot.setFromQuaternion(weaponRoot.quaternion,'YXZ')
  view.a=-rot.y;view.pitch=clamp(rot.x,-1.3,1.3)
  if(live){
   if(R.tap[1]&&!stage)selectSlot(zone(R.hand))
   if(R.tap[5]){if(grenade)grenade=false;else switchWeapon()}
   if(L.tap[4])collect()
   if(L.tap[3])dash()
   if(R.tap[3])jump()
   if(L.tap[0]&&!steady&&!stage)grapple()
   physicalReload(now)
  }
  const left=L.hand.visible?L.hand.position:tmp.set(-.25,-.53,0).applyAxisAngle(up,-xrHeading).setY(height-.53)
  const pose=[round(origin.x),round(origin.y),round(origin.z),round(left.x),round(left.y),round(left.z),round(xrHeading),round(headPitch),round(rot.z),steady?1:0]
  const valid=trackedPose(pose)
  const canShoot=live&&valid&&!stage&&!me.load&&!block&&Math.abs(rot.x)<=1.30
  if(valid)xrInput={vr:pose,magGun:me.gun,magStep:stage}
  else xrInput=null
  if(valid&&live&&lastSentStep!==stage){lastSentStep=stage;if(!host)sendFrame()}
  firing=false
  if(canShoot&&R.down[0]){
   if(grenade){
    if(R.tap[0]){consume(3);grenade=false;block=true}
   }else if(R.tap[0])shoot()
   else firing=true
  }
  if(me.shot!==lastShot){if(lastShot>=0)pulse(R,steady?.22:.48);lastShot=me.shot}
  weaponRoot.visible=!grenade;flare.visible=visuals.shotFx&&!guns[me.gun].melee&&kick>.32
  spark.visible=grenade;spark.position.copy(R.hand.position)
 }
 let headPitch=0
 function before(frame,dt,t){
  const ref=renderer.xr.getReferenceSpace()
  const viewer=ref&&frame.getViewerPose(ref)
  tracked=!!viewer&&session?.visibilityState!=='hidden'
  if(!tracked){resetKeys();clearGun();xrInput=null;block=true;needOrigin=true;base.visible=false;return}
  base.visible=true
  const v=viewer.transform||viewer.views[0].transform
  const pos=v.position,ori=v.orientation
  head.set(pos.x,pos.y,pos.z);headQ.set(ori.x,ori.y,ori.z,ori.w)
  rot.setFromQuaternion(headQ,'YXZ')
  const rawYaw=-rot.y;headPitch=rot.x
  const key=(state?.round||'menu')+'-'+(me?.life||0)
  active=state?.phase==='battle'&&!!me&&dropUntil<=t
  if(spawnKey!==key||needOrigin){
   if(spawnKey!==key){clearGun();ui.reset();clockStart=t+Math.max(0,dropUntil-t);lastShot=-1}
   yaw=(active||state?.phase==='battle'?view.a:0)-rawYaw
   spawnKey=key;needOrigin=false;prior.copy(head);block=true;locked=false
   restY=pos.y;physicalDuck=false
  }
  let id=ui.context()
  const snap=Number($('xrTurn').value)
  if(!id&&active){
   const step=xrTurnStep(R.x,snap,locked,dt);yaw+=step[0];locked=step[1]
  }
  xrHeading=Math.atan2(Math.sin(rawYaw+yaw),Math.cos(rawYaw+yaw))
  yawQ.setFromAxisAngle(up,-yaw)
  if(!id&&isPlaying()&&!view.hook&&!me.flying){
   delta.copy(head).sub(prior).applyQuaternion(yawQ)
   if(delta.lengthSq()<.09)move(view,delta.x,delta.z)
   if(restY-pos.y>.36&&!physicalDuck){physicalDuck=true;view.crouch=true}
   if(restY-pos.y<.21&&physicalDuck){physicalDuck=false;view.crouch=false}
  }
  prior.copy(head)
  height=operatorSize.eye+(view.crouch&&!physicalDuck?-duckDepth:clamp(pos.y-restY,-.63,.32))
  hud.position.y=body.position.y=height;body.rotation.y=-xrHeading
  space.quaternion.copy(yawQ);space.position.copy(head).applyQuaternion(yawQ).negate();space.position.y+=height
  L.source=R.source=null
  for(const src of session.inputSources)if(src.targetRayMode==='tracked-pointer'){
   if(src.handedness==='left')L.source=src
   if(src.handedness==='right')R.source=src
  }
  readController(L,frame,ref);readController(R,frame,ref)
  if(L.tap[5]){
   if(id)ui.back();else ui.open()
   id=ui.context();block=true
  }
  if(id&&R.tap[3])ui.recenter(xrHeading)
  ui.update(id,xrHeading,t,dt,R.x)
  const live=active&&!id&&isPlaying()&&session.visibilityState==='visible'
  if(!live||!R.hand.visible)block=true
  else if(!R.down[0])block=false
  joyX=live?L.x:0;joyZ=live?L.y:0;firing=false
  body.visible=watch.visible=active&&!id&&!!me.hp
  if(me&&R.hand.visible&&me.hp&&(active||state.phase==='lobby')){
   poseWeapon(dt,t,live)
  }else{xrInput=null;held.visible=discard.visible=spark.visible=false}
  weaponRoot.visible=weaponRoot.visible&&live&&R.hand.visible
  if(!live){held.visible=spark.visible=discard.visible=false;steady=false}
  if(!R.hand.visible)clearGun()
  if(!L.hand.visible)holding=pulling=steady=false
  if(live&&!R.hand.visible){message('Нет правого контроллера')}
  if(live){
   const selected=R.hand.visible?zone(R.hand):''
   const reachMag=stage===1&&L.hand.visible&&zone(L.hand)==='magazine'
   for(const {name,g} of dots)g.scale.setScalar((name==='magazine'?reachMag:name===selected)?1.21:1)
  }
  if(!R.hand.visible||!active){view.a=xrHeading;view.pitch=headPitch}
  if(xrInput&&me&&!active){xrInput.magStep=0}
  if(!active&&state?.phase!=='lobby')xrInput=null
  base.updateMatrixWorld(true)
  let clicked=false
  for(const h of [R,L]){
   h.line.visible=h.point.visible=!!(h.ray.visible&&id)
   if(!h.line.visible)continue
   const press=!clicked&&h.tap[0]
   const hit=ui.aim(h.ray,press)
   const d=hit?.distance||1.35
   h.line.scale.z=d;h.line.position.z=-d*.5;h.point.position.z=-d+.01
   h.point.material.color.set(hit?.active?0x5affc9:0xe9f9ff)
   h.point.scale.setScalar(hit?.active?.029:.018)
   if(press&&hit?.active){pulse(h,.18);clicked=true}
  }
  updateWatch(t);previousFrame=t
 }
 let restY=operatorSize.eye
 function after(t,dt){
  rig.visible=exhaust.visible=false
  if(active&&me){
   base.position.set(view.x,view.floor+jumpHeight(t-jumpAt),view.z)
   if(view.hook&&R.hand.visible)showCable(cables[me.index],tmp.copy(R.hand.position).add(base.position),grappleTip.position)
  }else base.position.set(0,0,3.8)
  camera.position.copy(head);camera.quaternion.copy(headQ)
  camera.updateMatrixWorld()
  if(!tracked)base.visible=false
 }
 function finish(){
  if(!session)return
  ui.anchor.visible=false
  session=null;xrActive=false;xrInput=null;resetKeys();clearGun();ui.reset();base.visible=false
  scene.add(camera);camera.rotation.set(0,0,0);renderer.xr.enabled=false
  camera.fov=67;camera.updateProjectionMatrix();configureGraphics();resize()
  $('switchXR').textContent='Войти в VR';$('xrStart').disabled=false;tracked=false;active=false;spawnKey=''
  if(!state&&!modal())launchMode()
  detect()
 }
 async function start(){
  if(session){await session.end();return}
  if(window.chrome?.webview&&location.hostname==='game.nadir.invalid'&&!available){
   window.chrome.webview.postMessage('vr:launch')
   $('xrState').textContent='Откроется окно VR. Оставь игру запущенной и подтверди вход в шлеме.'
   return
  }
  if(!navigator.xr||!window.isSecureContext){
   const msg='Для Quest открой HTTPS-адрес сервера с /play/ в браузере шлема. На ПК нужен браузер с WebXR.'
   $('xrState').textContent=msg;if(modal())tip(msg);return
  }
  $('xrStart').disabled=true
  try{
   const next=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']})
   session=next;needOrigin=true;spawnKey='';previousFrame=performance.now()
   resetKeys();document.exitPointerLock?.();xrActive=true
   renderer.xr.enabled=true
   renderer.xr.setFramebufferScaleFactor(Number($('xrScale').value))
   renderer.xr.setReferenceSpaceType('local')
   configureGraphics()
   renderer.xr.setFoveation(.65)
   space.add(camera)
   next.addEventListener('visibilitychange',()=>{resetKeys();block=true;needOrigin=true})
   try{await renderer.xr.setSession(next)}catch(e){try{await next.end()}catch{}finish();throw e}
   next.addEventListener('end',finish,{once:true})
   renderer.xr.getReferenceSpace()?.addEventListener('reset',()=>{needOrigin=true})
   $('settings').close();$('switchXR').textContent='Выйти из VR'
   flatStart()
  }catch(e){
   const message=e.name==='NotAllowedError'?'Вход отменён. Нажми VR, чтобы повторить.':'Шлем недоступен. Проверь подключение и активный OpenXR runtime.'
   $('xrState').textContent=message;if(modal())tip(message)
   $('xrStart').disabled=false
  }
 }
 function flatStart(){
  $('launchMode').hidden=true;$('menu').classList.remove('choosing')
  if(!config?.server&&location.pathname.startsWith('/play/'))$('endpoint').value=location.origin
 }
 function launchMode(){$('launchMode').hidden=false;$('menu').classList.add('choosing')}
 let available=false
 async function detect(){
  if(session)return
  try{available=!!(navigator.xr&&await navigator.xr.isSessionSupported('immersive-vr'))}catch{available=false}
  if(session)return
  $('xrState').classList.toggle('online',available)
  $('flatStart').classList.toggle('chosen',!available);$('xrStart').classList.toggle('chosen',available)
  $('xrState').textContent=available?'Шлем доступен. Нажми VR для входа.':window.chrome?.webview&&location.hostname==='game.nadir.invalid'?'VR откроется в отдельном окне с проверкой шлема.':'Шлем не обнаружен. Подключи его и повтори вход в VR.'
 }
 for(const id of ['xrScale','xrTurn']){
  const control=$(id),n=read(id,control.value)
  if([...control.options].some(o=>o.value===n))control.value=n
  control.onchange=()=>save(id,control.value)
 }
 $('xrStart').onclick=$('switchXR').onclick=start;$('flatStart').onclick=flatStart
 navigator.xr?.addEventListener('devicechange',detect)
 window.addEventListener('focus',detect);detect()
 return {before,after,start,detect,flatStart}
})()

