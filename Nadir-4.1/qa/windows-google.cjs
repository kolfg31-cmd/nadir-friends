'use strict'
const {spawn}=require('node:child_process'),fs=require('node:fs'),path=require('node:path')
const readline=require('node:readline'),assert=require('node:assert/strict')
const puppeteer=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../work/vr-qa')]}))
const base=path.join(__dirname,'../dist/firebase-shell')
process.chdir(path.join(__dirname,'..'))
let browser
async function launch(){
 const child=spawn(path.join(base,'GoogleBridgeProbe.exe'),[],{windowsHide:true,stdio:['ignore','pipe','inherit']})
 const lines=readline.createInterface({input:child.stdout})[Symbol.asyncIterator]()
 const address=(await lines.next()).value
 if(!/^http:\/\/127\.0\.0\.1:\d+\/#[A-F0-9]{64}$/.test(address))throw Error('Missing local URL')
 return {child,lines,address}
}
async function run(){
 const {child,lines,address}=await launch()
 try{
  const origin=new URL(address).origin
  const post=(source,proof,body)=>fetch(origin+'/session',{method:'POST',headers:{Origin:source,'X-Nadir-Session':proof},body})
  assert.equal((await post(origin,'wrong','cancel')).status,403)
  assert.equal((await post('https://example.org',new URL(address).hash.slice(1),'cancel')).status,403)
  console.log('Invalid request and foreign origin rejected')
  browser=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--no-first-run','--disable-background-networking']})
  const p=await browser.newPage()
  await p.setViewport({width:980,height:670})
  p.on('pageerror',e=>console.log('Page error',e.name))
  await p.goto(address,{timeout:35000})
  await p.waitForFunction(()=>!document.getElementById('go').disabled)
  await p.screenshot({path:path.join(base,'browser.png')})
  assert.equal(new URL(p.url()).hash,'')
  const popup=new Promise(resolve=>p.once('popup',resolve))
  await p.click('#go')
  const w=await Promise.race([popup,new Promise(resolve=>setTimeout(resolve,20000).unref())])
  assert.ok(w,'Google window did not open')
  await w.waitForFunction(()=>location.hostname==='accounts.google.com',{timeout:45000})
  console.log('New Windows login page reached accounts.google.com in a clean browser')
  await w.close()
  await p.click('#cancel')
  assert.equal((await lines.next()).value,'cancel')
  console.log('Cancellation closed session')
 }finally{child.kill();await browser?.close()}
 const callback=await launch()
 try{
  const url=new URL(callback.address)
  const result=await fetch(url.origin+'/session',{method:'POST',headers:{Origin:url.origin,'X-Nadir-Session':url.hash.slice(1)},body:'id:demo-local-callback'})
  assert.equal(result.status,204)
  assert.equal((await callback.lines.next()).value,'demo')
  console.log('Single return path OK')
 }finally{callback.child.kill()}
}
run().catch(e=>{console.error(e.name,e.message.replace(/#[A-F0-9]{64}/g,'').slice(0,120));process.exitCode=1})
