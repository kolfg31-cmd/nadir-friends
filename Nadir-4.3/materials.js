// Vertex colours let all panels in one district share a single shaded draw.
const alloy=new T.MeshStandardMaterial({vertexColors:true}),suitMetal=new T.MeshStandardMaterial({vertexColors:true})
const strips=new T.MeshBasicMaterial({vertexColors:true})
const detailTiles=[]
for(const material of [alloy,suitMetal]){
 const suit=material===suitMetal
 material.customProgramCacheKey=()=>String(suit)+':'+material.userData.high
 material.onBeforeCompile=shader=>{
  if(!material.userData.high)return
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float fres=pow(clamp(1.0-dot(normal,normalize(vViewPosition)),0.,1.),3.);
   float strip=smoothstep(.86,.99,dot(reflect(-normalize(vViewPosition),normal),normalize(vec3(.32,.68,.67))));
   outgoingLight+=${suit?'vec3(.11,.23,.31)':'vec3(.028,.057,.085)'}*fres+vec3(.21,.16,.12)*strip;
   #include <opaque_fragment>`)
 }
}
function mergeParts(root,isWorld=false){
 root.updateWorldMatrix(true,true)
 const inverse=root.matrixWorld.clone().invert(),bins=new Map()
 root.traverse(o=>{
  if(!o.isMesh)return
  const transform=new T.Matrix4().multiplyMatrices(inverse,o.matrixWorld)
  let parent=o,detail=false
  if(isWorld)while(parent&&parent!==root){if(parent.userData.detail)detail=true;parent=parent.parent}
  const x=Math.floor(transform.elements[12]/36),z=Math.floor(transform.elements[14]/36)
  const tile=isWorld?(detail?'d':'s')+x+','+z:'main'
  const mat=o.material.isMeshBasicMaterial?strips:isWorld?alloy:suitMetal
  const key=mat.id+':'+tile
  if(!bins.has(key))bins.set(key,{mat,entries:[],count:0,indices:0,detail,x,z})
  const bin=bins.get(key)
  bin.entries.push({shape:o.geometry,transform,color:o.material.color})
  bin.count+=o.geometry.attributes.position.count
  bin.indices+=o.geometry.index?.count||o.geometry.attributes.position.count
 })
 root.clear()
 const v=new T.Vector3(),normalMatrix=new T.Matrix3()
 for(const {mat,entries,count,indices,detail,x,z} of bins.values()){
  const geo=new T.BufferGeometry(),pos=new Float32Array(count*3),norm=new Float32Array(count*3)
  const uv=new Float32Array(count*2),rgb=new Float32Array(count*3)
  let i=0,cursor=0
  const faces=count>65535?new Uint32Array(indices):new Uint16Array(indices)
  for(const {shape,transform,color} of entries){
   normalMatrix.getNormalMatrix(transform)
   const a=shape.attributes,idx=shape.index?.array,limit=idx?.length||a.position.count
   for(let j=0;j<limit;j++)faces[cursor++]=i+(idx?idx[j]:j)
   for(let k=0;k<a.position.count;k++,i++){
    v.fromBufferAttribute(a.position,k).applyMatrix4(transform).toArray(pos,3*i)
    v.fromBufferAttribute(a.normal,k).applyNormalMatrix(normalMatrix).toArray(norm,3*i)
    uv[i*2]=a.uv.getX(k);uv[i*2+1]=a.uv.getY(k)
    color.toArray(rgb,3*i)
   }
  }
  for(const [key,arr] of [['position',pos],['normal',norm],['uv',uv],['color',rgb]])geo.setAttribute(key,new T.BufferAttribute(arr,key==='uv'?2:3))
  geo.setIndex(new T.BufferAttribute(faces,1))
  const mesh=new T.Mesh(geo,mat)
  if(isWorld){mesh.frustumCulled=true;mesh.userData.detail=detail;geo.computeBoundingSphere()}
  if(detail)detailTiles.push({mesh,x:x*36+18,z:z*36+18})
  root.add(mesh)
 }
}
function etch(ctx,s){
 ctx.fillStyle='#eeeef4';ctx.fillRect(0,0,s,s)
 for(let i=0;i<6200;i++){
  const x=random()*s,y=random()*s
  ctx.fillStyle=i%3?'#3c42511b':'#ffffff66'
  ctx.fillRect(x,y,random()*16+.4,.3+random()*.8)
 }
 for(let i=0;i<120;i++){
  ctx.beginPath();ctx.moveTo(random()*s,random()*s)
  ctx.lineTo(random()*s,random()*s);ctx.lineWidth=.25;ctx.strokeStyle='#4a48521c';ctx.stroke()
 }
 const edge=ctx.createLinearGradient(0,0,0,s)
 edge.addColorStop(0,'#ffffffaa');edge.addColorStop(.035,'#ffffff00')
 edge.addColorStop(.84,'#af643000');edge.addColorStop(1,'#a452314d')
 ctx.fillStyle=edge;ctx.fillRect(0,0,s,s)
}
function detailGun(g,index,length){
 const tint=guns[index].tint
 for(const a of [-1,1]){
  const rail=group(g,a*.082,-.014,-.098)
  part(rail,0,0,0,.012,.085,.36,dark)
  part(rail,a*.006,0,0,.012,.069,.29,metal)
  part(rail,a*.013,0,0,.007,.023,.174,tint)
  for(const b of [-1,1]){
   part(rail,.014*a,0,.129*b,.023,.009,.023,dark,tube).rotation.z=1.57
   part(rail,.02*a,0,.129*b,.012,.002,.003,ivory).rotation.x=.67
  }
  for(let n=0;n<4;n++)part(g,a*.072,.025,-length*(.46+n*.072),.012,.051,.035,dark).rotation.x=.33
 }
 for(let n=0;n<3;n++)part(g,0,.103,.015+n*.046,.16,.009,.018,metal)
 if(index===16){
  part(g,0,-.025,-.67,.234,.54,.234,metal,tube).rotation.x=1.57
  for(let j=0;j<6;j++)part(g,0,-.025,-.56-j*.074,.249,.038,.249,j===5?tint:dark,tube).rotation.x=1.57
  part(g,0,-.19,-.25,.285,.28,.285,dark,tube).rotation.z=1.57
 }else if(guns[index].beam){
  for(let a of [-1,1])part(g,a*.064,.029,-length*.77,.028,.034,length*.65,tint)
  for(let j=0;j<6;j++)part(g,0,0,-length*(.61+j*.073),.18,.026,.18,j%2?tint:metal,tube).rotation.x=1.57
 }else if(index===14){
  for(let a of [-1,1])part(g,.056*a,-.049,-.76,.097,.71,.097,metal,tube).rotation.x=1.57
 }else if(index===17)part(g,0,-.18,-.21,.102,.41,.13,metal).rotation.x=-.19
}
function detailTrooper(chest,head,accent,light){
 pressureSuit(chest,head,accent,light)
 part(chest,0,1.53,0,.49,.21,.49,metal,tube)
 part(chest,0,1.59,0,.47,.057,.47,accent,tube)
 for(const a of [-1,1]){
  const plate=group(chest,a*.232,1.365,-.227);plate.rotation.z=a*.19
  part(plate,0,0,0,.17,.27,.11,accent,rockGeo)
  part(plate,0,.057,-.054,.107,.04,.019,light)
  for(let j=0;j<3;j++)part(plate,0,-.008-j*.034,-.058,.113,.015,.022,metal)
  part(chest,a*.315,1.27,.259,.115,.52,.142,metal,tube)
  for(const y of [1.12,1.39])part(chest,a*.315,y,.259,.119,.052,.154,light,tube)
  part(head,.205*a,-.115,-.207,.13,.14,.121,accent,rockGeo)
  part(head,.249*a,.143,-.126,.091,.109,.131,metal,rockGeo)
  part(head,.109*a,.267,-.074,.039,.037,.26,light).rotation.x=.15
 }
 part(head,.31,.169,.04,.023,.237,.023,metal,tube)
 part(head,.31,.29,.04,.034,.052,.034,light,tube)
 part(chest,0,1.307,.432,.27,.046,.017,light)
}
