let socialBus=null,connecting=null
let address=read('invite',randomCode()),friends=read('friends',[])
save('invite',address)
const online=new Map(),pending=new Map(),links=new Map()
let joinRequest=null
$('invite').textContent=format(address);$('invite').onclick=()=>address&&copy(address)
let contactsEpoch=0
let cloudContacts=null,contactUid='',cloudLinks=new Map(),cardsById=new Map(),pendingCount=0
const outgoingRequests=new Map()
function switchContacts(data){
 const uid=webArena&&data&&!data.guest?data.id:''
 const account=data&&!data.guest&&!webArena?data:null
 const next=account?.invite||read('invite',address)
 if(uid===contactUid&&(uid||address===next))return
 contactsEpoch++;cloudContacts?.close();cloudContacts=null;contactUid=uid
 socialBus?.close();socialBus=connecting=joinRequest=null
 online.clear();links.clear();pending.clear();outgoingRequests.clear()
 cloudLinks=new Map();cardsById=new Map();pendingCount=0
 address=uid?'':next;friends=uid?[]:account?account.friends:read('friends',[])
 $('invite').textContent=uid?'…':format(address);$('peer').value=$('friendMsg').textContent=''
 displayFriends()
 if(uid){
  const epoch=contactsEpoch
  cloudContacts=webArena.watchContacts(session,next,(code,records,cards)=>{
   if(epoch!==contactsEpoch)return
   address=code;cloudLinks=records;cardsById=cards
   $('invite').textContent=format(code);displayFriends()
  },err=>{if(epoch===contactsEpoch)$('friendMsg').textContent='Друзья недоступны · '+err.message})
 }else if(friends.length||$('social').open)socialConnect().catch(()=>{})
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)cloudContacts?.presence(true)})
async function friendTask(fn,success='',button){
 const epoch=contactsEpoch
 if(button)button.disabled=true
 $('friendMsg').textContent='Подключение…'
 try{await fn();if(epoch===contactsEpoch)$('friendMsg').textContent=success}
 catch(e){if(epoch===contactsEpoch)$('friendMsg').textContent=e.message}
 finally{if(button)button.disabled=false}
}
function storeFriends(){
 if(!pilot||pilot.guest||webArena)save('friends',friends)
 else rpc('contacts',{friends}).catch(e=>{$('friendMsg').textContent=e.message;tip(e.message)})
 displayFriends()
}
function ownStatus(){
 return {version:pilot&&!webArena?3.4:3.0,name:nick,where:room?(state?.phase==='battle'?'В бою':'В лобби'):solo?'Тренируется':'В меню',allowed:!!room&&((host&&!room.managed)||!!state?.friends)&&$('allow').checked&&!state?.winner}
}
function broadcastStatus(){
 if(cloudContacts)return cloudContacts.presence()
 if(!socialBus?.ready())return
 for(const ch of links.values())socialBus.send(ch,{kind:'presence',...ownStatus()})
}
async function track(friend){
 const epoch=contactsEpoch,bus=socialBus
 const ch=await channel('pair/'+friend.secret)
 if(epoch!==contactsEpoch||!bus)return
 await bus.listen(ch,data=>{
  if(!friends.includes(friend))return
  if(data.kind==='presence'){
   const first=!online.has(friend)
   online.set(friend,{...data,...(data.version===(pilot&&!webArena?3.4:3.0)?{}:{where:'Другая версия',allowed:false}),stamp:Date.now()})
   friend.name=clean(data.name).slice(0,16)
   if(first)socialBus.send(ch,{kind:'presence',...ownStatus()})
  }
  if(data.kind==='ask'&&ownStatus().allowed)socialBus.send(ch,{kind:'enter',token:data.token,code:room.code})
  if(data.kind==='enter'&&joinRequest?.friend===friend&&data.token===joinRequest.token&&Date.now()<joinRequest.expiry){
   joinRequest=null;enter('guest',data.code)
  }
  if(data.kind==='remove')removeFriend(friend,false)
  displayFriends()
 })
 if(epoch!==contactsEpoch)return
 links.set(friend,ch)
 socialBus.send(ch,{kind:'presence',...ownStatus()})
}
async function addFriend(peer,name,secret){
 if(friends.length>=100){$('friendMsg').textContent='Максимум 100 друзей';return}
 if(friends.some(f=>f.peer===peer))return
 const friend={peer,name:clean(name).slice(0,16),secret}
 friends.push(friend);storeFriends();await track(friend)
}
async function notifyPeer(peer,kind,secret){
 const bus=socialBus,who=address,ch=await channel('request/'+peer)
 if(bus&&bus===socialBus)await bus.send(ch,{kind,name:nick,peer:who,secret})
}
async function friendPacket(data){
 const {peer,secret,kind}=data
 if(!/^[A-HJ-NP-Z2-9]{16}$/.test(peer)||peer===address||!/^[A-HJ-NP-Z2-9]{24}$/.test(secret))return
 if(kind==='request'){
  const seen=friends.find(f=>f.peer===peer)
  if(seen)return seen.secret===secret&&notifyPeer(peer,'accept',secret)
  if(pending.size<20)pending.set(peer,data)
 }else if(kind==='cancel'&&pending.get(peer)?.secret===secret)pending.delete(peer)
 else if((kind==='accept'||kind==='reject')&&outgoingRequests.get(peer)?.secret===secret){
  outgoingRequests.delete(peer)
  if(kind==='accept'){await addFriend(peer,data.name,secret);$('friendMsg').textContent='Запрос принят'}
  else $('friendMsg').textContent='Заявка отклонена'
 }
 displayFriends()
}
async function socialConnect(){
 if(cloudContacts||socialBus)return
 if(connecting)return connecting
 const epoch=contactsEpoch
 connecting=(async()=>{
  try{
   const bus=await connectServer(0)
   if(epoch!==contactsEpoch){bus.close();return}
   socialBus=bus
   await bus.listen(await channel('request/'+address),data=>{if(epoch===contactsEpoch)friendPacket(data).catch(()=>{})})
   for(const f of friends){if(epoch!==contactsEpoch)return;await track(f)}
  }catch(e){if(epoch===contactsEpoch){socialBus?.close();socialBus=null;throw e}}
  finally{if(epoch===contactsEpoch)connecting=null}
 })()
 return connecting
}
async function showSocial(){
 show('social');displayFriends();if(cloudContacts)return;$('friendMsg').textContent='Подключение…'
 try{await socialConnect();$('friendMsg').textContent='';broadcastStatus()}
 catch(e){$('friendMsg').textContent=e.message}
}
$('friends').onclick=$('roomFriends').onclick=showSocial
$('add').onclick=async()=>{
 const peer=codeOf($('peer').value)
 if(peer===address||!/^[A-HJ-NP-Z2-9]{16}$/.test(peer)||friends.some(f=>f.peer===peer))return $('friendMsg').textContent='Проверь код друга'
 return friendTask(async()=>{
  if(cloudContacts)await cloudContacts.send(peer)
  else{
   await socialConnect()
   if(cloudContacts||pending.has(peer)||outgoingRequests.has(peer))throw Error('Проверь список заявок')
   const data={secret:randomCode(24),until:Date.now()+120000}
   outgoingRequests.set(peer,data);displayFriends()
   await notifyPeer(peer,'request',data.secret)
  }
  $('peer').value=''
 },cloudContacts?'Заявка отправлена':'Заявка отправлена. Другу нужно открыть «Друзья» в течение двух минут.',$('add'))
}
function removeFriend(f,send=true){
 const ch=links.get(f)
 if(ch&&socialBus){
  if(send)socialBus.send(ch,{kind:'remove'})
  socialBus.forget(ch)
 }
 online.delete(f);links.delete(f);friends.splice(friends.indexOf(f),1);storeFriends()
}
function displayFriends(){
 const records=[...cloudLinks.values()]
 const incoming=records.filter(r=>!r.accepted&&r.to===contactUid),outgoing=records.filter(r=>!r.accepted&&r.from===contactUid)
 const accepted=records.filter(r=>r.accepted)
 const count=incoming.length+pending.size
 for(const id of ['friends','roomFriends','party']){
  if(count)$(id).dataset.count=String(count)
  else delete $(id).dataset.count
 }
 if(count>pendingCount&&!$('social').open)tip('Заявки в друзья · '+count)
 pendingCount=count
 if(!$('social').open)return
 const area=$('contacts');area.replaceChildren()
 function heading(title,n){
  const h=document.createElement('div')
  h.className='contactTitle';h.textContent=title+' · '+n;area.append(h)
 }
 function row(name,sub,...actions){
  const line=document.createElement('div'),label=document.createElement('span'),desc=document.createElement('small')
  line.className='row';label.textContent=name;desc.textContent=sub;label.append(desc);line.append(label)
  for(const [text,fn,ok] of actions){
   if(!fn)continue
   const b=document.createElement('button');b.textContent=text;b.type='button';b.dataset.friend=text
   if(text==='Принять'||text==='Войти')b.className='positive'
   b.onclick=()=>friendTask(fn,ok,b);line.append(b)
  }
  area.append(line)
 }
 heading('Входящие заявки',count)
 for(const r of incoming)row(r.name,format(r.fromCode),['Принять',()=>cloudContacts.respond(r,true),'Друг добавлен'],['Отклонить',()=>cloudContacts.respond(r,false),'Заявка отклонена'])
 for(const [peer,data] of pending){
  row(clean(data.name).slice(0,16),format(peer),['Принять',async()=>{
   await notifyPeer(peer,'accept',data.secret);pending.delete(peer);outgoingRequests.delete(peer)
   await addFriend(peer,data.name,data.secret)
  },'Друг добавлен'],['Отклонить',async()=>{await notifyPeer(peer,'reject',data.secret);pending.delete(peer);displayFriends()}])
 }
 heading('Отправленные',outgoing.length+outgoingRequests.size)
 for(const r of outgoing)row(format(r.toCode),'Ждём ответа',['Отменить',()=>cloudContacts.respond(r,false),'Заявка отменена'])
 for(const [peer,data] of outgoingRequests)row(format(peer),'Ждём ответа',['Отменить',async()=>{await notifyPeer(peer,'cancel',data.secret);outgoingRequests.delete(peer);displayFriends()}])
 heading('Мои друзья',accepted.length+friends.length)
 for(const r of accepted){
  const sent=r.from===contactUid,other=sent?r.to:r.from,p=cardsById.get(other)
  const active=p&&Date.now()-p.seen<152000&&p.phase!=='Не в сети'
  const allowed=active&&p.join&&!room&&!solo&&!state
  row(p?.name||format(sent?r.toCode:r.fromCode),active?p.phase+(p.join?'':/^В (лобби|бою)$/.test(p.phase)?' · вход закрыт':''):'Не в сети',['Войти',allowed?()=>cloudContacts.join(other):null],['Удалить',()=>cloudContacts.respond(r,false),'Друг удалён'])
 }
 for(const friend of friends){
  const p=online.get(friend),active=p&&Date.now()-p.stamp<23000
  row(friend.name,active?clean(p.where).slice(0,24):'Не в сети',['Войти',active&&p.allowed&&!room&&!solo?()=>{
   joinRequest={friend,token:randomCode(),expiry:Date.now()+8000}
   return socialBus.send(links.get(friend),{kind:'ask',token:joinRequest.token})
  }:null,'Запрос входа отправлен'],['Удалить',()=>removeFriend(friend)])
 }
}
setInterval(()=>{
 broadcastStatus()
 for(const [peer,data] of outgoingRequests){
  if(data.until<Date.now())outgoingRequests.delete(peer)
  else notifyPeer(peer,'request',data.secret).catch(()=>{})
 }
 if($('social').open&&!$('contacts').matches(':focus-within,:active'))displayFriends()
},7000)
if(friends.length||!webArena)socialConnect().catch(()=>{})
