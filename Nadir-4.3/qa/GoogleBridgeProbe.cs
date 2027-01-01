// Compiled with the loopback implementation from WindowsGoogle.cs.
class Probe {
 static byte[] Asset(string name) {
  var assembly=System.Reflection.Assembly.Load(System.IO.File.ReadAllBytes("../outputs/Nadir-4.3.exe"));
  using(var src=assembly.GetManifestResourceStream(name))
  using(var data=new System.IO.MemoryStream()){src.CopyTo(data);return data.ToArray();}
 }
 static int Main(){
  using(var login=new NadirBrowserLogin(Asset("signin.html"),Asset("signin.js"))){
   System.Console.WriteLine(login.LaunchUrl);
   string result=login.Result().GetAwaiter().GetResult();
   // Do not write any credential to stdout.
   System.Console.WriteLine(result=="cancel"?"cancel":result=="id:demo-local-callback"?"demo":"other");
   return 0;
  }
 }
}
