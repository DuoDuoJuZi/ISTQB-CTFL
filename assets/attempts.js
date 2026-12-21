import {
 db, byID, shuffled, baseLetters, isStudy, isMix, sampleMix, paperIDs, total, size,
 locked, newId, validId, saveDraft, persist, complete, recordJudgement
} from './engine.js?v=7';

const examURL=id=>'./exam.html?id='+encodeURIComponent(id);
const resultURL=id=>'./result.html?id='+encodeURIComponent(id);
const getId=()=>new URLSearchParams(location.search).get('id');
const copy=o=>JSON.parse(JSON.stringify(o));
let leaving=false;

function visit(url,replace=false){
 if(leaving)return;
 leaving=true;
 if(replace)location.replace(url);
 else location.assign(url);
}
function create(spec,ids){
 const order=shuffled(ids,spec.shuffle);
 const optionOrders=spec.mixOpts ? order.map(uid=>shuffled([...baseLetters(byID.get(uid))],true).join('')) : undefined;
 return {...spec,id:newId(),order,optionOrders,pos:0,picks:Array(order.length).fill(''),flags:[],viewed:[]};
}
function start(spec,ids){
 if(!ids.length)return;
 const run=create(spec,ids);
 return locked(()=>{
  if(leaving)return;
  saveDraft(run);
  visit(examURL(run.id));
 });
}
function retry(previous){
 const {id,order,picks,optionOrders,pos,flags,viewed,finished,changed,revision,...spec}=previous;
 const ids=spec.notebook||isStudy(spec)?order:isMix(spec)?sampleMix(spec):paperIDs(spec);
 return start(spec,ids);
}
function resume(draft){
 if(draft)visit(examURL(draft.id));
}
function showRecord(id){
 if(validId(id))visit(resultURL(id));
}
function resultFor(id){
 return db.records.find(o=>o.id===id);
}
function goBack(o,book=false,wrong=false){
 const url=new URL('./index.html',location.href);
 if(o?.id)url.searchParams.set('from',o.id);
 if(book)url.hash=wrong?'wrong':'book';
 else if(o && isStudy(o))url.hash='study';
 visit(url.href,true);
}

// A second tab opening a live draft gets an independent snapshot. A reload
// or a regular resume of an inactive draft keeps the original identity.
function reserve(id){
 if(!navigator.locks?.request)return Promise.resolve(true);
 return new Promise((resolve,reject)=>{
  navigator.locks.request('ctfl-active-'+id,{ifAvailable:true},lock=>{
   resolve(Boolean(lock));
   if(lock)return new Promise(release=>window.addEventListener('pagehide',()=>release(),{once:true}));
  }).catch(reject);
 });
}
function fork(o){
 const run={...copy(o),id:newId(),revision:0};
 saveDraft(run);
 history.replaceState(null,'',examURL(run.id));
 return run;
}
async function enterExam(){
 const id=getId();
 if(!validId(id))return {};
 const acquired=await reserve(id);
 const entry=await locked(()=>{
  const draft=db.drafts[id];
  if(!draft)return {record:resultFor(id)};
  return acquired?{run:copy(draft)}:{run:fork(draft),forked:true};
 });
 if(entry.forked)await reserve(entry.run.id);
 return entry;
}
// Protect against stale pages even after suspension or lock loss. A stale
// save can never recreate an archived draft or replace someone else's edits.
function editAttempt(run,task){
 return locked(()=>{
  if(leaving)return;
  const saved=db.drafts[run.id];
  if(!saved || saved.revision!==run.revision)Object.assign(run,fork(run));
  return task();
 });
}
function saveAnswer(run,i){
 const before=db.drafts[run.id];
 if(run.instant && complete(run,i) && !complete(before,i))recordJudgement(run,i);
 saveDraft(run);
}
function archive(run){
 if(run.finished || total(run)!==size(run) || !db.drafts[run.id] || resultFor(run.id))return false;
 const finished=Date.now();
 if(!run.instant)run.order.forEach((uid,i)=>recordJudgement(run,i,finished));
 db.records.unshift({...run,finished});
 db.records=db.records.slice(0,30);
 delete db.drafts[run.id];
 persist();
 run.finished=finished;
 return true;
}
function submitRun(run){
 if(archive(run))visit(resultURL(run.id),true);
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
export {start,retry,resume,showRecord,resultFor,goBack,enterExam,editAttempt,saveAnswer,archive,submitRun,getId};
