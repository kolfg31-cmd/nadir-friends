package game.nadir.drop;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.os.CancellationSignal;
import android.net.Uri;
import androidx.credentials.*;
import androidx.credentials.exceptions.*;
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential;
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption;
import org.json.JSONObject;
public class Main extends Activity {
 private static final String APP="https://nadir.invalid/";
 private static final String GOOGLE_CLIENT="818802314033-gco072b6uvqhgp5111eekhmdofcm91mh.apps.googleusercontent.com";
 private CancellationSignal login;
 private void finishLogin(String token, String error) {
  login=null;
  if(isFinishing()||isDestroyed()||!APP.equals(w.getUrl())) return;
  w.evaluateJavascript("window.nadirGoogleResult?.("+JSONObject.quote(token)+","+JSONObject.quote(error)+")",null);
 }
 private void google(){
  if(login!=null||!APP.equals(w.getUrl()))return;
  login=new CancellationSignal();
  try{
   GetSignInWithGoogleOption option=new GetSignInWithGoogleOption.Builder(GOOGLE_CLIENT).build();
   GetCredentialRequest req=new GetCredentialRequest.Builder().addCredentialOption(option).build();
   CredentialManager.create(this).getCredentialAsync(this,req,login,this::runOnUiThread,
    new CredentialManagerCallback<GetCredentialResponse,GetCredentialException>(){
     public void onResult(GetCredentialResponse result){
      try{
       Credential credential=result.getCredential();
       if(!GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(credential.getType()))throw new IllegalArgumentException();
       finishLogin(GoogleIdTokenCredential.createFrom(credential.getData()).getIdToken(),"");
      }catch(RuntimeException e){finishLogin("","invalid");}
     }
     public void onError(GetCredentialException e){
      finishLogin("",e instanceof GetCredentialCancellationException?"cancel":"unavailable");
     }
    });
  }catch(RuntimeException e){finishLogin("","unavailable");}
 }
 private void clearLogin(){
  CredentialManager.create(this).clearCredentialStateAsync(new ClearCredentialStateRequest(),null,this::runOnUiThread,
   new CredentialManagerCallback<Void,ClearCredentialException>(){
    public void onResult(Void v){}
    public void onError(ClearCredentialException e){}
   });
 }
 WebView w; PermissionRequest pending; public void onRequestPermissionsResult(int code,String[] names,int[] results){if(code==5&&pending!=null){if(results.length>0&&results[0]==0)pending.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else pending.deny();pending=null;}}
 public void onCreate(Bundle b){
 super.onCreate(b);
 w=new WebView(this);
 setContentView(w);
 w.getSettings().setJavaScriptEnabled(true);
 w.getSettings().setAllowFileAccess(false);
 w.getSettings().setAllowContentAccess(false);
 w.getSettings().setDomStorageEnabled(true);
 w.setWebChromeClient(new WebChromeClient(){
 public void onPermissionRequest(PermissionRequest p){
 if(!"https://nadir.invalid".equals(p.getOrigin().toString())&&!"https://nadir.invalid/".equals(p.getOrigin().toString())){p.deny();return;}
 if(!java.util.Arrays.asList(p.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)){p.deny();return;}
 if(checkSelfPermission("android.permission.RECORD_AUDIO")==0)p.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
 else {pending=p;requestPermissions(new String[]{"android.permission.RECORD_AUDIO"},5);}
 }
 public void onPermissionRequestCanceled(PermissionRequest p){if(pending==p)pending=null;}
 });

 w.setWebViewClient(new WebViewClient(){
 public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
  if(!r.isForMainFrame())return true;
  String url=r.getUrl().toString();
  if(APP.equals(v.getUrl())){
   if("nadir-auth://google".equals(url))google();
   if("nadir-auth://logout".equals(url))clearLogin();
   if(url.startsWith("https://")&&r.hasGesture()&&!APP.equals(url)){
    try {startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,Uri.parse(url)));}catch(android.content.ActivityNotFoundException ignored){}
   }
  }
  return !APP.equals(url);
 }
 public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r){
 if(r.isForMainFrame()&&!APP.equals(r.getUrl().toString()))return new WebResourceResponse("text/plain","UTF-8",null);
 if(!"nadir.invalid".equals(r.getUrl().getHost()))return null;
 String f=r.getUrl().getPath().substring(1);
 if(f.isEmpty())f="index.html";
 if(!f.equals("index.html")&&!f.equals("game.js")&&!f.equals("three.mjs"))return new WebResourceResponse("text/plain","UTF-8",null);
 try{return new WebResourceResponse(f.endsWith("html")?"text/html":"text/javascript","UTF-8",getAssets().open(f));}catch(Exception e){return new WebResourceResponse("text/plain","UTF-8",null);}
 }
 });
 w.loadUrl(APP);
 }
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)w.setSystemUiVisibility(5894);}
 protected void onPause(){super.onPause();if(login==null)w.evaluateJavascript("window.dispatchEvent(new Event('pagehide'))",null);}
 protected void onDestroy(){if(login!=null)login.cancel();w.destroy();super.onDestroy();}
 public void onBackPressed(){if(w.canGoBack())w.goBack();else finish();}
}

