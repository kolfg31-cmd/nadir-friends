// Targets are in the actor's local space. Convert them to hierarchical bone transforms.
const armScale=.545
function aimBone(b,pos,q=opIdentity){
 b.pos.copy(pos);b.rot.copy(q)
 if(b.parent.isBone){
  const inv=b.quaternion.copy(b.parent.rot).invert()
  b.position.subVectors(pos,b.parent.pos).applyQuaternion(inv)
  b.quaternion.multiply(q)
 }else{b.position.copy(pos);b.quaternion.copy(q)}
}
const ikAxis=opV(),ikPerp=opV(),ikMid=opV(),ikTo=opV(),ikDirection=opV(),ikTurn=new T.Quaternion()
function alignSegment(b,start,end){
 ikDirection.subVectors(end,start).normalize()
 aimBone(b,start,ikTurn.setFromUnitVectors(opDown,ikDirection))
}
function hingeIK(a,b,end,origin,target,pole,q){
 const upper=a.jointLength??(a.jointLength=a.rest.distanceTo(b.rest))
 const lower=b.jointLength??(b.jointLength=b.rest.distanceTo(end.rest))
 ikAxis.subVectors(target,origin)
 const distance=clamp(ikAxis.length(),Math.abs(upper-lower)+.001,upper+lower-.0001)
 if(ikAxis.lengthSq()<1e-8)ikAxis.copy(opDown)
 ikAxis.normalize()
 ikPerp.copy(pole).addScaledVector(ikAxis,-pole.dot(ikAxis))
 if(ikPerp.lengthSq()<1e-8)ikPerp.set(1,0,0).cross(ikAxis)
 ikPerp.normalize()
 const along=(upper*upper-lower*lower+distance*distance)/(2*distance)
 ikMid.copy(origin).addScaledVector(ikAxis,along).addScaledVector(ikPerp,Math.sqrt(Math.max(0,upper*upper-along*along)))
 ikTo.copy(origin).addScaledVector(ikAxis,distance)
 alignSegment(a,origin,ikMid);alignSegment(b,ikMid,ikTo)
 aimBone(end,ikTo,q)
}
function smoothBand(a,b,v){
 const k=clamp((v-a)/(b-a),0,1)
 return k*k*(3-2*k)
}
function actionParts(model,index){
 const small=barrels[index]<.6
 const mag=group(model),bolt=group(model)
 mag.name='operator-magazine';bolt.name='operator-slide'
 if(index===5)part(mag,0,0,0,.32,.28,.32,metal,tube).rotation.z=1.57
 else{
  const w=small?.084:.113,h=small?.185:.259,d=small?.105:.166
  part(mag,0,0,0,w,h,d,dark,armorPanel)
  part(mag,0,-h*.5,0,w+.011,.024,d+.012,metal,armorPanel)
  for(const s of [-1,1])for(let i=0;i<3;i++)part(mag,s*w*.501,0,(i-1)*d*.23,.005,h*.77,.011,metal)
 }
 part(bolt,0,0,0,.036,.031,.081,dark)
 part(bolt,-.023,0,.013,.032,.024,.037,metal)
 mergeParts(mag);mergeParts(bolt)
 cycleAction(model,index,0,0)
}
function cycleAction(model,index,phase,recoil,vrStep=0){
 if(guns[index].melee)return
 const mag=model.children.find(m=>m.name==='operator-magazine')
 const bolt=model.children.find(m=>m.name==='operator-slide')
 if(!mag||!bolt)return
 const short=barrels[index]<.6
 const withdraw=smoothBand(.15,.36,phase)-smoothBand(.47,.68,phase)
 const eject=smoothBand(.3,.42,phase)-smoothBand(.42,.54,phase)
 const rack=smoothBand(.768,.845,phase)-smoothBand(.845,.926,phase)
 mag.position.set(-withdraw*.16-eject*.08,(short?-.201:-.169)-withdraw*.321-eject*.121,(short?.021:-.21)+withdraw*.09)
 mag.rotation.set((short?-.25:.22)+withdraw*.28,withdraw*.32,withdraw*.27)
 mag.visible=vrStep!==1&&(phase<.393||phase>.439)
 bolt.position.set(short?-.065:-.091,.043,(short?.008:-.082)+rack*.133+recoil*.066)
}
function reloadPhase(p){
 if(!p||!p.load||guns[p.gun].melee)return 0
 return clamp(1-p.load/Math.max(1,guns[p.gun].load),0,1)
}
function solveArms(g,gunP,gunQ,id,progress,tracked=null,relax=0,fp=false){
 const short=barrels[id]<.6,knife=guns[id].melee
 const magWeight=smoothBand(.014,.15,progress)-smoothBand(.67,.75,progress)
 const boltWeight=smoothBand(.68,.77,progress)-smoothBand(.88,.993,progress)
 const withdraw=smoothBand(.15,.36,progress)-smoothBand(.47,.68,progress)
 const eject=smoothBand(.3,.42,progress)-smoothBand(.42,.54,progress)
 const rack=smoothBand(.768,.845,progress)-smoothBand(.845,.926,progress)
 for(const {s,clavicle,arm,fore,hand} of g.sides){
  const offset=fp?opV(s*.19,-.243,-.052):opV(s*.209,.157,-.012).applyQuaternion(g.chest.rot).add(g.chest.pos)
  const handQ=gunQ.clone()
  const wrist=s===1?opV(.052,knife?-.008:-.131,(short?.021:.064)+.146):
   short?opV(-.073,-.166,.089):opV(-.048,-.143,-Math.min(.544,barrels[id]*.55)+.122)
  if(s<0){
   const angle=short?-.23:-1.19
   wrist.lerp(opV(-.128-withdraw*.16-eject*.08,(short?-.205:-.19)-withdraw*.321-eject*.121,(short?.021:-.21)+.126+withdraw*.09),magWeight)
   wrist.lerp(opV(short?-.133:-.169,.032,short?.122:.049+rack*.133),boltWeight)
   handQ.multiply(opRot(-.18,0,angle*(1-Math.max(magWeight,boltWeight))))
  }else handQ.multiply(opRot(-.05,.08,.08))
  wrist.multiplyScalar(armScale).applyQuaternion(gunQ).add(gunP)
  if(s<0&&tracked)wrist.copy(tracked)
  else if(relax||(knife&&s<0)){
   const reach=knife&&s<0?1:relax
   wrist.lerp(offset.clone().add(opV(s*.046,fp?-.32:-.537,fp?-.36:-.134)),reach)
   handQ.slerp(opRot(-1.16,-s*.2,0),reach)
  }
  const pull=Math.min(.09,Math.max(0,wrist.distanceTo(offset)-.607))
  offset.addScaledVector(offset.clone().sub(wrist).normalize(),-pull)
  aimBone(clavicle,offset.clone().add(opV(-s*.105,0,0)))
  hingeIK(arm,fore,hand,offset,wrist,opV(s*.64,-1,.12),handQ)
  hand.gripError=wrist.distanceTo(hand.pos)
 }
}
function blendOperator(g,p,dt,t,speed,lift){
 const mix=1-Math.exp(-dt*13),flying=lift>.006
 g.walk+=(clamp(speed/2.5,0,1)*(flying?.14:1)-g.walk)*mix
 g.run+=(smoothBand(6,10,speed)*(p?.crouch||p?.load?0:1)-g.run)*mix
 const prevPhase=g.phase
 g.phase+=dt*(6.4+g.run*6.6)*g.walk
 if(p?.stride&&p.id!==clientId){
  const [phase,walk,run,strafe,forward]=p.stride
  const gap=phase+clamp((t-frameAt)/1000,0,.1)*(6.4+run*6.6)*walk-g.phase
  g.phase+=Math.atan2(Math.sin(gap),Math.cos(gap))*mix
  g.walk=walk;g.run=run;g.strafe=strafe;g.forward=forward
 }
 if(p?.hp)motionSounds(g,p,prevPhase,flying,t)
 g.duck+=(Number(!!p?.crouch)-g.duck)*(1-Math.exp(-dt*21))
 if(!flying&&g.inAir)g.land=1
 g.inAir=flying;g.land*=Math.exp(-dt*11)
 g.air+=(Math.min(1,lift/.78)-g.air)*mix
 if(g.hp!=null&&p?.hp>0&&(g.hp>p.hp||g.armor>p.armor)){
  const w=p.wound
  g.hit=w?clamp(.64+w.force*.21,.65,1.42):1
  const v=opV(...(w?.dir||[0,0,1])).applyQuaternion(g.root.quaternion.clone().invert())
  g.hitSide=v.x;g.hitBack=v.z;g.hitUp=v.y;g.hitZone=w?.zone
 }
 if(g.shot!=null&&p?.shot!==g.shot)g.recoil=1
 g.hp=p?.hp;g.armor=p?.armor;g.shot=p?.shot
 g.hit*=Math.exp(-dt*9);g.recoil*=Math.exp(-dt*16)
 const id=p?.gun??0
 if(g.oldGun!=null&&g.oldGun!==id)g.swap=1
 g.oldGun=id;g.swap=Math.max(0,g.swap-dt*3.1)
}
function poseOperator(g,t,dt,p,lift=0,preview=false){
 const bend=g.duck,run=g.run,walk=g.walk,step=Math.sin(g.phase),sway=step*walk
 const tracked=p?.vr?trackedPose(p.vr):null
 const r=reloadPhase(p),reload=Math.sin(Math.PI*r),id=p?.gun??0
 const motion=walk*(.029+.023*run)*Math.abs(step)
 const dip=duckDepth*bend+motion+.084*g.land
 const sideHit=(g.hitSide||0)*g.hit,backHit=(g.hitBack??1)*g.hit
 const flinch=g.hitZone==='head'?1.65:1
 const lean=-.055-.17*run-.11*bend+.115*backHit
 const breath=.004*Math.sin(t*.0029)
 const hips=opV(.023*sway+.023*sideHit,operatorSize.hip-dip+.022*g.hit*(g.hitUp||0),.137*bend+.024*backHit)
 const hipQ=opRot(0,sway*.127,-.046*sway)
 aimBone(g.pelvis,hips,hipQ)
 aimBone(g.spine,hips.clone().add(opV(0,.172,.31*lean)),opRot(lean*.53,.04*sway,.035*sway))
 const chest=opV(hips.x+.056*sideHit,1.286-dip+breath,.074*bend+.27*lean)
 aimBone(g.chest,chest,opRot(lean,-.154-.076*sway+.11*sideHit,-.16*sideHit+.036*sway))
 aimBone(g.neck,opV(hips.x+.074*sideHit,1.526-dip+breath,-.029+.061*backHit-.072*run),opRot(lean))
 const pitch=tracked?tracked[7]:(p?.pitch??-.056)
 aimBone(g.head,opV(hips.x+.089*sideHit*flinch,operatorSize.eye-dip+breath-.012*run,-.035+.082*backHit*flinch-.047*run-.013*bend),
  opRot(clamp(pitch*.67+.14*backHit*flinch,-.72,.72),preview?.11*Math.sin(t*.001):0,(tracked?.[8]||0)-.141*sideHit*flinch))
 for(const {s,thigh,shin,foot} of g.sides){
  const [ax,ay,az,liftFoot]=ankleTarget(s,g.phase,walk,run,bend,g.air,g.strafe||0,g.forward??1)
  const ankle=opV(ax,ay,az)
  const hip=opV(s*.102,0,0).applyQuaternion(hipQ).add(hips)
  const maxY=Math.sqrt(Math.max(0,.864**2-(hip.x-ankle.x)**2-(hip.z-ankle.z)**2))
  hip.y=Math.min(hip.y,ankle.y+maxY)
  hingeIK(thigh,shin,foot,hip,ankle,opV(.21*s,.01,-1),opRot(-liftFoot*1.67,-s*.163,0))
 }
 const knife=guns[id].melee,short=barrels[id]<.6
 const kick=g.recoil*(guns[id].recoil??1)
 const swing=knife&&p?Math.sin(Math.PI*clamp((t-(swingAt.get(p.id)??-500))/270,0,1)):0
 const ready=preview?.64:run*(1-g.recoil)
 const swap=Math.sin(g.swap*Math.PI)
 const ang=clamp(pitch,-1.23,1.23)
 const hold=opV(.089+hips.x,1.49-dip+breath+.044*kick-.079*ready-.08*reload-.21*swap,-.113)
 hold.add(opV(0,0,short?-.315:-.19).applyQuaternion(opRot(ang)))
 hold.z+=.028*kick+.064*ready
 const q=opRot(ang-.56*ready+.094*kick-.64*swap+.221*reload,preview?-.42:.29*ready+.04+.64*swing,.127*ready+.68*reload-.29*swap)
 let trackedLeft=null
 if(tracked){
  const inv=opRot(0,tracked[6],0)
  hold.set(...tracked.slice(0,3)).applyQuaternion(inv)
  q.copy(opRot(p.pitch,tracked[6]-p.a,tracked[8]))
  trackedLeft=opV(...tracked.slice(3,6)).applyQuaternion(inv)
 }
 g.gun.position.copy(hold);g.gun.quaternion.copy(q);g.gun.scale.setScalar(armScale)
 cycleAction(g.gun.children[0],id,r,g.recoil,p?.magStep)
 solveArms(g,hold,q,id,r,trackedLeft,g.unarmed?1:0)
 g.footprint.position.y=.019-lift
 g.guard.position.y=.925-dip*.5;g.guard.scale.set(1.13,2.025-dip,1.14)
}
function showroom(g){
 g.unarmed=true;g.footprint.visible=g.guard.visible=g.flare.visible=g.gun.visible=false
 poseOperator(g,0,.016,null,0,true)
 g.root.position.y=-.91
}
function operatorViewArms(){
 const g=operatorRig()
 Object.assign(g,{skin:0,team:-1,quality:4,walk:0,phase:0,run:0,hit:0,swap:0,recoil:0,duck:0,air:0,land:0})
 g.body=operatorLayer(g,0,true);g.root.scale.setScalar(.24/armScale)
 g.root.visible=false;camera.add(g.root);return g
}
function viewAnimation(g,t,dt,player,run,melee,slash,aiming,blend,lift,land,sight){
 const id=player.gun,phase=reloadPhase(player),load=Math.sin(Math.PI*phase)
 const skin=validSkin(player.skin),team=player.team??-1,quality=player.aq??4
 if(g.skin!==skin||g.team!==team||g.quality!==quality){
  g.root.remove(g.body);if(g.simple)g.root.remove(g.simple)
  Object.assign(g,{skin,team,quality,simple:null})
  g.body=operatorLayer(g,0,true)
 }
 if(g.life!==player.life||g.round!==state.round){
  Object.assign(g,{life:player.life,round:state.round,oldGun:id,showGun:id,hp:player.hp,armor:player.armor,hit:0,swap:0,recoil:0,shot:player.shot})
 }
 blendOperator(g,player,dt,t,run?(t<dashUntil||player.sprint>0?13:view.crouch?4:8):0,lift)
 if(aiming||firing||player.load)g.swap=0
 if(g.swap<=.5)g.showGun=id
 for(let i=0;i<weapons.length;i++)weapons[i].visible=i===g.showGun
 const low=visuals.performance540
 if(!g.simple&&low)g.simple=operatorLayer(g,1,true)
 g.body.visible=!low;if(g.simple)g.simple.visible=low
 const sprint=g.run*(aiming||load||firing||kick>.1?0:1)
 const swap=Math.sin(Math.PI*g.swap),wave=Math.sin(g.phase)*g.walk
 const impulse=kick*.76+g.recoil*.24
 rig.position.set(.26+.02*wave-slash*.52-.068*sprint,-.272+load*.203+g.walk*.012*Math.cos(g.phase*2)+slash*.17-.078*sprint-.46*swap-.04*g.hit,
   -.492+(melee?-.13*slash:.116*impulse)+.095*sprint-.154*load)
 rig.rotation.set(melee?.76-slash*.77:.119*impulse+.036-.4*sprint+.089*load-.67*swap,melee?-.33+slash*1.1:.109+.416*sprint+.57*load,-1.16*load-slash*.85-.173*sprint-.26*swap+.15*g.hit)
 const pull=view.hook?Math.sin(Math.PI*clamp((t-view.hook.start)/view.hook.ms,0,1)):0
 rig.position.y-=.036*lift+.04*land+.126*pull
 rig.rotation.z+=lift*.049-.24*pull
 rig.rotation.x-=.21*pull
 rig.position.x+=.078*pull
 alignWeapon(sight,blend,kick)
 if(g.showGun!==id)glass.visible=false
 cycleAction(weapons[id],id,phase,impulse)
 g.root.scale.setScalar(rig.scale.x/armScale)
 solveArms(g,rig.position.clone().multiplyScalar(armScale/rig.scale.x),rig.quaternion,g.showGun,phase,null,0,true)
}
// Short-lived position-based ragdoll. Positions are local to the fixed death transform.
// No client-side rigid body can push an active player or report a hit.
// Hinge limit: constrain the end-to-end chord, then project the middle joint
// back into its anatomical bend plane. Positions and poles are actor-local.
function bendJoint(rag,a,b,c,minDeg,maxDeg,side,kind){
 const u=rag.parts[a.slot],v=rag.parts[b.slot],w=rag.parts[c.slot]
 const x=u.p.distanceTo(v.p),y=w.p.distanceTo(v.p)
 const chord=deg=>Math.sqrt(x*x+y*y+2*x*y*Math.cos(deg*Math.PI/180))
 rag.hinges.push({u,v,w,x,y,lo:chord(maxDeg),hi:chord(minDeg),side,kind,pole:opV()})
}
function enforceBends(g,rag){
 const {parts,across,up,forward}=rag
 const [l,r]=g.sides
 across.subVectors(parts[r.arm.slot].p,parts[l.arm.slot].p).normalize()
 up.subVectors(parts[g.chest.slot].p,parts[g.pelvis.slot].p).normalize()
 forward.crossVectors(up,across).normalize()
 for(const {u,v,w,x,y,lo,hi,side,kind,pole} of rag.hinges){
  const axis=ikAxis.subVectors(w.p,u.p)
  const length=axis.length()
  if(length<.00001)axis.copy(up);else axis.divideScalar(length)
  const d=clamp(length,lo,hi),offset=d-length
  u.p.addScaledVector(axis,-offset*.19)
  w.p.addScaledVector(axis,offset*.81)
  if(kind==='knee')pole.copy(forward).addScaledVector(across,.22*side)
  else if(kind==='elbow')pole.copy(across).multiplyScalar(.71*side).addScaledVector(up,-1).addScaledVector(forward,-.58)
  else pole.subVectors(v.p,u.p)
  pole.addScaledVector(axis,-pole.dot(axis))
  if(pole.lengthSq()<1e-8)pole.crossVectors(axis,across)
  pole.normalize()
  const t=(x*x-y*y+d*d)/(2*d),h=Math.sqrt(Math.max(0,x*x-t*t))
  ikMid.copy(u.p).addScaledVector(axis,t).addScaledVector(pole,h)
  v.p.lerp(ikMid,kind==='neck'?.92:.76)
 }
}
function impulseOf(w){
 if(!w)return opV(.18,.18,1.05)
 const v=opV(...w.dir).multiplyScalar(w.force)
 v.y+=w.blast?3.7:.28
 return v
}
function collapse(g,t,w){
 const impulse=impulseOf(w).applyQuaternion(g.root.quaternion.clone().invert())
 const contact=w?opV(...w.at).sub(g.root.position).applyQuaternion(g.root.quaternion.clone().invert()):g.chest.pos
 const parts=g.bones.map(b=>{
  const radius=b===g.head?.156:b===g.pelvis||b===g.chest?.179:b.name.endsWith('foot')?.087:.068
  const p=b.pos.clone(),v=impulse.clone().multiplyScalar((w?.blast?.92:.19+.32*p.y)+1.4*Math.exp(-4.3*p.distanceTo(contact)))
  v.x+=.12*p.y;v.z+=.17*p.y
  return {p,prev:p.clone().addScaledVector(v,-1/60),r:radius,q:b.rot.clone(),axis:null,to:null,rest:b.quaternion.clone()}
 })
 const links=[]
 function pair(a,b,stiffness=1,min=1){
  const u=parts[a.slot],v=parts[b.slot],d=u.p.distanceTo(v.p)
  links.push({u,v,d,stiffness,min})
  if(stiffness===1&&!u.to){u.to=v;u.axis=v.p.clone().sub(u.p).normalize()}
 }
 for(const b of g.bones)if(b.parent.isBone)pair(b.parent,b)
 pair(g.pelvis,g.chest,.86);pair(g.chest,g.head,.74);pair(g.pelvis,g.neck,.52)
 const [l,r]=g.sides
 pair(l.arm,r.arm,.88);pair(l.thigh,r.thigh,.82)
 pair(l.shin,r.shin,.51,.73);pair(l.foot,r.foot,.34,.65)
 pair(l.arm,r.thigh,.51);pair(r.arm,l.thigh,.51)
 for(const j of g.sides){
  pair(j.arm,g.chest,.78);pair(j.thigh,g.spine,.62)
 }
 const blocks=cover.filter(([x,z,w,d])=>Math.abs(x-g.root.position.x)<w*.5+14&&Math.abs(z-g.root.position.z)<d*.5+14)
 const rag={parts,links,start:t,left:0,c:Math.cos(g.root.rotation.y),s:Math.sin(g.root.rotation.y),blocks,
  hinges:[],up:opV(),across:opV(),forward:opV()}
 for(const j of g.sides){
  bendJoint(rag,j.arm,j.fore,j.hand,4,142,j.s,'elbow')
  bendJoint(rag,j.thigh,j.shin,j.foot,2,133,j.s,'knee')
 }
 bendJoint(rag,g.chest,g.neck,g.head,0,45,0,'neck')
 return rag
}
function collideCorpse(g,rag,m){
 const {p,prev,r}=m,{c,s,blocks}=rag,base=g.root.position
 const land=height=>{
  p.y=height+r-base.y
  prev.y=p.y;prev.x+=.39*(p.x-prev.x);prev.z+=.39*(p.z-prev.z)
 }
 if(p.y+base.y<r)land(0)
 for(const [x,z,w,d,h,under] of blocks){
  if(base.y+p.y-r>=h+.12||under&&p.y+base.y+r<under)continue
  const dx=base.x+c*p.x+s*p.z-x,dz=base.z+c*p.z-s*p.x-z
  const px=w*.5+r-Math.abs(dx),pz=d*.5+r-Math.abs(dz)
  if(px<=0||pz<=0)continue
  if(under&&prev.y+base.y<under&&p.y+base.y<under+.1){
   p.y=under-base.y-r;prev.y=p.y;continue
  }
  if(prev.y+base.y>=h+.115||base.y+p.y>h+.12){land(h+.12);continue}
  const moveX=px<pz?Math.sign(dx||1)*px:0,moveZ=px>=pz?Math.sign(dz||1)*pz:0
  const nx=moveX*c-moveZ*s,nz=moveX*s+moveZ*c
  p.x+=nx;p.z+=nz
  // Move history as well: resolving a wall penetration should not launch a bone.
  prev.x+=nx;prev.z+=nz
  const into=((p.x-prev.x)*nx+(p.z-prev.z)*nz)/(nx*nx+nz*nz||1)
  if(into<0){prev.x+=nx*into*1.08;prev.z+=nz*into*1.08}
 }
}
function ragdollStep(g,rag,dt,cheap){
 rag.left=Math.min(.09,rag.left+dt)
 const delta=ikDirection
 while(rag.left>=1/60){
  rag.left-=1/60
  for(const m of rag.parts){
   delta.subVectors(m.p,m.prev).multiplyScalar(.989).clampLength(0,.141)
   m.prev.copy(m.p);m.p.add(delta);m.p.y-=9.81/3600
  }
  for(let iter=0;iter<(cheap?3:6);iter++){
   for(const {u,v,d,stiffness,min} of rag.links){
    delta.subVectors(v.p,u.p)
    const length=delta.length()||.0001
    const weight=.5*stiffness*(length-clamp(length,d*min,d))/length
    u.p.addScaledVector(delta,weight);v.p.addScaledVector(delta,-weight)
   }
   enforceBends(g,rag)
   for(const m of rag.parts)collideCorpse(g,rag,m)
  }
 }
 for(const b of g.bones){
  const m=rag.parts[b.slot]
  if(m.to){
   const axis=delta.subVectors(m.to.p,m.p).normalize()
   aimBone(b,m.p,ikTurn.setFromUnitVectors(m.axis,axis).multiply(m.q))
  }else aimBone(b,m.p,ikTurn.copy(b.parent.rot).multiply(m.rest))
 }
}
function operatorLOD(g,d){
 const low=visuals.performance540||!visuals.textureQuality
 const close=xrActive?9:low?0:[0,10,16,24][visuals.textureQuality]
 const far=xrActive?23:low?12:[12,23,34,48][visuals.textureQuality]
 const scale=Math.min(3.8,67/camera.fov)
 const level=d>far*scale+(g.level===2?0:1.75)?2:low||d>close*scale+(g.level===0?1:0)?1:0
 if(level===2&&!g.lod)farPilot(g)
 if(level===0&&!g.body)g.body=operatorLayer(g,0)
 if(level===1&&!g.simple)g.simple=operatorLayer(g,1)
 if(g.body)g.body.visible=level===0
 if(g.simple)g.simple.visible=level===1
 if(g.lod)g.lod.visible=level===2
 if(level===2&&g.pelvis.parent)g.root.remove(g.pelvis)
 else if(level!==2&&!g.pelvis.parent)g.root.add(g.pelvis)
 g.gun.visible=g.pelvis.visible=level!==2
 for(const {leg} of g.legs)leg.visible=level!==2
 g.level=level
}
function animateDistant(g,p){
 const bend=g.duck,run=g.walk
 g.lodGun.visible=true;g.lod.rotation.x=g.lod.position.y=0
 g.lodBody.position.set(0,operatorSize.hip-bend*duckDepth,0)
 g.lodBody.rotation.set(-run*.08-bend*.07+.135*g.hit*(g.hitBack??1),0,.026*run*Math.cos(g.phase)-.15*g.hit*(g.hitSide||0))
 g.lodGun.scale.z=(barrels[p.gun]+.31)*armScale
 g.lodGun.position.z=-.143-g.lodGun.scale.z*.5
 for(let i=0;i<2;i++){
  const m=g.lodLegs[i],s=i?1:-1
  m.position.set(s*.112,g.lodBody.position.y,0)
  m.rotation.x=run*.35*Math.sin(g.phase)*s+g.air*.39*s
  m.scale.y=m.position.y/.944
 }
}
function animateRemote(g,p,t,dt){
 const activeLife=g.life===p.life&&state.round===g.round
 if(!p.hp){g.root.visible=false;return}
 const root=g.root
 root.visible=true;g.downAt=null
 const dist=distance(root.position,p),reset=!activeLife||dist>5
 if(reset){
  root.position.set(p.x,0,p.z)
  Object.assign(g,{round:state.round,life:p.life,rag:null,expired:false,floor:p.floor,duck:Number(p.crouch),land:0,air:0,walk:0,run:0,shot:p.shot,hit:0,hp:p.hp,armor:p.armor,oldGun:p.gun,swap:0,recoil:0})
 }
 const dx=p.x-root.position.x,dz=p.z-root.position.z
 const factor=1-Math.exp(-dt*15)
 root.position.x+=dx*factor;root.position.z+=dz*factor
 const speed=reset?0:dist*factor/Math.max(.001,dt)
 if(dist>.016){
  g.forward=(dx*Math.sin(p.a)-dz*Math.cos(p.a))/dist
  g.strafe=(dx*Math.cos(p.a)+dz*Math.sin(p.a))/dist
 }
 g.floor+= (p.floor-g.floor)*(1-Math.exp(-dt*25))
 const lift=p.air>=0?jumpHeight(p.air+Math.max(0,t-frameAt)):0
 root.position.y=g.floor+lift;root.rotation.y=-(trackedPose(p.vr)?.[6]??p.a)
 const range=distance(view,p)
 operatorLOD(g,range)
 if(g.marker){
  g.marker.visible=sameSide(p,me)
  const scale=clamp(range/15,1,2.2)
  g.marker.scale.set(.26*scale,.21*scale,.26*scale)
  g.marker.position.y=1.94+.14*scale-duckDepth*g.duck
 }
 blendOperator(g,p,dt,t,speed,lift)
 g.footprint.visible=!p.hook&&visuals.shadows>0;g.footprint.position.y=.019-lift
 g.guard.visible=!!p.shield;g.guard.position.y=.925-.5*duckDepth*g.duck;g.guard.scale.set(1.13,2.025-.485*g.duck,1.14)
 if(g.level===2){animateDistant(g,p);g.lastLvl=2;return}
 fitWeapon(g,p.gun,p.finish,p.fq)
 if(g.level===0||reset||g.lastLvl!==g.level||t-(g.poseAt||0)>32||p.load||g.recoil>.32){
  poseOperator(g,t,dt,p,lift);g.poseAt=t
 }
 g.lastLvl=g.level
 g.flare.visible=visuals.shotFx&&t<(flashes.get(p.id)||0)
}
