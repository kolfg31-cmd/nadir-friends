'use strict'
const fs=require('node:fs')
const path=require('node:path')
const {spawnSync}=require('node:child_process')
const readline=require('node:readline/promises')
const target='nadir-arena-36-f71a'
const project='/projects/'+target
const base='https://console.firebase.google.com/project/'+target
const links={
 terms:'https://console.firebase.google.com/?forceCheckTos=true',
 providers:base+'/authentication/providers',
 admin:base+'/settings/serviceaccounts/adminsdk'
}

// Use the login from the bundled CLI. No sign-in tokens are copied to the server.
function clients(cli){
 const lib=path.resolve(path.dirname(cli),'..')
 const auth=require(path.join(lib,'auth.js'))
 const {Client}=require(path.join(lib,'apiv2.js'))
 const account=auth.getGlobalDefaultAccount()
 if(!account)throw Error('Для настройки нужен вход через Google. Открой 4_CONNECT_FIREBASE.bat.')
 auth.setActiveAccount({},account)
 const firebase=new Client({urlPrefix:'https://firebase.googleapis.com',apiVersion:'v1beta1'})
 const identity=new Client({urlPrefix:'https://identitytoolkit.googleapis.com',apiVersion:'admin/v2'})
 const {addFirebaseToCloudProject}=require(path.join(lib,'management','projects.js'))
 return {firebase,identity,add:()=>addFirebaseToCloudProject(target)}
}
const quiet=()=>({skipLog:{body:true,resBody:true}})
const status=e=>e?.original?.status||e?.status
async function linked(api){
 try{
  const {body}=await api.firebase.get(project,quiet())
  if(body.projectId!==target)throw Error('Неожиданный проект Firebase.')
  return true
 }catch(e){if(status(e)===404)return false;throw e}
}
async function ensureProject(api,ask){
 for(let attempt=0;attempt<2;attempt++){
  try{
   if(await linked(api))return
   const result=await api.add()
   if(result?.projectId!==target&&!(await linked(api)))throw Error('Связь с Firebase не подтверждена.')
   return
  }catch(e){
   if(status(e)!==403)throw Error('Не удалось подключить Firebase. Проверь доступ к проекту '+target+' и соединение. '+base)
   const tip='Google вернул 403. Проверь условия Firebase в аккаунте владельца и права доступа к проекту.'
   if(attempt||!await ask('terms',tip))throw Error(tip+' '+links.terms)
  }
 }
}
async function providers(api,hostname,configure=false){
 const url=project+'/config'
 const options=()=>({...quiet(),queryParams:{fields:'signIn(email(enabled,passwordRequired)),authorizedDomains'}})
 let config
 try{config=(await api.identity.get(url,options())).body}
 catch(e){
  if([400,403,404].includes(status(e)))return {available:false,code:status(e)}
  throw Error('Нет ответа Firebase Authentication. '+links.providers)
 }
 if(!config||typeof config!=='object')throw Error('Проверь Authentication в консоли Firebase.')
 // Only add the local game and its configured HTTPS host. Keep all existing domains.
 const domains=['127.0.0.1','localhost']
 if(hostname&&!domains.includes(hostname))domains.push(hostname)
 const allowed=config.authorizedDomains||[]
 const absent=domains.filter(name=>!allowed.includes(name))
 const patch={},fields=[]
 if(config.signIn?.email?.enabled!==true){
  patch.signIn={email:{enabled:true,passwordRequired:true}}
  fields.push('signIn.email.enabled','signIn.email.passwordRequired')
 }
 if(absent.length){
  patch.authorizedDomains=[...allowed,...absent]
  fields.push('authorizedDomains')
 }
 if(configure&&fields.length){
  try{
   await api.identity.patch(url,patch,{...quiet(),queryParams:{updateMask:fields.join(','),fields:'name'}})
  }catch{throw Error('Не удалось включить вход по почте или добавить адрес игры. '+links.providers)}
  return providers(api,hostname,false)
 }
 let google=false
 try{
  const {body}=await api.identity.get(project+'/defaultSupportedIdpConfigs/google.com',
   {...quiet(),queryParams:{fields:'enabled'}})
  google=body.enabled===true
 }catch(e){if(status(e)!==404)throw Error('Не удалось проверить вход через Google. '+links.providers)}
 return {available:true,email:config.signIn?.email?.enabled===true,google,absent}
}
async function configureAuth(api,hostname,ask){
 for(let attempt=0;attempt<3;attempt++){
  const s=await providers(api,hostname,true)
  if(s.available&&s.email&&s.google&&!s.absent.length)return
  const text=!s.available?'Открой Authentication → Начать и включи Google. Если Google запросит контактную почту, выбери почту владельца.':
   !s.google?'Включи Google в Authentication → Sign-in method и сохрани настройки.':
   'Проверь вход по почте и разрешённые домены Firebase Authentication.'
  if(attempt===2||!await ask('providers',text))throw Error(text+' '+links.providers)
 }
}
function adminReady(){
 const f=process.env.GOOGLE_APPLICATION_CREDENTIALS
 if(f)return fs.existsSync(f)
 return [path.join(process.env.LOCALAPPDATA||require('node:os').homedir(),'Nadir','firebase-admin.json'),
  path.join(process.env.APPDATA||'','gcloud','application_default_credentials.json')].some(p=>fs.existsSync(p))
}
async function prompt(step,text){
 console.log(text+'\n'+links[step])
 if(!process.stdin.isTTY||!process.argv.includes('--guided'))return false
 if(process.platform==='win32')spawnSync('rundll32.exe',['url.dll,FileProtocolHandler',links[step]],{windowsHide:true})
 const ui=readline.createInterface({input:process.stdin,output:process.stdout})
 try{return (await ui.question('Когда закончишь, нажми Enter. Для выхода введи 0. ')).trim()===''}
 finally{ui.close()}
}
module.exports={target,links,clients,linked,ensureProject,providers,configureAuth,adminReady,prompt}
