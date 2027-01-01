// Original game SFX. One cached waveform per cue, varied at playback.
// [body Hz, decay s, noise colour, resonator Hz, energy sweep]
const soundGuns=[
 [122,.35,.47,1670,0],[81,.63,.24,770,0],[178,.25,.69,2450,0],[66,.84,.52,2270,0],
 [83,.62,.58,1380,0],[94,.39,.33,1530,0],[171,.28,.59,2140,0],[109,.42,.49,1090,0],
 [148,.31,.8,1870,0],[98,.49,.42,940,0],[0,.22,.21,1310,0],[0,.39,.46,2030,610],
 [200,.33,.32,1740,710],[120,.5,.38,880,1210],[88,.47,.48,1535,0],[59,.93,.36,2470,2050],
 [63,.65,.14,560,317],[197,.21,.76,2900,0],[53,1.24,.22,1270,385]
]
let mixer,emptyAt=-Infinity
const levels={volMain:78,volFx:82,volWorld:88}
const audioBank=new Map()
function applyVolumes(){
 for(const key of Object.keys(levels)){
  const value=Number($(key).value)
  $(key+'Out').value=value+'%'
  if(mixer)mixer[key].gain.setTargetAtTime(listen?value/100:0,ctx.currentTime,.009)
 }
}
for(const [key,base] of Object.entries(levels)){
 const el=$(key);el.value=read(key,base)
 el.oninput=()=>{save(key,Number(el.value));applyVolumes()}
}
applyVolumes()
function sound(){
 if(!ctx){
  const AC=window.AudioContext||window.webkitAudioContext
  if(!AC)return
  ctx=new AC({latencyHint:'interactive'})
  const main=ctx.createGain(),fx=ctx.createGain(),world=ctx.createGain(),comp=ctx.createDynamicsCompressor()
  comp.threshold.value=-12;comp.knee.value=9;comp.ratio.value=5;comp.attack.value=.003;comp.release.value=.19
  fx.connect(main);world.connect(main);main.connect(comp);comp.connect(ctx.destination)
  const echo=ctx.createDelay(.4),air=ctx.createBiquadFilter(),bounce=ctx.createGain(),wet=ctx.createGain()
  air.frequency.value=2650;echo.delayTime.value=.146;bounce.gain.value=.18;wet.gain.value=.12
  echo.connect(air);air.connect(wet);wet.connect(fx);air.connect(bounce);bounce.connect(echo)
  mixer={master:main,volMain:main,volFx:fx,volWorld:world,echo,voices:0,at:[0,1.67,0]}
  applyVolumes()
  const warm=[0,12,'head','armor','body','metal','stone','soil']
  const prime=()=>{if(warm.length){cueBuffer(warm.shift());setTimeout(prime,45)}}
  setTimeout(prime,55)
 }
 if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
}
function cueBuffer(key){
 if(audioBank.has(key))return audioBank.get(key)
 const gun=typeof key==='number'?soundGuns[key]:null
 const rate=32000,len=gun?gun[1]:key==='entry'?3.45:key==='explosion'?1.32:key==='wind'?2:.48
 const buffer=ctx.createBuffer(1,Math.ceil(rate*len),rate),pcm=buffer.getChannelData(0)
 let seed=87331+String(key).charCodeAt(0)*997,peak=.001
 const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/2147483648-1)
 function layer(delay,attack,decay,gain,freq,end,colour=0,ring=0){
  let ph=0,lo=0,slow=0
  const start=Math.floor(delay*rate),length=Math.min(pcm.length-start,Math.ceil((attack+7*decay)*rate))
  for(let i=0;i<length;i++){
   const t=i/rate,k=Math.exp(-t/decay)
   ph+=6.2831853*(end+(freq-end)*k*k)/rate
   const n=noise();lo+=colour*(n-lo);slow+=.042*(lo-slow)
   const waveform=colour?(lo-.79*slow)*(1+ring*Math.sin(ph)):Math.sin(ph)
   pcm[start+i]+=gain*waveform*k*Math.min(1,t/attack)
  }
 }
 const tick=(d,f,v=1)=>{layer(d,.0003,.012,v,f*2,f,.8);layer(d,.0004,.026,.28*v,f,f*.91)}
 const boom=(freq,v,decay)=>layer(0,.0013,decay,v,freq*2.7,freq*.48)
 if(gun){
  const [f,d,w,h,e]=gun
  if(f){
   layer(0,.00031,.019,1.33,h,h*.4,.92,.4)
   boom(f,.91,d*.19)
   layer(.006,.002,d*.24,1.42,h,h*.27,w,.46)
   layer(.012,.006,d*.43,1.54,190,61,.083,.46)
   tick(.019,h,.32);tick(d*.19,h*.63,.17)
   if(key===4||key===14)for(let i=1;i<=5;i++)layer(i*.006,.0004,.054,.78,h*i,390,.54,.38)
  }else layer(0,.061,.071,2,810,119,w,.35)
  if(e){layer(.002,.003,d*.21,.69,e*1.83,e*.27);layer(.011,.005,d*.26,.4,e*1.77,e*.26)}
 }else if(key==='jet43'){
  layer(0,.085,.24,.8,111,63,.072,.63);layer(.033,.065,.19,.3,184,80,.22)
 }else if(key==='hook43'){
  tick(0,1255,.42);layer(0,.024,.094,.72,930,103,.28,.8);tick(.123,721,.7)
 }else if(key==='thunder43'){
  layer(0,.001,.04,.74,1480,447,.62);boom(99,.63,.19);layer(.078,.08,.23,1.1,117,43,.073,.62)
 }else if(key==='flash43'){
  layer(.006,.002,.071,1,1471,800,.69);layer(.016,.03,.127,.1,815,747)
 }else if(key==='smoke'){
  layer(0,.035,.16,1,440,185,.46,.12)
  layer(.032,.086,.2,.77,355,146,.21)
 }else if(String(key).startsWith('step-')){
  const metal=key==='step-metal',soft=key==='step-soil',land=key==='step-land'
  layer(0,.012,land?.074:.041,.31,land?117:156,land?52:78)
  layer(.008,.015,.05,1,143,72,soft?.084:.124,.15)
  layer(.035,.024,.055,.56,235,88,soft?.137:.093)
  if(metal)layer(.012,.008,.051,.056,395,340)
 }else if(key==='ui'){
  layer(0,.002,.013,.23,1450,735);layer(.017,.002,.016,.32,1081,990)
 }else if(key==='entry'){
  layer(0,2.77,10,1.8,73,125,.09,.43);layer(.05,2.81,10,.88,573,1560,.37,.31)
  layer(.1,2.96,9,.14,44,114)
 }else if(key==='explosion'){
  boom(84,.97,.266);layer(0,.004,.43,3.8,130,38,.079,.65);layer(.005,.001,.12,1.3,911,272,.54)
 }else if(key==='head'){
  tick(0,2270);tick(.026,1410,.69)
  for(const f of [1720,2633,3570])layer(.009,.0015,.084,.29,f*1.01,f)
  boom(197,.49,.035)
 }else if(key==='whizz'){
  layer(0,.04,.071,.8,2840,450);layer(.011,.042,.084,2,980,274,.37,.45)
 }else if(key==='wind'){
  layer(0,.85,1.45,.75,119,51,.046,.09)
 }else if(['metal','soil','stone','land','jump','grit','thud','body'].includes(key)){
  const dirt=['soil','grit','thud'].includes(key),hard=key==='metal',heavy=key==='land'||key==='body'
  boom(heavy?82:hard?148:117,heavy?.79:.34,.049)
  layer(.001,.006,dirt?.086:.046,1.08,115,53,dirt?.49:.27,.4)
  layer(.042,.012,.063,.76,529,177,hard?.48:.31)
  if(hard){tick(.005,1880,.48);layer(.004,.0009,.073,.27,519,506)}
  if(dirt||key==='stone')for(let i=0;i<8;i++)tick(.009*i,1710+noise()*630,.047)
  if(key==='body'){tick(.009,533,.58);layer(.003,.002,.058,1.46,713,66,.32)}
 }else{
  const tones={armor:[921,2450],ricochet:[2440,3441],mag:[724,1477],insert:[1370,690],bolt:[2150,1020],click:[1940,710],drop:[745,1109]}
  const [a,b]=tones[key]||[1102,1480]
  tick(0,a);tick(key==='bolt'?.092:key==='click'?.017:.046,b,.71)
  if(key==='ricochet'||key==='armor')layer(.004,.001,.076,.4,b,key==='ricochet'?1344:b*.96)
  else if(key!=='click')layer(.013,.011,.058,1,a,b,.37,.74)
  if(key==='drop'||key==='insert')boom(157,.47,.047)
 }
 for(let i=0;i<pcm.length;i++){
  pcm[i]=Math.tanh(pcm[i]*1.17)*Math.min(1,(pcm.length-i)/(key==='wind'?rate*.72:key==='entry'?rate*.15:225))
  peak=Math.max(peak,Math.abs(pcm[i]))
 }
 for(let i=0;i<pcm.length;i++)pcm[i]*=.85/peak
 audioBank.set(key,buffer)
 return buffer
}
function setSoundPos(node,[x,y,z]){
 if(node.positionX){node.positionX.value=x;node.positionY.value=y;node.positionZ.value=z}
 else node.setPosition(x,y,z)
}
const listenPos=opV(),listenForward=opV(),listenUp=opV(),listenRot=new T.Quaternion()
function updateListener(active){
 if(!mixer)return
 const l=ctx.listener
 camera.getWorldPosition(listenPos);camera.getWorldQuaternion(listenRot)
 listenForward.set(0,0,-1).applyQuaternion(listenRot)
 listenUp.set(0,1,0).applyQuaternion(listenRot)
 setSoundPos(l,listenPos.toArray(mixer.at))
 if(l.forwardX){
  l.forwardX.value=listenForward.x;l.forwardY.value=listenForward.y;l.forwardZ.value=listenForward.z
  l.upX.value=listenUp.x;l.upY.value=listenUp.y;l.upZ.value=listenUp.z
 }else l.setOrientation(...listenForward.toArray(),...listenUp.toArray())
 if(active&&listen&&ctx.currentTime>=(mixer.windAt||0)){
  mixer.windAt=ctx.currentTime+1.26
  playCue('wind',null,.037,true)
 }
}
function playCue(key,pos,level=1,world=false,end=null){
 if(!listen||!mixer||ctx.state==='closed'||!Number($('volMain').value))return
 const shot=typeof key==='number'||key==='explosion',eco=visuals.performance540
 if(mixer.voices>=(eco?18:40)&&pos)return
 const from=mixer.at,dx=pos?pos[0]-from[0]:0,dz=pos?pos[2]-from[2]:0,dist=Math.hypot(dx,dz)
 if(pos&&(dist>(world?28:shot?118:39)||!pos.every(Number.isFinite)))return
 const src=ctx.createBufferSource(),gain=ctx.createGain(),now=ctx.currentTime
 const nodes=[src,gain]
 src.buffer=cueBuffer(key);src.playbackRate.value=.95+Math.random()*.1
 src.connect(gain);gain.gain.value=level
 let tip=gain
 if(pos){
  if(dist>3&&!eco&&obstacle(from[0],from[2],dx/dist,dz/dist,from[1],(pos[1]-from[1])/dist)<dist-.2){
   const filter=ctx.createBiquadFilter();filter.frequency.value=1420;gain.gain.value*=.54
   tip.connect(filter);nodes.push(filter);tip=filter
  }
  const pan=ctx.createPanner()
  pan.panningModel=eco?'equalpower':'HRTF'
  pan.distanceModel='inverse';pan.refDistance=shot?4.7:world?2.45:2.9
  pan.rolloffFactor=shot?.89:1.04;pan.maxDistance=140
  setSoundPos(pan,pos)
  if(end&&pan.positionX)for(const [i,param] of [pan.positionX,pan.positionY,pan.positionZ].entries()){
   param.setValueAtTime(pos[i],now);param.linearRampToValueAtTime(end[i],now+.115)
  }
  tip.connect(pan);nodes.push(pan);tip=pan
 }
 tip.connect(world?mixer.volWorld:mixer.volFx)
 const sourcePos=pos||from
 if(shot&&!(Math.abs(Math.abs(sourcePos[0])-51)<3&&Math.abs(sourcePos[2])<11&&sourcePos[1]<4.15))tip.connect(mixer.echo)
 mixer.voices++
 src.onended=()=>{mixer.voices--;for(const n of nodes)n.disconnect()}
 src.start(now)
}
function soundPoint(p,feet=false){
 return p.id===clientId?null:[p.x,p.floor+(feet?.07:eye(p)-.23)+jumpHeight(p.air),p.z]
}
function hearShot(p,id){
 const self=p.id===clientId,r=p.ray
 playCue(id,self?null:r?r.slice(0,3):soundPoint(p),guns[id].melee?.48:self?.84:.72)
 if(!mixer||self||guns[id].melee||!r)return
 const origin=r.slice(0,3),v=vPlus(r.slice(3,6),origin,-1)
 const d=vDot(v,v),t=vDot(vPlus(mixer.at,origin,-1),v)/d
 if(d<9||t<=0||t>=1)return
 const closest=vPlus(origin,v,t),gap=Math.hypot(...vPlus(closest,mixer.at,-1))
 if(gap<.15||gap>2.65)return
 playCue('whizz',vPlus(origin,v,Math.max(0,t-2.7/Math.sqrt(d))),.5*(1-gap/3),false,vPlus(origin,v,Math.min(1,t+2.7/Math.sqrt(d))))
}
function dryFire(){
 const t=performance.now()
 if(!me||guns[me.gun].melee||me.ammo>0&&!me.magStep||t<emptyAt)return
 emptyAt=t+185;playCue('click',null,.52)
}
function motionSounds(g,p,last,flying,t){
 if(!mixer||!listen||p.flying||p.effects43?.[0]||p.hook||dropUntil>t)return
 const pos=soundPoint(p,true),contact=a=>Math.floor((a-Math.PI/2)/Math.PI)
 const d=pos?Math.hypot(pos[0]-mixer.at[0],pos[1]-mixer.at[1],pos[2]-mixer.at[2]):0
 const reach=p.crouch?4.5:15+6*g.run
 const fade=clamp(2*(1-d/reach),0,1)
 if(!fade)return
 if(flying!==!!g.inAir){
  playCue(flying?'step-jump':'step-land',pos,fade*(p.crouch?.033:flying?.092:.162),true);g.stepAt=t
 }else if(!flying&&g.walk>.24&&g.phase>last&&contact(last)!==contact(g.phase)&&t-(g.stepAt??-800)>135){
  const [x,y,z]=pos||[view.x,view.floor,view.z]
  playCue('step-'+surfaceAt(x,y,z),pos,fade*(p.crouch?.014:.084+g.run*.066)*g.walk,true)
  g.stepAt=t
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.isTrusted||!b||b.closest('#touches')||b.disabled)return
 sound();playCue('ui',null,.055)
},true)
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&ctx?.state==='suspended')ctx.resume().catch(()=>{})
})
