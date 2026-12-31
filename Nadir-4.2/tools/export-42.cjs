'use strict'
// Explicit public source list. Never mirror the working tree or a signing directory.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto')
const base=path.resolve(__dirname,'..'),out=path.resolve(base,'../outputs')
process.chdir(base)
fs.mkdirSync(path.resolve(base,'../work'),{recursive:true})
const stage=fs.mkdtempSync(path.resolve(base,'../work/source42-'))
const root=path.join(stage,'Nadir')
const read=file=>fs.readFileSync(file,'utf8')
const modules=read('tools/build-firebase.cjs').match(/const modules=\[(.*)\]/)[1].replaceAll("'",'').split(',')
const files=[
 ...modules.map(m=>m+'.js'),'index.html','desktop.js','mqtt.min.js','assets/three.mjs','res/drawable/nadir.png',
 'nadir.ico','nadir.manifest','Window.cs','Desktop.cs','VRHost.cs','WindowsGoogle.cs',
 'lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll',
 'web/arena.js','web/profiles.js','web/windows-login.css','web/windows-signin.html','web/windows-ui.js','web/google-icon.svg',
 'web/firebase-public.json','web/packaged-auth.js','firestore.rules','database.rules.json','firebase.json','firebase-local.json',
 'tools/build-firebase.cjs','tools/package-iphone.cjs','tools/package-windows-firebase.ps1','tools/package-windows-firebase.cjs','tools/windows-check.inc','tools/verify.cjs','tools/firebase-setup.cjs',
 'tools/export-42.cjs','BUILD_4_2.bat','build.cjs','check.cjs','mission-check.cjs','GRAPHICS-4.2.md','VR.md',
 'android/build.gradle','android/settings.gradle','android/gradle.properties','android/build.ps1',
 'android/src/main/AndroidManifest.xml','android/src/main/res/drawable/nadir.png','android/src/main/java/game/nadir/drop/Main.java',
 'ios/ios.m','ios/template/Nadir','ios/template/Info.plist','ios/template/AppIcon60x60@2x.png','ios/template/AppIcon60x60@3x.png',
 'qa/moderation40.cjs','qa/firebase-web.cjs','qa/graphics42.cjs','qa/trailer40.js','qa/windows-profile.cjs','qa/windows-google.cjs','qa/GoogleBridgeProbe.cs','qa/firebase-setup.test.cjs',
 'qa/package.json','qa/package-lock.json','dist/firebase-web/game.js','dist/firebase-web/three.mjs','dist/firebase-web/index.html',
 ...('accounts.cjs arena.cjs bank.emulator.test.cjs bundle.cjs callback.html client.mjs cloud.cjs cloud.test.cjs emulator.test.cjs firebase.cjs launch.cjs monitor.html package-lock.json package.json products.cjs search.cjs server.cjs settings.cjs signin.mjs skin-orders.cjs store.cjs tbank.cjs tbank.test.cjs test.cjs topup.html web-client.mjs windows-signin.mjs windows.test.cjs').split(' ').map(m=>'server/'+m)
]
const sums=[]
function emit(file,data){
 if(/(^|\/)(?:\.private|\.firebase|\.env|node_modules|\.git|\.gradle|work)(\/|$)|\.(?:p12|pfx|pem|jks|keystore|log)$|(^|\/)signing\.txt$|service-account|google-services\.json/i.test(file))throw Error(file)
 if(!/\.(png|ico|dll)$|template\/Nadir$/.test(file)&&/(?:-----BEGIN (?:RSA )?PRIVATE KEY-----|github_pat_[a-z0-9_]{20,}|ghp_[A-Za-z0-9]{30,}|"private_key"\s*:\s*"[-\\]|"refresh_token"\s*:\s*"[^"]{15,}|AKIA[A-Z0-9]{16})/.test(data.toString()))throw Error('Check '+file)
 const to=path.join(root,file)
 fs.mkdirSync(path.dirname(to),{recursive:true})
 fs.writeFileSync(to,data)
 sums.push(crypto.createHash('sha256').update(data).digest('hex')+'  '+file)
}
for(const f of files){
 if(!fs.lstatSync(f).isFile())throw Error('Not a plain file: '+f)
 emit(f,fs.readFileSync(f))
}
const local={firebase:{},network:{listen:'127.0.0.1',master:8787,dashboard:8788,publicUrl:'',extraClients:[],firewall:false},
 servers:[
  {name:'Nadir I',port:7777,mode:'classic',map:'frontier'},
  {name:'Nadir II',port:7778,mode:'team',map:'reactor'},
  {name:'Nadir III',port:7779,mode:'race',map:'docks'}
 ],shop:{card:'',packages:[]}}
require('../server/settings.cjs').validate(local)
emit('config.json',JSON.stringify(local,null,2)+'\n')
fs.writeFileSync(path.join(root,'SHA256SUMS.txt'),sums.join('\n')+'\n')
fs.mkdirSync(out,{recursive:true})
const zip=path.join(out,'Nadir-4.2-source.zip')
cp.execFileSync('tar.exe',['-a','-cf',zip,'-C',stage,'Nadir'])
const list=cp.execFileSync('tar.exe',['-tf',zip]).toString().trim().split(/\r?\n/).filter(f=>!f.endsWith('/'))
if(list.length!==files.length+2||!list.every(f=>f.startsWith('Nadir/')&&!f.includes('..')))throw Error('Unexpected files')
console.log('Verified',list.length,'files',zip)
