import {initializeApp} from 'firebase/app'
import {initializeAuth,inMemoryPersistence,browserPopupRedirectResolver,signInWithPopup,GoogleAuthProvider,signOut} from 'firebase/auth'
import config from '../web/firebase-public.json'
const byId=id=>document.getElementById(id)
const go=byId('go'),cancel=byId('cancel'),status=byId('status')
const session=location.hash.slice(1)
history.replaceState(null,'','/')
let auth,finished=false
const provider=new GoogleAuthProvider()
provider.setCustomParameters({prompt:'select_account'})
async function send(value){
 const res=await fetch('/session',{method:'POST',mode:'same-origin',credentials:'omit',cache:'no-store',redirect:'error',
   headers:{'X-Nadir-Session':session},body:value,signal:AbortSignal.timeout(6000)})
 if(res.status!==204)throw Error('closed')
}
function stop(title,text){
 finished=true;go.hidden=true;cancel.hidden=true
 byId('title').textContent=title;status.textContent=text
}
function expired(){stop('Запрос больше не активен','Вернись в игру и нажми «Войти через Google» ещё раз.')}
async function init(){
 if(!/^[A-F0-9]{64}$/.test(session))return expired()
 try{
  await send('ready')
  auth=initializeAuth(initializeApp(config),{persistence:inMemoryPersistence,popupRedirectResolver:browserPopupRedirectResolver})
  await auth.authStateReady()
  if(finished)return
  status.textContent='Выбери аккаунт Google. Игра на этом компьютере откроет твой профиль.'
  go.disabled=false
 }catch{expired()}
}
cancel.onclick=async()=>{
 if(finished)return
 stop('Вход отменён','Можно закрыть эту вкладку.')
 try{await send('cancel')}catch{}
}
go.onclick=async()=>{
 if(go.disabled||finished)return
 go.disabled=true
 status.textContent='Выбери аккаунт в окне Google.'
 try{
  const result=await signInWithPopup(auth,provider)
  const credential=GoogleAuthProvider.credentialFromResult(result)
  if(finished)return
  if(!credential?.idToken&&!credential?.accessToken)throw Error('no credential')
  cancel.disabled=true
  await send('ready')
  await send(credential.idToken?'id:'+credential.idToken:'access:'+credential.accessToken)
  stop('Вернись в «Надир»','Аккаунт выбран. Игра завершит вход. Теперь эту вкладку можно закрыть.')
 }catch(e){
  if(finished)return
  if(!e.code&&e.message!=='no credential')return expired()
  status.textContent=({'auth/popup-blocked':'Разреши всплывающие окна для этой страницы и повтори вход.',
   'auth/popup-closed-by-user':'Окно Google закрыто. Попробуй ещё раз.',
   'auth/unauthorized-domain':'Адрес входа не разрешён в Firebase. Открой игру на сайте.'})[e.code]||'Google не ответил. Проверь интернет и повтори вход.'
  go.disabled=false;cancel.disabled=false
 }finally{if(auth?.currentUser)await signOut(auth).catch(()=>{})}
}
init()
