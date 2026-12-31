// GPU-only post pipeline. HUD, reticles and scope masks are DOM siblings of the canvas.
renderer.info.autoReset=false
const postCamera=new T.OrthographicCamera(-1,1,1,-1,0,1)
const postVS='varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
const cinemaUniforms=Object.fromEntries(Object.entries({
 picture:null,zBuffer:null,lightMap:null,velocity:null,indirect:null,exposureMap:null,
 sun:new T.Vector2(),unit:new T.Vector2(),texel:new T.Vector2(),aspectRatio:1,
 strength:0,glare:0,gradeMix:0,samples:12,blurLevel:0,focus:0,autoLight:0,adapt:0,frameScale:0,
 previousVP:new T.Matrix4(),inverseVP:new T.Matrix4(),proj:new T.Matrix4(),inverseProj:new T.Matrix4(),
 bounce:0,reflections:0,shock:new T.Vector4(),qualityPass:0,clockTime:0
}).map(([key,value])=>[key,{value}]))
const cinemaCommon=`
varying vec2 coord;
uniform sampler2D picture,zBuffer,lightMap,velocity,indirect,exposureMap;
uniform vec2 sun,unit,texel;
uniform float aspectRatio,strength,glare,gradeMix,blurLevel,focus,autoLight,adapt,frameScale,bounce,reflections,qualityPass,clockTime;
uniform int samples;
uniform mat4 previousVP,inverseVP,proj,inverseProj;
uniform vec4 shock;
float distanceAt(vec2 uv){
 float z=texture2D(zBuffer,uv).r;
 return .04*420./max(.04,420.-z*(420.-.04));
}
vec3 atView(vec2 uv){
 vec4 p=inverseProj*vec4(uv*2.-1.,texture2D(zBuffer,uv).r*2.-1.,1.);
 return p.xyz/p.w;
}
float luminance(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float noiseScreen(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
float screenEdge(vec2 p){return smoothstep(0.,.07,min(min(p.x,p.y),min(1.-p.x,1.-p.y)));}
`
function screenShader(fragment){
 return new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:cinemaUniforms,vertexShader:postVS,fragmentShader:cinemaCommon+fragment})
}
const lightPass=screenShader(`
vec3 pickLight(vec2 uv){
 vec3 c=texture2D(picture,uv).rgb;
 return min(vec3(3.),c)*smoothstep(.59,1.08,max(max(c.r,c.g),c.b));
}
void main(){
 vec3 bloom=vec3(0.);
 if(glare>0.){
  vec2 d=unit*.4;
  bloom=.25*(pickLight(coord+d)+pickLight(coord-d)+pickLight(coord+vec2(-d.x,d.y))+pickLight(coord+vec2(d.x,-d.y)));
 }
 float rays=0.;
 if(strength>0.){
  vec2 towards=sun-coord;
  float r=length(towards*vec2(aspectRatio,1.));
  vec2 stride=towards/float(samples);
  vec2 p=coord+stride*noiseScreen(gl_FragCoord.xy);
  float transmittance=1.;
  for(int i=0;i<28;i++){
   if(i>=samples)break;
   float z=texture2D(zBuffer,p).r;
   float sky=step(.999997,z);
   float haze=smoothstep(.22,.74,luminance(texture2D(picture,p).rgb));
   float density=.83+.17*sin(p.x*54.+p.y*23.+clockTime*.32);
   rays+=transmittance*sky*(.4+.6*haze)*density;
   transmittance*=mix(.86,.988,sky);
   p+=stride;
  }
  rays=rays/float(samples)*exp(-r*2.9)*smoothstep(.65,13.,distanceAt(coord));
 }
 gl_FragColor=vec4(bloom,rays);
}`)
const cameraVelocity=screenShader(`
void main(){
 float z=texture2D(zBuffer,coord).r;
 vec4 old=previousVP*inverseVP*vec4(coord*2.-1.,z*2.-1.,1.);
 vec2 v=old.w>.00001?(coord-.5-.5*old.xy/old.w)*frameScale:vec2(0.);
 vec2 blast=coord-shock.xy;
 float radius=length(blast*vec2(aspectRatio,1.));
 if(shock.w>0.)v+=blast*shock.w*exp(-abs(radius-shock.z)*22.);
 gl_FragColor=vec4(clamp(v*6.+.5,0.,1.),0.,1.);
}`)
const radiancePass=screenShader(`
void main(){
 vec3 p=atView(coord);
 if(-p.z>110.||-p.z<.6){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 dx=atView(coord+vec2(texel.x,0.))-p;
 vec3 dy=atView(coord+vec2(0.,texel.y))-p;
 vec3 normal=normalize(cross(dx,dy)+vec3(0.,0.,1.e-10));
 vec3 result=vec3(0.);
 float ao=0.;
 float seed=noiseScreen(gl_FragCoord.xy)*6.283185;
 if(bounce>0.){
  vec2 axis=vec2(cos(seed),sin(seed));
  float reach=clamp(1.7/(-p.z),.012,.11);
  for(int i=0;i<8;i++){
   vec2 q=coord+axis*vec2(1./aspectRatio,1.)*reach*(.1+.125*float(i));
   vec3 d=atView(q)-p;
   float weight=max(0.,dot(normal,normalize(d+vec3(1.e-5)))-.08)/(1.+dot(d,d)*.38);
   result+=min(texture2D(picture,q).rgb,vec3(1.5))*weight*.094;
   ao+=weight*.082;
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
  }
 }
 if(reflections>0.){
  vec3 ray=reflect(normalize(p),normal);
  float fres=pow(1.-clamp(dot(-normalize(p),normal),0.,1.),2.);
  float gloss=mix(.17,1.,smoothstep(.72,.93,normal.y));
  if(ray.z<.14&&fres*gloss>.018){
   float advance=.13+seed*.013;
   for(int i=0;i<24;i++){
    if(i>13&&qualityPass<.5)break;
    vec3 march=p+normal*.05+ray*advance;
    vec4 clip=proj*vec4(march,1.);
    vec2 uv=clip.xy/clip.w*.5+.5;
    float fade=screenEdge(uv);
    if(fade<=0.||clip.w<=0.)break;
    float dz=-march.z-distanceAt(uv);
    if(dz>.015&&dz<.13+advance*.14&&advance>.19){
     result+=gloss*fade*(.04+fres*.33)*min(vec3(1.7),texture2D(picture,uv).rgb)*(1.-smoothstep(6.,22.,advance));break;
    }
    advance=advance*1.22+.108;
   }
  }
 }
 gl_FragColor=vec4(result,1.-clamp(ao,0.,.39));
}`)
// Denoise at the reduced working resolution. Reject taps on the far side of a silhouette.
const indirectFilter=screenShader(`
void main(){
 float z=distanceAt(coord);
 vec4 sum=texture2D(indirect,coord)*1.5;
 float norm=1.5;
 if(z<110.&&z>.6){
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){
   if(i==0&&j==0)continue;
   vec2 tap=coord+vec2(float(i),float(j))*unit;
   float ratio=abs(distanceAt(tap)-z)/max(z,1.);
   float k=(1.-smoothstep(.018,.11,ratio))*(i*j==0?1.:.65);
   sum+=texture2D(indirect,tap)*k;
   norm+=k;
  }
 }
 gl_FragColor=sum/norm;
}`)
const meterPass=screenShader(`
void main(){
 float lum=0.;
 for(int i=0;i<5;i++)for(int j=0;j<5;j++){
  vec2 uv=(vec2(float(i),float(j))+.5)*.16+.1;
  lum+=log(.018+luminance(texture2D(picture,uv).rgb));
 }
 float target=clamp(.24/exp(lum*.04),.66,1.65);
 float previous=texture2D(exposureMap,vec2(.5)).r*2.;
 float e=mix(previous,target,adapt);
 gl_FragColor=vec4(.5*e,0.,0.,1.);
}`)
const colourPass=screenShader(`
vec3 smoothEdges(vec3 rgb){
 vec2 stepX=vec2(texel.x,0.),stepY=vec2(0.,texel.y);
 float up=luminance(texture2D(picture,coord+stepY).rgb);
 float dn=luminance(texture2D(picture,coord-stepY).rgb);
 float rt=luminance(texture2D(picture,coord+stepX).rgb);
 float lt=luminance(texture2D(picture,coord-stepX).rgb);
 float low=min(min(up,dn),min(lt,rt)),high=max(max(up,dn),max(lt,rt));
 if(high-low<max(.032,high*.17))return rgb;
 vec2 dir=vec2(up-dn,lt-rt);
 dir*=texel*(.68/max(.0001,max(abs(dir.x),abs(dir.y))));
 vec3 along=.5*(texture2D(picture,coord+dir).rgb+texture2D(picture,coord-dir).rgb);
 return mix(rgb,along,.57);
}
void main(){
 vec3 c=texture2D(picture,coord).rgb;
 if(qualityPass>.5)c=smoothEdges(c);
 if(blurLevel>0.||focus>0.){
  float distance=distanceAt(coord);
  vec2 v=vec2(0.);
  if(blurLevel>0.){
   v=texture2D(velocity,coord).rg*2.-1.;
   v=sign(v)*max(abs(v)-.004,vec2(0.))*blurLevel/12.;
   v*=min(1.,38./max(.01,length(v/texel)));
   v*=smoothstep(.25,1.25,distance);
  }
  float radius=0.;
  if(focus>0.){
   float center=distanceAt(vec2(.5));
   float coc=smoothstep(.08,.63,(distance-center)/max(1.,distance));
   radius=focus*coc*4.6*smoothstep(.032,.15,length((coord-.5)*vec2(aspectRatio,1.)));
  }
  if(length(v/texel)+radius>.48){
   float weight=1.;
   float jitter=noiseScreen(gl_FragCoord.xy);
   vec2 axis=vec2(cos(jitter*6.28),sin(jitter*6.28));
   int taps=qualityPass>.5?12:7;
   for(int i=0;i<12;i++){
    if(i>=taps)break;
    float s=(float(i)+jitter)/float(taps);
    vec2 uv=coord-v*(s-.23)+axis*texel*radius*sqrt(s);
    float z=distanceAt(uv);
    float k=(1.-smoothstep(.025,.18,abs(z-distance)/max(distance,.2)))*(1.-.44*s);
    c+=texture2D(picture,uv).rgb*k;weight+=k;
    axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
   }
   c/=weight;
  }
 }
 if(bounce+reflections>0.){
  vec4 light=texture2D(indirect,coord);
  c=c*light.a+light.rgb;
 }
 if(strength+glare>0.){
  vec2 d=unit*1.32;
  vec4 lit=.20*texture2D(lightMap,coord);
  lit+=.12*(texture2D(lightMap,coord+vec2(d.x,0.))+texture2D(lightMap,coord-vec2(d.x,0.))+
   texture2D(lightMap,coord+vec2(0.,d.y))+texture2D(lightMap,coord-vec2(0.,d.y)));
  lit+=.08*(texture2D(lightMap,coord+d)+texture2D(lightMap,coord-d)+
   texture2D(lightMap,coord+vec2(-d.x,d.y))+texture2D(lightMap,coord+vec2(d.x,-d.y)));
  c+=glare*lit.rgb+strength*lit.a*vec3(.78,.41,.19);
 }
 if(autoLight>0.)c*=2.*texture2D(exposureMap,vec2(.5)).r;
 if(gradeMix>0.){
  c=mix(vec3(luminance(c)),c,1.085);
  c=c*vec3(1.045,1.024,1.032)+vec3(.003,.007,.012)*(1.-smoothstep(.03,.34,luminance(c)));
  c*=1.-.14*smoothstep(.12,.55,dot(coord-.5,coord-.5));
 }
 c=max(vec3(0.),c);
 vec3 over=max(c-.68,vec3(0.));
 c=min(c,vec3(.68))+.32*over/(over+.32);
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`)
// Dynamic rigid parts use their last world matrix. All static surfaces use depth reprojection.
const velocityStage=new T.Scene(),motionHistory=new WeakMap(),motionVP=new T.Matrix4(),motionEye=new T.Vector3(),motionFacing=new T.Quaternion()
const motionFrustum=new T.Frustum()
const movingMaterial=new T.ShaderMaterial({
 uniforms:{before:{value:new T.Matrix4()},zBuffer:cinemaUniforms.zBuffer,frameScale:cinemaUniforms.frameScale},
 vertexShader:`
 uniform mat4 before;
 varying vec4 oldClip,newClip;
 void main(){
  oldClip=before*vec4(position,1.);
  newClip=projectionMatrix*modelViewMatrix*vec4(position,1.);
  gl_Position=newClip;
 }`,
 fragmentShader:`
 varying vec4 oldClip,newClip;
 uniform sampler2D zBuffer;
 uniform float frameScale;
 void main(){
  vec2 uv=newClip.xy/newClip.w*.5+.5;
  float z=texture2D(zBuffer,uv).r;
  if(gl_FragCoord.z-z>.000006+(1.-z)*.016)discard;
  vec2 delta=oldClip.w>.01?(uv-.5-.5*oldClip.xy/oldClip.w)*frameScale:vec2(0.);
  gl_FragColor=vec4(clamp(delta*6.+.5,0.,1.),1.,1.);
 }`
})
// The bind transform of an operator is identity. Skeleton matrices include its world transform.
const skinVelocity=new T.ShaderMaterial({
 uniforms:{previousPose:{value:null},pose:{value:null},previousVP:cinemaUniforms.previousVP,zBuffer:cinemaUniforms.zBuffer,frameScale:cinemaUniforms.frameScale},
 vertexShader:`
 attribute vec4 skinIndex,skinWeight;
 uniform mat4 previousPose[${operatorBoneCount}],pose[${operatorBoneCount}],previousVP;
 varying vec4 oldClip,newClip;
 void main(){
  int a=int(skinIndex.x),b=int(skinIndex.y);
  vec4 v=vec4(position,1.);
  oldClip=previousVP*((previousPose[a]*skinWeight.x+previousPose[b]*skinWeight.y)*v);
  newClip=projectionMatrix*viewMatrix*((pose[a]*skinWeight.x+pose[b]*skinWeight.y)*v);
  gl_Position=newClip;
 }`,
 fragmentShader:movingMaterial.fragmentShader
})
const poseHistory=new WeakMap()
function copyPoseVelocity(o){
 const sk=o.skeleton
 let h=poseHistory.get(sk)
 if(!h){
  h={previous:new Float32Array(16*operatorBoneCount),current:new Float32Array(16*operatorBoneCount),frame:-1}
  poseHistory.set(sk,h)
 }
 if(h.frame!==motionFrame){
  h.valid=h.frame===motionFrame-1&&cinemaUniforms.frameScale.value>0
  const tmp=h.previous;h.previous=h.current;h.current=tmp
  h.current.set(sk.boneMatrices.subarray(0,h.current.length));h.frame=motionFrame
 }
 if(!h.valid)return
 let proxy=motionHistory.get(o)
 if(!proxy){
  proxy=new T.Mesh(o.geometry,skinVelocity);proxy.frustumCulled=false
  proxy.onBeforeRender=()=>{
   skinVelocity.uniforms.previousPose.value=h.previous;skinVelocity.uniforms.pose.value=h.current
   skinVelocity.uniformsNeedUpdate=true
  }
  motionHistory.set(o,proxy)
 }
 velocityStage.add(proxy)
}
let motionFrame=0,motionDraws=0,lastMotionTime=0,lastMotionCut='',lastMotionFov=0
function copyMotion(o){
 if(!o.isMesh||o.material.transparent||o.isInstancedMesh||!motionFrustum.intersectsObject(o))return
 if(o.isSkinnedMesh){if(o.userData.operator)copyPoseVelocity(o);return}
 let track=motionHistory.get(o)
 if(!track){
  const proxy=new T.Mesh(o.geometry,movingMaterial)
  proxy.matrixAutoUpdate=false
  track={proxy,last:new T.Matrix4(),before:new T.Matrix4(),frame:-1}
  proxy.onBeforeRender=()=>{
   movingMaterial.uniforms.before.value=track.before
   movingMaterial.uniformsNeedUpdate=true
  }
  motionHistory.set(o,track)
 }
 const a=track.last.elements,b=o.matrixWorld.elements
 if(track.frame===motionFrame-1&&cinemaUniforms.frameScale.value&&!track.last.equals(o.matrixWorld)&&Math.abs(a[12]-b[12])<6&&Math.abs(a[13]-b[13])<6&&Math.abs(a[14]-b[14])<6){
  track.before.multiplyMatrices(cinemaUniforms.previousVP.value,track.last)
  track.proxy.matrix.copy(o.matrixWorld);track.proxy.matrixWorldNeedsUpdate=true
  velocityStage.add(track.proxy)
 }
 track.last.copy(o.matrixWorld);track.frame=motionFrame
}
function drawMotion(t,target,w,h){
 const u=cinemaUniforms
 motionFrame++
 motionVP.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 motionFrustum.setFromProjectionMatrix(motionVP)
 const cut=(state?.round||'menu')+'|'+(me?.life||0)+'|'+exhaust.visible+'|'+w+'x'+h
 const dt=t-lastMotionTime
 const stable=lastMotionTime>0&&cut===lastMotionCut&&dt>0&&dt<220&&camera.position.distanceToSquared(motionEye)<64&&
   Math.abs(camera.quaternion.dot(motionFacing))>.80&&Math.abs(camera.fov-lastMotionFov)<9
 u.frameScale.value=stable?clamp(16.667/dt,.1,2.1):0
 u.inverseVP.value.copy(motionVP).invert()
 u.shock.value.set(0,0,0,0)
 if(stable&&visuals.shotFx){
  for(const f of impacts)if(f.power>2&&f.root.visible&&t-f.start<340){
   const b=projectedBlast.copy(f.root.position).project(camera)
   const phase=(t-f.start)/340
   if(b.z<1&&b.z>0)u.shock.value.set(b.x*.5+.5,b.y*.5+.5,.42*phase,.22*(1-phase))
  }
 }
 fullscreenPass(cameraVelocity,target)
 mascot.root.traverseVisible(copyMotion);rig.traverseVisible(copyMotion);exhaust.traverseVisible(copyMotion)
 viewArms.root.traverseVisible(copyMotion)
 for(const a of actors.values())a.root.traverseVisible(copyMotion)
 for(const g of grenades)g.traverseVisible(copyMotion)
 for(const f of flags)f.banner.traverseVisible(copyMotion)
 for(const root of lootModels.values())root.traverseVisible(copyMotion)
 motionDraws=velocityStage.children.length
 if(motionDraws){
  const clear=renderer.autoClear
  renderer.autoClear=false
  try{renderer.render(velocityStage,camera)}finally{renderer.autoClear=clear;velocityStage.clear()}
 }
 u.previousVP.value.copy(motionVP);motionEye.copy(camera.position);motionFacing.copy(camera.quaternion)
 lastMotionCut=cut;lastMotionTime=t;lastMotionFov=camera.fov
}
const quad=new T.Mesh(new T.PlaneGeometry(2,2),colourPass),sunDir=new T.Vector3(-.44,.28,-1).normalize()
const projectedSun=new T.Vector3(),projectedBlast=new T.Vector3()
quad.frustumCulled=false
const screenTargets=new Map()
function renderBuffer(name,width,height,options={}){
 let target=screenTargets.get(name)
 if(!target){
  target=new T.WebGLRenderTarget(width,height,{depthBuffer:false,...options})
  screenTargets.set(name,target)
 }
 target.setSize(width,height);return target
}
function fullscreenPass(shader,target){
 quad.material=shader;renderer.setRenderTarget(target);renderer.render(quad,postCamera)
}
const cinematicHDR=renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float')
let frameCount=0,countSince=0,lastPresent=0,meterIndex=0,previousMeter=null,lastShadow=-Infinity
function releasePasses(){
 for(const target of screenTargets.values())target.dispose()
 screenTargets.clear();previousMeter=null;cinemaUniforms.focus.value=0;lastMotionTime=0;motionDraws=0
}
function followShadows(t){
 if(!renderer.shadowMap.enabled)return
 const interval=[0,125,66,33][visuals.shadows]
 if(!renderer.shadowMap.needsUpdate&&t-lastShadow<interval)return
 const reach=[0,24,39,54][visuals.shadows],cam=keyLight.shadow.camera
 const step=2*reach/keyLight.shadow.mapSize.x
 const x=Math.round(camera.position.x/step)*step,z=Math.round(camera.position.z/step)*step
 keyLight.position.set(x-64,106,z-135);keyLight.target.position.set(x,0,z)
 keyLight.target.updateMatrixWorld()
 cam.left=cam.bottom=-reach;cam.right=cam.top=reach;cam.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true;lastShadow=t
}
function present(t){
 renderer.info.reset()
 const dt=clamp((t-lastPresent)/1000,0,.2)
 lastPresent=t
 if(!countSince)countSince=t
 frameCount++
 if(t-countSince>750){
  $('fps').textContent=Math.round(1000*frameCount/(t-countSince))+' FPS'
  countSince=t;frameCount=0
 }
 if(xrActive){lastMotionTime=0;renderer.render(scene,camera);return}
 followShadows(t)
 const u=cinemaUniforms
 let strength=0
 if(visuals.shafts&&visuals.rayStrength){
  camera.updateMatrixWorld()
  projectedSun.copy(sunDir).transformDirection(camera.matrixWorldInverse)
  if(projectedSun.z<-.01){
   projectedSun.applyMatrix4(camera.projectionMatrix)
   u.sun.value.set(.5+.5*projectedSun.x,.5+.5*projectedSun.y)
   strength=clamp((1.05-Math.max(Math.abs(projectedSun.x),Math.abs(projectedSun.y)))*6,0,1)*visuals.rayStrength*.01
  }
 }
 const active=state?.phase==='battle',advanced=visuals.shaders>0
 const blur=advanced&&visuals.motionBlur&&active?visuals.motionStrength*.01:0
 const focus=advanced&&visuals.dof&&active?($('scope').hidden?raised:1):0
 const bounce=advanced&&visuals.gi,reflections=advanced&&visuals.ssr,exposure=advanced&&visuals.autoExposure
 if(visuals.performance540||(!visuals.grade&&!visuals.bloom&&!strength&&!blur&&!focus&&!bounce&&!reflections&&!exposure)){
  lastMotionTime=0;renderer.render(scene,camera);return
 }
 const w=canvas.width,h=canvas.height,div=graphics===3?3:4
 const sceneTarget=renderBuffer('scene',w,h,{depthBuffer:true,type:cinematicHDR&&visuals.shaders===2?T.HalfFloatType:T.UnsignedByteType})
 if(!sceneTarget.depthTexture)sceneTarget.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType)
 const sw=Math.ceil(w/div),sh=Math.ceil(h/div)
 u.picture.value=sceneTarget.texture;u.zBuffer.value=sceneTarget.depthTexture
 u.unit.value.set(1/sw,1/sh);u.texel.value.set(1/w,1/h)
 u.glare.value=visuals.bloom?.31:0;u.gradeMix.value=Number(visuals.grade)
 u.strength.value=strength;u.aspectRatio.value=w/h;u.samples.value=graphics===3?24:12
 u.qualityPass.value=Number(graphics===3&&visuals.shaders===2);u.blurLevel.value=blur;u.focus.value=focus
 u.reflections.value=Number(reflections);u.bounce.value=Number(bounce);u.autoLight.value=Number(exposure)
 u.clockTime.value=t*.001
 u.proj.value.copy(camera.projectionMatrix);u.inverseProj.value.copy(camera.projectionMatrixInverse)
 renderer.setRenderTarget(sceneTarget);renderer.render(scene,camera)
 if(blur){
  const target=renderBuffer('velocity',Math.ceil(w/2),Math.ceil(h/2),{depthBuffer:true})
  drawMotion(t,target,w,h);u.velocity.value=target.texture
 }else{lastMotionTime=0;motionDraws=0;u.velocity.value=null}
 if(strength||visuals.bloom){
  const light=renderBuffer('light',sw,sh)
  fullscreenPass(lightPass,light);u.lightMap.value=light.texture
 }else u.lightMap.value=null
 if(bounce||reflections){
  const indirect=renderBuffer('radiance',sw,sh)
  fullscreenPass(radiancePass,indirect);u.indirect.value=indirect.texture
  const filtered=renderBuffer('filtered',sw,sh)
  fullscreenPass(indirectFilter,filtered);u.indirect.value=filtered.texture
 }else u.indirect.value=null
 if(exposure){
  const target=renderBuffer('meter'+meterIndex,1,1)
  meterIndex=1-meterIndex;u.exposureMap.value=previousMeter?.texture||null
  u.adapt.value=previousMeter?1-Math.exp(-dt*2.7):1
  fullscreenPass(meterPass,target);previousMeter=target;u.exposureMap.value=target.texture
 }else{previousMeter=null;u.exposureMap.value=null}
 fullscreenPass(colourPass,null)
}
// A fixed pool of depth-tested volumes. No allocations or new textures on impact.
const plumeGeometry=new T.BoxGeometry(2,2,2)
const plumeProgram={
 transparent:true,depthWrite:false,side:T.BackSide,
 vertexShader:`varying vec3 point;
 void main(){point=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 uniform vec3 eye;
 uniform float age,heat;
 varying vec3 point;
 float hash(vec3 p){
  p=fract(p*vec3(.1031,.11369,.13787));
  p+=dot(p,p.yzx+19.19);
  return fract((p.x+p.y)*p.z);
 }
 float vapor(vec3 p){
  vec3 b=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  vec2 k=vec2(0.,1.);
  return mix(mix(mix(hash(b),hash(b+k.yxx),f.x),mix(hash(b+k.xyx),hash(b+k.yyx),f.x),f.y),
    mix(mix(hash(b+k.xxy),hash(b+k.yxy),f.x),mix(hash(b+k.xyy),hash(b+1.),f.x),f.y),f.z);
 }
 void main(){
  vec3 ray=normalize(point-eye);
  float nearT=dot(-eye,ray);
  vec3 mid=eye+nearT*ray;
  float square=1.-dot(mid,mid);
  if(square<.001)discard;
  float halfT=sqrt(square),density=0.;
  for(int j=0;j<7;j++){
   float t=(float(j)+.5)/7.*2.-1.;
   vec3 p=mid+ray*(t*halfT);
   float n=vapor(p*3.+vec3(age*.9,-age*2.7,.0));
   density+=max(0.,1.-length(p))*(.2+.8*n);
  }
  float alpha=clamp(density*.49*halfT,0.,.9)*(1.-age)*(1.-age);
  vec3 dust=mix(vec3(.113,.083,.074),vec3(.45,.283,.18),clamp(mid.y+.41,0.,1.));
  gl_FragColor=vec4(dust+vec3(2.8,.56,.05)*heat*exp(-age*10.),alpha);
  #include <colorspace_fragment>
 }`
}
const plumes=Array.from({length:12},()=>{
 const uniforms={eye:{value:new T.Vector3()},age:{value:0},heat:{value:0}}
 const mesh=new T.Mesh(plumeGeometry,new T.ShaderMaterial({...plumeProgram,uniforms}))
 mesh.visible=false;scene.add(mesh)
 return {mesh,uniforms,origin:new T.Vector3(),start:-Infinity,duration:1,power:1}
})
let plumeIndex=0
function emitDust(x,y,z,t,power){
 const count=power>2?3:1
 for(let j=0;j<count;j++){
  const p=plumes[plumeIndex++%plumes.length]
  p.origin.set(x+(j-1)*.11*power,y+.08,z+Math.sin(j*4)*.21*power)
  p.start=t+j*41;p.duration=power>2?1560+j*300:480
  p.power=power*(1-.12*j);p.uniforms.heat.value=power>2?1:.17
 }
}
function updateDust(t,playing){
 for(const p of plumes){
  if(!playing||!visuals.smokeFx||!visuals.shotFx||xrActive)p.start=-Infinity
  const age=(t-p.start)/p.duration
  p.mesh.visible=age>=0&&age<1
  if(!p.mesh.visible)continue
  p.mesh.position.copy(p.origin)
  p.mesh.position.y+=p.power*age*.6
  p.mesh.position.x+=age*age*p.power*.31
  p.mesh.scale.setScalar((.13+Math.sqrt(age)*.73)*p.power)
  p.uniforms.age.value=age
  p.uniforms.eye.value.copy(camera.position).sub(p.mesh.position).divideScalar(p.mesh.scale.x)
 }
}
