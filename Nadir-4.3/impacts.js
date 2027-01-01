// Hits are confirmed by the simulation. The HUD stays independent of render resolution.
let markerAt=-Infinity
function confirmImpact(info,now){
 const [zone,amount,kill,armor]=info
 markerAt=now
 const el=$('confirmHit');el.hidden=false;el.classList.toggle('hot',zone==='head'||!!kill)
 $('damageNumber').textContent=amount?String(amount):''
 el.style.opacity='1'
 playCue(zone==='head'?'head':armor?'armor':'body',null,.65)
}
function surfaceAt(x,y,z){
 const a=Math.abs(x),b=Math.abs(z)
 if(y>.2||Math.abs(a-51)<3&&b<11)return 'metal'
 if(Math.max(a,b)>42)return 'soil'
 return Math.min(a,b)<4.1||Math.hypot(x,z)<6.65?'metal':'stone'
}
const burnTex=paint(96,(c,s)=>{
 c.clearRect(0,0,s,s);c.translate(48,48)
 const grad=c.createRadialGradient(0,0,1,0,0,47)
 for(const [x,k] of [[0,'#090809'],[.26,'#120e0c'],[.31,'#af9886'],[.39,'#3b2923e8'],[.6,'#281a15a4'],[1,'#23171400']])grad.addColorStop(x,k)
 c.fillStyle=grad;c.fillRect(-48,-48,96,96)
 for(let i=0;i<13;i++){
  c.rotate(2.4);c.beginPath();c.moveTo(8,0);c.lineTo(22,i%5-3);c.lineTo(27+i%4*5,-3)
  c.strokeStyle='#271815c0';c.lineWidth=1+i%3;c.stroke()
 }
})
const holes=new T.InstancedMesh(flat,new T.MeshBasicMaterial({map:burnTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),80)
holes.frustumCulled=false;holes.count=0;holes.visible=false;scene.add(holes)
const dents=[],dentPose=new T.Object3D(),dentZ=opV(0,0,1)
let dentsDirty=false
function strikeSurface(ray,t){
 const [,,,x,y,z,nx,ny,nz]=ray,kind=surfaceAt(x,y,z)
 playCue(kind==='metal'?'ricochet':kind==='stone'?'grit':'thud',[x,y,z],.41)
 if(!visuals.shotFx)return
 const n=opV(nx,ny,nz)
 const depth=ny>0?(y>.2?.131:kind==='metal'?.03:.013):ny<0?.016:.105
 dentPose.position.set(x,y,z).addScaledVector(n,depth)
 dentPose.quaternion.setFromUnitVectors(dentZ,n)
 dentPose.rotateZ(Math.random()*6.28)
 dentPose.scale.setScalar((kind==='metal'?.165:.25)*(.89+Math.random()*.32))
 dentPose.updateMatrix()
 dents.push({until:t+16500,m:dentPose.matrix.clone()})
 if(dents.length>holes.instanceMatrix.count)dents.shift()
 dentsDirty=true
 impact(...dentPose.position.toArray(),kind==='metal'?'#ffcd76':kind==='stone'?'#ffd6a8':'#db9664',t,kind==='metal'?.85:.56,n)
}
function impactFrame(now,active){
 const dt=now-markerAt
 const el=$('confirmHit')
 if(!active||dt>=450)el.hidden=true
 else if(!el.hidden){
  el.style.opacity=String(1-smoothBand(185,450,dt))
  el.firstElementChild.style.transform='scale('+(1+.34*Math.exp(-dt*.024))+')'
  $('damageNumber').style.transform='translateY('+(-dt*.037)+'px)'
 }
 const limit=visuals.performance540?16:80
 while(dents.length&&(dents.length>limit||dents[0].until<now)){dents.shift();dentsDirty=true}
 if(dentsDirty){
  holes.count=dents.length
  for(let i=0;i<holes.count;i++)holes.setMatrixAt(i,dents[i].m)
  holes.instanceMatrix.needsUpdate=true;dentsDirty=false
 }
 holes.visible=active&&visuals.shotFx&&holes.count>0
}
function combatEvents(p,before,now){
 if(!before||p.life!==before.life)return
 if(p.effects43?.[0]&&!before.effects43?.[0])playCue('jet43',soundPoint(p),.38,true)
 if(p.hook&&!before.hook)playCue('hook43',soundPoint(p),.32,true)
 const w=p.wound
 if(w&&w.seq!==before.wound?.seq){
  if(visuals.shotFx&&p.id!==clientId&&!w.blast){
   impact(...w.at,w.armor?'#76efff':w.zone==='head'?'#fff1c1':'#ffb869',now,w.armor?1.18:.82,opV(...w.dir).negate())
  }
  playCue(w.armor?'armor':'body',p.id===clientId?null:w.at,.58)
 }
 if(before.hp&&!p.hp)detachBody(p,before,now)
 if(before.gun===p.gun&&p.hp){
  const pos=soundPoint(p)
  if((p.load&&!before.load&&!p.vr)||p.magStep===1&&before.magStep!==1)playCue('mag',pos,.57)
  if((p.load&&p.load<=guns[p.gun].load*.34&&before.load>guns[p.gun].load*.34)||p.magStep===2&&before.magStep!==2)playCue('insert',pos,.57)
  if((p.load&&p.load<=guns[p.gun].load*.16&&before.load>guns[p.gun].load*.16)||p.vr&&p.load&&!before.load)playCue('bolt',pos,.63)
 }
}
function resetImpacts(){
 markerAt=-Infinity;$('confirmHit').hidden=true
 dents.length=0;dentsDirty=true
 for(const g of fallen)discardBody(g)
 fallen.length=0
 for(const prop of looseGuns)scene.remove(prop.root)
 looseGuns.length=0
}
// Cosmetic bodies are detached from live player IDs before the next spawn.
const fallen=[],looseGuns=[]
function discardBody(g){
 scene.remove(g.root);g.skeleton.dispose()
}
function detachBody(p,previous,t){
 let g=actors.get(p.id)
 if(g)actors.delete(p.id)
 else g=trooper(p.index,p.skin,p.team,scene,p.aq,true)
 if(p.effects43?.[0]&&!before.effects43?.[0])playCue('jet43',soundPoint(p),.38,true)
 if(p.hook&&!before.hook)playCue('hook43',soundPoint(p),.32,true)
 const w=p.wound
 const lift=jumpHeight(previous.air)
 g.root.position.set(p.x,p.floor+lift,p.z)
 g.root.rotation.y=-(previous.vr?.[6]??previous.a)
 if(g.level===2||!g.body&&!g.simple||p.id===clientId){
  g.level=1
  if(g.lod)g.lod.visible=false
  if(!g.pelvis.parent)g.root.add(g.pelvis)
  g.pelvis.visible=true
  for(const {leg} of g.legs)leg.visible=true
  g.simple??=operatorLayer(g,1);g.simple.visible=true
  if(g.body)g.body.visible=false
  g.duck=Number(previous.crouch);g.air=Math.min(1,lift/.78)
  fitWeapon(g,previous.gun,previous.finish,previous.fq)
  poseOperator(g,t,.016,previous,lift)
 }
 g.guard.visible=g.gun.visible=g.flare.visible=g.footprint.visible=false
 if(g.marker)g.marker.visible=false
 g.rag=collapse(g,t,w);g.rag.life=12000
 fallen.push(g)
 if(fallen.length>10)discardBody(fallen.shift())
 dropRigidWeapon(g,p,t)
}
function dropRigidWeapon(g,p,t){
 const root=new T.Group()
 const weapon=g.gun.children[0].clone()
 root.add(weapon)
 root.scale.setScalar(armScale)
 root.quaternion.copy(g.root.quaternion).multiply(g.gun.quaternion)
 const box=new T.Box3().setFromObject(weapon)
 const center=box.getCenter(opV()),half=box.getSize(opV()).multiplyScalar(armScale*.5)
 weapon.position.sub(center)
 root.position.copy(g.gun.position).applyQuaternion(g.root.quaternion).add(g.root.position)
 root.position.addScaledVector(center.applyQuaternion(root.quaternion),armScale)
 const velocity=impulseOf(p.wound).multiplyScalar(.21).clampLength(0,1.08)
 // Preserve the sideways release from the firing hand so the gun clears the legs.
 velocity.add(opV(.98,0,-.17).applyQuaternion(g.root.quaternion))
 velocity.y+=1.13
 const spin=opV(3.1,-3.66,(p.index%2?-1:1)*6.13)
 const blocks=cover.filter(([x,z,w,d])=>Math.abs(p.x-x)<w/2+4&&Math.abs(p.z-z)<d/2+4)
 scene.add(root)
 looseGuns.push({root,half,velocity,spin,blocks,id:p.dropId,born:t,rest:0,carry:0,anchor:[p.x,p.z]})
 if(looseGuns.length>24)scene.remove(looseGuns.shift().root)
}
const gunMatrix=new T.Matrix4(),gunStepQ=new T.Quaternion(),gunTurn=opV()
function tickWeapon(body,dt){
 if(body.rest>20)return
 const {root,velocity:v,half,spin,blocks}=body,p=root.position
 body.carry=Math.min(.09,body.carry+dt)
 while(body.carry>=1/90){
  body.carry-=1/90
  v.y-=9.81/90;p.addScaledVector(v,1/90)
  root.quaternion.premultiply(gunStepQ.setFromAxisAngle(gunTurn.copy(spin).normalize(),spin.length()/90)).normalize()
  const e=gunMatrix.makeRotationFromQuaternion(root.quaternion).elements
  const support=i=>Math.abs(e[i])*half.x+Math.abs(e[i+4])*half.y+Math.abs(e[i+8])*half.z
  const rx=support(0),ry=support(1),rz=support(2)
  let floor=0
  for(const [x,z,w,d,h,under] of blocks){
   const dx=p.x-x,dz=p.z-z,ox=w*.5+rx-Math.abs(dx),oz=d*.5+rz-Math.abs(dz)
   if(ox<=0||oz<=0||under&&p.y+ry<under)continue
   if(p.y-ry>=h-.085){floor=Math.max(floor,h+.12);continue}
   if(under&&p.y<under){p.y=under-ry;v.y=-Math.abs(v.y)*.25;continue}
   if(ox<oz){p.x+=Math.sign(dx||1)*ox;v.x*=-.23}
   else{p.z+=Math.sign(dz||1)*oz;v.z*=-.23}
  }
  if(p.y<=floor+ry+.002){
   p.y=ry+floor+.002
   if(v.y<-1.5)playCue('drop',p.toArray(),clamp(-v.y*.085,.15,.6))
   v.y=Math.abs(v.y)*.22;v.x*=.79;v.z*=.79;spin.multiplyScalar(.71)
   // Settle the broad face against the floor without spinning around the barrel.
   gunTurn.set(e[0],e[1],e[2])
   gunStepQ.setFromUnitVectors(gunTurn,ikAxis.set(0,Math.sign(e[1]||1),0))
   gunStepQ.multiply(root.quaternion);root.quaternion.slerp(gunStepQ,.28)
   if(v.y<.11&&spin.length()<.44){body.rest++;v.setScalar(0);spin.setScalar(0)}
   else body.rest=0
  }
  p.x=clamp(p.x,body.anchor[0]-1.12,body.anchor[0]+1.12)
  p.z=clamp(p.z,body.anchor[1]-1.12,body.anchor[1]+1.12)
 }
}
function updateBodies(t,dt,active){
 const eco=visuals.performance540
 for(let i=fallen.length-1;i>=0;i--){
  const g=fallen[i],rag=g.rag,age=t-rag.start
  if(age>=rag.life){discardBody(g);fallen.splice(i,1);continue}
  const dist=distance(view,g.root.position)
  g.root.visible=active&&dist<Math.min(visuals.drawRange,eco?24:60)
  if(age<4200){
   const cheap=eco||dist>13||g.level===1
   rag.pending=(rag.pending||0)+dt
   if(!cheap||rag.pending>=1/32){
    ragdollStep(g,rag,rag.pending,cheap);rag.pending=0
   }
  }
 }
 for(let i=looseGuns.length-1;i>=0;i--){
  const b=looseGuns[i]
  if(t-b.born>=(b.id==null?12000:60000)||b.id!=null&&!state?.drops?.some(d=>d.id===b.id)){
   scene.remove(b.root);looseGuns.splice(i,1);continue
  }
  tickWeapon(b,dt)
  b.root.visible=active&&distance(view,b.root.position)<(eco?15:38)
 }
}
