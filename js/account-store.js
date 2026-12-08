import {cleanAccount,normalizeStage,DEMO_PROFILE} from './account-data.js';
import {store} from './store.js';
const KEY='hue-veil-account-v1';
function read(){
 try{return cleanAccount(JSON.parse(localStorage.getItem(KEY)));}catch{return cleanAccount(null);}
}
function write(next){
 try{localStorage.setItem(KEY,JSON.stringify(cleanAccount(next)));}catch{return false;}
 window.dispatchEvent(new Event('hue:account-change'));
 return true;
}
export const account={
 get signedIn(){return read().signedIn;},
 get profile(){return read().signedIn?{...DEMO_PROFILE}:null;},
 get statuses(){return {...read().statuses};},
 signIn(){return write({...read(),signedIn:true});},
 signOut(){return write({...read(),signedIn:false});},
 setStage(id,stage){
  const latest=read();
  if(!latest.signedIn||!store.orders.some(o=>o.id===id)||normalizeStage(stage)!==stage)return false;
  const statuses={...latest.statuses};
  if(stage===0)delete statuses[id];else statuses[id]=stage;
  return write({...latest,statuses});
 }
};
// Reflect sign-in and simulated delivery changes across open tabs.
window.addEventListener?.('storage',e=>{if(e.key===KEY||e.key===null)window.dispatchEvent(new Event('hue:account-change'));});
