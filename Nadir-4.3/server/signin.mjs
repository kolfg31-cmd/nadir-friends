import {initializeApp} from 'firebase/app'
import {getAuth,setPersistence,inMemoryPersistence,GoogleAuthProvider,signInWithPopup,signOut} from 'firebase/auth'
const el=id=>document.getElementById(id)
const challenge=location.hash.slice(1)
history.replaceState(null,'',location.pathname)
async function init(){
 if(!/^[\w-]{43}$/.test(challenge))throw Error()
 const {firebase}=await (await fetch('/config')).json()
 const auth=getAuth(initializeApp(firebase))
 await setPersistence(auth,inMemoryPersistence)
 auth.languageCode='ru'
 const provider=new GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 el('go').disabled=false
 el('go').onclick=async()=>{
  el('go').disabled=true
  el('message').textContent='Заверши вход в окне Google.'
  try{
   const {user}=await signInWithPopup(auth,provider)
   const result=await fetch('/google',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({challenge,token:await user.getIdToken()})})
   if(!result.ok)throw Error()
   el('code').value=await result.text()
   el('go').hidden=true
   el('ready').hidden=false
   el('message').textContent='Скопируй код в игру. Он действует две минуты. Никому его не сообщай.'
  }catch(e){
   el('message').textContent='Вход не завершён. Разреши всплывающие окна и проверь домен Firebase. '+(e.code||'')
   el('go').disabled=false
  }finally{await signOut(auth)}
 }
 el('copy').onclick=async()=>{el('code').select();try{await navigator.clipboard.writeText(el('code').value);el('copy').textContent='Скопировано'}catch{}}
}
init().catch(()=>{el('message').textContent='Начни вход из профиля в игре и открой всю ссылку.'})
