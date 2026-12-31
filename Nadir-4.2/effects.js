const swingAt=new Map(),lootModels=new Map(),lootTemplates=new Map()
let graphics=clamp(parseInt(read('preset',touch?1:2))||0,0,3)
const baseSky=sky.material,basePlanet=planet.material,baseGround=ground.material
const sunset=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clockSec:{value:0},layers:{value:4},sectorTone:skyTone},
 vertexShader:baseSky.vertexShader,
 fragmentShader:`varying vec3 v;
 uniform float clockSec;
 uniform vec3 sectorTone;
 uniform int layers;
 float hash2(vec2 p){
  vec3 t=fract(vec3(p.xyx)*.1031);
  t+=dot(t,t.yzx+33.33);
  return fract((t.x+t.y)*t.z);
 }
 float noise2(vec2 p){
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+1.),f.x),f.y);
 }
 void main(){
  vec3 n=normalize(v);
  vec3 tint=mix(vec3(1.,.51,.27),vec3(.39,.21,.38),smoothstep(.0,.32,n.y));
  tint=mix(tint,vec3(.035,.104,.218),smoothstep(.22,.6,n.y));
  tint=mix(tint,vec3(.009,.025,.092),smoothstep(.52,.98,n.y));
  vec2 p=n.xz/max(.06,n.y+.075)*vec2(1.7,3.8)+clockSec*.009;
  float cloud=0.,weight=.52;
  for(int j=0;j<5;j++){
   if(j>=layers)break;
   cloud+=noise2(p)*weight;p=mat2(1.81,-.83,.83,1.81)*p+13.;weight*=.54;
  }
  float d=distance(n,normalize(vec3(-.44,.28,-1.)));
  float band=smoothstep(.02,.15,n.y)*(1.-smoothstep(.26,.64,n.y));
  tint=mix(tint,vec3(.99,.50,.35)+vec3(.32,.33,.24)*cloud,band*smoothstep(.42,.81,cloud)*.68);
  float aurora=n.y-.55-.077*sin(n.x*8.+clockSec*.06+n.z*3.)-.04*cloud;
  tint+=vec3(.035,.45,.44)*exp(-abs(aurora)*13.)*(.24+.4*cloud);
  tint+=vec3(1.,.65,.32)*(.014/(d*d+.009)+1.-smoothstep(.091,.094,d));
  tint=mix(tint,vec3(.97,.63,.47),.31*(1.-smoothstep(.0,.11,abs(n.y))));
  gl_FragColor=vec4(pow(max(tint*sectorTone,vec3(0.)),vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`
})
const atmosphere=new T.ShaderMaterial({
 uniforms:{bands:{value:planetTex}},
 vertexShader:`varying vec3 norm;varying vec3 sight;varying vec2 tex;
 void main(){vec4 pos=modelMatrix*vec4(position,1.);sight=cameraPosition-pos.xyz;norm=mat3(modelMatrix)*normal;tex=uv;gl_Position=projectionMatrix*viewMatrix*pos;}`,
 fragmentShader:`uniform sampler2D bands;varying vec3 norm;varying vec3 sight;varying vec2 tex;
 void main(){
  vec3 n=normalize(norm);
  float edge=pow(1.-max(0.,dot(n,normalize(sight))),2.1);
  float light=smoothstep(-.46,.63,dot(n,normalize(vec3(-.95,.42,.18))));
  vec3 color=texture2D(bands,tex+vec2(0.,.004*sin(tex.x*59.))).rgb;
  color=mix(vec3(.016,.022,.085),color*1.35,light)+vec3(.21,.56,.81)*edge;
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
})
const deck=new T.MeshStandardMaterial({map:terrain,roughness:.72,metalness:.27})
deck.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 deckCoord;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n deckCoord=(modelMatrix*vec4(position,1.)).xz;')
 shader.fragmentShader='varying vec2 deckCoord;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 vec2 pos2=deckCoord;
 vec2 road=abs(pos2);
 float lane=min(road.x,road.y);
 float along=max(road.x,road.y);
 float width2=max(.013,fwidth(lane));
 vec2 cell=abs(mod(pos2+2.,4.)-2.);
 float plate=max(cell.x,cell.y);
 float groove=smoothstep(1.95-width2,1.97+width2,plate);
 vec3 stone=diffuseColor.rgb;
 float dustEdge=smoothstep(33.,51.,along);
 float crater=length((road-vec2(54.,50.))*vec2(1.,1.02));
 float pits=1.-smoothstep(5.,9.2,crater);
 float lip=exp(-abs(crater-8.6)*1.17);
 stone*=mix(vec3(1.),vec3(1.34,.83,.62),dustEdge)*(1.-.49*pits+lip*.63);
 groove*=1.-dustEdge;
 float pad=(1.-smoothstep(4.0,4.14,lane))*(1.-dustEdge);
 float central=1.-smoothstep(6.6,6.7,length(pos2));
 vec3 floorTint=mix(vec3(.77,.85,1.),vec3(.29,.64,1.18),max(pad,central));
 diffuseColor.rgb=stone*floorTint*(1.-.49*groove);
 float paintLine=(1.-smoothstep(.060,.067+width2,abs(lane-3.68)))*step(6.3,along);
 float stripes=step(3.,lane)*step(lane,3.46)*step(6.3,along)*step(.54,fract((lane+along)*.72));
 float track=(1.-smoothstep(.035,.04+width2,abs(lane-.14)))*step(6.,along)*step(.37,fract(along*.34));
 float corner=step(1.66,min(cell.x,cell.y))*step(plate,1.77);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.43,.12),max(paintLine,stripes)*.74);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.64,.83,.88),max(track,corner*.24)*.67);
 diffuseColor.rgb+=vec3(.045,.15,.19)*exp(-abs(lane-4.)*12.)*pad;
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor,.32,max(pad,central));
 `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 metalnessFactor=mix(metalnessFactor,.57,max(pad,central));
 `)
}
keyLight.shadow.camera.left=keyLight.shadow.camera.bottom=-110
keyLight.shadow.camera.right=keyLight.shadow.camera.top=110
keyLight.shadow.camera.near=.1;keyLight.shadow.camera.far=356;keyLight.shadow.camera.updateProjectionMatrix()
keyLight.shadow.bias=-.00032;keyLight.shadow.normalBias=.043
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
ground.receiveShadow=true
const signs=group(scene)
for(let i=0;i<4;i++){
 const x=i<2?24:-24,z=i%2?24:-24
 const mark=paint(256,(ctx,s)=>{
  ctx.fillStyle='#111f31';ctx.fillRect(0,0,s,s)
  ctx.fillStyle=z>0?'#64fdff':'#ff9b53';ctx.fillRect(0,0,s,11);ctx.fillRect(0,245,s,11)
  ctx.textAlign='center';ctx.font='bold 30px Arial';ctx.fillText('СЕКТОР',128,56)
  ctx.font='italic 900 142px Arial';ctx.fillStyle='#fef4d4';ctx.fillText('0'+(i+1),119,196)
 })
 const mat=new T.MeshBasicMaterial({map:mark})
 for(let side=0;side<4;side++){
  const sign=new T.Mesh(flat,mat),a=side*Math.PI/2;signs.add(sign)
  sign.position.set(x+Math.sin(a)*3.15,3.96,z+Math.cos(a)*3.15);sign.rotation.y=a;sign.scale.set(3.43,3.43,1)
 }
}
const motes=new T.BufferGeometry(),grains=[]
for(let j=0;j<1550;j++)grains.push(random()*102-51,random()*14,random()*102-51)
motes.setAttribute('position',new T.Float32BufferAttribute(grains,3))
const sparks=new T.Points(motes,new T.PointsMaterial({color:0xffdf98,size:.084,transparent:true,opacity:.66,map:dust,blending:T.AdditiveBlending,depthWrite:false}))
scene.add(sparks)
function supplyModel(d){
 const key=d.kind+d.variant
 if(!lootTemplates.has(key)){
  const model=new T.Group(),tint=dropColor(d)
  if(d.kind==='gun'){
   const gun=armory[d.variant].clone();model.add(gun)
   gun.rotation.y=1.57;gun.position.x=(barrels[d.variant]||.55)*.5
   gun.scale.setScalar(barrels[d.variant]>.6?1.12:1.55)
  }else if(d.kind==='pack'||d.kind==='ammo'){
   const scale=d.kind==='pack'?1.35:1
   part(model,0,0,0,.72,.44,.49,dark)
   part(model,0,.193,0,.77,.1,.51,metal)
   part(model,0,.15,0,.76,.045,.51,tint)
   for(let a of [-1,1])part(model,a*.224,0,0,.062,.5,.534,ivory)
   if(d.kind==='ammo')for(let j=0;j<4;j++)part(model,-.17+j*.11,.28,0,.065,.201,.068,tint,tube)
   else part(model,0,.275,0,.22,.077,.071,tint)
   model.scale.setScalar(scale)
  }else if(d.variant===0){
   part(model,0,0,0,.59,.488,.31,dark)
   part(model,0,0,0,.081,.32,.328,tint)
   part(model,0,0,0,.31,.083,.327,tint)
   part(model,0,.23,0,.61,.038,.33,ivory)
  }else if(d.variant===1){
   part(model,0,0,0,.58,.64,.22,tint,rockGeo)
   part(model,0,0,0,.51,.55,.25,metal,rockGeo)
   part(model,0,.076,0,.31,.08,.32,tint)
  }else if(d.variant===3){
   part(model,0,0,0,.39,.45,.39,dark,roundGeo)
   part(model,0,.019,0,.405,.101,.405,tint,tube)
   part(model,0,.227,0,.16,.135,.16,metal,tube)
   part(model,0,.306,0,.21,.046,.09,ivory)
   part(model,.137,.188,0,.047,.269,.094,ivory).rotation.z=.34
  }else if(d.variant===4){
   part(model,0,0,0,.53,.6,.35,tint,rockGeo)
   part(model,0,0,0,.36,.41,.38,dark,rockGeo)
   part(model,0,0,0,.19,.24,.42,cyan,rockGeo)
   for(const a of [-1,1])part(model,a*.275,0,0,.048,.29,.12,ivory)
  }else{
   part(model,0,0,0,.226,.59,.226,metal,tube)
   part(model,0,0,0,.25,.35,.25,tint,tube)
   part(model,0,.31,0,.18,.091,.18,ivory,tube)
  }
  if(d.kind!=='gun')mergeParts(model)
  const root=new T.Group();root.add(model)
  if(d.kind==='pack'){
   const gun=armory[d.variant].clone();gun.rotation.y=1.57;gun.scale.setScalar(.78)
   gun.position.set((barrels[d.variant]||.5)*.37,.68,0);model.add(gun)
  }
  const base=new T.Mesh(new T.RingGeometry(.48,.525,32),matCache.get(tint)||new T.MeshBasicMaterial({color:tint}))
  root.add(base);base.rotation.x=-Math.PI*.5;base.position.y=.045
  glow(root,0,.3,0,1.83,tint)
  lootTemplates.set(key,root)
 }
 return lootTemplates.get(key).clone()
}
function applyEffects(playing,t){
 sunset.uniforms.clockSec.value=t*.001
 sparks.position.set(1.4*Math.sin(t*.00024),.4*Math.sin(t*.001),1.2*Math.cos(t*.0004))
 const panelRange=xrActive?43:visuals.performance540?32:visuals.drawRange+22
 for(const tile of detailTiles)tile.mesh.visible=(tile.x-camera.position.x)**2+(tile.z-camera.position.z)**2<panelRange*panelRange
 for(const plate of signs.children)plate.visible=!playing||plate.position.distanceToSquared(camera.position)<(xrActive?42:visuals.drawRange)**2
 const visible=new Set()
 if(playing){
  const reach=Math.min(xrActive?17:visuals.drawRange,[15,23,31,45][visuals.performance540?0:graphics])
  for(const d of state.drops){
   const dist=distance(view,d)
   if(dist>reach||dist<.8||(dist>7&&((d.x-view.x)*Math.sin(xrActive?xrHeading:view.a)-(d.z-view.z)*Math.cos(xrActive?xrHeading:view.a))<-.2*dist))continue
   visible.add(d.id)
   let root=lootModels.get(d.id)
   if(root&&root.userData.key!==d.kind+d.variant){scene.remove(root);root=null}
   if(!root){
    root=supplyModel(d);root.userData.key=d.kind+d.variant;lootModels.set(d.id,root);scene.add(root)
   }
   root.position.set(d.x,0,d.z)
   const obj=root.children[0]
   const dropped=d.kind==='pack'&&looseGuns.some(b=>b.id===d.id&&b.root.visible&&distance(b.root.position,d)<1.9)
   obj.visible=!dropped&&dist<[10,16,24,36][graphics]
   obj.position.y=(d.kind==='gun'?.93:.55)+.083*Math.sin(t*.0026+d.id)
   obj.rotation.y=t*.0011+d.id
   root.children[2].visible=!obj.visible||graphics>0&&dist<19
  }
 }
 for(const [id,m] of lootModels)if(!visible.has(id)){scene.remove(m);lootModels.delete(id)}
}
