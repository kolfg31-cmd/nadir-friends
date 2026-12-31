// Locally generated meshes and tileable linear-space PBR textures.
function sectionMesh(rings,sides,power){
 const pos=[],tex=[],idx=[],curve=n=>Math.sign(n)*Math.abs(n)**power
 for(let y=0;y<rings.length;y++){
  const [height,width,depth,shift=0]=rings[y]
  for(let i=0;i<=sides;i++){
   const a=2*Math.PI*i/sides
   pos.push(curve(Math.sin(a))*width,height,curve(Math.cos(a))*depth+shift)
   tex.push(i/sides,y/(rings.length-1))
   if(i<sides&&y){
    const j=(y-1)*(sides+1)+i,k=j+sides+1
    idx.push(j,j+1,k,k,j+1,k+1)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
const armorPanel=sectionMesh([[-.5,0,0],[-.5,.45,.46],[-.46,.5,.5],[.46,.5,.5],[.5,.45,.46],[.5,0,0]],12,.21)
const helmetHull=sectionMesh([[-.49,0,0],[-.42,.3,.31],[-.17,.457,.42],[-.09,.49,.5],[.19,.47,.47],[.34,.4,.405],[.456,.27,.273],[.493,.12,.128],[.5,0,0]],24,.81)
const segmentedJoint=new T.TorusGeometry(.44,.055,5,16)
const ventRing=new T.TorusGeometry(.455,.036,5,20)
const lockBolt=new T.CylinderGeometry(.5,.5,1,6)
const backPlate=sectionMesh([[-.5,0,0],[-.5,.4,.405],[-.37,.5,.5],[.32,.5,.5],[.48,.43,.42],[.5,0,0]],16,.41)
const ridgeStone=new T.IcosahedronGeometry(.57,1)
function pressureSuit(chest,head,accent,light){
 const sternum=group(chest,0,1.34,-.24)
 part(sternum,0,.006,-.025,.245,.31,.095,metal,armorPanel).rotation.x=.17
 for(let a of [-1,1]){
  const yoke=group(sternum,.151*a,.064,-.037)
  yoke.rotation.z=.33*a
  part(yoke,0,.022,0,.172,.236,.081,dark,armorPanel)
  part(yoke,0,.029,-.021,.151,.222,.08,accent,armorPanel)
  for(let j=0;j<3;j++)part(yoke,.023*a,.012-j*.026,-.066,.051,.011,.013,dark)
  part(chest,a*.119,1.004,-.217,.108,.125,.076,metal,armorPanel)
  part(chest,a*.119,1.022,-.259,.075,.039,.017,dark)
  const pod=group(head,a*.181,-.138,-.219)
  pod.rotation.y=-a*.45
  part(pod,0,0,-.021,.112,.077,.112,dark,tube).rotation.x=Math.PI/2
  part(pod,0,0,-.062,.105,.105,.115,metal,segmentedJoint)
  part(pod,0,0,-.066,.065,.065,.07,light,ventRing)
  for(let r=-1;r<=1;r++)part(pod,0,r*.017,-.064,.044,.006,.006,metal)
  part(head,.208*a,.146,-.2,.08,.066,.148,dark,armorPanel).rotation.y=-a*.46
  part(head,.192*a,.144,-.264,.038,.023,.04,light,armorPanel)
  for(let j=0;j<5;j++)part(head,.115*a,.203+j*.015,.152-j*.043,.055,.037,.023,metal).rotation.x=.32
 }
 part(head,0,-.175,-.243,.186,.114,.092,dark,armorPanel)
 for(let j=-2;j<=2;j++)part(head,j*.024,-.174,-.293,.01,.065,.012,metal).rotation.z=j*.115
 part(chest,0,1.04,-.268,.15,.08,.019,dark,armorPanel)
 part(chest,0,1.04,-.282,.076,.026,.008,light)
}
function limbPlates(arm,leg,calf,a,accent,light){
 part(arm,a*.038,-.06,.02,.329,.26,.38,metal,armorPanel).rotation.z=a*.18
 part(arm,a*.178,-.06,.02,.073,.185,.29,accent,armorPanel).rotation.z=a*.2
 for(let j=0;j<3;j++)part(arm,a*.206,-.039,.056-j*.046,.02,.081,.017,j===0?light:dark).rotation.x=-.25
 part(leg,.062*a,-.23,-.014,.204,.285,.32,dark,armorPanel)
 part(leg,.132*a,-.22,-.061,.086,.222,.19,metal,armorPanel)
 part(calf,0,-.184,-.098,.214,.245,.127,metal,armorPanel).rotation.x=.075
 for(let j=0;j<3;j++)part(calf,0,-.133-j*.047,-.166,.152-j*.017,.024,.021,j===0?accent:dark)
 part(calf,.12*a,-.043,-.034,.112,.112,.096,dark,segmentedJoint).rotation.y=Math.PI/2
}
function machineParts(g,i,l,accent,steel,body,inlay){
 if(guns[i].melee){
  for(let k=0;k<6;k++)part(g,0,-.105+k*.028,0,.088,.011,.092,k===4?accent:steel,tube)
  return
 }
 const short=l<.6,m=short?.068:.086
 if(!short){
  // Chamfered rear plate below the optical axis, with a recessed latch and two rails.
  const cap=group(g,0,.006,.159)
  part(cap,0,0,0,.164,.063,.193,steel,backPlate).rotation.x=Math.PI/2
  part(cap,0,.003,.026,.148,.029,.167,body,backPlate).rotation.x=Math.PI/2
  part(cap,0,.004,.042,.077,.089,.009,steel)
  part(cap,0,.004,.049,.063,.074,.009,body)
  for(let k=0;k<4;k++)part(cap,0,.028-k*.016,.055,.05,.007,.004,k===0?accent:steel)
  for(let side of [-1,1]){
   for(let y of [-.043,.044]){
    part(cap,side*.055,y,.043,.023,.009,.023,steel,lockBolt).rotation.x=1.57
    part(cap,side*.055,y,.048,.016,.004,.003,body).rotation.z=side*.51
   }
   part(g,side*.078,.079,.047,.021,.047,.254,steel,armorPanel)
   part(g,side*.078,.104,.047,.008,.003,.244,body)
   part(g,side*.083,.066,.059,.013,.008,.217,accent)
   for(let n=0;n<3;n++)part(g,side*.039,.107,.04+n*.021,.017,.004,.005,n===2?accent:steel).rotation.y=-.25*side
  }
 }
 for(let side of [-1,1]){
  const receiver=group(g,side*m,.001,-.127)
  part(receiver,0,0,0,.014,short?.075:.112,short?.249:.319,steel,armorPanel)
  part(receiver,.009*side,.015,.045,.009,.038,.099,body)
  for(let k=0;k<4;k++)part(receiver,.011*side,-.013,-.012-.024*k,.012,.055,.008,body).rotation.x=-.36
  for(let k of [-1,1]){
   part(receiver,.014*side,-.013,k*.105,.023,.01,.023,body,tube).rotation.z=1.57
   part(receiver,.02*side,-.013,k*.105,.011,.004,.004,inlay).rotation.x=-.61
  }
  if(!short){
   for(let j=0;j<7;j++)part(g,.074*side,-.023,-l*(.45+.044*j),.014,.054,.014,body).rotation.x=.4
   part(g,side*.046,-.175,.07,.012,.066,.071,body,armorPanel)
  }
 }
 for(let n=0;n<3;n++)part(g,0,0,-l-(short?.03:.102)-.02*n,.102,.102,.111,n===2?accent:steel,ventRing)
 part(g,0,-.107,-.048,.078,.073,.099,body,segmentedJoint).rotation.y=1.57
 part(g,0,-.123,-.034,.017,.05,.024,steel).rotation.x=.35
}
function reinforcePanel(panel,w,h,tint){
 if(w<2||h<1.6)return
 const side=w*.5-.34
 for(const s of [-1,1]){
  const beam=part(panel,s*side,h*.466,.082,.14,.548*h,.08,metal)
  beam.rotation.z=s*.018
  for(let j=0;j<3;j++)part(panel,s*side,h*(.293+j*.16),.132,.066,.051,.061,dark,lockBolt).rotation.x=Math.PI/2
  if(w>3)part(panel,s*(side-.27),h*.29,.104,.09,.65,.051,tint).rotation.z=s*.7
 }
 if(w>4){
  const n=group(panel,.27*w,.52*h,.108)
  part(n,0,0,0,.47,.39,.042,metal)
  for(let i=0;i<5;i++)part(n,0,.122-i*.061,.024,.32,.034,.024,dark).rotation.x=-.44
 }
}
function caldera(parent,theme){
 const n=208,radii=[84,96,109,128,154],p=[],indices=[],uv=[]
 for(let j=0;j<radii.length;j++)for(let k=0;k<=n;k++){
  const a=(k%n)*6.283185307/n
  const peaks=Math.pow(.5+.5*Math.sin(7*a+.7*Math.cos(a*11)),2)
  const r=radii[j]+[0,3,7,9,10][j]*Math.sin(a*14+j)
  const h=[-1.6,1.4,6,14,-4][j]+[0,1.2,5,13,0][j]*(peaks+.32*Math.sin(a*33)+.22*Math.sin(a*74))
  p.push(r*Math.sin(a),h,r*Math.cos(a));uv.push(k/6,j*.55)
  if(j&&k){const b=j*(n+1)+k;indices.push(b-n-2,b-1,b,b-n-2,b,b-n-1)}
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setIndex(indices);geo.computeVertexNormals()
 part(parent,0,0,0,1,1,1,0x985241,geo)
 for(let i=0;i<84;i++){
  const a=i*2.39996,r=81+random()*17,h=1+11*random()**3
  const chunk=part(parent,Math.sin(a)*r,h*.19,Math.cos(a)*r,h*.8+3,h,h+2,i%2?0x773f3c:0x9e5943,ridgeStone)
  chunk.rotation.set(.12,a,random()*.7-.35)
 }
 for(let i=0;i<5;i++){
  const a=1.257*i+.53,station=group(parent,Math.sin(a)*88,0,Math.cos(a)*88)
  station.rotation.y=a+Math.PI
  part(station,0,4,0,1.45,12,1.45,dark,tube)
  const dish=group(station,0,10,0);dish.rotation.x=-.72
  part(dish,0,0,0,9,9,1.2,metal,ventRing)
  part(dish,0,0,-.37,8.35,8.35,.8,theme.panels[i%2],roundGeo)
  for(let j=0;j<8;j++){
   const arm=group(dish);arm.rotation.z=j*.785398
   part(arm,0,2,.01,.107,4,.13,ivory)
  }
  part(dish,0,0,.8,.24,2.1,.24,metal,tube).rotation.x=1.57
  part(dish,0,0,1.87,.42,.42,.42,i%2?cyan:amber,roundGeo)
 }
}
const surfaceSets=new Map()
let surfaceLevel=0
function forgeMaps(level,soil){
 const size=[0,128,256,512][level],n=size*size,mask=size-1
 const heights=new Float32Array(n),grain=new Uint8Array(n),normal=new Uint8Array(n*4),orm=new Uint8Array(n*4)
 let noiseSeed=soil?20941:5317
 const rand=()=>{noiseSeed=(Math.imul(noiseSeed,1664525)+1013904223)>>>0;return noiseSeed/4294967296}
 for(let i=0;i<n;i++)grain[i]=rand()*255
 const sample=(x,y)=>grain[(y&mask)*size+(x&mask)]/255
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=x/size,v=y/size,i=y*size+x
  const groove=Math.max(0,1-Math.abs(2*((v*12)%1)-1)*6)
  const r=sample(x,y)
  if(soil){
   const f=Math.sin(6.283*(5*u+3*v)+1.2*Math.sin(12.566*v))
   heights[i]=r*.13+f*.23+.045*Math.sin(f*13+v*62.832)+.045*sample(x>>1,y>>1)
  }else{
   const edge=Math.min(u,v,1-u,1-v)
   heights[i]=Math.min(1,edge*50)*.29+.023*r+.039*sample(x>>4,y)-.065*groove
  }
 }
 for(let j=0;j<(soil?120:50);j++){
  const x=rand()*size,y=rand()*size,r=(soil?.005+.055*rand()**3:.003+rand()*.002)*size
  if(soil){
   for(let a=-Math.ceil(r);a<=r;a++)for(let b=-Math.ceil(r);b<=r;b++){
    const d=Math.hypot(a,b)/r
    if(d<1)heights[((y+b)&mask)*size+((x+a)&mask)]+=(.14*Math.exp(-((d-.77)**2)*72)-.27*(1-d*d))*(r/size*24)
   }
  }else{
   const slope=(rand()-.5)*.24
   for(let k=0;k<size*.19;k++)heights[((y+k*slope)&mask)*size+((x+k)&mask)]-=.033
  }
 }
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=y*size+x,o=4*i,h=heights[i]
  const l=heights[y*size+((x-1)&mask)],r=heights[y*size+((x+1)&mask)],t=heights[((y-1)&mask)*size+x],b=heights[((y+1)&mask)*size+x]
  const nx=(l-r)*3,ny=(t-b)*3,z=127/Math.hypot(nx,ny,1)
  normal[o]=128+nx*z;normal[o+1]=128+ny*z;normal[o+2]=128+z;normal[o+3]=255
  const cavity=Math.max(0,.25*(l+r+t+b)-h)
  orm[o]=clamp(251-cavity*480,96,255)
  orm[o+1]=clamp((soil?191:110)+grain[i]*.32+cavity*100,64,255)
  orm[o+2]=soil?42+grain[i]*.19:clamp(196+grain[i]*.18-cavity*260,21,255)
  orm[o+3]=255
 }
 function texture(bytes){
  const map=new T.DataTexture(bytes,size,size)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true
  map.repeat.setScalar(soil?19:1);map.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),level*2);map.needsUpdate=true
  return map
 }
 return {normal:texture(normal),orm:texture(orm)}
}
function bindSurface(mat,type){
 const set=surfaceSets.get(type)
 mat.normalMap=set?.normal||null
 mat.roughnessMap=mat.metalnessMap=mat.aoMap=set?.orm||null
 mat.normalScale.setScalar(type==='soil'?.51:.46)
 mat.aoMapIntensity=.85
 if(type==='soil'){mat.roughness=.97;mat.metalness=.53}
 else if(mat===alloy||mat===suitMetal){mat.roughness=set?.93:.64;mat.metalness=set?(mat===alloy?.56:.71):.15}
 mat.needsUpdate=true
}
function updatePBR(level){
 if(level!==surfaceLevel){
  for(const set of surfaceSets.values()){set.normal.dispose();set.orm.dispose()}
  surfaceSets.clear();surfaceLevel=level
  if(level){
   surfaceSets.set('armor',forgeMaps(level,false))
   surfaceSets.set('soil',forgeMaps(level,true))
  }
 }
 for(const m of [alloy,suitMetal,...wearMaterials.values()])bindSurface(m,'armor')
 bindSurface(deck,'soil')
 for(const m of opMaterials.values())updateOperatorSurface(m)
}
