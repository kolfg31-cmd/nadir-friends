// Vector glyphs stay crisp at any screen density. Labels are exposed to accessibility tools.
const glyphs={
 pad:['Движение','<circle cx="16" cy="16" r="9" fill="currentColor" opacity=".65"/>'],
 fire:['Огонь','<circle cx="16" cy="16" r="10"/><path d="M16 1v9m0 12v9M1 16h9m12 0h9"/><circle cx="16" cy="16" r="2" fill="currentColor"/>','<path d="M3 29l8-8m-4-4 8 8m-5-5L26 4h3l-2 9-13 10"/>'],
 jump:['Прыжок','<path d="M7 11 16 3l9 8M7 19l9-8 9 8M12 21v5m4-8v11m4-8v5M3 22v2m26-2v2"/>'],
 dash:['Рывок','<circle cx="23" cy="5.6" r="2.7" fill="currentColor"/><path d="m9 12 5-4 6 3-5 8 6 3-2 7m-3-11-7 8H3m16-14 3 4 7-2M2 14h5M4 19h6"/>'],
 crouch:['Присесть / встать','<circle cx="20" cy="6" r="3" fill="currentColor"/><path d="M17 11l-7 7 11 1 4 8m-11-12 6 1 7-3M11 19l-5 7h8M3 30h26"/>'],
 hook:['Гарпун','<path d="m9 23 16-16M14 8l14-4-4 14-3-7zM5 18l9 9M9 23c-9 4-5 9 2 6"/>'],
 aim:['Прицел','<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5"/><path d="M16 1v6m0 18v6M1 16h6m18 0h6"/>'],
 load:['Перезарядить','<path d="M6 12a11 11 0 1 1-1 8m-2-9 3 4 5-3M14 21V12l2-4 2 4v9zM14 18h4"/>'],
 swap:['Сменить оружие','<path d="M3 10h25l-6-6m6 6-6 6m7 6H4l6-6m-6 6 6 6"/>'],
 pickup:['Поднять','<path d="M4 22v6h24v-6M16 21V4m-7 7 7-7 7 7"/>'],
 bagBtn:['Рюкзак','<rect x="6" y="7" width="20" height="22" rx="5"/><path d="M12 7V4h8v3M10 19h12v6H10zm0-6h12"/>'],
 codebar:['Счёт','<path d="M4 28h24M5 24V14h5v10M14 24V5h5v19M23 24v-6h5v6"/>'],
 audio:['Звук','<path d="M3 12h6l7-7v22l-7-7H3zM21 11q5 5 0 10m4-14q9 9 0 18"/>','<path d="M3 12h6l7-7v22l-7-7H3zM21 12l8 8m0-8-8 8"/>'],
 mic:['Микрофон','<rect x="12" y="3" width="8" height="16" rx="4"/><path d="M7 15a9 9 0 0 0 18 0m-9 9v5M4 3l24 26"/>','<rect x="12" y="3" width="8" height="16" rx="4"/><path d="M7 15a9 9 0 0 0 18 0m-9 9v5"/>'],
 chatBtn:['Чат','<path d="M4 5h24v17H13l-8 6 1-6H4zM10 12h12m-12 5h7"/>'],
 party:['Лобби и настройки','<path d="M5 8h8m7 0h7M5 16h3m7 0h12M5 24h12m7 0h3"/><circle cx="16" cy="8" r="3"/><circle cx="11" cy="16" r="3"/><circle cx="20" cy="24" r="3"/>']
}
function glyph(id){
 const [,normal,alt]=glyphs[id]
 return [normal,alt].map((path,i)=>path?'<svg class="'+(i?'alt':'normal')+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.45" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>':'').join('')
}
let ticks=''
for(let i=-6;i<=6;i++)if(i){
 const d=i*16,n=i%3?3:6
 ticks+='<path d="M'+d+' -'+n+'v'+2*n+'M-'+n+' '+d+'h'+2*n+'"/>'
}
$('graduation').innerHTML=ticks
const layoutIds=Object.keys(glyphs),proxies={}
let savedLayout=read('hudPositions',{}),draft=null,drag=null
function layoutSize(){
 const w=innerWidth,h=innerHeight,s=clamp(Math.min(h*.133,w*.08),39,83),mini=clamp(Math.min(h*.097,w*.058),31,49)
 const edge=Math.max(w*.026,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--rightInset'))||0)
 const left=Math.max(w*.022,parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--leftInset'))||0)
 const x=w-edge-.78*s,b=h*.705,y=b-1.34*s,u=b-2.51*s,top=mini*.6+h*.021
 const initial={
  pad:[Math.max(left+s*1.25,w*.145),h*.715,s*2.08],
  fire:[x,b,1.43*s],dash:[x-1.48*s,b,1.18*s],crouch:[x-2.85*s,b,s],
  jump:[x-1.48*s,y,1.13*s],hook:[x-2.85*s,y,s],load:[x,y,.96*s],
  aim:[x,u,s],swap:[x-1.48*s,u,.96*s],
  pickup:[w*.5,h*.71,s],codebar:[left+mini*.5,top,mini],bagBtn:[left+mini*1.67,top,mini]
 }
 ;['party','audio','mic','chatBtn'].forEach((id,i)=>initial[id]=[w-edge-(.5+i*1.12)*mini,top,mini])
 return {w,h,initial,left,edge}
}
function keyBounds(id,layout,frame){
 const {w,h,initial,left,edge}=frame
 const [x,y,size]=initial[id],pos=layout?.[id]
 const cx=Array.isArray(pos)&&Number.isFinite(pos[0])?pos[0]*w:x
 const cy=Array.isArray(pos)&&Number.isFinite(pos[1])?pos[1]*h:y
 return [clamp(cx,left+size/2,w-edge-size/2),clamp(cy,4+size/2,h-5-size/2),size]
}
function placeKeys(edit=false){
 const frame=layoutSize()
 for(const id of layoutIds){
  const el=edit?proxies[id]:$(id)
  const [x,y,size]=keyBounds(id,edit?draft:savedLayout,frame)
  Object.assign(el.style,{left:(x-size/2)+'px',top:(y-size/2)+'px',bottom:'auto',right:'auto',width:size+'px',height:size+'px'})
 }
}
function overlap(id){
 const frame=layoutSize(),[x,y,s]=keyBounds(id,draft,frame)
 return layoutIds.find(other=>{
  if(other===id)return false
  const [a,b,size]=keyBounds(other,draft,frame)
  return Math.hypot(x-a,y-b)<(size+s)*.49
 })
}
function endDrag(e,cancel=false){
 if(!drag||drag.pointer!==e.pointerId)return
 const {id,previous}=drag,other=overlap(id)
 if(other||cancel){
  if(previous)draft[id]=previous
  else delete draft[id]
  $('editPrompt').textContent=cancel?'Перетаскивай кнопки пальцем':'Здесь уже есть кнопка «'+glyphs[other][0]+'»'
 }
 proxies[id].classList.remove('moving')
 $('editor').classList.remove('dragging')
 drag=null;placeKeys(true)
}
for(const id of layoutIds){
 const el=$(id),label=glyphs[id][0]
 el.classList.add('gameKey');el.dataset.key=id;el.setAttribute('aria-label',label)
 if(!touch)el.title=label
 if(id!=='pad')el.innerHTML=glyph(id)
 const proxy=document.createElement('button')
 proxy.className='gameKey';proxy.dataset.key=id;proxy.innerHTML=glyph(id)
 proxy.setAttribute('aria-label',label);proxy.title=label
 $('editStage').append(proxy);proxies[id]=proxy
 proxy.onpointerdown=e=>{
  if(drag)return
  e.preventDefault();proxy.setPointerCapture(e.pointerId)
  const [cx,cy]=keyBounds(id,draft,layoutSize())
  drag={id,pointer:e.pointerId,dx:e.clientX-cx,dy:e.clientY-cy,previous:draft[id]}
  $('editPrompt').textContent=label
  proxy.classList.add('moving')
 }
 proxy.onpointermove=e=>{
  if(drag?.id!==id||drag.pointer!==e.pointerId)return
  $('editor').classList.add('dragging')
  draft[id]=[(e.clientX-drag.dx)/innerWidth,(e.clientY-drag.dy)/innerHeight]
  const [x,y]=keyBounds(id,draft,layoutSize())
  draft[id]=[x/innerWidth,y/innerHeight]
  placeKeys(true)
 }
 proxy.onpointerup=e=>endDrag(e)
 proxy.onpointercancel=proxy.onlostpointercapture=e=>endDrag(e,true)
}
$('editLayout').onclick=()=>{
 draft={...savedLayout}
 $('editPrompt').textContent='Перетащи кнопку. Коснись фона, чтобы сдвинуть меню.'
 $('editDock').classList.remove('lower')
 show('editor');placeKeys(true)
}
$('editStage').onclick=e=>{if(e.target===$('editStage'))$('editDock').classList.toggle('lower')}
$('resetLayout').onclick=()=>{draft={};placeKeys(true);$('editPrompt').textContent='Исходная раскладка'}
$('saveLayout').onclick=()=>{if(drag)return;savedLayout={...draft};save('hudPositions',savedLayout);placeKeys();$('editor').close()}
$('cancelLayout').onclick=()=>$('editor').close()
$('editor').onclose=()=>{if(drag)endDrag({pointerId:drag.pointer},true);draft=null}
window.addEventListener('resize',()=>{placeKeys();if(draft)placeKeys(true)})
placeKeys()
