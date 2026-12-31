const visualPresets=[
 {textureQuality:0,shaders:0,shadows:0,drawRange:40,shafts:false,rayStrength:45,bloom:false,shotFx:false,grade:false,motionBlur:false,motionStrength:0,dof:false,gi:false,ssr:false,autoExposure:false,smokeFx:false},
 {textureQuality:1,shaders:1,shadows:1,drawRange:70,shafts:false,rayStrength:55,bloom:false,shotFx:true,grade:true,motionBlur:false,motionStrength:27,dof:true,gi:false,ssr:false,autoExposure:false,smokeFx:false},
 {textureQuality:2,shaders:2,shadows:2,drawRange:105,shafts:true,rayStrength:65,bloom:true,shotFx:true,grade:true,motionBlur:true,motionStrength:38,dof:true,gi:true,ssr:false,autoExposure:true,smokeFx:true},
 {textureQuality:3,shaders:2,shadows:3,drawRange:160,shafts:true,rayStrength:88,bloom:true,shotFx:true,grade:true,motionBlur:true,motionStrength:55,dof:true,gi:true,ssr:true,autoExposure:true,smokeFx:true}
]
const visuals={...visualPresets[graphics],renderScale:100,quality:0,performance540:false}
const visualPreferences={...visuals}
const shaderFeatures=['motionBlur','ssr','gi','dof','autoExposure','shafts','smokeFx']
function graphicPage(showGraphics){
 $('soundPage').hidden=true;$('soundTab').setAttribute('aria-pressed','false')
 $('controlPage').hidden=showGraphics;$('graphicPage').hidden=!showGraphics
 $('graphicTab').setAttribute('aria-pressed',String(showGraphics))
 $('controlTab').setAttribute('aria-pressed',String(!showGraphics))
 $('settings').scrollTop=0
}
function openGraphics(){show('settings');graphicPage(true)}
$('graphicTab').onclick=()=>graphicPage(true)
$('controlTab').onclick=()=>graphicPage(false)
$('soundTab').onclick=()=>{
 graphicPage(false);$('controlPage').hidden=true;$('soundPage').hidden=false
 $('controlTab').setAttribute('aria-pressed','false');$('soundTab').setAttribute('aria-pressed','true')
}
$('options').onclick=$('roomSettings').onclick=openGraphics
function updateReadout(){
 $('scaleOut').value=visuals.renderScale+'%'
 $('distanceOut').value=visuals.drawRange+' м'
 $('strengthOut').value=visuals.rayStrength+'%'
 $('blurOut').value=visuals.motionStrength+'%'
 $('rayStrength').disabled=!visuals.shafts
 $('motionStrength').disabled=!visuals.motionBlur
}
function configureGraphics(){
 const effects=visuals.shaders>0&&(!xrActive||Number($('xrScale').value)>.75)
 sky.material=effects?sunset:baseSky
 planet.material=effects?atmosphere:basePlanet
 ground.material=effects?deck:baseGround
 sunset.uniforms.layers.value=visuals.shaders===2&&!xrActive?5:2
 sparks.visible=!xrActive&&visuals.shaders===2
 keyLight.castShadow=renderer.shadowMap.enabled=!xrActive&&visuals.shadows>0
 const n=Math.min(renderer.capabilities.maxTextureSize,[512,1024,2048,touch?2048:4096][visuals.shadows])
 if(keyLight.shadow.mapSize.x!==n||!renderer.shadowMap.enabled){
  keyLight.shadow.map?.dispose();keyLight.shadow.map=null
  keyLight.shadow.mapSize.set(n,n)
 }
 keyLight.shadow.radius=visuals.shadows===3?2.6:1.55
 renderer.shadowMap.needsUpdate=true
 terrain.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),[1,2,4,8][visuals.textureQuality]);terrain.needsUpdate=true
 contact.visible=visuals.shadows>0
 for(const material of [alloy,suitMetal]){
  material.map=effects?brushed:null
  material.userData.high=!xrActive&&visuals.shaders===2
 }
 updatePBR(effects?Math.min(visuals.textureQuality,xrActive?1:3):0)
 scene.environment=effects&&visuals.shaders===2&&!xrActive?skyReflection():null
 hemisphereProbe.visible=effects&&visuals.gi&&!xrActive
 scene.fog.density=.0058+(160-visuals.drawRange)*.000041
 if(!visuals.shotFx)for(const l of tracers)l.visible=false
 releasePasses();updateReadout();resize()
}
function restoreField(id,value){
 const field=$(id)
 if(field.type==='checkbox')field.checked=value===true
 else{
  field.value=String(value)
  if(!field.value)field.value=String(visuals[id])
 }
 return field.type==='checkbox'?field.checked:Number(field.value)
}
function commitVisuals(){
 save('preset',graphics);save('quality',String(visualPreferences.quality));save('visuals3',visualPreferences)
}
function refreshPreferences(){
 const eco=visualPreferences.performance540
 Object.assign(visuals,visualPreferences)
 if(eco)Object.assign(visuals,visualPresets[0],{quality:540,renderScale:100,performance540:true})
 if(!visuals.shaders)for(const key of shaderFeatures)visuals[key]=false
 $('preset').value=String(eco?0:graphics);$('preset').disabled=eco
 for(const [id,value] of Object.entries(visuals)){
  restoreField(id,value)
  $(id).disabled=(eco&&id!=='performance540')||(!visuals.shaders&&shaderFeatures.includes(id))
 }
 updateReadout()
}
function choosePreset(level){
 graphics=level
 Object.assign(visualPreferences,visualPresets[level],{performance540:false})
 refreshPreferences();commitVisuals();configureGraphics()
}
$('preset').onchange=()=>choosePreset(Number($('preset').value))
const savedVisuals=read('visuals3',{})||{}
for(const id of Object.keys(visuals)){
 const field=$(id),fallback=id==='quality'?read('quality','0'):id==='shaders'&&!read('shaders',true)?0:visuals[id]
 visualPreferences[id]=restoreField(id,savedVisuals[id]??fallback)
 const change=()=>{
  const value=field.type==='checkbox'?field.checked:Number(field.value)
  if(visualPreferences[id]===value)return
  visualPreferences[id]=value
  refreshPreferences();commitVisuals()
  if(['shaders','shadows','textureQuality','performance540','gi'].includes(id))configureGraphics()
  else if(['quality','renderScale'].includes(id)){lastMotionTime=0;resize()}
  else if(id==='drawRange')scene.fog.density=.0058+(160-visuals.drawRange)*.000041
  else if(id==='shotFx'&&!value)for(const l of tracers)l.visible=false
  else if(field.type==='checkbox')releasePasses()
 }
 if(field.type==='range')field.oninput=change
 field.onchange=change
}
refreshPreferences()
const hemisphereProbe=new T.LightProbe()
hemisphereProbe.sh.coefficients[0].set(.87,.86,1.04)
hemisphereProbe.sh.coefficients[1].set(-.069,.106,.30)
hemisphereProbe.sh.coefficients[3].set(.16,.064,-.048)
hemisphereProbe.intensity=.78
scene.add(hemisphereProbe,keyLight.target)
let reflectedSky=null
function skyReflection(){
 if(reflectedSky)return reflectedSky
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.canvas.width=512;ctx.canvas.height=256
 const g=ctx.createLinearGradient(0,0,0,256)
 for(const [offset,value] of [[0,'#1a3959'],[.22,'#708fc1'],[.41,'#fed2ad'],[.5,'#ffb381'],[.53,'#754840'],[.77,'#392c32'],[1,'#160e16']])g.addColorStop(offset,value)
 ctx.fillStyle=g;ctx.fillRect(0,0,512,256)
 for(let i=0;i<24;i++){
  const h=7+(i*19)%28
  ctx.fillStyle='#192330';ctx.fillRect(i*22,134-h,16,h+14)
  ctx.fillStyle=i%2?'#fb8143':'#83e3ff';ctx.fillRect(i*22,136-h,16,2)
 }
 ctx.fillStyle='#fff9e2';ctx.fillRect(73,52,15,32)
 const texture=new T.CanvasTexture(ctx.canvas)
 texture.mapping=T.EquirectangularReflectionMapping;texture.colorSpace=T.SRGBColorSpace
 return reflectedSky=texture
}
