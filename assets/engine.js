import { chapters, topicNames, sourceNames } from '../data/syllabus.js';
import official from '../data/official.js';
import E from '../data/E.js';
import F from '../data/F.js';
import G from '../data/G.js';
import H from '../data/H.js';

const original = { E, F, G, H };
const bank = { ...official, ...original };
const families = [Object.keys(official), Object.keys(original)];
const paperCodes = Object.keys(bank);
const isOriginal = p => families[1].includes(p);
const paperTitle = p => (isOriginal(p) ? '原创卷 ' : '模拟卷 ') + p;
const label=s=>s.split('').join('、');
const letters='ABCDE';
const letter=i=>letters[i];
// The array position is the position in this session. The id identifies the question in its source paper. Keep IDs and source option letters stable.
const byID=new Map();
for(const [paper,items] of Object.entries(bank))items.forEach((q,i)=>{
 q.paper=paper;q.uid=paper+':'+q.id;q.extra=i>=40;
 byID.set(q.uid,q);
});
const isStudy = o => o.paper === 'L' && !o.notebook;
const studyPools = new Map();
for (const {uid, lo, paper} of byID.values()) {
 const topic = lo.slice(3);
 for (const scope of [topic.split('.')[0], topic]) {
  if (!studyPools.has(scope)) studyPools.set(scope, {all:[], official:[], original:[]});
  const pool = studyPools.get(scope);
  pool.all.push(uid);
  pool[isOriginal(paper) ? 'original' : 'official'].push(uid);
 }
}
function studyIDs(o) {
 const pool = studyPools.get(o.scope);
 if (!pool || !Object.hasOwn(sourceNames, o.source)) return [];
 const ids = pool[o.source];
 if (o.single !== undefined) return ids.includes(o.single) ? [o.single] : [];
 return ids.slice();
}
function studyTitle(o) {
 if (o.single) return reference(byID.get(o.single));
 return topicNames.has(o.scope) ? '知识点 '+o.scope : '第 '+o.scope+' 章练习';
}
function studySummary(o) {
 const ch = chapters.find(c => c.id === o.scope);
 const name = ch ? '第 '+ch.id+' 章 · '+ch.name : o.scope+' '+topicNames.get(o.scope);
 return name+' · '+(o.single ? studyTitle(o) : sourceNames[o.source]);
}
// This groups similar attempts for the resume button, not for storing their progress.
const studyKey = o => ['L', o.scope, o.source, o.single || '*'].join('-');
function shuffled(ids,enabled){
 const out=ids.slice();
 if(enabled&&out.length>1){
  for(let j=out.length-1;j>0;j--){
   const k=Math.floor(Math.random()*(j+1));
   [out[j],out[k]]=[out[k],out[j]];
  }
  if(out.every((id,i)=>id===ids[i]))[out[0],out[1]]=[out[1],out[0]];
 }
 return out;
}
const isMix=o=>o.paper==='M'&&!o.notebook;
const paperIDs=o=>bank[o.paper].slice(o.onlyExtra?40:0,o.extra||o.onlyExtra?66:40).map(q=>q.uid);
const poolIDs=o=>o.sources.flatMap(p=>paperIDs({paper:p,extra:p==='A'&&o.extra}));
const size=o=>o.order?.length??(isStudy(o)?studyIDs(o).length:isMix(o)?o.count:o.onlyExtra?26:o.extra?66:40);
const keyOf=o=>isStudy(o)?studyKey(o):o.notebook?'book':(isMix(o)?'M'+o.sources.join('')+'-'+o.count:o.paper)+(o.onlyExtra?'Y':o.extra?'X':'')+(o.instant?'I':'T')+(o.shuffle?'S':'')+(o.mixOpts?'O':'');
const mode=o=>o.instant?'逐题解析':'闭卷答题';
const sessionName=o=>isStudy(o)?studyTitle(o):o.notebook?'错题重练':isMix(o)?'混合卷':o.onlyExtra?'A 卷附加题':paperTitle(o.paper);
const summaryName=o=>isStudy(o)?studySummary(o):o.notebook?'错题重练':isMix(o)?'混合卷 · '+o.sources.join(''):(o.onlyExtra?'A 卷附加题':o.paper+' 卷');
const hasSource=o=>isStudy(o)||o.notebook||o.shuffle||isMix(o);
const reference=q=>q.paper+' 卷 · '+(q.extra?'附加题 '+q.id:'第 '+q.id+' 题');
const at=(o,i)=>byID.get(o.order[i]);
const quiz=o=>o.order.map(uid=>byID.get(uid));
const complete=(o,i)=>o.picks[i]?.length===at(o,i)?.key.length;
const total=o=>o.order.reduce((n,uid,i)=>n+Number(complete(o,i)),0);
const correct=(o,i)=>o.picks[i]===at(o,i).key;
const numRight=(o,from=0,to=size(o))=>o.order.slice(from,to).reduce((v,uid,i)=>v+Number(correct(o,i+from)),0);
const regularRight=o=>o.order.reduce((n,uid,i)=>n+Number(!at(o,i).extra&&correct(o,i)),0);
const stamp=o=>summaryName(o)+' · '+size(o)+' 题 · '+mode(o)+(o.shuffle?' · 题目乱序':'')+(o.mixOpts?' · 选项乱序':'');
const range=(a,b)=>a===b?a:a+'–'+b;
const pageRef=(q,t)=>range(q[t+'p'],q[t+'e']);
let db={drafts:Object.create(null),records:[],mistakes:{},progress:{},latest:{}},canStore=true;
const mistakeCount=()=>Object.keys(db.mistakes).length;
function sampleMix(o){
 const pools={};
 for(const p of o.sources){
  const main=shuffled(paperIDs({paper:p}),true);
  if(p==='A'&&o.extra){
   const ext=shuffled(paperIDs({paper:p,onlyExtra:true}),true);
   const start=ext.pop(),base=main.pop();
   pools[p]=[start,base,...shuffled(main.concat(ext),true)];
  }else pools[p]=main;
 }
 const chosen=new Set();
 while(chosen.size<o.count){
  const available=o.sources.filter(p=>pools[p].length);
  if(!available.length)break;
  const offset=Math.floor(Math.random()*available.length);
  const cycle=available.slice(offset).concat(available.slice(0,offset));
  for(const p of cycle){
   chosen.add(pools[p].shift());
   if(chosen.size===o.count)break;
  }
 }
 return poolIDs(o).filter(id=>chosen.has(id));
}
// Each stored pick uses its original letter. The screen and answer report use the same saved permutation.
const baseLetters=q=>letters.slice(0,q.opts.length);
const optionsFor=(o,i)=>o.optionOrders?.[i]||baseLetters(at(o,i));
const visibleLetter=(o,i,l)=>letters[optionsFor(o,i).indexOf(l)];
const visibleAnswer=(o,i,original)=>[...original].map(l=>visibleLetter(o,i,l)).sort().join('');
function usable(o){
 if(!o||!Array.isArray(o.picks)||!Array.isArray(o.flags)||typeof o.instant!=='boolean')return false;
 if(isStudy(o)){
  if(typeof o.source!=='string'||typeof o.scope!=='string'||o.extra||o.onlyExtra)return false;
  const allowed=new Set(studyIDs(o));
  if(!Array.isArray(o.order)||!o.order.length||!o.order.every(id=>allowed.has(id)))return false;
 }else if(isMix(o)){
  if(!Array.isArray(o.sources)||!o.sources.length||new Set(o.sources).size!==o.sources.length||!o.sources.every(p=>paperCodes.includes(p))||!Number.isInteger(o.count)||!Array.isArray(o.order)||o.order.length!==o.count)return false;
  const pool=new Set(poolIDs(o));if(!o.order.every(uid=>pool.has(uid)))return false;
 }else if(!o.notebook){
  if(!paperCodes.includes(o.paper)||(o.extra||o.onlyExtra)&&o.paper!=='A')return false;
  const eligible=paperIDs(o);
  if(!o.order&&!o.shuffle)o.order=eligible;
  if(!Array.isArray(o.order)||o.order.length!==eligible.length||o.order.some((k,i)=>o.shuffle?!eligible.includes(k):k!==eligible[i]))return false;
 }
 if(!Array.isArray(o.order)||!o.order.length||o.order.length>byID.size||new Set(o.order).size!==o.order.length||!o.order.every(k=>byID.has(k)))return false;
 if(o.mixOpts||o.optionOrders){
  if(!Array.isArray(o.optionOrders)||o.optionOrders.length!==size(o)||!o.optionOrders.every((str,i)=>typeof str==='string'&&[...str].sort().join('')===baseLetters(at(o,i))))return false;
 }
 const posOK=i=>Number.isInteger(i)&&i>=0&&i<size(o);
 if(!Array.isArray(o.viewed)||!o.viewed.every(posOK))o.viewed=[];
 return posOK(o.pos)&&o.flags.every(posOK)&&o.picks.length===size(o)&&o.picks.every((s,i)=>typeof s==='string'&&/^[A-E]{0,2}$/.test(s)&&s.length<=at(o,i).key.length&&new Set(s).size===s.length&&Array.from(s).every(l=>letters.indexOf(l)<at(o,i).opts.length));
}

// Progress counts graded attempts per stable question ID. Removing a
// notebook entry or aging out of the 30-result history never removes them.
function tally(uid, right) {
 const item = db.progress[uid] ??= {right:0, wrong:0};
 if (right) item.right++;
 else item.wrong++;
}
const percent=(count,total)=>total ? Math.round(count*1000/total)/10 : null;
// A retry replaces the previous verdict for this question in the outline.
// Retain lifetime counts for comparison, even after a notebook clean-up.
function statsFor(ids) {
 let right=0, seen=0, attempts=0, allRight=0;
 for (const uid of ids) {
  const item=db.progress[uid];
  if (!item || !(item.right+item.wrong)) continue;
  seen++;
  if(db.latest[uid])right++;
  allRight+=item.right;
  attempts+=item.right+item.wrong;
 }
 return {right,wrong:seen-right,seen,rate:percent(right,seen),
  attempts,allRight,cumulativeRate:percent(allRight,attempts)};
}
function restoreLatest(saved,hasNotebook){
 // In pre-upgrade saves a wrong answer always creates a notebook entry.
 // A later correct answer marks it solved, after which it can be removed.
 const known=new Map();
 if(!hasNotebook){
  const history=[...db.records,...Object.values(db.drafts).filter(d=>d.instant)];
  history.sort((a,b)=>(a.finished||a.changed||0)-(b.finished||b.changed||0));
  for(const o of history)o.order.forEach((uid,i)=>{
   if(complete(o,i))known.set(uid,correct(o,i));
  });
 }
 for(const [uid,{right,wrong}] of Object.entries(db.progress)){
  if(!right&&!wrong)continue;
  if(typeof saved?.[uid]==='boolean')db.latest[uid]=saved[uid];
  else if(!right||!wrong)db.latest[uid]=right>0;
  else db.latest[uid]=known.get(uid)??db.mistakes[uid]?.solved??true;
 }
}
function restoreProgress(saved) {
 if (saved && typeof saved==='object' && !Array.isArray(saved)) {
  const valid=n=>Number.isSafeInteger(n) && n>=0;
  for(const [uid,item] of Object.entries(saved)) {
   if(byID.has(uid) && valid(item?.right) && valid(item?.wrong))
    db.progress[uid]={right:item.right,wrong:item.wrong};
  }
  return;
 }
 // Old closed-book drafts were never graded. Revealing an answer does not count.
 const graded=[...db.records, ...Object.values(db.drafts).filter(d=>d.instant)];
 for (const o of graded) o.order.forEach((uid,i)=>{
  if (complete(o,i)) tally(uid,correct(o,i));
 });
 // Mistakes may predate the available history, or overlap it. Only take
 // the larger known count. A solved entry proves at least one correct retry.
 for (const [uid,m] of Object.entries(db.mistakes)) {
  const item=db.progress[uid] ??= {right:0,wrong:0};
  item.wrong=Math.max(item.wrong,m.count);
  if (m.solved) item.right=Math.max(item.right,1);
 }
}
// Called once per locked answer or once per question at deferred submission.
function recordJudgement(o,i,when=Date.now()){
 if(!complete(o,i))return;
 const uid=o.order[i],right=correct(o,i);
 db.latest[uid]=right;
 tally(uid,right);
 updateMistake(o,i,when);
}
function updateMistake(o,i,when){
 const uid=o.order[i],entry=db.mistakes[uid];
 if(correct(o,i)){
  if(entry)entry.solved=true;
 }else{
  db.mistakes[uid]={count:(entry?.count||0)+1,solved:false,last:when};
 }
}
// The legacy snapshot remains readable even when an older tab is still open.
// Each write reloads the current snapshot *inside* the cross-tab lock.
const legacyKey='ctfl-cn-401-v1';
const storageKey='ctfl-cn-401-v2';
const validId=id=>typeof id==='string' && /^(?:[a-f0-9]{32}|legacy-[dr]-[0-9]+)$/.test(id);
function newId(){
 return Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
}
function draftFor(settings){
 const group=keyOf(settings);
 return Object.values(db.drafts).filter(d=>keyOf(d)===group).sort((a,b)=>b.changed-a.changed)[0];
}
function refresh(){
 const read=storage=>storage.getItem(storageKey)??storage.getItem(legacyKey);
 let raw;
 try{raw=read(localStorage);canStore=true}
 catch{canStore=false;try{raw=read(sessionStorage)}catch{return}}
 const stored=JSON.parse(raw||'null');
 db={drafts:Object.create(null),records:[],mistakes:{},progress:{},latest:{}};
 if(stored?.drafts&&Array.isArray(stored.records)){
  for (const [i,o] of Object.values(stored.drafts).entries()){
   if(!usable(o))continue;
   if(!validId(o.id))o.id='legacy-d-'+i;
   db.drafts[o.id]=o;
  }
  db.records=stored.records.filter(o=>usable(o)&&total(o)===size(o)).slice(0,30);
  db.records.forEach((o,i)=>{if(!validId(o.id))o.id='legacy-r-'+i});
  if(stored.mistakes&&typeof stored.mistakes==='object'){
   for(const [id,item] of Object.entries(stored.mistakes)){
    if(byID.has(id)&&Number.isSafeInteger(item?.count)&&item.count>0)
     db.mistakes[id]={count:item.count,solved:item.solved===true,last:Number(item.last)||0};
   }
  }else{
   const timeline=[...db.records,...Object.values(db.drafts).filter(d=>d.instant)];
   timeline.sort((a,b)=>(a.finished||a.changed||0)-(b.finished||b.changed||0));
   for(const o of timeline)o.order.forEach((id,i)=>{
    if(complete(o,i))updateMistake(o,i,o.finished||o.changed||0);
   });
  }
  restoreProgress(stored.progress);
  restoreLatest(stored.latest,!!stored.mistakes);
 }
}
try{refresh()}catch{canStore=false}
function persist(){
 const storage=canStore?localStorage:sessionStorage;
 storage.setItem(storageKey,JSON.stringify(db));
}
function saveDraft(o){
 o.changed=Date.now();
 o.revision=(o.revision||0)+1;
 db.drafts[o.id]=JSON.parse(JSON.stringify(o));
 persist();
}
// A readwrite transaction on the same IndexedDB store also serializes
// callers on browsers without Web Locks. No answers are kept in this store.
let mutex;
function fallbackLock(task){
 return new Promise((resolve,reject)=>{
  const start=connection=>{
   const tx=connection.transaction('queue','readwrite');
   const req=tx.objectStore('queue').get('write');
   req.onsuccess=()=>{try{resolve(task())}catch(e){reject(e)}};
   tx.onabort=()=>reject(tx.error);
  };
  if(mutex)return start(mutex);
  const open=indexedDB.open('ctfl-coordination',1);
  open.onupgradeneeded=()=>open.result.createObjectStore('queue');
  open.onsuccess=()=>{mutex=open.result;start(mutex)};
  open.onerror=()=>reject(open.error);
 });
}
function locked(task){
 const transact=()=>{refresh();return task()};
 if(navigator.locks?.request)return navigator.locks.request(storageKey,transact);
 if(!canStore)return Promise.resolve().then(transact);
 return fallbackLock(transact);
}

export {
  families, paperCodes, isOriginal, paperTitle, label, letters,
  letter, byID, shuffled, isMix, paperIDs, poolIDs,
  size, keyOf, mode, sessionName, summaryName, hasSource,
  reference, at, quiz, complete, total, correct,
  numRight, regularRight, stamp, pageRef, db, mistakeCount,
  sampleMix, baseLetters, optionsFor, visibleLetter, visibleAnswer, persist,
  recordJudgement, canStore, isStudy, studyIDs, statsFor,
  newId, validId, saveDraft, locked, storageKey, refresh, draftFor
};
