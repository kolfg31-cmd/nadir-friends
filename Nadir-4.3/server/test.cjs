'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {randomUUID}=require('node:crypto')
const {once}=require('node:events')
const {setTimeout:pause}=require('node:timers/promises')
const {WebSocket}=require('ws')
const {createService}=require('./server.cjs')
const {verifyIdentity,Denied,accounts}=require('./accounts.cjs')
const {modes,guns,consumables}=require('./arena.cjs')
const {matchmaker,ACCEPT_MS}=require('./search.cjs')
const {sectors}=require('./arena.cjs')
test('Owner gets the complete equipment catalog, ordinary players start with base styles only',async()=>{
 const {ownerMail}=require('./accounts.cjs')
 const db=accounts(null)
 const owner=await db.login({id:'owner',mail:ownerMail,developer:true},'Owner')
 assert.equal(owner.inventory.variants.length,40)
 assert.deepEqual(owner.inventory.guns,guns.map((_,i)=>i))
 assert.deepEqual(owner.inventory.cases,[1,1,1])
 const player=await db.login({id:'player',mail:'pilot@example.org',developer:false},'Pilot')
 assert.deepEqual(player.inventory.variants,[])
 assert.deepEqual(player.inventory.guns,[])
 assert.deepEqual(player.inventory.cases,[0,0,0])
 await db.close()
})
function rig(){
 let now=0
 const launches=[],queue=matchmaker((peers,mode,map)=>launches.push({peers,mode,map}),()=>now)
 const add=(level=1,rtt=25,selected=['classic'],maps=['frontier'])=>{
  const peer={rtt,events:[],send(d){this.events.push(d)},last(){return this.events.at(-1)}}
  queue.search(peer,{stats:{kills:(level-1)*25,wins:0,played:0}},{modes:selected,maps})
  return peer
 }
 return {queue,launches,add,time(n){now=n;queue.tick()}}
}
test('Intersection of modes and maps, group size, latency and level are enforced on the server',()=>{
 const {queue,add,time,launches}=rig()
 for(const arg of [[],['lab'],['classic','unknown']])assert.throws(()=>add(1,20,arg),Denied)
 assert.throws(()=>add(1,20,['race'],['__proto__']),Denied)
 const p=add(2,25,['team','classic'],['frontier','reactor']),partner=add(3,31,['team'],['reactor'])
 const lag=add(1,330,['team'],['reactor']),level=add(60,25,['classic'],['reactor']),other=add(1,20,['classic'],['docks'])
 time(3200)
 assert.equal(p.last().state,'found');assert.equal(p.last().count,2);assert.equal(p.last().map,'reactor')
 for(const q of [lag,level,other])assert.equal(q.last().state,'searching')
 assert.throws(()=>queue.accept(p,'old'),Denied)
 const id=p.last().id
 queue.accept(p,id);queue.accept(p,id)
 assert.equal(launches.length,0);assert.equal(p.last().ready,1)
 queue.accept(partner,id)
 assert.equal(launches.length,1);assert.equal(launches[0].mode,'team')
 assert.equal(queue.has(p),false)
})
test('Ten seconds for everyone, expiry, cancellation and repeated acceptance do not launch a partial match',()=>{
 const {queue,add,time,launches}=rig()
 const a=add(),b=add()
 time(3200)
 const id=a.last().id
 assert.equal(ACCEPT_MS,10000);assert.equal(a.last().left,10000)
 queue.accept(a,id)
 time(13199);assert.equal(b.last().state,'found')
 time(13200);assert.equal(b.last().state,'idle')
 assert.equal(a.last().state,'searching');assert.equal(a.last().elapsed,13200)
 assert.throws(()=>queue.accept(b,id),Denied)
 const c=add()
 time(14000);assert.notEqual(a.last().id,id)
 queue.cancel(c);assert.equal(a.last().state,'searching');assert.equal(queue.has(c),false)
 queue.cancel(a);assert.equal(launches.length,0)
})
test('Team queue takes ten players and balances squads, remaining player keeps a ticket',()=>{
 const {queue,add,time,launches}=rig()
 const players=Array.from({length:11},(_,i)=>add(1+i%3,15+i,['team']))
 time(500)
 const group=players.filter(p=>p.last().state==='found')
 assert.equal(group.length,10)
 for(const p of group)queue.accept(p,p.last().id)
 assert.equal(launches.length,1)
 const delta=launches[0].peers.reduce((n,p,i)=>n+(i%2?1:-1)*p.last().level,0)
 assert.ok(Math.abs(delta)<=2)
 assert.equal(players.filter(p=>queue.has(p)).length,1)
})
test('Directory shows actual counts and measured pings, protects passwords, hides practice and private rooms',async t=>{
 const {client,app}=await fixture(t)
 const [a,b,c]=await Promise.all([client(),client(),client()])
 await Promise.all([a.login(0),b.login(1),c.login(2)])
 await assert.rejects(a.rpc('create',{mode:'classic',map:'unknown'}),/карта/)
 await assert.rejects(a.rpc('create',{mode:'classic',access:'private',password:''}),/Пароль/)
 const settings={mode:'team',map:'reactor',title:'Сервер 21',access:'private',password:'only-qa'}
 const first=await a.rpc('create',settings)
 assert.equal(first.frame.map,settings.map)
 assert.equal((await b.rpc('browse')).rooms.length,0)
 const revealed=(await b.rpc('browse',{code:first.code})).rooms
 assert.equal(revealed[0].password,true)
 assert.ok(!JSON.stringify([first,revealed,await a.rpc('list')]).includes(settings.password))
 await assert.rejects(b.rpc('join',{code:first.code}),/пароль/)
 await assert.rejects(b.rpc('join',{code:first.code,password:'wrong'}),/пароль/)
 await assert.rejects(b.rpc('join',{code:first.code,password:settings.password}),/Подожди/)
 await c.rpc('join',{code:first.code,password:settings.password})
 await c.rpc('leave');await a.rpc('leave')
 const second=await a.rpc('create',{...settings,access:'protected'})
 await b.rpc('create',{mode:'survival',practice:true,access:'public'})
 let rows=(await c.rpc('browse')).rooms
 assert.equal(rows.length,1);assert.equal(rows[0].total,1);assert.equal(rows[0].capacity,10)
 assert.ok(rows[0].ping>0);assert.equal(rows[0].map,'reactor')
 await c.rpc('join',{code:second.code,password:settings.password})
 await a.rpc('start')
 rows=(await c.rpc('browse')).rooms
 assert.equal(rows[0].phase,'battle');assert.equal(rows[0].total,2)
 await a.rpc('server',{action:'lock',code:second.code})
 assert.equal((await c.rpc('browse')).rooms[0].status,'locked')
 await a.rpc('server',{action:'close',code:second.code})
 assert.equal((await c.rpc('browse')).rooms.length,0)
 assert.equal(app.arenas.size,1)
})
async function waitPacket(client,predicate,timeout=5600){
 const until=Date.now()+timeout
 while(Date.now()<until){
  const found=client.packets.find(predicate)
  if(found)return found
  await pause(25)
 }
 assert.fail('Timed out waiting for packet')
}
test('WebSocket acceptance opens one arena automatically and disallows joining an approved roster',async t=>{
 const {app,client}=await fixture(t)
 const [a,b,c]=await Promise.all([client(),client(),client()])
 await Promise.all([a.login(0),b.login(1),c.login(2)])
 const request={modes:['team','classic'],maps:['docks']}
 await a.rpc('search',request)
 await assert.rejects(a.rpc('create',{mode:'classic'}),/останови/)
 await b.rpc('search',{modes:['classic'],maps:['docks','frontier']})
 const offer=await waitPacket(a,d=>d.state==='found')
 assert.ok(offer.left<=10000&&offer.left>9700)
 await a.rpc('accept',{id:offer.id})
 assert.equal(app.arenas.size,0)
 await b.rpc('accept',{id:offer.id})
 const A=await waitPacket(a,d=>d.type==='matched'),B=await waitPacket(b,d=>d.type==='matched')
 assert.equal(A.code,B.code);assert.equal(A.frame.mode,'classic');assert.equal(A.frame.map,'docks')
 assert.equal(A.frame.players.length,2);assert.equal(A.frame.phase,'battle')
 assert.equal((await c.rpc('browse')).rooms.length,0)
 await assert.rejects(c.rpc('join',{code:A.code}),/утверждён/)
 await a.rpc('leave');await b.rpc('leave')
 assert.equal(app.arenas.size,0)
})
test('Real offer times out and releases a disconnected player without starting an arena',async t=>{
 const {app,client}=await fixture(t)
 const [a,b,c]=await Promise.all([client(),client(),client()])
 await Promise.all([a.login(0),b.login(1),c.login(2)])
 const request={modes:['survival'],maps:['reactor']}
 await a.rpc('search',request);await b.rpc('search',request)
 const offer=await waitPacket(a,d=>d.state==='found')
 const start=performance.now()
 await a.rpc('accept',{id:offer.id})
 await waitPacket(b,d=>d.state==='idle',12000)
 assert.ok(performance.now()-start>9800)
 assert.equal(app.arenas.size,0)
 await c.rpc('search',request)
 await waitPacket(c,d=>d.state==='found')
 c.ws.close()
 await waitPacket(a,d=>d.state==='searching'&&d.elapsed>13000&&d.message)
 await a.rpc('cancel')
 assert.equal(app.arenas.size,0)
})
test('Map variants have reachable supplies, bases and connected navigation cells',()=>{
 const fs=require('node:fs'),path=require('node:path')
 const code=['engine','traversal','loot','missions'].map(name=>fs.readFileSync(path.join(require('./arena.cjs').root,name+'.js'),'utf8')).join('\n')
 const inspect=new Function(code+'\n return {loadSector,sites,bases,legal,supply,passable,navSize,routeDirs,cover}')
 const w=inspect(),seenLayouts=new Set()
 for(const key of Object.keys(sectors)){
  w.loadSector(key)
  seenLayouts.add(JSON.stringify(w.cover))
  const {navSize,passable}=w,open=[(passable.length-1)/2],seen=new Set()
  while(open.length){
   const n=open.pop()
   if(seen.has(n)||!passable[n])continue
   seen.add(n)
   for(const d of w.routeDirs)if(Math.abs((n+d)%navSize-n%navSize)<2)open.push(n+d)
  }
  assert.equal(seen.size,passable.reduce((a,b)=>a+b,0))
  for(const [x,z] of [...w.sites,...w.bases.flat(),...w.supply.map(p=>[p.x,p.z])]){
   assert.ok(w.legal(x,z))
   assert.ok(seen.has((Math.round(z)+71)*navSize+Math.round(x)+71))
  }
 }
 assert.equal(seenLayouts.size,3)
})
const mail='keeper@example.invalid'
const emailUser=email=>({uid:randomUUID(),email,emailVerified:true,providerData:[{providerId:'password'}]})
const claims=(u,method='password')=>({uid:u.uid,email:u.email,email_verified:true,firebase:{sign_in_provider:method}})
test('Firebase verifies revocation, provider, matching identity and confirmed email',async()=>{
 const owner=emailUser(mail.toUpperCase()),other=emailUser('other@example.org')
 const check=require('./accounts.cjs').verifier({
  async verifyIdToken(token,revoke){assert.equal(revoke,true);if(token.length!==36)throw Error();return claims(owner)},
  async getUser(id){assert.equal(id,owner.uid);return owner}
 })
 assert.equal((await check(randomUUID())).developer,true)
 await assert.rejects(check('bad-token-123'),Denied)
 for(const mod of [{disabled:true},{emailVerified:false},{email:'other@example.org'},{providerData:[]}]){
  assert.throws(()=>verifyIdentity({...owner,...mod},claims(owner)),Denied)
 }
 assert.throws(()=>verifyIdentity(owner,claims(other)),Denied)
 assert.throws(()=>verifyIdentity(owner,{...claims(owner),email_verified:false}),Denied)
 assert.equal(verifyIdentity({...other,developer:true},claims(other)).developer,false)
 const similar=emailUser('Keeper@example.invalid')
 assert.equal(verifyIdentity(similar,claims(similar)).developer,false)
 owner.providerData=[{providerId:'google.com'}]
 assert.ok(verifyIdentity(owner,claims(owner,'google.com')).developer)
 assert.throws(()=>verifyIdentity(owner,claims(owner,'anonymous')),Denied)
})
test('Guest data cannot spoof roles or confuse case-sensitive Firebase UIDs',async()=>{
 const db=accounts()
 await db.login({id:'HelloWorld9',mail:'a@example.org',developer:false},'Один')
 await db.login({id:'helloworld9',mail:'b@example.org',developer:false},'Два')
 assert.equal((await db.lookup('HelloWorld9')).name,'Один')
 assert.equal((await db.lookup('ДВА')).email,'b@example.org')
})
async function fixture(t,guest=false){
 const users=[mail,'b@example.org','c@example.org'].map(emailUser)
 const app=createService(guest?{guestOnly:true}:{verify:async key=>verifyIdentity(users[key],claims(users[key]))})
 t.after(()=>app.stop())
 app.service.listen(0,'127.0.0.1');await once(app.service,'listening')
 const host='127.0.0.1:'+app.service.address().port
 async function client(){
  const ws=new WebSocket('ws://'+host+'/arena'),packets=[]
  await once(ws,'open')
  let seq=0
  const calls=new Map()
  ws.on('message',raw=>{
   const d=JSON.parse(raw)
   if(d.type!=='result'){packets.push(d);return}
   const call=calls.get(d.req)
   if(!call)return
   calls.delete(d.req);clearTimeout(call.timer)
   if(d.error)call.reject(new Error(d.error));else call.resolve(d.result)
  })
  const send=d=>ws.send(JSON.stringify(d))
  function rpc(op,fields={}){
   const req=++seq
   return new Promise((resolve,reject)=>{
    calls.set(req,{resolve,reject,timer:setTimeout(()=>reject(Error(op+' timeout')),2400)})
    send({type:'rpc',op,req,...fields})
   })
  }
  const login=(i,name=['Капитан','Игрок','Пилот'][i])=>rpc('auth',{token:String(i),name,developer:true,admin:true,email:mail})
  return {ws,send,rpc,login,packets}
 }
 return {app,users,client,host}
}
test('Guest-only service uses temporary identities and cannot inherit account rights',async t=>{
 assert.throws(()=>createService({guestOnly:true,firebase:{}}),Denied)
 const {client,app,host}=await fixture(t,true)
 const config=await (await fetch('http://'+host+'/config')).json()
 assert.ok(config.guestOnly&&!config.firebase)
 const a=await client(),b=await client()
 await assert.rejects(a.login(0),/профиль/)
 const p=await a.rpc('guest',{name:'Игра 3',developer:true,admin:true,email:mail})
 assert.equal(p.role,'player');assert.equal(p.guest,true)
 await assert.rejects(a.rpc('list'),/прав/)
 const lobby=await a.rpc('create',{access:'public',title:'Лунное море',map:'reactor',mode:'race'})
 await b.rpc('guest',{name:'Луна'})
 assert.equal((await b.rpc('browse')).rooms[0].code,lobby.code)
 await b.rpc('join',{code:lobby.code})
 const done=once(a.ws,'close')
 a.ws.close();await done;await pause(40)
 assert.equal(app.db.find(p.id),null)
 assert.equal(app.arenas.get(lobby.code).leader.player.name,'Луна')
})
test('Real WebSockets, admin delegation, bans, role revocation, offline inventory and duplicate login',async t=>{
 const {app,client,users,host}=await fixture(t)
 assert.equal((await (await fetch('http://'+host+'/config')).json()).version,'3.4')
 assert.ok((await (await fetch('http://'+host+'/callback')).text()).includes('signin.js'))
 const [a,b,c]=await Promise.all([client(),client(),client()])
 await assert.rejects(b.rpc('list'),/Войди/)
 const [A,B,C]=await Promise.all([a.login(0),b.login(1),c.login(2)])
 assert.equal(A.role,'developer');assert.deepEqual(A.early,['lab'])
 assert.deepEqual(A.inventory.agents,[0,1,2,3])
 assert.deepEqual(A.inventory.skins,[0,1,2,3,4,5])
 assert.deepEqual(B.inventory.skins,[0])
 await assert.rejects(b.rpc('style',{kind:'weapon',index:3,weapon:0}),/магазин/)
 await assert.rejects(b.rpc('profile',{name:B.name,skin:2,avatar:0}),/аватар/)
 assert.equal((await a.rpc('style',{kind:'weapon',index:5,weapon:0})).finishes[0],5)
 assert.equal(B.role,'player');assert.deepEqual(B.early,[])
 for(const op of ['role','grant','list','find','ban','server','bot','tools'])await assert.rejects(b.rpc(op,{target:A.id}),/прав/)
 await assert.rejects(b.rpc('create',{mode:'lab'}),/прав/)
 await assert.rejects(c.rpc('profile',{name:B.name,avatar:1,skin:0}),/занят/)
 const saved=await c.rpc('profile',{name:'Заря',avatar:2,skin:0,role:'developer'})
 assert.equal(saved.avatar,2);assert.equal(saved.role,'player')
 assert.equal((await a.rpc('find',{target:'зАРя'})).id,C.id)
 await new Promise(resolve=>setTimeout(resolve,1100))
 assert.equal((await a.rpc('role',{target:B.id,admin:true})).role,'admin')
 assert.equal((await b.rpc('list')).players.length,3)
 assert.ok((await a.rpc('directory')).players.some(p=>p.id===B.id&&p.email&&p.isAdmin&&p.phase==='menu'))
 assert.ok((await b.rpc('directory')).players.every(p=>!('email' in p)))
 await assert.rejects(b.rpc('kick',{target:A.id}),/прав/)
 await assert.rejects(b.rpc('role',{target:C.id,admin:true}),/прав/)
 await assert.rejects(b.rpc('grant',{target:B.id,kind:'gun',index:2}),/прав/)
 await assert.rejects(b.rpc('ban',{target:A.id,minutes:1,reason:'x'}),/прав/)
 const ended=once(c.ws,'close')
 assert.match((await b.rpc('ban',{target:C.id,minutes:60,reason:'спам'})).ban,/спам/)
 await ended
 assert.equal(c.packets.at(-1).type,'expired');assert.equal(app.online.has(C.id),false)
 const d=await client()
 await assert.rejects(d.login(2),/спам/)
 await a.rpc('grant',{target:C.id,kind:'item',index:1,count:3})
 await a.rpc('grant',{target:C.id,kind:'gun',index:13})
 await assert.rejects(a.rpc('grant',{target:C.id,kind:'skin',index:3}),/магазин/)
 await assert.rejects(b.rpc('unban',{target:C.id}),/прав/)
 assert.equal((await a.rpc('unban',{target:C.id})).ban,null)
 const back=await d.login(2)
 assert.equal(back.skin,0);assert.deepEqual(back.inventory.guns,[13]);assert.equal(back.inventory.items[1],3)
 const room=await d.rpc('create',{mode:'classic',practice:true}),p=room.frame.players.find(p=>p.id===back.ref)
 assert.equal(p.items[1],3);assert.ok(p.owned.includes(13))
 assert.equal(app.db.find(C.id).inventory.items[1],0)
 await a.rpc('role',{target:B.id,admin:false})
 await assert.rejects(b.rpc('list'),/прав/)
 const replacement=await client(),closed=once(d.ws,'close')
 await replacement.login(2);await closed;assert.equal(app.arenas.size,0)
 users[0].email='changed@example.org';users[0].providerData=emailUser(users[0].email).providerData
 await assert.rejects(a.rpc('role',{target:B.id,admin:true}),/прав/)
})
test('Real lobby, verified name and badges, chat, input, server control and live grants',async t=>{
 const {app,client}=await fixture(t)
 const [a,b]=await Promise.all([client(),client()])
 const A=await a.login(0),B=await b.login(1)
 const {code}=await a.rpc('create',{mode:'classic'})
 await a.rpc('server',{action:'lock',code})
 await assert.rejects(b.rpc('join',{code}),/закрыт/)
 await a.rpc('server',{action:'unlock',code})
 const {frame}=await b.rpc('join',{code})
 assert.equal(frame.players[0].badge,'developer');assert.equal(frame.players[1].badge,'player')
 assert.ok(!JSON.stringify(frame).includes(mail))
 const peer=app.online.get(A.id),arena=app.arenas.get(code)
 await assert.rejects(a.rpc('mode',{mode:'lab'}),/доступ/)
 await assert.rejects(b.rpc('start'),/прав/)
 b.send({type:'text',from:A.ref,text:'Привет'})
 await a.rpc('start')
 const q=app.online.get(B.id).player,p=peer.player
 arena.game.start=0
 const input={type:'input',round:arena.game.round,seq:1,life:q.life,fire:false,crouch:false,altitude:26,x:q.x,z:q.z,a:0,pitch:0,
  action:0,swap:0,slot:0,pick:0,use:0,item:0,grapple:0,jump:0,dash:0,burst:0,dropId:0}
 b.send({...input,god:true,infinite:true,flying:true,badge:'developer',name:'fake'})
 await a.rpc('tools',{god:true,flying:true,infinite:true})
 a.send({...input,x:p.x,z:p.z,life:p.life,fire:true})
 await pause(225)
 assert.ok(a.packets.some(d=>d.type==='text'&&d.from===B.ref))
 assert.equal(q.name,B.name);assert.equal(q.badge,'player');assert.ok(!q.god&&!q.flying&&!q.infinite)
 assert.equal(q.floor,0);assert.ok(p.floor>0&&p.god&&p.infinite&&p.shot>0)
 assert.equal(p.rounds[p.gun],guns[p.gun].mag)
 await a.rpc('tools',{god:false,flying:false,infinite:false})
 assert.equal(p.floor,0);assert.ok(arena.world.legal(p.x,p.z))
 const grant=(kind,index,count=1)=>a.rpc('grant',{target:B.id,kind,index,count})
 assert.ok((await grant('gun',17)).applied);assert.equal(q.gun,17)
 assert.ok((await grant('item',4,3)).applied);assert.equal(q.items[4],3)
 await assert.rejects(grant('skin',2),/магазин/);assert.equal(q.skin,0)
 await assert.rejects(grant('gun',guns.length),/предмет/)
 await assert.rejects(grant('item',consumables.length),/предмет/)
 await assert.rejects(a.rpc('bot',{x:80,z:10}),/карты/)
 await a.rpc('bot',{x:51,z:0})
 assert.equal(arena.players[2].x,51)
 const listing=await a.rpc('list')
 assert.equal(listing.servers[0].players.length,3);assert.equal(listing.players.length,2)
 assert.equal(arena.game.test,true)
 arena.record();assert.equal(app.db.find(A.id).stats.played,0)
 await a.rpc('server',{action:'restart',code})
 assert.equal(arena.players.length,2);assert.equal(arena.game.test,false)
 assert.notEqual(arena.game.round,input.round)
 await pause(1050)
 const browse=await a.rpc('directory',{})
 assert.ok(browse.players.some(p=>p.id===B.id&&p.ticket===arena.game.round&&p.online))
 await assert.rejects(a.rpc('kick',{target:B.id,ticket:input.round,reason:'Старый раунд'}),/сменился/)
 await a.rpc('kick',{target:B.id,ticket:arena.game.round,reason:'Проверка'})
 assert.equal(arena.players.length,1)
 await a.rpc('server',{action:'close',code})
 assert.equal(app.arenas.size,0)
})
test('Completed match counted once, god mode against bullets, early access and spawning in a full simulation',async t=>{
 const {app,client}=await fixture(t)
 const [a,b]=await Promise.all([client(),client()])
 const A=await a.login(0),B=await b.login(1)
 const {code}=await a.rpc('create',{mode:'classic'})
 await b.rpc('join',{code});await a.rpc('start')
 const arena=app.arenas.get(code),[p,q]=arena.players
 arena.game.start=0
 Object.assign(p,{x:51,z:6,a:0,pitch:0,points:24,fire:true,shield:0})
 Object.assign(q,{x:51,z:-6,hp:1,shield:0,god:true})
 const now=performance.now()
 arena.world.combat(p,arena.players,now,arena.game)
 assert.equal(q.hp,1)
 q.god=false;p.next=0
 app.online.get(A.id).input={round:arena.game.round,life:p.life,x:p.x,z:p.z,a:0,pitch:0,fire:true,action:0,swap:0,burst:1,stamp:now}
 arena.step(now+20);arena.step(now+50)
 assert.equal(arena.game.winner,p.id)
 assert.deepEqual(app.db.find(A.id).stats,{wins:1,kills:25,deaths:0,played:1})
 assert.equal(app.db.find(B.id).stats.deaths,1)
 await a.rpc('leave');await b.rpc('leave')
 const lab=await a.rpc('create',{mode:'lab',practice:true})
 assert.equal(lab.frame.players[0].owned.length,guns.length)
 assert.equal(lab.frame.players.length,modes.lab.capacity)
 await a.rpc('bot',{x:51,z:0})
 assert.equal(app.arenas.get(lab.code).players.length,modes.lab.capacity)
 await a.rpc('server',{action:'restart',code:lab.code})
 assert.equal(app.arenas.get(lab.code).players.length,modes.lab.capacity)
})

test('WebXR assets share the arena origin, preserve flat protocol and expose no backend files',async t=>{
 const {host}=await fixture(t,true)
 const base='http://'+host
 const cfg=await (await fetch(base+'/config')).json()
 assert.equal(cfg.version,'3.4');assert.equal(cfg.build,'3.6');assert.equal(cfg.vr,true)
 for(const [file,fragment] of [['','xrStart'],['game.js','immersive-vr'],['three.mjs','WebGLRenderer']]){
  const res=await fetch(base+'/play/'+file)
  assert.equal(res.status,200)
  assert.ok((await res.text()).includes(fragment))
 }
 assert.equal((await fetch(base+'/play/server.cjs')).status,404)
})

test('Mixed lobby validates tracked hands, common damage and physical magazine transitions',async t=>{
 const {client,app}=await fixture(t,true)
 const a=await client(),b=await client()
 await a.rpc('guest',{name:'Шлем'});await b.rpc('guest',{name:'Экран'})
 const {code}=await a.rpc('create',{mode:'classic'})
 await b.rpc('join',{code});await a.rpc('start')
 const arena=app.arenas.get(code),[p,q]=arena.players,w=arena.world
 arena.game.start=0
 const now=performance.now()+1000
 Object.assign(p,{x:51,z:6,a:0,pitch:0,shield:0,gun:0,next:0})
 Object.assign(q,{x:51,z:-6,hp:100,shield:0,gun:0,next:0})
 p.rounds[0]=q.rounds[0]=guns[0].mag;p.reserve[0]=55
 const vr=[.1,1.51,-.39,-.23,1.35,-.65,0,0,0,1]
 const input={life:p.life,x:p.x,z:p.z,a:0,pitch:0,action:0,swap:0,burst:0,magGun:0,vr}
 const step=(ms,changes)=>{
  w.applyControl(p,{...input,...changes},.03,now+ms,arena.game)
  w.combat(p,arena.players,now+ms,arena.game)
 }
 step(0,{fire:true,vr:[1.9,...vr.slice(1)]})
 assert.equal(p.shot,0);assert.equal(p.vr,null)
 step(1,{fire:true})
 assert.ok(q.hp<100);assert.equal(p.shot,1)
 assert.deepEqual(w.snapshot(p,now+1).vr,vr)
 assert.equal(w.snapshot(q,now+1).vr,undefined)
 const before=p.hp
 q.a=Math.PI;q.fire=true
 w.combat(q,arena.players,now+1,arena.game)
 assert.ok(p.hp<before)
 step(2,{magStep:3});assert.equal(p.reload,0)
 step(3,{magStep:1});assert.equal(p.magStep,1)
 step(4,{magStep:3});assert.equal(p.magStep,1);assert.equal(p.reload,0)
 step(5,{magStep:2});assert.equal(p.magStep,2)
 p.next=0;step(6,{magStep:2,fire:true});assert.equal(p.shot,1)
 step(7,{magStep:3});assert.equal(p.magStep,0);assert.ok(p.reload>=now+3+guns[0].load)
 step(guns[0].load,{fire:true});assert.equal(p.shot,1)
 step(guns[0].load+4,{});assert.equal(p.rounds[0],guns[0].mag);assert.equal(p.reserve[0],54)
 p.rounds[0]=0
 step(5000,{fire:true});assert.equal(p.reload,0)
 step(5010,{vr:undefined,fire:true});assert.ok(p.reload);assert.equal(p.vr,null)
})


test('Developer joining a player-hosted battle gets all weapons in every standard mode',async()=>{
 const {Arena}=require('./arena.cjs'),{ownerMail}=require('./accounts.cjs')
 const db=accounts(null)
 try{
  await db.login({id:'owner',mail:ownerMail,developer:true},'Owner')
  await db.login({id:'leader',mail:'lead@example.org',developer:false},'Leader')
  for(const [key,mode] of Object.entries(modes)){
   if(mode.experimental)continue
   const leader={id:'leader',ref:'P1'},guest={id:'owner',ref:'P2'}
   const arena=new Arena('TEST',leader,key,db)
   arena.join(leader);arena.join(guest);arena.reset(key,true)
   assert.equal(guest.player.owned.length,guns.length,key)
   assert(!leader.player.owned.includes(18))
   arena.tools(guest,{god:true,flying:true,infinite:true})
   const own=arena.frame().players.find(p=>p.id==='P2')
   assert(own.god&&own.flying&&own.infinite&&own.owned.includes(18))
   arena.tools(guest,{})
   assert(!guest.player.god&&!guest.player.flying&&!guest.player.infinite)
   arena.reset(key,true)
   assert.equal(guest.player.owned.length,guns.length)
   arena.world.developerLoadout(guest.player,false)
   assert(!guest.player.owned.includes(18))
  }
 }finally{await db.close()}
})
