@echo off
setlocal
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul || (echo Install Node.js 22.13 or newer. & goto :failed)
if not exist "server\node_modules\esbuild\package.json" (
 call npm.cmd ci --prefix server --include=dev
 if errorlevel 1 goto :failed
)
node.exe tools\package-windows-firebase.cjs
if errorlevel 1 goto :failed
echo Ready: ..\outputs\Nadir-4.1.exe
popd
if not defined NADIR_BATCH pause
exit /b 0
:failed
echo Windows build failed.
popd
if not defined NADIR_BATCH pause
exit /b 1
