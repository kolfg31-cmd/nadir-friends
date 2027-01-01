// Only the host advances objectives and resolves explosives. Clients receive the same frame.
const flagBases=[{x:0,z:41,id:'south'},{x:0,z:-41,id:'north'}]
const centerGoal={x:0,z:0,id:'center'}
function initMission(game){
 game.rockets=[];game.pulses=[];game.pools=[]
 game.weatherAt=(game.start||0)+14500+Math.floor(Math.random()*8500)
 game.smokes=[];game.ordnance=[];game.blasts=[];game.serial=0
 if(game.mode==='flag'){game.carriers=[null,null];game.captures=[0,0]}
 if(game.mode==='control'){game.hold=[0,0];game.control=-1}
 if(game.mode==='survival')game.radius=102
}
function teamWins(game,team,reason){
 game.winningTeam=team;game.winner='team-'+team;game.reason=reason
}
function botGoal(p,game){
 if(!game)return
 if(game.hold)return centerGoal
 if(game.carriers){
  const away=1-p.team
  if(game.carriers[away]===p.id)return flagBases[p.team]
  if(game.carriers[p.team]&&p.index>=4)return
  if(!game.carriers[away])return flagBases[away]
 }
 if(game.radius&&Math.hypot(p.x,p.z)>game.radius*.7)return centerGoal
}
function smokeBlocks(b,p,q){
 const x=q.x-p.x,z=q.z-p.z,y=q.floor+eye(q)-p.floor-eye(p)
 const dx=b.x-p.x,dz=b.z-p.z,dy=b.y-p.floor-eye(p)
 const t=clamp((dx*x+dy*y+dz*z)/(x*x+y*y+z*z||1),0,1)
 return Math.hypot(dx-x*t,(dy-y*t)*1.32,dz-z*t)<b.radius*.88
}
function throwGrenade(p,game,now,smoke=false,kind=smoke?5:3){
 p.shield=0;p.throwUntil=now+1550
 const speed=16*Math.cos(p.pitch)
 game.ordnance.push({kind,smoke,owner:p.id,x:p.x,z:p.z,y:p.floor+eye(p)+elevation(p,now),
  vx:Math.sin(p.a)*speed,vz:-Math.cos(p.a)*speed,vy:5+14*Math.sin(p.pitch),until:now+(kind===7?1050:1400)})
}
function moveGrenade(b,dt){
 const speed=Math.hypot(b.vx,b.vz),dy=b.vy*dt-7*dt*dt
 if(speed>.001){
  const path=speed*dt,nx=b.vx/speed,nz=b.vz/speed
  const gap=obstacle(b.x,b.z,nx,nz,b.y,dy/path)
  if(gap<=path+.1||Math.max(Math.abs(b.x+b.vx*dt),Math.abs(b.z+b.vz*dt))>arenaHalf-.16){
   b.vx=b.vz=0;b.vy=Math.min(b.vy,0)
   return
  }
  b.x+=b.vx*dt;b.z+=b.vz*dt
 }
 const ground=roofUnder(b.x,b.z,b.y+.15)
 b.y=Math.max(ground+.09,b.y+dy);b.vy-=14*dt
 if(b.y<=ground+.091){b.vy=0;b.vx=b.vz=0}
}
function detonate(p,list,game,now,b,radius,power){
 if(game.blasts){
  game.blasts.push({id:++game.serial,x:round(b.x),y:round(b.y),z:round(b.z),until:now+540})
  if(game.blasts.length>10)game.blasts.shift()
 }
 if(!p||game.winner)return
 for(const q of list){
  if(q===p||!q.hp||q.god||q.shield>now||sameSide(p,q))continue
  const h=distance(b,q),height=q.floor+eye(q)+elevation(q,now)-.36-b.y
  const dist=Math.hypot(h,height)
  if(dist>=radius)continue
  if(h>.001&&obstacle(b.x,b.z,(q.x-b.x)/h,(q.z-b.z)/h,b.y,height/h)<h-.001)continue
  const damage=Math.round(power*(1-dist/radius*.88)*(p.bot?.43:1))
  const dir=[q.x-b.x,height,q.z-b.z]
  registerDamage(p,q,game,now,'torso',damage,[q.x,b.y+height,q.z],dir,damage,true)
  if(game.winner)break
 }
}
function tickMission(game,list,now,dt){
 if(game.winner||now<game.start)return
 advanceRockets(game,list,now)
 if(game.winner)return
 for(let i=game.ordnance.length-1;i>=0;i--){
  const b=game.ordnance[i]
  moveGrenade(b,dt)
  if(b.until<=now||b.kind===6&&b.vy===0){
   game.ordnance.splice(i,1)
   if(b.kind===6){
    addPool(game,{x:b.x,z:b.z,y:roofUnder(b.x,b.z,b.y+.15)},'fire',now,b.owner)
    continue
   }
   if(b.kind===7){flashGrenade(game,list,b,now);continue}
   if(b.smoke){
    if(game.smokes.length>=8)game.smokes.shift()
    game.smokes.push({id:++game.serial,x:round(b.x),z:round(b.z),y:round(b.y+1.23),radius:0,born:now})
    continue
   }
   detonate(list.find(p=>p.id===b.owner),list,game,now,b,5.25,141)
   if(game.winner)return
  }
 }
 for(let i=game.smokes.length-1;i>=0;i--){
  const s=game.smokes[i],age=now-s.born
  if(age>=12000){game.smokes.splice(i,1);continue}
  s.age=Math.round(age)
  s.radius=round(5*Math.min(1,.1+age/860,(12000-age)/1850))
 }
 environmentalTick(game,list,now)
 if(game.winner)return
 while(game.blasts.length&&game.blasts[0].until<now)game.blasts.shift()
 if(game.hold){
  let all=0
  for(const p of list)if(p.hp&&p.floor<1&&Math.hypot(p.x,p.z)<=4.2)all|=1<<p.team
  game.control=all===3?-2:all-1
  if(game.control>=0){
   const team=game.control
   game.hold[team]=Math.min(90000,game.hold[team]+Math.round(dt*1000))
   if(game.hold[team]>=90000)teamWins(game,team,'90 с контроля')
  }
 }else if(game.carriers){
  for(let side=0;side<2;side++){
   const flag=flagBases[side]
   let carrier=list.find(p=>p.id===game.carriers[side]&&p.hp)
   if(!carrier){
    carrier=list.find(p=>p.hp&&p.team!==side&&p.floor<1&&distance(p,flag)<2.3)
    game.carriers[side]=carrier?.id??null
   }
   if(carrier&&carrier.floor<1&&distance(carrier,flagBases[carrier.team])<2.3){
    game.carriers[side]=null
    if(++game.captures[carrier.team]>=3)teamWins(game,carrier.team,'3 флага')
    game.log=carrier.name+' · флаг доставлен';game.events++
    if(game.winner)break
   }
  }
 }else if(game.mode==='survival'){
  game.radius=round(clamp(102-(now-game.start-12000)*.00057,1,102))
  let alive=list.filter(p=>p.hp)
  for(const p of alive){
   if(p.god||Math.hypot(p.x,p.z)<=game.radius||p.storm>now)continue
   p.storm=now+1000;p.hp=Math.max(0,p.hp-9)
   if(!p.hp){
    p.wound=null;p.dead=now;p.fire=false;p.eliminated++;dropPack(p,now)
    game.events++;game.log=p.name+' · за границей зоны'
    if(alive.filter(q=>q.hp).length<=1)break
   }
  }
  alive=list.filter(p=>p.hp)
  if(alive.length===1){game.winner=alive[0].id;game.reason='Последний выживший'}
  if(!alive.length){game.winner='draw';game.reason='Ничья'}
 }
}
function missionFrame(game){
 if(!game.ordnance)return {}
 return {rockets:game.rockets.map(r=>[round(r.x),round(r.y),round(r.z),round(r.dx),round(r.slope),round(r.dz)]),
  pulses:game.pulses.map(({kind,id,x,y,z})=>({kind,id,x,y,z})),
  pools:game.pools.map(({kind,id,x,y,z,r})=>({kind,id,x,y,z,r})),
  weatherAt:undefined,smokes:game.smokes.map(({id,x,y,z,age,radius})=>({id,x,y,z,age,radius})),
  ordnance:game.ordnance.map(b=>({kind:b.kind,smoke:b.smoke||undefined,x:round(b.x),y:round(b.y),z:round(b.z)})),
  blasts:game.blasts.map(({id,x,y,z})=>({id,x,y,z})),
  hold:game.hold?.slice(),carriers:game.carriers?.slice(),captures:game.captures?.slice()}
}
function objectiveLabel(s,p){
 if(s.hold){
  const [a,b]=s.hold.map(n=>Math.floor(n/1000))
  const owner=s.control===-2?'Спорная зона':s.control<0?'Центр':squads[s.control].name
  return owner+' · '+a+' : '+b+' / 90 с'
 }
 if(s.carriers){
  const action=s.carriers.includes(p.id)?'На базу':s.carriers[p.team]?'Перехват':'Флаги'
  return action+' · '+s.captures.join(' : ')+' / 3'
 }
 if(s.radius)return 'Круг '+Math.ceil(s.radius)+' м · '+(Math.hypot(p.x,p.z)>s.radius?'ВЕРНИСЬ!':'одна жизнь')
 return ''
}

// Host-only ordnance and weather. Wire snapshots contain durations, never host clock readings.
function launchRocket(p,g,now,x,y,z,dx,dz,slope,gun){
 const speed=34/Math.hypot(1,slope)
 g.rockets.push({owner:p.id,id:++g.serial,x,y,z,dx,dz,slope,speed,left:gun.range/Math.hypot(1,slope),time:now})
}
function advanceRockets(g,list,now){
 for(let i=g.rockets.length-1;i>=0&&!g.winner;i--){
  const r=g.rockets[i],p=list.find(q=>q.id===r.owner)
  const {x,y,z,dx,dz,slope}=r
  const travel=Math.min(r.left,Math.max(0,now-r.time)*r.speed/1000)
  if(travel<=0)continue
  let limit=Math.min(r.left,obstacle(x,z,dx,dz,y,slope),slope<0?-y/slope:Infinity)
  for(const q of list){
   if(q===p||!q.hp||q.god||q.shield>now||p&&sameSide(p,q)||distance(q,r)>travel+1.4)continue
   const c=castOperator(q,now,x,y,z,dx,slope,dz,.085,Math.min(limit,travel)+.0001)
   if(c)limit=Math.min(limit,c.t)
  }
  const hit=travel>=limit,d=hit?Math.max(0,limit-.09):travel
  r.x+=d*dx;r.z+=d*dz;r.y=Math.max(.045,y+slope*d);r.left-=d;r.time=now
  if(hit||Math.abs(r.x)>arenaHalf||Math.abs(r.z)>arenaHalf){
   g.rockets.splice(i,1)
   const gun=guns[18];detonate(p,list,g,now,r,gun.blast,gun.power)
  }
 }
}
function flashGrenade(g,list,b,now){
 g.pulses.push({id:++g.serial,x:round(b.x),y:round(b.y),z:round(b.z),kind:'flash',until:now+570})
 for(const p of list){
  if(!p.hp||p.god)continue
  const x=b.x-p.x,z=b.z-p.z,dy=b.y-p.floor-eye(p)-elevation(p,now)
  const h=Math.max(.001,Math.hypot(x,z)),d=Math.hypot(h,dy)
  if(d>=17||obstacle(p.x,p.z,x/h,z/h,p.floor+eye(p)+elevation(p,now),dy/h)<h-.06)continue
  const facing=((Math.sin(p.a)*x-Math.cos(p.a)*z)*Math.cos(p.pitch)+dy*Math.sin(p.pitch))/d
  const power=clamp(1-d/17,0,1)*(.22+.78*clamp((facing+.2)/1.2,0,1))
  const end=now+Math.round(320+2780*power)
  if(end>p.flashEnd){p.flashEnd=end;p.flashPeak=round(.25+.68*power)}
 }
}
function addPool(g,b,kind,now,owner=null){
 if(g.pools.length>=10)g.pools.shift()
 const fire=kind==='fire'
 g.pools.push({kind,id:++g.serial,owner,x:round(b.x),z:round(b.z),y:round(b.y||0),r:fire?4.1:7.8,until:now+(fire?8000:18500)})
}
function rollWeather(g,list,now,random=Math.random){
 const alive=list.filter(p=>p.hp&&!p.god&&!p.flying&&p.shield<=now)
 if(!alive.length)return
 const target=alive[Math.floor(random()*alive.length)]
 const kind=['bolt','lava','acid'][Math.floor(random()*3)]
 if(kind==='bolt'){
  const damage=Math.min(45,Math.max(0,target.hp-1))
  target.hp-=damage
  notifyPlayer(target,'Молния · −'+damage+' здоровья')
  g.pulses.push({id:++g.serial,kind,x:round(target.x),y:round(target.floor+1.3),z:round(target.z),until:now+780})
 }else{
  for(let n=0;n<18;n++){
   const a=random()*Math.PI*2,r=3+random()*15
   const x=target.x+r*Math.sin(a),z=target.z+r*Math.cos(a)
   if(legal(x,z)){addPool(g,{x,z},kind,now);return}
  }
 }
}
function hurtFloor(p,g,now,damage,attacker){
 if(attacker&&attacker!==p){
  registerDamage(attacker,p,g,now,'torso',damage,[p.x,p.floor+.26,p.z],[0,1,0],damage,true)
 }else{
  p.hp=Math.max(0,p.hp-damage)
  if(!p.hp){
   p.dead=now+3000;p.fire=false;p.wound=null;p.eliminated++;g.events++
   g.log=p.name+(p.acid?' · кислота':' · огонь')
   if(p.mode!=='race')dropPack(p,now)
  }
 }
}
function environmentalTick(g,list,now){
 if(now>=g.weatherAt){
  g.weatherAt=now+22000+Math.floor(Math.random()*20000)
  rollWeather(g,list,now)
 }
 g.pulses=g.pulses.filter(b=>b.until>now).slice(-8)
 g.pools=g.pools.filter(b=>b.until>now)
 for(const p of list){
  if(g.winner)break
  if(!p.hp||p.god||p.flying||p.shield>now){
   p.fireEnd=p.slowEnd=p.zoneTick=p.scorchAt=0;p.burning=p.acid=false;p.fireOwner=null
   continue
  }
  let acid=false,lava=false,fire
  if(!p.jet&&!p.hook&&elevation(p,now)<.25)for(const b of g.pools){
   if(Math.abs(p.floor-b.y)>.39||distance(p,b)>b.r)continue
   if(b.kind==='fire'){
    const owner=list.find(a=>a.id===b.owner)
    if(owner&&owner!==p&&sameSide(p,owner))continue
    const h=distance(p,b)
    if(h>.1&&obstacle(b.x,b.z,(p.x-b.x)/h,(p.z-b.z)/h,b.y+.24,0)<h-.06)continue
    fire=b
   }else if(b.kind==='acid')acid=true
   else lava=true
  }
  if(p.acid&&!acid)p.slowEnd=now+5000
  if(p.burning&&!lava){
   p.fireEnd=now+5000
   if(!acid)p.zoneTick=now+1000
  }
  p.acid=acid;p.burning=lava
  if(acid)p.slowEnd=now+5000
  if(lava)p.fireEnd=now+5000
  const terrain=acid||lava
  if(terrain&&!p.zoneTick)p.zoneTick=now+1000
  const through=terrain?now:Math.min(now,p.fireEnd)
  if(p.zoneTick&&through>=p.zoneTick){
   const hits=1+Math.floor((through-p.zoneTick)/1000)
   p.zoneTick+=hits*1000
   hurtFloor(p,g,now,hits,null)
  }
  if(!terrain&&now>=p.fireEnd)p.zoneTick=0
  if(!fire)p.scorchAt=0
  else if(p.hp&&now>=p.scorchAt){
   p.scorchAt=now+500
   hurtFloor(p,g,now,8,list.find(a=>a.id===fire.owner))
  }
 }
}
