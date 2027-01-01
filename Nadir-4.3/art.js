const canvas=$('surface'),renderer=new T.WebGLRenderer({canvas,antialias:!touch,powerPreference:'high-performance'})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(67,1,.04,420)
scene.add(camera)
scene.fog=new T.FogExp2(0xb57976,.0108)
const hemi=new T.HemisphereLight(0xffded1,0xc0869b,1.65)
const keyLight=new T.DirectionalLight(0xffd0a6,2.7),rim=new T.DirectionalLight(0x71dfff,2.2)
keyLight.position.set(-93,138,-120);rim.position.set(20,8,7)
scene.add(hemi,keyLight,rim)
const cube=new T.BoxGeometry(),roundGeo=new T.SphereGeometry(.5,16,11),rockGeo=new T.DodecahedronGeometry(.63,0),tube=new T.CylinderGeometry(.5,.5,1,16),cone=new T.ConeGeometry(.5,1,7)
const matCache=new Map()
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
}
function part(parent,x,y,z,w,h,d,color,shape=cube){
 if(!matCache.has(color))matCache.set(color,typeof color==='string'?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.65,metalness:.18}))
 const o=new T.Mesh(shape,matCache.get(color));parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
const dark=0x142032,metal=0x435467,ivory=0xe6e1d8,orange=0xe54918,cyan='#71fbff',amber='#ff8a45'
const colors=[0xf05825,0x33afbb,0xb05adf,0xe2be43,0x5790ee,0x68bb62,0xff5588,0xbdcabf]
function paint(size,draw){
 const surface=document.createElement('canvas');surface.width=surface.height=size;draw(surface.getContext('2d'),size)
 const tex=new T.CanvasTexture(surface);tex.colorSpace=T.SRGBColorSpace;return tex
}
let seed=7027
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const skyTone={value:new T.Vector3(1,1,1)}
const sky=new T.Mesh(new T.SphereGeometry(290,28,18),new T.ShaderMaterial({
 uniforms:{sectorTone:skyTone},
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;uniform vec3 sectorTone;
 void main(){
 vec3 n=normalize(v);
 vec3 tint=mix(vec3(.94,.39,.20),vec3(.08,.14,.27),smoothstep(-.05,.44,n.y));
 tint=mix(tint,vec3(.012,.036,.105),smoothstep(.32,.85,n.y));
 float d=distance(n,normalize(vec3(-.44,.28,-1.)));
 tint+=vec3(.98,.58,.21)*(.013/(d*d+.009)+1.-smoothstep(.105,.108,d));
 gl_FragColor=vec4(pow(max(tint*sectorTone,vec3(0.)),vec3(2.2)),1.);
 #include <colorspace_fragment>
 }`
}))
scene.add(sky)
const planetTex=paint(1024,(ctx,s)=>{
 const grad=ctx.createLinearGradient(0,0,0,s)
 grad.addColorStop(0,'#86bfd5');grad.addColorStop(.45,'#3b6386');grad.addColorStop(1,'#e88d65')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
 for(let j=0;j<620;j++){
  const y=random()*s;ctx.fillStyle=random()>.5?'#ffcdaf22':'#19346533'
  ctx.fillRect(0,y,s,random()*7)
 }
})
const planet=new T.Mesh(new T.SphereGeometry(37,44,28),new T.MeshBasicMaterial({map:planetTex,fog:false}))
planet.position.set(59,49,-137);planet.rotation.z=.38;scene.add(planet)
const rings=new T.Mesh(new T.RingGeometry(45,63,100),new T.MeshBasicMaterial({color:0xffc7b1,transparent:true,opacity:.35,side:T.DoubleSide,fog:false}))
planet.add(rings);rings.rotation.x=1.41
const stars=new T.BufferGeometry(),dots=[]
for(let j=0;j<2500;j++){const a=random()*6.28,h=random();dots.push(210*Math.cos(a)*Math.sqrt(1-h*h),210*h,210*Math.sin(a)*Math.sqrt(1-h*h))}
stars.setAttribute('position',new T.Float32BufferAttribute(dots,3))
scene.add(new T.Points(stars,new T.PointsMaterial({color:0xffeddd,size:.4,fog:false})))
const dust=paint(256,(ctx,s)=>{
 const grad=ctx.createRadialGradient(128,128,0,128,128,127)
 grad.addColorStop(0,'#fff');grad.addColorStop(.16,'#ffffffaa');grad.addColorStop(.49,'#ffffff32');grad.addColorStop(1,'#ffffff00')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
})
function glow(g,x,y,z,size,color){
 const o=new T.Sprite(new T.SpriteMaterial({map:dust,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 g.add(o);o.position.set(x,y,z);o.scale.setScalar(size);return o
}
const shade=paint(128,(ctx,s)=>{
 const grad=ctx.createRadialGradient(64,64,6,64,64,64)
 grad.addColorStop(0,'#090e18de');grad.addColorStop(1,'#090e1800')
 ctx.fillStyle=grad;ctx.fillRect(0,0,s,s)
})
const flat=new T.PlaneGeometry(),shadowMat=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
function shadow(g,x,z,w,d){
 const o=new T.Mesh(flat,shadowMat);g.add(o);o.position.set(x,.023,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o
}
const brushed=paint(256,etch)
const terrain=paint(1024,(ctx,s)=>{
 ctx.fillStyle='#976855';ctx.fillRect(0,0,s,s)
 for(let j=0;j<29000;j++){
  ctx.fillStyle=random()>.45?'#331b2030':'#ffb59b28'
  ctx.fillRect(random()*s,random()*s,random()*6,random()*3)
 }
 for(let j=0;j<1350;j++){
  const r=random()**3*16+1,x=random()*s,y=random()*s
  ctx.fillStyle='#4925283d';ctx.beginPath();ctx.ellipse(x,y,r,.55*r,0,0,6.29);ctx.fill()
  ctx.fillStyle='#e99c673d';ctx.fillRect(x-r*.7,y-r*.46,r*1.35,1.3)
 }
 for(let j=0;j<100;j++){
  ctx.fillStyle='#25182932';ctx.fillRect(random()*s,random()*s,random()*90,random()*2)
 }
})
terrain.wrapS=terrain.wrapT=T.RepeatWrapping;terrain.repeat.set(19,19);terrain.anisotropy=4
const ground=new T.Mesh(new T.PlaneGeometry(230,230),new T.MeshStandardMaterial({map:terrain,roughness:1}))
ground.rotation.x=-Math.PI/2;scene.add(ground)
const architecture=group(scene),contact=group(scene)
const scenerySeed=seed
function buildDistrict(){
 const theme=sectors[activeSector]
 const previousSeed=seed
 seed=scenerySeed
 skyTone.value.fromArray(theme.sky)
 scene.fog.color.setHex(theme.mist);keyLight.color.setHex(theme.key)
 caldera(architecture,theme)
for(let i=0;i<136;i++){
 const a=random()*6.283,r=117+random()*43,h=12+random()**2*36
 const rock=part(architecture,r*Math.sin(a),0,r*Math.cos(a),8+random()*11,h,10,[0x704446,0x82423b,0x744e51][i%3],rockGeo)
 rock.rotation.y=a;rock.rotation.z=random()*.48
}
for(let j=0;j<9;j++){
 const a=j*.698,r=110,h=15+(j%3)*5,tower=group(architecture,r*Math.sin(a),0,r*Math.cos(a))
 part(tower,0,h/2,0,3.8,h,3.8,dark,tube)
 for(let i=0;i<3;i++)part(tower,0,h-i*.68,0,4,.21,4,j%2?amber:cyan,tube)
 part(tower,0,h+1.6,0,.2,3,.2,metal)
 part(tower,0,h+3,0,.27,.25,.27,amber)
}
for(let j=0;j<4;j++){
 const wall=group(architecture);wall.rotation.y=j*Math.PI/2
 part(wall,0,.86,72.6,146,1.72,1.2,dark)
 part(wall,0,1.74,72.6,146,.08,1.2,j%2?cyan:amber)
 for(let k=-72;k<=72;k+=6){
  part(wall,k,1.55,72.5,.65,3.1,1,metal)
  part(wall,k,2.9,72.5,.72,.24,1.08,amber)
  if(k<72)part(wall,k+3,.89,71.98,4.9,.76,.12,metal)
 }
 part(wall,0,.017,70,140,.03,.13,ivory)
}
for(const [x,z,w,d,h,under] of cover){
 if(under){tunnelShell(architecture,x,z,w,d,h,under);continue}
 const block=group(architecture,x,0,z),accent=theme.panels[z<0?0:1]
 shadow(contact,x+.41,z+.36,w*2.15,d*2.15)
 part(block,0,h/2,0,w,h,d,metal,armorPanel)
 part(block,0,h*.54,0,w+.035,h*.61,d+.035,accent)
 for(const a of [-1,1]){
  for(const b of [-1,1])part(block,a*(w*.5-.16),h/2,b*(d*.5-.16),.42,h+.08,.43,dark)
  part(block,0,h*.13*a+h*.45,0,w+.05,.06,d+.05,dark)
 }
 part(block,0,h*.83,0,w+.12,.075,d+.12,z<0?amber:cyan)
 for(let face=0;face<4;face++){
  const side=group(block);side.rotation.y=face*Math.PI/2
  const width=face%2?d:w,depth=(face%2?w:d)/2
  const panel=group(side,0,0,depth+.045);panel.userData.detail=true
  reinforcePanel(panel,width,h,accent)
  part(panel,0,h*.48,0,width-.69,h*.49,.079,dark)
  const n=Math.max(1,Math.floor(width/1.26)),step=(width-.8)/n
  for(let j=0;j<n;j++){
   const offset=step*(j-(n-1)/2)
   part(panel,offset,h*.48,.04,step-.07,h*.445,.052,j===0?metal:accent)
   part(panel,offset,h*.641,.08,step*.68,.052,.025,dark)
   if(j===0)for(let k=0;k<4;k++)part(panel,offset,h*.49-.108*k,.084,step*.56,.058,.033,dark)
  }
  for(let k=0;k<3;k++)part(panel,width*.5-.5-k*.23,h*.132,.047,.115,.26,.034,ivory).rotation.z=-.42
  part(panel,0,h*.76,.05,width*.39,.062,.047,ivory)
  if(h>5)for(let a of [-1,1])part(panel,(width/2-.28)*a,h*.54,.08,.08,h*.68,.074,z<0?amber:cyan)
 }
 part(block,0,h+.04,0,w+.13,.15,d+.13,metal)
 for(const a of [-1,1]){
  part(block,0,h+.12,a*(d/2-.23),w-.38,.012,.06,z<0?amber:cyan)
  part(block,a*(w/2-.22),h+.12,0,.06,.012,d-.38,z<0?amber:cyan)
 }
 if(h>6)for(let k=-1;k<=1;k++)part(block,k*1.1,h+.124,0,.32,.017,2,ivory).rotation.y=-.44
}
landmarks(architecture)
 mergeParts(architecture,true);batch(contact)
 for(const m of architecture.children){m.castShadow=!m.material.isMeshBasicMaterial&&!m.userData.detail;m.receiveShadow=true}
 renderer.shadowMap.needsUpdate=true
 seed=previousSeed
}
function renderSector(key){
 if(key===activeSector)return
 loadSector(key)
 for(const root of [architecture,contact]){
  for(const m of root.children)m.geometry.dispose()
  root.clear()
 }
 detailTiles.length=0
 buildDistrict()
}
for(const r of [3.4,3.6,4.2]){
 const ring=new T.Mesh(new T.RingGeometry(r,r+.06,72),new T.MeshBasicMaterial({color:r===3.6?0xffbe6e:0xf7dfc7}))
 ring.rotation.x=-Math.PI/2;ring.position.y=.019;scene.add(ring)
}
// Batch static geometry by material for mobile GPUs.
function batch(root){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),buffers=new Map()
 root.traverse(o=>{
  if(!o.isMesh)return
  const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  geo.applyMatrix4(transform)
  if(!buffers.has(o.material))buffers.set(o.material,{position:[],normal:[],uv:[]})
  const data=buffers.get(o.material)
  for(const key of ['position','normal','uv'])data[key].push(...geo.attributes[key].array)
  geo.dispose()
 })
 root.clear()
 for(const [mat,data] of buffers){
  const g=new T.BufferGeometry()
  for(const key of ['position','normal'])g.setAttribute(key,new T.Float32BufferAttribute(data[key],3))
  g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2))
  root.add(new T.Mesh(g,mat))
 }
}
buildDistrict()

const gunFinishes=[
 {name:'Заводской',dark,metal,ivory,orange,trim:'#9ad2ea'},
 {name:'Глетчер',dark:0x142747,metal:0xaed8ee,ivory:0xf7fcff,orange:0x387dde,trim:'#76f5ff'},
 {name:'Разлом',dark:0x310f1a,metal:0xb6252f,ivory:0xffae42,orange:0xe75618,trim:'#ffe69b'},
 {name:'Северное сияние',dark:0x0b2637,metal:0x089079,ivory:0x8fffc1,orange:0x1fccaf,trim:'#bcff5a'},
 {name:'Сверхновая',dark:0x170933,metal:0x753bd4,ivory:0xe1b6ff,orange:0xd647b2,trim:'#ff8ecf'},
 {name:'Затмение',dark:0x10151b,metal:0x886332,ivory:0xffdf8f,orange:0xf6af30,trim:'#ffe8a7'}
]
const agentSuits=[
 {dark:0x142032,metal:0x435467,ivory:0xe6e1d8,accent:0xf05825,trim:'#71fbff'},
 {dark:0x1d1521,metal:0x613047,ivory:0xa93238,accent:0xf7773f,trim:'#ffb160'},
 {dark:0x102e38,metal:0x327383,ivory:0xc2ffe8,accent:0x1dd6ad,trim:'#c6ff6c'},
 {dark:0x101123,metal:0x393e65,ivory:0x624389,accent:0xa186ff,trim:'#edbdff'}
]
function weapon(g,index,finish=0,detachable=false){
 const {dark,metal,ivory,orange,trim}=gunFinishes[finish]
 const length=barrels[index],tint=finish?trim:guns[index].tint
 machineParts(g,index,length,tint,metal,dark,ivory)
 g.userData.finish=finish
 if(finish&&!guns[index].melee){
  const pistol=length<.6
  for(const a of [-1,1]){
   for(let j=0;j<4;j++){
    const band=part(g,a*(pistol?.065:.083),pistol?.005:-.006,-.028-j*(pistol?.035:.055),.006,pistol?.10:.135,pistol?.016:.024,j===0?trim:ivory)
    band.rotation.x=(finish%2?1:-1)*.43
   }
   if(!pistol)for(let k=0;k<3;k++)part(g,a*.067,.014,-length*(.55+k*.084),.009,.12,.021,k===1?trim:dark).rotation.x=.32
  }
 }
 if(guns[index].rocket){
  const skin43=finish?orange:0x506b55
  const barrel=(z,r,depth,color)=>{part(g,0,0,z,r,depth,r,color,tube).rotation.x=Math.PI/2}
  barrel(-.43,.217,1.31,skin43)
  barrel(.21,.26,.13,dark);barrel(.28,.29,.035,metal)
  barrel(-1.11,.26,.29,dark);barrel(-1.26,.284,.054,metal)
  barrel(-1.291,.215,.012,0x080c10);barrel(-1.306,.117,.037,0x343f41)
  for(const z of [.115,-.12,-.36,-.75,-.98])barrel(z,.235,.047,metal)
  for(let n=0;n<6;n++)barrel(-.48-n*.039,.229,.018,dark)
  for(const side of [-1,1]){
   part(g,side*.114,0,-.235,.008,.072,.126,dark)
   for(let j=0;j<4;j++)part(g,side*.12,0,-.19-.03*j,.008,.041,.013,tint).rotation.x=-.3
   part(g,side*.102,.032,-.861,.013,.072,.128,ivory)
   part(g,side*.115,-.033,-.861,.012,.014,.134,tint)
  }
  part(g,0,-.09,.098,.16,.19,.3,dark,armorPanel)
  part(g,0,-.143,-.04,.088,.207,.108,metal,armorPanel)
  part(g,0,-.12,-.5,.092,.146,.161,dark,armorPanel)
  part(g,0,.112,-.16,.124,.039,.41,metal,armorPanel)
  mountSight(g,index,length,detachable)
  mergeParts(g);if(!detachable)actionParts(g,index)
  return
 }
 if(guns[index].melee){
  part(g,0,0,.024,.072,.28,.077,dark,tube).rotation.x=1.57
  for(let k=0;k<6;k++)part(g,0,0,k*.033-.05,.083,.012,.082,k%3?metal:tint,tube).rotation.x=1.57
  part(g,0,0,-.116,.085,.23,.041,metal)
  const blade=group(g,0,0,-.135)
  const curve=index===11?.16:0
  for(let k=0;k<8;k++){
   const y=curve*k*k*.018,height=.112*(1-k*.105)
   part(blade,0,y,-.066*k,.038,height,.087,finish&&k%3===0?orange:index===11?metal:ivory).rotation.x=curve*k*.51
   part(blade,0,y-height*.5,-.066*k,.041,.018,.089,tint).rotation.x=curve*k*.51
  }
  mergeParts(g);return
 }
 if(length<.6){
  part(g,0,-.08,.02,.116,.27,.12,dark).rotation.x=-.25
  part(g,0,.005,-length*.38,.126,.133,length+.067,index===6?ivory:metal,armorPanel)
  part(g,0,.068,-length*.38,.13,.048,length+.05,dark)
  part(g,0,.018,-length*.39,.138,.016,length*.82,tint)
  mountSight(g,index,length,detachable)
  part(g,0,.004,-length,.108,.13,.108,metal,tube).rotation.x=1.57
  if(index===7)part(g,0,-.064,-.26,.105,.087,.24,orange)
  if(index===backup)part(g,0,-.045,-.298,.122,.082,.14,tint)
  mergeParts(g);if(!detachable)actionParts(g,index);return
 }
 part(g,0,0,-.12,.16,.19,.53,metal,armorPanel)
 part(g,0,.076,-.12,.17,.055,.56,dark)
 part(g,0,0,-length*.61,.13,.145,length*.52,finish?orange:[orange,ivory,0x128787,metal,0xc43622,0x79824a,0,0,0x306294,0x464351,0,0,0,0x087778,0xb66023,0x65478c,0xcc4e24,0x738a26][index])
 part(g,0,0,-length,.083,.36,.086,dark,tube).rotation.x=Math.PI/2
 part(g,0,0,-length-.15,.098,.047,.098,metal,tube).rotation.x=Math.PI/2
 part(g,0,-.1,.07,.095,.25,.12,metal)
 for(let a of [-1,1]){
  part(g,a*.081,0,-.13,.01,.035,.23,tint)
  for(let j=0;j<7;j++)part(g,a*.084,.05,-.03-j*.03,.013,.028,.012,dark).rotation.x=.26
 }
 mountSight(g,index,length,detachable)
 for(let j=0;j<6;j++)part(g,0,.068,-.361-j*length*.067,.15,.045,.02,dark)
 if(index===4)part(g,0,-.094,-.83,.085,.62,.086,metal,tube).rotation.x=1.57
 if(index===2||index===8)part(g,0,0,-length-.05,.121,.34,.121,metal,tube).rotation.x=1.57
 part(g,0,.026,.153,.104,.046,.017,tint)
 detailGun(g,index,length);mergeParts(g);if(!detachable)actionParts(g,index)
}
const qualityNames=['Закалённое в боях','Поношенное','После полевых испытаний','Немного поношенное','Прямо с завода']
const wearMaterials=new Map()
function applyWear(model,q){
 if(!Number.isInteger(q)||q<0||q>=4)return
 if(!wearMaterials.has(q)){
  const amount=(4-q)/4
  const map=paint(256,(ctx,n)=>{
   let state=911
   const rand=()=>((state=(state*16807)%2147483647)/2147483647)
   ctx.fillStyle='white';ctx.fillRect(0,0,n,n)
   for(let i=0;i<1150*amount;i++){
    const x=rand()*n,y=rand()*n,edge=Math.min(x,y,n-x,n-y)<18
    ctx.strokeStyle=rand()<.25?'#edd3a9':'#565556'
    ctx.globalAlpha=(edge?.85:.38)*amount
    ctx.lineWidth=.6+rand()*(edge?4:2)
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*12,y+rand()*6);ctx.stroke()
   }
  })
  const mat=new T.MeshStandardMaterial({map,vertexColors:true,roughness:.48+.48*amount,metalness:.26-.18*amount})
  mat.color.setRGB(1-.17*amount,1-.28*amount,1-.38*amount)
  wearMaterials.set(q,mat)
  bindSurface(mat,'armor')
 }
 model.traverse(o=>{if(o.isMesh&&o.material===suitMetal)o.material=wearMaterials.get(q)})
}
const armory=guns.map((_,i)=>{const model=new T.Group();weapon(model,i);return model})
const paintCache=new Map()
function gunModel(index,value,q=4){
 const finish=validFinish(value)
 if(!finish)return armory[index]
 const key=(index*finishCount+finish)*5+q
 if(!paintCache.has(key)){
  const model=new T.Group();weapon(model,index,finish);model.userData.quality=q;applyWear(model,q);paintCache.set(key,model)
 }
 return paintCache.get(key)
}
function fitWeapon(model,id,style,q=4){
 const finish=validFinish(style)
 if(model.held===id&&model.gun.children[0]?.userData.finish===finish&&(model.gun.children[0]?.userData.quality??4)===q)return
 model.gun.clear();model.gun.add(gunModel(id,finish,q).clone(),model.flare)
 model.held=id;model.flare.position.z=-.17-barrels[id]
}
const guardMaterial=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=pow(1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz))),2.);gl_Position=projectionMatrix*p;}',
  fragmentShader:'varying float edge;void main(){gl_FragColor=vec4(.19,.62,1.,.04+.56*edge);}'
 })
let mascot=trooper(0,skin)
const actors=new Map()
const rig=group(camera),weapons=armory.map(model=>{const g=model.clone();rig.add(g);return g})
const glass=sightGlass(rig),viewArms=operatorViewArms()
const muzzle=glow(rig,0,0,-1.03,1.23,0xffad4d)
const exhaust=group(scene) // VR hides this cinematic anchor
let lastDensity=0
function resize(){
 if(xrActive)return
 const w=innerWidth,h=innerHeight
 if(!w||!h)return
 lastDensity=window.devicePixelRatio||1
 const nativeHeight=Math.round(h*lastDensity)
 const autoHeight=touch?[720,720,1080,1440][graphics]:clamp(nativeHeight,1080,1440)
 const res=Math.round((visuals.quality||autoHeight)*visuals.renderScale/100)
 // WebView rounds fractional CSS pixels when Windows scales a 16:9 window.
 const aspect=Math.abs(w-h*16/9)<=1.25?16/9:w/h
 const width=visuals.performance540?960:Math.round(res*aspect)
 if(canvas.width!==width||canvas.height!==res)renderer.setSize(width,res,false)
 camera.aspect=aspect;camera.updateProjectionMatrix()
 const gl=renderer.getContext()
 $('presetInfo').textContent='Кадр '+gl.drawingBufferWidth+' × '+gl.drawingBufferHeight+' · '+visuals.renderScale+'%'
}
window.addEventListener('resize',resize)
const cables=Array.from({length:26},()=>part(scene,0,0,0,.02,.02,1,'#80f9ff'))
const grappleTip=group(scene)
part(grappleTip,0,0,-.073,.064,.21,.064,metal,tube).rotation.x=Math.PI/2
part(grappleTip,0,0,.055,.071,.117,.071,amber,cone).rotation.x=Math.PI/2
for(let n=0;n<3;n++){
 const arm=group(grappleTip)
 arm.rotation.z=2*n*Math.PI/3
 part(arm,0,.051,-.041,.03,.13,.042,ivory,armorPanel).rotation.x=-.52
 part(arm,0,.091,-.097,.033,.036,.115,orange,armorPanel).rotation.x=-.24
}
mergeParts(grappleTip)
const rope43=Array.from({length:12},(_,i)=>part(scene,0,0,0,.013,.013,.013,i%4===1?cyan:0x516f7a,tube))
const ring43=new T.Mesh(new T.RingGeometry(.8,1,32),new T.MeshBasicMaterial({transparent:true,side:T.DoubleSide,color:0x74f4ff,depthWrite:false}))
scene.add(ring43)
function cableFlight(path,t){
 const age=Math.max(0,t-path.start),throwU=clamp(age/125,0,1),u=clamp(age/path.ms,0,1)
 const from=camera.localToWorld(opV(-.32,-.37-.04*Math.sin(u*Math.PI),-.44))
 const target=opV(path.x,path.y+.069,path.z)
 grappleTip.visible=u<.99
 grappleTip.position.copy(from).lerp(target,1-(1-throwU)**2)
 grappleTip.position.y+=.21*Math.sin(throwU*Math.PI)
 grappleTip.lookAt(target.clone().sub(from).add(grappleTip.position))
 let prev=from
 for(let i=0;i<rope43.length;i++){
  const v=(i+1)/rope43.length,part43=rope43[i],q=from.clone().lerp(grappleTip.position,v)
  const sag=Math.sin(Math.PI*v)*Math.exp(-age/185)
  q.y-=sag*(.13+.14*Math.sin(age*.028));q.x+=.112*sag*Math.sin(v*8-age*.022)
  part43.visible=true;part43.position.copy(prev).lerp(q,.5)
  part43.scale.y=Math.max(.001,q.distanceTo(prev)+.006)
  part43.quaternion.setFromUnitVectors(opV(0,1,0),q.clone().sub(prev).normalize())
  prev=q
 }
 const snap=(age-125)/340
 ring43.visible=snap>=0&&snap<1
 if(ring43.visible){
  ring43.position.copy(target);ring43.lookAt(camera.position)
  ring43.scale.setScalar(.05+.49*snap);ring43.material.opacity=.85*(1-snap)
 }
}
let duckVisual=0
function showCable(cable,from,to){
 cable.visible=true
 cable.position.copy(from).lerp(to,.5)
 cable.scale.z=from.distanceTo(to)
 cable.lookAt(to)
}
function draw(t,dt){
 if(!xrActive&&lastDensity!==(window.devicePixelRatio||1))resize()
 const active=!!state&&state.phase!=='lobby',movie=active&&dropUntil>t
 const {sight,aiming,scoped,blend}=updateOptics(!xrActive&&active&&!movie&&me?.hp&&!me?.load,dt)
 const targetFov=!active||movie?67:aiming?sight.fov:t<dashUntil?79:view.hook?73:view.jet?70:67
 const fov=xrActive?camera.fov:camera.fov+(targetFov-camera.fov)*(1-Math.exp(-dt*15))
 if(Math.abs(fov-camera.fov)>.002){camera.fov=fov;camera.updateProjectionMatrix()}
 impactFrame(t,active&&!movie)
 updateBattleFx(t,active&&!movie)
 mascot.root.visible=!active;rig.visible=active&&!movie&&me?.hp>0&&!scoped
 viewArms.root.visible=rig.visible&&!xrActive
 for(const cable of cables)cable.visible=false
 grappleTip.visible=ring43.visible=false;for(const link of rope43)link.visible=false
 descentFrame(t,dt,movie,active)
 for(const [id,g] of actors)g.root.visible=false
 if(!active){
  fitWeapon(mascot,0,finishes[0])
  mascot.root.position.set(0,0,0);mascot.root.rotation.y=Math.PI-.58+.14*Math.sin(t*.00065)
  poseOperator(mascot,t,dt,null,0,true)
  camera.position.set(0,1.046,2.16)
  camera.lookAt(-.64*camera.aspect,.967,0)
 }else if(movie){
  // Camera belongs to the network-timed descent during the cut.
 }else if(me){
  const age=t-jumpAt,lift=jumpHeight(age)
  const run=Number(moving&&me.hp>0&&lift===0)
  const land=age>=jumpMs&&age<jumpMs+130?Math.sin((age-jumpMs)*Math.PI/130):0
  duckVisual+=(Number(view.crouch)-duckVisual)*(1-Math.exp(-dt*22))
  const headY=operatorSize.eye-duckDepth*(aiming||firing?Number(view.crouch):duckVisual)+lift+(aiming||firing?0:-.031*land+run*.019*Math.sin(t*.018))
  camera.position.set(view.x,view.floor+(me.hp?headY:.54),view.z)
  const melee=guns[me.gun].melee,slash=melee?Math.sin(Math.PI*Math.min(1,Math.max(0,(t-(swingAt.get(clientId)??-500))/270))):0
  camera.rotation.order='YXZ';camera.rotation.set(view.pitch+(melee||aiming?0:kick*.037),-view.a,0)
  if(view.hook){
   cableFlight(view.hook,t)
  }
  for(const p of state.players){
   if(p.id===clientId||!p.hp)continue
   let g=actors.get(p.id)
   if(!g||g.skin!==p.skin||g.quality!==(p.aq??4)||g.team!==p.team){
    if(g){scene.remove(g.root);g.skeleton.dispose()}
    g=trooper(p.index,p.skin,p.team,scene,p.aq,true);actors.set(p.id,g)
   }
   animateRemote(g,p,t,dt)
   if(!p.hp)continue
   wearJet43(g,p,t)
   if(p.hook)showCable(cables[p.index],new T.Vector3(p.x,p.floor+1.3,p.z),new T.Vector3(...p.hook))
  }
  if(weapons[me.gun].userData.finish!==validFinish(me.finish)||(weapons[me.gun].userData.quality??4)!==(me.fq??4)){
   rig.remove(weapons[me.gun])
   weapons[me.gun]=gunModel(me.gun,me.finish,me.fq).clone();rig.add(weapons[me.gun])
  }
  viewAnimation(viewArms,t,dt,me,run,melee,slash,aiming,blend,lift,land,sight)
  muzzle.scale.setScalar(aiming?.36:1.23)
  muzzle.visible=visuals.shotFx&&!melee&&kick>.39;muzzle.position.z=-barrels[me.gun]-.16
 }
 if(xrActive)vr.after(t,dt)
 if(xrActive)camera.getWorldPosition(sky.position);else sky.position.copy(camera.position)
 updateListener(active&&!movie)
 updateBodies(t,dt,active&&!movie)
 applyEffects(active&&!movie,t)
 present(t)
}
