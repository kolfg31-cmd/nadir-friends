const arenaHalf=72
const sites=[[-37,37],[37,-37],[-37,-37],[37,37],[0,41],[0,-41],[41,0],[-41,0]]
const cover=[]
for(let side of [-1,1]){
 for(let sign of [-1,1]){
  cover.push([side*10,sign*10,5.6,3,3.8],[side*17,sign*6,2.4,4,2.7],[side*5,sign*17,3.6,2.6,2.45])
  cover.push([side*24,sign*24,6,6,8.5],[side*24,sign*12,4,8,2.9],
   [side*12,sign*25,8,3,3.2],[side*29,sign*35,7,3.2,3.8],
   [side*37,sign*17,4,9,5.5],[side*17,sign*37,5,4,4.2],
   [side*7,sign*40,3,6,2.6],[side*42,sign*6,5,2.5,2.5],
   [side*42,sign*28,3,4,3.4],[side*26,sign*42,4,2.5,2.4])
 }
 cover.push([side*6,0,2.5,6,3.2],[0,side*7,4.4,2.3,2.25])
 cover.push([side*31,0,3.5,8,4.5],[0,side*31,9,3.5,4.5])
}
// The outer districts share these dimensions with rendering, AI and host collision.
const shafts=[],craters=[],outposts=[]
for(const a of [-1,1]){
 const tunnel=[51*a,0,6,22,5.3,4.15]
 shafts.push(tunnel);cover.push(tunnel)
 cover.push([47*a,0,2,22,5.3],[55*a,0,2,22,5.3],[64*a,0,5,12,8.7])
 cover.push([0,54*a,12,5,6.8],[0,65*a,7,3,3.8])
 sites.push([61*a,0],[0,60*a])
 for(const b of [-1,1]){
  craters.push([54*a,50*b,9.3])
  outposts.push([30*a,56*b])
  sites.push([63*a,62*b])
  cover.push([30*a,56*b,9,10,9.6],[20*a,53*b,4,8,4.6],[41*a,56*b,4,11,3.5],
   [28*a,66*b,15,2.4,2.7],[10*a,62*b,5,4,2.6],[13*a,47*b,8,2,3.6],
   [54*a,23*b,8,6,5.8],[63*a,32*b,4,9,4.1],[48*a,34*b,5,5,3.8],
   [46*a,45*b,5,3.8,2.4],[67*a,51*b,3,9,4.9],[56*a,65*b,11,3,2.5],[62*a,14*b,5,4,3.3])
 }
}
// The outer ring, tunnels, numbered towers and team bases are common to all sectors.
const sectors={
 frontier:{name:'Рубеж',detail:'Базы и тоннели',tint:'#ff925b',mist:0xb57976,key:0xffd0a6,sky:[1,1,1],panels:[0xe54918,0x168396]},
 reactor:{name:'Реактор',detail:'Башни и ближний бой',tint:'#72f5db',mist:0x538da2,key:0xc2f8ff,sky:[.43,1.52,2.1],panels:[0x2a7195,0x098978]},
 docks:{name:'Верфь',detail:'Длинные коридоры',tint:'#c4a4ff',mist:0x84709d,key:0xf7cdff,sky:[.88,.89,2.25],panels:[0x79539d,0xb17937]}
}
let activeSector='frontier'
const originalCover=cover.slice()
function sectorLayout(name){
 if(name==='frontier')return originalCover.slice()
 const layout=originalCover.filter(([x,z])=>Math.max(Math.abs(x),Math.abs(z))>35||Math.abs(x)===24&&Math.abs(z)===24)
 for(const a of [-1,1]){
  if(name==='reactor')layout.push([a*15,0,3,7,5.1],[0,a*15,7,3,5.1],[a*27,0,5,6,3.8],[0,a*27,6,4,3.8])
  else layout.push([a*8,0,2.6,22,3.4],[a*23,0,3,16,6.1],[0,a*30,14,2.4,2.6])
  for(const b of [-1,1]){
   if(name==='reactor'){
    layout.push([a*7,b*7,4.2,4.2,9.3],[a*9,b*16,3,8,2.6],[a*16,b*9,8,3,2.6],
     [a*18,b*18,3.6,3.6,4.1],[a*26,b*10,3.2,8,4.6],[a*11,b*26,8,3.2,4.6],
     [a*33,b*16,3,5,3],[a*17,b*33,5,3,3],[a*30,b*31,7,3.1,5.2])
   }else{
    layout.push([a*4,b*10,2.3,5.2,2.45],[a*6,b*19,3.8,7.2,4.8],[a*16,b*21,2.3,13,3.45],
     [a*16,b*5,2.4,7,2.4],[a*23,b*14,8,2.6,3.1],[a*34,b*11,2.4,14,4.9],
     [a*30,b*27,2.4,10,3.8],[a*21,b*30,8,2.5,3.4],[a*9,b*34,3,2.3,2.5])
   }
  }
 }
 return layout
}
function pilotLevel(stats){return 1+Math.floor((stats.kills+stats.wins*10+stats.played*2)/25)}
// Broad phase for the predictive movement and one-metre navigation grid.
const cells=Array.from({length:18*18},()=>[])
const bucket=x=>Math.max(0,Math.min(17,Math.floor((x+arenaHalf)/8)))
function indexSector(name){
 activeSector=name
 cover.splice(0,cover.length,...sectorLayout(name))
 for(const cell of cells)cell.length=0
 for(const box of cover){
 const [x,z,w,d]=box
 for(let row=bucket(z-d/2-.49);row<=bucket(z+d/2+.49);row++)
 for(let col=bucket(x-w/2-.49);col<=bucket(x+w/2+.49);col++)cells[row*18+col].push(box)
 }
}
indexSector(activeSector)
const guns=[
 {name:'Вектор',type:'Автомат',mag:30,delay:112,power:25,load:1450,range:65,tint:'#ff8755'},
 {name:'Гром',type:'Тяжёлый карабин',mag:7,delay:575,power:68,load:1730,range:85,tint:'#f8c674'},
 {name:'Искра',type:'Пистолет-пулемёт',mag:40,delay:69,power:18,load:1240,range:32,tint:'#4ce9ff'},
 {name:'Полюс',type:'Снайперская винтовка',mag:5,delay:1070,power:94,load:1960,range:140,tint:'#ca97ff'},
 {name:'Вулкан',type:'Дробовик',mag:8,delay:690,power:119,load:1870,range:22,tint:'#ff627b'},
 {name:'Титан',type:'Пулемёт',mag:72,delay:95,power:21,load:2940,range:59,tint:'#b3f37d'},
 {name:'Стриж',type:'Пистолет',mag:17,delay:162,power:28,load:890,range:36,tint:'#6be3cc'},
 {name:'Магма',type:'Тяжёлый пистолет',mag:8,delay:382,power:54,load:1220,range:52,tint:'#ffac71'},
 {name:'Шторм',type:'Скоростной автомат',mag:36,delay:83,power:21,load:1690,range:54,tint:'#88baef'},
 {name:'Оникс',type:'Тяжёлый автомат',mag:24,delay:148,power:35,load:1810,range:80,tint:'#fed65a'},
 {name:'Клык',type:'Боевой нож',melee:true,mag:0,delay:305,power:52,load:0,range:2.45,tint:'#7effd7'},
 {name:'Серп',type:'Плазменный нож',melee:true,mag:0,delay:630,power:103,load:0,range:2.15,tint:'#f8a2ff'},
 {name:'Луч',type:'Резервный бластер',mag:12,delay:238,power:19,load:1100,range:40,tint:'#9aedf4'},
 {name:'Гелиос',type:'Плазменная винтовка',mag:22,delay:172,power:44,load:1750,range:99,tint:'#49ffdf',recoil:.81,beam:true},
 {name:'Буран',type:'Автодробовик',mag:12,delay:394,power:85,load:2210,range:25,tint:'#ffa155',recoil:1.28,spread:.067},
 {name:'Зенит',type:'Рельсовая винтовка',mag:4,delay:1420,power:110,load:2380,range:144,tint:'#f8a5ff',recoil:1.52,beam:true},
 {name:'Кальдера',type:'Импульсный гранатомёт',mag:3,delay:1120,power:106,load:2550,range:46,tint:'#ff6535',recoil:1.55,blast:4.7},
 {name:'Рой',type:'Сверхскоростной ПП',mag:46,delay:57,power:15,load:1360,range:39,tint:'#e1fd6d',recoil:.55}
]
const backup=12
const squads=[
 {name:'Полярис',color:'#64e5ff',armor:0x159fe8},
 {name:'Феникс',color:'#ff916c',armor:0xff4b20}
]
const bases=squads.map((_,side)=>[[-37,37],[37,37],[0,41],[-22,39],[22,39]].map(([x,z])=>[x,side?-z:z]))
// Arena-specific balancing keeps the sustained damage increasing at each step.
const raceTiers=[
 [backup,19,238],[6,22,240],[7,38,372],[0,24,207],[2,16,126],
 [8,20,147],[14,73,499],[9,32,204],[1,61,361],[3,93,519],
 [5,23,121],[17,14,70],[13,40,189],[16,106,475],[0,27,115],
 [2,18,73],[8,22,85],[9,36,132],[14,89,310],[1,71,235],
 [3,102,320],[5,37,110],[17,20,56],[13,49,128],[15,114,279]
].map(([gun,power,delay])=>({...guns[gun],gun,power,delay}))
const killGoal=25
const finishCount=6
const validFinish=value=>Number.isInteger(value)&&value>=0&&value<finishCount?value:0
const normalizeFinishes=values=>guns.map((_,i)=>validFinish(values?.[i]))
const modes={
 classic:{name:'Все против всех',capacity:8,goal:killGoal,info:'25 убийств · до 8 бойцов',hint:'Каждый за себя'},
 team:{name:'Командный бой',capacity:10,teams:true,goal:killGoal,info:'25 убийств · 5 на 5',hint:'Полярис  /  Феникс'},
 race:{name:'Гонка вооружений',capacity:8,goal:killGoal,info:'25 ступеней · до 8 бойцов',hint:'Новое оружие за каждое убийство'},
 control:{name:'Контроль зоны',capacity:10,teams:true,goal:killGoal,info:'5 на 5 · 90 с контроля или 25 убийств',hint:'Удерживай центральное кольцо'},
 flag:{name:'Захват флага',capacity:10,teams:true,goal:killGoal,info:'5 на 5 · 3 флага или 25 убийств',hint:'Доставь чужой флаг на свою базу'},
 lab:{name:'Полигон',capacity:10,goal:killGoal,experimental:true,info:'Ранний доступ · полное снаряжение',hint:'Все виды оружия и запас предметов'},
 survival:{name:'Выживание',capacity:8,goal:killGoal,info:'Одна жизнь · до 8 бойцов',hint:'Останься последним внутри круга'}
}
function rules(mode){return Object.hasOwn(modes,mode)?modes[mode]:modes.classic}
function sameSide(p,q){return p.team>=0&&p.team===q.team}
function smallerTeam(players){
 return players.filter(p=>p.team===0).length<=players.filter(p=>p.team===1).length?0:1
}
function standings(list){
 return [...list].sort((a,b)=>b.points-a.points||a.reached-b.reached||a.index-b.index)
}
function raceWeapon(points){return raceTiers[Math.min(points,raceTiers.length-1)]}
function grantTier(p){
 const tier=raceWeapon(p.points)
 p.override=false;p.gun=tier.gun;p.owned=[tier.gun];p.reload=0
 p.rounds.fill(0);p.reserve.fill(0);p.rounds[p.gun]=tier.mag
}
function scoreKill(p,victim,match,now){
 p.points++;victim.hp=0;victim.dead=now+3000;victim.fire=false;victim.eliminated++
 match.log=p.name+'  ›  '+victim.name;p.reached=++match.events
 const goal=rules(p.mode).goal
 if(p.mode==='race'){
  if(p.points>=goal)match.winner=p.id
  else{
   grantTier(p);p.next=now+190
   notifyPlayer(p,'Уровень '+(p.points+1)+' · '+guns[p.gun].name)
  }
  return
 }
 dropPack(victim,now)
 if(rules(p.mode).teams){
  if(++match.totals[p.team]>=goal){
   match.winningTeam=p.team;match.winner='team-'+p.team
  }
 }else if(p.points>=goal)match.winner=p.id
}
const consumables=[
 {name:'Аптечка',info:'+45 здоровья',color:'#61ffb2'},
 {name:'Бронепластина',info:'+35 брони',color:'#58bfff'},
 {name:'Ускоритель',info:'Быстрый бег на 12 с',color:'#ffbb4a'},
 {name:'Граната',info:'Взрыв через 1,4 с',color:'#ff6942'},
 {name:'Эгида',info:'Щит на 6 с до атаки',color:'#9b91ff'}
]
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const clean=value=>String(value??'').replace(/[\x00-\x1f<>\u202a-\u202e]/g,'').trim()
const round=n=>Math.round(n*100)/100
function legal(x,z,floor=0){
 return Math.max(Math.abs(x),Math.abs(z))<arenaHalf-.45&&!cells[bucket(z)*18+bucket(x)].some(([a,b,w,d,h,under])=>(!under||floor+2.13>under)&&h+.119>floor&&Math.abs(a-x)<w/2+.48&&Math.abs(b-z)<d/2+.48)
}
function move(p,dx,dz){
 if(legal(p.x+dx,p.z,p.floor))p.x+=dx
 if(legal(p.x,p.z+dz,p.floor))p.z+=dz
}
// Height in metres, sampled from the same ballistic arc on the host and the client.
const jumpMs=720,jumpPeak=1.4
function jumpHeight(age){
 if(!(age>0&&age<jumpMs))return 0
 const u=age/jumpMs
 return 4*jumpPeak*u*(1-u)
}
function elevation(p,now){return p.hp?jumpHeight(now-p.takeoff):0}
function obstacle(x,z,dx,dz,origin=0,slope=0){
 let dist=145
 for(const [a,b,w,d,height,under] of cover){
  const u=(a-x-w/2)/(dx||1e-8),v=(a-x+w/2)/(dx||1e-8)
  const l=(b-z-d/2)/(dz||1e-8),r=(b-z+d/2)/(dz||1e-8)
  let near=Math.max(Math.min(u,v),Math.min(l,r))
  const far=Math.min(Math.max(u,v),Math.max(l,r))
  if(near<0&&(origin>height||under&&origin<under))near=0
  if(near<0||near>far||near>=dist)continue
  if(under&&origin+slope*near<under){
   if(slope<=0)continue
   near=(under-origin)/slope
  }
  if(origin+slope*near>height){
   if(slope>=0)continue
   near=(height-origin)/slope
  }
  if(near<=far)dist=Math.min(dist,near)
 }
 return dist
}
function aimAt(p,q){return Math.atan2(q.x-p.x,p.z-q.z)}
function distance(p,q){return Math.hypot(p.x-q.x,p.z-q.z)}
function respawn(p,players,now){
 const alive=players.filter(q=>q!==p&&q.hp>0)
 const candidates=p.team>=0?bases[p.team]:sites
 const score=point=>Math.min(100,...alive.map(q=>{
  const d=Math.hypot(point[0]-q.x,point[1]-q.z)
  return sameSide(p,q)&&d>3?d+70:d
 }))
 const [x,z]=[...candidates].sort((a,b)=>score(b)-score(a))[0]
 const gun=p.bot?[0,1,2,3,4,5,6,7,8,9,13,14,15,16,17][(p.index+p.life*3)%15]:0
 Object.assign(p,{x,z,a:Math.atan2(-x,z),pitch:0,hp:100,life:p.life+1,shield:now+1450,
  dead:0,gun,owned:[gun,backup],rounds:guns.map((g,i)=>i===gun||i===backup?g.mag:0),
  reserve:guns.map((g,i)=>i===gun?g.mag*3:0),items:consumables.map(()=>0),armor:0,sprint:0,throwUntil:0,
  floor:0,fall:null,hook:null,hookReady:0,grapple:0,crouch:false,
  reload:0,vr:null,magStep:0,magTime:0,next:0,fire:false,dashEnd:0,dashAt:0,jump:0,takeoff:-Infinity,route:null})
 if(p.mode==='race')grantTier(p)
}
function makePlayer(id,name,players,bot=false,mode='classic'){
 const cap=rules(mode).capacity
 if(players.length>=cap)throw Error('Все места заняты')
 let index=0
 while(players.some(p=>p.index===index))index++
 const team=rules(mode).teams?smallerTeam(players):-1
 const p={id,index,name:clean(name).slice(0,16)||'Пилот',bot,life:0,points:0,gun:0,shot:0,hit:0,swap:0,action:0,burst:0,eliminated:0,
  mode,team,reached:0,skin:index%4,pick:0,use:0,dash:0,note:0,message:''}
 respawn(p,players,0)
 return p
}
// The server accepts bounded avatar-relative hand positions. No absolute muzzle coordinates.
function trackedPose(v){
 if(!Array.isArray(v)||v.length!==10||v.some(x=>!Number.isFinite(x)||Math.abs(x)>3.2))return null
 for(const i of [0,3])if(Math.hypot(v[i],v[i+2])>1.16||v[i+1]<.04||v[i+1]>2.55)return null
 if(Math.abs(v[7])>1.58||![0,1].includes(v[9]))return null
 return v.slice()
}
function handOrigin(p,lift){
 const h=eye(p),base=p.floor+lift
 if(!p.vr)return [p.x,base+h,p.z]
 if(!trackedPose(p.vr))return null
 const [x,y,z]=p.vr,len=Math.hypot(x,z)
 if(len>1.16||y>h+.61||Math.abs(p.x+x)>=arenaHalf||Math.abs(p.z+z)>=arenaHalf)return null
 if(len>.001&&obstacle(p.x,p.z,x/len,z/len,h+base,(y-h)/len)<=len+.015)return null
 return [p.x+x,base+y,p.z+z]
}
function magazine(p,d,now){
 if(!p.vr||p.magGun!==p.gun){p.magStep=0;p.magGun=p.gun}
 if(!p.vr||p.reload||guns[p.gun].melee||d.magGun!==p.gun||!Number.isInteger(d.magStep))return
 const g=guns[p.gun]
 if(d.magStep===1&&!p.magStep&&p.rounds[p.gun]<g.mag&&(p.mode==='race'||p.gun===backup||p.reserve[p.gun]>0)){
  p.magStep=1;p.magTime=now
 }else if(d.magStep===2&&p.magStep===1)p.magStep=2
 else if(d.magStep===3&&p.magStep===2){
  p.magStep=0;p.reload=Math.max(now+40,p.magTime+g.load)
 }
}
function reload(p,now){
 if(p.vr)return
 if(!p.reload&&p.hp&&(p.mode==='race'||p.gun===backup||p.reserve[p.gun]>0)&&p.rounds[p.gun]<guns[p.gun].mag)p.reload=now+guns[p.gun].load
}
function combat(p,players,now,match){
 if(p.dead){if(p.mode!=='survival'&&now>=p.dead)respawn(p,players,now);return}
 const race=p.mode==='race',g=race&&!p.override?raceWeapon(p.points):guns[p.gun]
 if(p.reload&&now>=p.reload){
  const amount=Math.min(g.mag-p.rounds[p.gun],p.gun===backup||race?g.mag:p.reserve[p.gun])
  p.rounds[p.gun]+=amount
  if(p.gun!==backup&&!race)p.reserve[p.gun]-=amount
  p.reload=0
 }
 if(!p.fire||now<p.next||p.reload||p.magStep)return
 const muzzlePoint=handOrigin(p,elevation(p,now))
 if(!muzzlePoint)return
 if(!g.melee&&!p.rounds[p.gun]){reload(p,now);return}
 p.shield=0;p.next=now+(p.bot?(race?g.delay*1.65:Math.max(300,g.delay)):g.delay);p.shot++
 p.shotGun=p.gun
 if(!g.melee&&!p.infinite)p.rounds[p.gun]--
 const dx=Math.sin(p.a),dz=-Math.cos(p.a)
 const [ox,origin,oz]=muzzlePoint,slope=Math.tan(p.pitch)
 let best=Math.min(g.range,obstacle(ox,oz,dx,dz,origin,slope)),victim=null,head=false
 for(const q of players){
  if(q===p||q.dead||q.god||q.shield>now||sameSide(p,q))continue
  const x=q.x-ox,z=q.z-oz,along=dx*x+dz*z
  if(along<=0||along>=best)continue
  const lift=elevation(q,now)
  const y=origin+along*slope-lift-q.floor,side=Math.abs(dx*z-dz*x)
  const dip=q.crouch?duckDepth:0
  const spread=g.melee?.35:p.gun===4?along*.047:g.spread?along*g.spread:0
  if(g.melee&&Math.hypot(x,z,p.floor-q.floor)>g.range)continue
  if(y<.03+.23*lift/jumpPeak-spread||y>2.13-dip+spread||side>(y>1.78-dip?.37:.56)+spread)continue
  best=along;victim=q;head=y>1.79-dip
 }
 if(g.blast){
  if(slope<0&&-origin/slope<best){best=-origin/slope;victim=null}
  detonate(p,players,match,now,{x:ox+dx*Math.max(0,best-.08),y:Math.max(.06,origin+slope*Math.max(0,best-.08)),z:oz+dz*Math.max(0,best-.08)},g.blast,g.power)
 }
 p.range=round(best)
 if(victim&&!g.blast){
  const falloff=p.gun===4?clamp(1.25-best/18,.18,1):g.spread?clamp(1.18-best/19,.18,1):1
  const damage=Math.round(g.power*falloff*(head?1.55:1)*(p.bot?.43:1))
  const absorbed=Math.min(victim.armor,damage)
  victim.armor-=absorbed
  p.hit++;victim.hp=Math.max(0,victim.hp-damage+absorbed)
  if(!victim.hp)scoreKill(p,victim,match,now)
 }
 if(!p.rounds[p.gun])reload(p,now)
 if(p.bot&&!race&&!p.reload&&!p.rounds[p.gun])p.gun=backup
}
function botThink(p,players,dt,now,match){
 if(p.dead)return
 const others=players.filter(q=>p!==q&&!q.dead&&!sameSide(p,q)).sort((a,b)=>distance(a,p)-distance(b,p))
 const visible=others.find(q=>{
  const a=aimAt(p,q)
  const slope=(q.floor+eye(q)-1.62)/Math.max(.1,distance(p,q))
  return obstacle(p.x,p.z,Math.sin(a),-Math.cos(a),1.62,slope)>distance(p,q)
 })
 const q=visible||others[0]
 if(!q){p.fire=false;return}
 const a=aimAt(p,q),w=now*.001+p.index*5
 p.a=a+.04*Math.sin(w*4);p.pitch=Math.atan2(q.floor+eye(q)-1.62,Math.max(.1,distance(p,q)))
 p.fire=!!visible&&Math.sin(w*3)>.12&&now>p.shield+1200
 let direction=visible&&distance(p,q)<12?a+Math.sin(w)*1.8:a
 const objective=botGoal(p,match)
 const destination=objective||q
 if(objective&&distance(p,objective)<.8)return
 if(!visible||objective){
  if(!p.route||now>=p.route.expires||p.route.target!==destination.id)p.route=planRoute(p,destination,now)
  while(p.route.steps.length&&distance(p,p.route.steps[0])<.46)p.route.steps.shift()
  if(p.route.steps.length)direction=aimAt(p,p.route.steps[0])
  else direction=aimAt(p,destination)
  if(!visible)p.a=direction
 }
 move(p,Math.sin(direction)*dt*4.55,-Math.cos(direction)*dt*4.55)
}
function applyControl(p,input,dt,now,match){
 if(!p.hp||input.life!==p.life)return
 const a=input.a,pitch=input.pitch
 if(![a,pitch,input.x,input.z].every(Number.isFinite))return
 p.a=a%(2*Math.PI);p.pitch=clamp(pitch,-1.3,1.3)
 p.vr=trackedPose(input.vr)
 if(input.vr!=null&&!p.vr){p.fire=false;return}
 if(!p.flying)verticalStep(p,now)
 p.crouch=!p.flying&&!!input.crouch&&!p.hook
 if(!p.flying&&Number.isSafeInteger(input.grapple)&&input.grapple>p.grapple){
  p.grapple=input.grapple
  if(!pullToRoof(p,now))notifyPlayer(p,'Гарпун не зацепился')
 }
 if(!p.flying&&Number.isSafeInteger(input.jump)&&input.jump>p.jump){
  p.jump=input.jump
  if(!p.hook&&!p.fall&&now-p.takeoff>=jumpMs)p.takeoff=now
 }
 if(Number.isSafeInteger(input.dash)&&input.dash>p.dash){
  p.dash=input.dash
  if(!p.hook&&now>=p.dashAt){p.dashEnd=now+650;p.dashAt=now+1600}
 }
 const d=distance(input,p)
 if(p.flying){
  const step=dt*18+.04,amount=Math.min(1,step/(d||1))
  p.x=clamp(p.x+(input.x-p.x)*amount,-arenaHalf+.5,arenaHalf-.5)
  p.z=clamp(p.z+(input.z-p.z)*amount,-arenaHalf+.5,arenaHalf-.5)
  if(Number.isFinite(input.altitude))p.floor=clamp(input.altitude,Math.max(0,p.floor-step),Math.min(40,p.floor+step))
 }else if(d>0&&!p.hook){
  const limit=dt*(now<p.dashEnd?20:p.crouch?5:now<p.sprint?13:10)+.04
  const factor=Math.min(1,limit/d)
  const n=Math.ceil(Math.min(d,limit)/.28)
  const sx=(input.x-p.x)*factor/n,sz=(input.z-p.z)*factor/n
  for(let i=0;i<n;i++)move(p,sx,sz)
 }
 if(input.swap!==p.swap){
  if(p.owned.includes(input.slot))equipGun(p,input.slot,now)
  p.swap=input.swap
 }
 if(Number.isSafeInteger(input.pick)&&input.pick>p.pick){
  p.pick=input.pick
  takeDrop(p,input.dropId,now)
 }
 if(Number.isSafeInteger(input.use)&&input.use>p.use){
  p.use=input.use
  useItem(p,input.item,now,match)
 }
 magazine(p,input,now)
 if(input.action!==p.action){p.action=input.action;reload(p,now)}
 p.fire=!!input.fire||p.burst!==input.burst;p.burst=input.burst
}
function snapshot(p,now){
 const {id,index,name,life,hp,points,gun,shot,hit,range,bot}=p
 return {id,index,name,life,hp,points,gun,shot,hit,range,bot,skin:p.skin,aq:p.agentQuality??4,fq:p.finishQuality?.[gun]??4,finish:validFinish(p.finishes?.[gun]),armor:p.armor,
  team:p.team,reached:p.reached,shotGun:p.shotGun,...(p.vr?{vr:p.vr,magStep:p.magStep||0}:{}),
  floor:round(p.floor),crouch:p.crouch,grapple:p.grapple,hook:p.hook?[p.hook.x,p.hook.y,p.hook.z]:null,hookWait:Math.max(0,Math.round(p.hookReady-now)),
  air:hp&&now>=p.takeoff&&now-p.takeoff<jumpMs?Math.floor(now-p.takeoff):-1,
  owned:p.owned.slice(),rounds:p.rounds.slice(),reserve:p.reserve.slice(),items:p.items.slice(),
  sprint:Math.max(0,Math.round(p.sprint-now)),note:p.note,message:p.message,
  x:round(p.x),z:round(p.z),a:Math.round(p.a*1000)/1000,pitch:Math.round(p.pitch*1000)/1000,ammo:p.rounds[gun],shield:p.shield>now,guard:p.shield>now?Math.ceil(p.shield-now):0,wait:p.mode==='survival'?0:Math.max(0,p.dead-now),load:Math.max(0,p.reload-now)}
}
