// Google login runs on the hosted game in the system browser.
// Email and password stay in the app. No token is copied between them.
{
 const windows=location.hostname==='game.nadir.invalid'&&window.chrome?.webview
 const siteUrl='https://nadir-arena-36-f71a.web.app/'
 googleLabel=windows?'Google в браузере ↗':'Google через Safari'
 $('google').textContent=googleLabel
 $('google').onclick=()=>{
  if(windows){windows.postMessage('nadir:google-web');return}
  if(!$('account').open)$('profile').click()
  const copyLink=document.createElement('button')
  copyLink.textContent='Скопировать адрес игры'
  copyLink.onclick=()=>copy(siteUrl)
  $('authMsg').replaceChildren('Для входа через Google открой в Safari '+siteUrl+' и выбери «Войти через Google». Для игры внутри приложения войди по почте. ',copyLink)
 }
}
