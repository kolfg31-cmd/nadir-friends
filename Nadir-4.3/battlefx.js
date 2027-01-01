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
// The same eight volumes block sight with or without cosmetic effects.
// Integrate only the part of the ray ahead of each eye (including stereo cameras).
const fogBody=new T.SphereGeometry(1,24,16)
const curtains=Array.from({length:8},()=>{
 const uniforms={seconds:{value:0},lite:{value:false}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`
 varying vec3 localPos,localEye;
 void main(){
  localPos=position;
  localEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  // Keep the first metre around the camera clear for the held weapon.
  if(length(localEye)<1.02){
   vec4 nearLayer=projectionMatrix*vec4(0.,0.,-1.08,1.);
   gl_Position.z=min(gl_Position.z,gl_Position.w*nearLayer.z/nearLayer.w);
  }
 }`,
 fragmentShader:`
 varying vec3 localPos,localEye;
 uniform float seconds;
 uniform bool lite;
 `+plumeProgram.fragmentShader.slice(plumeProgram.fragmentShader.indexOf('float hash'),plumeProgram.fragmentShader.indexOf('void main'))+`
 void main(){
  float outside=length(localEye);
  if(gl_FrontFacing!=(outside>1.015))discard;
  vec3 rd=normalize(localPos-localEye);
  float nearT=-dot(localEye,rd);
  float halfT=sqrt(max(0.,1.-dot(localEye,localEye)+nearT*nearT));
  float first=max(0.,nearT-halfT);
  float span=nearT+halfT-first;
  if(span<=0.)discard;
  vec3 wind=vec3(.27,-.44,.14)*seconds;
  float thick=0.,light=0.;
  float count=lite?3.:8.;
  for(int j=0;j<8;j++){
   if(float(j)>=count)break;
   vec3 p=localEye+rd*(first+span*(float(j)+.5)/count);
   float n=vapor(3.4*p+wind);
   if(!lite)n=.66*n+.34*vapor(p*8.6+wind.yzx+n*1.6);
   float w=(1.-smoothstep(.42,.99,length(p)+.21*(.47-n)))*(.52+n);
   thick+=w;
   light+=w*(.44+.43*p.y+.45*(n-.5)+.07*p.x);
  }
  float opacity=1.-exp(-span*thick*6.4/count);
  vec3 col=mix(vec3(.065,.086,.102),vec3(.42,.46,.48),clamp(light/max(.001,thick),0.,1.));
  float inside=1.-smoothstep(.72,1.05,outside);
  if(inside>0.){
   vec3 drift=localEye*4.+rd*1.72+wind*.53;
   float cloud=vapor(drift);
   cloud=.66*cloud+.34*vapor(drift*2.85+vec3(cloud*1.2,-seconds*.27,seconds*.1));
   col*=1.+inside*(1.16*(cloud-.5)+.28*rd.y);
  }
  gl_FragColor=vec4(col,opacity);
  #include <colorspace_fragment>
 }`})
 mat.forceSinglePass=true
 const mesh=new T.Mesh(fogBody,mat)
 mesh.visible=false;mesh.renderOrder=5;scene.add(mesh)
 return mesh
})
function smokeClouds(active){
 for(let i=0;i<curtains.length;i++){
  const mesh=curtains[i],s=active&&state.smokes?.[i]
  mesh.visible=!!s&&s.radius>.04
  if(!mesh.visible)continue
  if(mesh.last!==state.round+'-'+s.id){
   mesh.last=state.round+'-'+s.id
   if(s.age<700)playCue('smoke',[s.x,s.y,s.z],.34,true)
  }
  mesh.position.set(s.x,s.y,s.z);mesh.scale.set(s.radius,.76*s.radius,s.radius)
  mesh.material.uniforms.seconds.value=s.age*.001+s.id
  mesh.material.uniforms.lite.value=!!(visuals.performance540||xrActive||!visuals.smokeFx)
  mesh.material.depthTest=true
 }
}
const shotCore=new T.SphereGeometry(.5,10,8)
const tracers=Array.from({length:28},()=>{
 const beam=new T.Mesh(shotCore,new T.MeshBasicMaterial({transparent:true,opacity:.94,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(beam)
 beam.origin=opV();beam.axis=opV()
 beam.tip=glow(beam,0,0,.4,1,0xffffff)

 beam.visible=false;beam.until=0
 return beam
})
const impacts=Array.from({length:18},()=>{
 const root=group(scene),shine=glow(root,0,0,0,.85,0xffffff)
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(14*3),3)
 geo.setAttribute('position',positions)
 const motes=new T.Points(geo,new T.PointsMaterial({map:dust,transparent:true,size:.16,depthWrite:false,blending:T.AdditiveBlending}))
 motes.frustumCulled=false;root.add(motes);root.visible=false
 return {root,shine,motes,positions,start:-Infinity,power:1}
})
let traceIndex=0,impactIndex=0,blastRound='',latestBlast=0
function impact(x,y,z,color,t,power,normal=null){
 if(visuals.smokeFx&&!xrActive)emitDust(x,y,z,t,power)
 const f=impacts[impactIndex++%impacts.length]
 f.normal=normal;f.root.position.set(x,y,z);f.root.visible=true;f.start=t;f.power=power
 f.shine.material.color.set(color);f.motes.material.color.set(color)
 f.motes.material.size=power*.14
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
 l.lookAt(target);l.origin.copy(l.position);l.axis.copy(target).sub(l.origin).normalize()
 l.length42=Math.max(.01,len-.52);l.start=now;l.size42=size;l.laser=!!g.beam
 l.tip.material.color.set(color);l.tip.scale.set(6,6,1)
}
const grenades=Array.from({length:16},()=>{
 const b=group(scene)
 part(b,0,0,0,.29,.29,.29,dark,roundGeo);part(b,0,0,0,.31,.11,.31,amber,tube)
 b.flame=glow(b,0,0,0,.9,0xff6530);b.visible=false;return b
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
 effects43(active,t)
 smokeClouds(active)
 updateDust(t,active&&blastRound===state?.round)
 const fx=active&&visuals.shotFx
 if(blastRound!==state?.round){
  blastRound=state?.round;latestBlast=0
  for(const l of tracers)l.visible=false
  for(const f of impacts)f.start=-Infinity
 }
 for(const l of tracers){
  if(!fx||t>=l.until)l.visible=false
  else if(l.visible){
   const u=clamp((t-l.start)/(l.until-l.start),0,1)
   const head=l.laser?l.length42:Math.min(1,.24+u*1.27)*l.length42
   const trail=l.laser?head:Math.min(head,7.8,l.length42*(.46-.31*u))
   l.position.copy(l.origin).addScaledVector(l.axis,.5+head-trail*.5)
   l.scale.set(l.size42*1.45,l.size42*1.45,trail)
   l.material.opacity=l.tip.material.opacity=Math.min(1,(1-u)*2)
  }
 }
 for(let i=0;i<grenades.length;i++){
  const g=grenades[i],p=active&&state.ordnance?.[i]
  g.visible=!!p
  if(p){g.position.set(p.x,p.y,p.z);g.flame.material.color.setHex(p.kind===7?0xfffee6:p.kind===6?0xff4412:p.smoke?0x76daff:0xff9530)}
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

// A bounded set of effects mirrors the current host frame, including late arrivals.
function status43(t){
 const el=$('state43'),veil=$('flash43'),fx=me?.effects43
 if(!fx||state?.phase!=='battle'||!me.hp||t<dropUntil){el.hidden=veil.hidden=true;return}
 const [thrust,remaining,power,heat,slow,zone]=fx
 const dt=Math.max(0,t-frameAt)
 const alpha=clamp((remaining-dt)/Math.max(300,2900*power),0,1)
 veil.hidden=alpha<=0
 if(alpha>0)veil.style.opacity=String(Math.min(.89,power*Math.sqrt(alpha)))
 const lines=[]
 if(thrust)lines.push(thrust>1?'↑ Ранец':'↓ Посадка')
 if(zone===1)lines.push('Лава · −1 HP/с')
 else if(heat>dt)lines.push('Горение · '+Math.ceil((heat-dt)/1000)+' с')
 if(zone===2)lines.push('Кислота · −1 HP/с')
 else if(slow>dt)lines.push('Замедление · '+Math.ceil((slow-dt)/1000)+' с')
 if(alpha>.05)lines.push('Ослепление')
 el.hidden=!lines.length
 const text=lines.join('   /   ')
 if(text!==el.textContent)el.textContent=text
}
const thruster43=group(scene)
for(const s of [-1,1]){
 part(thruster43,.128*s,0,0,.151,.44,.151,metal,tube)
 for(const y of [-.173,.121])part(thruster43,.128*s,y,0,.165,.045,.165,dark,tube)
 part(thruster43,.128*s,-.22,0,.15,.046,.15,cyan,tube)
 part(thruster43,.128*s,.21,0,.13,.084,.13,orange,roundGeo)
}
mergeParts(thruster43);thruster43.visible=false
function wearJet43(g,p,t){
 const burning=!!p.effects43?.[0]
 if(!burning){if(g.jetUnit)g.jetUnit.visible=false;return}
 if(!g.jetUnit){
  const u=g.jetUnit=thruster43.clone()
  g.root.add(u);u.position.set(0,1.235,.262)
  u.exhaust=group(u)
  for(const s of [-1,1]){
   const jet=part(u.exhaust,.128*s,-.49,0,.124,.51,.124,'#79efff',cone)
   jet.rotation.x=Math.PI;glow(u.exhaust,.128*s,-.36,0,.62,0x24cdff)
  }
 }
 const u=g.jetUnit;u.visible=true
 u.exhaust.scale.y=(p.effects43[0]>1?1:.71)+.08*Math.sin(t*.042)
}
const projectile43=Array.from({length:26},()=>{
 const r=group(scene)
 part(r,0,0,0,.137,.58,.137,metal,tube).rotation.x=Math.PI/2
 part(r,0,0,.31,.15,.18,.15,amber,cone).rotation.x=Math.PI/2
 part(r,0,0,-.52,.109,.56,.109,'#ffe5a0',cone).rotation.x=-Math.PI/2
 glow(r,0,0,-.35,1.38,0xff9638)
 r.visible=false;return r
})
const terrainDisc43=new T.CircleGeometry(1,56)
const pools43=Array.from({length:10},()=>{
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:{value:0},acid:{value:false}},
 vertexShader:`varying vec2 uv0; void main(){uv0=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform float time;
 uniform bool acid;
 varying vec2 uv0;
 float hash43(vec2 p){return fract(sin(dot(mod(p,100.),vec2(34.15,128.43)))*345.71);}
 float field43(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash43(i),hash43(i+vec2(1.,0.)),u.x),mix(hash43(i+vec2(0.,1.)),hash43(i+1.),u.x),u.y);
 }
 void main(){
  vec2 p=uv0;float r=length(p);
  float large=field43(p*4.+vec2(.11,-.18)*time);
  float n=field43(p*14.+large*2.+time*.13);
  float f=abs(n-.5);
  vec3 dark=acid?vec3(.014,.18,.09):vec3(.21,.02,.004);
  vec3 glow=acid?vec3(.49,1.52,.117):vec3(2.2,.39,.029);
  float hot=acid?.18+.66*large+.15*sin(n*14.+time*3.):.79*(1.-smoothstep(.035,.22,f))+.18*large;
  vec3 color=mix(dark,glow,hot)+glow*.52*smoothstep(.94,.985,r);
  gl_FragColor=vec4(color,.93*(1.-smoothstep(.965,1.,r)));
  #include <colorspace_fragment>
 }`})
 const disk=new T.Mesh(terrainDisc43,mat)
 disk.rotation.x=-Math.PI/2;disk.visible=false;scene.add(disk)
 const motes=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:dust,size:.67,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 motes.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(26*3),3))
 motes.frustumCulled=false;scene.add(motes);motes.visible=false
 return {disk,motes}
})
const weather43=Array.from({length:8},()=>{
 const geometry=new T.BufferGeometry(),points=new T.BufferAttribute(new Float32Array(3*(40+12)*2),3)
 geometry.setAttribute('position',points)
 const bolt=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xd9fbff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 const halo=new T.Points(geometry,new T.PointsMaterial({map:dust,color:0x84b9ff,size:1.04,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 halo.frustumCulled=false;bolt.add(halo)
 bolt.frustumCulled=false;scene.add(bolt);bolt.visible=false
 const spark=glow(scene,0,0,0,6,0xc0eaff);spark.visible=false
 return {bolt,halo,points,spark,start:-1e5}
})
let pulseSeq43=0,pulseRound43='',pulseIndex43=0
function effects43(active,t){
 if(state?.round!==pulseRound43){
  pulseRound43=state?.round;pulseSeq43=0
  for(const f of weather43)f.start=-1e5
 }
 for(let i=0;i<projectile43.length;i++){
  const item=projectile43[i],r=active&&state.rockets?.[i]
  item.visible=!!r
  if(!r)continue
  item.position.set(r[0],r[1],r[2]);item.lookAt(r[0]+r[3],r[1]+r[4],r[2]+r[5])
 }
 for(let i=0;i<pools43.length;i++){
  const {disk,motes}=pools43[i],s=active&&state.pools?.[i]
  disk.visible=!!s;motes.visible=!!s&&!visuals.performance540
  if(!s)continue
  const acid=s.kind==='acid',sec=t*.001+s.id
  disk.position.set(s.x,s.y+.105,s.z);disk.scale.setScalar(s.r)
  disk.material.uniforms.time.value=sec;disk.material.uniforms.acid.value=acid
  if(!motes.visible)continue
  motes.position.copy(disk.position)
  motes.material.color.setHex(acid?0xb5ff48:0xff6d21)
  motes.material.size=acid?.48:s.kind==='fire'?1.45:.73
  const buf=motes.geometry.attributes.position
  for(let n=0;n<26;n++){
   const h=(sec*.88+n*.618)%1,angle=2.4*n+.08*sec
   const r=.93*s.r*Math.sqrt((n+.5)/26)
   buf.setXYZ(n,r*Math.cos(angle),.05+h*(acid?.45:s.kind==='fire'?1.42:.82),r*Math.sin(angle))
  }
  buf.needsUpdate=true
 }
 if(active)for(const event of state.pulses||[]){
  if(event.id<=pulseSeq43)continue
  pulseSeq43=event.id
  const f=weather43[pulseIndex43++%weather43.length],{x,y,z}=event
  f.start=t;f.strike=event.kind==='bolt'
  f.spark.position.set(x,y,z);f.spark.material.color.setHex(f.strike?0xa9d9ff:0xfffbc3)
  playCue(f.strike?'thunder43':'flash43',[x,y,z],f.strike?.65:.42)
  let ax=x,ay=y,az=z
  for(let j=0;j<52;j++){
   const k=j<40?j:j-40,level=Math.min(1,(k+1)/3),seed=(event.id*43+j*7.89)
   if(j===40){ax=f.points.getX(15);ay=f.points.getY(15);az=f.points.getZ(15)}
   f.points.setXYZ(j*2,ax,ay,az)
   ax+=j<40?.49*Math.sin(seed*17.82)*level:.43+.24*Math.cos(seed)
   az+=.51*Math.sin(seed*1.27)*level;ay+=j<40?.59:-.32
   f.points.setXYZ(j*2+1,ax,ay,az)
  }
  f.points.needsUpdate=true
 }
 for(const f of weather43){
  const age=(t-f.start)/(f.strike?620:450)
  f.spark.visible=!!active&&age<1
  f.bolt.visible=f.spark.visible&&f.strike
  if(!f.spark.visible)continue
  f.bolt.material.opacity=1-age;f.halo.material.opacity=.57*(1-age)
  f.spark.scale.setScalar(4+age*7);f.spark.material.opacity=(1-age)**2
 }
}
