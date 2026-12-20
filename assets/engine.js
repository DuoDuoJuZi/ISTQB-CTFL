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
const size=o=>o.order?.length??(isMix(o)?o.count:o.onlyExtra?26:o.extra?66:40);
const keyOf=o=>o.notebook?'book':(isMix(o)?'M'+o.sources.join('')+'-'+o.count:o.paper)+(o.onlyExtra?'Y':o.extra?'X':'')+(o.instant?'I':'T')+(o.shuffle?'S':'')+(o.mixOpts?'O':'');
const mode=o=>o.instant?'逐题解析':'闭卷答题';
const sessionName=o=>o.notebook?'错题重练':isMix(o)?'混合卷':o.onlyExtra?'A 卷附加题':paperTitle(o.paper);
const summaryName=o=>o.notebook?'错题重练':isMix(o)?'混合卷 · '+o.sources.join(''):(o.onlyExtra?'A 卷附加题':o.paper+' 卷');
const hasSource=o=>o.notebook||o.shuffle||isMix(o);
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
// Keep this key, session keys and stored source letters compatible with the single-file app.
const storageKey='ctfl-cn-401-v1';
let db={drafts:{},records:[],mistakes:{}},canStore=true;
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
 if(isMix(o)){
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

function persist(){
 try{localStorage.setItem(storageKey,JSON.stringify(db));canStore=true}catch(e){canStore=false}
}
// Called once per locked answer or once per question at deferred submission.
function recordJudgement(o,i,when=Date.now()){
 if(!complete(o,i))return;
 const uid=o.order[i],entry=db.mistakes[uid];
 if(correct(o,i)){
  if(entry)entry.solved=true;
 }else{
  db.mistakes[uid]={count:(entry?.count||0)+1,solved:false,last:when};
 }
}
try{
 const stored=JSON.parse(localStorage.getItem(storageKey)||'null');
 if(stored?.drafts&&Array.isArray(stored.records)){
  for(const o of Object.values(stored.drafts))if(usable(o))db.drafts[keyOf(o)]=o;
  db.records=stored.records.filter(o=>usable(o)&&total(o)===size(o)).slice(0,30);
  if(stored.mistakes&&typeof stored.mistakes==='object'){
   for(const [id,item] of Object.entries(stored.mistakes)){
    if(byID.has(id)&&Number.isSafeInteger(item?.count)&&item.count>0)
     db.mistakes[id]={count:item.count,solved:item.solved===true,last:Number(item.last)||0};
   }
  }else{
   // Import legacy records once, including already graded answers in paused sessions.
   const timeline=[...db.records,...Object.values(db.drafts).filter(d=>d.instant)];
   timeline.sort((a,b)=>(a.finished||a.changed||0)-(b.finished||b.changed||0));
   for(const o of timeline)o.order.forEach((id,i)=>recordJudgement(o,i,o.finished||o.changed||0));
   persist();
  }
 }
}catch(e){canStore=false}

export {
  families, paperCodes, isOriginal, paperTitle, label, letters,
  letter, byID, shuffled, isMix, paperIDs, poolIDs,
  size, keyOf, mode, sessionName, summaryName, hasSource,
  reference, at, quiz, complete, total, correct,
  numRight, regularRight, stamp, pageRef, db, mistakeCount,
  sampleMix, baseLetters, optionsFor, visibleLetter, visibleAnswer, persist,
  recordJudgement, canStore
};
