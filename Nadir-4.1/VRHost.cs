using System;
using System.IO;
using System.Reflection;
using System.Net;
using System.Net.Sockets;
using System.Diagnostics;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;

// WebView2 may omit immersive-vr. Serve only four embedded files to a local XR browser.
partial class Game {
 TcpListener vrHttp;
 int vrPort;
 static byte[] EmbeddedAsset(string resource){
  using(var src=Assembly.GetExecutingAssembly().GetManifestResourceStream(resource))
  using(var output=new MemoryStream()){src.CopyTo(output);return output.ToArray();}
 }
 void HandleVR(TcpClient socket){
  using(socket){
   socket.ReceiveTimeout=3000;socket.SendTimeout=5000;
   try{
    using(var io=socket.GetStream()){
     var request=new byte[8192];int length=0;
     string raw="";
     while(length<request.Length){
      int n=io.Read(request,length,request.Length-length);
      if(n==0)return;
      length+=n;raw=Encoding.ASCII.GetString(request,0,length);
      if(raw.Contains("\r\n\r\n"))break;
     }
     if(!raw.Contains("\r\n\r\n")||raw.IndexOf("\r\nHost: 127.0.0.1:"+vrPort+"\r\n",StringComparison.OrdinalIgnoreCase)<0)return;
     var line=raw.Split('\r')[0].Split(' ');
     if(line.Length!=3||line[0]!="GET")return;
     string file=null;
     switch(line[1].Split('?')[0]){
      case "/":case "/index.html":file="index.html";break;
      case "/three.mjs":file="three.js";break;
      case "/game.js":file="vr-game.js";break;
     }
     var data=file==null?new byte[0]:EmbeddedAsset(file);
     var headers=Encoding.ASCII.GetBytes("HTTP/1.1 "+(file==null?"404 Not Found":"200 OK")+
      "\r\nContent-Type: "+(file=="index.html"?"text/html":"text/javascript")+"; charset=utf-8\r\nContent-Length: "+data.Length+
      "\r\nCache-Control: no-store\r\nX-Frame-Options: DENY\r\nX-Content-Type-Options: nosniff\r\nConnection: close\r\n\r\n");
     io.Write(headers,0,headers.Length);io.Write(data,0,data.Length);
    }
   }catch(IOException){}catch(SocketException){}
  }
 }
 void ListenVR(){
  if(vrHttp!=null)return;
  var http=new TcpListener(IPAddress.Loopback,37935);
  http.ExclusiveAddressUse=true;
  try{http.Start(12);}catch(SocketException){http=new TcpListener(IPAddress.Loopback,0);http.Start(12);}
  vrHttp=http;vrPort=((IPEndPoint)http.LocalEndpoint).Port;
  FormClosed+=(s,e)=>http.Stop();
  Task.Run(()=>{
   try{while(true){
    var socket=http.AcceptTcpClient();
    ThreadPool.QueueUserWorkItem(o=>HandleVR((TcpClient)o),socket);
   }}catch(SocketException){}catch(ObjectDisposedException){}catch(InvalidOperationException){}
  });
 }
 void OpenVR(){
  try{
   ListenVR();
   string url="http://127.0.0.1:"+vrPort+"/";
   foreach(var relative in new[]{@"Google\Chrome\Application\chrome.exe",@"Microsoft\Edge\Application\msedge.exe"}){
    foreach(var folder in new[]{Environment.SpecialFolder.ProgramFiles,Environment.SpecialFolder.ProgramFilesX86,Environment.SpecialFolder.LocalApplicationData}){
     string path=Path.Combine(Environment.GetFolderPath(folder),relative);
     if(!File.Exists(path))continue;
     Process.Start(new ProcessStartInfo(path,"--app="+url){UseShellExecute=false});
     WindowState=FormWindowState.Minimized;
     return;
    }
   }
   Process.Start(new ProcessStartInfo(url){UseShellExecute=true});
  }catch(Exception){MessageBox.Show("Не удалось открыть VR. Открой /play/ на своём сервере в браузере с WebXR.","Надир");}
 }
}
