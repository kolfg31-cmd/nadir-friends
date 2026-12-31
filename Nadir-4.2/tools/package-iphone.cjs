'use strict'
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const esbuild=require('../server/node_modules/esbuild')
const base=path.resolve(__dirname,'..')
const pkg=path.resolve(base,'../work/iphone-firebase-42')
const app=path.join(pkg,'Payload/Nadir.app')
const previous=path.resolve(base,'ios/template')
fs.mkdirSync(app,{recursive:true})
const source=path.join(base,'dist/firebase-iphone')
const html=fs.readFileSync(path.join(source,'index.html'),'utf8')
const script=esbuild.buildSync({entryPoints:[path.join(source,'game.js')],target:'safari16',bundle:true,format:'esm',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const bundled=html.replace('<script type="module" src="./game.js"></script>',()=>'<script type="module">'+script.replace(/<\/script/gi,'<\\/script')+'</script>')
if(!bundled.includes('nadir-arena-36-f71a')||bundled.includes('127.0.0.1:8787')||bundled.includes('src="./game.js"')||bundled.includes('demo-nadir34')||!bundled.includes('АРЕНА 4.2'))throw Error('Incorrect iOS assets')
fs.writeFileSync(path.join(pkg,'compiled.mjs'),script)
cp.execFileSync(process.execPath,['--check',path.join(pkg,'compiled.mjs')])
fs.writeFileSync(path.join(app,'index.html'),bundled)
// Same standalone UIKit + WKWebView wrapper. No Apple signing credentials on this host.
for(const f of ['Nadir','AppIcon60x60@2x.png','AppIcon60x60@3x.png'])fs.copyFileSync(path.join(previous,f),path.join(app,f))
const bin=fs.readFileSync(path.join(app,'Nadir'))
if(bin.readUInt32LE(0)!==0xfeedfacf||bin.readUInt32LE(4)!==0x0100000c)throw Error('Missing ARM64 executable')
const plist=fs.readFileSync(path.join(previous,'Info.plist'),'utf8').replace('<string>3.6</string>','<string>4.2</string>').replace('<string>13</string>','<string>19</string>')
if(!plist.includes('<string>4.2</string>')||!plist.includes('<string>19</string>'))throw Error('Incorrect version')
fs.writeFileSync(path.join(app,'Info.plist'),plist)
cp.execFileSync('tar.exe',['-a','-cf','nadir42.zip','Payload'],{cwd:pkg})
const buffer=fs.readFileSync(path.join(pkg,'nadir42.zip'))
const end=buffer.lastIndexOf(Buffer.from([80,75,5,6]))
let offset=buffer.readUInt32LE(end+16),found=false
while(offset<end){
 const n=buffer.readUInt16LE(offset+28)
 const name=buffer.toString('utf8',offset+46,offset+46+n)
 if(name==='Payload/Nadir.app/Nadir'){
  buffer[offset+5]=3
  buffer.writeUInt32LE(0o100755*65536,offset+38)
  found=true
 }
 offset+=46+n+buffer.readUInt16LE(offset+30)+buffer.readUInt16LE(offset+32)
}
if(!found)throw Error('Missing IPA executable')
const destination=path.resolve(base,'../outputs/Nadir-4.2-unsigned.ipa')
fs.mkdirSync(path.dirname(destination),{recursive:true})
fs.writeFileSync(destination,buffer)
const files=cp.execFileSync('tar.exe',['-tf',destination]).toString().trim().split(/\r?\n/).filter(f=>!f.endsWith('/'))
if(files.length!==5||!files.every(f=>/^Payload\/Nadir\.app\/(Nadir|Info\.plist|index\.html|AppIcon60x60@[23]x\.png)$/.test(f)))throw Error('Unexpected packaged files')
console.log('IPA 4.2 arm64 unsigned',files)
