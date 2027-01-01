const fs=require('node:fs'),assert=require('node:assert/strict')
const units=['engine','traversal','loot','missions','optics'].map(f=>fs.readFileSync(f+'.js','utf8')).join('\n')
const test=()=>{
 for(const sector of Object.keys(sectors)){
  loadSector(sector)
  const list=[]
  for(let i=0;i<10;i++)list.push(makePlayer('crew'+i,'Crew'+i,list,false,'team'))
  const game={mode:'team',start:7000}
  const rare=landingPlan(()=>.299),common=landingPlan(()=>.30)
  assert.equal(rare.variant,'hull');assert.equal(common.variant,'burst')
  placeLanding(game,list,rare)
  assert.equal(legal(50,56),false)
  assert.equal(obstacle(50,60,0,-1,1.35).toFixed(2),'2.65')
  for(const p of list){
   assert(legal(p.x,p.z)&&p.hp===100)
   assert(list.every(q=>q===p||distance(p,q)>2))
   const x=p.x
   applyControl(p,{...p,x:x+2,fire:true},.05,6010,game);assert.equal(p.x,x);assert(!p.fire)
  }
  setWreck(null);assert.equal(legal(50,56),true)
 }
 loadSector('frontier')
 console.log('PASS synchronized drop boundary, 10 exits, input lock, wreck collision, sector reset')
 const game=(mode,n=2)=>{
  const match={mode,start:0,events:0,totals:[0,0],phase:'battle',round:'arena'}
  initMission(match)
  const list=[]
  for(let i=0;i<n;i++)list.push(makePlayer('unit'+i,'Искатель '+i,list,false,mode))
  return {match,list}
 }
 const stress=game('team',10)
 for(let i=0;i<16;i++)stress.list.push(makePlayer('npc'+i,'Bot',stress.list,true,'team'))
 assert.equal(stress.list.filter(x=>x.team===0).length,13)
 assert.equal(new Set(stress.list.map(p=>[p.x,p.z].join())).size,26)
 assert.throws(()=>makePlayer('over','extra',stress.list,true,'team'))
 placeLanding(stress.match,stress.list,landingPlan(()=>.29))
 for(const p of stress.list)assert(legal(p.x,p.z)&&stress.list.every(q=>q===p||distance(p,q)>.84))
 setWreck(null)
 const demo=game('classic'),[tester,other]=demo.list
 Object.assign(tester,{x:24,z:24,floor:8.62,a:0,pitch:-.57})
 assert(pullToRoof(tester,4000),'descending hook')
 for(let time=4000;time<=6500;time+=10){verticalStep(tester,time,demo.match);assert(legal(tester.x,tester.z,tester.floor))}
 assert(Math.abs(tester.floor-3.02)<.001);assert.equal(tester.hp,100)
 Object.assign(tester,{x:1,z:1,floor:8.62,shield:0})
 verticalStep(tester,7000,demo.match);verticalStep(tester,8000,demo.match)
 assert.equal(tester.hp,89)
 verticalStep(tester,8200,demo.match);assert.equal(tester.hp,89)
 Object.assign(tester,{floor:2.5});verticalStep(tester,8300,demo.match);verticalStep(tester,9200,demo.match)
 assert.equal(tester.hp,89)
 Object.assign(tester,{x:0,z:2,pitch:-1.17})
 useItem(tester,5,10000,demo.match)
 assert.equal(tester.items[5],0)
 for(let t=10000;t<=12600;t+=20)tickMission(demo.match,demo.list,t,.02)
 assert.equal(demo.match.blasts.length,0);assert.equal(demo.match.smokes[0].radius,5)
 assert.equal(tester.hp,89);assert.equal(other.hp,100)
 assert.equal(missionFrame(demo.match).smokes.length,1)
 assert(smokeBlocks({x:0,z:0,y:1.55,radius:5},tester,{...other,x:0,z:-5,floor:0}))
 tickMission(demo.match,demo.list,24000,.02);assert.equal(demo.match.smokes.length,0)
 const drone=stress.list[10];drone.a=Math.PI-.001
 for(let j=0;j<90;j++){
  const before=drone.a;botThink(drone,stress.list,.016,15000+j*16,stress.match)
  assert(Math.abs(drone.a-before)<=3.15*.016+.00001)
 }
 console.log('PASS 26 actors, spawn safety, capped bot turning, hook down, fall damage, smoke without blast and expiry')
 {
  const {match:m,list}=game('classic'),[a,b]=list
  Object.assign(a,{x:0,z:3,a:0,pitch:0,shield:0,fire:true})
  Object.assign(b,{x:0,z:-2,shield:0})
  developerLoadout(a);a.gun=18;a.infinite=true
  combat(a,list,5000,m)
  assert.equal(m.rockets.length,1);assert.equal(b.hp,100);assert.equal(a.rounds[18],guns[18].mag)
  advanceRockets(m,list,5040);assert.equal(b.hp,100);assert.equal(missionFrame(m).rockets.length,1)
  advanceRockets(m,list,5280);assert.equal(m.rockets.length,0);assert(b.hp<100);assert.equal(m.blasts.length,1)
 }
 {
  const {match:m,list}=game('classic'),[a,b]=list
  m.weatherAt=Infinity
  Object.assign(a,{x:0,z:2,shield:0,a:0,pitch:0})
  Object.assign(b,{x:0,z:2,shield:0,a:Math.PI,pitch:0})
  flashGrenade(m,list,{x:0,y:1.55,z:0},3000);assert(a.flashEnd>b.flashEnd)
  rollWeather(m,list,4000,()=>0);assert.equal(a.hp,55)
  a.hp=27;rollWeather(m,list,4100,()=>0);assert.equal(a.hp,1)
  a.hp=100;b.god=true
  addPool(m,a,'lava',5000)
  const tick=t=>environmentalTick(m,list,t)
  tick(5000);tick(7010);assert.equal(a.hp,98);assert.equal(b.hp,100)
  a.x=12;tick(7130);tick(11140);assert.equal(a.hp,94)
  tick(12160);tick(13200);assert.equal(a.hp,93)
  addPool(m,a,'acid',13400);tick(13400);tick(14400);assert.equal(a.hp,92)
  a.x=23;tick(14420);assert.equal(a.slowEnd,19420);tick(19430);assert.equal(a.hp,92)
 }
 {
  const {match:m,list}=game('race'),[a]=list
  developerLoadout(a);assert.equal(a.owned.length,19);assert(a.items[3])
  grantTier(a);assert.equal(a.owned.length,19)
  respawn(a,list,3000);assert.equal(a.owned.length,19);assert(a.override)
  developerLoadout(a,false);assert.equal(a.owned.length,1);assert(!a.override)
  Object.assign(a,{x:0,z:1,shield:0})
  useItem(a,8,4000,m);assert(a.jet);assert.equal(a.items[8],0)
  verticalStep(a,5550,m);assert(a.floor>10)
  verticalStep(a,9000,m);assert.equal(a.floor,0);assert(!a.jet);assert.equal(a.hp,100)
 }
 for(const i of [6,7]){
  const {match:m,list}=game('classic'),[a]=list
  Object.assign(a,{x:0,z:2,shield:0,pitch:-1.17})
  useItem(a,i,4000,m);assert.equal(a.items[i],0)
  let triggered=false
  for(let t=4000;t<=6900;t+=20){
   tickMission(m,list,t,.02)
   triggered ||= i===6?m.pools.some(p=>p.kind==='fire'):m.pulses.some(p=>p.kind==='flash')
  }
  assert(triggered);assert.equal(m.blasts.length,0)
 }
 console.log('PASS 4.3 rocket flight, infinite ammo, flash, fire, bolt, timed zones, jet landing, race loadout and revocation')
 assert.equal(sights.length,guns.length)
 for(const [i,g] of guns.entries())assert.equal(!!sights[i],!g.melee)
 for(const site of sites)assert(legal(...site))
 for(const drop of supply){
  assert(legal(drop.x,drop.z))
  const steps=planRoute({x:0,z:0},drop,0).steps
  assert(steps.length&&distance(steps.at(-1),drop)<1.31,drop.id+' disconnected')
 }
 for(const [x,z] of shafts){
  assert(legal(x,z));assert(legal(x,z,5.42));assert(!legal(x,z,3))
  assert(obstacle(x,z+13,0,-1,1.62)>24)
  assert.equal(obstacle(x,z+13,0,-1,4.6),2)
  assert.equal(obstacle(x,z,1,0,1.62),3)
  assert(Math.abs(obstacle(x,z,0,-1,1.62,1)-2.53)<.001)
  assert.equal(roofUnder(x,z,5.42),5.42)
 }
 console.log('PASS nav graph, tunnel roof and passage, aim tables')
 for(let i=13;i<=17;i++){
  const {match,list}=game('classic')
  const [p,q]=list
  Object.assign(p,{x:0,z:2,a:0,pitch:0,fire:true})
  Object.assign(q,{x:0,z:-2,shield:0})
  const d=supply.find(s=>s.kind==='gun'&&s.variant===i)
  Object.assign(p,{x:d.x,z:d.z});takeDrop(p,d.id,5000)
  assert.equal(p.gun,i);Object.assign(p,{x:0,z:2})
  combat(p,list,6000,match)
  assert.equal(p.rounds[i],guns[i].mag-1);assert(q.hp<100);assert.equal(p.hit,1)
  combat(p,list,6010,match);assert.equal(p.shot,1)
  if(i===16)assert.equal(match.blasts.length,1)
 }
 console.log('PASS 5 new weapons, pickups, sight lines, fire interval and damage')
 const {match,list}=game('team',4)
 const [p,q,r,s]=list
 Object.assign(p,{x:0,z:2,a:0,pitch:0});Object.assign(q,{x:0,z:0,shield:0})
 Object.assign(r,{x:.1,z:0,shield:0});Object.assign(s,{x:.3,z:0,shield:0})
 q.items[4]=1;useItem(q,4,5000,match);assert.equal(q.shield,11000)
 p.items[3]=2;useItem(p,3,5000,match);useItem(p,3,5001,match)
 assert.equal(p.items[3],1);assert.equal(match.ordnance.length,1)
 tickMission(match,list,6200,.016);assert.equal(match.blasts.length,0)
 Object.assign(match.ordnance[0],{x:0,z:0,y:1,vx:0,vz:0,vy:0})
 tickMission(match,list,6401,.016);assert.equal(match.blasts.length,1)
 assert.equal(q.hp,100);assert.equal(r.hp,100);assert.equal(s.hp,0)
 assert.equal(match.totals[0],1)
 detonate(p,list,match,11001,{x:0,y:1,z:0},4,120);assert.equal(q.hp,0)
 const wallTest=game('classic')
 Object.assign(wallTest.list[1],{x:0,z:8.7,shield:0})
 detonate(wallTest.list[0],wallTest.list,wallTest.match,8000,{x:0,z:5.7,y:1},5,200)
 assert.equal(wallTest.list[1].hp,100)
 console.log('PASS grenade, friendly fire, cover, shield cooldown, host score')
 const cap=game('control')
 for(const b of cap.list)Object.assign(b,{x:0,z:0})
 tickMission(cap.match,cap.list,4000,.05)
 assert.equal(cap.match.control,-2);assert.deepEqual(cap.match.hold,[0,0])
 cap.list[1].x=20
 for(let j=1;j<=1800;j++)tickMission(cap.match,cap.list,4000+j*50,.05)
 assert.equal(cap.match.winningTeam,0)
 const ctf=game('flag')
 for(let j=1;j<=3;j++){
  const b=ctf.list[0];b.x=0;b.z=-41
  tickMission(ctf.match,ctf.list,j*5000,.016);assert.equal(ctf.match.carriers[1],b.id)
  b.z=41;tickMission(ctf.match,ctf.list,j*5000+4000,.016)
  assert.equal(ctf.match.captures[0],j)
 }
 assert.equal(ctf.match.winningTeam,0)
 const storm=game('survival')
 Object.assign(storm.list[0],{x:0,z:0})
 for(let i=0;i<12;i++)tickMission(storm.match,storm.list,220000+i*1000,.016)
 assert.equal(storm.match.winner,storm.list[0].id)
 combat(storm.list[1],storm.list,240000,storm.match);assert.equal(storm.list[1].hp,0)
 console.log('PASS contested point, 90 seconds, flag capture/return, final survivor, no respawn')
 const net=game('flag',10)
 for(const b of net.list){
  b.owned=guns.map((_,i)=>i);b.items.fill(12);b.reserve.fill(234)
  b.message='Трофеи · оружие +15 · патроны +1225 · предметы +3'
 }
 net.match.ordnance=Array(16).fill({x:60.76,y:2.22,z:-14.77})
 net.match.blasts=Array(10).fill({id:900,x:60.76,y:2.22,z:-14.77})
 const wire=JSON.stringify({...net.match,...missionFrame(net.match),players:net.list.map(b=>snapshot(b,5500)),drops:supply.map(d=>d.id).concat(Array(24).fill([1046,53.01,56.09,16]))})
 const bytes=Buffer.byteLength(wire)
 assert(bytes<22000);console.log('PASS packed 10-player frame',bytes,'bytes')
}
new Function('assert','Buffer',units+'\n;('+test.toString()+')()')(assert,Buffer)
