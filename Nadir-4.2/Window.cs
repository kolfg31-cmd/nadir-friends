using System;
using System.IO;
using System.Reflection;
using System.Diagnostics;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;
class Launch {
 public static string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NadirDrop",false?"check":"v5");
 public static bool test=false;
 public static void Copy(string name){
 string path=Path.Combine(dir,name);
 Directory.CreateDirectory(Path.GetDirectoryName(path));
 using(var src=Assembly.GetExecutingAssembly().GetManifestResourceStream(Path.GetFileName(name)))
 using(var dst=File.Create(path))src.CopyTo(dst);
 }
 public static void Report(string s){if(test)File.AppendAllText("trial.txt",s+"\n");else MessageBox.Show(s,"Надир");}
 [STAThread] static void Main(){
 try{
 foreach(string n in new[]{"Microsoft.Web.WebView2.Core.dll","Microsoft.Web.WebView2.WinForms.dll","WebView2Loader.dll","web/index.html","web/game.js","web/three.js"})Copy(n);
 AppDomain.CurrentDomain.AssemblyResolve+=(s,e)=>{string n=new AssemblyName(e.Name).Name;return n.StartsWith("Microsoft.Web.WebView2.")&&File.Exists(Path.Combine(dir,n+".dll"))?Assembly.LoadFrom(Path.Combine(dir,n+".dll")):null;};
 Application.EnableVisualStyles();Application.Run(new Game());
 }catch(Exception e){Report(e.ToString());}
 }
}
partial class Game:Form{

 public Game(){
 Icon=Icon.ExtractAssociatedIcon(Application.ExecutablePath);Text="Надир";BackColor=Color.FromArgb(8,19,36);ClientSize=new Size(1160,720);MinimumSize=new Size(820,520);StartPosition=FormStartPosition.CenterScreen;
 if(Launch.test){Opacity=0;ShowInTaskbar=false;}
 Shown+=Open;
 }
 async void Open(object sender,EventArgs args){
 try{
 CoreWebView2Environment.SetLoaderDllFolderPath(Launch.dir);
 var view=new WebView2{Dock=DockStyle.Fill};Controls.Add(view);
 var env=await CoreWebView2Environment.CreateAsync(null,Path.Combine(Launch.dir,"Profile"));
 await view.EnsureCoreWebView2Async(env);
 var w=view.CoreWebView2;if(Launch.test){await w.CallDevToolsProtocolMethodAsync("Emulation.setTouchEmulationEnabled","{\"enabled\":true,\"maxTouchPoints\":5}");}
 w.Settings.AreDefaultContextMenusEnabled=false;w.Settings.IsStatusBarEnabled=false;
 w.SetVirtualHostNameToFolderMapping("game.nadir.invalid",Path.Combine(Launch.dir,"web"),CoreWebView2HostResourceAccessKind.DenyCors);
 w.NewWindowRequested+=(s,e)=>e.Handled=true;
 BindScreenMode(view);
 w.Navigate("https://game.nadir.invalid/index.html");
 }catch(Exception ex){Launch.Report(ex.ToString());Close();}
 }
}





