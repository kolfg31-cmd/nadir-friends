 if(Launch.test){
  for(int i=0;i<100;i++){
   await System.Threading.Tasks.Task.Delay(350);
   string result=await w.ExecuteScriptAsync("!!(document.querySelector('#showQuick')?.onclick && !document.querySelector('#showQuick')?.disabled && document.querySelector('#config')?.hidden && document.querySelector('#screenRow')?.hidden===false && document.querySelector('#profile')?.onclick && document.body.textContent.includes('4.1') && document.querySelector('#launchGoogle').offsetWidth>0 && !document.querySelector('#launchGoogle').disabled && !!document.querySelector('#launchGoogle').onclick && document.querySelector('#launchGoogle').innerText.trim()==='Войти через Google' && document.querySelector('#google').innerText.trim()==='Войти через Google')");
   if(result=="true"){Launch.Report("OK Firebase 4.1 Windows Google buttons ready");Close();return;}
  }
  Launch.Report("FAIL opening Firebase desktop UI");Close();
 }
