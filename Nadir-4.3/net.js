const webArena=typeof NadirWebArena==='undefined'?null:NadirWebArena
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
function randomCode(n=16){
 return Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>alphabet[v%32]).join('')
}
const servers=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt']
const codec=new TextEncoder(),decoder=new TextDecoder()
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms))
const codeOf=s=>s.toUpperCase().replace(/[-\s]/g,'')
const format=s=>s.match(/.{1,4}/g)?.join('-')||''
let clientId=randomCode()
async function channel(secret){
 if(!globalThis.crypto?.subtle)throw Error('Шифрование недоступно в этой версии WebView.')
 const digest=async suffix=>new Uint8Array(await crypto.subtle.digest('SHA-256',codec.encode('nadir/v1/'+suffix+'/'+secret)))
 const key=await crypto.subtle.importKey('raw',await digest('data'),'AES-GCM',false,['encrypt','decrypt'])
 const topic='nadir/v1/'+Array.from((await digest('path')).slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')
 return {topic,key}
}
async function connectServer(index){
 const routes=new Map()
 const client=mqtt.connect(servers[index],{clientId:'nd'+randomCode(),protocolVersion:4,timerVariant:'native',keepalive:18,connectTimeout:6000,reconnectPeriod:2400,queueQoSZero:false,resubscribe:true})
 client.on('error',()=>{})
 client.on('message',async(topic,bytes)=>{
  const handler=routes.get(topic)
  if(!handler||bytes.length>24000||bytes.length<30)return
  try{
   const body=await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},handler.key,bytes.slice(12))
   const data=JSON.parse(decoder.decode(body))
   if(data.from!==clientId&&typeof data.from==='string'&&data.from.length===16)handler.read(data)
  }catch{}
 })
 for(let i=0;i<70&&!client.connected;i++)await sleep(100)
 if(!client.connected){client.end(true);throw Error('Сервер связи недоступен. Проверь интернет.')}
 return {
  ready:()=>client.connected,
  close:()=>client.end(true),
  forget(ch){routes.delete(ch.topic);client.unsubscribe(ch.topic)},
  listen(ch,read){
   routes.set(ch.topic,{key:ch.key,read})
   return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('Нет ответа сервера.')),7000)
    client.subscribe(ch.topic,{qos:0},(e,g)=>{
     clearTimeout(timer)
     if(e||g?.[0]?.qos!==0)reject(Error('Сервер отклонил комнату.'))
     else resolve()
    })
   })
  },
  async send(ch,payload){
   if(!client.connected)return
   const iv=crypto.getRandomValues(new Uint8Array(12))
   const plain=codec.encode(JSON.stringify({...payload,from:clientId}))
   const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},ch.key,plain)
   const result=new Uint8Array(12+ciphertext.byteLength)
   result.set(iv);result.set(new Uint8Array(ciphertext),12)
   if(client.connected)client.publish(ch.topic,result)
  }
 }
}
// Distinct prefixes keep 3.0 clients from joining maps they cannot simulate.
const guestPrefixes={frontier:'EH',reactor:'RT',docks:'VW'}
function guestSector(code){
 if(webArena&&webArena.sector(code))return webArena.sector(code)
 return Object.keys(guestPrefixes).find(k=>guestPrefixes[k].includes(code[0]))||'frontier'
}
async function openRoom(code,onPacket,firebaseRoom=false){
 if(webArena&&(firebaseRoom||webArena.sector(code)))return webArena.open(code,onPacket)
 const host=!code
 const prefix=guestPrefixes[activeSector]
 if(!host&&(!/^[EHRTVW][A-HJ-NP-Z2-9]{15}$/.test(code)))throw Error('Нужны 16 символов кода лобби.')
 for(const index of host?[0,1]:[prefix.indexOf(code[0])]){
  let bus
  try{
   const roomCode=host?prefix[index]+randomCode(15):code
   const ch=await channel('arena3.0/'+roomCode)
   bus=await connectServer(index)
   await bus.listen(ch,onPacket)
   const transport={code:roomCode,ready:bus.ready,close:bus.close,send:packet=>bus.send(ch,packet)}
   return webArena?webArena.guestBridge(transport,host):transport
  }catch(e){bus?.close();if(!host||index===1)throw e}
 }
}
