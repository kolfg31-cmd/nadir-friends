// Only included in the Windows executable. Keep display mode separate from graphics presets.
{
 const bridge=window.chrome.webview,box=$('fullscreen')
 let requested=read('fullscreen',false)===true
 function setMode(full){
  requested=full
  bridge.postMessage(full?'screen:full':'screen:window')
 }
 bridge.addEventListener('message',event=>{
  if(event.data!=='screen:full'&&event.data!=='screen:window')return
  const full=event.data==='screen:full'
  box.checked=full
  save('fullscreen',full)
 })
 $('screenRow').hidden=false
 box.onchange=()=>setMode(box.checked)
 window.addEventListener('keydown',e=>{
  if(e.code!=='F11'||e.altKey||e.ctrlKey||e.shiftKey||e.metaKey)return
  e.preventDefault()
  e.stopPropagation()
  if(!e.repeat)setMode(!requested)
 },true)
 if(requested)setMode(true)
}
