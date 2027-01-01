// The camera looks along -Z. Model dimensions and the eye position share the same sight axis.
function reflex(fov,width,height,mark){
 return {kind:'reflex',fov,width,height,mark,axis:.13+height/2,distance:.275,rear:-.09}
}
function scope(fov){return {kind:'scope',fov,axis:.19}}
function irons(fov){return {kind:'iron',fov,axis:.136,distance:.54,rear:.067}}
const sights=[
 reflex(43,.132,.132,'ring'),scope(27),reflex(47,.157,.122,'chevron'),scope(14),
 reflex(51,.18,.132,'spread'),reflex(42,.147,.117,'ring'),irons(49),irons(46),
 reflex(45,.164,.125,'chevron'),scope(32),null,null,irons(49),
 reflex(39,.148,.135,'chevron'),reflex(52,.18,.124,'spread'),scope(12),reflex(48,.17,.14,'spread'),reflex(46,.14,.12,'ring'),reflex(48,.17,.14,'chevron')
]
function sightSensitivity(){
 const sight=zoom&&sights[me?.gun]
 return sight?Math.tan(sight.fov*Math.PI/360)/Math.tan(67*Math.PI/360):1
}
// Cut out the middle of the housing so the player looks through the actual model.
function sightRim(g,w,h,cut,edge,y,z,depth,color){
 const outline=(path,x,y,c)=>{
  path.moveTo(-x+c,-y);path.lineTo(x-c,-y);path.lineTo(x,-y+c);path.lineTo(x,y-c)
  path.lineTo(x-c,y);path.lineTo(-x+c,y);path.lineTo(-x,y-c);path.lineTo(-x,-y+c);path.closePath()
  return path
 }
 const shape=outline(new T.Shape(),w+edge,h+edge,cut+edge*.65)
 shape.holes.push(outline(new T.Path(),w,h,cut))
 const geo=new T.ExtrudeGeometry(shape,{depth,bevelThickness:.001,bevelSize:.001,bevelSegments:1,curveSegments:1})
 part(g,0,y,z,1,1,1,color,geo)
}
function mountSight(g,index,length,immersive=false){
 const s=sights[index],color=guns[index].tint
 if(s.kind==='scope'){
  part(g,0,.123,-.18,.096,.06,.22,metal)
  if(immersive){
   for(const z of [-.411,-.18,.012])sightRim(g,.064,.064,.038,.019,s.axis,z,.022,dark)
   for(const side of [-1,1])part(g,.074*side,s.axis,-.194,.012,.042,.418,metal)
   return
  }
  part(g,0,s.axis,-.21,.153,.45,.153,dark,tube).rotation.x=Math.PI/2
  for(const z of [-.4,-.17,-.083,-.012])part(g,0,s.axis,z,.175,.038,.175,metal,tube).rotation.x=Math.PI/2
  part(g,0,s.axis,.015,.135,.014,.135,0x163951,tube).rotation.x=Math.PI/2
  part(g,0,s.axis,.023,.109,.003,.109,0x244559,tube).rotation.x=Math.PI/2
  part(g,0,.272,-.19,.077,.064,.08,metal,tube)
  part(g,0,.288,-.19,.079,.006,.082,color,tube)
  return
 }
 if(s.kind==='iron'){
  const front=-length*.81
  part(g,0,.095,s.rear-.018,.105,.017,.041,metal)
  for(const a of [-1,1]){
   part(g,.032*a,s.axis-.017,s.rear,.034,.034,.033,dark)
   part(g,.028*a,s.axis-.01,s.rear+.017,.009,.009,.003,cyan,tube).rotation.x=Math.PI/2
  }
  part(g,0,s.axis-.023,front,.024,.046,.032,dark)
  part(g,0,s.axis-.008,front+.017,.012,.014,.002,color)
  part(g,0,.013,.087,.112,.105,.021,dark)
  for(let k=0;k<4;k++)part(g,0,.049-k*.019,.099,.085,.005,.008,metal)
  return
 }
 const w=s.width/2,h=s.height/2,y=s.axis,z=s.rear
 sightRim(g,w,h,.006,.018,y,z-.053,.053,dark)
 sightRim(g,w+.005,h+.005,.01,.004,y,z+.001,.0018,metal)
 part(g,0,.112,z-.023,s.width+.057,.031,.087,dark)
 part(g,0,.096,z-.017,s.width+.038,.013,.098,metal)
 part(g,0,.111,z+.021,.072,.022,.006,metal)
 part(g,0,.111,z+.025,.064,.014,.004,dark)
 for(let k=-2;k<=2;k++)part(g,k*.011,.111,z+.027,.007,.004,.002,k<2?cyan:metal)
 for(const a of [-1,1]){
  const x=a*(w+.014)
  part(g,x,y,z+.002,.005,.042,.003,metal)
  part(g,x,y,z+.004,.002,.023,.002,color)
  part(g,a*(w+.02),.113,z+.012,.021,.024,.033,metal)
  for(const b of [-1,1]){
   const px=a*(w+.006),py=y+b*(h+.006)
   part(g,px,py,z+.004,.012,.004,.012,metal,tube).rotation.x=Math.PI/2
   part(g,px,py,z+.006,.008,.003,.008,dark,tube).rotation.x=Math.PI/2
   part(g,px,py,z+.008,.005,.0015,.001,metal).rotation.z=a*b*.65
  }
 }
}
function sightGlass(parent){
 const tint=paint(128,(ctx,size)=>{
  const grad=ctx.createRadialGradient(64,64,10,64,64,83)
  grad.addColorStop(0,'#2ea0ce0c');grad.addColorStop(.74,'#18607f32');grad.addColorStop(1,'#0e293fb0')
  ctx.fillStyle=grad;ctx.fillRect(0,0,size,size)
  ctx.fillStyle='#cafaff18';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(66,0);ctx.lineTo(0,51);ctx.fill()
 })
 const glass=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:tint,transparent:true,depthWrite:false,side:T.DoubleSide}))
 parent.add(glass)
 return glass
}
let raised=0,lastHeld=-1
function updateOptics(playing,dt){
 const id=playing?me.gun:-1,sight=sights[id]
 if(id!==lastHeld){lastHeld=id;raised=0}
 const aiming=!!(sight&&zoom),scoped=aiming&&sight.kind==='scope'
 if(!sight||sight.kind==='scope')raised=0
 else raised=clamp(raised+(aiming?1:-1)*dt*8,0,1)
 const visible=aiming&&(scoped||raised===1)
 const hit=$('cross').classList.contains('hit')
 $('scope').hidden=!scoped
 $('scope').classList.toggle('hit',scoped&&hit)
 $('cross').hidden=visible
 const reticle=$('reticle'),mark=visible?sight.mark||'':''
 reticle.hidden=!(visible&&!scoped&&(mark||hit))
 if(reticle.dataset.mark!==mark)reticle.dataset.mark=mark
 reticle.classList.toggle('hit',hit)
 return {sight,aiming,scoped,blend:raised*raised*(3-2*raised)}
}
function alignWeapon(sight,blend,kick){
 glass.visible=sight?.kind==='reflex'
 if(glass.visible){
  glass.position.set(0,sight.axis,sight.rear-.038)
  glass.scale.set(sight.width,sight.height,1)
 }
 if(blend){
  const inv=1-blend
  rig.position.x*=inv
  rig.position.y=rig.position.y*inv-sight.axis*blend
  rig.position.z=rig.position.z*inv+(-sight.distance+kick*.012)*blend
  rig.rotation.set(rig.rotation.x*inv,rig.rotation.y*inv,rig.rotation.z*inv)
 }
 // Keep the first-person model inside the collision radius, even at a wall.
 const scale=Math.min(.24,(operatorSize.radius-.01)/(barrels[me?.gun??0]+.87))
 rig.scale.setScalar(scale)
 rig.position.multiplyScalar(scale)
}
