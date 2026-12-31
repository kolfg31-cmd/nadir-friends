// Spatial interface. Actions go through the same buttons, validation and RPCs as the screen client.
const xrDialogs=[]
function makeXRPanel(parent){
 const surface=document.createElement('canvas'),ctx=surface.getContext('2d')
 surface.width=1280;surface.height=864
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const anchor=group(parent),panel=new T.Mesh(new T.PlaneGeometry(1.64,1.107),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,depthTest:false,fog:false}))
 anchor.add(panel);anchor.visible=false;panel.renderOrder=990
 panel.position.set(0,-.055,-1.34)
 const pointer=new T.Raycaster(),forward=new T.Vector3(),start=new T.Vector3(),q=new T.Quaternion()
 let numberDraft='',links=[],page=0,mode='',picker=null,field=null,latin=true,upper=false,dirty=true,last='',next=0,screen=null
 let preview=null,previewKey=''
 const pages={account:'Профиль',staff:'Управление',settings:'Настройки',finder:'Подбор и серверы',wardrobe:'Инвентарь',readyMatch:'Игра найдена',bag:'Рюкзак',room:'Лобби',chat:'Чат',social:'Друзья',creator:'Создать сервер',labPanel:'Тестовые фишки',unlockRoom:'Пароль комнаты',menu:'Главное меню',pause:'Быстрые действия',dead:'Выбыл из боя',over:'Итоги матча',help:'Управление в VR',drop:'Высадка'}
 const titles={mode:'Режим',soloMap:'Карта',roomMode:'Режим',preset:'Графика',model34:'Модель',pointX:'X',pointZ:'Z',roof:'На крыше',authLink:'Ссылка',permit:'Доступ',allow:'Вход друзьям',far34:'Отдалить',home34:'Сбросить вид',near34:'Приблизить',intro:'Высадка'}
 const cleanText=s=>String(s||'').replace(/\s+/g,' ').trim()
 const entry=(name,fn,muted=false,hot=false)=>({name:cleanText(name),fn,muted,hot})
 const top=()=>xrDialogs.filter(d=>d.open).at(-1)||[...document.querySelectorAll('dialog[open]')].at(-1)
 function context(){
  const dialog=top()
  if(dialog)return dialog.id
  if(!state)return mode==='help'?'help':'menu'
  if(state.winner)return 'over'
  if(me&&!me.hp&&!mode)return 'dead'
  if(state.phase==='lobby')return 'room'
  if(dropUntil>performance.now())return 'drop'
  return mode
 }
 function reset(){page=0;picker=field=null;dirty=true}
 function open(nextMode='pause'){mode=nextMode;reset();screen=null;resetKeys()}
 function back(){
  if(field||picker){field=picker=null;dirty=true;return}
  const d=top()
  if(d){
   if(d.id==='room'&&state?.phase==='lobby'||d.id==='readyMatch')return
   const close=[...d.querySelectorAll('button[data-close],#finderBack,#return,#cancelLayout')].find(b=>!b.hidden)
   if(close)close.click();else d.close()
  }else if(mode)open('')
 }
 function choose(el){
  if(el.tagName==='SELECT'||el.type==='range'){picker=el;field=null;page=0}
  else if(el.tagName==='INPUT'&&!['checkbox','radio','button'].includes(el.type)){
   if(el.readOnly){copy(el.value);return}
   field=el;numberDraft=el.type==='number'?el.value:'';picker=null;latin=true;upper=false
  }else el.click()
  dirty=true
 }
 function describe(el){
  const label=el.closest('label')
  const title=titles[el.id]||el.getAttribute('aria-label')||el.placeholder||cleanText(label?.firstChild?.textContent)||el.id
  if(el.tagName==='SELECT')return title+'  ·  '+(el.selectedOptions[0]?.textContent||'—')
  if(el.tagName==='INPUT'){
   if(el.type==='checkbox'||el.type==='radio')return (el.checked?'✓  ':'○  ')+(titles[el.id]||label?.textContent||title)
   if(el.type==='password')return title+'  '+('•'.repeat(Math.min(el.value.length,16)))
   return title+(el.value?'  ·  '+el.value:'')
  }
  if(el.closest('#pilotList')&&['Перенести','Отключить'].includes(el.textContent))return el.textContent+' · '+el.parentElement.firstChild.textContent.split(' · ')[0]
  if(el.closest('tr'))return [...el.closest('tr').cells].map(c=>c.textContent).join(' · ')
  if(el.closest('#faces'))return el.firstChild.alt
  return titles[el.id]||el.innerText||el.textContent||title
 }
 function rows(id){
  if(picker){
   const el=picker
   function set(value){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));reset()}
   if(el.tagName==='SELECT')return [...el.options].map(opt=>entry(opt.textContent,()=>set(opt.value),opt.disabled,opt.selected))
   const min=+el.min,max=+el.max,step=+el.step||1
   return Array.from({length:1+Math.floor((max-min)/step)},(_,i)=>entry(String(min+i*step),()=>set(min+i*step),false,+el.value===min+i*step))
  }
  const action=(title,fn)=>entry(title,()=>{open('');fn()})
  if(id==='pause')return [
   action('Вернуться в бой',()=>{}),action('Рюкзак и оружие',openBag),action('Лобби',openLobby),action('Настройки',openGraphics),
   action('Взять предмет',()=>collect()),action('Гарпун',grapple),action('Присесть / встать',duck),action('Сменить оружие',()=>switchWeapon()),
   ...(solo?[]:[action('Чат',chat),action('Микрофон',toggleMic)]),...(isDeveloper()||pilot?.role==='admin'?[action('Панель',()=>openStaff('testing'))]:[]),
   entry('Схема управления',()=>open('help')),action('Выйти из VR',()=>renderer.xr.getSession()?.end())]
  if(id==='drop')return [entry('К началу боя · '+Math.ceil((dropUntil-performance.now())/1000)+' с',null),entry('Пропустить высадку',()=>$('skip').click())]
  if(id==='dead')return [entry($('respawn').textContent||'Ожидание возрождения',null),entry('Лобби',openLobby)]
  if(id==='over')return [entry($('end').firstChild?.textContent,null),entry('Открыть лобби',openLobby),entry('В главное меню',()=>leaveGame())]
  if(id==='help')return [
   'Левый стик — идти. Нажатие — рывок.','Правый стик — поворот. Нажатие — прыжок.',
   'Правый курок — огонь. B — сменить оружие.','Левый хват под стволом — удерживать двумя руками.',
   'A — сброс магазина. Возьми новый левым хватом у левого бедра.','Поднеси к гнезду. Отпусти хват, возьмись за затвор и потяни.',
   'Правый хват у бедра — пистолет, у груди — основное оружие.','Справа на поясе — нож. Слева на груди — граната, курок бросает.',
   'X — подобрать. Y — меню. Оба курка работают с панелью.','В меню нажми правый стик, чтобы вернуть панель перед собой.'
  ].map(s=>entry(s,null)).concat(entry('Назад',()=>open(state?'pause':'')))
  const root=$(id),items=[]
  if(id==='settings')items.push(entry('Выйти из VR',()=>renderer.xr.getSession()?.end()))
  if(!root)return items
  if(id==='menu')items.push(entry('Схема управления',()=>open('help')),entry('Выйти из VR',()=>renderer.xr.getSession()?.end()))
  const selector='button,input,select,summary,p,#pilotName,#rank,#records,#roster,#history,#offerName,#offerStatus,#offerNetwork,#searchTime,#waitingDetails,#findNetwork,#counts,#foundName,#summarySearch,#roomCount,#playerInfo,#contacts .row>span,#stored,#staffNotice,#authMsg,#foundInfo,#balance,#playerId,#foundStats,#offerCountdown,#modeInfo,#modeHint'
  for(const el of root.querySelectorAll(selector)){
   if(el.closest('[hidden],#launchMode,#screenRow')||!el.getClientRects().length&&el.type!=='checkbox')continue
   if(el.id==='switchXR'||el.id==='editLayout'||el.id==='customLayout'||el.type==='hidden')continue
   if(el.closest('details:not([open])')&&el.tagName!=='SUMMARY')continue
   if(el.matches('button,input,select,summary')){
    const name=describe(el)
    if(!name)continue
    items.push(entry(name,()=>choose(el),el.disabled,el.checked||el.classList.contains('prime')||el.getAttribute('aria-pressed')==='true'))
   }else{
    const s=cleanText(el.innerText||el.textContent)
    if(s)for(let k=0;k<s.length;k+=68)items.push(entry(s.slice(k,k+68),null))
   }
  }
  return items
 }
 function rect(x,y,w,h,r,fill){
  ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function textAt(s,x,y,size,color,width,center=false){
  ctx.textBaseline='middle';ctx.textAlign=center?'center':'left';ctx.fillStyle=color
  ctx.font='600 '+size+'px Arial,sans-serif'
  ctx.fillText(s,x,y,width)
 }
 function box(x,y,w,h,item){
  const active=item.fn&&!item.muted
  rect(x,y,w,h,13,item.hot?'#174b55':active?'#18324b':'#102237')
  if(item.hot)rect(x+1,y+10,5,h-20,2,'#60ffe4')
  const tint=item.muted?'#7790a3':item.hot?'#82fff0':active?'#f2f7fa':'#adc6d6'
  const s=item.name
  if(s.length>31&&w>440){
   const cut=s.lastIndexOf(' ',34),i=cut>12?cut:31
   textAt(s.slice(0,i),x+18,y+h*.34,25,tint,w-36);textAt(s.slice(i).trim(),x+18,y+h*.69,24,tint,w-36)
  }else textAt(s,x+w/2,y+h/2,29,tint,w-22,true)
  if(active)links.push({x,y,w,h,click:item.fn,name:item.name})
 }
 function keys(){
  const numeric=field.type==='number'
  const value=numeric?numberDraft:field.type==='password'?'•'.repeat(field.value.length):field.value
  textAt((field.placeholder||field.id)+'   '+value.slice(-42),48,160,36,'white',1180)
  const lines=latin?['1234567890','qwertyuiop','asdfghjkl','zxcvbnm']:['1234567890','йцукенгшщзхъ','фывапролджэ','ячсмитьбю']
  lines.push('@.-_:/?!#+%&=')
  function change(c){
   if(numeric){
    const text=c===null?numberDraft.slice(0,-1):numberDraft+c
    if(!/^-?\d{0,8}(\.\d{0,3})?$/.test(text))return
    numberDraft=text;field.value=text
   }else if(c===null)field.value=field.value.slice(0,-1)
   else if(field.maxLength<0||field.value.length<field.maxLength)field.value+=c
   field.dispatchEvent(new Event('input',{bubbles:true}));dirty=true
  }
  lines.forEach((s,i)=>[...s].forEach((ch,j)=>{
   const w=1200/s.length,c=upper?ch.toUpperCase():ch
   box(40+j*w,217+i*96,w-7,84,entry(c,()=>change(c)))
  }))
  const bottom=[entry(latin?'РУС':'ABC',()=>latin=!latin),entry('⇧',()=>upper=!upper,false,upper),entry('Пробел',()=>change(' ')),entry('⌫',()=>change(null)),entry('Готово',()=>{field=null},false,true)]
  bottom.forEach((item,i)=>box(40+240*i,731,232,88,item))
 }
 function showPreview(id,dt,spin){
  if(id!=='wardrobe'){if(preview)preview.visible=false;return}
  const name=$('previewName').textContent,agent=$('agents34').getAttribute('aria-pressed')==='true'
  const i=$('model34').selectedIndex,q=Number($('styleQuality').value),key=name+i+':'+q
  if(key!==previewKey){
   if(preview)anchor.remove(preview)
   preview=group(anchor,1.04,-.04,-1.39)
   if(agent){
    const suit=trooper(0,skins.indexOf(name),-1,preview,q)
    showroom(suit);preview.rotation.y=Math.PI-.4;preview.scale.setScalar(.32)
   }else{
    const gun=gunModel(i,gunFinishes.findIndex(s=>s.name===name),q).clone()
    const bounds=new T.Box3().setFromObject(gun)
    gun.position.sub(bounds.getCenter(new T.Vector3()));gun.visible=true;preview.add(gun)
    preview.scale.setScalar(.52/Math.max(.4,bounds.getSize(new T.Vector3()).z));preview.rotation.y=1.75
   }
   previewKey=key
  }
  preview.visible=true;preview.rotation.y+=dt*(Math.abs(spin)>.12?spin*3:.32)
 }
 function update(id,heading,t,dt,spin){
  anchor.visible=!!id
  if(screen!==id){screen=id;reset();anchor.rotation.y=-heading}
  if(!id)return
  showPreview(id,dt,spin)
  if(t<next&&!dirty)return
  next=t+180
  const items=field?[]:rows(id)
  page=clamp(page,0,Math.max(0,Math.ceil(items.length/12)-1))
  const key=JSON.stringify([id,!!field,!!picker,page,items.map(r=>[r.name,r.muted,r.hot])])
  if(!dirty&&key===last&&!['staff','finder','social','bag','wardrobe','account'].includes(id))return
  last=key;dirty=false;links=[]
  ctx.clearRect(0,0,surface.width,surface.height)
  rect(0,0,1280,864,38,'#45717d');rect(3,3,1274,858,36,'#081728')
  rect(38,37,8,50,3,'#ff7749');textAt('НАДИР',64,63,38,'#f3f5ff',190)
  textAt(picker?'Выбор параметра':pages[id]||'Управление',255,63,33,'#70f5e1',750)
  if(field||picker||id!=='menu'&&id!=='readyMatch'&&id!=='over'&&id!=='drop'&&id!=='dead'&&!(id==='room'&&state?.phase==='lobby'))
   box(1054,26,186,72,entry('Назад',back))
  if(field)keys()
  else{
   items.slice(page*12,page*12+12).forEach((r,i)=>box(40+i%2*604,119+Math.floor(i/2)*103,590,92,r))
   if(page)box(40,755,202,78,entry('‹  Ранее',()=>page--))
   if(items.length>(page+1)*12)box(1038,755,202,78,entry('Далее  ›',()=>page++,false,true))
   const footer=!$('notice').hidden?$('notice').textContent:id==='wardrobe'?'Правый стик вращает модель':id==='menu'?'Наведи луч и нажми курок':$('fps').textContent
   textAt((page+1)+' / '+Math.max(1,Math.ceil(items.length/12))+'    ·    '+footer,640,795,25,'#adc7d9',760,true)
  }
  map.needsUpdate=true
 }
 function aim(ray,pressed){
  if(!anchor.visible||!ray.visible)return null
  ray.getWorldPosition(start);ray.getWorldQuaternion(q)
  pointer.set(start,forward.set(0,0,-1).applyQuaternion(q))
  const hit=pointer.intersectObject(panel,false)[0]
  if(!hit)return null
  const x=hit.uv.x*1280,y=(1-hit.uv.y)*864
  const link=links.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h)
  if(link&&pressed){link.click();dirty=true}
  return {distance:hit.distance,active:!!link}
 }
 return {anchor,open,back,context,update,aim,recenter(yaw){anchor.rotation.y=-yaw},reset(){mode='';screen=null;reset()}}
}
