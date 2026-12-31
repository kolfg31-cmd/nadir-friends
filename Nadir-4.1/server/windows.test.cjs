'use strict'
const {test}=require('node:test')
const {once}=require('node:events')
const assert=require('node:assert/strict')
const net=require('node:net')
const {setTimeout:pause}=require('node:timers/promises')
const {WebSocket}=require('ws')
const {launch}=require('./launch.cjs')
const {read,validate}=require('./settings.cjs')
const {discover}=require('./firebase.cjs')
const local='127.0.0.1'
async function spare(){
 const servers=Array.from({length:5},()=>net.createServer())
 await Promise.all(servers.map(s=>new Promise(r=>s.listen(0,local,r))))
 const ports=servers.map(s=>s.address().port)
 await Promise.all(servers.map(s=>new Promise(r=>s.close(r))))
 const c=read()
 c.network.listen=local;c.network.master=ports[0];c.network.dashboard=ports[1];c.network.publicUrl=''
 c.servers=[{mode:'classic',name:'I',map:'frontier'},{mode:'team',name:'II',map:'reactor'},{mode:'race',name:'III',map:'docks'}].map((s,i)=>({...s,port:ports[i+2]}))
 return validate(c)
}
async function client(port,name){
 const ws=new WebSocket('ws://'+local+':'+port+'/arena'),packets=[]
 let req=0
 ws.on('message',d=>packets.push(JSON.parse(d)))
 await once(ws,'open')
 const send=d=>ws.send(JSON.stringify(d))
 async function next(fn){
  for(let i=0;i<350;i++){
   const hit=packets.find(fn)
   if(hit)return hit
   await pause(20)
  }
  throw Error('timeout '+name)
 }
 async function rpc(op,body={}){
  const n=++req
  send({type:'rpc',op,req:n,...body})
  const d=await next(m=>m.req===n)
  if(d.error)throw Error(d.error)
  return d.result
 }
 const me=await rpc('guest',{name})
 return {me,ws,send,rpc,next}
}
const opts={quiet:true,identity:{guestOnly:true}}
test('Windows group: dedicated ports, shared list, chat, counters, restart and mixed-port matchmaking',async t=>{
 const cfg=await spare(),n=cfg.network,[s1,s2,s3]=cfg.servers
 const run=await launch(cfg,opts)
 t.after(()=>run.stop())
 const master='http://'+local+':'+n.master,monitor='http://'+local+':'+n.dashboard
 const cfgPublic=await (await fetch(master+'/config')).json()
 assert.deepEqual(cfgPublic.nodes,cfg.servers.map(s=>s.port))
 assert.ok(!cfgPublic.shop&&!cfgPublic.network&&!cfgPublic.private_key)
 const a=await client(s1.port,'Боец А'),b=await client(s2.port,'Боец Б'),c=await client(n.master,'Боец В')
 const rooms=(await c.rpc('browse')).rooms
 assert.equal(rooms.length,3)
 assert.deepEqual(rooms.map(r=>r.port),cfgPublic.nodes)
 const code=rooms[0].code
 await a.rpc('join',{code});await b.rpc('join',{code})
 await a.rpc('start')
 const frame=await b.next(d=>d.phase==='battle')
 assert.equal(frame.players.length,2)
 assert.equal(frame.lead,a.me.ref)
 a.send({type:'text',text:'Привет'})
 assert.equal((await b.next(d=>d.type==='text')).text,'Привет')
 const status=async()=>await (await fetch(monitor+'/status')).json()
 assert.equal((await status()).online,3)
 assert.equal((await status()).active,1)
 for(const url of ['/status','/restart/'+s1.port,'/config.json','/firestore.rules','/server/settings.cjs']){
  assert.equal((await fetch(master+url)).status,404)
 }
 assert.equal((await fetch(monitor+'/status',{headers:{Origin:'https://example.org'}})).status,403)
 const endpoint=monitor+'/restart/'+s1.port
 assert.equal((await fetch(endpoint,{method:'POST'})).status,403)
 const html=await (await fetch(monitor)).text(),key=html.match(/<script nonce="([^"]+)"/)[1]
 const response=await fetch(endpoint,{method:'POST',headers:{Origin:monitor,'X-Nadir':key}})
 assert.equal(response.status,200)
 assert.equal((await status()).active,0)
 const next=(await c.rpc('browse')).rooms
 assert.equal(next.length,3)
 assert.ok(!next.some(d=>d.code===code))
 assert.ok(next.some(d=>d.code===rooms[1].code))
 const d=await client(s3.port,'Боец Г')
 const search={modes:['classic'],maps:['docks']}
 await c.rpc('search',search);await d.rpc('search',search)
 const offer=await c.next(msg=>msg.state==='found')
 await c.rpc('accept',{id:offer.id});await d.rpc('accept',{id:offer.id})
 assert.equal((await c.next(m=>m.type==='matched')).code,(await d.next(m=>m.type==='matched')).code)
 assert.equal((await status()).active,1)
 assert.equal((await fetch(master+'/topup')).status,200)
 assert.equal((await (await fetch(master+'/shop/catalog')).json()).enabled,false)
})
test('Fail cleanly on conflicts, stop already opened listeners and refuse malformed configuration',async t=>{
 const c=await spare(),netServer=net.createServer()
 netServer.listen(c.servers[1].port,local);await once(netServer,'listening')
 t.after(()=>netServer.close())
 await assert.rejects(launch(c,opts),{code:'EADDRINUSE'})
 await new Promise(resolve=>netServer.close(resolve))
 const run=await launch(c,opts)
 await run.stop()
 c.network.master=c.network.dashboard
 assert.throws(()=>validate(c),/порт/)
 const cfg=read()
 cfg.firebase.private_key='invalid'
 assert.throws(()=>validate(cfg),/ключ/)
})
test('Firebase public config discovery uses only the requested project and rejects ambiguous web apps',async t=>{
 const calls=[]
 const credential={getAccessToken:async()=>({access_token:'demo'})}
 t.mock.method(global,'fetch',async(url,init)=>{
  calls.push(url)
  assert.equal(init.redirect,'error');assert.equal(init.headers.Authorization,'Bearer demo')
  return Response.json(calls.length===1?{apps:[{appId:'1:123:web:test'}]}:calls.length===2?{projectId:'demo-nadir'}:{apps:[{},{}]})
 })
 assert.equal((await discover(credential,'demo-nadir')).projectId,'demo-nadir')
 assert.equal(calls[1],'https://firebase.googleapis.com/v1beta1/projects/demo-nadir/webApps/1%3A123%3Aweb%3Atest/config')
 await assert.rejects(discover(credential,'demo-nadir'),/веб-приложение/)
})

