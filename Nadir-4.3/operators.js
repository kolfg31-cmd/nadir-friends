// Operator suits. +Y is up, -Z is forward. Values are metres in bind space.
const opV=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const opRot=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const opDown=opV(0,-1,0),opZero=opV(),opIdentity=new T.Quaternion()
const operatorBoneCount=19
const suitLibrary=new Map(),opMaterials=new Map()
const operatorPalettes=[
 [0x424945,0x646d65,0x29302e,0x222729,0xab7247,0x2a545a],
 [0x423e3d,0x70423a,0x352e30,0x242126,0xde8b40,0x916037],
 [0x39464b,0x537078,0x243640,0x192832,0x91c6bc,0x335d76],
 [0x33303c,0x575361,0x2e2b37,0x1e1e25,0xbb9165,0x654863]
]
function operatorMaterial(kind,quality=4){
 const key=kind+':'+(kind==='plate'?quality:4)
 if(opMaterials.has(key))return opMaterials.get(key)
 const [roughness,metalness]=({cloth:[.94,.014],plate:[.51+.055*(4-quality),.66],rubber:[.68,.112],lens:[.105,.76],simple:[.77,.16]})[kind]
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness})
 m.name='Operator/'+key
 if(kind==='plate'&&quality<4){
  const wear=(4-quality)*.25
  m.color.setRGB(1-.21*wear,1-.28*wear,1-.36*wear)
 }
 if(kind==='lens'){m.envMapIntensity=2.3;m.emissive.setHex(0x06161b)}
 opMaterials.set(key,m);updateOperatorSurface(m)
 return m
}
let opWeave=null,opCamouflage=null,opScuff=null
function equipmentAlbedo(cloth){
 let seed=cloth?11773:721573
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 return paint(512,(ctx,n)=>{
  ctx.fillStyle=cloth?'#dddeda':'#dedfdc';ctx.fillRect(0,0,n,n)
  if(cloth){
   for(let j=0;j<390;j++){
    const x=Math.floor(rand()*128)*4,y=Math.floor(rand()*128)*4
    const size=j<118?6:3
    ctx.fillStyle=['#7b8072ac','#a19e84b5','#ffffff92','#4c505556','#b4b1a3b8'][j%5]
    let a=x,b=y
    for(let i=0;i<8;i++){
     const w=size*(1+Math.floor(rand()*4)),h=size*(1+Math.floor(rand()*3))
     a+=size*Math.round((rand()-.48)*3);b+=size*Math.round((rand()-.46)*2)
     for(const u of [-n,0,n])for(const v of [-n,0,n])ctx.fillRect(a+u,b+v,w,h)
    }
   }
  }else{
   const rim=ctx.createLinearGradient(0,0,0,n)
   for(const [p,c] of [[0,'#ffffff'],[.016,'#bab9b5'],[.052,'#ebedea'],[.81,'#d7d9d7'],[.975,'#c7c7c7'],[1,'#ffffff']])rim.addColorStop(p,c)
   ctx.fillStyle=rim;ctx.fillRect(0,0,n,n)
   for(let j=0;j<1100;j++){
    const x=rand()*n,y=rand()*n
    ctx.strokeStyle=j%3?'#2931352a':'#ffffff98';ctx.lineWidth=rand()*2
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+rand()*22,y+(rand()-.5)*8);ctx.stroke()
   }
  }
  const image=ctx.getImageData(0,0,n,n),a=image.data
  for(let i=0;i<a.length;i+=4){
   const grain=(rand()-.5)*(cloth?36:20)
   for(let j=0;j<3;j++)a[i+j]+=grain
  }
  ctx.putImageData(image,0,0)
 })
}
function updateOperatorSurface(m){
 const [kind,quality]=m.name.split('/')[1].split(':')
 const armor=surfaceSets.get('armor')
 if(kind==='plate'){
  if(armor&&!opScuff)opScuff=equipmentAlbedo(false)
  m.map=armor?opScuff:null;m.normalMap=armor?.normal||null;m.normalScale.setScalar(.29)
  m.roughnessMap=m.aoMap=m.metalnessMap=armor?.orm||null
  m.aoMapIntensity=.65
  if(armor&&Number(quality)<4&&wearMaterials.has(+quality))m.map=wearMaterials.get(+quality).map
 }
 if(kind==='cloth'||kind==='rubber'){
  if(armor&&kind==='cloth'&&!opCamouflage)opCamouflage=equipmentAlbedo(true)
  if(kind==='cloth')m.map=armor?opCamouflage:null
  if(armor&&!opWeave){
   const n=128,a=new Uint8Array(n*n*4)
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=4*(i+n*j),w=((i+j)&7)<4
    a[k]=128+Math.round((w?36:8)*Math.sin(j*Math.PI/2))
    a[k+1]=128+Math.round((w?8:36)*Math.cos(i*Math.PI/2))
    a[k+2]=247;a[k+3]=255
   }
   opWeave=new T.DataTexture(a,n,n);opWeave.wrapS=opWeave.wrapT=T.RepeatWrapping
   opWeave.generateMipmaps=true;opWeave.minFilter=T.LinearMipmapLinearFilter;opWeave.magFilter=T.LinearFilter
   opWeave.repeat.set(3,2);opWeave.needsUpdate=true
  }
  m.normalMap=armor?opWeave:null;m.normalScale.setScalar(kind==='cloth'?.68:.27)
 }
 m.needsUpdate=true
}
function operatorRig(){
 const root=new T.Group(),bones=[],joints={}
 function bone(name,parent,x,y,z){
  const n=new T.Bone()
  n.name=name;n.slot=bones.length;n.rest=opV(x,y,z);n.pos=n.rest.clone();n.rot=new T.Quaternion()
  n.position.copy(n.rest).sub(parent?.rest||opZero)
  ;(parent||root).add(n);joints[name]=n;bones.push(n)
  return n
 }
 const pelvis=bone('pelvis',null,0,operatorSize.hip,0)
 const spine=bone('spine',pelvis,0,1.116,0)
 const chest=bone('chest',spine,0,1.286,0)
 const neck=bone('neck',chest,0,1.526,0)
 const head=bone('head',neck,0,operatorSize.eye,-.016)
 const sides=[]
 for(const s of [-1,1]){
  const side=s<0?'L_':'R_'
  const clavicle=bone(side+'clavicle',chest,s*.08,1.455,0)
  const arm=bone(side+'upperArm',clavicle,s*.207,1.443,0)
  const fore=bone(side+'forearm',arm,s*.207,1.126,0)
  const hand=bone(side+'hand',fore,s*.207,.821,0)
  const thigh=bone(side+'thigh',pelvis,s*.102,operatorSize.hip,0)
  const shin=bone(side+'shin',thigh,s*.102,.506,0)
  const foot=bone(side+'foot',shin,s*.102,.079,0)
  sides.push({s,clavicle,arm,fore,hand,thigh,shin,foot})
 }
 root.updateMatrixWorld(true)
 if(bones.length!==operatorBoneCount)throw Error('Operator skin palette does not match the joint count')
 const skeleton=new T.Skeleton(bones)
 return {root,bones,joints,sides,skeleton,pelvis,spine,chest,neck,head}
}
// Each batch has one index buffer and one draw per finish. Cloth overlaps adjacent joints.
function operatorGeometry(g,skin,team,level,fp){
 const key=[skin,team,level,fp].join('/')
 if(suitLibrary.has(key))return suitLibrary.get(key)
 const [cloth,armor,webbing,boot,ochre,glassTint]=operatorPalettes[skin]
 const stripe=squads[team]?.armor??ochre
 const light=squads[team]?.armor??[0x8db1a4,0xc38953,0x91c9c1,0xb59566][skin]
 const lite=level>0,n=lite?7:14
 const bins=new Map(),matrix=new T.Matrix4(),normalMatrix=new T.Matrix3(),point=new T.Vector3(),normal=new T.Vector3(),tint=new T.Color()
 const cubePart=cube,bevel=armorPanel
 function add(b,kind,color,geo,x=0,y=0,z=0,w=1,h=1,d=1,rx=0,ry=0,rz=0,blend=null){
  if(lite)kind='simple'
  if(!bins.has(kind))bins.set(kind,{p:[],u:[],n:[],c:[],j:[],w:[],i:[]})
  const out=bins.get(kind),off=out.p.length/3,attr=geo.attributes
  tint.setHex(color)
  matrix.compose(opV(x,y,z).add(b.rest),opRot(rx,ry,rz),opV(w,h,d))
  normalMatrix.getNormalMatrix(matrix)
  for(let i=0;i<attr.position.count;i++){
   point.fromBufferAttribute(attr.position,i).applyMatrix4(matrix)
   normal.fromBufferAttribute(attr.normal,i).applyNormalMatrix(normalMatrix)
   out.p.push(point.x,point.y,point.z);out.n.push(normal.x,normal.y,normal.z)
   const u=attr.uv.getX(i),v=attr.uv.getY(i)
   out.u.push(u,v)
   const edge=kind==='plate'&&(v<.04||v>.96)
   const shade=(edge?1.18:1)*(.92+.08*normal.y)
   out.c.push(tint.r*shade,tint.g*shade,tint.b*shade)
   const weight=blend?.[0]?clamp((point.y-b.rest.y+blend[1])*blend[2],0,.47):0
   out.j.push(b.slot,blend?.[0]?.slot??0,0,0);out.w.push(1-weight,weight,0,0)
  }
  for(let i=0;i<(geo.index?.count||attr.position.count);i++)out.i.push(off+(geo.index?geo.index.getX(i):i))
 }
 function pad(b,k,c,x,y,z,w,h,d,rx=0,ry=0,rz=0,shape=null){
  add(b,k,c,shape||(lite||Math.min(w,h,d)<.012?cubePart:bevel),x,y,z,w,h,d,rx,ry,rz)
 }
 function form(b,k,c,rings,power=.84,sides=n,blend=null,wrinkle=0){
  const geo=sectionMesh(rings,sides,power),a=geo.attributes.position
  if(wrinkle){
   for(let i=0;i<a.count;i++){
    const j=Math.floor(i/(sides+1)),theta=i%(sides+1)*Math.PI*2/sides
    if(!j||j===rings.length-1)continue
    a.setY(i,a.getY(i)+wrinkle*Math.sin(theta*2+j*.81))
    const fold=1+wrinkle*4*Math.sin(theta*3+j*.83)
    a.setX(i,a.getX(i)*fold);a.setZ(i,a.getZ(i)*fold)
   }
   geo.computeVertexNormals()
  }
  add(b,k,c,geo,0,0,0,1,1,1,0,0,0,blend)
 }
 const {pelvis,spine,chest,neck,head}=g
 if(!fp){
  form(pelvis,'cloth',cloth,[[-.128,0,0],[-.108,.145,.096],[-.047,.173,.123],[.022,.181,.126],[.111,.148,.108],[.118,0,0]],.83,n,null,.006)
  form(spine,'cloth',cloth,[[-.135,.145,.097],[-.074,.159,.119],[-.025,.163,.114],[.031,.15,.111],[.099,.167,.112],[.235,.19,.102]],.83,n,[pelvis,.08,-6],.005)
  form(chest,'cloth',cloth,[[-.157,.15,.106],[-.062,.17,.12],[.047,.193,.126],[.134,.221,.112],[.18,.197,.09],[.221,.082,.067]],.82,n,[spine,.091,-6])
  form(neck,'rubber',webbing,[[-.064,.09,.081],[.008,.083,.086],[.102,.071,.074]],.91,n,[chest,.023,-8])
  form(chest,'cloth',webbing,[[-.169,.167,.132],[-.12,.176,.141],[.05,.184,.146],[.145,.169,.123],[.176,.097,.113]],.57)
  form(pelvis,'rubber',boot,[[.025,.178,.13],[.089,.175,.13]],.61)
  pad(pelvis,'plate',armor,0,.056,-.133,.096,.057,.021)
  pad(chest,'plate',armor,0,.02,-.138,.274,.261,.048,-.073)
  pad(chest,'plate',webbing,0,.053,.133,.281,.284,.078,.073)
  pad(chest,'cloth',cloth,0,-.013,.185,.25,.256,.093,.076)
  for(let s of [-1,1]){
   pad(chest,'cloth',webbing,s*.126,.131,-.061,.071,.198,.155,-.15,0,-s*.24)
   pad(chest,'cloth',armor,s*.113,.134,-.124,.068,.142,.037,.29,0,-s*.25)
   pad(chest,'cloth',stripe,s*.113,.136,-.146,.053,.016,.009,.29,0,-s*.25)
   pad(pelvis,'cloth',webbing,s*.158,.02,.031,.081,.128,.111)
   if(lite)continue
   pad(chest,'plate',boot,s*.132,.07,-.152,.06,.044,.024,-.1,0,-s*.17)
   for(let k=0;k<3;k++)pad(chest,'cloth',armor,s*.159,-.109+.055*k,-.045,.055,.024,.191)
   for(let i=0;i<3;i++)pad(pelvis,'rubber',armor,s*(.064+.034*i),.057,-.122+i*.01,.013,.067,.019,0,-s*.26)
   pad(pelvis,'cloth',cloth,s*.18,.026,.031,.053,.042,.125)
   pad(chest,'cloth',webbing,s*.074,.004,.237,.035,.25,.021)
   pad(chest,'plate',armor,s*.074,-.039,.253,.039,.037,.011)
  }
  for(let k=-1;k<=1;k++){
   pad(chest,'cloth',cloth,k*.084,-.093,-.159,.078,.143,.089,-.018,-k*.084)
   if(lite)continue
   pad(chest,'rubber',boot,k*.084,-.011,-.158,.063,.044,.059,0,-k*.084)
   pad(chest,'cloth',webbing,k*.084,-.061,-.19,.079,.062,.047,.18)
   pad(chest,'rubber',boot,k*.084,-.092,-.211,.022,.051,.01)
   pad(chest,'plate',armor,k*.084,-.098,-.22,.026,.015,.009)
   for(let i=0;i<2;i++)pad(chest,'cloth',armor,k*.084,-.122-i*.025,-.205,.069,.009,.008)
  }
  if(!lite){
   for(let k=0;k<3;k++)pad(chest,'rubber',webbing,0,.01+k*.026,-.168,.234,.015,.012)
   pad(chest,'rubber',boot,.01,.095,-.162,.125,.043,.01)
   for(let i=0;i<6;i++)pad(chest,'cloth',light,-.032+.015*i,.095,-.169,.009,.014+.006*(i%2),.005)
   pad(chest,'rubber',boot,-.16,.093,.108,.069,.229,.077)
   pad(chest,'rubber',boot,-.168,.271,.104,.01,.21,.01,0,0,.05,tube)
   pad(chest,'plate',armor,.12,.17,.058,.068,.049,.15)
   pad(chest,'plate',stripe,0,.052,.249,.115,.028,.012)
   for(let k=0;k<3;k++)pad(chest,'cloth',cloth,0,.007-.045*k,.241,.205,.023,.013)
  }
  // Wrap-around visor, recessed respirator and an overlapping ballistic shell.
  form(head,'rubber',boot,[[-.142,.044,.051,-.039],[-.116,.081,.087,-.027],[-.065,.098,.107,-.01],[.006,.102,.107,0],[.082,.084,.093],[.106,0,0]],.88)
  form(head,'lens',glassTint,[[-.055,.084,.061,-.06],[-.041,.103,.08,-.055],[-.006,.111,.091,-.051],[.038,.106,.085,-.05],[.049,.09,.076,-.049]],.72,lite?9:26)
  form(head,'plate',armor,[[-.059,.113,.067,.056],[-.003,.125,.1,.036],[.036,.128,.157,-.004],[.065,.123,.149,.004],[.104,.108,.122,.01],[.135,.071,.086,.009],[.149,.021,.025,.008],[.15,0,0]],.84,lite?9:24)
  pad(head,'plate',boot,0,.033,-.124,.211,.018,.063,.078)
  pad(head,'rubber',webbing,0,-.087,-.108,.132,.093,.07,-.23)
  if(!lite){
   pad(head,'plate',armor,0,-.084,-.133,.079,.074,.047,-.18)
   pad(head,'plate',boot,0,.077,-.143,.066,.059,.028,.24)
   pad(head,'plate',webbing,0,.079,-.157,.045,.036,.014,.24)
   if(skin===1){
    for(let i=0;i<3;i++)pad(head,'plate',stripe,(i-1)*.026,.129,-.069,.012,.014,.099,.46)
   }else if(skin===2){
    pad(head,'plate',armor,.104,.065,-.069,.061,.057,.105)
    pad(head,'lens',glassTint,.105,.065,-.128,.041,.018,.041,1.57,0,0,tube)
   }else if(skin===3){
    for(const s of [-1,1])pad(head,'plate',armor,s*.071,-.065,-.122,.053,.106,.037,.23,-s*.43,s*.45)
   }
   pad(head,'rubber',boot,-.112,-.071,-.076,.012,.014,.127,-.49,-.27)
   pad(head,'rubber',boot,-.085,-.102,-.135,.038,.023,.024,0,0,0,roundGeo)
   for(let i=-2;i<=2;i++)pad(head,'rubber',boot,i*.011,-.083,-.16,.006,.034,.008,-.15)
   for(const s of [-1,1]){
    pad(head,'plate',armor,s*.081,-.074,-.109,.042,.055,.063,-.15,s*.55)
    pad(head,'rubber',boot,s*.114,-.015,.009,.037,.118,.098,0,0,1.57,tube)
    pad(head,'plate',webbing,s*.121,-.015,.009,.084,.045,.084,0,0,1.57,tube)
    pad(head,'plate',stripe,s*.146,-.015,.009,.043,.006,.043,0,0,1.57,lockBolt)
    pad(head,'rubber',boot,s*.121,.054,.009,.018,.036,.157)
    for(let i=0;i<4;i++)pad(head,'plate',armor,s*.133,.055,.057-i*.029,.01,.025,.017)
    pad(head,'plate',webbing,s*.059,.129,-.009,.033,.015,.141,.04,0,s*.42)
    pad(head,'plate',stripe,s*.058,.105,-.099,.024,.011,.061,.55)
   }
  }
 }
for(const {s,thigh,shin,foot,arm,fore,hand} of g.sides){
  if(!fp){
   form(thigh,'cloth',cloth,[[-.462,.061,.067],[-.401,.078,.073],[-.357,.073,.085],[-.306,.083,.086],[-.23,.086,.102],[-.114,.09,.111],[-.025,.091,.106],[.024,.084,.093]],.83,n,[pelvis,.08,6],.008)
   form(shin,'cloth',cloth,[[-.374,.065,.069],[-.34,.073,.074],[-.3,.063,.071],[-.26,.072,.077],[-.196,.073,.081,.013],[-.115,.079,.084,.018],[-.057,.072,.079],[.012,.07,.07],[.052,.051,.056]],.9,n,[thigh,.064,5],.008)
   pad(thigh,'cloth',webbing,s*.077,-.211,.023,.068,.143,.133)
   pad(thigh,'cloth',armor,s*.097,-.165,.022,.038,.058,.14)
   pad(shin,'rubber',boot,0,-.015,-.057,.141,.184,.073)
   form(shin,'plate',armor,[[-.093,.037,.013,-.086],[-.064,.057,.024,-.085],[.016,.067,.034,-.083],[.055,.052,.025,-.075],[.061,.014,.011,-.073]],.65,lite?6:12)
   if(!lite){
    for(let i=0;i<2;i++){
     pad(thigh,'rubber',boot,0,-.282+i*.146,0,.183,.027,.206,0,0,0,tube)
     pad(shin,'rubber',webbing,0,-.06-i*.104,0,.16,.026,.188,0,0,0,tube)
     pad(shin,'rubber',boot,0,-.036+i*.042,-.112,.074,.011,.008)
    }
    pad(shin,'plate',webbing,0,-.159,-.071,.092,.13,.028,.09)
    pad(thigh,'plate',webbing,s*.116,-.209,.033,.014,.072,.034)
    pad(thigh,'plate',boot,s*.119,-.237,.033,.019,.018,.036)
   }
   form(foot,'rubber',boot,[[-.079,.066,.132,-.054],[-.049,.07,.139,-.055],[-.018,.069,.132,-.055],[.003,.068,.109,-.035],[.047,.063,.081,-.009],[.116,.061,.068],[.129,.048,.057]],.56)
   pad(foot,'rubber',0x171b1c,0,-.063,-.055,.142,.032,.282,0,0,0,backPlate)
   if(!lite){
    pad(foot,'rubber',webbing,0,-.027,-.139,.125,.061,.108,.13)
    for(let i=0;i<5;i++){
     pad(foot,'cloth',armor,0,.009+.019*i,-.112+.01*i,.074,.009,.012,-.2,0,i%2?.12:-.12)
     pad(foot,'rubber',boot,0,-.065,-.163+.054*i,.144,.024,.021)
    }
   }
  }
  form(arm,'cloth',cloth,[[-.347,.045,.052],[-.307,.057,.063],[-.256,.055,.061],[-.214,.062,.063],[-.158,.065,.071],[-.073,.078,.084],[.007,.079,.074],[.05,.043,.048],[.054,0,0]],.95,n,null,.006)
  form(fore,'cloth',cloth,[[-.297,.043,.042],[-.258,.051,.047],[-.229,.045,.049],[-.181,.052,.054],[-.142,.058,.063],[-.104,.057,.061],[-.052,.062,.065],[.004,.056,.055],[.025,.021,.022]],.93,n,[arm,.066,5.6],.004)
  form(arm,'plate',armor,[[-.112,.083,.086],[-.091,.089,.1],[-.027,.1,.104],[.02,.095,.099],[.055,.075,.079],[.071,.031,.048],[.072,0,0]],.68,lite?7:16)
  pad(arm,'cloth',webbing,s*.043,-.166,.007,.066,.103,.119)
  pad(arm,'plate',stripe,s*.096,-.027,.001,.012,.032,.157,0,0,s*.14)
  pad(fore,'rubber',boot,0,-.258,0,.104,.057,.099,0,0,0,tube)
  pad(fore,'plate',webbing,s*.031,-.145,0,.07,.146,.094)
  if(!lite){
   pad(arm,'rubber',boot,s*.101,-.025,0,.011,.058,.094)
   pad(arm,'plate',stripe,s*.109,-.026,0,.009,.038,.072)
   for(let i=0;i<3;i++)pad(arm,'rubber',boot,s*.116,-.026,-.019+i*.019,.004,.031,.006,-.34)
   pad(arm,'plate',webbing,s*.094,-.067,0,.021,.026,.133,0,0,s*.14)
   pad(arm,'rubber',boot,s*.079,-.162,0,.011,.069,.093)
   for(let j=0;j<3;j++)pad(arm,'cloth',light,s*.087,-.18+j*.017,-.006,.008,.009,.047,.29)
   pad(fore,'plate',armor,s*.055,-.141,0,.037,.113,.087)
   for(let j=0;j<3;j++)pad(fore,'rubber',boot,s*.074,-.117-j*.024,-.004,.007,.009,.058,-.29)
   pad(fore,'rubber',boot,0,-.017,.043,.106,.102,.069)
   pad(fore,'plate',stripe,0,-.239,0,.107,.008,.102,0,0,0,tube)
  }
  // Wrist origin at the cuff. Four segmented fingers curl toward the grip.
  pad(hand,'rubber',boot,0,-.003,-.039,.061,.092,.107,.06)
  pad(hand,'plate',webbing,s*.029,-.006,-.047,.019,.077,.064)
  if(lite){
   pad(hand,'rubber',boot,-s*.017,-.004,-.101,.079,.086,.049)
  }else{
   for(let i=0;i<4;i++){
    const y=.033-i*.022,length=[.045,.047,.043,.035][i],trigger=s>0&&i===0
    pad(hand,'plate',webbing,s*.022,y,-.079,.035,.021,.029,0,0,0,roundGeo)
    pad(hand,'rubber',boot,.01*s,y,-.081-length*.42,.023,.021,length,0,trigger?0:s*.34)
    pad(hand,'rubber',boot,-.012*s,y,-.081-length,.04,.02,.023,0,-s*.26)
    pad(hand,'rubber',webbing,-s*.033,y,-.072-length,.019,.019,.026,0,-s*.21)
    pad(hand,'rubber',boot,-s*.038,y,-.059-length,.018,.018,.019,0,0,0,roundGeo)
   }
   pad(hand,'rubber',webbing,-s*.024,.037,-.031,.066,.029,.031,0,-s*.37)
   pad(hand,'rubber',boot,-s*.051,.031,-.057,.027,.027,.053,.31)
   pad(hand,'rubber',webbing,0,0,.008,.086,.092,.043)
  }
 }
 const result=[]
 for(const [kind,b] of bins){
  const geo=new T.BufferGeometry()
  for(const [name,arr,size] of [['position',b.p,3],['normal',b.n,3],['uv',b.u,2],['color',b.c,3],['skinWeight',b.w,4]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,size))
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(b.j,4));geo.setIndex(b.i)
  result.push({geo,kind})
 }
 suitLibrary.set(key,result)
 return result
}
function operatorLayer(g,level,fp=false){
 const model=group(g.root)
 const geo=operatorGeometry(g,g.skin,g.team,level,fp)
 for(const part of geo){
  const mesh=new T.SkinnedMesh(part.geo,operatorMaterial(part.kind,g.skin?g.quality:4))
  mesh.bind(g.skeleton,new T.Matrix4())
  mesh.boundingSphere=new T.Sphere(opV(0,fp?0:.89,0),fp?2:2.1)
  mesh.castShadow=!fp&&part.kind!=='lens';mesh.receiveShadow=!fp
  mesh.userData.operator=true;model.add(mesh)
 }
 return model
}
const remoteSuits=new Map()
function farPilot(g){
 const key=g.skin+':'+g.team
 if(!remoteSuits.has(key)){
  const [cloth,armor,webbing,boot,accent]=operatorPalettes[g.skin],trim=squads[g.team]?.armor??accent
  const body=new T.Group(),leg=new T.Group()
  part(body,0,.243,0,.37,.571,.265,cloth,armorPanel)
  part(body,0,.364,-.053,.404,.337,.262,armor,armorPanel)
  part(body,0,.587,0,.152,.184,.164,webbing)
  part(body,0,.731,-.028,.24,.253,.251,armor,ridgeStone)
  part(body,0,.728,-.14,.2,.08,.096,boot)
  part(body,0,.012,0,.345,.148,.22,webbing)
  for(const s of [-1,1]){
   part(body,s*.223,.403,-.045,.152,.208,.184,trim,rockGeo)
   part(body,s*.169,.311,-.163,.111,.134,.372,cloth)
  }
  part(leg,0,-.227,0,.159,.452,.185,cloth)
  part(leg,0,-.633,0,.13,.384,.153,cloth)
  part(leg,0,-.46,-.064,.134,.14,.118,armor)
  part(leg,0,-.867,-.053,.141,.153,.275,boot)
  for(const m of [body,leg])mergeParts(m)
  remoteSuits.set(key,{body,leg})
 }
 const {body,leg}=remoteSuits.get(key)
 g.lod=group(g.root);g.lodBody=body.clone();g.lod.add(g.lodBody)
 g.lodGun=part(g.lodBody,.063,.465,-.374,.094,.112,.56,metal)
 g.lodLegs=g.sides.map(()=>{const l=leg.clone();g.lod.add(l);return l})
}
function trooper(index,skin=0,team=-1,parent=scene,quality=4,remote=false){
 skin=validSkin(skin)
 const g=operatorRig()
 Object.assign(g,{index,skin,team,quality,held:0,duck:0,phase:0,walk:0,run:0,hit:0,recoil:0,swap:0,air:0,land:0,level:0})
 g.body=remote?null:operatorLayer(g,0);g.legs=g.sides.map(l=>({leg:l.thigh,calf:l.shin}))
 g.footprint=shadow(g.root,0,0,1.42,.96)
 g.gun=group(g.root);g.gun.add(armory[0].clone())
 g.flare=glow(g.gun,0,0,-barrels[0]-.17,1.23,0xff9623);g.flare.visible=false
 g.guard=new T.Mesh(roundGeo,guardMaterial);g.guard.visible=false;g.root.add(g.guard)
 g.marker=team>=0?part(g.root,0,2.1,0,.245,.21,.245,squads[team].color,cone):null
 if(g.marker)g.marker.rotation.x=Math.PI
 parent.add(g.root)
 if(!remote)poseOperator(g,0,.016,null,0,true)
 return g
}
