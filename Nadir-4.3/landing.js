// Descent only animates local props. The host chooses the branch and final positions.
const descent=group(scene),capsule=group(descent),shell04=group(capsule),petals=[],jets04=[],passengers=[]
const shield04=group(capsule),landingFlash=glow(descent,0,1.4,0,1,0xff842f)
const pulse04=part(descent,0,.048,0,1,1,1,amber,new T.RingGeometry(.87,1,56))
pulse04.rotation.x=-Math.PI/2
pulse04.material=new T.MeshBasicMaterial({color:0xffb869,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
const ash04=shadow(descent,0,0,6,6)
const reactor04=new T.PointLight(0xff5d19,0,14,1.5)
descent.add(reactor04)
const aft=new T.CylinderGeometry(.41,.5,1,12)
for(const [y,w,h,color] of [[.11,2.38,.26,dark],[.35,2.93,.27,metal],[.53,2.88,.094,amber],[1.53,1.23,1.94,dark],[2.57,2.83,.24,ivory],[2.74,2.73,.14,orange],[2.89,2.67,.17,dark],[3.14,2.36,.41,metal],[3.4,1.87,.13,amber],[3.5,1.52,.17,dark]])part(shell04,0,y,0,w,h,w,color,tube)
for(let i=0;i<8;i++){
 const a=i*Math.PI/4,g=group(shell04)
 g.rotation.y=a
 part(g,0,1.51,1.23,.124,2.2,.23,metal,armorPanel)
 part(g,0,1.51,.91,.26,2.16,.52,dark,armorPanel)
 part(g,0,.62,.9,.51,.08,.54,amber)
 part(g,0,1.58,1.34,.039,1.62,.023,cyan)
 part(g,0,2.06,1.24,.39,.29,.12,dark,armorPanel)
 part(g,0,2.08,1.315,.264,.14,.026,amber)
 part(g,0,3.04,1.12,.64,.41,.41,ivory,armorPanel).rotation.x=-.37
 for(let j=0;j<4;j++)part(g,0,2.97+j*.06,1.35-j*.019,.38,.032,.054,dark)
 for(const s of [-1,1])part(g,s*.215,2.63,1.412,.061,.061,.044,metal,tube).rotation.x=1.57
 const leaf=group(capsule)
 leaf.rotation.y=a+.3927
 const hatch=group(leaf,0,.53,1.17);petals.push(hatch)
 part(hatch,0,.95,.05,.89,1.89,.19,i%2?ivory:orange,armorPanel)
 part(hatch,0,1.49,.147,.74,.39,.075,dark,armorPanel)
 part(hatch,0,1.51,.19,.59,.22,.031,0x145064,armorPanel)
 part(hatch,0,1.56,.211,.49,.038,.019,cyan)
 part(hatch,0,.62,.157,.69,.79,.09,metal,armorPanel)
 for(let j=0;j<5;j++)part(hatch,0,.36+j*.124,.206,.49,.048,.046,dark)
 for(const s of [-1,1])part(hatch,s*.333,.92,.176,.058,1.64,.044,ivory)
 mergeParts(hatch)
 if(i%2)continue
 part(g,0,3.11,.69,.68,.83,.68,dark,aft)
 part(g,0,3.57,.69,.52,.11,.52,cyan,tube)
 const jet=group(capsule);jet.rotation.y=a
 const flame=group(jet,0,3.64,.69)
 part(flame,0,.77,0,.49,1.55,.49,cyan,cone)
 glow(flame,0,.35,0,1.88,0x62eeff)
 jets04.push(flame)
 part(g,0,1.79,-1.3,.155,1.6,.32,dark,armorPanel)
 part(g,0,2.67,-1.51,.086,1.77,.44,orange,armorPanel).rotation.x=-.25
}
mergeParts(shell04)
for(const o of shell04.children){o.castShadow=true;o.receiveShadow=true}
for(let j=0;j<3;j++){
 const m=part(shield04,0,.08+j*.143,0,3.01+j*.083,.138,3.01+j*.083,j?'#ff6027':'#fff4bd',tube)
 m.material=m.material.clone()
}
glow(shield04,0,.17,0,6.4,0xff4a0b)
const streaks=Array.from({length:34},(_,i)=>{
 const a=i*2.4,r=1.49+.41*Math.sin(i*9)**2
 return part(shield04,Math.sin(a)*r,1,Math.cos(a)*r,.018,1,.018,i%3?amber:'#ffec90',cone)
})
const vapour=Array.from({length:40},(_,i)=>{
 const s=new T.Sprite(new T.SpriteMaterial({map:dust,transparent:true,opacity:.46,depthWrite:false}))
 descent.add(s);return s
})
descent.visible=false
let approachId='',lastStage=-1
function releaseCrew(){
 for(const g of passengers){g.root.removeFromParent();g.skeleton.dispose()}
 passengers.length=0
}
function seatCrew(list){
 if(passengers.length===list.length)return
 releaseCrew()
 for(const p of list){
  const g=trooper(p.index,p.skin,p.team,descent,p.aq,true)
  g.simple=operatorLayer(g,1);fitWeapon(g,p.gun,p.finish,p.fq)
  g.footprint.visible=false;g.phase=p.index*2
  passengers.push(g)
 }
}
function descentFrame(t,dt,movie,active){
 const plan=state?.landing,rare=plan?.variant==='hull'
 if(!movie&&passengers.length)releaseCrew()
 descent.visible=!!(active&&(movie||rare&&distance(view,plan)<Math.max(28,visuals.drawRange)))
 if(!descent.visible)return
 const x=plan?.x||0,z=plan?.z||0
 descent.position.set(x,0,z)
 if(approachId!==state.round){approachId=state.round;lastStage=-1;releaseCrew()}
 const u=movie?clamp(1-(dropUntil-t)/6000,0,1):1
 const a=clamp(u/.557,0,1),h=72*(1-a**1.67),age=(u-.557)*6
 const crashed=age>=0,flight=smoothBand(.06,.91,a)
 capsule.position.set(0,h-(crashed&&rare?.15:0)+Math.max(0,Math.sin(age*12)*.19)*Math.exp(-5*Math.max(0,age))*(crashed?1:0),0)
 capsule.visible=!crashed||rare
 capsule.rotation.set(crashed?-.124:Math.sin(u*166)*.012,crashed?.36:.36+.65*(1-a),crashed?.11:Math.sin(u*121)*.019)
 shield04.visible=!crashed
 for(const [i,p] of jets04.entries()){p.visible=!crashed;p.scale.y=1+.22*Math.sin(201*u+i)}
 for(const [i,p] of petals.entries()){
  const kick=smoothBand(.12+i*.017,.57+i*.012,age)
  p.rotation.x=kick*(1.75+.047*Math.sin(i*2))
  p.position.y=.53-.11*kick
 }
 for(const [i,m] of streaks.entries()){
  m.visible=i<16||!visuals.performance540
  m.scale.y=.57+flight*(2+3.1*Math.sin(t*.012+i)**2)
  m.position.y=.38+m.scale.y*.53+((i*.31+t*.003)%1)*flight*2
 }
 const flare=crashed?Math.exp(-age*(rare?6.9:3.85)):0
 landingFlash.visible=flare>.004
 landingFlash.scale.setScalar((rare?10:29)*(1+Math.min(.4,age)*3))
 landingFlash.material.opacity=Math.min(1,flare*2)
 pulse04.visible=crashed&&age<.85
 pulse04.scale.setScalar(1+age*(rare?8:17));pulse04.material.opacity=Math.max(0,1-age*1.25)
 reactor04.position.set(0,h+1.68,0);reactor04.visible=movie&&!visuals.performance540
 reactor04.intensity=crashed?440*flare:43+23*flight
 ash04.visible=h<6
 for(let j=0;j<vapour.length;j++){
  const m=vapour[j],az=j*2.4
  m.visible=j<(visuals.performance540?13:40)&&(movie||j%2===0&&distance(view,plan)<36)
  if(!m.visible)continue
  if(!crashed){
   const f=(t*.00081+j*.427)%1,r=j%3?1.38+f*1.75:5+j%6
   m.position.set(Math.sin(az)*r,h+f*14-.72,Math.cos(az)*r)
   m.scale.setScalar(j%3?1+3*f:10.1)
   m.material.color.set(j%3?(f<.3?0xff753d:0x68434a):0xffd9c0)
   m.material.opacity=.58*Math.sin(Math.PI*f)
  }else if(rare&&j%2===0){
   const f=(t*.00029+.471*j)%1
   m.position.set(Math.sin(az)*.7+f*f*2.4,2.88+f*5.7,Math.cos(az)*.89)
   m.scale.setScalar(1.7+4.4*f);m.material.color.set(f<.09?0xff581e:0x26232a)
   m.material.opacity=1.58*(1-f)*smoothBand(0,.27,age)
  }else{
   const r=(rare?1.45:2.33)*(1+age*1.8)*(.44+.61*(j%7)/6)
   m.position.set(Math.sin(az)*r,.29+(j%4)*.26+age*(j%3)*.51,Math.cos(az)*r)
   m.scale.setScalar(1.5+age*4.2);m.material.color.set(j%3===0&&age<.47?0xff7d30:0x86544b)
   m.material.opacity=Math.max(0,.92-age*(rare?.82:.61))
  }
 }
 if(!movie)return
 if(lastStage<0&&a<.84){playCue('entry',null,.32,true)}
 if(crashed&&lastStage<.557&&age<.37){
  playCue('explosion',null,rare?.82:1.04)
  if(visuals.shotFx)for(let i=0;i<5;i++)impact(x+Math.sin(i*2.4)*1.44,.5,z+Math.cos(i*2.4)*1.44,'#ff9348',t,rare?1.75:3.6)
 }
 if(rare&&lastStage<.62&&u>=.62)playCue('bolt',null,.78)
 lastStage=u
 const list=state.players
 seatCrew(list)
 for(let i=0;i<passengers.length;i++){
  const g=passengers[i],p=list[i],root=g.root
  const exit=smoothBand(rare?.36+i*.038:.068,rare?2.36:2.43,age)
  root.visible=exit>0
  if(!root.visible)continue
  const dx=p.x-x,dz=p.z-z
  const f=rare?.21+.79*exit:exit
  root.position.set(dx*f,rare?.23*(1-exit):Math.sin(exit*Math.PI)*(11+i%4*2.3),dz*f)
  root.rotation.y=Math.atan2(-dx,-dz)
  g.air=rare?0:Math.sin(exit*Math.PI);g.walk=rare?1-exit**8:0;g.run=.79*g.walk
  g.phase+=dt*12
  poseOperator(g,t,dt,p,g.air)
 }
 const shake=.03*flight+flare*(rare?.18:.34)
 const angle=.29+1.45*u
 const distanceToShip=rare?5.3:5.7+smoothBand(.02,1.86,age)*27
 if(!crashed){
  camera.position.set(x+Math.sin(angle)*6,h+1.71-2.66*Math.sin(a*5),z+Math.cos(angle)*6)
  camera.lookAt(x,h+1.88,z)
 }else{
  const side=angle+(age*.34)
  camera.position.set(x+Math.sin(side)*distanceToShip,3.47+(rare?-.96:23)*smoothBand(.04,1.87,age)+(rare?0:3.5*Math.exp(-age)),z+Math.cos(side)*distanceToShip)
  camera.lookAt(x,rare?1.51:1.72+6*Math.sin(age*1.31),z)
 }
 camera.position.x+=Math.sin(t*.129)*shake;camera.position.y+=Math.sin(t*.086)*shake
 $('dropText').textContent=!crashed?'04   /   ВХОД В АТМОСФЕРУ':rare?'АВАРИЙНАЯ ПОСАДКА':'КАТАПУЛЬТИРОВАНИЕ'
}
