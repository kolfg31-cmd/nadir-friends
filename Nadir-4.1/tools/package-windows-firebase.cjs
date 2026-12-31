'use strict'
// Use Node directly so the Windows build works with the default PowerShell policy.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
process.chdir(path.resolve(__dirname,'..'))
const dir='dist/firebase-shell',dest='../outputs/Nadir-4.1.exe'
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'')
const save=(name,body)=>fs.writeFileSync(dir+'/'+name,'\uFEFF'+body)
const replace=(s,a,b)=>{
 if(!s.includes(a))throw Error('Missing Windows template anchor '+a)
 return s.replaceAll(a,()=>b)
}
for(const flags of [['--windows'],[]])cp.execFileSync(process.execPath,['tools/build-firebase.cjs',...flags],{stdio:'inherit'})
const nav='w.Navigate("https://game.nadir.invalid/index.html");'
let src=read('Window.cs')
for(const [a,b] of [
 ['false?"check":"v5"','test?"check-fb41":"firebase37"'],
 ['public static bool test=false;',''],
 ['public static string dir=','public static bool test=Array.IndexOf(Environment.GetCommandLineArgs(),"--self-test")>=0; public static string dir='],
 ['BindScreenMode(view);','BindScreenMode(view);BindGoogle(w);'],
 [nav,nav+read('tools/windows-check.inc').trimEnd()],
 ['File.AppendAllText("trial.txt",','File.AppendAllText("nadir41-selftest.txt",']
])src=replace(src,a,b)
save('Launch41.cs',src)
save('Screen41.cs',replace(read('Desktop.cs'),'"3.6.0.0"','"4.1.0.0"'))
fs.writeFileSync(dir+'/nadir.manifest',replace(read('nadir.manifest'),'3.5.0.0','4.1.0.0'))
fs.mkdirSync('../outputs',{recursive:true})
const refs=['Core','WinForms'].map(n=>'lib/net462/Microsoft.Web.WebView2.'+n+'.dll')
const assets=[...refs,'runtimes/win-x64/native/WebView2Loader.dll','dist/firebase-windows/index.html','dist/firebase-windows/three.js','dist/firebase-windows/game.js','dist/firebase-web/game.js',dir+'/signin.js',dir+'/signin.html']
const args=['/nologo','/win32icon:nadir.ico','/win32manifest:'+dir+'/nadir.manifest','/target:winexe','/platform:x64','/out:'+dest,
 ...refs.map(n=>'/r:'+n),...assets.map(f=>'/resource:'+f+','+(f==='dist/firebase-web/game.js'?'vr-game.js':path.basename(f))),
 ...['WindowsGoogle.cs',dir+'/Launch41.cs',dir+'/Screen41.cs','VRHost.cs'].map(f=>path.resolve(f))]
cp.execFileSync(path.join(process.env.SystemRoot,'Microsoft.NET/Framework64/v4.0.30319/csc.exe'),args,{stdio:'inherit'})
console.log('Nadir 4.1 x64',path.resolve(dest))
