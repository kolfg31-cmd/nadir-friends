'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const setup=require('../tools/firebase-setup.cjs')
const missing=status=>Object.assign(Error('test response'),{status})
const project='/projects/'+setup.target

test('A 403 waits for the owner and rechecks the project before another write',async()=>{
 let active=false,adds=0,prompts=0
 const api={firebase:{async get(path){
  assert.equal(path,project)
  if(!active)throw missing(404)
  return {body:{projectId:setup.target}}
 }},async add(){adds++;throw {original:missing(403)}}}
 await setup.ensureProject(api,async step=>{
  assert.equal(step,'terms')
  prompts++
  active=true
  return true
 })
 assert.equal(adds,1);assert.equal(prompts,1)
 await setup.ensureProject(api,assert.fail)
 assert.equal(adds,1)
})
test('No silent acceptance, no retry after declining, no write on unrelated errors',async()=>{
 let attempts=0
 const api={firebase:{async get(){throw missing(404)}},async add(){attempts++;throw missing(403)}}
 await assert.rejects(setup.ensureProject(api,async()=>false),/403/)
 assert.equal(attempts,1)
 api.firebase.get=async()=>{throw missing(500)}
 await assert.rejects(setup.ensureProject(api,assert.fail),/подключить Firebase/)
 assert.equal(attempts,1)
})
test('Email and game domains use a narrow update mask. No OAuth secrets are fetched.',async()=>{
 const existing=['example.org','localhost']
 const state={signIn:{email:{enabled:false}},authorizedDomains:existing}
 let patches=0,google=false
 const api={identity:{
  async get(path,opts){
   assert.equal(opts.skipLog.resBody,true)
   if(path===project+'/config')return {body:state}
   assert.equal(path,project+'/defaultSupportedIdpConfigs/google.com')
   assert.equal(opts.queryParams.fields,'enabled')
   if(!google)throw missing(404)
   return {body:{enabled:true}}
  },
  async patch(path,body,opts){
   assert.equal(path,project+'/config')
   assert.equal(opts.queryParams.updateMask,'signIn.email.enabled,signIn.email.passwordRequired,authorizedDomains')
   assert.deepEqual(body,{signIn:{email:{enabled:true,passwordRequired:true}},authorizedDomains:[...existing,'127.0.0.1','game.example.org']})
   Object.assign(state,body);patches++
  }
 }}
 const status=await setup.providers(api,'game.example.org')
 assert.equal(status.email,false);assert.equal(patches,0)
 await setup.configureAuth(api,'game.example.org',async step=>{
  assert.equal(step,'providers')
  google=true
  return true
 })
 await setup.configureAuth(api,'game.example.org',assert.fail)
 assert.equal(patches,1)
})
test('Missing authentication never triggers an upgrade or a billing request',async()=>{
 const api={identity:{async get(url){assert.equal(url,project+'/config');throw missing(403)},patch:assert.fail,post:assert.fail}}
 await assert.rejects(setup.configureAuth(api,'',async()=>false),/Authentication/)
})
