function tunnelShell(parent,x,z,w,d,top,under){
 const tunnel=group(parent,x,0,z)
 part(tunnel,0,(under+top)/2,0,w,top-under,d,metal)
 part(tunnel,0,top+.035,0,w+.12,.15,d+.12,dark)
 part(tunnel,0,.012,0,w,.02,d,0x303f54)
 for(let a of [-1,1]){
  part(tunnel,a*2.35,.032,0,.11,.015,d,amber)
  part(tunnel,a*2.86,1.08,0,.08,.105,d,cyan)
  part(tunnel,a*2.18,top+.12,0,.09,.015,d,amber)
  part(tunnel,0,top-.24,a*(d/2+.065),w,.16,.12,amber)
  part(tunnel,.39*a,top-.74,a*(d/2+.15),.19,.47,.12,ivory).rotation.z=a*.65
  for(let k=-5;k<=5;k++){
   part(tunnel,2.84*a,2,k*2,.24,4,.21,dark)
   part(tunnel,a*.79,under-.07,k*2,1.51,.18,.28,metal).rotation.z=.055*a
   part(tunnel,a*2.2,under-.25,k*2,.12,1.14,.28,metal).rotation.z=a*.93
   part(tunnel,a*.69,under-.19,k*2,.94,.06,.25,cyan)
   part(tunnel,2.71*a,2,k*2,.036,1.32,.122,k%3?amber:cyan)
  }
 }
}
function landmarks(parent){
 for(const [x,z,r] of craters){
  const ring=group(parent,x,0,z);ring.userData.detail=true
  for(let j=0;j<44;j++){
   const a=j*Math.PI/22,b=r*(.86+.17*random()),size=.3+random()*.85
   const stone=part(ring,Math.sin(a)*b,-.043,Math.cos(a)*b,size*1.6,.15+random()*.28,size,j%3?0x893f30:0xca7650,rockGeo)
   stone.rotation.y=a
  }
  // The shallow rim stays below boot height. The walkable floor remains unchanged.
  const relief=new T.RingGeometry(.69*r,1.08*r,64,7),points=relief.attributes.position
  for(let n=0;n<points.count;n++){
   const x=points.getX(n),y=points.getY(n),dist=Math.hypot(x,y)/r,angle=Math.atan2(y,x)
   const ridge=Math.max(0,1-Math.abs(dist-.91)*5.5)
   const wave=.88+.16*Math.sin(angle*7)+.09*Math.sin(angle*21+dist)
   points.setZ(n,-.017+ridge*wave*.195)
  }
  relief.computeVertexNormals()
  part(ring,0,0,0,1,1,1,0x904635,relief).rotation.x=-Math.PI*.5
  for(const k of [.43,.76,1]){
   const band=part(ring,0,.014,0,1,1,1,k===1?0x884331:0x67322a,new T.RingGeometry(r*k-.09,r*k,56))
   band.rotation.x=-Math.PI*.5
  }
 }
 for(const [x,z] of outposts){
  const base=group(parent,x,0,z),tint=z>0?cyan:amber
  for(const a of [-1,1]){
   part(base,0,3.8,5.17*a,5.6,7.44,.15,dark)
   for(let j=0;j<9;j++)part(base,0,.45+.732*j,5.27*a,5.24,.67,.06,0x334354)
   for(let b of [-1,1]){
    part(base,2.75*b,3.35,5.32*a,.12,6.6,.055,tint)
    part(base,3.23*b,4.52,5.23*a,.58,9,.27,metal)
    part(base,1.34*b,7.17,5.27*a,2.41,.2,.08,tint)
   }
   for(let j=-4;j<=4;j++)part(base,.48*j,.034,a*6.1,.22,.02,1.47,ivory).rotation.y=-.55
  }
  for(let j=-4;j<=4;j++)part(base,j*.84,9.74,0,.41,.026,7,0x384554)
 }
}
const tracers=Array.from({length:28},()=>{
 const beam=part(scene,0,0,0,1,1,1,amber)
 beam.material=new T.MeshBasicMaterial({transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending})
 beam.visible=false;beam.until=0
 return beam
})
const impacts=Array.from({length:18},()=>{
 const root=group(scene),shine=glow(root,0,0,0,.85,0xffffff)
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(14*3),3)
 geo.setAttribute('position',positions)
 const motes=new T.Points(geo,new T.PointsMaterial({transparent:true,size:.084,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;root.add(motes);root.visible=false
 return {root,shine,motes,positions,start:-Infinity,power:1}
})
let traceIndex=0,impactIndex=0,blastRound='',latestBlast=0
function impact(x,y,z,color,t,power,normal=null){
 if(visuals.smokeFx&&!xrActive)emitDust(x,y,z,t,power)
 const f=impacts[impactIndex++%impacts.length]
 f.normal=normal;f.root.position.set(x,y,z);f.root.visible=true;f.start=t;f.power=power
 f.shine.material.color.set(color);f.motes.material.color.set(color)
 f.motes.material.size=power*.078
}
function trace(p,now){
 if(!visuals.shotFx)return
 const g=guns[p.shotGun??p.gun],color=g.beam?g.tint:g.blast?'#ff6023':'#ffb04d'
 const start=p.ray||handOrigin(p,jumpHeight(p.air));if(!start)return
 const [x0,origin,z0]=start
 const end=p.range??g.range
 const size=g.beam?.045:g.blast?.055:.018
 if(p.id===clientId)muzzle.material.color.set(color)
 else actors.get(p.id)?.flare.material.color.set(color)
 const l=tracers[traceIndex++%tracers.length]
 l.material.color.set(color);l.until=now+(g.beam?122:76)
 const target=p.ray?opV(...p.ray.slice(3,6)):opV(x0+Math.sin(p.a)*end,origin+Math.tan(p.pitch)*end,z0-Math.cos(p.a)*end)
 l.visible=end>1.3;l.position.set(x0,origin,z0)
 const len=l.position.distanceTo(target)
 l.lookAt(target);l.translateZ(len/2+.47);l.scale.set(size,size,Math.max(.01,len-1.08))
}
const grenades=Array.from({length:16},()=>{
 const b=group(scene)
 part(b,0,0,0,.29,.29,.29,dark,roundGeo);part(b,0,0,0,.31,.11,.31,amber,tube)
 glow(b,0,0,0,.9,0xff6530);b.visible=false;return b
})
function objectiveRing(radius,color){
 const g=group(scene)
 const ring=part(g,0,.036,0,1,1,1,color,new T.RingGeometry(radius-.09,radius+.09,96))
 ring.rotation.x=-Math.PI/2
 const wall=new T.Mesh(new T.CylinderGeometry(radius,radius,1,96,1,true),new T.MeshBasicMaterial({transparent:true,color,opacity:.17,depthWrite:false,side:T.DoubleSide}))
 wall.position.y=.5;g.add(wall);g.visible=false;return g
}
const zoneRing=objectiveRing(4.2,'#ffb84d'),stormWall=objectiveRing(1,'#ff4054')
stormWall.children[1].scale.y=27;stormWall.children[1].position.y=13.5
stormWall.children[0].visible=false
const flags=flagBases.map(({x,z},side)=>{
 const color=squads[side].color,base=objectiveRing(2.3,color),banner=group(scene)
 base.position.set(x,0,z)
 part(banner,0,1.55,0,.071,3.1,.071,ivory,tube)
 part(banner,.57,2.6,0,1.16,.84,.042,color)
 part(banner,.31,2.6,-.012,.13,.84,.065,ivory)
 glow(banner,0,3.11,0,1.98,color)
 return {base,banner,x,z}
})
function updateBattleFx(t,active){
 updateDust(t,active&&blastRound===state?.round)
 const fx=active&&visuals.shotFx
 if(blastRound!==state?.round){
  blastRound=state?.round;latestBlast=0
  for(const l of tracers)l.visible=false
  for(const f of impacts)f.start=-Infinity
 }
 for(const l of tracers){
  if(!fx||t>=l.until)l.visible=false
  else if(l.visible)l.material.opacity=clamp((l.until-t)/65,0,1)
 }
 for(let i=0;i<grenades.length;i++){
  const g=grenades[i],p=active&&state.ordnance?.[i]
  g.visible=!!p
  if(p)g.position.set(p.x,p.y,p.z)
 }
 if(active)for(const b of state.blasts||[]){
  if(b.id<=latestBlast)continue
  latestBlast=b.id
  playCue('explosion',[b.x,b.y,b.z],1.12)
  if(fx)impact(b.x,b.y,b.z,'#ff8234',t,5)
 }
 for(const f of impacts){
  const age=(t-f.start)/(f.power>2?475:236)
  f.root.visible=fx&&age<1
  if(!f.root.visible)continue
  f.shine.scale.setScalar((.68+age*1.5)*f.power);f.shine.material.opacity=1-age
  f.motes.material.opacity=1-age*age
  for(let k=0;k<14;k++){
   const a=k*2.4,r=f.power*age*(.48+.034*k)
   const n=f.normal
   let x=Math.cos(a)*r,y=r*(.31+k%4*.52)-age*age*f.power,z=Math.sin(a)*r
   if(n){
    const reflect=Math.max(0,-2*(x*n.x+y*n.y+z*n.z))+.22*r
    x+=n.x*reflect;y+=n.y*reflect;z+=n.z*reflect
   }
   f.positions.setXYZ(k,x,y,z)
  }
  f.positions.needsUpdate=true
 }
 zoneRing.visible=active&&!!state.hold
 if(zoneRing.visible)zoneRing.children[1].material.color.set(squads[state.control]?.color||'#ffb84d')
 stormWall.visible=active&&!!state.radius
 if(stormWall.visible)stormWall.scale.set(state.radius,1,state.radius)
 flags.forEach(({base,banner,x,z},i)=>{
  base.visible=banner.visible=active&&!!state.carriers
  if(!base.visible)return
  const p=state.players.find(q=>q.id===state.carriers[i])
  banner.visible=p?.id!==clientId
  banner.position.set(p?.x??x,p?p.floor+.6:0,p?.z??z)
  banner.rotation.y=-view.a+.25*Math.sin(t*.004)
 })
}
configureGraphics()
