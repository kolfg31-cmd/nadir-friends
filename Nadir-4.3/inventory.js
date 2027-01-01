const skins=['Пионер','Хищник','Призма','Фантом']
function skinLabel(){$('skin').textContent='Инвентарь  ·  '+skins[skin]+'  ›'}
skinLabel()
const samples=[mascot]
function setSkin(index,quality=4){
 mascot.root.visible=false;skin=index
 mascot=samples.find(g=>g.skin===skin&&g.quality===quality)
 if(!mascot){mascot=trooper(0,skin,-1,scene,quality);samples.push(mascot)}
 mascot.root.visible=!state||state.phase==='lobby';skinLabel()
}
let bagKey='',lastTake=-1000,lastId=0
function consume(index){
 if(!isPlaying())return
 if(!me.items[index])return tip(battleKit[index].name+' · нет в рюкзаке')
 use++;item=index
 if(!host)sendFrame()
}
function drawBag(){
 const key=JSON.stringify([bindings42,state.mode,me.owned,me.gun,me.rounds,me.reserve,me.items])
 if(key===bagKey)return
 bagKey=key
 function entry(parent,title,text,hint,color,select){
  const btn=document.createElement('button')
  btn.style.borderLeft='4px solid '+color
  btn.textContent=title
  for(const [tag,line] of [['span',text],['small',hint]]){
   const el=document.createElement(tag);el.textContent=line;btn.append(el)
  }
  btn.onclick=()=>{$('bag').close();select()}
  $(parent).append(btn);return btn
 }
 $('equipment').replaceChildren();$('goods').replaceChildren()
 for(const i of me.owned){
  const g=guns[i],count=g.melee?'Ближний бой':me.rounds[i]+' / '+(state.mode==='race'||i===backup?'∞':me.reserve[i])
  const btn=entry('equipment',(i===me.gun?'✓ ':'')+g.name,g.type,count,g.tint,()=>equip(i))
  btn.classList.toggle('selected',i===me.gun)
 }
 battleKit.forEach((g,i)=>{
  entry('goods',g.name+' × '+(me.items[i]||0),g.info,touch?'Использовать':['H','B','F','T','X','Z',label42(bindings42.Molotov),label42(bindings42.Flash),label42(bindings42.Jet)][i],g.color,()=>consume(i)).disabled=!me.items[i]
 })
}
function openBag(){
 if(!isPlaying())return
 drawBag();show('bag')
}
$('bagBtn').onclick=openBag
function nearestDrop(){
 let best=2.66,result
 for(const d of state.drops){
  const len=distance(view,d)
  if(len<best&&canReach(view,d)){best=len;result=d}
 }
 return result
}
function dropColor(d){
 return d.kind==='item'?battleKit[d.variant].color:d.kind==='gun'?guns[d.variant].tint:d.kind==='ammo'?'#ffde87':'#eebbff'
}
function collect(d){
 if(!isPlaying())return
 d=d||nearestDrop()
 if(!d)return
 const now=performance.now()
 if(d.id===lastId&&now-lastTake<560)return
 lastTake=now;lastId=d.id;pick++;dropId=d.id
 if(!host)sendFrame()
}
$('pickup').onclick=()=>collect()
function updateItems(t){
 if($('bag').open)drawBag()
 const d=isPlaying()&&nearestDrop()
 $('pickup').hidden=!d
 if(d){
  const title=d.kind==='gun'?guns[d.variant].name:d.kind==='item'?battleKit[d.variant].name:d.kind==='ammo'?'Патроны':'Трофеи · '+guns[d.variant].name
  $('pickup').setAttribute('aria-label','Поднять · '+title)
  $('lootName').textContent=(touch?'':'E · ')+title
  $('pickup').style.borderColor=dropColor(d)
  if($('autoTake').checked&&['ammo','item'].includes(d.kind)&&distance(view,d)<1.65)collect(d)
 }
 $('lootName').hidden=!d
 drawRadar(t)
}
const radar=$('radar').getContext('2d')
function drawRadar(t){
 const c=radar;c.clearRect(0,0,300,300);c.save();c.translate(150,150)
 c.strokeStyle='#a5eaff3f';c.lineWidth=2
 for(const r of [69,139]){c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
 c.rotate(-(xrActive?xrHeading:view.a));c.scale(5,5);c.translate(-view.x,-view.z)
 c.fillStyle='#7290a3';c.strokeStyle='#fc9778';c.lineWidth=.85;c.strokeRect(-arenaHalf,-arenaHalf,arenaHalf*2,arenaHalf*2)
 for(const [x,z,w,h,,under] of cover)if(!under)c.fillRect(x-w/2,z-h/2,w,h)
 function dot(p,r,color){
  c.fillStyle=color;c.beginPath();c.arc(p.x,p.z,r,0,Math.PI*2);c.fill()
 }
 function beacon(target,tint){
  const k=Math.min(1,25/Math.max(.01,distance(view,target)))
  const point={x:view.x+(target.x-view.x)*k,z:view.z+(target.z-view.z)*k}
  dot(point,2.1,'#031222');dot(point,1.58,tint)
 }
 if(state.hold)beacon(centerGoal,squads[state.control]?.color||'#ffcb61')
 if(state.carriers)flagBases.forEach((base,i)=>{
  const carrier=state.players.find(p=>p.id===state.carriers[i])
  beacon(base,squads[i].color)
  if(carrier&&carrier.id!==clientId)beacon(carrier,'#ffff88')
 })
 if(state.radius){
  c.strokeStyle='#ff6761';c.lineWidth=.64;c.beginPath();c.arc(0,0,state.radius,0,Math.PI*2);c.stroke()
  if(distance(view,centerGoal)>state.radius*.67)beacon(centerGoal,'#7eff99')
 }
 for(const d of state.drops)if(distance(view,d)<31)dot(d,d.kind==='pack'?1.5:1,dropColor(d))
 for(const p of state.players)if(p.id!==clientId&&p.hp){
  if(sameSide(me,p)){
   c.fillStyle=squads[p.team].color;c.strokeStyle='#04142a';c.lineWidth=.42
   c.fillRect(p.x-1.24,p.z-1.24,2.48,2.48);c.strokeRect(p.x-1.24,p.z-1.24,2.48,2.48)
  }else if(flashes.get(p.id)>t-750)dot(p,1.8,'#ff453b')
 }
 c.restore();c.beginPath();c.moveTo(150,128);c.lineTo(163,165);c.lineTo(150,158);c.lineTo(137,165);c.closePath()
 c.fillStyle='#fff';c.fill();c.strokeStyle='#043341';c.lineWidth=3;c.stroke()
}
