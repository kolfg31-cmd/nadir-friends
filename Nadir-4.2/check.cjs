const fs=require('fs'),assert=require('node:assert')
const test=`
for(const [x,z] of sites)assert(legal(x,z))
{
 const s=makePlayer('sc','Shooter',[]),v=makePlayer('vc','Target',[s])
 Object.assign(s,{x:0,z:2,a:0,gun:0,floor:0,fire:true,infinite:true})
 Object.assign(v,{x:0,z:-2,a:Math.PI,shield:0,armor:0,floor:0})
 const shot=(height,x=0)=>{
  s.pitch=Math.atan2(height-eye(s),4);s.next=0;v.hp=100;v.x=x
  combat(s,[s,v],8000,{events:0})
  return 100-v.hp
 }
 assert.equal(shot(1.67),63)
 assert.equal(shot(1.34),25)
 for(let i=0;i<36;i++){
  v.a=i*Math.PI/18;assert(shot(1.51,.1)>0,'Uncovered collar at '+v.a)
 }
 v.a=Math.PI
 assert.equal(shot(1.834),0)
 assert.equal(shot(1.67,.2),0)
 assert.equal(shot(1.34,.29),19)
 assert.equal(shot(1.34,.34),0)
 assert.equal(shot(.41,.14),19)
 assert.equal(v.wound.zone,'leg')
 assert.equal(shot(.41,.25),0)
 assert.equal(shot(.09,0),0)
 assert.equal(shot(1.34,.29),19)
 assert.equal(v.wound.zone,'arm')
 assert.equal(shot(1.15),25)
 assert.equal(v.wound.zone,'torso')
 v.armor=35
 assert.equal(shot(1.67),28)
 assert.deepEqual(snapshot(s,8000).confirm,['head',63,0,35])
 assert.equal(snapshot(v,8000).wound.dir[2],-1)
 assert.equal(snapshot(s,8800).confirm,undefined)
 assert.equal(snapshot(v,8800).wound,undefined)
 v.crouch=true
 assert.equal(shot(1.67),0)
 assert.equal(shot(1.185),63)
 assert.equal(shot(.86),25)
 s.floor=3;s.crouch=true
 assert(Math.abs(handOrigin(s,.4)[1]-4.585)<.00001)
 console.log('PASS: standing and crouched head, chest, shoulder, shin, miss and raised eye origin')
}
const one=makePlayer('a','один',[]),two=makePlayer('b','два',[one])
const players=[one,two],match={events:0}
let now=5000
function shot(){
 one.fire=true
 combat(one,players,now,match)
 now+=250
}
one.reserve[0]=120
one.x=0;one.z=10;two.x=0;two.z=4;one.a=0;one.pitch=0
shot();assert.equal(two.hp,100)
for(let n=0;n<25;n++){
 one.x=0;one.z=2;two.x=0;two.z=-2
 for(let i=0;i<4;i++)shot()
 assert.equal(two.hp,0);assert.equal(one.points,n+1);if(n<24)assert(!match.winner)
 now+=3500;combat(two,players,now,match)
 assert.equal(two.hp,100)
 reload(one,now);now+=2000;one.fire=false;combat(one,players,now,match)
 assert(one.rounds[0]===30)
}
assert.equal(match.winner,'a')
console.log('PASS: cover, hits, respawn, score, reload, win')
resetSupplies()
assert.equal(supply.length,146)
for(const [x,z] of sites){
 assert(!supply.some(d=>canReach({x,z},d)))
 for(const d of supply)assert(planRoute({x,z},d,0).steps.length>0)
}
assert.equal(unpackDrops(supply.map(d=>d.id)).length,supply.length)
const p=makePlayer('p','Рейд',[]),q=makePlayer('q','Дозор',[p])
for(let i=1;i<guns.length;i++){
 if(i===backup)continue
 const d=supply.find(s=>s.kind==='gun'&&s.variant===i)
 assert(d)
 p.x=d.x;p.z=d.z;takeDrop(p,d.id,now)
 assert(p.owned.includes(i));assert.equal(p.gun,i)
 assert.equal(p.rounds[i],guns[i].mag)
 assert(!activeDrops(now).some(s=>s.id===d.id))
 assert(activeDrops(now+32001).some(s=>s.id===d.id))
}
assert.equal(p.owned.length,guns.length)
for(let i=0;i<3;i++){
 const d=supply.find(s=>s.kind==='item'&&s.variant===i)
 p.x=d.x;p.z=d.z;takeDrop(p,d.id,now)
}
useItem(p,0,now);assert.equal(p.items[0],1)
p.hp=30;useItem(p,0,now);assert.equal(p.hp,75)
useItem(p,1,now);assert.equal(p.armor,35)
assert.equal(p.items[2],1)
const refill=supply.find(d=>d.kind==='ammo')
p.x=refill.x;p.z=refill.z;takeDrop(p,refill.id,now)
assert.equal(p.reserve[0],150)
p.x=0;p.z=-2;q.x=0;q.z=1;q.a=0;q.pitch=0;q.fire=true
q.owned.push(11);equipGun(q,11,now);now+=700
combat(q,[p,q],now,match);assert.equal(p.hp,75)
q.z=-.1;now+=700;combat(q,[p,q],now,match)
assert.equal(p.armor,0);assert.equal(p.hp,7)
now+=700;combat(q,[p,q],now,match)
assert.equal(q.rounds[11],0);assert.equal(p.hp,0)
assert.equal(packs.length,1);const id=packs[0].id
const remote=unpackDrops(activeDrops(now).map(d=>d.kind==='pack'?[d.id,d.x,d.z,d.variant]:d.id))
assert(remote.some(d=>d.id===id))
q.x=38;takeDrop(q,id,now);assert.equal(packs.length,1)
q.x=0;takeDrop(q,id,now);assert.equal(packs.length,0)
assert.equal(q.reserve[0],270);assert.equal(q.items[2],1)
takeDrop(q,id,now);assert.equal(q.reserve[0],270)
useItem(q,2,now);assert.equal(q.sprint,now+12000)
assert.equal(q.owned.length,guns.length)
combat(p,[p,q],now+3100,match);assert.deepEqual(p.owned,[0,backup])
dropPack(q,now);activeDrops(now+60001);assert.equal(packs.length,0)
const r=makePlayer('b','Старт',[]);r.x=0;r.z=0
const control={...r,life:r.life,x:4,z:0,dash:1,slot:0,burst:0,action:0,swap:0}
applyControl(r,control,.1,now);assert(r.x>1.9&&r.x<2.1)
applyControl(r,{...control,dash:2},.1,now+800);assert(r.x<3.2)
console.log('PASS: 146 reachable pickups, 18 weapons, armor, consumables, knives, death packs, duplicate pickup, expiry, dash limits')
const flyer=makePlayer('fly','Тест',[]),defender=makePlayer('low','Цель',[flyer])
Object.assign(flyer,{x:0,z:9,a:0,pitch:0})
Object.assign(defender,{x:0,z:0,a:Math.PI,pitch:0})
const roster=[flyer,defender],battle={events:0}
const request={...flyer,slot:0,jump:1,fire:false}
const start=now+1000
applyControl(flyer,request,.016,start)
assert.equal(elevation(flyer,start),0)
assert.equal(snapshot(flyer,start).air,0)
assert.equal(flyer.fire,false)
assert.equal(flyer.rounds[0],30)
assert.equal(elevation(flyer,start+jumpMs/2),jumpPeak)
assert.equal(elevation(flyer,start+120),elevation(flyer,start+jumpMs-120))
applyControl(flyer,{...request,jump:2},.016,start+240)
assert.equal(flyer.takeoff,start)
flyer.fire=true;flyer.pitch=Math.atan((-jumpPeak-.34)/9)
combat(flyer,roster,start+jumpMs/2,battle)
assert.equal(defender.hp,75)
assert.equal(snapshot(flyer,start+jumpMs).air,-1)
assert.equal(elevation(flyer,start+jumpMs),0)
flyer.pitch=0
combat(flyer,roster,start+jumpMs,battle)
assert.equal(defender.hp,75)
applyControl(flyer,{...request,jump:2},.016,start+800)
assert.equal(flyer.takeoff,start)
applyControl(flyer,{...request,jump:3,z:8.9,dash:1},.016,start+900)
assert.equal(flyer.takeoff,start+900);assert(flyer.dashEnd>start+900)
flyer.z=3;defender.fire=true
combat(defender,roster,start+1260,battle)
assert.equal(flyer.hp,100)
defender.pitch=Math.atan((elevation(flyer,start+1380)-.34)/3)
combat(defender,roster,start+1380,battle)
assert(flyer.hp<100)
respawn(flyer,roster,start+1400)
applyControl(flyer,{...request,jump:4},.016,start+1410)
assert.equal(flyer.jump,0);assert.equal(elevation(flyer,start+1500),0)
console.log('PASS: jump arc, landing, no repeat or double jump, dash with jump, cover, airborne hit detection, respawn')
const climber=makePlayer('high','Крыша',[]),low=makePlayer('low','Земля',[climber])
for(const [x,z] of sites){
 Object.assign(climber,{x,z,a:Math.atan2(-x,z),pitch:0,floor:0,fall:null,hook:null,hookReady:0})
 assert(pullToRoof(climber,5000))
 const path=climber.hook
 for(let i=0;i<100;i++){
  verticalStep(climber,5000+i*path.ms/100)
  assert(legal(climber.x,climber.z,climber.floor))
 }
 verticalStep(climber,5000+path.ms+1)
 assert.equal(climber.floor,path.y);assert.equal(climber.hook,null)
 assert(!pullToRoof(climber,7000))
 assert(!canReach(climber,{x:climber.x,z:climber.z}))
 assert(legal(floorLoot(climber).x,floorLoot(climber).z))
 for(let j=0;j<90;j++){
  move(climber,.17,0);verticalStep(climber,7000+j*30)
 }
 assert.equal(climber.floor,0)
}
Object.assign(climber,{x:0,z:2,a:0,pitch:0,fire:true})
Object.assign(low,{x:0,z:-2,crouch:true})
combat(climber,[climber,low],10000,{events:0})
assert.equal(low.hp,100)
climber.pitch=Math.atan((-duckDepth-.34)/4)
combat(climber,[climber,low],10200,{events:0})
assert.equal(low.hp,75)
assert.equal(snapshot(low,10200).crouch,true)
assert.equal(hookTarget({...climber,pitch:1.28}),null)
assert(!pullToRoof({...climber,takeoff:11950},12000))
console.log('PASS: grappling, cooldown, rooftop collision, falling, crouch hitboxes, ground loot')
const teamList=[]
for(let i=0;i<10;i++)teamList.push(makePlayer('t'+i,'Боец '+i,teamList,!!i,'team'))
assert.equal(new Set(teamList.map(p=>p.index)).size,10)
assert.equal(new Set(teamList.map(p=>[p.x,p.z].join())).size,10)
for(const p of teamList){assert(legal(p.x,p.z));assert.equal(p.team,p.index%2);assert.equal(p.team===0,p.z>0)}
assert.equal(makePlayer('friend','11',teamList,false,'team').index,10)
assert.throws(()=>makePlayer('full','11',teamList.map(p=>({...p,bot:false})),false,'team'))
const fewer=teamList.filter(p=>p.index!==3)
assert.equal(makePlayer('new','Новый',fewer,false,'team').team,1)
const [captain,enemy,mate]=teamList
Object.assign(captain,{x:0,z:3,a:0,pitch:0,fire:true})
Object.assign(mate,{x:0,z:1})
Object.assign(enemy,{x:0,z:-2})
const teamMatch={totals:[0,0],events:0}
combat(captain,[captain,mate],now,teamMatch);assert.equal(mate.hp,100)
mate.fire=true;botThink(mate,[mate,captain],.016,now);assert.equal(mate.fire,false)
for(let n=0;n<25;n++){
 const attacker=n%2?mate:captain
 Object.assign(attacker,{fire:true,a:0,pitch:0,gun:0,next:0,reload:0})
 attacker.rounds[0]=30;enemy.hp=10;enemy.dead=0;enemy.shield=0
 enemy.owned=[0,backup]
 combat(attacker,[captain,mate,enemy],now+=300,teamMatch)
 assert.equal(teamMatch.totals[0],n+1)
 if(n<24)assert(!teamMatch.winner)
}
assert.equal(teamMatch.winningTeam,0);assert.equal(teamMatch.winner,'team-0')
assert.equal(captain.points,13);assert.equal(mate.points,12)
const otherSide={events:0,totals:[1,24]}
scoreKill(enemy,captain,otherSide,now)
assert.equal(otherSide.winningTeam,1)
assert.equal(standings([mate,captain])[0].id,captain.id)
assert.equal(snapshot(mate,now).team,0)
console.log('PASS: 5v5 slots, replacement, spawns, friendly fire, allied bots, shared scores, both winners, tiebreak')
resetSupplies()
const raceList=[]
for(let i=0;i<8;i++)raceList.push(makePlayer('r'+i,'Стрелок '+i,raceList,i!==0,'race'))
assert.throws(()=>makePlayer('full','9',raceList.map(p=>({...p,bot:false})),false,'race'))
const [racer,target]=raceList
assert(raceList.every(p=>p.gun===backup&&p.owned.length===1))
assert(activeDrops(now,'race').every(d=>d.kind==='item'))
const freeGun=supply.find(d=>d.kind==='gun')
racer.x=freeGun.x;racer.z=freeGun.z;takeDrop(racer,freeGun.id,now)
assert.deepEqual(racer.owned,[backup])
const raceMatch={events:0,totals:[0,0]}
let previousDPS=0
for(let level=0;level<raceTiers.length;level++){
 const tier=raceTiers[level]
 assert(tier.power/tier.delay>previousDPS);previousDPS=tier.power/tier.delay
 assert.equal(racer.gun,tier.gun);assert.deepEqual(racer.owned,[tier.gun])
 assert.equal(racer.rounds[racer.gun],tier.mag)
 racer.rounds[racer.gun]=0;reload(racer,now);racer.fire=false
 combat(racer,[racer,target],now+=3500,raceMatch)
 assert.equal(racer.rounds[racer.gun],tier.mag)
 Object.assign(racer,{x:0,z:1,a:0,pitch:0,fire:true})
 Object.assign(target,{x:0,z:-1,hp:1,dead:0,shield:0})
 combat(racer,[racer,target],now+=1000,raceMatch)
 assert.equal(racer.points,level+1);assert.equal(packs.length,0)
 if(level<24){
  assert(!raceMatch.winner)
  assert.equal(racer.gun,raceTiers[level+1].gun)
  respawn(racer,raceList,now)
 }
}
assert.equal(raceMatch.winner,racer.id)
console.log('PASS: race, 25 tiers, ammo, respawn, no bypass, finish')
for(const mode of Object.keys(modes).filter(mode=>!modes[mode].experimental)){
 resetSupplies()
 const bots=[],game={mode,events:0,totals:[0,0]}
 for(let i=0;i<rules(mode).capacity;i++)bots.push(makePlayer('b'+i,'Бот '+i,bots,true,mode))
 initMission(game);game.start=0
 for(let tick=1;tick<=36000&&!game.winner;tick++){
  const clock=tick*50
  for(const p of bots){
   botThink(p,bots,.05,clock,game);combat(p,bots,clock,game)
   if(game.winner)break
  }
  tickMission(game,bots,clock,.05)
 }
 assert(game.winner,'bots did not finish '+mode)
 const leader=standings(bots)[0]
 if(mode==='team')assert.equal(game.totals[game.winningTeam],25)
 else if(mode==='classic'||mode==='race'){assert.equal(leader.id,game.winner);assert.equal(leader.points,25)}
 else if(mode==='survival')assert.equal(bots.filter(p=>p.hp).length,1)
 else assert(game.totals[game.winningTeam]===25||game.reason)
 const frame=JSON.stringify({...game,players:bots.map(p=>snapshot(p,0)),drops:activeDrops(0,mode).map(d=>d.id)})
 assert(Buffer.byteLength(frame)<22000)
 console.log('PASS:',mode,bots.length,'bots,',game.events,'kills, winner',game.winner)
}`
new Function('assert',fs.readFileSync('engine.js','utf8')+fs.readFileSync('traversal.js','utf8')+fs.readFileSync('loot.js','utf8')+fs.readFileSync('missions.js','utf8')+test)(assert)
