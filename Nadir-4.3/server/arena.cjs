'use strict'
const fs=require('node:fs'),path=require('node:path')
const {randomBytes}=require('node:crypto')
const {requireThat,role}=require('./accounts.cjs')
// Compile only our four bundled game modules. Each arena owns its loot and navigation state.
const root=fs.existsSync(path.join(__dirname,'engine.js'))?__dirname:path.dirname(__dirname)
const makeWorld=new Function(['engine','traversal','loot','missions'].map(name=>fs.readFileSync(path.join(root,name+'.js'),'utf8')).join('\n')+
 '\nreturn {developerLoadout,guns,modes,sectors,pilotLevel,loadSector,placeLanding,setWreck,finishCount,normalizeFinishes,consumables,makePlayer,applyControl,initMission,resetSupplies,snapshot,missionFrame,activeDrops,combat,tickMission,botThink,verticalStep,legal,roofUnder,floorLoot,notifyPlayer}')
const {guns,modes,consumables,sectors,pilotLevel,finishCount,normalizeFinishes}=makeWorld()
const tests=Object.keys(modes).filter(key=>modes[key].experimental)
function giveGun(p,i){
 if(!p.owned.includes(i))p.owned.push(i)
 p.rounds[i]=guns[i].mag;p.reserve[i]=Math.max(p.reserve[i],guns[i].mag*3)
}
class Arena{
 constructor(code,leader,mode,db,{title='Отряд',map='frontier',access='code',secret=null}={}){
  this.code=code;this.leader=leader;this.db=db;this.members=new Map();this.players=[]
  this.title=title;this.map=map;this.access=access;this.secret=secret
  this.world=makeWorld();this.seq=0;this.locked=false;this.friends=true
  if(map!=='frontier')this.world.loadSector(map)
  this.last=performance.now();this.reset(mode,false)
 }
 reset(mode,battle,bots=0){
  requireThat(Number.isInteger(bots)&&bots>=0&&bots<=16,'Выбери от 0 до 16 ботов')
  requireThat(Object.hasOwn(modes,mode),'Режим не найден')
  requireThat(this.members.size<=modes[mode].capacity,'Слишком много участников')
  if(modes[mode].experimental)for(const peer of this.members.values())requireThat(this.db.find(peer.id).developer,'Только ранний доступ')
  const now=performance.now()
  this.game={mode,phase:battle?'battle':'lobby',round:randomBytes(8).toString('hex'),start:now+(battle&&mode!=='lab'?6000:0),
   winner:'',totals:[0,0],events:0,test:!!modes[mode].experimental||!!this.practice||(battle&&this.members.size<2)}
  this.world.setWreck(null);this.world.resetSupplies();this.world.initMission(this.game)
  this.players=[]
  for(const peer of this.members.values())this.spawn(peer)
  if(this.practice&&battle)this.train()
  else if(battle&&bots)this.train(this.players.length+bots)
  if(battle&&mode!=='lab')this.world.placeLanding(this.game,this.players)
 }
 checkJoin(peer){
  requireThat(!this.locked,'Вход на сервер закрыт')
  requireThat(!this.game.winner&&!(this.game.mode==='survival'&&this.game.phase==='battle'),'Дождись нового раунда')
  requireThat(this.members.size<modes[this.game.mode].capacity,'Все места заняты')
  if(modes[this.game.mode].experimental)requireThat(this.db.find(peer.id).developer,'Режим раннего доступа')
 }
 join(peer){
  this.checkJoin(peer)
  this.spawn(peer);this.members.set(peer.ref,peer);peer.arena=this
  if(!this.leader)this.leader=peer
 }
 spawn(peer){
  const u=this.db.find(peer.id),p=this.world.makePlayer(peer.ref,u.name,this.players,false,this.game.mode)
  p.skin=u.skin;p.agentQuality=u.agentQuality;p.finishQuality=u.finishQuality;p.finishes=normalizeFinishes(u.finishes);p.badge=role(u);p.avatar=u.avatar;p.shield=Math.max(this.game.start,performance.now())+1450
  peer.input=null;peer.player=p;this.players.push(p)
  if(this.game.phase==='battle')this.gear(peer,true)
 }
 gear(peer,first){
  const u=this.db.find(peer.id),p=peer.player
  if(u.developer)this.world.developerLoadout(p)
  if(this.game.mode==='lab'){
   guns.forEach((g,i)=>giveGun(p,i));p.items.fill(8)
  }else if(this.game.mode!=='race'){
   for(const i of u.inventory.guns)giveGun(p,i)
   if(first&&u.inventory.items.some(Boolean))peer.delivery=this.deliver(peer).catch(()=>peer.send({type:'warning',reason:'Склад временно недоступен'}))
  }
 }
 async deliver(peer,live=false){
  const player=peer.player
  if(!player?.hp||this.game.phase!=='battle'||this.game.winner)return false
  let items
  await this.db.update(peer.id,u=>{items=u.inventory.items.slice();u.inventory.items.fill(0)})
  if(player!==peer.player||!player.hp||this.game.winner){
   await this.db.update(peer.id,u=>items.forEach((n,i)=>u.inventory.items[i]+=n))
   return false
  }
  items.forEach((n,i)=>player.items[i]+=n)
  if(live)this.game.test=true
  peer.pushProfile()
  return items.some(Boolean)
 }
 remove(peer){
  this.players=this.players.filter(p=>p.id!==peer.ref);this.members.delete(peer.ref)
  peer.arena=peer.player=peer.input=null
  if(this.leader===peer)this.leader=this.members.values().next().value
  if(this.game.phase==='lobby'&&this.members.size)this.reset(this.game.mode,false)
 }
 addBot(x,z,roof=false){
  const {mode,phase,winner}=this.game
  requireThat(phase==='battle'&&!winner,'Сначала начни бой')
  const replace=this.players.filter(p=>p.bot).length>=16||this.practice&&this.players.length>=modes[mode].capacity
  const previous=replace&&this.players.findLast(p=>p.bot)
  requireThat(!replace||previous,'Все места заняты')
  requireThat(Number.isFinite(x)&&Number.isFinite(z),'Укажи X и Z')
  const floor=roof?this.world.roofUnder(x,z,60):0
  requireThat(!roof||floor>0,'В этой точке нет крыши')
  requireThat(this.world.legal(x,z,floor)&&!this.players.some(p=>p!==previous&&p.hp&&Math.abs(p.floor-floor)<2&&Math.hypot(p.x-x,p.z-z)<1.15),'Точка занята или вне карты')
  if(previous)this.players.splice(this.players.indexOf(previous),1)
  const bot=this.world.makePlayer('bot'+randomBytes(6).toString('hex'),'Дрон',this.players,true,mode)
  Object.assign(bot,{x,z,floor,name:'Дрон '+(bot.index+1),shield:Math.max(this.game.start,performance.now())+800})
  this.players.push(bot);this.game.test=true
 }
 train(target=modes[this.game.mode].capacity){
  while(this.players.length<target){
   const b=this.world.makePlayer('bot'+randomBytes(6).toString('hex'),'Дрон '+(this.players.length+1),this.players,true,this.game.mode)
   b.shield=this.game.start+1450;this.players.push(b)
  }
  this.game.test=true
 }
 grant(peer,kind,i,count){
  const p=peer.player
  if(kind==='skin'){p.skin=i;return true}
  if(!p.hp||this.game.phase!=='battle'||this.game.winner)return false
  if(kind==='gun'){giveGun(p,i);p.gun=i;p.reload=0;p.override=true}
  else p.items[i]+=count
  this.game.test=true
  this.world.notifyPlayer(p,'Получено · '+(kind==='gun'?guns[i]:consumables[i]).name)
  return true
 }
 tools(peer,flags){
  requireThat(this.game.phase==='battle'&&!this.game.winner,'Нужен активный бой')
  const p=peer.player
  if(p.flying&&!flags.flying){
   const dest=this.world.floorLoot(p)
   Object.assign(p,{x:dest.x,z:dest.z,floor:0,fall:null,hook:null,grapple:0,jump:0,life:p.life+1})
  }
  if(flags.flying)Object.assign(p,{jet:null,fall:null,hook:null,takeoff:-Infinity,crouch:false})
  p.flying=!!flags.flying;p.god=!!flags.god;p.infinite=!!flags.infinite
  if(p.infinite){p.reload=0;for(const i of p.owned)p.rounds[i]=guns[i].mag}
  this.game.test=true
 }
 frame(){
  const w=this.world,g=this.game,now=performance.now()
  return {...g,elapsed:Math.max(0,Math.floor((now-g.start)/1000)),...w.missionFrame(g),type:'frame',seq:++this.seq,lead:this.leader?.ref,phase:g.winner?'over':g.phase,
   map:this.map,title:this.title,access:this.access,dedicated:!!this.dedicated,port:this.node?.port,
   drop:Math.max(0,Math.round(g.start-now)),friends:this.friends&&!this.locked,
   players:this.players.map(p=>({...w.snapshot(p,now),badge:p.badge,avatar:p.avatar,flying:p.flying,god:p.god,infinite:p.infinite})),
   drops:g.phase==='lobby'?[]:w.activeDrops(now,g.mode).map(d=>d.kind==='pack'?[d.id,d.x,d.z,d.variant]:d.id)}
 }
 broadcast(packet){
  const str=JSON.stringify(packet)
  for(const peer of this.members.values())peer.sendText(str,packet.type==='frame')
 }
 record(){
  if(this.game.test)return
  for(const peer of this.members.values()){
   const {points,eliminated,id,team}=peer.player
   const win=this.game.winner===id||this.game.winningTeam===team
   Promise.resolve(this.db.update(peer.id,u=>{
    const s=u.stats
    s.played++;s.kills+=points;s.deaths+=eliminated
    if(win)s.wins++
   })).then(()=>{if(!peer.closed)peer.pushProfile()}).catch(e=>{console.error('Stats',e.code);peer.send({type:'warning',reason:'Не удалось записать статистику'})})
  }
 }
 step(now){
  const w=this.world,g=this.game,dt=Math.min(.064,(now-this.last)/1000);this.last=now
  if(g.phase!=='battle'||g.winner)return
  for(const p of this.players){
   const peer=this.members.get(p.id),input=peer?.input,life=p.life
   if(p.bot){if(now>=g.start)w.botThink(p,this.players,dt,now,g)}
   else if(input&&input.round===g.round&&now-input.stamp<650)w.applyControl(p,input,dt,now,g)
   else {p.fire=false;if(p.hp&&!p.flying)w.verticalStep(p,now,g)}
   if(now>=g.start)w.combat(p,this.players,now,g)
   if(peer&&p.life!==life)this.gear(peer,false)
   if(g.winner)break
  }
  w.tickMission(g,this.players,now,dt)
  if(g.winner)this.record()
 }
}
module.exports={Arena,modes,guns,consumables,tests,root,sectors,pilotLevel,finishCount,normalizeFinishes}
