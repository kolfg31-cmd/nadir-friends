'use strict'
const fs=require('node:fs'),path=require('node:path')
const {isIPv4}=require('node:net')
const {modes,sectors}=require('./arena.cjs')
const base=path.resolve(__dirname,'..')
const fail=msg=>{throw Error('config.json · '+msg)}
function validate(c){
 const n=c?.network
 if(!n||!['127.0.0.1','0.0.0.0'].includes(n.listen))fail('listen = 0.0.0.0 или 127.0.0.1')
 if(typeof n.firewall!=='boolean'||!Array.isArray(n.extraClients)||n.extraClients.some(ip=>!isIPv4(ip)||ip==='0.0.0.0'))fail('extraClients принимает только отдельные адреса IPv4')
 if(n.publicUrl){
  let u
  try{u=new URL(n.publicUrl)}catch{fail('нужен адрес https://…')}
  if(u.origin!==n.publicUrl||u.protocol!=='https:')fail('publicUrl должен быть https://домен без пути и последнего слеша')
 }
 if(!Array.isArray(c.servers)||!c.servers.length||c.servers.length>16)fail('нужно от 1 до 16 игровых серверов')
 const ports=[n.master,n.dashboard,...c.servers.map(s=>s.port)]
 for(const p of ports)if(!Number.isInteger(p)||p<1024||p>65535||ports.indexOf(p)!==ports.lastIndexOf(p))fail('занятый или неверный номер порта '+p)
 for(const s of c.servers){
  if(typeof s.name!=='string'||!s.name.trim()||s.name.length>32||/[\r\n\x00-\x1f]/.test(s.name))fail('проверь название сервера')
  if(!Object.hasOwn(modes,s.mode)||modes[s.mode].experimental||!Object.hasOwn(sectors,s.map))fail('проверь режим и карту на порту '+s.port)
 }
 if(!c.firebase||typeof c.firebase!=='object'||Array.isArray(c.firebase))fail('нужна веб-конфигурация Firebase')
 if(['private_key','private_key_id','client_email','client_secret'].some(k=>k in c.firebase))fail('закрытый ключ нужно хранить вне проекта в %LOCALAPPDATA%\\Nadir\\firebase-admin.json')
 if(!c.shop||typeof c.shop.card!=='string')fail('проверь shop.card')
 if(Object.keys(c.shop).some(k=>/gateway|tbank|terminal|password|bearer/i.test(k)))fail('платёжные ключи хранятся только в окружении сервера')
 return c
}
function read(){
 let config
 try{config=JSON.parse(fs.readFileSync(path.join(base,'config.json'),'utf8').replace(/^\uFEFF/,''))}catch{fail('проверь формат JSON и запятые')}
 return validate(config)
}
function publicAddress(c){return c.network.publicUrl||'http://127.0.0.1:'+c.network.master}
module.exports={read,validate,base,publicAddress}
