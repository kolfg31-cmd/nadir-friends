$ErrorActionPreference='Stop'
$root=(Resolve-Path "$PSScriptRoot/../..").Path
$work=Join-Path $root 'work'
$env:JAVA_HOME=Split-Path (Split-Path (Get-Command javac.exe).Source)
$env:GRADLE_USER_HOME=Join-Path $work 'gradle-home'
$env:ANDROID_HOME=Join-Path $work 'sdk'
$java=Join-Path $env:JAVA_HOME 'bin/java.exe'
$tools=Join-Path $env:ANDROID_HOME 'build-tools/35.0.0'
$signer=Join-Path $tools 'lib/apksigner.jar'
$release=Join-Path $PSScriptRoot 'build/outputs/apk/release/Nadir-release-unsigned.apk'
$out=Join-Path $root 'outputs/Nadir-4.3.apk'
$key=Join-Path $work 'game.p12'
if(!(Test-Path $key)){throw 'Original signing key required'}
New-Item -ItemType Directory -Force -Path (Split-Path $out) | Out-Null
& "$work/gradle-8.10.2/bin/gradle.bat" -p $PSScriptRoot --offline --console=plain assembleRelease
if($LASTEXITCODE){throw 'Gradle failed'}
try {
 $env:NADIR_RELEASE_PASS=(Get-Content -LiteralPath "$work/signing.txt" -Raw).Trim()
 & $java -jar $signer sign --ks $key --ks-pass env:NADIR_RELEASE_PASS --v4-signing-enabled false --out $out $release
 if($LASTEXITCODE){throw 'Signing failed'}
}finally{$env:NADIR_RELEASE_PASS=$null}
$hashes=foreach($apk in @("$root/outputs/Nadir-Market.apk",$out)){
 $result=& $java -jar $signer verify --verbose --print-certs $apk
 if($LASTEXITCODE){throw 'Invalid APK signature'}
 $result|Select-String 'certificate SHA-256 digest:'|ForEach-Object {$_.Line.Split(':')[-1].Trim()}
}
if($hashes.Count -ne 2 -or $hashes[0] -ne $hashes[1]){throw 'Wrong signing certificate'}
Write-Output 'Previous and new release signatures match.'
& "$tools/aapt.exe" dump badging $out | Select-String "^package:|^sdkVersion:|^targetSdkVersion:"
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip=[System.IO.Compression.ZipFile]::OpenRead($out)
try{
 foreach($file in @('index.html','game.js','three.mjs')){
  $stream=$zip.GetEntry("assets/$file").Open()
  try{
   $hash=(Get-FileHash -InputStream $stream).Hash
   if($hash -ne (Get-FileHash "$root/Nadir/dist/firebase-web/$file").Hash){throw "Stale file $file"}
  }finally{$stream.Dispose()}
 }
 if($zip.Entries.FullName -match 'signing\.txt|\.p12$|\.jks$|service-account|google-services\.json'){throw 'Unexpected file'}
}finally{$zip.Dispose()}
Write-Output 'Game files in APK verified.'
Get-Item $out|Select-Object FullName,Length
