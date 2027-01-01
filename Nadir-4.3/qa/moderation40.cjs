'use strict'
// Test users only, in the local emulators. Never connect this suite to production.
const assert=require('node:assert/strict'),path=require('node:path')
const server=require('node:module').createRequire(path.join(__dirname,'../server/package.json'))
const sdk=server('firebase/app'),F=server('firebase/firestore'),A=server('firebase/auth')
const admin=server('firebase-admin/app'),ID='demo-nadir34'
const denied=p=>assert.rejects(p,e=>e.code==='permission-denied')
async function run(){
 assert.equal(process.env.FIRESTORE_EMULATOR_HOST,'127.0.0.1:18180')
 assert.equal(process.env.FIREBASE_AUTH_EMULATOR_HOST,'127.0.0.1:19199')
 const base=admin.initializeApp({projectId:ID}),clients=[]
 const db=server('firebase-admin/firestore').getFirestore(base)
 const auth=server('firebase-admin/auth').getAuth(base)
 try{
  for(const uid of ['moder','normal','subject','manager']){
   const account={email:uid+'@example.org',password:require('crypto').randomUUID(),emailVerified:true,uid}
   await auth.createUser(account)
   const role=uid==='moder'||uid==='manager'?'admin':'player'
   await db.doc('users/'+uid).set({role,uid,email:account.email,nickname:uid})
   await db.doc('pilotIndex/'+uid).set({name:uid,seat:'seat1',ticket:'match1'})
   const app=sdk.initializeApp({projectId:ID,apiKey:'testing-do-not-use'},uid)
   const a=A.getAuth(app),f=F.getFirestore(app)
   A.connectAuthEmulator(a,'http://127.0.0.1:19199',{disableWarnings:true})
   F.connectFirestoreEmulator(f,'127.0.0.1',18180)
   await A.signInWithEmailAndPassword(a,account.email,account.password)
   clients.push({app,f})
  }
  const [{f:mod},{f:normal}]=clients,until=Number.MAX_SAFE_INTEGER
  const alternate=clients[2].f
  const ticket43='T'.repeat(24),seat43='S'.repeat(16),key43=ticket43+'_'+seat43
  const cmd43={kind:'tools',round:'ABCDEFGH',nonce:'N'.repeat(16),created:F.serverTimestamp(),flying:true,infinite:true,god:true,roof:false,x:0,z:0}
  for(const client of [mod,normal]){
   await denied(F.setDoc(F.doc(client,'guestAuthority/'+key43),cmd43))
   await denied(F.setDoc(F.doc(client,'guestEvictions/'+key43),{created:F.serverTimestamp()}))
   await denied(F.getDocs(F.collection(client,'guestAuthority')))
  }
  await db.doc('users/manager').update({role:'developer'})
  await db.doc('pilotIndex/manager').set({role:'developer',ticket:ticket43,seat:seat43,phase:'battle'})
  const dev43=clients[3].f
  await F.setDoc(F.doc(dev43,'guestAuthority/'+key43),cmd43)
  await denied(F.setDoc(F.doc(dev43,'guestAuthority/'+key43+'Z'),cmd43))
  await denied(F.setDoc(F.doc(dev43,'guestAuthority/'+ticket43+'_'+'X'.repeat(16)),cmd43))
  await denied(F.setDoc(F.doc(dev43,'guestEvictions/'+key43),{created:F.serverTimestamp()}))
  await F.setDoc(F.doc(dev43,'guestEvictions/'+ticket43+'_'+'X'.repeat(16)),{created:F.serverTimestamp()})
  await db.doc('users/manager').update({role:'admin'})
  await db.doc('pilotIndex/manager').set({name:'manager',seat:'seat1',ticket:'match1'})
  console.log('PASS developer-only guest controls and eviction permissions')
  const refs=['normal','subject'].map((uid,i)=>({uid,code:(i?'B':'A').repeat(16)}))
  for(const {uid,code} of refs){
   await db.doc('friendCodes/'+code).set({uid})
   await db.doc('friendCards/'+uid).set({name:uid,code,phase:'В меню',join:'',seen:new Date()})
  }
  const link='friendLinks/normal~subject'
  await denied(F.getDoc(F.doc(normal,'friendCards/subject')))
  const edge={from:'normal',to:'subject',fromCode:refs[0].code,toCode:refs[1].code,name:'normal',created:F.serverTimestamp(),accepted:false}
  await denied(F.setDoc(F.doc(normal,link),{...edge,accepted:true}))
  await F.setDoc(F.doc(normal,link),edge)
  await denied(F.updateDoc(F.doc(normal,link),{accepted:true}))
  await denied(F.getDoc(F.doc(mod,link)))
  await denied(F.getDocs(F.collection(normal,'friendCards')))
  await denied(F.getDoc(F.doc(normal,'friendCards/subject')))
  await F.updateDoc(F.doc(alternate,link),{accepted:true})
  await F.getDoc(F.doc(normal,'friendCards/subject'))
  await F.deleteDoc(F.doc(normal,link))
  await denied(F.getDoc(F.doc(normal,'friendCards/subject')))
  const cmd={receiver:'subject',seat:'seat1',round:'ABCDEFGH',ticket:'test',nonce:refs[0].code,kind:'tools',god:true,infinite:true,flying:true,roof:false,x:0,z:0,answer:'',created:F.serverTimestamp()}
  await denied(F.setDoc(F.doc(normal,'matchCommands/normal'),cmd))
  await denied(F.setDoc(F.doc(mod,'matchCommands/moder'),cmd))
  console.log('PASS private friend cards, recipient-only acceptance, removal and command protection')
  await F.getDocs(F.collection(mod,'pilotIndex'))
  await denied(F.getDocs(F.collection(normal,'pilotIndex')))
  await denied(F.getDoc(F.doc(mod,'users/subject')))
  await denied(F.updateDoc(F.doc(mod,'users/subject'),{role:'admin'}))
  function act(f,to,ban,ticket='match1'){
   const batch=F.writeBatch(f)
   batch.update(F.doc(f,'users/'+to),ban?{isBanned:true,banEnd:until,reason:'Test'}:{kickReason:'Test',kickTicket:ticket})
   batch.set(F.doc(f,'arenaActions/'+to),{ticket:ban?'':ticket,until:ban?until:0})
   return batch.commit()
  }
  await denied(act(normal,'subject',true));await denied(act(normal,'subject',false))
  await denied(act(mod,'manager',true));await denied(act(mod,'moder',true))
  await denied(act(mod,'subject',false,'stale'))
  await act(mod,'subject',false);await act(mod,'subject',true)
  assert.equal((await db.doc('users/subject').get()).get('isBanned'),true)
  await denied(F.updateDoc(F.doc(clients[2].f,'users/subject'),{isBanned:false}))
  await denied(F.updateDoc(F.doc(normal,'users/normal'),{isAdmin:true}))
  await db.doc('users/ownerReserved').set({role:'player',email:require('../server/accounts.cjs').ownerMail})
  await db.doc('pilotIndex/ownerReserved').set({ticket:'match1'})
  await denied(act(mod,'ownerReserved',true));await denied(act(mod,'ownerReserved',false))
  await db.doc('users/manager').update({role:'developer'})
  const dev=clients[3].f
  await F.getDocs(F.collection(dev,'users'))
  await denied(act(mod,'manager',false));await denied(act(mod,'manager',true))
  await denied(F.updateDoc(F.doc(dev,'users/normal'),{role:'developer'}))
  await denied(F.updateDoc(F.doc(dev,'users/normal'),{balance:50000}))
  await denied(F.updateDoc(F.doc(dev,'users/normal'),{role:'admin',isAdmin:true}))
  function assign(role){
   const b=F.writeBatch(dev)
   b.update(F.doc(dev,'users/normal'),{role,isAdmin:role==='admin'})
   b.set(F.doc(dev,'arenaGear/normal'),{role,guns:[],variants:[]})
   return b.commit()
  }
  await assign('admin')
  await F.getDocs(F.collection(normal,'pilotIndex'))
  await denied(F.getDocs(F.collection(normal,'users')))
  await denied(act(mod,'normal',true))
  await assign('player')
  await denied(F.getDocs(F.collection(normal,'pilotIndex')))
  const store=require('../server/accounts.cjs').accounts(db)
  const actor=await store.lookup('manager',true)
  const before=await db.doc('users/normal').get()
  await store.moderate(actor,'normal',p=>{p.admin=true})
  assert.equal((await db.doc('users/normal').get()).get('isAdmin'),true)
  assert.equal((await db.doc('arenaGear/normal').get()).get('role'),'admin')
  assert.equal((await db.doc('users/normal').get()).get('nickname'),before.get('nickname'))
  await store.moderate(actor,'normal',p=>{p.admin=false})
  await db.doc('users/moder').update({role:'player'})
  await denied(act(mod,'normal',true))
  console.log('PASS admin-only directory, role protection, stale sessions, kick, permanent ban and privilege revocation')
 }finally{
  await Promise.all(clients.map(async({app,f})=>{await F.terminate(f);await sdk.deleteApp(app)}))
  await admin.deleteApp(base)
 }
}
run().catch(e=>{console.error(e.message.slice(0,200),e.code);process.exitCode=1})
