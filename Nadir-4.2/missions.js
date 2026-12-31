// Only the host advances objectives and resolves explosives. Clients receive the same frame.
const flagBases=[{x:0,z:41,id:'south'},{x:0,z:-41,id:'north'}]
const centerGoal={x:0,z:0,id:'center'}
function initMission(game){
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
function throwGrenade(p,game,now,smoke=false){
 p.shield=0;p.throwUntil=now+1550
 const speed=16*Math.cos(p.pitch)
 game.ordnance.push({smoke,owner:p.id,x:p.x,z:p.z,y:p.floor+eye(p)+elevation(p,now),
  vx:Math.sin(p.a)*speed,vz:-Math.cos(p.a)*speed,vy:5+14*Math.sin(p.pitch),until:now+1400})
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
 for(let i=game.ordnance.length-1;i>=0;i--){
  const b=game.ordnance[i]
  moveGrenade(b,dt)
  if(b.until<=now){
   game.ordnance.splice(i,1)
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
 return {smokes:game.smokes.map(({id,x,y,z,age,radius})=>({id,x,y,z,age,radius})),
  ordnance:game.ordnance.map(b=>({smoke:b.smoke||undefined,x:round(b.x),y:round(b.y),z:round(b.z)})),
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
