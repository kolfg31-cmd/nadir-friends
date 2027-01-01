'use strict'
// Local emulators only. No production config or application credentials are read.
process.env.FIREBASE_AUTH_EMULATOR_HOST='127.0.0.1:19199'
process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:18180'
process.env.GCLOUD_PROJECT='demo-nadir34'
const {test}=require('node:test')
const {randomUUID,createHash}=require('node:crypto')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {WebSocket}=require('ws')
const {verifier,Denied,accounts}=require('./accounts.cjs')
const {createService}=require('./server.cjs')
const firebase={projectId:'demo-nadir34',apiKey:'testing-do-not-use',authDomain:'demo-nadir34.firebaseapp.com',appId:'1:123:web:testing'}
const {initializeApp,deleteApp}=require('firebase-admin/app')
const admin=initializeApp({projectId:firebase.projectId})
const auth=require('firebase-admin/auth').getAuth(admin)
const fire=require('firebase-admin/firestore').getFirestore(admin)
const verify=verifier(auth)
const F=require('firebase/auth'),web=require('firebase/app')
const client=web.initializeApp(firebase),sdk=F.getAuth(client)
F.connectAuthEmulator(sdk,'http://127.0.0.1:19199',{disableWarnings:true})
test('Firebase Authentication + Firestore + arena and shop',async t=>{
 const app=createService({firebase,fire,auth,verify,shop:{card:'0000000000000000'}})
 t.after(async()=>{await app.stop();await web.deleteApp(client);await deleteApp(admin)})
 app.service.listen(0,'127.0.0.1');await once(app.service,'listening')
 const host='127.0.0.1:'+app.service.address().port
 async function player(hostname=host){
  const ws=new WebSocket('ws://'+hostname+'/arena'),packets=[]
  await once(ws,'open')
  let req=0
  ws.on('message',data=>packets.push(JSON.parse(data)))
  return {packets,rpc:async (op,d={})=>{
   const n=++req
   ws.send(JSON.stringify({...d,req:n,type:'rpc',op}))
   for(let i=0;i<800;i++){
    const found=packets.find(v=>v.req===n)
    if(found){if(found.error)throw Error(found.error);return found.result}
    await new Promise(resolve=>setTimeout(resolve,15))
   }
   throw Error('timeout '+op)
  }}
 }
 async function post(url,body,hostname=host){
  const res=await fetch('http://'+hostname+url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(url==='/google'){assert.equal(res.status,200);return res.text()}
  const data=await res.json()
  if(data.error)throw Error(data.error)
  return data
 }
 const uid=randomUUID().slice(0,8),email=uid+'@example.org',password=randomUUID()
 const {user}=await F.createUserWithEmailAndPassword(sdk,email,password)
 const playerId=user.uid
 await F.sendEmailVerification(user)
 await assert.rejects(verify(await user.getIdToken()),Denied)
 await auth.updateUser(playerId,{emailVerified:true})
 await F.signOut(sdk)
 const login=await F.signInWithEmailAndPassword(sdk,email,password)
 const token=await login.user.getIdToken()
 await F.sendPasswordResetEmail(sdk,email)
 const b=await player()
 const B=await b.rpc('auth',{token,name:'Боец '+uid,role:'developer'})
 assert.equal(B.role,'player');assert.equal(B.id,playerId)
 const doc=fire.collection('users').doc(playerId)
 const saved=(await doc.get()).data()
 assert.equal(saved.uid,playerId);assert.equal(saved.balance,0)
 assert.equal(saved.email,email);assert.equal(saved.role,'player');assert.equal(saved.isBanned,false)
 await b.rpc('contacts',{friends:[{peer:'A'.repeat(16),secret:'D'.repeat(24),name:'Друг'}]})
 await assert.rejects(b.rpc('style',{kind:'weapon',index:4,weapon:0}),/магазин/)
 await doc.update({'inventory.agents':[0,1,2,3],'inventory.skins':[0,1,2,3,4,5],skin:2,finishes:[4,5]})
 const migrated=await b.rpc('auth',{token})
 assert.deepEqual(migrated.inventory.agents,[0]);assert.deepEqual(migrated.inventory.skins,[0])
 assert.equal(migrated.skin,0);assert.equal(migrated.finishes[0],0)
 const operator='keeper@example.invalid'
 const google=F.GoogleAuthProvider.credential(JSON.stringify({sub:'local-google-34',email:operator,email_verified:true}))
 const owner=(await F.signInWithCredential(sdk,google)).user
 const proof=randomUUID(),challenge=createHash('sha256').update(proof).digest('base64url')
 const code=await post('/google',{challenge,token:await owner.getIdToken()})
 const a=await player()
 await assert.rejects(a.rpc('exchange',{code,proof:'wrong'}),/Код/)
 const custom=await a.rpc('exchange',{code,proof})
 await assert.rejects(a.rpc('exchange',{code,proof}),/Код/)
 const dev=(await F.signInWithCustomToken(sdk,custom)).user
 const A=await a.rpc('auth',{token:await dev.getIdToken(),name:'Разработчик'})
 assert.equal(A.role,'developer')
 assert.equal((await a.rpc('find',{target:email})).id,playerId)
 await a.rpc('role',{target:B.id,admin:true})
 assert.equal((await doc.get()).get('role'),'admin')
 await a.rpc('role',{target:B.id,admin:false})
 await a.rpc('grant',{target:B.id,kind:'case',index:1,count:3})
 await assert.rejects(a.rpc('grant',{target:B.id,kind:'agent',index:2}),/магазин/)
 await assert.rejects(a.rpc('grant',{target:B.id,kind:'finish',index:5,weapon:1}),/магазин/)
 assert.deepEqual(A.inventory.skins,[0,1,2,3,4,5])
 assert.deepEqual(A.inventory.agents,[0,1,2,3])
 await a.rpc('grant',{target:B.id,kind:'gun',index:9})
 const old=await b.rpc('create',{mode:'classic'}),dest=await a.rpc('create',{mode:'team'})
 await a.rpc('move',{target:B.id,code:dest.code})
 assert.equal(app.arenas.has(old.code),false)
 assert.ok((await a.rpc('list')).players.every(p=>p.ping>0))
 assert.ok(b.packets.some(p=>p.type==='moved'))
 await a.rpc('start')
 await a.rpc('tools',{flying:true,infinite:true,god:true})
 assert.ok(app.online.get(A.id).player.flying)
 await a.rpc('server',{action:'restart',code:dest.code})
 const match=app.arenas.get(dest.code)
 match.game.winner=B.ref;match.record()
 await new Promise(resolve=>setTimeout(resolve,1050))
 const prepare=()=>post('/shop/prepare',{player:B.gameId,pack:'100-99',credits:99999})
 await assert.rejects(post('/shop/prepare',{player:'bad',pack:'100-99'}))
 const draft=await prepare(),tx={ticket:draft.ticket,ack:true}
 assert.equal(draft.credits,100);assert.equal(draft.gameId,B.gameId)
 await assert.rejects(post('/shop/prepare',{player:playerId,pack:'100-99'}))
 await Promise.all([post('/shop/report',tx),post('/shop/report',tx)])
 const own=await post('/shop/prepare',{player:A.gameId,pack:'100-99'})
 await post('/shop/report',{ticket:own.ticket,ack:true})
 await assert.rejects(a.rpc('review',{order:own.id,approve:false}),/другой/)
 const request={order:draft.id,approve:true,rub:99,credits:100,receipt:'TEST_'+uid}
 await assert.rejects(b.rpc('review',request))
 assert.ok((await a.rpc('orders')).rows.some(row=>row.id===draft.id&&!row.ticket))
 await assert.rejects(a.rpc('review',{...request,credits:999999}),/Сумма/)
 await a.rpc('review',request)
 await assert.rejects(a.rpc('review',request),/обработана/)
 assert.equal((await post('/shop/status',tx)).state,'credited')
 const next=await prepare()
 await post('/shop/report',{ticket:next.ticket,ack:true})
 await assert.rejects(a.rpc('review',{...request,order:next.id}),/учтён/)
 await a.rpc('review',{order:next.id,approve:false})
 await new Promise(resolve=>setTimeout(resolve,1050))
 await a.rpc('ban',{target:email,minutes:1,reason:'test'})
 assert.equal((await doc.get()).get('isBanned'),true)
 const c=await player()
 await assert.rejects(c.rpc('auth',{token}),/test/)
 await a.rpc('unban',{target:B.name})
 const recovered=await c.rpc('auth',{token})
 assert.equal(recovered.credits,100);assert.equal(recovered.invite,B.invite);assert.equal(recovered.friends[0].name,'Друг')
 assert.equal(recovered.inventory.cases[1],3)
 assert.deepEqual(recovered.inventory.guns,[9])
 assert.equal(recovered.skin,0);assert.deepEqual(recovered.finishes.slice(0,2),[0,0])
 assert.equal(recovered.stats.played,1)
 const fresh=accounts(fire)
 assert.equal((await fresh.login(await verify(token),'Новый')).credits,100)
 assert.equal((await fresh.lookup(email)).name,B.name)
 await fresh.close()
 // Isolated checkout using only local emulators and dummy payment details.
 const market=createService({firebase,fire,auth,verify,shop:{phone:'70000000000'}})
 t.after(()=>market.stop())
 market.service.listen(0,'127.0.0.1');await once(market.service,'listening')
 const storeHost='127.0.0.1:'+market.service.address().port
 const buyer=await player(storeHost),seller=await player(storeHost)
 const operatorProfile=await seller.rpc('auth',{token:await dev.getIdToken()})
 assert.equal(operatorProfile.role,'developer')
 const customer=await buyer.rpc('auth',{token})
 const pass=await buyer.rpc('shopPass')
 const get=(op,body)=>post('/shop/'+op,body,storeHost)
 const info=await (await fetch('http://'+storeHost+'/shop/catalog')).json()
 assert.equal(info.direct,true)
 assert.equal(JSON.stringify(info).includes('70000000000'),false)
 assert.equal(info.packages.length,61)
 assert.equal(Math.min(...info.packages.map(p=>p.rub)),10)
 assert.equal(Math.max(...info.packages.map(p=>p.rub)),559)
 assert.match(customer.gameId,/^[1-9][0-9]{7}$/)
 assert.equal(customer.gameId,B.gameId);assert.notEqual(customer.gameId,A.gameId)
 assert.equal((await fire.collection('playerIds').doc(customer.gameId).get()).get('uid'),customer.id)
 assert.equal((await seller.rpc('find',{target:customer.gameId})).id,customer.id)
 const prepareProduct=(pack,name=customer.gameId)=>get('prepare',{pass,pack,player:name,rub:1,credits:9999})
 await assert.rejects(get('prepare',{pack:'gun-1',player:customer.gameId}),/ссылку/)
 await assert.rejects(prepareProduct('gun-2',customer.name))
 await assert.rejects(prepareProduct('gun-2',customer.id))
 await assert.rejects(prepareProduct('gun-9'),/уже есть/)
 const submit=async(pack,price,recipient=customer.gameId)=>{
  const d=await prepareProduct(pack,recipient)
  assert.equal(d.gameId,recipient)
  assert.equal(d.rub,price);assert.equal(d.bank,'Т-Банк');assert.equal(d.phone,'70000000000')
  const ticket={ticket:d.ticket,ack:true}
  await get('report',ticket);assert.equal((await get('status',ticket)).state,'pending')
  const review={order:d.id,approve:true,rub:price,credits:0,sku:pack,receipt:'TEST_'+d.id}
  return {d,review,ticket}
 }
 const first=await submit('finish-4-q1',99)
 await assert.rejects(buyer.rpc('style',{kind:'weapon',index:4,weapon:0}))
 await assert.rejects(buyer.rpc('review',first.review))
 await assert.rejects(seller.rpc('review',{...first.review,sku:'gun-2'}),/Товар/)
 await buyer.rpc('profile',{name:'Заря '+uid,avatar:0,skin:0})
 const decision=await Promise.allSettled([seller.rpc('review',first.review),seller.rpc('review',first.review)])
 assert.equal(decision.filter(d=>d.status==='fulfilled').length,1)
 assert.equal((await get('status',first.ticket)).state,'credited')
 await assert.rejects(buyer.rpc('style',{kind:'weapon',index:4,weapon:0,quality:4}),/магазин/)
 const worn=await buyer.rpc('style',{kind:'weapon',index:4,weapon:0,quality:1})
 assert.equal(worn.finishes[0],4);assert.equal(worn.finishQuality[0],1)
 assert.equal(worn.gameId,B.gameId)
 customer.name='Заря '+uid
 await assert.rejects(prepareProduct('finish-4-q1'),/уже есть/)
 for(const [sku,price] of [['agent-2-q4',259],['gun-13',159],['case-0',39]]){
  const row=await submit(sku,price)
  await seller.rpc('review',row.review)
 }
 const equipped=await buyer.rpc('style',{kind:'agent',index:2})
 assert.equal(equipped.skin,2);assert.equal(equipped.inventory.cases[0],1)
 assert.deepEqual(equipped.inventory.guns,[9,13])
 const inventory=(await buyer.rpc('openCase',{index:0})).inventory
 assert.equal(inventory.cases[0],0);assert.deepEqual(inventory.items,[2,1,0,0,0])
 await assert.rejects(buyer.rpc('openCase',{index:0}),/Нет такого кейса/)
 assert.equal((await doc.get()).get('balance'),100)
 assert.ok(buyer.packets.some(p=>p.type==='profile'))
 // A gift follows the recipient's ID even if the recipient renames their pilot after checkout.
 const guest=await auth.createUser({email:'friend-'+uid+'@example.org',password:randomUUID(),emailVerified:true})
 const friend=await fresh.login({id:guest.uid,mail:guest.email,developer:false},'Друг '+uid)
 const gift=await submit('finish-5-q4',559,friend.gameId)
 await fresh.update(friend.id,p=>{p.name='Искра '+uid})
 await seller.rpc('review',gift.review)
 const gifted=await fresh.byGameId(friend.gameId)
 assert.equal(gifted.name,'Искра '+uid)
 assert.deepEqual(gifted.inventory.variants,['finish-5-q4'])
 assert.equal((await doc.get()).get('inventory.variants').includes('finish-5-q4'),false)
 assert.equal((await get('status',gift.ticket)).gameId,friend.gameId)
 console.log('Verified purchases, gifts across IDs, rename, duplicate confirmations and fixed contents')
 const rest=await fetch('http://127.0.0.1:18180/v1/projects/demo-nadir34/databases/(default)/documents/users/'+playerId,{headers:{Authorization:'Bearer '+token}})
 assert.equal(rest.status,200)
 const base='http://127.0.0.1:18180/v1/projects/demo-nadir34/databases/(default)/documents/'
 const call=(target,bearer,fields)=>fetch(base+target,{
  method:fields?'PATCH':'GET',headers:{Authorization:'Bearer '+bearer,'Content-Type':'application/json'},
  body:fields?JSON.stringify({fields}):undefined})
 const me='users/'+playerId,adminToken=await dev.getIdToken()
 for(const fields of [{role:{stringValue:'developer'}},{balance:{integerValue:999}},{inventory:{mapValue:{fields:{}}}}]){
  assert.equal((await call(me,token,fields)).status,403)
 }
 assert.equal((await call('users/'+A.id,token)).status,403)
 assert.equal((await call('playerIds/'+customer.gameId,token,{uid:{stringValue:A.id}})).status,403)
 for(const collection of ['skinOrders','skinReservations','skinReceipts','skinLimits']){
  assert.equal((await call(collection+'/test',token,{state:{stringValue:'credited'}})).status,403)
 }
 assert.equal((await call('audit/check',token,{ok:{booleanValue:true}})).status,403)
 assert.equal((await call('audit/check',adminToken,{ok:{booleanValue:true}})).status,200)
 await doc.update({role:'developer'})
 assert.equal((await call('audit/assigned',token,{ok:{booleanValue:true}})).status,403)
 await doc.update({role:'player'})
 assert.equal((await call('audit/assigned',token,{ok:{booleanValue:true}})).status,403)
})
