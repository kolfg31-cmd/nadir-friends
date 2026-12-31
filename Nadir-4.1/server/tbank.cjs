'use strict'
// T-Bank hosted form. Only the server signs requests and checks notifications.
const {createHash,timingSafeEqual}=require('node:crypto')
const {requireThat}=require('./accounts.cjs')
const bases=new Set(['securepayments.tbank.ru','securepayments.tinkoff.ru','securepay.tinkoff.ru','securepay.tbank.ru','pay.tbank.ru'])
function paymentUrl(value){
 const u=new URL(value)
 if(u.protocol!=='https:'||u.port||u.username||u.password||!bases.has(u.hostname))throw Error('Unexpected payment host')
 return u.href
}
function signature(data,password){
 const fields={...data,Password:password}
 const hash=createHash('sha256')
 for(const key of Object.keys(fields).sort()){
  if(key!=='Token'&&['string','number','boolean'].includes(typeof fields[key]))hash.update(String(fields[key]),'utf8')
 }
 return hash.digest('hex')
}
// Preserve long numeric identifiers as strings, including during signature verification.
function decode(text){
 return JSON.parse(text,(key,value,context)=>typeof value==='number'&&!Number.isSafeInteger(value)&&context?.source?context.source:value)
}
function gateway(env,origin,request=fetch){
 const mode=env.NADIR_TBANK_MODE
 if(!mode||mode==='off')return null
 const terminal=env.NADIR_TBANK_TERMINAL,password=env.NADIR_TBANK_PASSWORD
 if(mode!=='live'||typeof terminal!=='string'||!/^[-_a-zA-Z0-9]{1,64}$/.test(terminal)||/(?:TEST|DEMO)$/i.test(terminal)||!password||!password.trim())throw Error('NADIR_TBANK · проверь настройки рабочего терминала')
 if(!origin||!origin.startsWith('https://')||new URL(origin).origin!==origin||origin.length>188)throw Error('NADIR_TBANK · требуется публичный HTTPS-адрес')
 async function post(method,fields){
  const body={TerminalKey:terminal,...fields}
  body.Token=signature(body,password)
  const headers={'Content-Type':'application/json'}
  if(env.NADIR_TBANK_BEARER)headers.Authorization='Bearer '+env.NADIR_TBANK_BEARER
  const res=await request('https://securepay.tinkoff.ru/v2/'+method,{
   method:'POST',headers,body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(6500)
  })
  if(!res.ok)throw Error('Bank unavailable')
  const data=decode(await res.text())
  if(data?.Success!==true||String(data.ErrorCode)!=='0'||data.TerminalKey!==terminal)throw Error('Unexpected bank response')
  return data
 }
 function matches(order,data){
  return data.OrderId===order.id&&String(data.PaymentId)===order.paymentId&&String(data.Amount)===String(order.rub*100)
 }
 return {
  async init(order){
   const back=origin+'/topup?order='+order.id
   const data=await post('Init',{
    OrderId:order.id,Amount:order.rub*100,PayType:'O',Description:'Надир · '+order.title,
    SuccessURL:back,FailURL:back,NotificationURL:origin+'/shop/tbank/notify',
    RedirectDueDate:new Date(order.expires).toISOString().replace(/\.\d{3}Z$/,'+00:00')
   })
   const paymentId=String(data.PaymentId)
   if(!/^\d{1,20}$/.test(paymentId)||!matches({...order,paymentId},data)||data.Status!=='NEW')throw Error('Invalid invoice')
   return {paymentId,url:paymentUrl(data.PaymentURL)}
  },
  verify(data){
   requireThat(data?.TerminalKey===terminal&&!Object.hasOwn(data,'Password')&&
    typeof data.Token==='string'&&/^[a-f0-9]{64}$/i.test(data.Token)&&
    timingSafeEqual(Buffer.from(data.Token,'hex'),Buffer.from(signature(data,password),'hex')),'Неверное уведомление')
   requireThat(typeof data.OrderId==='string'&&/^NS-[a-f0-9]{24}$/.test(data.OrderId),'Неверный заказ')
  },
  matches,
  async status(order){
   const data=await post('GetState',{PaymentId:order.paymentId})
   if(!matches(order,data)||typeof data.Status!=='string')throw Error('Payment mismatch')
   return data.Status
  }
 }
}
module.exports={gateway,signature,decode,paymentUrl}
