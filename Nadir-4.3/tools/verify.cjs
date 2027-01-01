'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.resolve(__dirname,'..')
process.chdir(root)
const load=require('node:module').createRequire(path.join(root,'server/package.json'))
for(const name of ['firebase-admin/auth','firebase-admin/firestore','firebase/app','esbuild','ws'])load(name)
if(process.argv.includes('--imports'))process.exit(0)
for(const file of ['index.html','assets/index.html','assets/game.js','assets/three.mjs','windows.js','server/signin.js','server/topup.html','firestore.rules','server/monitor.html','lib/net462/Microsoft.Web.WebView2.Core.dll','lib/net462/Microsoft.Web.WebView2.WinForms.dll','runtimes/win-x64/native/WebView2Loader.dll','nadir.manifest','nadir.ico'])if(!fs.statSync(file).size)throw Error('Missing '+file)
const check=f=>require('node:child_process').execFileSync(process.execPath,['--check',f],{stdio:'inherit'})
for(const file of ['assets/game.js','windows.js','server/signin.js',...fs.readdirSync('server').filter(f=>f.endsWith('.cjs')).map(f=>'server/'+f)])check(file)
for(const file of ['assets/game.js','windows.js']){
 const code=fs.readFileSync(file,'utf8')
 for(const text of ['immersive-vr','vrGearSlot','sendPasswordResetEmail','setupEndpoint','quickestRoute','showRooms'])if(!code.includes(text))throw Error(file+' · '+text)
 if(/BEGIN PRIVATE KEY|NADIR_DEFAULT_ORIGIN|window\.flatTest|window\.testLogin/.test(code))throw Error('Invalid client bundle')
}
console.log('Client, VR, server, shop and imports OK')
