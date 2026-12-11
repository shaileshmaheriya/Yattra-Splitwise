/* Yaatra Split cloud adapter (Firebase Auth + Firestore). Loaded as an ES module.
   Exposes window.YCloud. If firebase-config.js has no settings, YCloud.enabled stays false
   and the app keeps working on this phone only. */
import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendPasswordResetEmail,connectAuthEmulator} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,memoryLocalCache,connectFirestoreEmulator,doc,collection,query,where,onSnapshot,setDoc,getDoc,getDocs,updateDoc,deleteDoc,deleteField,arrayUnion,arrayRemove} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const W=window,cfg=W.YAATRA_FIREBASE;
const Y={enabled:false,loaded:true,user:null,error:'',_l:{}};
W.YCloud=Y;
Y.on=function(n,f){(Y._l[n]=Y._l[n]||[]).push(f)};
function emit(n,a){(Y._l[n]=Y._l[n]||[]).forEach(function(f){try{f(a)}catch(e){console.error(e)}})}
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function rnd(n,set){const a=new Uint32Array(n);crypto.getRandomValues(a);let s='';for(let i=0;i<n;i++)s+=set.charAt(a[i]%set.length);return s}
Y.newId=function(){return rnd(20,'abcdefghijklmnopqrstuvwxyz0123456789')};
Y.fmtCode=function(c){return c?c.slice(0,4)+'-'+c.slice(4):''};
Y.cleanCode=function(c){return String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'')};

let auth=null,db=null,unTrips=null,unReq={};
function who(u){return u?{uid:u.uid,email:u.email||'',name:u.displayName||(u.email||'').split('@')[0]||'Traveller'}:null}

if(cfg&&cfg.apiKey&&cfg.projectId&&!/PASTE|YOUR_/i.test(String(cfg.apiKey))){
  try{
    const app=initializeApp(cfg);
    auth=getAuth(app);
    try{db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})})}
    catch(e){db=initializeFirestore(app,{localCache:memoryLocalCache()})}
    if(cfg.emulator){connectAuthEmulator(auth,cfg.emulator.auth,{disableWarnings:true});connectFirestoreEmulator(db,cfg.emulator.fsHost,cfg.emulator.fsPort)}
    Y.enabled=true;
  }catch(e){Y.error=String(e&&e.message||e);console.error(e)}
}

function stopAll(){if(unTrips){unTrips();unTrips=null}Object.keys(unReq).forEach(function(k){unReq[k]();delete unReq[k]})}
if(Y.enabled){
  onAuthStateChanged(auth,function(u){
    Y.user=who(u);stopAll();
    if(u){
      unTrips=onSnapshot(query(collection(db,'trips'),where('memberUids','array-contains',u.uid)),function(snap){
        emit('trips',{docs:snap.docs.map(function(d){return{id:d.id,data:d.data()}}),fromCache:snap.metadata.fromCache});
      },function(err){emit('error',err)});
    }
    emit('auth',Y.user);
  });
}

Y.signUp=async function(name,email,pw){const c=await createUserWithEmailAndPassword(auth,email,pw);await updateProfile(c.user,{displayName:name});Y.user=who(auth.currentUser);emit('auth',Y.user);return Y.user};
Y.signIn=async function(email,pw){await signInWithEmailAndPassword(auth,email,pw);return Y.user};
Y.signOut=function(){return signOut(auth)};
Y.reset=function(email){return sendPasswordResetEmail(auth,email)};
Y.renameSelf=async function(name){await updateProfile(auth.currentUser,{displayName:name});Y.user=who(auth.currentUser);emit('auth',Y.user)};

Y.watchRequests=function(cid,tries){
  if(unReq[cid])return;
  tries=tries||0;
  unReq[cid]=onSnapshot(collection(db,'trips',cid,'requests'),function(s){
    emit('requests',{cid:cid,list:s.docs.map(function(d){return d.data()})});
  },function(err){
    /* A failed listener is dead for good, so restart it. This also covers a brand new trip
       whose first write has not reached the server yet. */
    delete unReq[cid];
    if(tries<8&&Y.user)setTimeout(function(){if(Y.user)Y.watchRequests(cid,tries+1)},1000+tries*1500);
    else emit('error',err);
  });
};
Y.unwatchRequests=function(cid){if(unReq[cid]){unReq[cid]();delete unReq[cid]}};

Y.createTrip=async function(cid,data){await setDoc(doc(db,'trips',cid),data)};
Y.push=async function(cid,patch){
  const p={};
  Object.keys(patch).forEach(function(k){p[k]=(patch[k]&&patch[k].__del)?deleteField():patch[k]});
  p.updatedAt=Date.now();p.updatedBy=Y.user.uid;
  await updateDoc(doc(db,'trips',cid),p);
};
async function freeCode(){for(let i=0;i<6;i++){const c=rnd(8,ABC);const s=await getDoc(doc(db,'joinCodes',c));if(!s.exists())return c}throw new Error('Could not make a code, try again')}
Y.newCode=async function(cid,old){
  const c=await freeCode();
  await setDoc(doc(db,'joinCodes',c),{tripId:cid,adminUid:Y.user.uid});
  await updateDoc(doc(db,'trips',cid),{code:c});
  if(old){try{await deleteDoc(doc(db,'joinCodes',old))}catch(e){}}
  return c;
};
Y.offCode=async function(cid,old){await updateDoc(doc(db,'trips',cid),{code:''});if(old){try{await deleteDoc(doc(db,'joinCodes',old))}catch(e){}}};
Y.deleteTrip=async function(cid,code){
  if(code){try{await deleteDoc(doc(db,'joinCodes',code))}catch(e){}}
  try{const rs=await getDocs(collection(db,'trips',cid,'requests'));for(const d of rs.docs)await deleteDoc(d.ref)}catch(e){}
  await deleteDoc(doc(db,'trips',cid));
};
Y.lookupCode=async function(code){const s=await getDoc(doc(db,'joinCodes',Y.cleanCode(code)));return s.exists()?s.data():null};
Y.myRequest=async function(tripId){const s=await getDoc(doc(db,'trips',tripId,'requests',Y.user.uid));return s.exists()};
Y.requestJoin=async function(tripId){await setDoc(doc(db,'trips',tripId,'requests',Y.user.uid),{uid:Y.user.uid,name:Y.user.name,at:Date.now()})};
Y.cancelRequest=async function(tripId){await deleteDoc(doc(db,'trips',tripId,'requests',Y.user.uid))};
Y.approve=async function(cid,uid,name){
  await updateDoc(doc(db,'trips',cid),{memberUids:arrayUnion(uid),['accounts.'+uid]:{name:name,role:'member'},updatedAt:Date.now()});
  await deleteDoc(doc(db,'trips',cid,'requests',uid));
};
Y.reject=function(cid,uid){return deleteDoc(doc(db,'trips',cid,'requests',uid))};
Y.removeMember=function(cid,uid){return updateDoc(doc(db,'trips',cid),{memberUids:arrayRemove(uid),['accounts.'+uid]:deleteField(),updatedAt:Date.now()})};
W.dispatchEvent(new Event('ycloud'));
