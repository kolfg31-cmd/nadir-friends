'use strict'
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict')
const puppeteer=require(require.resolve('puppeteer-core',{paths:[__dirname,path.resolve(__dirname,'../../work/vr-qa')]}))
const base=path.join(__dirname,'../dist/firebase-tests-windows')
const game=fs.readFileSync(path.join(base,'game.js'),'utf8')
if(!game.includes('demo-nadir34')||game.includes('nadir-arena-36-f71a')||process.env.FIREBASE_AUTH_EMULATOR_HOST!=='127.0.0.1:19199')throw Error('Use isolated Firebase test build only')
const server=http.createServer((req,res)=>{
 const file=req.url==='/'?'index.html':req.url.slice(1)
 if(!['index.html','game.js','three.js'].includes(file)){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':file==='index.html'?'text/html; charset=utf-8':'application/javascript'})
 res.end(fs.readFileSync(path.join(base,file)))
})
let browser,page
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 browser=await puppeteer.launch({headless:true,executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--no-first-run','--disable-background-networking']})
 page=await browser.newPage()
 page.setDefaultTimeout(45000)
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.name);console.log(e.message.slice(0,125))})
 await page.setViewport({width:1100,height:670})
 await page.evaluateOnNewDocument(()=>{
  localStorage.setItem('nadir.preset','0')
  localStorage.setItem('nadir.visuals3',JSON.stringify({quality:540,renderScale:50,shaders:0,shadows:0,bloom:false,shafts:false,grade:false}))
  window.sent=[]
  const bridge=new EventTarget()
  bridge.postMessage=s=>window.sent.push(s)
  window.chrome.webview=bridge
 })
 await page.goto('http://127.0.0.1:'+server.address().port+'/',{waitUntil:'domcontentloaded'})
 await page.waitForSelector('#launchGoogle:not(:disabled)',{visible:true})
 await page.screenshot({path:path.resolve(__dirname,'../../outputs/Nadir-4.3-login.png')})
 assert.equal(await page.$eval('#launchGoogle',e=>e.innerText.trim()),'Войти через Google')
 await page.click('#launchGoogle')
 await page.waitForFunction(()=>window.sent.includes('google:begin')&&!document.querySelector('#googleWait').hidden)
 await page.click('#googleStop')
 await page.waitForFunction(()=>window.sent.includes('google:cancel')&&!document.querySelector('#google').disabled)
 await page.click('#google')
 await page.waitForFunction(()=>window.sent.filter(m=>m==='google:begin').length===2)
 console.log('Windows sign-in visible on launch and in profile. Cancel and retry passed.')
 await page.evaluate(mail=>{
  const token=JSON.stringify({sub:'local-windows-user',email:mail,email_verified:true})
  window.chrome.webview.dispatchEvent(new MessageEvent('message',{data:'google:id:'+token}))
 },require('../server/accounts.cjs').ownerMail)
 await page.waitForFunction(()=>!document.querySelector('#openStaff').hidden&&document.querySelector('#stored').textContent.includes('40')&&document.querySelector('#launchMode').hidden)
 console.log('Firebase emulator signed in via Google and displayed developer inventory')
 await page.reload({waitUntil:'domcontentloaded'})
 await page.waitForFunction(()=>document.querySelector('#launchGoogle')?.classList.contains('signed')&&!document.querySelector('#launchGoogle').disabled)
 await page.click('#launchGoogle')
 await page.waitForFunction(()=>document.querySelector('#account').open)
 await page.evaluate(()=>document.querySelector('#logout').click())
 await page.waitForFunction(()=>!document.querySelector('#loginForm').hidden&&!document.querySelector('#google').hidden)
 console.log('Restored Windows profile and signed out. Google sign-in available again.')
 assert.deepEqual(errors,[])
}
run().catch(async e=>{
 console.error(e.message.slice(0,150))
 if(page)console.log(await page.evaluate(()=>['authMsg','googleWait','launchGoogle','showQuick'].map(id=>document.getElementById(id)?.textContent?.trim().slice(0,65))))
 process.exitCode=1
}).finally(async()=>{if(browser)await browser.close();server.close()})
