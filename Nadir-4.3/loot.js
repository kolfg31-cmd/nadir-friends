// The host owns the supply points and the contents of every dropped pack.
const supply=[],packs=[]
let packNumber=0
function resetSupplies(){
 supply.length=0;packs.length=0;packNumber=0
 function add(x,z,kind,variant){
  if(!legal(x,z))throw Error('Недоступная точка снабжения '+x+' '+z)
  supply.push({id:supply.length+1,x,z,kind,variant,ready:0})
 }
 sites.forEach(([x,z],i)=>{
  const angle=Math.atan2(-x,z)
  add(x+Math.sin(angle)*3,z-Math.cos(angle)*3,'gun',1+i%5)
  let side=3.1
  if(!legal(x-Math.cos(angle)*side,z-Math.sin(angle)*side))side=-side
  add(x-Math.cos(angle)*side,z-Math.sin(angle)*side,'item',i%3)
 })
 for(const a of [-1,1])for(const b of [-1,1]){
  add(a*54,b*50,'gun',a===b?16:15)
  add(a*33,b*48,'gun',a===b?14:13)
  add(a*49,b*15,'gun',17)
  add(a*20,b*34,'gun',a===b?13:14)
  add(a*21,b*20,'gun',a===b?17:15)
  add(a*43,b*20,'item',3);add(a*23,b*60,'item',4)
  add(a*57,b*43,'ammo',0);add(a*61,b*23,'item',0)
  add(a*12,b*55,'item',2);add(a*37,b*62,'item',1)
  add(a*12,b*13,'item',4);add(a*31,b*12,'item',3)
  add(a*13,b*16,'ammo',0)
  add(a*32,b*21,'gun',a===b?3:2)
  add(a*22,b*34,'item',1)
  add(a*17,b*12,'item',0)
  add(a*32,b*9,'ammo',0)
  add(a*11,b*31,'gun',a===1?1:4)
  add(a*4,b*4,'gun',5)
  add(a*6,b*25,'item',5)
  add(a*28,b*15,'gun',a===b?6:7)
  add(a*41,b*35,'gun',a===b?8:9)
  add(a*13,b*6,'gun',a===b?11:10)
  add(a*34,b*41,'gun',a===b?10:11)
  add(a*3,b*35,'gun',a===b?7:6)
  add(a*34,b*32,'gun',18);add(a*3,b*7,'item',8)
  add(a*21,b*28,'item',6);add(a*38,b*12,'item',7)
 }
 for(const sign of [-1,1]){
  add(sign*51,0,'gun',16);add(sign*51,7,'ammo',0);add(sign*51,-7,'item',4)
  add(sign*19,0,'ammo',0);add(0,sign*22,'ammo',0)
 }
}
function dropPack(p,now){
 const weapons=p.developerKit?[0]:p.owned.filter(i=>i!==backup)
 p.dropId=1000+packNumber++
 packs.push({id:p.dropId,kind:'pack',variant:weapons.includes(p.gun)?p.gun:weapons[0],
  ...floorLoot(p),weapons,rounds:p.rounds.slice(),reserve:p.reserve.slice(),items:p.items.slice(),expires:now+60000})
 if(packs.length>24)packs.shift()
 p.owned=[];p.rounds.fill(0);p.reserve.fill(0);p.items.fill(0);p.reload=0
}
function activeDrops(now,mode='classic'){
 for(let i=packs.length-1;i>=0;i--)if(now>=packs[i].expires)packs.splice(i,1)
 return supply.concat(packs).filter(d=>(d.ready??0)<=now&&(mode!=='race'||(d.kind==='item'&&d.variant!==3))).map(d=>({id:d.id,x:round(d.x),z:round(d.z),kind:d.kind,variant:d.variant}))
}
function unpackDrops(list){
 if(!Array.isArray(list))return []
 return list.slice(0,supply.length+24).map(v=>{
  if(Number.isInteger(v))return supply[v-1]
  if(Array.isArray(v)&&v.every(Number.isFinite)&&guns[v[3]])return {id:v[0],x:v[1],z:v[2],kind:'pack',variant:v[3]}
 }).filter(Boolean)
}
function equipGun(p,index,now){
 if(p.gun===index)return
 p.gun=index;p.reload=0;p.next=Math.max(p.next,now+195)
}
function notifyPlayer(p,message){p.note++;p.message=message}
function canReach(p,drop){
 if(p.hook||p.floor>1)return false
 const dist=distance(p,drop)
 if(dist>2.65)return false
 if(dist<.01)return true
 return dist<=obstacle(p.x,p.z,(drop.x-p.x)/dist,(drop.z-p.z)/dist)
}
function takeDrop(p,id,now){
 if(!p.hp)return
 const d=supply.find(s=>s.id===id&&s.ready<=now)||packs.find(s=>s.id===id&&s.expires>now)
 if(p.mode==='race'&&(d?.kind!=='item'||d.variant===3))return
 if(!d||!canReach(p,d))return notifyPlayer(p,'Подойди ближе или выбери другую находку')
 let added=0,ammo=0,gear=0
 function receiveGun(index,loaded,spare){
  if(!p.owned.includes(index)){
   p.owned.push(index);p.rounds[index]=loaded;added++
  }else spare+=loaded
  p.reserve[index]+=spare;ammo+=spare
 }
 switch(d.kind){
  case 'pack':
   for(const i of d.weapons)receiveGun(i,d.rounds[i],d.reserve[i])
   d.items.forEach((v,i)=>{p.items[i]+=v;gear+=v})
   packs.splice(packs.indexOf(d),1)
   notifyPlayer(p,'Трофеи · оружие +'+added+' · патроны +'+ammo+' · предметы +'+gear)
   break
  case 'gun':{
   const i=d.variant
   receiveGun(i,guns[i].mag,2*guns[i].mag)
   if(added)equipGun(p,i,now)
   notifyPlayer(p,guns[i].name+(guns[i].melee?' · '+(added?'в руках':'уже есть'):' · +'+ammo+' в запас'))
   break
  }
  case 'ammo':
   for(const i of p.owned)if(i!==backup){const n=guns[i].mag*2;p.reserve[i]+=n;ammo+=n}
   notifyPlayer(p,'Боезапас +'+ammo)
   break
  case 'item':
   p.items[d.variant]++;notifyPlayer(p,battleKit[d.variant].name+' · в рюкзаке')
 }
 if(d.kind!=='pack')d.ready=now+(d.kind==='gun'?32000:21000)
}
function useItem(p,id,now,match){
 if(!p.hp||!Number.isInteger(id)||!p.items[id])return
 if(id===0&&p.hp>=100)return notifyPlayer(p,'Здоровье полное')
 if(id===1&&p.armor>=75)return notifyPlayer(p,'Броня полная')
 if(id===2&&p.sprint>now)return notifyPlayer(p,'Ускоритель уже действует')
 if(id===4&&p.shield>now)return notifyPlayer(p,'Щит уже действует')
 if(id===8){
  if(!startJet(p,now))return notifyPlayer(p,'Ранцу нужно свободное место сверху')
 }
 if(id===3||id===5||id===6||id===7){
  if(!match?.ordnance||(id===3&&p.mode==='race'&&!p.developerKit)||match.ordnance.length>=16||now<p.throwUntil)return notifyPlayer(p,'Граната пока недоступна')
  throwGrenade(p,match,now,id===5,id)
 }
 p.items[id]--
 if(id===0)p.hp=Math.min(100,p.hp+45)
 if(id===1)p.armor=Math.min(75,p.armor+35)
 if(id===2)p.sprint=now+12000
 if(id===4)p.shield=now+6000
 notifyPlayer(p,battleKit[id].name+' · использовано')
}
// A grid with one-metre cells keeps bots moving through the outer hangars.
const navSize=arenaHalf*2-1
const navPoint=i=>({x:i%navSize-arenaHalf+1,z:Math.floor(i/navSize)-arenaHalf+1})
const passable=new Uint8Array(navSize*navSize)
function loadSector(name){
 if(!Object.hasOwn(sectors,name))throw Error('Неизвестная карта')
 wreckKey='';indexSector(name);rebuildNavigation();resetSupplies()
}
let wreckKey=''
function rebuildNavigation(){
 for(let i=0;i<passable.length;i++){
  const {x,z}=navPoint(i);passable[i]=legal(x,z)?1:0
 }
}
function setWreck(landing){
 const on=landing?.variant==='hull',key=on?activeSector+'-'+landing.x+'-'+landing.z:''
 if(wreckKey===key)return
 wreckKey=key;indexSector(activeSector,on?landing:null);rebuildNavigation()
}
function landingPlan(random=Math.random){
 const rare=random()<.30
 return {variant:rare?'hull':'burst',x:rare?50:0,z:rare?56:0,turn:round(random()*Math.PI*2)}
}
function placeLanding(game,list,plan=landingPlan()){
 game.landing=plan
 setWreck(plan)
 if(plan.variant!=='hull')return
 for(let i=0;i<list.length;i++){
  const p=list[i],a=plan.turn+i*Math.PI*2/list.length
  p.x=round(plan.x+Math.sin(a)*3.76);p.z=round(plan.z-Math.cos(a)*3.76)
  p.a=a;p.pitch=0;p.shield=game.start+1800
 }
}
loadSector(activeSector)
const routeLinks=new Int16Array(passable.length),routeQueue=new Uint16Array(passable.length)
const routeDirs=[-navSize,navSize,-1,1]
function planRoute(p,target,now){
 const cell=q=>clamp(Math.round(q.x)+arenaHalf-1,0,navSize-1)+navSize*clamp(Math.round(q.z)+arenaHalf-1,0,navSize-1)
 const start=cell(p),end=cell(target)
 const previous=routeLinks.fill(-1),queue=routeQueue
 let tail=1;queue[0]=start;previous[start]=start
 let nearest=start,minimum=Infinity
 for(let j=0;j<tail;j++){
  const i=queue[j]
  const d=(i%navSize-arenaHalf+1-target.x)**2+(Math.floor(i/navSize)-arenaHalf+1-target.z)**2
  if(d<minimum){nearest=i;minimum=d}
  if(i===end||d<1.69)break
  for(const delta of routeDirs){
   const next=i+delta
   if(!passable[next]||previous[next]!==-1)continue
   if(Math.abs(next%navSize-i%navSize)>1)continue
   previous[next]=i;queue[tail++]=next
  }
 }
 const steps=[]
 for(let i=nearest;i!==start;i=previous[i])steps.push(navPoint(i))
 return {target:target.id,steps:steps.reverse(),expires:now+1550}
}
