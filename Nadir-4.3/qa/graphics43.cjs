'use strict'
// Test-only harness. Uses real game modules with a fixed clock, no live servers.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const puppeteer=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../work/vr-qa')]}))
process.chdir(path.join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
const modules=read('tools/build-firebase.cjs').match(/const modules=\[(.*)\]/)[1].replaceAll("'",'').split(',')
const probe=String.raw`
let demoTime=8000
function nextFrame(){
 demoTime+=16.6667;draw(demoTime,.016667);if(me)hud(demoTime)
}
function sample(capture=true){
 const gl=renderer.getContext()
 const result={width:canvas.width,height:canvas.height,players:state?.players.length,passes:[...screenTargets.keys()],
 dynamic:motionDraws,focus:cinemaUniforms.focus.value,blur:visuals.motionBlur?visuals.motionStrength:0,maps:!!alloy.normalMap&&!!deck.aoMap,
 calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,hud:!$('play').hidden&&$('cross').parentElement!==canvas}
 if(capture)result.png=canvas.toDataURL()
 result.gl=gl.getError();return result
}
function timing(){
 const gl=renderer.getContext(),pixel=new Uint8Array(4)
 const times=[]
 for(let i=0;i<3;i++){
  const start=performance.now()
  nextFrame()
  gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  times.push(Math.round(performance.now()-start))
 }
 return times
}
window.probe={
 arsenal43(hook=false){
  const actor=state.players.find(p=>p.id!==me.id)
  const saveGun=me.gun
  me.gun=18;viewArms.oldGun=18;viewArms.showGun=18;viewArms.swap=0;actor.gun=18;actor.effects43=[1250,0,0,0,0,0]
  state.rockets=[[1,1.9,-1,-.1,0,-1]]
  state.pools=[{x:-3,z:-2,r:3.1,y:0,id:1,kind:'lava'},{x:3,z:-1,r:2.6,y:0,id:2,kind:'acid'},{x:-1,z:-9,r:3,y:0,id:3,kind:'fire'}]
  state.pulses=[{x:1.75,y:1.2,z:-3,id:414,kind:'bolt'}]
  if(hook)view.hook={start:demoTime-110,x:1,y:4,z:-7,ms:880}
  for(let i=0;i<5;i++)nextFrame()
  if(!projectile43[0].visible||!pools43[1].disk.visible||hook&&!grappleTip.visible)throw Error('Missing 4.3 effects')
  const pic=sample()
  view.hook=null;actor.effects43=undefined;actor.gun=0;me.gun=saveGun
  state.rockets=[];state.pools=[];state.pulses=[];demoTime+=850;nextFrame()
  return pic
 },
 fog42(){
  state.smokes=[{x:view.x,y:1.55,z:view.z,id:1,radius:5,age:2500}]
  nextFrame()
  if(!curtains[0].visible||!impacts[0].motes.material.map||tracers[0].geometry.type!=='SphereGeometry')throw Error('Effects')
  const pic=sample();state.smokes=[];nextFrame();return pic
 },
 gallery(key){
  const sceneMap=Object.hasOwn(sectors,key)
  renderSector(sceneMap?key:({team:'reactor',flag:'docks',survival:'reactor',control:'docks'})[key]||'frontier')
  if(!state)window.probe.practice()
  state.smokes=[];state.drops=[];state.ordnance=[]
  view.x=5;view.z=5;view.pitch=-.1;view.a=.6
  const group42=state.players.filter(q=>q.id!==me.id)
  for(const [i,p] of group42.entries()){
   const [x,z,r]=[[0,.3,2.7],[-1.42,-.8,2.88],[1.3,-1.7,-2.16],[-2.8,-3.15,-3.05],[2.75,-.9,1.58]][i]||[-30,-20,0]
   Object.assign(p,{skin:(i+2)%4,x,z,a:r,gun:key==='race'?[15,1,6,9,13][i]||0:(i*2)%9,team:key==='team'?i%2:-1,hp:i<({classic:3,race:3,control:2,survival:1,team:5,flag:2}[key]||0)?100:0})
  }
  for(let i=0;i<3;i++)nextFrame()
  rig.visible=viewArms.root.visible=mascot.root.visible=false
  for(const [i,p] of group42.entries())if(actors.has(p.id))actors.get(p.id).root.visible=!!p.hp
  const coords=({frontier:[29,18,40,-4,1,-1],reactor:[18,15,21,-4,2,-3],docks:[27,15,33,-7,.45,-7],classic:[1.2,1.28,2.8,-.25,1.21,0],team:[-1.6,1.34,3.8,-.2,1.02,0],race:[2.15,1.26,2,0,1.22,-.8],control:[3.8,3.6,6,0,.1,0],survival:[.84,.85,3.45,0,1.17,0],flag:[2.5,1.14,3,-.48,1.1,0]})[key]
  camera.position.set(...coords.slice(0,3));camera.lookAt(...coords.slice(3))
  camera.fov=sceneMap?45:39;camera.aspect=1.94;camera.updateProjectionMatrix()
  sky.position.copy(camera.position)
  renderer.setRenderTarget(null);renderer.setSize(520,268,false)
  renderer.render(scene,camera)
  return canvas.toDataURL('image/webp',.84)
 },
 clip(i){
  if(i===0){
   choosePreset(3);$('quality').value='720';$('quality').onchange()
   $('motionStrength').value='21';$('motionStrength').oninput()
   state.drops=[]
   for(const p of state.players)if(p!==me){p.z=28;p.x=17}
   Object.assign(me,{gun:0,finish:0,load:0})
   view.z=3.85;view.x=0;view.pitch=-.292;view.a=-.195
   for(let j=0;j<4;j++)nextFrame()
  }
  demoTime+=1000/30
  const u=i/30,dt=1/30
  if(i<78){
   for(const a of actors.values())a.root.visible=false
   rig.visible=viewArms.root.visible=false;mascot.root.visible=true
   mascot.root.rotation.y=Math.PI-.92+.37*u
   poseOperator(mascot,demoTime,dt,null,0,true)
   const k=smoothBand(0,2.85,u)
   camera.position.set(0,1.47-.43*k,1.19+.93*k)
   camera.lookAt(-.173,1.35-.41*k,0)
   sky.position.copy(camera.position);applyEffects(false,demoTime);present(demoTime)
  }else{
   const enemy=state.players.find(p=>p.id!==clientId)
   const t=u-2.6,travel=smoothBand(0,1.35,t),dash=smoothBand(5.96,6.52,t)
   const reload=clamp((t-2.45)/1.45,0,1)
   const crouch=t>1.49&&t<2.33,dead=t>7.72
   Object.assign(enemy,{x:-1.31+travel*.25+.91*dash,z:-2.17+3.68*travel-.69*dash,pitch:0,a:2.79+.33*dash,gun:t>4.06?6:0,shield:false,skin:0,crouch,armor:0,hp:dead?0:t>7?43:100,
    load:reload>0&&reload<1?(1-reload)*1450:0,air:t>4.91&&t<5.63?(t-4.91)*1000:-1})
   me.load=enemy.load;me.gun=t>4.06?6:0
   const shot=[216,221,287,301,309].includes(i)
   if(shot){me.shot++;kick=.86;enemy.shot++;flashes.set(enemy.id,demoTime+72)}
   else kick*=.56
   view.a=-.195+.17*dash
   view.pitch=-.144-.146*travel-.085*(smoothBand(1.43,1.69,t)-smoothBand(2.27,2.49,t))+
    .325*(smoothBand(4.86,5.23,t)-smoothBand(5.29,5.68,t))-.218*smoothBand(7.84,8.64,t)
   if(i===78)actors.get(enemy.id).life=-1
   draw(demoTime,dt)
  }
  return canvas.toDataURL('image/jpeg',.952).split(',')[1]
 },
 sceneCheck(kind,u){
  state.landing={variant:kind,x:kind==='hull'?50:0,z:kind==='hull'?56:0,turn:0}
  const keep=state.players
  state.players=keep.map((p,i)=>kind==='hull'?{...p,x:50+3.76*Math.sin(i*Math.PI/4),z:56-3.76*Math.cos(i*Math.PI/4)}:p)
  dropUntil=demoTime+6000*(1-u)
  draw(demoTime,.016)
  if(!descent.visible||capsule.visible!==(kind==='hull'||u<.557))throw Error('Missing capsule')
  const pic=sample()
  state.players=keep;delete state.landing;dropUntil=0
  return pic
 },
 sfx(){
  sound()
  const keys=[...guns.map((_,i)=>i),'metal','soil','stone','wind','jump','land','head','body','armor','ricochet','whizz','click','insert','bolt','mag','explosion','entry','drop','ui','step-metal','step-soil','step-stone','step-jump','step-land','smoke']
  const unique=new Set()
  for(const key of keys){
   const b=cueBuffer(key).getChannelData(0)
   if(b.some(x=>!isFinite(x)||Math.abs(x)>.91)||!b.some(x=>Math.abs(x)>.12))throw Error('Audio '+key)
   if(typeof key==='number')unique.add(b[501])
  }
  $('volFx').value=37;$('volFx').oninput()
  if(unique.size!==guns.length||read('volFx')!==37)throw Error('mix')
  confirmImpact(['torso',25,0],demoTime)
  if($('confirmHit').classList.contains('hot'))throw Error('White hitmarker')
  confirmImpact(['head',63,0],demoTime)
  if(!$('confirmHit').classList.contains('hot')||$('damageNumber').textContent!=='63')throw Error('Head marker')
  const ray=[0,1.67,3,0,1.67,-5.85,0,0,1]
  hearShot({id:'other',ray},3);strikeSurface(ray,demoTime);impactFrame(demoTime,true)
  if(holes.count!==1)throw Error('Missing decal')
  resetImpacts()
  return {cues:keys.length,shots:unique.size,master:mixer.master.gain.value}
 },
 async rangeTest(){
  const fighter=state.players.find(p=>p.id!==clientId),g=actors.get(fighter.id)
  const keep={...fighter}
  choosePreset(2)
  $('quality').value='1080';$('quality').onchange()
  view.a=0
  const intervals=[],changes=[]
  let last=0,previous=-1
  const levels=new Set()
  for(let i=0;i<271;i++){
   const now=await new Promise(r=>requestAnimationFrame(r))
   fighter.x=view.x+.26;fighter.z=view.z-26-21*Math.sin(i*Math.PI/45)
   nextFrame()
   if(i>30){
    intervals.push(now-last);levels.add(g.level)
    if(previous!==g.level)changes.push(now-last)
   }
   previous=g.level;last=now
  }
  Object.assign(fighter,keep)
  intervals.sort((a,b)=>a-b)
  return {levels:[...levels].sort(),switches:changes.length,frames:intervals.length,p95:intervals[227],max:intervals[239],maxTransition:Math.max(...changes),gl:renderer.getContext().getError()}
 },
 rig(){
  const fighter=state.players.find(p=>p.id!==clientId),g=actors.get(fighter.id)
  const subject={...fighter,gun:0,a:0,pitch:0,crouch:false,load:0,air:-1,hp:100,vr:null}
  const test=trooper(0,0,-1,new T.Group())
  let worst=0,limbError=0
  for(const id of guns.keys()){
   subject.gun=id;fitWeapon(test,id,0)
   for(const aim of [-.88,0,.92]){
    subject.pitch=aim;poseOperator(test,demoTime,.016,subject)
    if(!guns[id].melee)for(const {hand} of test.sides)worst=Math.max(worst,hand.gripError)
    for(const {arm,fore,hand} of test.sides)limbError=Math.max(limbError,Math.abs(arm.pos.distanceTo(fore.pos)-.317),Math.abs(hand.pos.distanceTo(fore.pos)-.305))
   }
  }
  subject.gun=0;subject.pitch=0;fitWeapon(test,0,0)
  poseOperator(test,0,.016,subject)
  const box=new T.Box3()
  test.root.updateMatrixWorld(true);test.skeleton.update()
  for(const m of test.body.children){m.computeBoundingBox();box.union(m.boundingBox)}
  const mag=test.gun.getObjectByName('operator-magazine'),bolt=test.gun.getObjectByName('operator-slide')
  const startY=mag.position.y,baseZ=bolt.position.z
  subject.load=.636*guns[0].load;poseOperator(test,0,.016,subject)
  const magDrop=startY-mag.position.y
  subject.load=.155*guns[0].load;poseOperator(test,0,.016,subject)
  const boltPull=bolt.position.z-baseZ
  subject.load=0;subject.crouch=true
  for(let i=0;i<36;i++)blendOperator(test,subject,1/60,i*16,0,0)
  poseOperator(test,0,.016,subject)
  const crouchEye=test.head.pos.y
  subject.hp-=7;subject.shot=(subject.shot||0)+1;subject.gun=6;subject.crouch=false
  blendOperator(test,subject,.016,0,0,.9)
  const reactions=test.hit>0&&test.recoil>0&&test.swap>0&&test.inAir
  blendOperator(test,subject,.016,20,7,0)
  const landing=test.land>0
  for(let i=0;i<35;i++)blendOperator(test,subject,.016,i*16,12,0)
  const running=test.run>.95
  poseOperator(test,0,.016,subject)
  const rag=collapse(test,0)
  for(let j=0;j<110;j++)ragdollStep(test,rag,1/60,false)
  const minClearance=Math.min(...rag.parts.map(m=>m.p.y-m.r))
  const fallen=test.head.pos.y
  const stable=test.bones.every(b=>b.position.toArray().every(Number.isFinite)&&Math.abs(b.quaternion.length()-1)<.001)
  const quality=[1,30,95].map(d=>{operatorLOD(test,d);return test.level})
  const triangles=layer=>layer.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0)
  const full=triangles(test.body),simple=triangles(test.simple)
  test.skeleton.dispose()
  return {bones:g.bones.length,worst,limbError,feet:box.min.y,helmet:box.max.y,magDrop,boltPull,crouchEye,reactions,landing,running,minClearance,fallen,stable,quality,full,simple}
 },
 action(kind){
  const fighter=state.players.find(p=>p.id!==clientId),g=actors.get(fighter.id)
  const keep={...fighter}
  const old=[view.x,view.z,view.pitch,view.a,me.load]
  view.x=0;view.z=3.41;view.pitch=-.299;view.a=-.29
  Object.assign(fighter,{x:-1.22,z:1.55,a:2.79,gun:0,pitch:0,hp:100,crouch:false,load:0})
  g.root.position.x=fighter.x;g.root.position.z=fighter.z
  g.life=fighter.life;g.round=state.round;g.expired=false
  g.level=0;g.walk=g.run=g.swap=g.recoil=g.hit=0;g.oldGun=0
  if(kind==='reload'){fighter.load=me.load=guns[0].load*.647}
  if(kind==='crouch'){fighter.crouch=true;g.duck=1}
  if(kind==='fall'){
   animateRemote(g,fighter,demoTime,.016)
   fighter.hp=0;fighter.wound={seq:1,at:[fighter.x,1.67,fighter.z],dir:[0,0,-1],force:2.4,zone:'head'}
   detachBody(fighter,keep,demoTime)
   if(g.rag.hinges.length!==5)throw Error('Missing hinge')
   for(let j=0;j<95;j++)updateBodies(demoTime+1000*j/60,1/60,true)
   if(!looseGuns.length||looseGuns[0].root.position.y>.38)throw Error('Weapon did not drop')
   view.pitch=-.52
  }
  demoTime+=290;nextFrame()
  const snap=sample()
  if(kind==='reload'){
   const mag=weapons[me.gun].getObjectByName('operator-magazine')
   const pos=mag.getWorldPosition(new T.Vector3()).project(camera)
   if(!mag.visible||Math.abs(pos.x)>.95||Math.abs(pos.y)>.95||pos.z>=1||pos.z<=-1)throw Error('Mag outside screen '+pos.toArray())
   if(viewArms.sides[0].hand.gripError>.01)throw Error('Support hand lost mag')
  }
  if(kind==='fall'&&(!g.rag||!g.root.visible||g.head.pos.y>1.0))throw Error('ragdoll')
  if(kind==='fall'){
   for(const joint of g.rag.hinges){
    const len=joint.u.p.distanceTo(joint.w.p)
    if(len<joint.lo-.05||len>joint.hi+.05)throw Error('Ragdoll joint outside limit')
   }
   if(actors.has(fighter.id))throw Error('corpse bound to live ID')
   const victim={...fighter,hp:100,life:fighter.life+1};animateRemote(trooperForTest(),victim,demoTime+3200,.016)
   function trooperForTest(){
    const next=trooper(fighter.index,0,-1,scene,4,true)
    actors.set(fighter.id,next)
    return next
   }
   if(actors.get(fighter.id)===g||!fallen.includes(g))throw Error('Respawn reused corpse')
   const fresh=actors.get(fighter.id);actors.delete(fighter.id);discardBody(fresh)
   for(let j=0;j<11;j++)detachBody({...fighter,id:'qa'+j,wound:{...fighter.wound,blast:true}},{...keep,gun:0},demoTime)
   if(fallen.length!==10)throw Error('Corpse cap')
   updateBodies(demoTime+12001,.016,true)
   if(fallen.length||looseGuns.length)throw Error('corpse cleanup')
   delete fighter.wound
  }
  g.duck=0;g.rag=null;g.expired=false;g.gun.visible=true;g.life=-1
  ;[view.x,view.z,view.pitch,view.a,me.load]=old
  Object.assign(fighter,keep)
  return snap
 },
 gpu(){
  const gl=renderer.getContext(),e=gl.getExtension('WEBGL_debug_renderer_info')
  return e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'Unidentified'
 },
 bench(level,height,eco){
  choosePreset(level)
  $('quality').value=String(height);$('quality').onchange()
  if(eco)$('performance540').click()
  const gl=renderer.getContext(),pixel=new Uint8Array(4),times=[]
  const fence=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel)
  for(let i=0;i<8;i++){view.a=-.11;nextFrame()}
  fence()
  for(let i=0;i<12;i++){
   const start=performance.now()
   for(let j=0;j<5;j++){view.a=-.11+.15*Math.sin((i*5+j)*.10472);nextFrame()}
   fence()
   times.push((performance.now()-start)/5)
  }
  const total=times.reduce((a,b)=>a+b,0)
  times.sort((a,b)=>a-b)
  return {...sample(false),batchMeanMs:+(total/12).toFixed(2),medianMs:+((times[5]+times[6])/2).toFixed(2),slowestBatchMs:+times[11].toFixed(2)}
 },
 async frames(level,height,eco){
  choosePreset(level)
  $('quality').value=String(height);$('quality').onchange()
  if(eco)$('performance540').click()
  const intervals=[]
  let start=0,last=0
  for(let i=0;i<201;i++){
   const now=await new Promise(r=>requestAnimationFrame(r))
   view.a=-.11+.39*Math.sin(i*.05)
   loop(now)
   if(i===20)start=now
   if(i>20)intervals.push(now-last)
   last=now
  }
  intervals.sort((a,b)=>a-b)
  return {width:canvas.width,height:canvas.height,players:state.players.length,frames:intervals.length,fps:+(180000/(last-start)).toFixed(1),p95Ms:+intervals[170].toFixed(2),maxMs:+intervals[179].toFixed(2),gl:renderer.getContext().getError()}
 },
 menu(){choosePreset(2);nextFrame();return sample()},
 practice(){
  choosePreset(1);$('intro').checked=false;selectMode('classic');$('practice').click()
  demoTime=performance.now()+8000;view.a=-.11;view.x=0;view.z=5.1;view.pitch=.054
  const targets=state.players.filter(p=>p.id!==clientId)
  Object.assign(targets[0],{x:-1.85,z:1.55,a:2.79,floor:0,shield:false,skin:1})
  Object.assign(targets[1],{x:.57,z:-2.3,a:3.26,floor:0,shield:false,skin:2})
  Object.assign(targets[2],{x:3,z:-48,a:3.26,floor:0,shield:false})
  nextFrame()
  return {...sample(),times:timing(),players:state.players.length}
 },
 ultra(){
  choosePreset(3)
  $('motionStrength').value='65';$('motionStrength').oninput()
  nextFrame()
  impact(-3.65,.3,-1.6,'#fd8c33',demoTime-90,5)
  view.a+=.034;nextFrame()
  const rt=screenTargets.get('velocity'),raw=new Uint8Array(rt.width*rt.height*4)
  renderer.readRenderTargetPixels(rt,0,0,rt.width,rt.height,raw)
  let velocityMax=0
  for(let i=0;i<raw.length;i+=4)velocityMax=Math.max(velocityMax,Math.abs(raw[i]-128))
  return {...sample(),times:timing(),velocityMax}
 },
 isolated(){
  demoTime+=2200;nextFrame();nextFrame()
  const actor=state.players.find(p=>p.id!==clientId)
  actor.x+=.38;nextFrame()
  const rt=screenTargets.get('velocity'),raw=new Uint8Array(rt.width*rt.height*4)
  renderer.readRenderTargetPixels(rt,0,0,rt.width,rt.height,raw)
  let count=0,flat=0
  for(let i=0;i<raw.length;i+=4){
   if(raw[i+2]===255&&Math.abs(raw[i]-128)>3)count++
   if(raw[i+2]===0&&Math.abs(raw[i]-128)<2)flat++
  }
  return {count,flat}
 },
 hero(){
  $('quality').value='1080';$('quality').onchange()
  if(visuals.quality!==1080)throw Error('1080 preset')
  nextFrame();nextFrame();return sample()
 },
 ads(){zoom=true;draw(demoTime+=65,.065);draw(demoTime+=65,.065);return sample()},
 scope(){
  me.gun=3;nextFrame();if($('scope').hidden||rig.visible)throw Error('scope HUD')
  return sample(false)
 },
 sliders(){
  me.gun=0;zoom=false
  for(const strength of [0,100,65]){
   $('motionStrength').value=String(strength);$('motionStrength').oninput()
   nextFrame()
   if(cinemaUniforms.blurLevel.value!==strength/100||$('blurOut').value!==strength+'%')return false
  }
  $('motionBlur').click();nextFrame()
  if(screenTargets.has('velocity')||!$('motionStrength').disabled)return false
  $('motionBlur').click()
  return !$('motionStrength').disabled&&visuals.motionStrength===65
 },
 phone(){
  choosePreset(0);nextFrame()
  if(!touch||alloy.normalMap||screenTargets.size)throw Error('touch / low')
  $('performance540').click();nextFrame()
  return sample(false)
 },
 regions(){
  for(const s of ['reactor','docks','frontier']){
   renderSector(s);nextFrame()
   if(!architecture.children.length||renderer.getContext().getError())throw Error(s)
  }
  const far=[...actors.values()].find(a=>a.lod?.visible)
  const light=[...actors.values()].find(a=>a.simple?.visible)
  return !!light&&!light.body?.visible&&!!far&&far.legs.every(x=>!x.leg.visible)&&!far.body?.visible&&!far.pelvis.parent
 },
 eco(){
  me.gun=0;zoom=false;$('performance540').click()
  if(visuals.shaders||visuals.bloom||visuals.shafts||visuals.motionBlur||visuals.ssr||renderer.shadowMap.enabled)throw Error('Effects in eco')
  nextFrame();return {...sample(),times:timing()}
 },
 reload(){
  if(!visuals.performance540||canvas.width!==960||canvas.height!==540)return false
  $('performance540').click()
  return graphics===3&&visuals.motionStrength===65&&visuals.motionBlur&&visuals.ssr
 }
}`
const source="import * as T from './three.mjs'\n"+modules.map(k=>read(k+'.js')).join('\n\n').replace('renderer.setAnimationLoop(loop)',()=>probe+(process.argv.includes('--clip')?'\n'+read('qa/trailer40.js'):'')).replace("'NADIR_DEFAULT_ORIGIN'","''")
const out=path.resolve(__dirname,'../../outputs')
fs.mkdirSync(out,{recursive:true})
const server=http.createServer((req,res)=>{
 const route=req.url.split('?')[0]
 if(!['/','/game.js','/three.mjs'].includes(route)){res.writeHead(404);res.end();return}
 res.setHeader('content-type',route==='/'?'text/html;charset=utf-8':'text/javascript;charset=utf-8')
 res.end(route==='/'?read('dist/firebase-web/index.html'):route==='/game.js'?source:read('assets/three.mjs'))
})
let b
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const clip=process.argv.includes('--clip'),gpu=clip||process.argv.includes('--gpu')
 const args=gpu?['--enable-gpu','--use-angle=d3d11']:['--enable-unsafe-swiftshader','--use-angle=swiftshader']
 b=await puppeteer.launch({headless:true,executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:[...args,'--no-first-run','--disable-background-networking']})
 const page=await b.newPage(),errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log('client',e.stack.slice(0,480))})
 page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load resource')){errors.push(m.text());console.log(m.text().slice(-1100))}})
 await page.setViewport({width:1152,height:648})
 await page.evaluateOnNewDocument(()=>{if(!localStorage.length){localStorage.setItem('nadir.preset','1');localStorage.setItem('nadir.quality','"540"')}})
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded',timeout:45000})
 assert.ok(await page.evaluate(()=>!!window.probe),'game startup')
 if(process.argv.includes('--cards')){
  await page.click('#flatStart')
  const imgs={}
  for(const key of ['frontier','reactor','docks','team','classic','control','flag','race','survival']){
   imgs[key]=await page.evaluate(k=>window.probe.gallery(k),key)
   console.log(key,imgs[key].length)
  }
  fs.writeFileSync('../work/cards42.json',JSON.stringify(imgs))
  assert.deepEqual(errors,[]);return
 }
 if(gpu){
  const device=await page.evaluate(()=>window.probe.gpu())
  console.log(device)
  if(/swiftshader|basic render|llvmpipe|unidentified|warp/i.test(device))throw Error('No physical GPU identified')
  await page.click('#flatStart')
  await page.evaluate(()=>{window.probe.practice()})
  if(clip){
   const cp=require('node:child_process'),{once}=require('node:events')
   const temp=path.resolve(__dirname,'../../work/promo40')
   fs.mkdirSync(temp,{recursive:true})
   await page.setViewport({width:720,height:1280})
   const dest=path.join(temp,'visual.mp4')
   for(const cue of [0,3,'entry','head','body','metal','soil','whizz','armor','bolt','drop','wind','explosion','land']){
    const b64=await page.evaluate(key=>window.promo40.cueSamples(key),cue)
    fs.writeFileSync(path.join(temp,'cue-'+cue+'.pcm'),Buffer.from(b64,'base64'))
   }
   const enc=cp.spawn(process.env.FFMPEG||'ffmpeg',['-y','-f','image2pipe','-vcodec','mjpeg','-r','30','-i','pipe:0','-an','-vcodec','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',dest],{windowsHide:true,stdio:['pipe','ignore','pipe']})
   let log=''
   enc.stderr.on('data',d=>log=(log+d).slice(-960))
   const finish=once(enc,'close')
   enc.stdin.on('error',()=>{})
   try{
    for(let i=0;i<900;i++){
     const jpeg=Buffer.from(await page.evaluate(k=>window.promo40.trailer(k),i),'base64')
     if([9,111,135,180,224,274,332,415,440,480,573,609,717,768,864].includes(i)){
      fs.writeFileSync(path.join(temp,'shot'+i+'.jpg'),jpeg)
      console.log('Shot',i)
     }
     if(enc.stdin.destroyed)throw Error(log)
     if(!enc.stdin.write(jpeg))await once(enc.stdin,'drain')
    }
   }finally{enc.stdin.end()}
   const [rc]=await finish
   if(rc)throw Error(log)
   assert.deepEqual(errors,[])
   console.log('Recorded',fs.statSync(dest).size,'bytes, 900 frames')
   return
  }
  for(const [level,height,eco] of [[0,540,true],[1,720,false],[2,1080,false],[3,1080,false]]){
   const stats=await page.evaluate((...args)=>window.probe.bench(...args),level,height,eco)
   console.log(level,JSON.stringify(stats));assert.equal(stats.gl,0);assert.deepEqual(errors,[])
  }
  const ranges=await page.evaluate(()=>window.probe.rangeTest())
  console.log('LOD sweep',JSON.stringify(ranges))
  assert.deepEqual(ranges.levels,[0,1,2]);assert.equal(ranges.gl,0)
  assert.ok(ranges.switches>=6)
  for(const [level,height,eco] of [[0,540,true],[1,720,false],[2,1080,false],[3,1080,false]]){
   const stats=await page.evaluate((...args)=>window.probe.frames(...args),level,height,eco)
   console.log('rAF',level,JSON.stringify(stats));assert.equal(stats.gl,0);assert.deepEqual(errors,[])
  }
  return
 }
 const capture=async (name,cmd)=>{
  const {png,...info}=await page.evaluate(cmd)
  if(png)fs.writeFileSync(path.join(out,'Nadir-4.3-'+name+'.png'),Buffer.from(png.split(',')[1],'base64'))
  console.log(name,JSON.stringify(info))
  assert.equal(info.gl,0)
  assert.deepEqual(errors,[])
  return info
 }
 if(process.argv.includes('--gear')){
  await capture('game',()=>window.probe.practice())
  await capture('arsenal',()=>window.probe.arsenal43())
  await capture('grapple',()=>window.probe.arsenal43(true))
  assert.deepEqual(errors,[])
  return
 }
 await capture('menu',()=>window.probe.menu())
 await page.screenshot({path:path.join(out,'Nadir-4.3-welcome.png')})
 await page.click('#flatStart')
 await page.screenshot({path:path.join(out,'Nadir-4.3-home.png')})
 await page.click('#mapPick42')
 assert.equal(await page.$$eval('#choices42 img',els=>els.length),3)
 await page.screenshot({path:path.join(out,'Nadir-4.3-maps.png')})
 await page.click('[data-choice="reactor"]')
 assert.equal(await page.$eval('#soloMap',e=>e.value),'reactor')
 await page.click('#mapPick42');await page.click('[data-choice="frontier"]')
 await page.click('#modePick42')
 assert.equal(await page.$$eval('#choices42 img',els=>els.length),6)
 await page.screenshot({path:path.join(out,'Nadir-4.3-modes.png')})
 await page.click('[data-choice="control"]')
 assert.equal(await page.$eval('#mode',e=>e.value),'control')
 await page.click('#modePick42');await page.click('[data-choice="classic"]')
 await page.click('#options')
 await page.screenshot({path:path.join(out,'Nadir-4.3-settings.png')})
 await page.click('#soundTab');await page.screenshot({path:path.join(out,'Nadir-4.3-sound.png')})
 await page.evaluate(()=>document.querySelector('#settings').close())
 const medium=await capture('game',()=>window.probe.practice())
 assert.ok(medium.players>=2)
 await page.keyboard.press('KeyM')
 assert.equal(await page.$eval('#optionsAudio',e=>e.getAttribute('aria-pressed')),'false')
 await page.keyboard.press('KeyM')
 await page.keyboard.press('KeyI')
 assert.ok(await page.$eval('#bag',e=>e.open))
 await page.keyboard.press('KeyI')
 assert.ok(await page.$eval('#surface',e=>getComputedStyle(e).cursor==='none'))
 await page.keyboard.press('KeyP')
 await page.select('#bindBag','KeyJ')
 await page.keyboard.press('KeyP')
 await page.keyboard.press('KeyJ')
 assert.ok(await page.$eval('#bag',e=>e.open))
 await page.keyboard.press('KeyJ')
 await capture('smoke',()=>window.probe.fog42())
 await capture('arsenal',()=>window.probe.arsenal43())
 await capture('grapple',()=>window.probe.arsenal43(true))
 console.log('Audio and feedback',await page.evaluate(()=>window.probe.sfx()))
 await capture('entry',()=>window.probe.sceneCheck('hull',.34))
 await capture('wreck',()=>window.probe.sceneCheck('hull',.84))
 await capture('blast',()=>window.probe.sceneCheck('burst',.61))
 await page.evaluate(()=>window.probe.practice())
 const ultra=await capture('ultra',()=>window.probe.ultra())
 assert.ok(ultra.dynamic>0&&ultra.passes.includes('velocity')&&ultra.passes.includes('radiance')&&ultra.blur>0&&ultra.maps)
 assert.ok(ultra.velocityMax>1,'velocity buffer is not flat')
 const motion=await page.evaluate(()=>window.probe.isolated())
 console.log('Moving pixels with static camera',motion)
 assert.ok(motion.count>50&&motion.flat>10000)
 const hero=await capture('arena',()=>window.probe.hero())
 assert.equal(hero.width,1920);assert.equal(hero.height,1080)
 await page.screenshot({path:path.join(out,'Nadir-4.3-hud.png')})
 const rig=await page.evaluate(()=>window.probe.rig())
 console.log('Operator',JSON.stringify(rig))
 for(const kind of ['stance','reload','crouch','fall']){await page.evaluate(v=>window.__action=v,kind);await capture(kind,()=>window.probe.action(window.__action))}
 const ads=await capture('ads',()=>window.probe.ads())
 assert.ok(ads.focus>0&&ads.hud)
 const scope=await capture('scope',()=>window.probe.scope())
 assert.ok(scope.focus===1&&scope.hud)
 assert.ok(await page.evaluate(()=>window.probe.sliders()),'intensity range and toggle')
 await page.setViewport({width:990,height:660})
 const low=await capture('eco',()=>window.probe.eco())
 assert.equal(low.width,960);assert.equal(low.height,540);assert.equal(low.passes.length,0);assert.equal(low.blur,0)
 assert.ok(await page.evaluate(()=>window.probe.regions()),'regions and LOD')
 await page.reload({waitUntil:'domcontentloaded'})
 assert.ok(await page.evaluate(()=>window.probe.reload()))
 assert.equal(rig.bones,19)
 assert.ok(rig.worst<.006&&rig.limbError<.0002,'grip')
 assert.ok(Math.abs(rig.feet)<.008&&Math.abs(rig.helmet-1.82)<.01,'height')
 assert.ok(Math.abs(rig.crouchEye-1.185)<.01&&rig.reactions&&rig.landing&&rig.running,'locomotion')
 assert.ok(rig.magDrop>.28&&rig.boltPull>.118,'magazine and slide')
 assert.ok(rig.stable&&rig.fallen<.63&&rig.minClearance>-.01,'corpse')
 assert.deepEqual(rig.quality,[0,1,2]);assert.ok(rig.simple<rig.full*.35)
 console.log('Settings persisted, original preset restored')
 await page.setViewport({width:844,height:390,hasTouch:true,isMobile:true,deviceScaleFactor:2})
 await page.reload({waitUntil:'domcontentloaded'})
 const phone=await capture('phone',()=>window.probe.phone())
 await page.setViewport({width:390,height:844,hasTouch:true,isMobile:true,deviceScaleFactor:1})
 await page.reload({waitUntil:'domcontentloaded'})
 await page.click('#flatStart');await page.click('#modePick42')
 assert.ok(await page.$eval('#choice42',e=>e.scrollWidth<=e.clientWidth+1&&e.clientHeight<=845))
 await page.screenshot({path:path.join(out,'Nadir-4.3-mobile.png')})
 assert.ok(phone.width===960&&phone.height===540&&phone.passes.length===0)
 assert.deepEqual(errors,[])
}
run().catch(e=>{console.error(e.stack.slice(0,640));process.exitCode=1}).finally(async()=>{if(b)await b.close();server.close()})
