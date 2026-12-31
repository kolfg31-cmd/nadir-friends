let socialBus=null,connecting=null
let address=read('invite',randomCode()),friends=read('friends',[])
save('invite',address)
const online=new Map(),pending=new Map(),links=new Map()
let request=null,joinRequest=null
$('invite').textContent=format(address);$('invite').onclick=()=>copy(address)
let contactsEpoch=0
function switchContacts(data){
 const account=data&&!data.guest&&!webArena?data:null
 const next=account?.invite||read('invite',address)
 if(address===next)return
 contactsEpoch++;socialBus?.close();socialBus=connecting=request=joinRequest=null
 online.clear();links.clear();pending.clear()
 address=next;friends=account?account.friends:read('friends',[])
 $('invite').textContent=format(address);$('peer').value=$('friendMsg').textContent=''
 displayFriends()
 if(friends.length||$('social').open)socialConnect().catch(()=>{})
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
async function friendPacket(data){
 if(!/^[A-HJ-NP-Z2-9]{16}$/.test(data.peer)||data.peer===address)return
 if(data.kind==='request'&&/^[A-HJ-NP-Z2-9]{24}$/.test(data.secret)&&pending.size<20){
  if(friends.some(f=>f.peer===data.peer))return
  pending.set(data.peer,data);displayFriends()
 }else if(data.kind==='accept'&&request&&request.peer===data.peer&&request.secret===data.secret){
  request=null;await addFriend(data.peer,data.name,data.secret);$('friendMsg').textContent='Запрос принят'
 }
}
async function socialConnect(){
 if(socialBus)return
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
 show('social');displayFriends();$('friendMsg').textContent='Подключение…'
 try{await socialConnect();$('friendMsg').textContent='';broadcastStatus()}
 catch(e){$('friendMsg').textContent=e.message}
}
$('friends').onclick=$('roomFriends').onclick=showSocial
$('add').onclick=async()=>{
 const peer=codeOf($('peer').value)
 if(peer===address||!/^[A-HJ-NP-Z2-9]{16}$/.test(peer)||friends.some(f=>f.peer===peer))return $('friendMsg').textContent='Проверь код друга'
 try{
  await socialConnect()
  request={peer,secret:randomCode(24)}
  await socialBus.send(await channel('request/'+peer),{kind:'request',name:nick,peer:address,secret:request.secret})
  $('friendMsg').textContent='Запрос отправлен. Друг должен быть в игре.'
 }catch(e){$('friendMsg').textContent=e.message}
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
 if(!$('social').open)return
 const area=$('contacts');area.replaceChildren()
 function row(name,title,fn,remove){
  const line=document.createElement('div'),label=document.createElement('span')
  line.className='row';label.textContent=name;line.append(label)
  for(const [text,handler] of [[title,fn],['×',remove]]){
   if(!handler)continue
   const b=document.createElement('button');b.textContent=text;b.style.flex='0 0 auto';b.onclick=handler;line.append(b)
  }
  area.append(line)
 }
 for(const [peer,data] of pending){
  row(clean(data.name).slice(0,16)+' · '+peer.slice(-4),'Принять',async()=>{
   pending.delete(peer)
   await socialBus.send(await channel('request/'+peer),{kind:'accept',name:nick,peer:address,secret:data.secret})
   await addFriend(peer,data.name,data.secret)
  },()=>{pending.delete(peer);displayFriends()})
 }
 for(const friend of friends){
  const p=online.get(friend),active=p&&Date.now()-p.stamp<23000
  const allowed=active&&p.allowed&&!room&&!solo
  row(friend.name+' · '+(active?clean(p.where).slice(0,24):'Не в сети'),'Войти',allowed?()=>{
   joinRequest={friend,token:randomCode(),expiry:Date.now()+8000}
   socialBus.send(links.get(friend),{kind:'ask',token:joinRequest.token})
   $('friendMsg').textContent='Запрос входа отправлен'
  }:null,()=>removeFriend(friend))
 }
 if(!area.children.length)area.textContent='Список пока пуст'
}
setInterval(()=>{broadcastStatus();displayFriends()},7000)
if(friends.length)socialConnect().catch(()=>{})
