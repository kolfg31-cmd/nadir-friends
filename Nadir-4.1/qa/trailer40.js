// The only overrides are in this isolated capture page. No real accounts or public matches.
const poster=document.createElement('canvas'),pen=poster.getContext('2d')
poster.width=720;poster.height=1280
let cast,lead40,tag40=-1,replayIndex=-1
function trailer(i){
 const sec=i/30,dt=1/30,t=demoTime+=1000/30,at=(a,b)=>smoothBand(a,b,sec)
 if(i===0){
  choosePreset(3)
  visuals.quality=1280;visuals.renderScale=100;visuals.motionStrength=17
  resize();state.drops=[];state.blasts=[]
  cast=state.players;lead40=cast.find(p=>p!==me)
  for(const p of cast)Object.assign(p,{skin:p.index%4,z:36,x:28,a:Math.PI,shield:false,air:-1,load:0,finish:0,gun:0,floor:0,crouch:false})
  me.x=0;me.z=4
 }
 const e=lead40,yellow='#ffb241',mint='#84f6eb',white='#fffcf4'
 state.players=[me,e]
 let chapter=0,caption='',sub='',aim=false,extra='',flash=0
 const captionAt=(a,b)=>sec>=a&&sec<b
 function cinematic(x,y,z,lookX,lookY,lookZ){
  rig.visible=viewArms.root.visible=mascot.root.visible=descent.visible=false
  for(const m of actors.values())m.root.visible=false
  camera.position.set(x,y,z);camera.lookAt(lookX,lookY,lookZ)
  sky.position.copy(camera.position);updateBattleFx(t,true);applyEffects(true,t)
 }
 function model(g,p,x,z,yaw,phase,walk=1){
  g.root.visible=true;g.root.position.set(x,0,z);g.root.rotation.y=yaw
  operatorLOD(g,2);fitWeapon(g,p.gun,p.finish,p.fq)
  Object.assign(g,{walk,phase,run:walk*.75,duck:0,hit:0,air:0,land:0,swap:0})
  g.guard.visible=false;g.footprint.visible=true
  poseOperator(g,t,dt,p)
 }
 const pod=(rare,u)=>{
  const x=rare?50:0,z=rare?56:0
  state.players=cast.map((p,j)=>{
   const a=j*Math.PI/4+.36,r=rare?3.76:42
   return {...p,hp:100,x:x+r*Math.sin(a),z:z-r*Math.cos(a)}
  })
  state.landing={variant:rare?'hull':'burst',x,z}
  dropUntil=t+(1-u)*6000;draw(t,dt);dropUntil=0;delete state.landing
 }
 if(sec<4.8){
  aim=true
  view.x=0;view.z=4.45-sec*.41;view.pitch=-.085
  view.a=.36-.52*at(2.4,4.6)
  e.x=-5.4+4.64*at(2.88,4.59);e.z=-.49;e.a=2.77
  if(i===0)actors.get(e.id).life=-1
  draw(t,dt)
  caption=sec<1.07?'СЛЫШИШЬ?':sec<2.96?'ОН СЛЕВА':'ЕЩЁ НЕ ВИДИШЬ?'
  sub=sec<2.96?'НАДЕНЬ НАУШНИКИ':'СНАЧАЛА СЛЫШНО ШАГИ'
  if(sec>1&&sec<2.94){
   pen.fillStyle=mint
  }
 }else if(sec<8.5){
  chapter=1
  const u=.04+.83*(sec-4.8)/3.7
  pod(false,u)
  caption=sec<6.9?'НАДИР':'ВЫСАДКА'
  sub=sec<6.9?'ОНЛАЙН-ШУТЕР    /    4.0':'01     /     КАТАПУЛЬТИРОВАНИЕ'
  flash=Math.max(0,1-Math.abs(u-.557)*22)
 }else if(sec<11.93){
  chapter=2
  const soil=sec>=10.26,ox=soil?50:0,oz=soil?54:0,age=sec-(soil?10.26:8.5)
  cinematic(ox+1.12-.46*age,.29+age*.49,oz+1.29,ox,.41+age*.47,oz)
  model(actors.get(e.id),e,ox,oz,-Math.PI-.46,age*10.47)
  present(t)
  caption=soil?'ГРУНТ':'МЕТАЛЛ';sub='3D     /     ЗВУК ШАГОВ'
 }else if(sec<21){
  chapter=3
  const replay=sec>=18.43,age=sec-(replay?18.43:14.48),hit=replay?.63:.0
  const speed=replay?.42:1
  if(tag40!==Number(replay)){
   resetImpacts();tag40=Number(replay)
   Object.assign(e,{hp:100,life:e.life+1,x:0,z:0,a:Math.PI,skin:1,gun:0,pitch:.014})
   e.wound=null;me.gun=3
   view.x=0;view.z=3.1;view.pitch=-.03;view.a=.86
   if(actors.has(e.id))actors.get(e.id).life=-1
   draw(t,dt);replayIndex=-1
  }
  aim=!replay&&age<.57
  const k=clamp((age-hit)*speed,0,2.1)
  view.a=.91*(1-at(12.37,13.76))
  view.pitch=-.035-.47*smoothBand(.01,.95,k)
  if(sec>12.16&&sec<12.25){
   impact(1.33,1.52,1.94,'#ffb52e',t-58,.69)
   flashes.set(e.id,t+90)
  }
  if(age>=hit&&replayIndex===-1){
   kick=1;me.shot++
   const prev={...e};e.hp=0
   e.wound={seq:1,zone:'head',amount:100,armor:22,dir:[.24,.037,-.97],force:3.13,at:[0,1.67,.17]}
   combatEvents(e,prev,t)
   replayIndex=i
  }else kick*=.66
  if(replay||age>.57){
   const b=looseGuns[0]?.root.position
   const x=b?.x??0,y=b?.y??1.32,z=b?.z??0
   if(replay)cinematic(x-1.42+.41*k,y+.22,z+1.07,x,y,z)
   else cinematic(x-.57+.26*k,y+1.24+.17*Math.sin(age*3),z+.75,x+.13,y+.08,z-.12)
   updateBodies(t,dt*speed,true)
   if(e.hp)model(actors.get(e.id),e,0,0,Math.PI,0,0)
   present(t)
  }else draw(t,dt)
  caption=sec<12.94?'МИМО':sec<14.48?'РАЗВОРОТ':sec<15.32?'ПОПАЛ!':replay?'ПОВТОР  ×0,42':'СМОТРИ НА ВИНТОВКУ'
  sub=replay?'ЗАМЕДЛЕННАЯ СЪЁМКА':sec<15.32?'ТОЧНОЕ ПОПАДАНИЕ':'ФИЗИКА ПАДЕНИЯ'
  if(replay&&age>.58&&age<.8)flash=.27
 }else if(sec<24.76){
  chapter=4
  resetImpacts()
  pod(true,.38+.613*(sec-21)/3.76)
  caption=sec<22.74?'ТЫ С ТЕЛЕФОНА':'Я С КОМПА'
  sub='02     /     АВАРИЙНАЯ ПОСАДКА'
 }else if(sec<27.35){
  chapter=5
  const age=sec-24.76
  cinematic(1.45-1.13*age,.96+.12*Math.sin(3*age),2.72,0,1.15,0)
  for(const [j,p] of cast.slice(2,5).entries())model(actors.get(p.id),p,(j-1)*.84,j===1?.31:-.39,-Math.PI+(j-1)*.28,t*.009+.8*j,.63)
  present(t)
  caption='ЗОВИ СВОИХ';sub='ОДНО ЛОББИ    /    ВХОД ПО КОДУ'
 }else{
  chapter=6
  const v=at(27.35,29.83)
  cinematic(-.54+.92*v,1.57,1.46+.47*v,0,1.22,0)
  model(mascot,cast[2],0,0,Math.PI-.16,.24,0)
  present(t)
  caption='НАДИР';sub='КТО ПЕРВЫМ НАБЕРЁТ 25?'
 }
 pen.drawImage(canvas,0,0,720,1280)
 const grad=pen.createLinearGradient(0,0,0,1280)
 grad.addColorStop(0,'#05101bd9');grad.addColorStop(.21,'#05101b00');grad.addColorStop(.56,'#05101b00');grad.addColorStop(.8,'#041020cf');grad.addColorStop(1,'#040c16')
 pen.fillStyle=grad;pen.fillRect(0,0,720,1280)
 const text=(s,x,y,px,color,align='center',family='Arial Black',max=618)=>{
  pen.save();pen.font='900 '+px+'px "'+family+'",Arial,sans-serif';pen.textAlign=align
  pen.shadowBlur=14;pen.shadowColor='#03121c';pen.fillStyle=color;pen.fillText(s,x,y,max);pen.restore()
 }
 text('N   /   04',48,100,26,mint,'left','Bahnschrift')
 text('ПЛАНЕТА БИТВ',670,100,23,white,'right','Bahnschrift')
 if(aim){
  const red=sec>14.45
  pen.beginPath();pen.lineWidth=4;pen.strokeStyle=red?'#ff3e42':'#fcfffc'
  for(let n=0;n<4;n++){
   const h=Math.PI*.5*n+(red?.785:0);pen.moveTo(360+9*Math.sin(h),640+9*Math.cos(h));pen.lineTo(360+24*Math.sin(h),640+24*Math.cos(h))
  }
  pen.stroke()
  if(red)text('100',424,598,30,'#ff443f')
 }
 if(sec<2.96||chapter===2){
  const amp=sec<2.96?.96:1
  for(let n=0;n<47;n++){
   const ht=2+amp*31*(.5+.5*Math.sin(17*sec+n*.71))**2*(1-Math.abs(n-22)/25)
   pen.fillStyle=n<23?mint:'#e3eff7';pen.fillRect(198+n*7,848-ht*.5,4,ht)
  }
 }
 if(chapter===3&&sec>18.48)text('●  REPLAY',48,158,24,yellow,'left','Bahnschrift')
 text(sub,360,925,27,mint,'center','Bahnschrift')
 text(caption,360,1022,caption==='НАДИР'?111:71,white)
 if(chapter===6)text('ANDROID     /     WINDOWS     /     iOS*',360,1094,23,yellow,'center','Bahnschrift')
 if(chapter===6)text('* iOS требует подписи приложения',360,1138,19,'#d7e6ec','center','Arial')
 pen.fillStyle='#8490a2';pen.fillRect(52,1178,616,3)
 pen.fillStyle=yellow;pen.fillRect(52,1176,616*(i+1)/900,6)
 if(flash>0){pen.fillStyle='rgba(255,230,174,'+flash+')';pen.fillRect(0,0,720,1280)}
 return poster.toDataURL('image/jpeg',.952).split(',')[1]
}
function cueSamples(key){
 const data=cueBuffer(key).getChannelData(0),out=new Int16Array(data.length)
 for(let i=0;i<out.length;i++)out[i]=Math.round(data[i]*32767)
 let s=''
 const bytes=new Uint8Array(out.buffer)
 for(let i=0;i<bytes.length;i+=16000)s+=String.fromCharCode(...bytes.subarray(i,i+16000))
 return btoa(s)
}
window.promo40={trailer,cueSamples}
