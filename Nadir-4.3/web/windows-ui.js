{
 const bridge=window.chrome?.webview
 const launch=$('launchGoogle'),notice=$('googleWait'),stop=$('googleStop')
 const status=notice.querySelector('span')
 const form=$('account')
 // Show the sign-in choices before guest statistics on small desktop windows.
 form.querySelector('.bar').after($('loginForm'))
 $('loginForm').after($('authMsg'))
 windowsProfile=()=>{
  launch.disabled=$('showQuick').disabled
  launch.classList.toggle('signed',!!session)
  launch.querySelector('span').textContent=session?'Профиль · '+nick:'Войти через Google'
  if(session){
   notice.hidden=true
   $('identity').textContent=(pilot?.google?'Google · ':'Firebase · ')+session.email
  }
 }
 launch.onclick=()=>{
  if(session){$('profile').click();return}
  $('google').click()
 }
 windowsLogin=async()=>{
  if(!bridge)throw Error('Для входа открой приложение «Надир» или сайт игры.')
  if(!form.open)$('profile').click()
  form.scrollTop=0;notice.hidden=false;stop.disabled=false
  status.textContent='Подтверди вход в браузере. После выбора аккаунта вернись в игру.'
  const result=await new Promise((resolve,reject)=>{
   function settle(value){
    clearTimeout(timer)
    bridge.removeEventListener('message',onMessage)
    form.removeEventListener('close',abort)
    stop.onclick=null;notice.hidden=true
    if(value==='cancel'){resolve(null);return}
    if(value.startsWith('id:')||value.startsWith('access:')){resolve(value);return}
    reject(Error(value==='expired'?'Время входа истекло. Попробуй ещё раз.':'Не удалось открыть вход Google. Проверь браузер по умолчанию.'))
   }
   function onMessage(event){
    if(typeof event.data==='string'&&event.data.startsWith('google:'))settle(event.data.slice(7))
   }
   function abort(){bridge.postMessage('google:cancel');settle('cancel')}
   const timer=setTimeout(()=>{bridge.postMessage('google:cancel');settle('expired')},188000)
   bridge.addEventListener('message',onMessage)
   form.addEventListener('close',abort)
   stop.onclick=abort
   bridge.postMessage('google:begin')
  })
  if(!result)return null
  status.textContent='Загружаем профиль…';stop.disabled=true;notice.hidden=false
  try{
   const credential=result.startsWith('id:')?F.GoogleAuthProvider.credential(result.slice(3)):
    F.GoogleAuthProvider.credential(null,result.slice(7))
   const signed=await F.signInWithCredential(firebaseAuth,credential)
   if($('menu').classList.contains('choosing'))$('flatStart').click()
   return signed
  }finally{notice.hidden=true}
 }
}
