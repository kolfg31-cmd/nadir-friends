'use strict'
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {signature,gateway,decode,paymentUrl}=require('./tbank.cjs')
test('T-Bank published notification signature and numeric identifiers',()=>{
 const notification={TerminalKey:'1234567890DEMO',OrderId:'000000',Success:true,Status:'AUTHORIZED',
  PaymentId:'0000000',ErrorCode:'0',Amount:'1111',CardId:'000000',Pan:'200000******0000',
  ExpDate:'1111',RebillId:'000000',Data:{ignored:true},Token:'ignored'}
 assert.equal(signature(notification,'11111111111'),'1c0964277d0213349243065a0d5b838b8e90d2d25f740d0f2767836e710e80c8')
 assert.equal(decode('{"PaymentId":1234567890123456789}').PaymentId,'1234567890123456789')
})
test('T-Bank credentials and form URL are server-only and fail closed',()=>{
 assert.equal(gateway({},''),null)
 const env={NADIR_TBANK_MODE:'live',NADIR_TBANK_TERMINAL:'disabledDEMO',NADIR_TBANK_PASSWORD:'fake'}
 assert.throws(()=>gateway(env,'https://game.example.org'))
 assert.throws(()=>gateway({...env,NADIR_TBANK_TERMINAL:'local'},'http://localhost'))
 assert.throws(()=>gateway({...env,NADIR_TBANK_TERMINAL:'local',NADIR_TBANK_PASSWORD:''},'https://game.example.org'))
 assert.throws(()=>paymentUrl('https://securepayments.tbank.ru.example.org/'))
 assert.throws(()=>paymentUrl('http://securepayments.tbank.ru'))
 assert.throws(()=>paymentUrl('https://foo@securepayments.tbank.ru'))
 assert.equal(paymentUrl('https://securepayments.tinkoff.ru/123'),'https://securepayments.tinkoff.ru/123')
})
