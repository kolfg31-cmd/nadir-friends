// Preview models share the geometry and materials used in matches. No continuous render loop.
{
 const canvas=$('previewCanvas'),panel=$('wardrobe'),weapons=$('model34'),root=new T.Group()
 const studio=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.01,30),agents=[]
 let renderer,agent=true,choice=0,yaw,pitch,scale,size,drag,busy=false
 const current=()=>agent?skin:finishes[weapons.selectedIndex]
 const wear=$('styleQuality')
 const code=(i,q)=>(agent?'agent':'finish')+'-'+i+'-q'+q
 const owned=(i,q)=>i===0||!!pilot?.inventory?.variants?.includes(code(i,q))
 const unlocked=i=>owned(i,Number(wear.value))
 const equipped=()=>agent?(pilot?.agentQuality??4):(pilot?.finishQuality?.[weapons.selectedIndex]??4)
 const selected=()=>current()===choice&&(!choice||equipped()===Number(wear.value))
 function access(){
  const allowed=unlocked(choice)
  $('equip34').disabled=!allowed||selected()||busy
  $('equip34').textContent=!allowed?'Закрыто':selected()?'Выбрано':'Применить'
  $('shop34').hidden=allowed||!pilot?.store
  $('wardrobeMessage').textContent=allowed?(selected()?'Выбрано · ':'Сейчас · ')+label(current()):
   !pilot||pilot.guest?'Предпросмотр. Для покупки нужен аккаунт Firebase.':pilot.store?'Доступно в магазине':'Предпросмотр. Магазин пока отключён.'
 }
 $('shop34').onclick=()=>copyShop(code(choice,Number(wear.value)))
 const label=i=>agent?skins[i]:gunFinishes[i].name
 const light=(color,power,x,y,z)=>{
  const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);studio.add(l)
 }
 studio.add(root,new T.HemisphereLight(0xdbf8ff,0xa0bdd7,1.3))
 light(0xffeed9,2,4,5,4);light(0x61dfff,3,-4,2,-3)
 lens.position.z=8
 weapons.replaceChildren(...guns.map((g,i)=>new Option(g.name,i)))
 function draw(){
  if(!panel.open||!size)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  if(!renderer){
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
   renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
  }
  renderer.setSize(w,h,false)
  const aspect=w/h,span=.66*Math.max(size.y,size.x/aspect,size.z/aspect)/scale
  lens.left=-span*aspect;lens.right=span*aspect;lens.top=span;lens.bottom=-span;lens.updateProjectionMatrix()
  root.rotation.set(pitch,yaw,0)
  renderer.render(studio,lens)
 }
 function viewDefault(){yaw=agent?Math.PI-.42:Math.PI*.56;pitch=.12;scale=1;draw()}
 function select(i,keep=false){
  const q=keep?Number(wear.value):i===current()?equipped():[4,3,2,1,0].find(v=>owned(i,v))??4
  wear.replaceChildren(...qualityNames.map((name,j)=>new Option((owned(i,j)?'':'🔒 ')+name,j)))
  wear.value=String(q);wear.hidden=i===0
  choice=i
  root.clear()
  if(agent){
   const idx=i*5+q
   if(!agents[idx]){
    const suit=trooper(0,i,-1,new T.Group(),q)
    showroom(suit)
    agents[idx]=suit.root
   }
   root.add(agents[idx]);size=new T.Vector3(.83,1.84,.77)
  }else{
   const model=gunModel(weapons.selectedIndex,i,q).clone()
   model.visible=true
   const box=new T.Box3().setFromObject(model)
   model.position.sub(box.getCenter(new T.Vector3()))
   size=box.getSize(new T.Vector3())
   root.add(model)
  }
  Array.from($('variants').children).forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  $('previewName').textContent=label(i)
  Array.from($('variants').children).forEach((el,j)=>{el.lastChild.textContent=([0,1,2,3,4].some(v=>owned(j,v))?'':'🔒 ')+label(j)})
  access()
  draw()
 }
 function tab(isAgent){
  agent=isAgent
  $('agents34').setAttribute('aria-pressed',String(agent))
  $('weapons34').setAttribute('aria-pressed',String(!agent))
  weapons.hidden=agent
  $('variants').replaceChildren()
  ;(agent?agentSuits:gunFinishes).forEach((style,i)=>{
   const b=document.createElement('button'),stripe=document.createElement('i')
   const color=n=>'#'+new T.Color(n).getHexString()
   stripe.style.background='linear-gradient(115deg,'+color(style.metal)+' 0 46%,'+color(style.ivory)+' 46% 70%,'+style.trim+' 70%)'
   b.append(stripe,(unlocked(i)?'':'🔒 ')+label(i));b.onclick=()=>select(i)
   $('variants').append(b)
  })
  viewDefault();select(current())
 }
 wear.onchange=()=>select(choice,true)
 $('equip34').onclick=async()=>{
  if(busy||!unlocked(choice))return
  const weapon=weapons.selectedIndex,index=choice,kind=agent?'agent':'weapon'
  busy=true;$('equip34').disabled=true
  try{
   if(pilot)applyPilot(await rpc('style',{kind,weapon,index,quality:Number(wear.value)}))
   else if(agent){setSkin(index);save('skin',skin)}
   else{finishes[weapon]=index;save('finishes',finishes)}
   if(host){
    const player=players.find(p=>p.id===clientId)
    if(player){player.skin=skin;player.finishes=finishes;if(webArena&&pilot)webArena.equip(player,pilot)}
   }else if(room&&!room.managed)sendFrame()
   $('wardrobeMessage').textContent='Сохранено · '+label(current())
  }catch(e){$('wardrobeMessage').textContent=e.message}
  finally{busy=false;access()}
 }
 const resize=n=>{scale=clamp(scale*n,.55,2.4);draw()}
 $('near34').onclick=()=>resize(1.2);$('far34').onclick=()=>resize(1/1.2)
 $('home34').onclick=viewDefault
 canvas.onwheel=e=>{e.preventDefault();resize(e.deltaY<0?1.12:.9)}
 canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(drag?.pointerId!==e.pointerId)return
  yaw+=(e.clientX-drag.clientX)*.013;pitch=clamp(pitch+(e.clientY-drag.clientY)*.011,-1.4,1.4)
  drag=e;draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 new ResizeObserver(draw).observe(canvas)
 $('agents34').onclick=()=>tab(true);$('weapons34').onclick=weapons.onchange=()=>tab(false)
 window.addEventListener('nadir:inventory',()=>{if(panel.open){const old=choice;tab(agent);select(old)}})
 $('skin').onclick=$('accountStyle').onclick=$('bagStyle').onclick=()=>{
  show('wardrobe');weapons.selectedIndex=me?.gun??0;tab(!$('bag').open)
 }
}
