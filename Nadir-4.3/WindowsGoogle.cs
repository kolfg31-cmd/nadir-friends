using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Security.Cryptography;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Web.WebView2.Core;

// One temporary loopback endpoint per sign-in. No URL contains a Google credential.
sealed class NadirBrowserLogin : IDisposable {
 readonly TcpListener listener=new TcpListener(IPAddress.Loopback,0);
 readonly string nonce,origin;
 readonly byte[] html,js;
 readonly TaskCompletionSource<string> done=new TaskCompletionSource<string>();
 int closed;
 public string LaunchUrl {get {return origin+"/#"+nonce;}}
 public NadirBrowserLogin(byte[] page,byte[] script){
  html=page;js=script;
  byte[] bytes=new byte[32];
  using(var rng=RandomNumberGenerator.Create())rng.GetBytes(bytes);
  nonce=BitConverter.ToString(bytes).Replace("-","");
  listener.ExclusiveAddressUse=true;
  listener.Start(8);
  origin="http://127.0.0.1:"+((IPEndPoint)listener.LocalEndpoint).Port;
  Task.Run((Action)Serve);
 }
 public async Task<string> Result(){
  if(await Task.WhenAny(done.Task,Task.Delay(180000))!=done.Task)done.TrySetResult("expired");
  return await done.Task;
 }
 public void Dispose(){
  if(Interlocked.Exchange(ref closed,1)==0){
   listener.Stop();done.TrySetResult("cancel");
  }
 }
 void Serve(){
  using(var slots=new Semaphore(6,6)){
   try{
    while(closed==0&&!done.Task.IsCompleted){
     TcpClient conn=listener.AcceptTcpClient();
     if(!slots.WaitOne(0)){conn.Close();continue;}
     ThreadPool.QueueUserWorkItem(o=>{
      try{using(conn){Handle(conn);}}catch(Exception){}
      finally{try{slots.Release();}catch(ObjectDisposedException){}}
     });
    }
   }catch(Exception){done.TrySetResult("cancel");}
  }
 }
 static void Respond(Stream stream,string status,string mime,byte[] data){
  byte[] headers=Encoding.ASCII.GetBytes("HTTP/1.1 "+status+"\r\nContent-Type: "+mime+"; charset=utf-8\r\nContent-Length: "+data.Length+
   "\r\nReferrer-Policy: no-referrer\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\nContent-Security-Policy: frame-ancestors 'none'; base-uri 'none'; object-src 'none'; form-action 'none'\r\nConnection: close\r\n\r\n");
  stream.Write(headers,0,headers.Length);stream.Write(data,0,data.Length);
 }
 void Handle(TcpClient conn){
  conn.ReceiveTimeout=4500;conn.SendTimeout=4500;
  var stream=conn.GetStream();
  byte[] b=new byte[24576];
  int offset=0,end=-1;
  while(offset<8192){
   int n=stream.Read(b,offset,8192-offset);if(n==0)return;
   int start=Math.Max(0,offset-3);offset+=n;
   for(int i=start;i+3<offset;i++){
    if(b[i]==13&&b[i+1]==10&&b[i+2]==13&&b[i+3]==10){end=i;break;}
   }
   if(end!=-1)break;
  }
  if(end<0)return;
  string[] lines=Encoding.ASCII.GetString(b,0,end).Split(new[]{"\r\n"},StringSplitOptions.None);
  var headers=new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
  for(int i=1;i<lines.Length;i++){
   int c=lines[i].IndexOf(':');if(c<1)return;
   string key=lines[i].Substring(0,c);
   if(headers.ContainsKey(key))return;
   headers.Add(key,lines[i].Substring(c+1).Trim());
  }
  string host;
  if(!headers.TryGetValue("Host",out host)||"http://"+host!=origin||headers.ContainsKey("Transfer-Encoding"))return;
  if(lines[0]=="GET / HTTP/1.1"){Respond(stream,"200 OK","text/html",html);return;}
  if(lines[0]=="GET /signin.js HTTP/1.1"){Respond(stream,"200 OK","text/javascript",js);return;}
  byte[] empty=new byte[0];
  string source,proof,length;
  if(lines[0]!="POST /session HTTP/1.1"||!headers.TryGetValue("Origin",out source)||source!=origin||
    !headers.TryGetValue("X-Nadir-Session",out proof)||proof!=nonce||done.Task.IsCompleted||
    !headers.TryGetValue("Content-Length",out length)){
   Respond(stream,"403 Forbidden","text/plain",empty);return;
  }
  int size;
  if(!Int32.TryParse(length,out size)||size<1||size>16000)return;
  int body=end+4;
  while(offset<body+size){
   int n=stream.Read(b,offset,body+size-offset);if(n==0)return;
   offset+=n;
  }
  string value=Encoding.ASCII.GetString(b,body,size);
  if(value!="ready"&&value!="cancel"&&!value.StartsWith("id:",StringComparison.Ordinal)&&!value.StartsWith("access:",StringComparison.Ordinal)){
   Respond(stream,"400 Bad Request","text/plain",empty);return;
  }
  Respond(stream,"204 No Content","text/plain",empty);
  if(value!="ready")done.TrySetResult(value);
 }
}

partial class Game {
 NadirBrowserLogin googleSession;
 const string gameUri="https://game.nadir.invalid/index.html";
 void BindGoogle(CoreWebView2 w){
  FormClosed+=(s,e)=>{if(googleSession!=null)googleSession.Dispose();};
  w.NavigationStarting+=(s,e)=>{
   if(googleSession!=null){googleSession.Dispose();googleSession=null;}
  };
  w.WebMessageReceived+=(s,e)=>{
   if(e.Source!=gameUri||w.Source!=gameUri)return;
   if(e.WebMessageAsJson=="\"google:begin\"")OpenGoogle(w);
   if(e.WebMessageAsJson=="\"google:cancel\""&&googleSession!=null)googleSession.Dispose();
  };
 }
 async void OpenGoogle(CoreWebView2 w){
  if(googleSession!=null)return;
  NadirBrowserLogin request=null;
  try{
   request=new NadirBrowserLogin(EmbeddedAsset("signin.html"),EmbeddedAsset("signin.js"));
   googleSession=request;
   Process.Start(new ProcessStartInfo(request.LaunchUrl){UseShellExecute=true});
   string value=await request.Result();
   if(IsDisposed||request!=googleSession||w.Source!=gameUri)return;
   w.PostWebMessageAsString("google:"+value);
   if(value!="cancel"&&value!="expired"){if(WindowState==System.Windows.Forms.FormWindowState.Minimized)WindowState=System.Windows.Forms.FormWindowState.Normal;Activate();}
  }catch(Exception){
   if(!IsDisposed&&w.Source==gameUri)w.PostWebMessageAsString("google:failed");
  }finally{
   if(request!=null)request.Dispose();
   if(googleSession==request)googleSession=null;
  }
 }
}
