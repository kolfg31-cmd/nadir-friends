// Matchmaking uses the live account/visitor socket. The broker rooms remain code-only.
const casualModes=Object.fromEntries(Object.entries(modes).filter(([,v])=>!v.experimental))
const arenaNames=Object.keys(sectors)
let lobbyRows=[],roomQueryId=0,findTab='quick',findBusy=false,offer=null,queueAt=null,listingTimer,searchTicker,passCode=''
let lastPing=null,lookupTimer
function sectorPlan(key){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','-85 -45 170 90');svg.setAttribute('aria-hidden','true')
 svg.classList.add('mapDiagram');svg.style.setProperty('--ink',sectors[key].tint)
 const shape=(type,props)=>{
  const el=document.createElementNS(svg.namespaceURI,type)
  for(const [k,v] of Object.entries(props))el.setAttribute(k,v)
  svg.append(el)
 }
 let grid=''
 for(let i=-80;i<=80;i+=10)grid+='M'+i+' -45v90M-85 '+i+'h170'
 shape('path',{d:grid,stroke:'currentColor',opacity:.14,'stroke-width':.45})
 shape('path',{d:'M-70 0H70M0 -43V43',stroke:'currentColor',opacity:.23,'stroke-width':2,'stroke-dasharray':'2 2'})
 let low='',high=''
 for(const [x,z,w,d,h] of sectorLayout(key)){
  const box='M'+(x-w/2)+' '+(z-d/2)+'h'+w+'v'+d+'h-'+w+'Z'
  if(h>4)high+=box;else low+=box
 }
 shape('path',{d:low,fill:'currentColor',opacity:.47})
 shape('path',{d:high,fill:'currentColor',opacity:.95})
 for(const r of [4,35])shape('circle',{r,stroke:'white',fill:'none','stroke-width':.47,opacity:r===4?.96:.44})
 shape('path',{d:'M0 -3 2 2 0 1 -2 2Z',fill:'#fff'})
 return svg
}
function mapOptions(box){
 for(const [id,value] of Object.entries(sectors))box.add(new Option(value.name,id))
}
for(const id of ['soloMap','filterMap','createMap'])mapOptions($(id))
$('soloMap').value=Object.hasOwn(sectors,read('soloSector',''))?read('soloSector',''):'frontier'
$('soloMap').onchange=()=>save('soloSector',$('soloMap').value)
for(const [id,v] of Object.entries(casualModes))$('filterMode').add(new Option(v.name,id))
function selectedOptions(container){
 return [...$(container).querySelectorAll('input:checked')].map(e=>e.value)
}
function updateChecks(){
 const selected=selectedOptions('searchModes'),maps=selectedOptions('searchMaps')
 for(const e of $('quickPane').querySelectorAll('.ticks input'))e.parentElement.classList.toggle('selected',e.checked)
 $('allModes').textContent=selected.length===Object.keys(casualModes).length?'Снять все':'Выбрать все'
 $('allMaps').textContent=maps.length===arenaNames.length?'Снять все':'Выбрать все'
 $('startSearch').disabled=!selected.length||!maps.length
 $('summarySearch').textContent=$('startSearch').disabled?'Выбери режим и карту':'Режимы · '+selected.length+'   /   Карты · '+maps.length
 if(!$('startSearch').disabled){save('searchModes',selected);save('searchMaps',maps)}
}
function populateChecks(id,choices,button,defaults){
 const list=read(id,defaults)
 for(const [key,value] of Object.entries(choices)){
  const label=document.createElement('label'),tick=document.createElement('input')
  tick.type='checkbox';tick.value=key;tick.checked=Array.isArray(list)&&list.includes(key)
  tick.onchange=updateChecks
  if(id==='searchMaps'){
   const name=document.createElement('b'),caption=document.createElement('span')
   name.textContent=value.name;caption.textContent=value.detail;label.style.setProperty('--ink',value.tint)
   label.append(sectorPlan(key),tick,name,caption)
  }else label.append(tick,value.name)
  $(id).append(label)
 }
 $(button).onclick=()=>{
  const all=selectedOptions(id).length!==Object.keys(choices).length
  for(const el of $(id).querySelectorAll('input'))el.checked=all
  updateChecks()
 }
}
populateChecks('searchModes',casualModes,'allModes',[Object.hasOwn(casualModes,$('mode').value)?$('mode').value:'classic'])
populateChecks('searchMaps',sectors,'allMaps',arenaNames)
updateChecks()
const pingText=v=>Number.isFinite(v)?v+' мс':'—'
function findNotice(text=''){$('findMessage').textContent=text}
function networkStatus(ping){
 if(ping!==undefined)lastPing=ping
 $('findLogin').hidden=!!pilot
 $('findLogin').textContent=config?.server?'Войти':'Подключить сервер'
 $('findNetwork').classList.toggle('online',!!pilot)
 const online=pilot&&socket?.readyState===1
 $('findNetwork').textContent=online?'Ур. '+pilotLevel(pilot.stats)+(lastPing?'  ·  '+pingText(lastPing):'')+'  /  '+nick+(innerHeight>425?'  /  '+new URL(socket.url).host:''):
  config?.server?'Нужно войти на сервер':'Для сетевой игры укажи адрес сервера'
}
function selectFindTab(page){
 if(queueAt!==null||findBusy)return
 findTab=page;findNotice();networkStatus()
 const quick=page==='quick'
 $('quickTab').setAttribute('aria-pressed',String(quick))
 $('roomsTab').setAttribute('aria-pressed',String(!quick))
 $('quickPane').hidden=!quick;$('roomPane').hidden=quick
 $('finder').scrollTop=0
 clearInterval(listingTimer);clearTimeout(lookupTimer);roomQueryId++
 if(!quick)renderDirectory()
 if(pilot){
  refreshDirectory()
  if(!quick)listingTimer=setInterval(()=>refreshDirectory(),4800)
 }
}
function openFinder(page){
 if(room||state||starting)return
 show('finder');selectFindTab(page)
}
$('showQuick').onclick=()=>openFinder('quick')
$('showRooms').onclick=()=>openFinder('rooms')
$('quickTab').onclick=()=>selectFindTab('quick')
$('roomsTab').onclick=()=>selectFindTab('rooms')
$('findLogin').onclick=()=>$('profile').click()
$('account').addEventListener('close',()=>{
 if($('finder').open&&!room){lobbyRows=[];selectFindTab(findTab)}
})
function resetFinder(close=false){
 clearInterval(searchTicker)
 queueAt=offer=null;findBusy=false
 $('readyMatch').close()
 $('findContent').hidden=false;$('queuePane').hidden=true
 for(const id of ['quickTab','roomsTab','finderBack','stopSearch','declineMatch'])$(id).disabled=false
 $('startSearch').disabled=!selectedOptions('searchModes').length||!selectedOptions('searchMaps').length
 if(close){
  clearInterval(listingTimer);clearTimeout(lookupTimer);roomQueryId++
  for(const id of ['unlockRoom','creator','finder'])$(id).close()
  lobbyRows=[];lastPing=null;passCode=''
 }
}
$('finder').oncancel=e=>{e.preventDefault();if(!findBusy&&queueAt===null)resetFinder(true)}
$('finderBack').onclick=()=>{if(!findBusy&&queueAt===null)resetFinder(true)}
$('readyMatch').oncancel=e=>e.preventDefault()
function searchClock(){
 const now=performance.now()
 if(queueAt!==null){
  const n=Math.max(0,Math.floor((now-queueAt)/1000))
  $('searchTime').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 }
 if(!offer)return
 const ms=Math.max(0,offer.until-now)
 $('offerStatus').textContent='Приняли '+offer.ready+' из '+offer.count+'   ·   '+Math.ceil(ms/1000)+' с'
 $('readyClock').firstElementChild.style.transform='scaleX('+ms/10000+')'
 if(!ms)$('acceptMatch').disabled=true
}
function queueEvent(d){
 if(!pilot||room)return
 if(d.state==='idle'){
  resetFinder();findNotice(d.message);return
 }
 if(!$('finder').open)show('finder')
 findBusy=false
 $('findContent').hidden=true;$('queuePane').hidden=false
 for(const id of ['quickTab','roomsTab','finderBack'])$(id).disabled=true
 if(d.state==='searching'){
  $('readyMatch').close();offer=null;queueAt=performance.now()-d.elapsed
  $('stopSearch').disabled=false
  $('waitingDetails').textContent='Уровень '+d.level+' · Пинг '+pingText(d.ping)+' · Ждём других игроков'
  findNotice(d.message)
  clearInterval(searchTicker);searchTicker=setInterval(searchClock,100);searchClock()
 }else if(d.state==='found'){
  const first=d.id!==offer?.id
  const until=performance.now()+Math.max(0,d.left-(d.ping||0)/2)
  offer={...d,until:first?until:Math.min(offer.until,until)}
  if(first){
   $('readyBlueprint').replaceChildren(sectorPlan(d.map))
   $('offerNetwork').textContent='Уровень '+d.level+'   /   '+pingText(d.ping)
   $('offerName').textContent=rules(d.mode).name+' · '+sectors[d.map].name
   $('declineMatch').disabled=false;show('readyMatch')
  }
  $('offerSlots').replaceChildren(...Array.from({length:d.count},(_,i)=>{
   const el=document.createElement('i');if(i<d.ready)el.className='ready';return el
  }))
  $('acceptMatch').disabled=d.accepted
  $('acceptMatch').textContent=d.accepted?'Принято ✓':'Принять'
  searchClock()
 }
}
$('startSearch').onclick=async()=>{
 if(!pilot)return $('findLogin').click()
 if(findBusy||queueAt!==null)return
 sound();findBusy=true;findNotice();$('startSearch').disabled=true
 try{await rpc('search',{modes:selectedOptions('searchModes'),maps:selectedOptions('searchMaps')})}
 catch(e){resetFinder();findNotice(e.message)}
}
$('acceptMatch').onclick=async()=>{
 if(!offer||offer.accepted)return
 const id=offer.id
 $('acceptMatch').disabled=true
 try{await rpc('accept',{id})}catch(e){if(id===offer?.id){$('acceptMatch').disabled=false;tip(e.message)}}
}
$('stopSearch').onclick=$('declineMatch').onclick=async()=>{
 $('declineMatch').disabled=$('stopSearch').disabled=true
 try{await rpc('cancel')}catch(e){$('declineMatch').disabled=$('stopSearch').disabled=false;tip(e.message)}
}
function filterRows(){
 const query=$('roomQuery').value.trim().toLowerCase(),mode=$('filterMode').value,map=$('filterMap').value,limit=Number($('filterPing').value)
 return lobbyRows.filter(a=>
  (!mode||mode===a.mode)&&(!map||map===a.map)&&(!limit||a.ping!=null&&a.ping<=limit)&&
  (!$('vacant').checked||a.status==='open')&&(!$('unlocked').checked||!a.password)&&(!$('lobbyOnly').checked||a.phase==='lobby')&&
  (!query||a.title.toLowerCase().includes(query)||a.code.includes(codeOf(query))))
 .sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')||(a.ping??9999)-(b.ping??9999)||b.total-a.total||a.title.localeCompare(b.title))
}
function renderDirectory(){
 const list=filterRows()
 $('roomCount').textContent='Комнат · '+list.length+' / '+lobbyRows.length
 $('noneListed').hidden=!!list.length
 $('noneListed').textContent=!pilot?'Подключись к серверу, чтобы увидеть комнаты.':lobbyRows.length?'Нет комнат с такими параметрами.':'Пока нет открытых комнат. Создай свою или введи код.'
 const rows=document.createDocumentFragment()
 for(const a of list){
  const tr=document.createElement('tr')
  function cell(text){
   const el=document.createElement('td');el.textContent=text;tr.append(el);return el
  }
  const title=cell(a.title+(a.port?' · '+a.port:'')),detail=document.createElement('span')
  detail.textContent=(a.password?'С паролем · ':'')+(a.phase==='battle'?'Идёт бой':'Лобби')
  title.append(detail)
  cell(rules(a.mode).name);cell(sectors[a.map].name);cell(a.total+'/'+a.capacity);cell(pingText(a.ping))
  const btn=document.createElement('button')
  btn.disabled=a.status!=='open'
  btn.textContent=({full:'Заполнен',locked:'Закрыт',watch:'Идёт раунд'})[a.status]||'Подключиться'
  btn.onclick=()=>a.password?askPassword(a.code,a.title):joinListed(a.code)
  cell('').append(btn);rows.append(tr)
 }
 $('publicRows').replaceChildren(rows)
}
async function refreshDirectory(){
 if(!pilot||room||!$('finder').open||queueAt!==null)return
 const seq=++roomQueryId,query=codeOf($('roomQuery').value)
 try{
  const result=await rpc('browse',{code:/^N[A-HJ-NP-Z2-9]{15}$/.test(query)?query:''})
  if(seq!==roomQueryId||!pilot||room)return
  networkStatus(result.ping)
  lobbyRows=result.rooms
  if(findTab==='rooms')renderDirectory()
 }catch(e){if(seq===roomQueryId)findNotice(e.message)}
}
$('roomQuery').oninput=()=>{
 renderDirectory();clearTimeout(lookupTimer)
 lookupTimer=setTimeout(refreshDirectory,340)
}
for(const id of ['filterMode','filterMap','filterPing','vacant','unlocked','lobbyOnly'])$(id).onchange=renderDirectory
$('clearFilters').onclick=()=>{
 $('roomQuery').value=''
 for(const id of ['filterMode','filterMap','filterPing'])$(id).selectedIndex=0
 for(const id of ['vacant','unlocked','lobbyOnly'])$(id).checked=false
 renderDirectory();refreshDirectory()
}
$('reloadRooms').onclick=()=>{findNotice();if(!pilot)return $('findLogin').click();refreshDirectory()}
function askPassword(code,title=''){
 passCode=code
 $('unlockTitle').textContent=title||format(code)
 $('roomPassword').value=$('unlockNote').textContent=''
 show('unlockRoom');$('roomPassword').focus()
}
async function joinListed(code,password){
 if(starting||room||!pilot)return
 starting=true;sound();findNotice();$('unlockJoin').disabled=true
 try{await cloudJoin('guest',code,{password})}
 catch(e){
  if($('unlockRoom').open)$('unlockNote').textContent=e.message
  else findNotice(e.message)
  refreshDirectory()
 }finally{starting=false;$('unlockJoin').disabled=false}
}
$('roomPassword').onkeydown=e=>{if(e.key==='Enter')$('unlockJoin').click()}
$('unlockJoin').onclick=()=>{
 if(!$('roomPassword').value){$('unlockNote').textContent='Введи пароль';return}
 joinListed(passCode,$('roomPassword').value)
}
$('unlockRoom').addEventListener('close',()=>{$('roomPassword').value='';passCode=''})
function openCreator(){
 if(!pilot)return $('findLogin').click()
 if(room||starting||queueAt!==null)return
 $('createTitle').value='Отряд '+nick
 $('createNote').textContent=$('createPassword').value=''
 $('createMap').value=$('soloMap').value
 $('createMode').replaceChildren(...Array.from($('mode').options,o=>new Option(o.text,o.value)))
 $('createMode').value=$('mode').value
 $('createAccess').value='public';$('createAccess').onchange()
 show('creator')
}
$('openCreate').onclick=openCreator
$('createAccess').onchange=()=>{
 const access=$('createAccess').value
 $('createPassword').hidden=access==='public'
 if(access==='public')$('createPassword').value=''
 $('accessInfo').textContent=({public:'Комната видна всем. Вход без пароля.',protected:'Комната видна в списке. Для входа нужен пароль.',private:'В общем списке комнаты нет. Передай друзьям код и пароль.'})[access]
}
$('creator').addEventListener('close',()=>{$('createPassword').value=''})
$('createRoom').onclick=async()=>{
 if(!pilot||room||starting)return
 const access=$('createAccess').value,title=$('createTitle').value.trim(),password=$('createPassword').value
 if(title.length<2){$('createNote').textContent='Укажи название сервера';return}
 if(access!=='public'&&password.trim().length<4){$('createNote').textContent='Пароль от 4 символов';return}
 sound();starting=true;$('createRoom').disabled=true;$('createNote').textContent='Создаём комнату…'
 try{
  const map=$('createMap').value,mode=$('createMode').value
  await cloudJoin('host','',{access,title,password,map,mode})
  $('soloMap').value=map;$('soloMap').onchange();selectMode(mode)
 }catch(e){$('createNote').textContent=e.message}
 finally{starting=false;$('createRoom').disabled=false}
}

