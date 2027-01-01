'use strict'
const fs=require('node:fs'),path=require('node:path')
const root=path.join(__dirname,'..')
process.chdir(root)
const esbuild=require(require.resolve('esbuild',{paths:[path.join(root,'server')]}))
const demo=process.argv.includes('--emulators')
const target=process.argv.includes('--windows')?'windows':process.argv.includes('--iphone')?'iphone':'web'
if(demo&&target==='iphone')throw Error('Use production settings for packaged builds')
const cfg=demo?{apiKey:'testing-do-not-use',appId:'1:123:web:testing',projectId:'demo-nadir34',authDomain:'demo-nadir34.firebaseapp.com',databaseURL:'https://demo-nadir34-default-rtdb.firebaseio.com'}:require('../web/firebase-public.json')
const id='nadir-arena-36-f71a'
if(!demo&&(cfg.projectId!==id||cfg.authDomain!==id+'.firebaseapp.com'||cfg.databaseURL!=='https://'+id+'-default-rtdb.europe-west1.firebasedatabase.app'||!cfg.apiKey||!cfg.appId))throw Error('Incorrect Firebase site')
if(Object.keys(cfg).some(k=>!['apiKey','appId','projectId','authDomain','databaseURL'].includes(k)))throw Error('Only public settings allowed')
const out=demo?(target==='windows'?'dist/firebase-tests-windows':'dist/firebase-tests'):'dist/firebase-'+target
fs.mkdirSync(out,{recursive:true})
const read=file=>fs.readFileSync(file,'utf8')
const write=(name,body)=>fs.writeFileSync(path.join(out,name),body)
const sdk=esbuild.buildSync({entryPoints:['server/web-client.mjs'],bundle:true,format:'iife',globalName:'NadirFirebase',target:'es2020',minify:true,write:false,legalComments:'inline'}).outputFiles[0].text
const init=read('web/arena.js').replace('/* PROFILE_ADAPTER */',()=>read('web/profiles.js')).replace('__NADIR_PUBLIC_SETTINGS__',()=>JSON.stringify(cfg)).replace('/* PACKAGED_AUTH */',()=>target==='web'?'':target==='windows'?read('web/windows-ui.js'):read('web/packaged-auth.js')).replace('__NADIR_LOCAL_TEST__',demo?
 "F.connectAuthEmulator(firebaseAuth,'http://127.0.0.1:19199',{disableWarnings:true});F.connectFirestoreEmulator(store,'127.0.0.1',18180);F.connectDatabaseEmulator(db,'127.0.0.1',19000)":'')
const modules=['engine','traversal','loot','missions','net','main','optics','materials','surfaces','operators','kinematics','art','effects','cinema','graphics','battlefx','impacts','spatial','landing','social','inventory','layout','cloud','profile','staff','finder','wardrobe','vr-menu','vr','input']
const body=modules.map(m=>read(m+'.js')).join('\n\n').replace("'NADIR_DEFAULT_ORIGIN'",'location.origin')
const game=sdk+'\n'+"import * as T from './"+(target==='windows'?'three.js':'three.mjs')+"'\n"+init+'\n'+body+(target==='windows'?'\n'+read('desktop.js'):'')
let html=read('index.html').replace('MQTT_LIB',()=>read('mqtt.min.js')).replace('ICON_DATA','data:image/png;base64,'+fs.readFileSync('res/drawable/nadir.png').toString('base64'))
 .replace('Поиск матча</button><button id="showRooms">Серверы','Войти через Google</button><button id="showRooms">Вход по почте')
 .replace('id="config"','id="config" hidden')
if(target==='windows'){
 const icon=read('web/google-icon.svg')
 html=html
  .replace('</head>',()=>'<style>'+read('web/windows-login.css')+'</style></head>')
  .replace('<button id="flatStart"',()=>'<button id="launchGoogle" disabled>'+icon+'<span>Войти через Google</span></button><button id="flatStart"')
  .replace('<button id="google">Вход через Google</button>','')
  .replace('<small>Вход в аккаунт</small>',()=>'<button id="google">'+icon+'Войти через Google</button><div id="googleWait" hidden><span role="status"></span><button id="googleStop">Отмена</button></div><small>Или войди по почте</small>')
 const shell=path.resolve(demo?'dist/firebase-tests-shell':'dist/firebase-shell')
 fs.mkdirSync(shell,{recursive:true})
 fs.writeFileSync(path.join(shell,'signin.html'),read('web/windows-signin.html').replace('__GOOGLE_ICON__',()=>icon))
 if(!demo)esbuild.buildSync({entryPoints:['server/windows-signin.mjs'],bundle:true,format:'iife',target:'es2020',minify:true,legalComments:'inline',outfile:path.join(shell,'signin.js')})
}
if(!demo&&/BEGIN (?:RSA )?PRIVATE KEY|keeper@|github_pat_|T[Bb]ankPassword|testing-do-not-use|\.private\/|C:\\Users\\User/.test(game+html))throw Error('Unexpected non-public data')
const compiled=esbuild.transformSync(game,{format:'esm',target:'es2020',minify:true,legalComments:'inline'}).code
if(process.argv.includes('--hosting')){
 if(demo||target!=='web')throw Error('Use --hosting only for the public web build')
 // Each changed web bundle gets a different URL. Packaged apps use their local assets.
 const revision=require('node:crypto').createHash('sha256').update(compiled).digest('hex').slice(0,16)
 const script='src="./game.js"'
 if(!html.includes(script))throw Error('Missing game module')
 html=html.replace(script,'src="./game.js?v=4.3-'+revision+'"')
}
write('index.html',html)
write('game.js',compiled)
const three=target==='windows'?'three.js':'three.mjs'
fs.copyFileSync('assets/three.mjs',path.join(out,three))
const files=fs.readdirSync(out).sort()
if(files.join(',')!=='game.js,index.html,'+three||files.some(f=>!fs.lstatSync(path.join(out,f)).isFile()))throw Error('Unexpected public files')
console.log('Verified',out,files.join(' · '))
