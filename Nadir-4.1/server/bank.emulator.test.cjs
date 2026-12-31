'use strict'
// Local Firestore and a fake HTTP transport only. No real bank or production credentials.
process.env.FIRESTORE_EMULATOR_HOST='127.0.0.1:18180'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {once}=require('node:events')
const {randomBytes}=require('node:crypto')
const {initializeApp,deleteApp}=require('firebase-admin/app')
const {getFirestore}=require('firebase-admin/firestore')
const {createService}=require('./server.cjs')
const {gateway,signature}=require('./tbank.cjs')
const {listProducts}=require('./products.cjs')
const {skinOrders}=require('./skin-orders.cjs')
const {WebSocket}=require('ws')
const token=()=>randomBytes(24).toString('hex')
test('checkout by ID, signed callback, profile push, refund and recovery',async t=>{
 const app=initializeApp({projectId:'demo-nadir34'})
 const fire=getFirestore(app),password=token(),terminal='mock-local-01'
 const receipts=new Map(),origin='https://game.example.org'
 let block=false
 const provider=gateway({NADIR_TBANK_MODE:'live',NADIR_TBANK_PASSWORD:password,NADIR_TBANK_TERMINAL:terminal},origin,async(url,options)=>{
  const data=JSON.parse(options.body)
  assert.equal(data.TerminalKey,terminal)
  assert.equal(data.Token,signature(data,password))
  assert.equal(options.redirect,'error')
  if(url.endsWith('/Init')){
   assert.equal(data.NotificationURL,origin+'/shop/tbank/notify')
   assert.equal(data.SuccessURL,origin+'/topup?order='+data.OrderId)
   assert.equal(data.PayType,'O')
   assert.ok(Date.parse(data.RedirectDueDate)>Date.now())
   const PaymentId=String(1000+receipts.size)
   const row={TerminalKey:terminal,Success:true,OrderId:data.OrderId,Amount:data.Amount,Status:'NEW',ErrorCode:'0',PaymentId,PaymentURL:'https://securepayments.tbank.ru/'+PaymentId}
   receipts.set(PaymentId,row);return Response.json(row)
  }
  assert.equal(url,'https://securepay.tinkoff.ru/v2/GetState')
  if(block)throw Error('offline')
  return Response.json(receipts.get(data.PaymentId))
 })
 const id='u'+token(),identity={id,mail:'test@example.org',developer:false}
 const service=createService({fire,verify:async()=>identity,shop:{gateway:provider}})
 t.after(async()=>{await service.stop();await deleteApp(app)})
 service.service.listen(0,'127.0.0.1');await once(service.service,'listening')
 const host='http://127.0.0.1:'+service.service.address().port
 const user=await service.db.login(identity,'Космос '+id.slice(-5))
 const gameId=user.gameId
 const ws=new WebSocket(host.replace('http','ws')+'/arena')
 const events=[]
 ws.on('message',m=>events.push(JSON.parse(m)))
 await once(ws,'open')
 ws.send(JSON.stringify({type:'rpc',op:'auth',req:1,token:'emulator'}))
 await once(ws,'message')
 async function post(path,data){
  return fetch(host+'/shop/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
 }
 async function rpc(path,data){
  const res=await post(path,data),body=await res.json()
  if(!res.ok)throw Error(body.error)
  return body
 }
 const announce=(row,extra={})=>{
  const notice={...row,...extra}
  return post('tbank/notify',{...notice,Token:signature(notice,password)})
 }
 const inv=async()=> (await fire.collection('users').doc(id).get()).get('inventory.variants')
 const catalog=await (await fetch(host+'/shop/catalog')).json()
 assert.equal(catalog.online,true)
 assert.equal(JSON.stringify(catalog).includes(terminal),false)
 const person=await rpc('recipient',{player:gameId})
 assert.deepEqual(person,{gameId,name:user.name})
 await assert.rejects(rpc('recipient',{player:id}))
 const intent={ticket:token(),player:gameId,name:user.name,pack:'finish-5-q4',rub:559}
 await assert.rejects(rpc('checkout',{...intent,rub:10}))
 await assert.rejects(rpc('checkout',{...intent,name:'Друг'}))
 await assert.rejects(rpc('checkout',{...intent,pack:'case-0',rub:39}))
 await assert.rejects(rpc('prepare',intent))
 const checkout=await rpc('checkout',intent)
 assert.equal(checkout.state,'awaiting')
 assert.equal(checkout.url,'https://securepayments.tbank.ru/1000')
 assert.equal((await rpc('checkout',intent)).id,checkout.id)
 await assert.rejects(rpc('checkout',{...intent,ticket:token()}))
 await assert.rejects(rpc('report',{ticket:intent.ticket,ack:true}))
 const invoice=receipts.get('1000')
 assert.equal(invoice.Amount,55900)
 assert.equal((await post('tbank/notify',{...invoice,Token:token()})).status,400)
 assert.equal((await announce(invoice,{Amount:10})).status,400)
 assert.equal((await announce(invoice,{PaymentId:'10'})).status,400)
 invoice.Status='AUTHORIZED'
 assert.equal((await announce(invoice,{Status:'CONFIRMED'})).status,503)
 assert.deepEqual(await inv(),[])
 await service.db.update(id,p=>{p.name='Север '+id.slice(-5)})
 invoice.Status='CONFIRMED'
 block=true;assert.equal((await announce(invoice)).status,503);block=false
 assert.deepEqual(await inv(),[])
 const replies=await Promise.all([announce(invoice),announce(invoice)])
 for(const response of replies)assert.equal(await response.text(),'OK')
 assert.deepEqual(await inv(),[intent.pack])
 assert.equal((await rpc('payment',{ticket:intent.ticket})).state,'credited')
 assert.ok(events.some(e=>e.type==='profile'&&e.profile.inventory.variants.includes(intent.pack)))
 assert.equal((await fire.collection('skinReceipts').where('order','==',checkout.id).get()).size,1)
 const name=(await rpc('recipient',{player:gameId})).name
 await assert.rejects(rpc('checkout',{...intent,ticket:token(),name}),/уже есть/)
 invoice.Status='REFUNDED'
 assert.equal(await (await announce(invoice)).text(),'OK')
 assert.deepEqual(await inv(),[])
 assert.equal((await rpc('payment',{ticket:intent.ticket})).state,'refunded')
 const another={...intent,name,ticket:token(),pack:'finish-1-q0',rub:10}
 const order=await rpc('checkout',another)
 receipts.get('1001').Status='CONFIRMED'
 const pending=fire.collection('skinOrders').doc(order.id)
 await pending.update({nextCheck:Date.now()-1})
 const restarted=skinOrders(service.db,provider,listProducts(),()=>{})
 try{await restarted.sweep()}finally{await restarted.close()}
 assert.deepEqual(await inv(),[another.pack])
 // A crash before receiving the bank URL must not leave the SKU locked forever.
 const staleId='NS-'+token().slice(0,24)
 const stale=fire.collection('skinOrders').doc(staleId)
 await stale.set({id:staleId,player:id,sku:intent.pack,state:'creating',created:Date.now()-130000})
 await fire.collection('skinReservations').doc(require('node:crypto').createHash('sha256').update(id+'|'+intent.pack).digest('hex')).set({id:staleId})
 const cancel={...intent,name,ticket:token()}
 await rpc('checkout',cancel)
 assert.equal((await stale.get()).get('state'),'cancelled')
 receipts.get('1002').Status='DEADLINE_EXPIRED'
 assert.equal((await rpc('payment',cancel)).state,'cancelled')
 assert.deepEqual(await inv(),[another.pack])
 if(process.env.NADIR_UI_TEST==='1'){
  const chrome=require('puppeteer-core')
  const browser=await chrome.launch({executablePath:process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--disable-background-networking','--no-first-run']})
  try{
   const page=await browser.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(12000)
   await page.setRequestInterception(true)
   page.on('request',req=>{
    if(req.url().startsWith(host+'/'))return req.continue()
    if(req.url()==='https://securepayments.tbank.ru/1003'){
     const bank=receipts.get('1003')
     bank.Status='CONFIRMED'
     return req.respond({status:302,headers:{location:host+'/topup?order='+bank.OrderId}})
    }
    return req.abort()
   })
   await page.setViewport({width:1150,height:940})
   await page.goto(host+'/topup#sku=finish-5-q4')
   await page.waitForSelector('#gameNumber',{visible:true})
   assert.ok(await page.$eval('#prepare',e=>e.disabled))
   await page.type('#gameNumber',gameId)
   await page.click('#checkId')
   await page.waitForSelector('#pilotName',{visible:true})
   assert.match(await page.$eval('#verified',e=>e.textContent),new RegExp(gameId))
   assert.equal(await page.$eval('#pay',e=>e.hidden),true)
   await page.screenshot({path:'../outputs/Nadir-Checkout.png',fullPage:true})
   await page.click('#prepare')
   await page.waitForSelector('#payBank',{visible:true})
   await page.click('#again')
   await page.setViewport({width:370,height:790,isMobile:true,hasTouch:true})
   await page.goto(host+'/topup?sku=finish-1-q0')
   await page.waitForSelector('#gameNumber',{visible:true})
   await page.type('#gameNumber',gameId)
   await page.click('#checkId')
   await page.waitForSelector('#pilotName',{visible:true})
   await page.tap('#packs button:last-child')
   await page.tap('#grades button:last-child')
   assert.match(await page.$eval('#total',e=>e.textContent),/559/)
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await page.click('#prepare')
   await page.waitForSelector('#payBank',{visible:true})
   assert.match(await page.$eval('#payBank',e=>e.textContent),/559/)
   await page.screenshot({path:'../outputs/Nadir-Checkout-Mobile.png',fullPage:true})
   await Promise.all([page.waitForNavigation(),page.click('#payBank')])
   await page.waitForFunction(()=>document.getElementById('heading').textContent==='Скин в инвентаре')
   assert.deepEqual(errors,[])
   assert.deepEqual(await inv(),['finish-1-q0','finish-5-q4'])
   console.log('Local browser ID, payment redirect, return, automatic grant OK')
  }finally{await browser.close()}
 }
})
