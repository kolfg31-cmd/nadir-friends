'use strict'
const {randomUUID,randomBytes,randomInt,scrypt,timingSafeEqual}=require('node:crypto')
const {promisify}=require('node:util')
const derive=promisify(scrypt)
const {requireThat}=require('./accounts.cjs')
const {modes,sectors,pilotLevel}=require('./arena.cjs')
const ACCEPT_MS=10000
const validKey=(catalog,key)=>typeof key==='string'&&Object.hasOwn(catalog,key)
const publicModes=Object.fromEntries(Object.entries(modes).filter(([,v])=>!v.experimental))
const needsPassword=access=>access==='private'||access==='protected'

async function roomOptions(d,p){
 const map=d.map??'frontier'
 requireThat(validKey(sectors,map),'Неизвестная карта')
 const access=d.practice?'practice':d.access??'code'
 requireThat(['public','protected','private','code','practice'].includes(access),'Выбери тип сервера')
 const title=String(d.title??('Отряд '+p.name)).normalize('NFKC').trim().replace(/ +/g,' ')
 requireThat(/^[\p{L}\p{N}][\p{L}\p{N} _.,!#·()\-]{1,31}$/u.test(title),'Для названия нужны 2–32 символа. Используй буквы, цифры и пробелы.')
 let secret=null
 if(needsPassword(access)){
  requireThat(typeof d.password==='string'&&d.password.trim().length>=4&&d.password.length<=48,'Пароль должен содержать от 4 до 48 символов')
  const salt=randomBytes(16)
  secret={salt,hash:await derive(d.password,salt,32)}
 }
 return {title,map,access,secret}
}
async function checkPassword(arena,peer,password){
 if(!arena.secret)return
 requireThat(typeof password==='string'&&password,'Нужен пароль')
 requireThat(password.length<=48,'Неверный пароль')
 const now=Date.now()
 requireThat(!(peer.tryAfter>now),'Подожди перед следующей попыткой')
 peer.tryAfter=now+1200
 const {hash,salt}=arena.secret
 requireThat(timingSafeEqual(hash,await derive(password,salt,32)),'Неверный пароль')
 peer.tryAfter=0
}
function directory(arenas,peer,profile,lookup){
 const rows=[]
 for(const room of arenas.values()){
  if(room.practice||room.access==='match'||room.game.winner)continue
  if(!['public','protected'].includes(room.access)&&room.code!==lookup)continue
  const {mode,phase}=room.game
  if(modes[mode].experimental&&!profile.developer)continue
  const total=room.players.filter(p=>!p.bot).length,capacity=modes[mode].capacity
  const status=room.locked?'locked':total>=capacity?'full':phase==='battle'&&mode==='survival'?'watch':'open'
  rows.push({title:room.title,port:room.node?.port,dedicated:!!room.dedicated,code:room.code,mode,map:room.map,total,capacity,phase,status,password:!!room.secret,ping:peer.rtt??null})
 }
 return rows
}
function selected(values,catalog){
 requireThat(Array.isArray(values)&&values.length>0&&values.length<=Object.keys(catalog).length&&
  values.every(key=>validKey(catalog,key)),'Отметь доступные режимы и карты')
 return [...new Set(values)]
}
function teams(members){
 const order=[...members].sort((a,b)=>b.level-a.level),out=[],points=[0,0]
 for(let i=0;i<order.length;i+=2){
  const pair=order.slice(i,i+2)
  if(points[0]>points[1])pair.reverse()
  points[0]+=pair[0].level;points[1]+=pair[1].level
  out.push(...pair)
 }
 return out
}
// One ticket per connection. Only this process can start a round or move its deadline.
function matchmaker(launch,clock=()=>performance.now()){
 const tickets=new Map(),offers=new Set()
 function waiting(t,message=''){
  t.offer=null
  t.peer.send({type:'queue',state:'searching',elapsed:clock()-t.since,level:t.level,ping:t.peer.rtt??null,message})
 }
 function idle(t,message){
  tickets.delete(t.peer)
  t.peer.send({type:'queue',state:'idle',message})
 }
 function search(peer,profile,d){
  requireThat(!tickets.has(peer)&&!peer.arena,'Ты уже в очереди или матче')
  const t={peer,level:pilotLevel(profile.stats),since:clock(),maps:selected(d.maps,sectors),modes:selected(d.modes,publicModes)}
  tickets.set(peer,t);waiting(t)
 }
 function publish(o){
  for(const t of o.group)t.peer.send({type:'queue',state:'found',id:o.id,map:o.map,mode:o.mode,
   count:o.group.length,ready:o.ready.size,accepted:o.ready.has(t),left:Math.max(0,o.end-clock()),ping:t.peer.rtt,level:t.level})
 }
 function dissolve(o,absent){
  offers.delete(o)
  for(const t of o.group){
   if(absent?t===absent:!o.ready.has(t))idle(t,absent?'Поиск остановлен':'Время подтверждения истекло')
   else waiting(t,'Не все подтвердили. Продолжаем поиск.')
  }
 }
 function cancel(peer){
  const t=tickets.get(peer)
  if(!t)return
  if(t.offer)dissolve(t.offer,t)
  else idle(t,'Поиск остановлен')
 }
 function accept(peer,id){
  const t=tickets.get(peer),o=t?.offer
  requireThat(o&&o.id===id,'Предложение уже не действует')
  if(clock()>=o.end){dissolve(o);return}
  o.ready.add(t)
  if(o.ready.size!==o.group.length){publish(o);return}
  offers.delete(o)
  for(const q of o.group)tickets.delete(q.peer)
  try{
   const group=modes[o.mode].teams?teams(o.group):o.group
   launch(group.map(q=>q.peer),o.mode,o.map)
  }catch{
   for(const q of o.group)idle(q,'Не удалось запустить матч. Повтори поиск.')
  }
 }
 let last=-Infinity
 function tick(){
  const now=clock()
  for(const o of offers)if(now>=o.end)dissolve(o)
  if(now-last<400)return
  last=now
  const pool=[...tickets.values()].filter(t=>!t.offer&&Number.isFinite(t.peer.rtt))
  if(pool.length<2)return
  for(const a of pool){
   if(a.offer)continue
   const age=(now-a.since)/1000
   const candidates=[]
   for(const b of pool){
    if(b===a||b.offer)continue
    const levels=Math.abs(a.level-b.level),lag=Math.abs(a.peer.rtt-b.peer.rtt)
    // Prefer close levels and low, similar round-trip times. Relax for a small population.
    if(age<45&&(levels>3+Math.floor(age/3)||lag>65+age*7))continue
    candidates.push({b,cost:levels*35+lag+.35*b.peer.rtt})
   }
   candidates.sort((x,y)=>x.cost-y.cost)
   let best,ties=0
   for(const mode of a.modes)for(const map of a.maps){
    const rule=modes[mode],group=[a]
    const costs=[]
    let cost=0
    for(const entry of candidates){
     if(!entry.b.modes.includes(mode)||!entry.b.maps.includes(map))continue
     group.push(entry.b);cost+=entry.cost;costs.push(entry.cost)
     if(group.length===rule.capacity)break
    }
    if(rule.teams&&group.length%2&&group.length>1){group.pop();cost-=costs.pop()}
    if(group.length<2||group.length<rule.capacity&&age<3)continue
    if(!best||group.length>best.group.length||group.length===best.group.length&&cost<best.cost){
     best={group,mode,map,cost};ties=1
    }else if(group.length===best.group.length&&cost===best.cost&&randomInt(++ties)===0)best={group,mode,map,cost}
   }
   if(!best)continue
   const o={...best,id:randomUUID(),end:clock()+ACCEPT_MS,ready:new Set()}
   offers.add(o)
   for(const t of o.group)t.offer=o
   publish(o)
  }
 }
 return {tick,search,accept,cancel,has:peer=>tickets.has(peer)}
}
module.exports={matchmaker,roomOptions,checkPassword,directory,ACCEPT_MS}
