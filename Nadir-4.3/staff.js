// The server decides permissions and resolves names to stable account IDs.
let targetPilot=null,staffBusy=false
const isDeveloper=()=>pilot?.role==='developer'
function staffNote(message=''){
 $('staffNotice').textContent=message
 if(message&&$('testing').hidden)$('staffNotice').scrollIntoView({block:'nearest'})
}
function cancelStaff(){
 $('confirmAction').hidden=true;$('agree').onclick=null
}
function confirmStaff(question,callback){
 $('askAction').textContent=question
 $('confirmAction').hidden=false
 $('agree').onclick=()=>{cancelStaff();runStaff(callback)}
 $('confirmAction').scrollIntoView({block:'nearest'})
}
$('cancelAction').onclick=cancelStaff
async function runStaff(task){
 if(staffBusy)return
 staffBusy=true;cancelStaff();staffNote()
 $('staff').setAttribute('aria-busy','true')
 try{await task()}catch(e){staffNote(e.message)}
 finally{staffBusy=false;$('staff').removeAttribute('aria-busy')}
}
function displayTarget(player){
 cancelStaff();targetPilot=player;$('targetPane').hidden=!player
 if(!player)return
 $('queryPilot').value=player.name
 $('foundName').textContent=player.name+' · '+badges[player.role]
 $('foundInfo').textContent=player.id+(player.ban?'\n'+player.ban:'')
 $('moderate').hidden=player.id===pilot.id||player.role==='developer'||(!isDeveloper()&&player.role==='admin')
 $('rolePilot').hidden=$('issueGear').hidden=!isDeveloper()
 $('rolePilot').textContent=player.role==='admin'?'Снять права админа':'Назначить админом'
 $('unblockPilot').hidden=!player.ban
 $('blockPilot').textContent=player.ban?'Изменить бан':'Заблокировать'
 $('banReason').value=''
}
function searchPilot(target){
 if(staffBusy)return
 displayTarget(null)
 runStaff(async()=>displayTarget(await rpc('find',{target})))
}
$('queryPilot').oninput=()=>{displayTarget(null);staffNote()}
$('queryPilot').onkeydown=e=>{if(e.key==='Enter')$('lookup').click()}
$('lookup').onclick=()=>searchPilot($('queryPilot').value.trim())
$('myself').onclick=()=>searchPilot(pilot.id)
$('duration').onchange=()=>{$('customMinutes').hidden=$('duration').value!=='custom';cancelStaff()}
$('banReason').oninput=$('customMinutes').oninput=cancelStaff
function moderatePilot(op,question,fields={}){
 const {id:target,name}=targetPilot
 confirmStaff(question+' · '+name+'?',async()=>{
  displayTarget(await rpc(op,{target,...fields}))
  staffNote('Изменения применены')
 })
}
$('blockPilot').onclick=()=>{
 const reason=$('banReason').value.trim(),custom=$('duration').value==='custom'
 const minutes=Number(custom?$('customMinutes').value:$('duration').value)
 if(!reason||!Number.isInteger(minutes)||minutes<(custom?1:0)||minutes>5256000)return staffNote('Укажи причину и срок блокировки')
 moderatePilot('ban','Заблокировать '+(minutes?'на '+minutes+' мин':'навсегда')+' за «'+reason+'»',{reason,minutes})
}
$('unblockPilot').onclick=()=>moderatePilot('unban','Снять блокировку')
$('rolePilot').onclick=()=>moderatePilot('role',$('rolePilot').textContent,{admin:targetPilot.role!=='admin'})
$('giftGun').replaceChildren(...guns.map((g,i)=>new Option(g.name,i)))
$('giftKind').onchange=()=>{
 const kind=$('giftKind').value
 $('qty').hidden=!['item','case'].includes(kind)
 $('giftGun').hidden=kind!=='finish'
 $('gift').replaceChildren(...({gun:guns,agent:skins,finish:gunFinishes,case:caseNames,item:consumables}[kind]).map((v,i)=>new Option(v.name||v,i)))
}
$('giftKind').onchange()
$('givePilot').onclick=()=>runStaff(async()=>{
 const kind=$('giftKind').value,index=Number($('gift').value),count=['item','case'].includes(kind)?Number($('qty').value):1
 const label=$('gift').selectedOptions[0].textContent
 const res=await rpc('grant',{target:targetPilot.id,kind,index,count,weapon:Number($('giftGun').value)})
 staffNote(res.player.name+' · '+label+' × '+count+(res.applied?' · выдано в игре':' · добавлено на склад'))
})
function staffButton(text,fn){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=fn
 return b
}
async function loadServers(){
 const data=await rpc('list')
 $('counts').textContent='Комнат '+data.servers.length+' · Онлайн '+data.players.length
 $('serverList').replaceChildren();$('pilotList').replaceChildren()
 for(const a of data.servers){
  const card=document.createElement('div'),desc=document.createElement('p'),row=document.createElement('div')
  row.className='row';card.className='serverCard'
  desc.textContent=a.title+' · '+format(a.code)+' · '+sectors[a.map].name+' · '+rules(a.mode).name+' · '+({over:'Финал',lobby:'Лобби',battle:'Бой'}[a.phase])+
   (a.locked?' · Закрыто':'')+'\nВедущий — '+a.owner+'\n'+a.players.map(p=>p.name+(p.bot?' (бот)':'')).join(', ')
  card.append(desc,row)
  row.append(staffButton('Код',()=>copy(a.code)))
  if(isDeveloper())for(const [action,label] of [[a.locked?'unlock':'lock',a.locked?'Открыть вход':'Запретить вход'],['restart','Перезапустить'],['close','Закрыть сервер']]){
   row.append(staffButton(label,()=>confirmStaff(label+' · '+format(a.code)+'?',async()=>{
    await rpc('server',{code:a.code,action});await loadServers()
   })))
  }
  $('serverList').append(card)
 }
 for(const p of data.players){
  const row=document.createElement('div');row.className='row'
  row.append(staffButton(p.name+' · '+badges[p.role]+' · '+(p.ping==null?'…':p.ping+' мс')+' · '+(p.room?format(p.room):'Меню'),()=>{staffTab('people');searchPilot(p.id)}))
  if(p.room&&p.role!=='developer'&&(isDeveloper()||p.role==='player')){
   row.append(staffButton('Отключить',()=>confirmStaff('Отключить от матча · '+p.name+'?',async()=>{
    await rpc('kick',{target:p.id});await loadServers()
   })))
  }
  const targets=data.servers.filter(a=>a.canMove&&a.code!==p.room)
  if(isDeveloper()&&targets.length){
   const select=document.createElement('select')
   select.setAttribute('aria-label','Перенести '+p.name)
   select.replaceChildren(...targets.map(a=>new Option(a.title+' · '+a.code.slice(-4),a.code)))
   row.append(select,staffButton('Перенести',()=>{
    const code=select.value
    confirmStaff('Перенести '+p.name+' в '+select.selectedOptions[0].textContent+'?',async()=>{
     await rpc('move',{target:p.id,code});await loadServers()
    })
   }))
  }
  $('pilotList').append(row)
 }
}
async function loadOrders(){
 const {count,rows}=await rpc('orders')
 if(!pilot)return
 pilot.pending=count;updateOrderCount()
 $('orderList').textContent=rows.length?'':'Заявок пока нет'
 for(const r of rows){
  const card=document.createElement('div'),desc=document.createElement('p')
  card.className='serverCard'
  const product=r.sku?r.title+' · '+r.sku:r.credits+' кр.'
  desc.textContent=(r.gameId?'ID '+r.gameId+' · ':'')+r.name+' · '+product+' · '+r.rub+' ₽\n'+r.player+'\n'+r.id+' · '+new Date(r.submitted).toLocaleString()+' · '+({pending:'Ожидает',credited:'Зачислено',rejected:'Отклонено'})[r.state]
  card.append(desc);$('orderList').append(card)
  if(r.state!=='pending'||r.player===pilot.id||r.sku&&(pilot.role!=='developer'||r.buyer===pilot.id))continue
  const label=document.createElement('input'),buttons=document.createElement('div')
  label.placeholder='Метка перевода';label.maxLength=48
  buttons.className='row'
  for(const approve of [true,false]){
   buttons.append(staffButton(approve?(r.sku?'Выдать':'Зачислить'):'Отклонить',()=>{
    const receipt=label.value
    confirmStaff((approve?'Поступление '+r.rub+' ₽ проверено. Выдать '+product:'Отклонить заявку')+' · '+r.name+' · '+r.id+'?',async()=>{
     await rpc('review',{order:r.id,approve,rub:r.rub,credits:r.credits,sku:r.sku,receipt})
     await loadOrders();staffNote('Заявка обработана')
    })
   }))
  }
  card.append(label,buttons)
 }
}
$('refreshOrders').onclick=()=>runStaff(loadOrders)
$('reloadList').onclick=()=>runStaff(loadServers)
$('forwardPoint').onclick=()=>{
 $('pointX').value=clamp(view.x+5*Math.sin(view.a),-71,71).toFixed(1)
 $('pointZ').value=clamp(view.z-5*Math.cos(view.a),-71,71).toFixed(1)
}
$('spawn').onclick=()=>runStaff(async()=>{
 const x=$('pointX').valueAsNumber,z=$('pointZ').valueAsNumber,roof=$('roof').checked
 if(!Number.isFinite(x)||!Number.isFinite(z))throw Error('Нужны обе координаты')
 await rpc('bot',{x,z,roof})
 staffNote('Бот на позиции · '+x+', '+z)
})
// Only remember requests here. The server or the verified match host grants them.
let powersPending43=false,powersRetry43=0,powersRound43='',powerPrefs43=null,powerOwner43=''
function preferences43(){
 if(!isDeveloper())return {}
 if(powerOwner43!==pilot.id||!powerPrefs43){
  powerOwner43=pilot.id
  powerPrefs43=read('devTools43.'+pilot.id,{})||{}
 }
 return powerPrefs43
}
function activeTools43(){
 return isDeveloper()&&!!(room?.managed||webArena&&(host||room?.runTools))&&state?.phase==='battle'&&!state.winner
}
function syncFlags(){
 const current=activeTools43()?me:preferences43()
 $('fly').checked=!!current?.flying;$('god').checked=!!current?.god;$('infinite').checked=!!current?.infinite
}
function restoreDeveloper43(now){
 if(!activeTools43()||!me?.hp||powersPending43||staffBusy)return
 if(powersRound43!==state.round){powersRound43=state.round;powersRetry43=0}
 if(now<powersRetry43)return
 const d=preferences43()
 if(!['god','infinite','flying'].some(k=>d[k]===true&&!me[k]))return
 powersPending43=true;powersRetry43=now+8000
 const round=state.round
 rpc('tools',{god:!!d.god,flying:!!d.flying,infinite:!!d.infinite}).then(()=>{
  if(round===state?.round&&$('staff').open&&!$('testing').hidden){
   $('testState').textContent='Применено · сохранённые настройки разработчика'
   syncFlags()
  }
 }).catch(e=>{if(round===state?.round)$('testState').textContent=e.message})
 .finally(()=>{powersPending43=false})
}
for(const id of ['fly','god','infinite'])$(id).onchange=()=>runStaff(async()=>{
 if(!isDeveloper())return
 const fields={flying:$('fly').checked,god:$('god').checked,infinite:$('infinite').checked}
 const controls=['fly','god','infinite'].map($),owner=pilot.id
 controls.forEach(c=>c.disabled=true)
 try{
  const active=activeTools43()
  if(active)await rpc('tools',fields)
  if(!isDeveloper()||owner!==pilot.id)return
  powerPrefs43=fields;powerOwner43=owner;powersRetry43=performance.now()+2400
  save('devTools43.'+owner,fields)
  $('testState').textContent=active?'Применено и сохранено. Матч не учитывается в статистике.':'Сохранено. Включится при старте матча.'
 }catch(e){syncFlags();$('testState').textContent=e.message}
 finally{controls.forEach(c=>c.disabled=false)}
})
function staffTab(tab){
 if(!isDeveloper())return
 if(directoryEmbedded)closeDirectory()
 cancelStaff();staffNote()
 for(const b of $('staffTabs').children){
  const key=b.dataset.pane
  b.hidden=key==='testing'&&!isDeveloper()||!!webArena&&['servers','orders'].includes(key)
  b.setAttribute('aria-pressed',String(tab===key));$(key).hidden=tab!==key
 }
 if(tab==='management')openDirectory(true)
 if(tab==='orders')runStaff(loadOrders)
 if(tab==='servers')runStaff(loadServers)
 if(tab==='testing'){
  const available=activeTools43()
  $('testFields').hidden=false
  $('spawn').disabled=$('forwardPoint').disabled=!available
  $('testState').textContent=available?'При использовании инструментов матч не учитывается в статистике.'+(state.players.filter(p=>p.bot).length>=16?' Новый бот заменит одного из дронов.':''):'Выбери функции заранее. Они включатся в следующем бою. Ботов можно добавлять во время матча.'
  syncFlags();$('forwardPoint').onclick()
 }
 $('staff').scrollTop=0
}
for(const tab of $('staffTabs').children)tab.onclick=()=>staffTab(tab.dataset.pane)
function openStaff(tab='management'){
 if(!isDeveloper())return pilot?.role==='admin'?openDirectory():undefined
 $('staffTitle').textContent=isDeveloper()?'Панель разработчика':'Модерация'
 displayTarget(null);$('queryPilot').value=''
 show('staff');staffTab(tab)
}
$('staff').addEventListener('close',()=>{if(directoryEmbedded)closeDirectory();cancelStaff();displayTarget(null);$('serverList').replaceChildren();$('pilotList').replaceChildren()})
$('bagStaff').onclick=$('openStaff').onclick=$('roomStaff').onclick=()=>openStaff()
$('labTools').onclick=()=>openStaff('testing')
$('early').onclick=()=>{
 if(!isDeveloper())return
 $('experiments').replaceChildren()
 for(const key of pilot.early){
  if(!modes[key]?.experimental)continue
  const p=document.createElement('p')
  p.textContent=rules(key).info
  $('experiments').append(p,staffButton(rules(key).name+' · С ботами',()=>{selectMode(key);enter('solo')}),staffButton(rules(key).name+' · Пустая арена',async()=>{
   selectMode(key);await enter('host')
   if(room?.managed&&ownsRoom()&&state?.mode===key)start()
  }))
 }
 show('labPanel')
}

// A seat identifies a connection, never an account. Resolve it through the
// authenticated transport and bind each confirmation to the selected UID.
function canModerate(){return !!pilot&&['admin','developer'].includes(pilot.role)}
const userRows=new Map()
let rosterWatch,rosterTimer,rosterEpoch=0,penalty,rosterKey='',rosterLoading=false,directoryEmbedded=false
const directoryDialog=$('playerDirectory')
const directoryActive=()=>directoryEmbedded?$('staff').open&&!$('management').hidden:directoryDialog.open
function closeDirectory(){
 if(!webArena&&rosterTimer&&socket?.readyState===1)rpc('closeDirectory').catch(()=>{})
 clearInterval(rosterTimer);rosterTimer=null
 rosterEpoch++;rosterWatch?.();rosterWatch=null
 userRows.clear();penalty=null;rosterKey='';rosterLoading=false;directoryEmbedded=false
 $('rosterRows').replaceChildren();$('reviewPenalty').hidden=true
 for(const id of ['nameFilter','penaltyWhy','penaltyCustom'])$(id).value=''
 for(const id of ['rosterStatus','rosterSummary','penaltyWho'])$(id).textContent=''
}
directoryDialog.addEventListener('close',()=>{if(!directoryEmbedded&&!directoryDialog.open)closeDirectory()})
function operationLabel(op,row){
 if(op==='role')return row.role==='admin'?'Забрать админку':'Выдать админку'
 return {kick:'Кикнуть',ban:'Забанить',unban:'Разбанить'}[op]
}
function availableActions(row){
 if(!canModerate()||row.me||row.bot||!row.id||row.id===pilot.id||row.role==='developer')return []
 if(row.temporary)return isDeveloper()&&room?.guest43&&row.ticket===room.ticket?['kick']:[]
 if(!isDeveloper()&&row.role!=='player')return []
 const ops=[]
 if(row.ticket&&!row.ban)ops.push('kick')
 if(isDeveloper())ops.push('role')
 if(!row.ban)ops.push('ban')
 else if(isDeveloper())ops.push('unban')
 return ops
}
function preparePenalty(row,op){
 if(!availableActions(row).includes(op))return
 penalty={target:row.id,ticket:row.ticket,op,role:row.role,temporary:!!row.temporary}
 const why=op==='kick'||op==='ban',label=operationLabel(op,row)
 $('rosterStatus').textContent=''
 $('penaltyWho').textContent=[label+(op==='ban'&&!isDeveloper()?' навсегда':''),row.name,isDeveloper()&&row.email||row.gameId||row.id].join(' · ')
 $('penaltyWhy').hidden=!why;$('penaltyWhy').value=''
 $('penaltyDuration').hidden=op!=='ban'||!isDeveloper()
 $('penaltyMinutes').value='0';$('penaltyCustom').hidden=true;$('penaltyCustom').value=''
 $('penaltyAccept').textContent=label;$('penaltyAccept').classList.toggle('danger',why)
 $('reviewPenalty').hidden=false
 if(why)$('penaltyWhy').focus()
 $('reviewPenalty').scrollIntoView({block:'nearest'})
}
$('penaltyMinutes').onchange=()=>{$('penaltyCustom').hidden=$('penaltyMinutes').value!=='custom'}
$('penaltyCancel').onclick=()=>{penalty=null;$('reviewPenalty').hidden=true}
$('penaltyAccept').onclick=async()=>{
 if(!penalty||!canModerate()||!directoryActive())return
 const {target,ticket,op,role}=penalty,reason=$('penaltyWhy').value.trim()
 const custom=$('penaltyMinutes').value==='custom'
 const minutes=op==='ban'&&isDeveloper()?Number(custom?$('penaltyCustom').value:$('penaltyMinutes').value):0
 const seat=penalty.temporary&&target.slice(6)
 const guest=seat&&room?.guest43&&room.ticket===ticket&&state?.players.find(p=>p.id===seat&&!p.bot&&p.id!==clientId)
 const status=$('rosterStatus'),current=penalty.temporary?(guest&&{id:target,temporary:true,ticket,role:guest.badge||'player'}):userRows.get(target)
 if(!current||!availableActions(current).includes(op)||current.role!==role||op==='kick'&&ticket!==current.ticket){
  $('penaltyCancel').click();status.textContent='Статус игрока изменился. Выбери его снова.';return
 }
 if(['kick','ban'].includes(op)&&!reason){status.textContent='Укажи причину';return}
 if(!Number.isInteger(minutes)||minutes<(custom?1:0)||minutes>5256000){status.textContent='Укажи срок от 1 до 5 256 000 минут';return}
 const epoch=rosterEpoch,admin=role!=='admin'
 $('penaltyAccept').disabled=true
 try{
  const result=seat?await room.guestKick(seat):await rpc(op,{target,ticket,reason,minutes,permanent:minutes===0,admin,expectedAdmin:!admin})
  if(epoch!==rosterEpoch)return
  $('penaltyCancel').click()
  status.textContent={kick:'Игрок отключён от комнаты',ban:minutes?'Бан на '+minutes+' мин':'Аккаунт заблокирован бессрочно',
   unban:'Блокировка снята',role:admin?'Права администратора выданы':'Права администратора сняты'}[op]
  const item=userRows.get(target)
  if(item){
   if(!webArena)Object.assign(item,result)
   if(op==='kick'&&item.ticket===ticket)Object.assign(item,{phase:'menu',ticket:null})
   if(op==='ban'&&!isDeveloper())item.ban=reason
  }
  drawDirectory()
 }catch(e){if(epoch===rosterEpoch)status.textContent=e.code==='permission-denied'?'Недостаточно прав для этого аккаунта':e.message}
 finally{$('penaltyAccept').disabled=false}
}
function directoryRow(row){
 const box=document.createElement('article'),label=document.createElement('div')
 label.textContent=row.name
 if(row.role==='developer'||row.role==='admin'){
  const badge=document.createElement('span')
  badge.className='rank '+row.role;badge.textContent=badges[row.role];label.append(' ',badge)
 }
 const self=row.me||row.id===pilot?.id&&!!pilot
 const info=(text,css='')=>{const el=document.createElement('small');el.className=css;el.textContent=text;label.append(el)}
 const phase=row.phase==='battle'?'В матче':row.phase==='lobby'?'В лобби':'В сети'
 const until=row.banEnd&&row.banEnd<Number.MAX_SAFE_INTEGER?'до '+new Date(row.banEnd).toLocaleString('ru-RU'):'навсегда'
 const status=row.bot?'Бот':row.ban?'Забанен '+until:row.online?phase:'Не в сети'
 info([self?'Вы':'',status,canModerate()&&row.id?'ID '+(row.gameId||row.id):''].filter(Boolean).join(' · '),row.ban?'restricted':row.online?'connected':'')
 if(isDeveloper()&&row.email)info(row.email)
 if(isDeveloper()&&row.ban)info(row.ban,'restricted')
 const icon=document.createElement('img')
 icon.alt='';icon.src=portrait(Number.isInteger(row.avatar)?row.avatar:0)
 box.append(icon,label)
 const actions=document.createElement('div')
 actions.className='rosterActions'
 for(const op of availableActions(row)){
  const button=staffButton(operationLabel(op,row),()=>preparePenalty(row,op))
  button.dataset.op=op;button.classList.toggle('danger',op==='ban')
  actions.append(button)
 }
 if(actions.childElementCount)box.append(actions)
 return box
}
function drawDirectory(){
 if(!directoryActive())return
 const scope=$('searchScope').value,filter=$('nameFilter').value.trim().toLocaleLowerCase('ru')
 const staff=canModerate(),list=[]
 const bySeat=new Map()
 for(const r of userRows.values()){
  if(r.seen&&Date.now()-r.seen>152000)Object.assign(r,{online:false,seat:null,ticket:null,phase:'offline'})
  if(r.banEnd&&r.banEnd<=Date.now())r.ban=null
  if(r.seat&&(room?.managed||room?.guest43&&r.ticket===room.ticket))bySeat.set(r.seat,r)
 }
 if(scope==='match'){
  for(const p of state?.players||[]){
   const uid=room?.accountFor?.(p.id),account=uid?userRows.get(uid):bySeat.get(p.id)
   const temporary=!account&&!!room?.guest43&&!!room.ticket&&isDeveloper()&&!p.bot&&p.id!==clientId
   list.push({...account,temporary,id:temporary?'guest:'+p.id:account?.id,role:account?.role||p.badge||'player',name:p.name,bot:p.bot,online:true,
    me:p.id===clientId,phase:state.phase,ticket:temporary?room.ticket:account?.ticket===room?.ticket||room?.managed?account?.ticket:null})
  }
 }else if(staff)for(const r of userRows.values())if(scope!=='online'||r.online&&!r.ban)list.push(r)
 const rows=list.filter(p=>[p.name,isDeveloper()&&p.email,staff&&p.gameId,staff&&p.id].some(x=>x&&String(x).toLocaleLowerCase('ru').includes(filter)))
 rows.sort((a,b)=>Number(!!b.online)-Number(!!a.online)||a.name.localeCompare(b.name,'ru'))
 const sig=JSON.stringify([staff,scope,filter,rosterLoading,rows],(k,v)=>k==='seen'||k==='ping'?undefined:v)
 if(sig===rosterKey)return
 rosterKey=sig;$('rosterRows').replaceChildren()
 $('rosterSummary').textContent='Найдено '+rows.length+' из '+list.length+(rosterLoading?' · обновляем…':'')
 let offset=0
 function more(){
  for(const row of rows.slice(offset,offset+60))$('rosterRows').append(directoryRow(row))
  offset+=60
  if(offset<rows.length){
   const b=staffButton('Ещё игроки',()=>{b.remove();more()})
   $('rosterRows').append(b)
  }
 }
 more()
}
function ingestRoster(rows){
 for(const r of rows){
  if(r.removed)userRows.delete(r.id)
  else userRows.set(r.id,{...r,name:String(r.name||'Пилот')})
 }
 drawDirectory()
}
async function loadDirectory(){
 if(!canModerate()||rosterLoading)return
 const epoch=rosterEpoch
 rosterLoading=true
 try{
  if(webArena){
   rosterWatch=webArena.watchDirectory(rows=>{if(epoch===rosterEpoch)ingestRoster(rows)},()=>{
    if(epoch===rosterEpoch)$('rosterStatus').textContent='Список недоступен. Проверь подключение и права аккаунта.'
   })
   return
  }
  let after=null
  do{
   const page=await rpc('directory',{after})
   if(epoch!==rosterEpoch||!canModerate())return
   ingestRoster(page.players);after=page.after
  }while(after)
 }catch(e){if(epoch===rosterEpoch)$('rosterStatus').textContent=e.message}
 finally{if(epoch===rosterEpoch){rosterLoading=false;drawDirectory()}}
}
function openDirectory(embedded=false){
 closeDirectory()
 directoryEmbedded=embedded===true&&isDeveloper()
 const content=$('rosterContent')
 const container=directoryEmbedded?$('management'):directoryDialog.firstElementChild
 container.append(content)
 $('nameFilter').placeholder=isDeveloper()?'Ник, email или ID':'Поиск по нику'
 $('nameFilter').setAttribute('aria-label',$('nameFilter').placeholder)
 $('searchScope').hidden=!canModerate()
 $('searchScope').options[0].disabled=!state
 $('searchScope').value=state&&!directoryEmbedded?'match':'all'
 if(!directoryEmbedded)show('playerDirectory')
 drawDirectory();loadDirectory()
 const epoch=rosterEpoch
 let last=performance.now()
 rosterTimer=setInterval(()=>{
  if(!directoryActive())return
  if(!webArena&&canModerate()&&performance.now()-last>5000){
   last=performance.now()
   rpc('list').then(data=>{
    if(epoch!==rosterEpoch)return
    for(const r of userRows.values())Object.assign(r,{online:false,ticket:null,seat:null,phase:'offline'})
    ingestRoster(data.players)
   }).catch(()=>{})
  }
  drawDirectory()
 },650)
}
$('nameFilter').oninput=$('searchScope').onchange=()=>{$('penaltyCancel').click();$('rosterStatus').textContent='';drawDirectory()}
$('homeRoster').onclick=()=>isDeveloper()?openStaff():openDirectory()
$('matchRoster').onclick=$('bagRoster').onclick=()=>openDirectory()
