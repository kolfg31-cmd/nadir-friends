export * from './client.mjs'
export {getAuth,GoogleAuthProvider,signInWithPopup,signInWithCredential,connectAuthEmulator} from 'firebase/auth'
export {getFirestore,connectFirestoreEmulator,doc,getDoc,getDocFromServer,setDoc,runTransaction,collection,getDocs,query,where,limit,onSnapshot,writeBatch,updateDoc,orderBy,documentId,startAfter,serverTimestamp as fireTime} from 'firebase/firestore'
export {getDatabase,connectDatabaseEmulator,ref,get,set,remove,onValue,onDisconnect,onChildAdded,onChildChanged,onChildRemoved,serverTimestamp} from 'firebase/database'
