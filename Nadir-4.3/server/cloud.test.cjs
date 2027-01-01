'use strict'
const {test}=require('node:test')
const {once}=require('node:events')
const {setTimeout:pause}=require('node:timers/promises')
const assert=require('node:assert/strict')
const net=require('node:net')
const {WebSocket}=require('ws')
const {read}=require('./settings.cjs')
const {cloud,settings,gateway}=require('./cloud.cjs')
async function ports(c){
 const servers=Array.from({length:2+c.servers.length},()=>net.createServer())
 await Promise.all(servers.map(s=>new Promise(r=>s.listen(0,'127.0.0.1',r))))
 const [master,dashboard,...games]=servers.map(s=>s.address().port)
 c.network.dashboard=dashboard
 c.servers.forEach((v,i)=>{v.port=games[i]})
 await Promise.all(servers.map(s=>new Promise(r=>s.close(r))))
 return master
}
function client(root){
 const ws=new WebSocket(root.replace('http','ws')+'/arena',{headers:{'X-Forwarded-Proto':'https'}})
 const rows=[]
 let req=0
 ws.on('message',d=>rows.push(JSON.parse(d)))
 async function wait(filter){
  for(let i=0;i<200;i++){
   const j=rows.findIndex(filter)
   if(j!==-1)return rows.splice(j,1)[0]
   await pause(50)
  }
  throw Error('Timed out waiting for server')
 }
 const send=data=>ws.send(JSON.stringify(data))
 async function rpc(op,fields={}){
  const n=++req
  send({type:'rpc',op,req:n,...fields})
  const d=await wait(r=>r.req===n)
  assert.equal(d.error,undefined)
  return d.result
 }
 return {ws,send,wait,rpc,ready:once(ws,'open')}
}
test('Only public settings, no admin endpoint by default, fail closed for bad secrets',async()=>{
 const cfg=read()
 cfg.shop.card='0000000000000000';cfg.firebase.apiKey='not shipped'
 const current=settings({},cfg)
 const hosted=settings({RENDER_EXTERNAL_URL:'https://test-nadir.onrender.com',PORT:'10000'},cfg)
 assert.equal(hosted.cfg.network.master,10000)
 assert.equal(hosted.cfg.network.publicUrl,'https://test-nadir.onrender.com')
 assert.equal(gateway(hosted).allow('192.168.1.5',{headers:{host:'other.onrender.com','x-forwarded-proto':'https'}}),false)
 assert.equal(current.cfg.shop.card,'')
 assert.equal(current.cfg.firebase.apiKey,'')
 assert.throws(()=>settings({NADIR_PANEL_PASSWORD:'short'}))
 assert.throws(()=>settings({NADIR_AUTH:'firebase'}))
 assert.throws(()=>settings({NADIR_AUTH:'guest',NADIR_TBANK_MODE:'live'}))
 assert.throws(()=>settings({NADIR_AUTH:'guest',NADIR_TBANK_PASSWORD:'never-in-guest'}))
 assert.throws(()=>settings({GOOGLE_APPLICATION_CREDENTIALS:'bad.json'}))
 const edge=gateway(current)
 assert.equal(edge.allow('192.168.1.5',{headers:{}}),false)
 assert.equal(edge.allow('192.168.1.5',{headers:{'x-forwarded-proto':'https'}}),true)
 const port=await ports(cfg)
 const run=await cloud({PORT:port},{cfg,quiet:true,bind:'127.0.0.1'})
 try{
  assert.equal((await fetch('http://127.0.0.1:'+port+'/manage/')).status,404)
 }finally{await run.stop()}
})
test('Hosted service, dashboard isolation, TLS proxy, two players and live WebSocket rollover',async t=>{
 const cfg=read(),port=await ports(cfg),root='http://127.0.0.1:'+port
 const password=require('node:crypto').randomBytes(32).toString('hex')
 const run=await cloud({PORT:String(port),NADIR_PANEL_PASSWORD:password,NADIR_COMPRESS_FRAMES:'1'},{cfg,quiet:true,rotateAfter:100})
 t.after(()=>run.stop())
 const headers={'X-Forwarded-Proto':'https'}
 assert.equal(await (await fetch(root+'/healthz')).text(),'ok')
 assert.equal((await fetch(root+'/config')).status,403)
 for(const route of ['/play/','/play/three.mjs','/play/game.js','/topup','/shop/catalog','/config']){
  const res=await fetch(root+route,{headers});assert.equal(res.status,200)
  assert.ok(!(await res.text()).includes(password))
 }
 for(const route of ['/status','/restart/7777','/config.json','/server/cloud.cjs'])assert.equal((await fetch(root+route,{headers})).status,404)
 assert.equal((await fetch(root+'/manage/status',{headers})).status,401)
 const auth={...headers,Authorization:'Basic '+Buffer.from('nadir:'+password).toString('base64')}
 const ui=await(await fetch(root+'/manage/',{headers:auth})).text()
 assert.match(ui,/\/manage\/status/);assert.match(ui,/\/manage\/restart\//)
 assert.equal((await fetch(root+'/manage/restart/'+cfg.servers[0].port,{headers:auth,method:'POST'})).status,403)
 const a=client(root),b=client(root)
 await Promise.all([a.ready,b.ready])
 assert.equal(a.ws.extensions,'permessage-deflate')
 const profile=await a.rpc('guest',{name:'Cloud A'})
 await b.rpc('guest',{name:'Cloud B'})
 const {rooms}=await a.rpc('browse')
 assert.equal(rooms.length,cfg.servers.length)
 const code=rooms[0].code
 await a.rpc('join',{code});await b.rpc('join',{code});await a.rpc('start')
 const first=await b.wait(d=>d.phase==='battle')
 const ticket=await a.wait(d=>d.type==='switchOffer'),next=client(root)
 await next.ready;next.send({type:'switchSocket',key:ticket.key})
 await next.wait(d=>d.type==='switched');a.ws.close()
 const after=await next.wait(d=>d.phase==='battle')
 assert.equal(after.round,first.round);assert.equal(after.lead,profile.ref)
 assert.equal(after.players.length,2)
 next.send({type:'text',text:'on the new socket'})
 assert.equal((await b.wait(d=>d.type==='text')).from,profile.ref)
 const again=client(root)
 await again.ready
 const closed=once(again.ws,'close')
 again.send({type:'switchSocket',key:ticket.key})
 assert.equal((await closed)[0],1008)
 const data=await(await fetch(root+'/manage/status',{headers:auth})).json()
 assert.equal(data.online,2);assert.equal(data.active,1)
 assert.equal(data.nodes.length,3)
})

