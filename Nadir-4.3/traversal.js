// Both the local prediction and the lobby host resolve the hook against real cover.
const hookRange=28,hookCooldown=4800,duckDepth=.485
const eye=p=>operatorSize.eye-(p.crouch?duckDepth:0)
function roofUnder(x,z,maxY){
 let floor=0
 for(const [a,b,w,d,h] of cover){
  if(h+.12<=maxY+.001&&Math.abs(x-a)<w/2+operatorSize.radius&&Math.abs(z-b)<d/2+operatorSize.radius)floor=Math.max(floor,h+.12)
 }
 return floor
}
function hookTarget(p){
 if(p.jet||p.hook||p.fall||(!p.floor&&p.pitch<-.24))return null
 const dx=Math.sin(p.a)||1e-8,dz=-Math.cos(p.a)||1e-8,y=(p.floor||0)+eye(p)
 let nearest=hookRange,goal=null
 for(const [a,b,w,d,h,under] of cover){
  const u=(a-p.x-w/2)/dx,v=(a-p.x+w/2)/dx,l=(b-p.z-d/2)/dz,r=(b-p.z+d/2)/dz
  const enter=Math.max(Math.min(u,v),Math.min(l,r)),exit=Math.min(Math.max(u,v),Math.max(l,r))
  if(enter<0||enter>exit||enter>=nearest)continue
  const down=h+.12<(p.floor||0)-.03
  if(down&&p.pitch>=-.075)continue
  const line=y+Math.tan(p.pitch)*enter
  if(down&&y+Math.tan(p.pitch)*exit>h+1.6)continue
  if(!down&&(line>h+1.6||line<-.6||(under&&line<under)))continue
  nearest=enter;goal=null
  if(Math.abs(h+.12-(p.floor||0))<.03||Math.hypot(enter,h-y)>hookRange)continue
  if(down){
   const rayDist=(y-h)/-Math.tan(p.pitch)
   if(rayDist<enter-1||rayDist>exit+1)continue
  }
  const x=clamp(p.x+dx*(enter+1),a-w/2+.62,a+w/2-.62)
  const z=clamp(p.z+dz*(enter+1),b-d/2+.62,b+d/2-.62)
  goal={x,z,y:h+.12}
 }
 if(!goal)return null
 // Pull vertically clear of the parapet before moving the last metres over its edge.
 const length=distance(p,goal)
 const path={...goal,down:goal.y<p.floor,x0:p.x,z0:p.z,y0:p.floor||0,approach:clamp((nearest-1.6)/length,0,.8),ms:Math.round(560+length*25+goal.y*14)}
 if(path.down){
  if(Math.hypot(length,goal.y-path.y0)>hookRange)return null
  path.approach=0
  for(let i=1;i<=64;i++){
   const u=i/64
   if(!legal(p.x+(goal.x-p.x)*u,p.z+(goal.z-p.z)*u,goal.y))path.approach=u
  }
  if(path.approach>.96)return null
  path.approach+=.03
 }
 for(let i=1;i<=64;i++){
  const q=onCable(path,i/64)
  if(!legal(q.x,q.z,q.floor))return null
 }
 return path
}
function onCable(path,u){
 const ease=n=>n*n*(3-2*n)
 const lateral=path.down?ease(Math.min(1,u/.84)):path.approach*ease(Math.min(1,u/.73))+(1-path.approach)*ease(clamp((u-.56)/.44,0,1))
 const up=path.down?ease(clamp((lateral-path.approach)/Math.max(.001,1-path.approach),0,1))*ease(u):ease(Math.min(1,u/.62))
 return {x:path.x0+(path.x-path.x0)*lateral,z:path.z0+(path.z-path.z0)*lateral,
  floor:path.y0+(path.y-path.y0)*up+.72*Math.sin(u*Math.PI)**2}
}
function pullToRoof(p,now){
 if(p.jet||now<p.hookReady||p.hook||p.fall||now-p.takeoff<jumpMs)return false
 const path=hookTarget(p)
 if(!path)return false
 p.hook={...path,start:now};p.hookReady=now+hookCooldown
 p.crouch=false;p.dashEnd=0
 return true
}
// Host and predicted local movement use the same timed burn and capped descent.
function startJet(p,now){
 if(p.jet||p.hook||p.flying||!p.hp)return false
 const y=p.floor+elevation(p,now)
 if(!legal(p.x,p.z,y+1.5))return false
 p.jet={start:now,end:now+1550,y}
 p.floor=y;p.crouch=false;p.fall=null;p.takeoff=-Infinity
 return true
}
function jetHeight(p,now){
 const j=p.jet
 const t=clamp((now-j.start)/1550,0,1)
 const height=Math.min(32,j.y+10.6*t*(2-t))
 const ground=roofUnder(p.x,p.z,p.floor)
 let target=height-Math.max(0,now-j.end)*.0039
 if(target>p.floor){
  // A low ceiling ends the burn and starts a controlled descent.
  for(let y=p.floor+.12;y<target+.12;y+=.12)if(!legal(p.x,p.z,Math.min(y,target))){
   j.y=p.floor-10.6;j.start=now-1550;j.end=now;target=p.floor;break
  }
 }
 if(target<=ground&&now>=j.end){p.floor=ground;p.jet=null}
 else p.floor=Math.max(ground,target)
}
function verticalStep(p,now,match){
 if(p.jet){jetHeight(p,now);return}
 if(p.hook){
  const u=clamp((now-p.hook.start-125)/(p.hook.ms-125),0,1)
  Object.assign(p,onCable(p.hook,u))
  if(u>=1){p.floor=p.hook.y;p.hook=null}
  return
 }
 if(!p.floor)return
 const ground=roofUnder(p.x,p.z,p.floor)
 if(p.floor>ground+.001){
  if(!p.fall)p.fall={start:now,y:p.floor}
  p.floor=Math.max(ground,p.fall.y-14*((now-p.fall.start)/1000)**2)
  if(p.floor<=ground+.001){
   const height=p.fall.y-ground
   p.floor=ground;p.fall=null
   if(match&&p.hp&&!p.god&&!p.flying&&height>3.5&&now>=match.start&&!match.winner){
    const damage=Math.min(p.hp,18,Math.ceil((height-3.5)*2))
    p.hp-=damage
    notifyPlayer(p,'Падение · −'+damage+' здоровья')
    if(!p.hp){
     p.fire=false;p.wound=null;p.eliminated++;p.dead=now+3000
     match.events++;match.log=p.name+' · падение'
     if(p.mode!=='race')dropPack(p,now)
    }
   }
  }
 }else{p.floor=ground;p.fall=null}
}
function floorLoot(p){
 if(legal(p.x,p.z))return {x:p.x,z:p.z}
 for(let r=.6;r<10;r+=.4)for(let k=0;k<16;k++){
  const x=p.x+r*Math.sin(k*Math.PI/8),z=p.z+r*Math.cos(k*Math.PI/8)
  if(legal(x,z))return {x,z}
 }
 return {x:0,z:0}
}
