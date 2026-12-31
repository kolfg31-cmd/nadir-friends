$ErrorActionPreference='Stop'
& node.exe (Join-Path $PSScriptRoot 'package-windows-firebase.cjs')
if($LASTEXITCODE){throw 'Windows build failed'}
