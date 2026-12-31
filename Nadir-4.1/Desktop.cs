using System;
using System.Drawing;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;

[assembly: System.Reflection.AssemblyFileVersion("3.6.0.0")]

partial class Game {
 bool fullScreen;
 Rectangle windowBounds;
 FormWindowState windowState;
 Size windowMinimum;
 FormBorderStyle windowBorder;

 void SetScreenMode(bool enabled) {
  if(enabled==fullScreen || WindowState==FormWindowState.Minimized)return;
  var monitor=Screen.FromControl(this);
  SuspendLayout();
  try {
   if(enabled) {
    windowState=WindowState;
    windowBounds=windowState==FormWindowState.Maximized?RestoreBounds:Bounds;
    windowBorder=FormBorderStyle;
    windowMinimum=MinimumSize;
    WindowState=FormWindowState.Normal;
    MinimumSize=Size.Empty;
    FormBorderStyle=FormBorderStyle.None;
    Bounds=monitor.Bounds;
   } else {
    WindowState=FormWindowState.Normal;
    FormBorderStyle=windowBorder;
    MinimumSize=windowMinimum;
    // Keep the title bar reachable if the window's original monitor was unplugged.
    var title=new Rectangle(windowBounds.Left,windowBounds.Top,windowBounds.Width,SystemInformation.CaptionHeight);
    if(!Screen.FromRectangle(title).Bounds.IntersectsWith(title))windowBounds.Location=monitor.WorkingArea.Location;
    Bounds=windowBounds;
    WindowState=windowState;
   }
   fullScreen=enabled;
  } finally { ResumeLayout(true); }
 }

 protected override void WndProc(ref Message m) {
  base.WndProc(ref m);
  const int WM_DISPLAYCHANGE=0x007e;
  if(m.Msg==WM_DISPLAYCHANGE && fullScreen && WindowState==FormWindowState.Normal)
   Bounds=Screen.FromControl(this).Bounds;
 }

 void BindScreenMode(WebView2 view) {
  var w=view.CoreWebView2;
  const string gamePage="https://game.nadir.invalid/index.html";
  w.WebMessageReceived+=(s,e)=>{
   if(e.Source!=gamePage || w.Source!=gamePage)return;
   if(e.WebMessageAsJson.StartsWith("\"guest:http://",StringComparison.Ordinal)){
    var value=e.TryGetWebMessageAsString().Substring(6);
    Uri target;
    System.Net.IPAddress ip;
    if(!Uri.TryCreate(value,UriKind.Absolute,out target)||target.Scheme!="http"||!String.IsNullOrEmpty(target.UserInfo)||!System.Net.IPAddress.TryParse(target.Host,out ip))return;
    byte[] b=ip.GetAddressBytes();
    if(b.Length!=4||!(b[0]==10||b[0]==25||b[0]==26||(b[0]==192&&b[1]==168)||(b[0]==172&&b[1]>=16&&b[1]<=31)||(b[0]==169&&b[1]==254)))return;
    // Leave the app's trusted origin before connecting to a LAN guest server.
    w.Navigate(target.GetLeftPart(UriPartial.Authority)+"/play/");
    return;
   }
   switch(e.WebMessageAsJson) {
    case "\"nadir:google-web\"":
     try {System.Diagnostics.Process.Start(new System.Diagnostics.ProcessStartInfo("https://nadir-arena-36-f71a.web.app/"){UseShellExecute=true});}
     catch(Exception){MessageBox.Show("Открой https://nadir-arena-36-f71a.web.app/ в браузере.","Надир");}
     return;
    case "\"vr:launch\"": OpenVR();return;
    case "\"screen:full\"": SetScreenMode(true);break;
    case "\"screen:window\"": SetScreenMode(false);break;
    default:return;
   }
   w.PostWebMessageAsString(fullScreen?"screen:full":"screen:window");
  };
 }
}
