// node --test _tools/progress.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 db, recordJudgement, statsFor, studyIDs, refresh, persist, storageKey
} from '../assets/engine.js';

const values=new Map();
Object.defineProperty(globalThis,'localStorage',{value:{
 getItem:key=>values.get(key)??null,
 setItem:(key,value)=>values.set(key,value)
},configurable:true});
const reset=()=>{values.clear();refresh()};
const answer=(id,pick)=>recordJudgement({order:[id],picks:[pick]},0);
const score=(scope,source='all')=>statsFor(studyIDs({scope,source}));
test('a correction changes the latest score without erasing past attempts',()=>{
 reset();
 assert.equal(score('4').rate,null);
 answer('E:20','A');
 assert.equal(score('4.2.1').wrong,1);
 answer('E:20','B');
 assert.equal(score('4').rate,100);
 assert.equal(score('4.2.1').wrong,0);
 assert.equal(score('4.2.1').cumulativeRate,50);
 assert.equal(db.mistakes['E:20'].solved,true);
 delete db.mistakes['E:20'];
 persist();
 refresh();
 assert.equal(score('4.2.1').rate,100);
 answer('E:20','A');
 assert.equal(score('4').rate,0);
 assert.equal(score('4').cumulativeRate,33.3);
 assert.equal(db.mistakes['E:20'].solved,false);
});
test('each grade replaces only the matching UID within the selected source',()=>{
 reset();
 answer('A:20','A');answer('E:20','B');answer('D:20','B');
 assert.equal(score('4').seen,2);
 assert.equal(score('4').rate,50);
 assert.equal(score('4.2.1','official').rate,0);
 assert.equal(score('4.2.1','original').rate,100);
 answer('D:20','BE');answer('A:20','B');
 assert.equal(score('4').rate,100);
 assert.equal(score('4').attempts,4);
 assert.equal(score('4').seen,3);
 assert.equal(score('3').rate,null);
});
test('older saves retain totals and distinguish open, corrected and removed mistakes',()=>{
 for(const key of ['ctfl-cn-401-v1',storageKey]){
  reset();
  const counts={right:2,wrong:1};
  const progress={'E:20':counts,'F:20':counts,'G:20':counts};
  const mistakes={'E:20':{count:1,solved:false},'F:20':{count:1,solved:true}};
  values.set(key,JSON.stringify({progress,mistakes,drafts:{},records:[]}));
  refresh();
  assert.deepEqual(db.progress,progress);
  assert.deepEqual(db.latest,{'E:20':false,'F:20':true,'G:20':true});
  answer('E:20','B');persist();refresh();
  assert.equal(score('4.2.1').rate,100);
  assert.equal(score('4.2.1').cumulativeRate,70);
 }
});
