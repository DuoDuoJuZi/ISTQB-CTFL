import { isOriginal, label, letters, letter, byID, isMix, size, mode, sessionName, hasSource, reference, at, quiz, complete, total, correct, numRight, pageRef, db, optionsFor, visibleLetter, visibleAnswer, canStore, isStudy, saveDraft, locked } from './engine.js?v=8';
import { $, app, nav, pop, icon, esc, btn, topTools, topPage, toggleTheme, support, bookLink, msg, showDialog, confirmBox, scoreParts, renderParts, storageError, clearSolved } from './ui.js?v=8';
import { retry, goBack, editAttempt, saveAnswer, archive, submitRun } from './attempts.js?v=8';
import {reading} from './reading.js?v=8';

let run, state, filter='all', reviewIds=[], peeking=false, removal=[];
function saveRun(){saveDraft(run)}
function displayParts(q,part,i=run.pos){
 return renderParts(q,part,i,part==='exp'?explanationParts(q,i):q[part],text=>mappedExplanation(q,i,text));
}
function removeMistakes(ids){
 clearSolved(ids);
 if(state==='result')results(false,true);
 else renderQ(true);
}
const availableToRemove=()=>run.order.filter((uid,i)=>correct(run,i)&&db.mistakes[uid]?.solved);
function menu(){
 let content='';
 if(state==='review')content+=btn('result',icon('grid')+'答题结果','nav-btn');
 if(state==='result')content+=bookLink();
 if(state==='exam'&&run.notebook)content+=btn('book',icon('notebook')+'返回错题本','nav-btn');
 content+=btn('home',icon('home')+(isStudy(run)?'返回大纲':'返回选卷'),'nav-btn');
 nav.innerHTML=content+topTools();
}
function askCleanup(ids){
 if(!ids.length)return;
 removal=ids;
 const scope=[...new Set(ids.map(id=>byID.get(id).paper))].join('、');
 confirmBox('移除已答对的错题？','将从错题本移除 '+scope+' 卷共 '+ids.length+' 道已答对的题目，练习记录会保留。以后再次答错时会重新收录。','removeBatch','确认移除');
}
function mistakeFeedback(q,good){
 const entry=db.mistakes[q.uid];
 if(!entry)return '';
 if(good&&entry.solved)return '<div class="booknotice">'+icon('notebook')+'<span>这道错题已答对</span>'+btn('remove','从错题本移除','quiet','data-id="'+q.uid+'"')+'</div>';
 if(!good&&!reviewing())return '<div class="booknotice">'+icon('notebook')+'<span>已收录到错题本 · 累计答错 '+entry.count+' 次</span></div>';
 return '';
}
function resultBook(){
 const trouble=run.order.filter((uid,i)=>!correct(run,i)&&db.mistakes[uid]).length;
 const fixed=availableToRemove().length;
 if(!trouble&&!fixed)return '';
 return `<div class="panel bookresult"><div class="mid">${icon('notebook')}<b>错题本</b></div><div class="resultlinks">
 ${trouble?btn('thisBook','选练本次错题 ('+trouble+')','quiet'):''}${fixed?btn('cleanResult','移除本次答对的错题 ('+fixed+')','quiet'):''}</div></div>`;
}
// Build a group for each option in the original answer key. Each group keeps
// all of its paragraphs. Shared examples and conclusions stay outside the list.
function explanationParts(q,i){
 const lead=[],tail=[],groups=new Map();
 const add=(orig,str)=>{
  if(!groups.has(orig))groups.set(orig,[]);
  groups.get(orig).push(str);
 };
 let current='';
 for(const [j,v] of q.exp.entries()){
  if(typeof v!=='string'){lead.push(v);continue}
  // C17 repeats the descriptions A–D from the matching exercise before the verdicts.
  if(q.uid==='C:17'&&j>=6&&j<=9){lead.push(v[0].toUpperCase()+'. '+v.slice(3));continue}
  // B20 has a shared definition, a second breakdown per option, and a conclusion.
  if(q.uid==='B:20'){
   if(j>=5&&j<8){lead.push(v);continue}
   if(j>=33){tail.push(v);continue}
  }
  // In B23, the four test sequences are followed by a separate list of verdicts.
  if(q.uid==='B:23'){
   const test=v.match(/^测试([a-e])）/);
   if(test){add(test[1].toUpperCase(),v);continue}
  }
  const option=v.match(/^([a-e])\) ([\s\S]+)/);
  if(option){
   current=option[1].toUpperCase();
   let body=option[2];
   // B20 and D4 contain verdicts inconsistent with their own keys and reasoning.
   if(q.uid==='B:20'||q.uid==='D:4'){
    body=body.replace(/^(不?正确)(?=。)/,q.key.includes(current)?'正确':'不正确');
   }
   if(q.uid==='B:23'&&groups.has(current))groups.get(current).unshift(body);
   else add(current,body);
  }else if(current)add(current,v);
  else lead.push(v);
 }
 const rows=[];
 for(const [j,orig] of [...optionsFor(run,i)].entries()){
  if(groups.has(orig))rows.push({badge:letter(j),paragraphs:groups.get(orig)});
 }
 return [...lead,...rows,...tail];
}
const reviewing=()=>state==='review';
const revealed=i=>reviewing()||run.instant&&complete(run,i);
function mappedExplanation(q,i,text){
 // Remap references to answers only, never matching-task codes (1A, 2B) or formula variables.
 if(!run.mixOpts||!(q.paper==='A'||['B:20','B:22','B:23','B:24'].includes(q.uid)))return text;
 const asShown=l=>visibleLetter(run,i,l.toUpperCase());
 if(q.uid==='B:20')text=text.replace('（b、c、d）','（'+[...'bcd'].map(asShown).sort().join('、')+'）');
 return text.replace(/(^|[^A-Za-z])([a-e])(?![A-Za-z])/g,(_,lead,l)=>lead+asShown(l));
}
function citation(q){
 const source=isOriginal(q.paper)
  ? `原创卷 ${q.paper} · CTFL v4.0.1 中文大纲（CN2.1）第 ${q.page} 页起`
  : `来源于 ${q.paper} 卷答案第 ${pageRef(q,'a')} 页 · 问题第 ${pageRef(q,'q')} 页`;
 return `${source} · ${q.lo} · ${q.level}`;
}
function feedback(q,i,peek=false){
 const good=correct(run,i),done=complete(run,i);
 const yours=label(visibleAnswer(run,i,run.picks[i]))||'未作答';
 const key=label(visibleAnswer(run,i,q.key));
 const title=done?(good?'回答正确':'回答错误'):'参考答案';
 return `<section class="explain" id="feedback"><div class="status ${done?(good?'correct':'incorrect'):'ungraded'}" role="status">
 <strong>${icon(done?(good?'good':'bad'):'book')}${title}</strong>
 <span>你的答案 <b>${yours}</b></span><span>正确答案 <b>${key}</b></span></div>
 ${peek?'<p class="peeknote">仅显示本题解析，仍可修改答案。交卷时按最后的选择计分。</p>':mistakeFeedback(q,good)}
 <h3>${icon('book')}答案解析</h3>
 <div class="analysis">${displayParts(q,'exp',i)}</div>
 <div class="cite">${citation(q)}</div></section>`;
}
function peekAnswer(){
 if(state!=='exam'||run.instant)return;
 peeking=!peeking;
 if(peeking){
  run.viewed??=[];
  if(!run.viewed.includes(run.pos))run.viewed.push(run.pos);
  saveRun();
 }
 renderQ(true);
 const ctl=$('[data-do="peek"]');
 ctl?.focus({preventScroll:true});
 if(peeking&&ctl)ctl.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function numberMap(report=false){
 const read=report||reviewing();
 const n=quiz(run),resultFilter=report?filter:reviewing()?filter:'all';
 const first=n.findIndex((_,j)=>!complete(run,j));
 const ids=report?matching():reviewing()?reviewIds:n.map((_,j)=>j);
 let group=false;
 const cells=ids.map(i=>{
  const q=n[i],answered=complete(run,i),flag=run.flags.includes(i),final=answered&&(read||run.instant),ok=final&&correct(run,i);
  const status=final?(ok?'correct':'incorrect'):(answered?'done':'empty');
  const desc=final?(ok?'答对':'答错'):(answered?'已答':'未答');
  const cur=!report&&i===run.pos,locked=!read&&first>=0&&i>first&&!answered;
  const groupTitle=!hasSource(run)&&!run.onlyExtra&&!group&&i>=40?'<div class="gridtitle">附加题</div>':'';if(i>=40)group=true;
  const position=hasSource(run)?i+1:q.id;
  const source=report&&hasSource(run)?'<small class="orig-id">'+q.paper+' · '+q.id+'</small>':'';
  const caption='第 '+position+' 题，'+reference(q)+'，'+desc+(flag?'，已标记':'');
  return groupTitle+btn(report?'detail':'jump',position+source+(report?'<small>'+visibleAnswer(run,i,run.picks[i])+' '+(ok?'✓':'×')+'</small>':''),'num '+status+(flag?' flagged':'')+(cur?' current':''),'data-i="'+i+'" aria-label="'+caption+'" '+(cur?'aria-current="step" ':'')+(locked?'disabled':''))
 }).join('');
 const legend=(read||run.instant?'<span><i class="correct"></i>答对</span><span><i class="incorrect"></i>答错</span>':'<span><i class="done"></i>已答</span>')+(read?'':'<span><i class="empty"></i>未答</span>')+'<span><i class="flag"></i>标记</span>';
 return `${report?'':`<div class="between"><h2>${resultFilter==='wrong'?'错题':resultFilter==='flag'?'已标记':'答题卡'}</h2><span class="muted">${read?ids.length+' 题':'已答 '+total(run)+' / '+size(run)}</span></div>`}
 <div class="grid">${cells||'<div class="nothing">'+(resultFilter==='flag'?'没有标记的题目':'全部答对，没有错题')+'</div>'}</div><div class="legend">${legend}</div>`;
}
function questionTitle(i){return !hasSource(run)&&at(run,i).extra?'附加题 '+at(run,i).id:'第 '+(i+1)+' 题'}
function renderQ(stay=false){
 if(!stay)peeking=false;
 const i=run.pos,q=at(run,i),read=reviewing(),view=revealed(i),picks=run.picks[i],multi=q.key.length>1,done=complete(run,i),marked=run.flags.includes(i),len=size(run);
 const index=read?reviewIds.indexOf(i):i;
 const end=index===(read?reviewIds.length:len)-1;
 const ready=read||total(run)===len;
 const submitButton=()=>run.notebook&&run.instant?btn('finishBook','完成练习'):btn('submit',icon('check')+'交卷');
 const nextBtn=read?(end?btn('result','查看结果'):btn('next','下一题')):
 (end&&ready?submitButton():btn('next',end?'继续作答':'下一题','primary',done?'':'disabled'));
 const count=read?((index+1)+' / '+reviewIds.length):(multi&&!view?'已选 '+picks.length+' / 2 项':'');
 const fullTitle=questionTitle(i);
 menu();document.title=sessionName(run)+' · '+fullTitle+' · #'+run.id.slice(-5)+' · CTFL 练习室';
 app.innerHTML=`<div class="between subbar"><div class="mid"><h1>${sessionName(run)}</h1><span class="pill">${read?(filter==='wrong'?'错题解析':filter==='flag'?'标记回顾':'试卷回顾'):mode(run)}</span></div>
 <span class="muted narrowhide">${read?(isOriginal(q.paper)?'大纲第 '+q.page+' 页':'原卷第 '+pageRef(q,'q')+' 页'):'共 '+len+' 题 · #'+run.id.slice(-5)}</span>${btn('map',icon('grid')+'答题卡','nav-btn mobile')}</div>
 ${!canStore?'<p class="callout">本页只能临时保存进度，关闭标签页后可能丢失。</p>':''}
 <div class="exam"><article class="sheet panel">
 <div class="between"><div class="question-label"><div class="counter">${fullTitle} <span>/ ${hasSource(run)?len:at(run,i).extra?26:40}</span></div><span class="pill">${multi?'多选 · 选 2 项':'单选题'}</span></div>
 ${read?(marked?'<span class="mark on tool">'+icon('mark',true)+'已标记</span>':''):btn('flag',icon('mark',marked)+(marked?'已标记':'标记'),'tool mark'+(marked?' on':''),'aria-pressed="'+marked+'"')}</div>
 <div class="barline"><span style="width:${100*(read?index+1:total(run))/(read?reviewIds.length:len)}%"></span></div>
 ${hasSource(run)?`<div class="origin">${run.shuffle?icon('mix')+' 乱序　':''}原题　${reference(q)}</div>`:''}
 <div class="stem">${displayParts(q,'stem')}</div>
 ${multi&&!view?'<p class="multi-info">'+(run.instant?'选满 2 项后立即判分，选满前可点选取消。':'请选择 2 项，改选时先点已选项取消。')+'</p>':''}
 <div class="choices${multi?' multi':''}" role="group" aria-label="${multi?'请选择两项':'请选择一项'}">${[...optionsFor(run,i)].map((orig,j)=>{
  const text=q.opts[letters.indexOf(orig)];
  const l=letter(j),chosen=picks.includes(orig),isKey=(view||peeking)&&q.key.includes(orig);
  const css=view||peeking?(isKey?'right':chosen?'wrong':''):chosen?'chosen':'';
  const verdict=view||peeking?(isKey?'正确选项':chosen?'回答错误':''):'';
  return btn('pick','<span class="token">'+l+'</span><span class="text">'+esc(text)+'</span>'+(css?icon(css==='wrong'?'cross':'check'):''),
   'choice '+css,'aria-pressed="'+chosen+'" data-l="'+l+'" '+(view?'disabled ':'')+(verdict?'aria-label="'+l+' '+esc(text)+' '+verdict+'"':''));
 }).join('')}</div>
 ${!read&&!run.instant?btn('peek',icon('eye')+(peeking?'收起本题答案及解析':'查看本题答案及解析'),'peek-btn','aria-expanded="'+peeking+'"'):''}
 ${view||peeking?feedback(q,i,peeking):''}
 ${reading(q,done,read,run.always===true)}
 <div class="sheetfoot">${btn('prev','上一题','secondary',index===0?'disabled':'')}
 ${!read&&ready&&!end?(run.notebook&&run.instant?btn('finishBook','完成练习','quiet'):btn('submit','交卷','quiet')):read&&!end?btn('result','返回结果','quiet'):'<span class="count">'+count+'</span>'}
 ${nextBtn}</div></article>
 <aside class="sidebar panel">${numberMap()}</aside></div>`;
 if(!stay)topPage();
 if($('.sidebar .current')){const a=$('.sidebar'),e=$('.sidebar .current');if(e.offsetTop+e.offsetHeight>a.clientHeight)a.scrollTop=e.offsetTop-a.clientHeight/2}
}
function pick(l){
 const i=run.pos,q=at(run,i);if(state!=='exam'||revealed(i)||!q.opts[letters.indexOf(l)])return;
 l=optionsFor(run,i)[letters.indexOf(l)];
 const cur=run.picks[i],n=q.key.length;
 if(n===1)run.picks[i]=l;
 else if(cur.includes(l))run.picks[i]=cur.replace(l,'');
 else if(cur.length>=n){msg('已选满 2 项，请先取消其中一项');return}
 else run.picks[i]=(cur+l).split('').sort().join('');
 peeking=false;

 const old=window.scrollY;
 saveAnswer(run,i);renderQ(true);
 window.scrollTo(0,old);
 if(revealed(i)){
  const el=$('#feedback'),bottom=$('.sheetfoot').getBoundingClientRect().top;
  if(el.getBoundingClientRect().top+Math.min(212,el.clientHeight)>bottom){
   window.scrollBy({top:Math.max(0,el.getBoundingClientRect().top-Math.min(180,innerHeight*.25)),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
 }else $('.choice[data-l="'+visibleLetter(run,i,l)+'"]')?.focus({preventScroll:true});
}
function go(j){
 if(!Number.isInteger(j)||j<0||j>=size(run))return;
 if(reviewing()){if(!reviewIds.includes(j))return}
 else{
  const first=quiz(run).findIndex((_,i)=>!complete(run,i));
  if(first>=0&&j>first&&!complete(run,j))return;
 }
 run.pos=j;if(!reviewing())saveRun();renderQ();
}
function step(dir){
 const i=run.pos;
 if(reviewing())return go(reviewIds[reviewIds.indexOf(i)+dir]);
 if(dir>0&&!complete(run,i))return;
 let j=i+dir;
 const first=quiz(run).findIndex((_,k)=>!complete(run,k));
 if(dir>0&&first>=0&&(j>=size(run)||j>first&&!complete(run,j)))j=first;
 go(j);
}
function submit(){
 if(state!=='exam'||total(run)!==size(run))return;
 const n=run.flags.length;
 confirmBox('确认交卷？','已完成'+sessionName(run)+'的全部 '+size(run)+' 题。'+(run.viewed?.length?'你查看过 '+run.viewed.length+' 题的解析，按最终答案计分。':'')+(n?'其中有 '+n+' 道标记题。':'')+'交卷后可查看成绩及每道题的解析，答案将无法修改。','finish','确认交卷','返回检查');
}
function matching(){
 return quiz(run).map((_,i)=>i).filter(i=>filter==='wrong'?!correct(run,i):filter==='flag'?run.flags.includes(i):true);
}
function results(reset=false,stay=false){
 state='result';if(reset)filter='all';menu();
 const [scoreText,scoreSub]=scoreParts(run);
 const n=size(run),right=numRight(run),bad=n-right,ratio=Math.round(right/n*1000)/10;
 document.title=sessionName(run)+' · 答题结果';
 app.innerHTML=`<div class="between subbar"><div class="mid"><h1>答题结果</h1><span class="pill">${sessionName(run)}</span></div><span class="muted">${mode(run)}</span></div>
 <section class="panel result"><div class="metrics"><div class="ring" style="--pct:${ratio}%"><div><b>${ratio}%</b><small>总正确率</small></div></div>
 <div class="score"><h2>${scoreText}</h2>${scoreSub?'<p>'+scoreSub+'</p>':''}${run.viewed?.length?'<p>查看过解析 '+run.viewed.length+' 题</p>':''}
 <div class="scores"><span>共 ${n} 题</span><span class="good">答对 ${right} 题</span><span class="bad">答错 ${bad} 题</span></div></div>
 <div class="action">${btn('inspect',bad?'查看错题':'查看解析')}${btn('retry',icon('again')+(isMix(run)?'重新组卷':'再做一次'),'secondary')}</div></div></section>
 ${support()}
 ${resultBook()}
 <section class="panel resultgrid${hasSource(run)?' origin-grid':''}"><div class="between"><h2>逐题对照</h2><div class="filters">${[['all','全部',n],['wrong','错题',bad],['flag','标记',run.flags.length]].map(([f,s,m])=>btn('filter',s+' '+m,'chip '+(filter===f?'active':''),'data-f="'+f+'" aria-pressed="'+(filter===f)+'"')).join('')}</div></div>
 <p class="muted" style="margin-top:12px">${hasSource(run)?'每格显示练习序号、原卷题号和你的答案。点击查看解析。':'题号下方为你的答案，点击题号查看正确答案和解析。'}</p>${numberMap(true)}</section>`;
 if(!stay)topPage();
}
function detail(i){reviewIds=matching();if(!reviewIds.includes(i))return;state='review';go(i)}

function exitPractice(toBook){
 if(state==='exam' && run.notebook && run.instant && total(run)===size(run))archive(run);
 goBack(run,toBook);
}
function finish(){
 if(state!=='exam'||total(run)!==size(run))return;
 pop.close();
 submitRun(run);
}
function perform(task){
 if(state==='exam')return editAttempt(run,task).catch(storageError);
 return locked(task).catch(storageError);
}
function command(b){
 const {do:act,l,id,f,part}=b.dataset,i=Number(b.dataset.i);
 switch(act){
  case 'theme':toggleTheme(menu);break;
  case 'peek':peekAnswer();break;
  case 'close':pop.close();break;
  case 'home':exitPractice(false);break;
  case 'book':exitPractice(true);break;
  case 'thisBook':goBack(run,true,true);break;
  case 'retry':retry(run)?.catch(storageError);break;
  case 'finishBook':if(run.notebook&&run.instant)finish();break;
  case 'remove':removeMistakes([id]);break;
  case 'cleanResult':askCleanup(availableToRemove());break;
  case 'removeBatch':pop.close();removeMistakes(removal);removal=[];break;
  case 'pick':pick(l);break;
  case 'prev':step(-1);break;
  case 'next':step(1);break;
  case 'flag':if(state==='exam'){run.flags=run.flags.includes(run.pos)?run.flags.filter(j=>j!==run.pos):[...run.flags,run.pos];saveRun();renderQ(true);$('.mark').focus({preventScroll:true})}break;
  case 'map':showDialog(sessionName(run),numberMap(),'dialogmap');break;
  case 'jump':pop.close();go(i);break;
  case 'zoom':{const media=at(run,run.pos)[part][i];showDialog(media.alt,'<img data-do="bigger" src="'+media.img+'" alt="'+esc(media.alt)+'">','zoom');break}
  case 'bigger':b.classList.toggle('enlarged');break;
  case 'submit':submit();break;
  case 'finish':finish();break;
  case 'filter':filter=f;results(false,true);break;
  case 'detail':detail(i);break;
  case 'inspect':filter=numRight(run)===size(run)?'all':'wrong';detail(matching()[0]);break;
  case 'result':results();break;
 }
}

document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');
 if(!b||b.disabled||!run)return;
 if(b.dataset.do==='retry')return command(b);
 return perform(()=>command(b));
});
document.addEventListener('change',e=>{
 if(state!=='exam'||!e.target.hasAttribute('data-reading'))return;
 const value=e.target.value;
 return perform(()=>{
  run.always=value==='always';
  saveRun();renderQ(true);
  $('input[data-reading]:checked')?.focus({preventScroll:true});
 });
});
document.addEventListener('keydown',e=>{
 if(pop.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!['exam','review'].includes(state))return;
 if(e.target.closest('.tablewrap, .readingChoices'))return;
 if(/^[a-e]$/i.test(e.key)&&state==='exam')return perform(()=>pick(e.key.toUpperCase()));
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault();return perform(()=>step(e.key==='ArrowLeft'?-1:1));
 }
});
function openExam(attempt){
 run=attempt;
 state='exam';
 renderQ();
}
function openResults(attempt){
 run=attempt;
 results(true);
}
export {openExam,openResults};
