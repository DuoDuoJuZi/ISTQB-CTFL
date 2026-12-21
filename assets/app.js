import {
  families, paperCodes, isOriginal, paperTitle, label, letters,
  letter, byID, shuffled, isMix, paperIDs, poolIDs,
  size, keyOf, mode, sessionName, summaryName, hasSource,
  reference, at, quiz, complete, total, correct,
  numRight, regularRight, stamp, pageRef, db, mistakeCount,
  sampleMix, baseLetters, optionsFor, visibleLetter, visibleAnswer, persist,
  recordJudgement, canStore, isStudy, studyIDs
} from './engine.js?v=6';
import { chapters } from '../data/syllabus.js';
import { dashboard, studyDialog, studySpec } from './study.js';

const $=s=>document.querySelector(s);
const app=$('#app'),nav=$('#nav'),pop=$('#pop');
const icons={
 github:'<path stroke="none" fill="currentColor" d="M12 .9a11.3 11.3 0 0 0-3.57 22c.57.1.78-.24.78-.54v-2.1c-3.14.69-3.8-1.33-3.8-1.33-.52-1.31-1.26-1.65-1.26-1.65-1.03-.7.08-.7.08-.7 1.14.09 1.74 1.18 1.74 1.18 1 1.73 2.64 1.22 3.28.93.1-.73.4-1.22.72-1.5-2.51-.29-5.15-1.26-5.15-5.59 0-1.23.44-2.24 1.17-3.03-.12-.28-.51-1.43.11-2.99 0 0 .95-.31 3.11 1.15a10.9 10.9 0 0 1 5.66 0C17 5.27 17.95 5.58 17.95 5.58c.62 1.56.23 2.71.12 2.99a4.33 4.33 0 0 1 1.16 3.03c0 4.34-2.65 5.29-5.17 5.57.41.35.77 1.04.77 2.1v3.09c0 .3.2.65.78.54A11.3 11.3 0 0 0 12 .9Z"/>',
 star:'<path d="m12 2.2 3 6.2 6.8 1-4.9 4.8 1.2 6.8-6.1-3.2L5.9 21l1.2-6.8-4.9-4.8 6.8-1Z" fill="currentColor"/>',
 moon:'<path d="M21 13A9 9 0 0 1 11 3a9.25 9.25 0 1 0 10 10Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2" /><path d="M12 20v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 options:'<circle cx="5" cy="6" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="18" r="1.6"/><path d="M10 6h10m-10 6h7m-7 6h10"/>',
 mix:'<path d="M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2c1.5 0 3-1.3 4.2-3M14.5 8.3C15.7 6.9 16.6 6 18 6h3m-3-3 3 3-3 3"/>',
 notebook:'<path d="M7 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM3 7h4m-4 5h4m-4 5h4M11 3v9l3-2 3 2V3"/>',
 clock:'<path d="M3 11a9 9 0 1 1 2.3 7M3 5v6h6M12 7v5l3.5 2"/>',
 info:'<circle cx="12" cy="12" r="9.4"/><path d="M9 9a3 3 0 1 1 4.3 2.7q-1.3.7-1.3 2.1M12 17h.01"/>',
 check:'<path d="m5 12 4.6 4.7L19.6 7"/>',
 list:'<rect x="5" y="4.5" width="14" height="17" rx="2.5"/><rect x="9" y="2" width="6" height="5" rx="1.5" fill="white"/><path d="M9 12h6m-6 4h4"/>',
 add:'<path d="M15 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8l5 5v5M14 3v5h5M8 11h6m-6 4h3m7 0v6m-3-3h6"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 play:'<path fill="currentColor" stroke-width="2.8" d="M6 4.3q0-1.4 1.3-.7l13 7.6q1.2.8 0 1.6l-13 7.6q-1.3.7-1.3-.7Z"/>',
 home:'<path d="m3 11 9-8 9 8m-16-1v10h5v-6h4v6h5V10"/>',
 mark:'<path d="M6 4.8Q6 3 8 3h8q2 0 2 1.8V21l-6-4-6 4Z"/>',
 cross:'<path d="M6 6 18 18M6 18 18 6"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
 good:'<circle cx="12" cy="12" r="9.5"/><path d="m7.5 12 3.1 3.2 6-6.5"/>',
 bad:'<circle cx="12" cy="12" r="9.5"/><path d="m8.7 8.7 6.6 6.6m0-6.6-6.6 6.6"/>',
 book:'<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1Zm0 0v14"/>',
 zoom:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5M10.5 7v7M7 10.5h7"/>',
 again:'<path d="M3 11a9 9 0 1 1 2.3 7M3 5v6h6"/>',
 sheet:'<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8m-8 4h8m-8 4h5"/>'
};
function icon(name,fill=false){return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.85" fill="'+(fill?'currentColor':'none')+'" stroke-linecap="round" stroke-linejoin="round">'+icons[name]+'</svg>'}
function esc(v){return String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
let setup={paper:'A',instant:true,extra:false,onlyExtra:false,shuffle:false,mixOpts:false},state='home',run=null,filter='all',reviewIds=[],notice;
let aScope='main',mixState={sources:paperCodes.slice(),extra:true,count:40,shuffle:true},paperShuffle=false,peeking=false;
const lastPaper = families.map(group => group[0]);
let family = 0;
function rememberPaper(p){
 if(p==='M')return;
 family=isOriginal(p)?1:0;
 lastPaper[family]=p;
}
const draftsByDate=()=>Object.values(db.drafts).sort((a,b)=>b.changed-a.changed);
const recent=draftsByDate().find(d=>!d.notebook&&!isStudy(d));
const recentStudy=draftsByDate().find(isStudy);
let studySource=recentStudy?.source||'all', studyScope='', studyPrefs=null, pendingStudy=null;
const openedChapters=new Set();
function restoreSetup(o){
 if(o.notebook)return;
 if(isStudy(o)){
  studySource=o.source;
  studyScope=o.scope;
  studyPrefs={instant:o.instant,shuffle:!!o.shuffle,mixOpts:!!o.mixOpts};
  if(o.scope.includes('.'))openedChapters.add(o.scope[0]);
  return;
 }
 rememberPaper(o.paper);
 if(isMix(o)&&o.sources.every(isOriginal))family=1;
 if(isMix(o)&&o.sources.every(p=>!isOriginal(p)))family=0;
 if(isMix(o))mixState={sources:o.sources.slice(),extra:!!o.extra,count:o.count,shuffle:o.shuffle};
 else{
  paperShuffle=!!o.shuffle;
  if(o.paper==='A')aScope=o.onlyExtra?'only':o.extra?'both':'main';
 }
 setup={paper:o.paper,instant:o.instant,extra:!!o.extra,onlyExtra:!!o.onlyExtra,shuffle:!!o.shuffle,mixOpts:!!o.mixOpts};
}
if(recent)restoreSetup(recent);
function setting(){
 if(isMix(setup))return {...setup,...mixState,sources:mixState.sources.slice(),extra:mixState.sources.includes('A')&&mixState.extra,onlyExtra:false};
 return {...setup,extra:setup.paper==='A'&&aScope==='both',onlyExtra:setup.paper==='A'&&aScope==='only',shuffle:paperShuffle};
}
const saved=()=>db.drafts[keyOf(setting())];
function saveRun(){run.changed=Date.now();db.drafts[keyOf(run)]=run;persist()}
function startRun(o,ids){
 const order=shuffled(ids,o.shuffle);
 if(o.shuffle&&ids.length>1&&run?.order?.length===ids.length&&order.every((k,i)=>k===run.order[i]))order.push(order.shift());
 const optionOrders=o.mixOpts?order.map(id=>shuffled([...baseLetters(byID.get(id))],true).join('')):undefined;
 run={...o,order,optionOrders,pos:0,picks:Array(order.length).fill(''),flags:[],viewed:[]};
 state='exam';saveRun();renderQ();
}
function resume(o){
 if(!o)return;
 restoreSetup(o);if(o.notebook)bookPrefs={instant:o.instant,shuffle:o.shuffle,mixOpts:!!o.mixOpts};run=o;state='exam';renderQ();
}
function mixError(s){
 if(!isMix(s))return '';
 const max=poolIDs(s).length;
 if(!s.sources.length)return '请至少选择一套试卷';
 if(!Number.isInteger(s.count)||s.count<1||s.count>max)return '请输入 1 到 '+max+' 之间的整数';
 return '';
}
function begin(){
 const o=setting();
 if(mixError(o)){msg(mixError(o));return}
 startRun(o,isMix(o)?sampleMix(o):paperIDs(o));
}
const repoURL='https://github.com/DuoDuoJuZi/ISTQB-CTFL';
const repoLink=(text,cl,title)=>'<a target="_blank" rel="noopener noreferrer" href="'+repoURL+'" title="'+title+'" aria-label="'+title+'" class="'+cl+'">'+text+'</a>';
function support(){
 return `<section class="starline panel">${icon('github')}<span>如果这个练习室对你有帮助，欢迎到 GitHub 给项目点一颗 Star。</span>${repoLink(icon('star')+'GitHub Star','starbtn','前往 GitHub 仓库 DuoDuoJuZi/ISTQB-CTFL')}</section>`;
}
let dark=false;
try{dark=localStorage.getItem('ctfl-theme')==='dark'}catch(e){}
function paintTheme(remember=false){
 if(document.documentElement)document.documentElement.dataset.theme=dark?'dark':'light';
 const meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.content=dark?'#23282e':'#eff5f4';
 if(remember)try{localStorage.setItem('ctfl-theme',dark?'dark':'light')}catch(e){}
}
paintTheme();
function topTools(){
 const title=dark?'切换到浅色模式':'切换到暗色模式';
 return '<span class="navtools">'+repoLink(icon('github'),'circletool','GitHub 项目仓库')+btn('theme',icon(dark?'sun':'moon'),'circletool','aria-label="'+title+'" title="'+title+'"')+'</span>';
}

function msg(t){const el=$('#toast');el.textContent=t;el.className='show';clearTimeout(notice);notice=setTimeout(()=>{el.className=''},2400)}
function topPage(){window.scrollTo({top:0,behavior:'instant'});app.focus({preventScroll:true})}
function btn(action,txt,cl='primary',attr=''){return '<button type="button" class="'+cl+'" data-do="'+action+'" '+attr+'>'+txt+'</button>'}
let bookPaper='all',chosenIDs=new Set(),bookPrefs=null,pendingBook=null,removal=[];
const savedBook=()=>db.drafts.book;
const bookIDs=()=>[...byID.keys()].filter(id=>db.mistakes[id]);
const listedIDs=()=>bookIDs().filter(id=>bookPaper==='all'||byID.get(id).paper===bookPaper);
const availableToRemove=()=>run.order.filter((uid,i)=>correct(run,i)&&db.mistakes[uid]?.solved);
function bookLink(what='错题本'){
 return btn('book',icon('notebook')+what+(mistakeCount()?'<span class="badge">'+mistakeCount()+'</span>':''),'nav-btn booklink');
}
function menu(){
 let content='';
 if(state==='home')content=bookLink()+btn('records',icon('clock')+'<span>练习记录</span>','nav-btn records','aria-label="练习记录" title="练习记录"')+btn('help',icon('info')+'<span>答题说明</span>','nav-btn help','aria-label="答题说明" title="答题说明"');
 else{
  if(state==='review')content+=btn('result',icon('grid')+'答题结果','nav-btn');
  if(state==='result'||(state==='exam'&&run.notebook)){
   content+=state==='exam'?btn('book',icon('notebook')+'返回错题本','nav-btn'):bookLink();
  }
  content+=btn('home',icon('home')+(run&&isStudy(run)&&state!=='book'?'返回大纲':'返回选卷'),'nav-btn');
 }
 nav.innerHTML=content+topTools();
}
function bookView(reset=false,selectWrong=false){
 const old=state==='book'?window.scrollY:0;
 if(reset){
  bookPaper='all';
  chosenIDs=new Set(selectWrong&&run?run.order.filter((id,i)=>db.mistakes[id]&&!correct(run,i)):[]);
 }
 if(!bookPrefs)bookPrefs={instant:true,shuffle:setting().shuffle,mixOpts:setup.mixOpts};
 for(const id of chosenIDs)if(!db.mistakes[id])chosenIDs.delete(id);
 const ids=bookIDs(),d=savedBook();
 if(bookPaper!=='all'&&!ids.some(id=>byID.get(id).paper===bookPaper))bookPaper='all';
 const visible=listedIDs(),solved=ids.filter(id=>db.mistakes[id].solved).length;
 state='book';run=null;menu();document.title='错题本 · CTFL 练习室';
 app.innerHTML=`<section class="bookhead">
 <div><h1>错题本</h1>
 <p>共 <b>${ids.length}</b> 道错题<span>·</span>待巩固 ${ids.length-solved} 题<span>·</span>已答对 ${solved} 题</p></div>
 ${solved?btn('clean','移除已答对的 '+solved+' 题','secondary clean'):''}</section>
 ${d?`<div class="resume book-resume"><span>错题重练 · 已答 ${total(d)} / ${size(d)} 题 · ${mode(d)}${d.shuffle?' · 乱序':''}</span>${btn('continueBook','继续练习','quiet')}</div>`:''}
 ${!canStore?'<p class="callout">浏览器限制本地存储，关闭网页后错题可能丢失。</p>':''}
 ${ids.length?`<div class="booklayout">
 <section class="panel booklist">
 <div class="filters bookfilters" aria-label="按试卷筛选">${['all',...paperCodes].map(p=>{
  const n=p==='all'?ids.length:ids.filter(id=>byID.get(id).paper===p).length;
  return btn('paperFilter',(p==='all'?'全部':p+' 卷')+' <b>'+n+'</b>','chip'+(p===bookPaper?' active':''),'data-f="'+p+'" aria-pressed="'+(p===bookPaper)+'" '+(n?'':'disabled'));
 }).join('')}</div>
 <div class="between booktools" id="bookTools"></div>
 <div id="bookRows">${visible.map(id=>{
  const q=byID.get(id),m=db.mistakes[id];
  const short=q.stem.filter(t=>typeof t==='string').join(' ').replace(/[（(]\s*选择[一两]个选项[。.]?\s*[）)]/g,'');
  return `<div class="bookrow">
  <label class="rowlabel"><input type="checkbox" class="pickbox" data-uid="${id}" ${chosenIDs.has(id)?'checked':''} aria-label="选中${reference(q)}">
  <span class="brief"><span class="briefmeta"><b>${reference(q)}</b><span>错 ${m.count} 次</span>${m.solved?'<span class="cleared">已答对</span>':''}</span>
  <span class="snippet">${esc(short)}</span></span></label>
  <div class="rowlinks">${btn('single','单题练习','quiet','data-id="'+id+'" aria-label="单题练习，'+reference(q)+'"')}
  ${m.solved?btn('remove','移除','quiet mutedLink','data-id="'+id+'" aria-label="从错题本移除'+reference(q)+'"'):''}</div></div>`
 }).join('')}</div>
 </section>
 <aside class="panel booksettings">
 <h2>重练设置</h2>
 <div class="booktoggles">${toggle('bookShuffle','打乱题目顺序','随机排列所选题目','mix',bookPrefs.shuffle)}
 ${toggle('bookOpts','打乱选项顺序','同步调整答案和解析字母','options',bookPrefs.mixOpts)}
 ${toggle('bookInstant','每题公布答案',bookPrefs.instant?'作答后立即查看解析':'闭卷时可单独查看解析','eye',bookPrefs.instant)}</div>
 <div id="bookStart" aria-live="polite"></div>
 </aside></div>`:`<section class="panel emptybook"><span class="toolicon">${icon('notebook')}</span><h2>错题本是空的</h2>
 <p>八套试卷和附加题的错题都会自动收录。关闭每题公布答案时，交卷后收录。</p>${btn('home','去选卷','primary')}</section>`}`;
 if(ids.length)bookControls();
 if(reset)topPage();else window.scrollTo(0,old);
}
function bookControls(){
 const shown=listedIDs(),all=shown.every(id=>chosenIDs.has(id));
 const count=chosenIDs.size,amount=count||shown.length;
 const used=count?bookIDs().filter(id=>chosenIDs.has(id)):shown;
 const papers=[...new Set(used.map(id=>byID.get(id).paper))].join('、');
 $('#bookTools').innerHTML=`<label><input class="pickbox" type="checkbox" id="chooseAll" ${all?'checked':''}>全选当前 ${shown.length} 题</label>
 ${count?btn('unselect','清空选择 ('+count+')','quiet'):'<span class="muted">可跨卷勾选</span>'}`;
 $('#chooseAll').indeterminate=!all&&shown.some(id=>chosenIDs.has(id));
 $('#bookStart').innerHTML=`<div class="bookmessage"><strong>${count?'已选 '+count+' 题':'当前 '+amount+' 题'}</strong><small>${papers} 卷</small></div>
 ${btn('practice',icon('play')+(count?'练习所选':'练习全部')+' ('+amount+')','primary','aria-label="'+(count?'练习所选':'练习当前全部')+amount+'题"')}`;
}
function requestPractice(ids){
 if(!ids.length)return;
 pendingBook={ids:ids.slice(),prefs:{notebook:true,instant:bookPrefs.instant,mixOpts:!!bookPrefs.mixOpts,shuffle:bookPrefs.shuffle&&ids.length>1}};
 const d=savedBook();
 if(d){
  confirmBox('开始新的错题练习？','上次错题重练已答 '+total(d)+' / '+size(d)+' 题。开始新练习会替换该进度，错题本与已交卷的记录会保留。','newBook','开始新练习');
 }else launchPractice();
}
function launchPractice(){
 if(!pendingBook)return;
 const {prefs,ids}=pendingBook;
 pendingBook=null;
 startRun(prefs,ids);
}
function removeMistakes(ids){
 let removed=0;
 for(const uid of ids)if(db.mistakes[uid]?.solved){
  delete db.mistakes[uid];chosenIDs.delete(uid);removed++;
 }
 if(!removed)return;
 persist();
 if(state==='book')bookView();
 else if(state==='result')results(false,true);
 else renderQ(true);
 msg('已从错题本移除 '+removed+' 题');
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
function exitPractice(toBook){
 const here=state==='exam'&&run.notebook;
 if(here&&run.instant&&total(run)===size(run))archiveRun();
 if(toBook)bookView(!here);
 else if(run&&isStudy(run)&&state!=='book'){
  restoreSetup(run);
  home(true);
  focusStudy(runScopeTarget(studyScope));
 }else home();
}

function showDialog(title,html,cl=''){
 pop.className=cl;
 pop.innerHTML='<div class="between dhead"><h2 id="popTitle">'+esc(title)+'</h2>'+btn('close',icon('cross'),'close','aria-label="关闭"')+'</div><div class="dbody">'+html+'</div>';
 if(!pop.open)pop.showModal();else $('.close').focus();
}
function confirmBox(title,body,action,txt,cancel='取消'){
 showDialog(title,'<p>'+body+'</p><div class="dialogBtns">'+btn('close',cancel,'secondary')+btn(action,txt)+'</div>');
}
function help(){
 showDialog('答题说明',`
 <h3>选择试卷</h3><p>A 卷可选 40 道正题、正题加 26 道附加题，或仅做附加题。B–D 卷各有 40 道正题。原创卷 E–H 每卷 40 题，含 38 道单选和 2 道双选。</p>
 <h3>混合卷</h3><p>默认从八套卷中抽取 40 题，包括 A 卷附加题。可指定来源和总题数，按所选卷尽量均分，不重复抽题。只选一套也能组卷。开启附加题时，分给 A 卷的名额会包含附加题。混合卷每题 1 分，合并计分。</p>
 <h3>章节练习与大纲</h3><p>点击“章节练习”，切换全部、官方卷或原创卷，可按章答题。点击章节名展开知识点，再点知识点可看题、单练或整组练习。官方卷包括 A 卷附加题。未完成的练习可从练习记录继续。</p>
 <h3>章节正确率</h3><p>按当前题源中答对次数除以已判分次数计算，整卷、混合卷、章节和错题重练都计入。逐题模式在选满后统计，闭卷只在交卷后统计。灰色表示未练，绿色表示练过且未答错，红色表示曾经答错。移出错题本不会清除历史。</p>
 <p>首次使用时，从本浏览器保留的交卷记录、已判分的练习进度和错题本恢复统计。更早且已无记录的作答无法还原。之后累计统计独立于最近 30 次交卷记录。</p>
 <h3>题目和选项顺序</h3><p>两个乱序开关可以单独使用。答题中途退出后，继续练习会保留题目和选项的顺序。若开启选项乱序，解析会按屏幕上的选项顺序排列，文中的选项字母也会同步更新。</p>
 <h3>错题本</h3><p>逐题公布时，错题立即收录。关闭后，交卷时按最终答案收录。重复答错只累计次数。可按试卷筛选、跨卷勾选或单独练习一道题。答对后可在解析、成绩单或错题本中移除，之后再答错会重新收录。</p>
 <h3>单选与多选</h3><p>单选题选 1 项，多选题选 2 项。多选题须全部选对才能得分。多选题若要改选，请先点已选项取消选择。</p>
 <h3>什么时候看解析</h3><p>开启“每题公布答案”后，选满即判分并锁定答案。关闭后，交卷前可修改选项，也可以点“查看本题答案及解析”，只揭示当前这一题。最终分数以交卷时的选择为准。</p>
 <h3>回看与保存</h3><p>点击答题卡上的已作答题号即可回看。标记可以帮助你找到想要复查的题目。完成整卷后点击“交卷”。${canStore?'进度与最近 30 次交卷记录保存在当前浏览器中。':'当前浏览器限制本地存储，关闭页面后进度可能丢失。'}</p>
 <h3>试题来源</h3><p>A–D 卷来自 ISTQB® 认证测试工程师基础级 4.0.1 版模拟试卷（CSTQB® 中文版）。页码按原文页脚标注。</p>
 <div class="tablewrap"><table><thead><tr><th>试卷</th><th>问题</th><th>答案</th></tr></thead><tbody>${[['A','1.7','1.5','1.3'],['B','1.7','1.3','1.3'],['C','1.6','1.2','1.4'],['D','1.5','1.2','1.3']].map(([p,v,q,a])=>`<tr><td>${p}</td><td>EN${v} CN${q}</td><td>EN${v} CN${a}</td></tr>`).join('')}</tbody></table></div>
 <p class="muted">E–H 卷依据 CTFL v4.0.1 中文大纲（CN2.1）编写，供补充练习，非官方试题。解析标注了对应学习目标和大纲页码。</p>
 <p class="muted">A–D 卷题目、图表和解析版权归原作者及 ISTQB® / CSTQB® 所有。本页仅用于个人非商业练习。</p>`);
}
function paperIcon(p){
 const colors={A:['#e3efff','#aecfff','#488cff','#2359d9'],B:['#ddf8f3','#adebde','#38c8ac','#088a77'],C:['#fff2d9','#ffdda5','#ffb346','#d98311'],D:['#f0eaff','#d9caff','#a18af7','#7453d9']}[families[0][paperCodes.indexOf(p)%4]];
 const [light,dark,edge,txt]=colors;
 return `<svg class="doc" viewBox="0 0 52 58" aria-hidden="true"><defs><linearGradient id="doc${p}" x2=".65" y2="1"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></linearGradient></defs>
 <path d="M5 12Q5 6 11 6H31L44 19V49Q44 55 38 55H11Q5 55 5 49Z" fill="${edge}" opacity=".24" transform="rotate(-9,25,31)"/>
 <path d="M9 8Q9 2 15 2H35L49 16V47Q49 53 43 53H15Q9 53 9 47Z" fill="url(#doc${p})" stroke="${edge}" stroke-opacity=".65" stroke-width="1.2"/>
 <path d="M34.5 2v9q0 5 5 5H49Z" fill="${edge}"/>
 <text x="28.8" y="39.4" text-anchor="middle" font-family="Arial,sans-serif" font-size="27.5" font-weight="700" fill="${txt}">${p}</text></svg>`;
}
function toggle(id,title,desc,image,yes,off=false){
 return `<label class="setting${off?' off':''}"><span class="toolicon">${icon(image)}</span><span><strong>${title}</strong><small>${desc}</small></span><span class="switch"><input id="${id}" role="switch" type="checkbox" aria-label="${title}" ${yes?'checked':''} ${off?'disabled':''}><span class="knob"></span></span></label>`;
}
function mixedIcon(){
 return `<svg class="doc" viewBox="0 0 52 58" aria-hidden="true"><rect x="4" y="7" width="36" height="44" rx="6" transform="rotate(-10 22 29)" fill="#a2ccf2"/><rect x="10" y="4" width="36" height="45" rx="6" transform="rotate(8 28 26)" fill="#6dc2b5"/><rect x="10" y="10" width="38" height="44" rx="6" fill="#d3f1e8" stroke="#50b4a7" stroke-width="1.3"/><path d="M18 24h3c8 0 9 15 16 15h3m-4-4 4 4-4 4M18 39h3c3 0 4-2 6-5m5-7c2-2 3-3 6-3h2m-4-4 4 4-4 4" fill="none" stroke="#0f776b" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function home(keepPosition=false){
 state='home';run=null;menu();document.title='CTFL 练习室 · 选择试卷';
 app.innerHTML=`<section class="hero"><div><h1>选择试卷</h1><p>ISTQB® 认证测试工程师基础级 · 4.0.1 版</p></div>${$('#art').innerHTML}</section>
 <div class="studyToolbar"><div class="families" role="group" aria-label="试卷类型">${['模拟卷','原创卷'].map((name,i)=>
  btn('family',name+' <small>'+families[i][0]+'–'+families[i].at(-1)+'</small>','','data-i="'+i+'" aria-pressed="'+(family===i)+'"')
 ).join('')}</div>
 ${btn('studyJump',icon('book')+'章节练习<span aria-hidden="true">↓</span>','studyJump','aria-controls="study"')}</div>
 <section class="papers" role="radiogroup" aria-label="试卷">${[...families[family],'M'].map(p=>`
 <label class="paper ${setup.paper===p?'selected':''}${p==='M'?' mixed':''}"><input name="paper" type="radio" value="${p}" ${setup.paper===p?'checked':''} aria-label="${p==='M'?'混合卷':paperTitle(p)}"><span class="disc">${icon('check')}</span>${p==='M'?mixedIcon():paperIcon(p)}
 <span class="paper-name">${p==='M'?'混合卷':paperTitle(p)}</span><span class="paper-count">${p==='M'?'自选试卷与题量':p==='A'?'40 题 + 26 道附加题':'40 道正题'}</span></label>`).join('')}</section>
 <h2 class="title">答题设置</h2><div id="settings"></div>
 <section id="study" aria-labelledby="studyHeading">${dashboard(studySource,openedChapters)}</section>`;
 updateSettings();if(!keepPosition)topPage();
}
function focusStudy(selector='#studyHeading'){
 const target=$(selector)||$('#studyHeading');
 target.focus({preventScroll:true});
 target.scrollIntoView({block:selector==='#studyHeading'?'start':'center'});
}
function runScopeTarget(scope){
 return scope.includes('.')?'[data-do="studyTopic"].topicLink[data-id="'+scope+'"]':
  '[data-do="studyExpand"][data-id="'+scope+'"]';
}
function refreshStudy(){
 $('#study').innerHTML=dashboard(studySource,openedChapters);
}
function studyPicker(scope){
 studyScope=scope;
 const s=setting();
 studyPrefs??={instant:s.instant,shuffle:s.shuffle,mixOpts:s.mixOpts};
 const details=studyDialog(scope,studySource,studyPrefs,q=>displayParts(q,'stem',null));
 showDialog(details.title,details.html,'studyDialog');
 $('.studyDialog .dbody').scrollTop=0;
}
function requestStudy(spec){
 const ids=studyIDs(spec);
 if(!ids.length)return;
 pendingStudy={spec,ids};
 const previous=db.drafts[keyOf(spec)];
 if(previous){
  confirmBox('重新开始这组练习？','当前进度已答 '+total(previous)+' / '+size(previous)+' 题。重新开始将替换这组进度，已判分的统计和错题会保留。','newStudy','重新开始');
 }else launchStudy();
}
function launchStudy(){
 if(!pendingStudy)return;
 const {spec,ids}=pendingStudy;
 pop.close();
 pendingStudy=null;
 restoreSetup(spec);
 startRun(spec,ids);
}
function scopePicker(){
 return `<div class="scopeRow"><b>A 卷范围</b><div class="scope" role="radiogroup" aria-label="A 卷范围">${[['main','仅正题',40],['both','正题 + 附加题',66],['only','仅附加题',26]].map(([val,txt,n])=>`<label><input type="radio" name="scope" value="${val}" ${aScope===val?'checked':''}><span>${txt}<small>${n} 题</small></span></label>`).join('')}</div></div>`;
}
function mixPicker(s){
 const available=poolIDs(s).length;
 return `<section class="mixRow">
 <div class="mixGroup"><div class="between"><b>出题范围</b><div class="mixShortcuts">
 ${btn('sourceFamily','仅 A–D','quiet','data-i="0"')}${btn('sourceFamily','仅 E–H','quiet','data-i="1"')}
 ${btn('allSources',s.sources.length===paperCodes.length?'取消全选':'全部选中','quiet')}</div></div>
 <div class="sourcePicks">${paperCodes.map(p=>`<label><input type="checkbox" name="source" value="${p}" ${s.sources.includes(p)?'checked':''}><span>${p} 卷</span></label>`).join('')}</div>
 <label class="mixInc"><input type="checkbox" id="mixExtra" ${s.extra?'checked':''} ${s.sources.includes('A')?'':'disabled'}>加入 A 卷附加题<span>（26 题）</span></label></div>
 <div class="mixGroup"><div class="between"><b>抽取题数</b><small>可选 ${available} 题</small></div>
 <div class="qty"><label><input type="number" id="amount" aria-label="抽取题数" min="1" max="${available}" step="1" inputmode="numeric" value="${s.count||''}" ${available?'':'disabled'}>题</label>
 ${[10,20,40,'全部'].map(n=>btn('quantity',n,'qtyBtn','data-n="'+(n==='全部'?available:n)+'" '+(available?'':'disabled'))).join('')}</div>
 <small id="mixHint" aria-live="polite">${mixHint(s)}</small></div></section>`;
}
function mixHint(s){
 const err=mixError(s);
 if(err)return '<span class="bad">'+err+'</span>';
 if(s.count<s.sources.length)return '题数少于所选卷数，将随机抽取部分试卷。';
 return '各卷尽量均分题量，随机抽取不重复题目。';
}
function actionContent(s){
 const d=saved(),err=mixError(s);
 return `${d?`<div class="resume"><span>本次练习已答 ${total(d)} / ${size(d)} 题</span>${btn('resume','继续答题','quiet')}</div>`:''}
 ${!canStore?'<div class="callout">浏览器已限制本地存储，关闭页面前请完成本次练习。</div>':''}
 <div class="action"><div class="summary row" aria-live="polite">${icon('list')}<span>${isMix(s)?'混合卷':summaryName(s)}</span><i class="sep"></i><span>共 <strong>${err?'—':size(s)}</strong> 题</span><i class="sep"></i><span>${mode(s)}</span></div>
 ${btn('start',icon('play')+(d?'重新开始':'开始答题'),'primary start',err?'disabled':'')}</div>`;
}
function updateSettings(){
 const s=setting();
 document.querySelectorAll('.paper').forEach(el=>el.classList.toggle('selected',el.querySelector('input').checked));
 $('#settings').innerHTML=`<section class="settings panel">
 ${s.paper==='A'?scopePicker():isMix(s)?mixPicker(s):''}
 <div class="setupSwitches">
 ${toggle('shuffle','打乱题目顺序',s.shuffle?'续答时保留本次题序':isMix(s)?'抽题后按原卷顺序排列':'按原卷题号顺序作答','mix',s.shuffle)}
 ${toggle('mixOpts','打乱选项顺序',s.mixOpts?'解析字母按新顺序显示':'按原卷选项顺序显示','options',s.mixOpts)}
 ${toggle('instant','每题公布答案',s.instant?'答完一题立即查看解析':'闭卷时可单独查看解析','eye',s.instant)}
 </div></section><div id="actions">${actionContent(s)}</div>`;
}
function updateSources(arr){
 mixState.sources=arr.slice().sort();
 const max=poolIDs(setting()).length;
 if(max&&mixState.count>max)mixState.count=max;
 updateSettings();
}
function quantityInput(target){
 mixState.count=Number(target.value);
 const s=setting();
 $('#mixHint').innerHTML=mixHint(s);
 $('#actions').innerHTML=actionContent(s);
 target.setAttribute('aria-invalid',String(!!mixError(s)));
}
document.addEventListener('input',e=>{if(state==='home'&&e.target.id==='amount')quantityInput(e.target)});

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
function displayParts(q,part,i=run.pos){
 const blocks=part==='exp'?explanationParts(q,i):q[part];
 const paragraph=text=>'<p>'+esc(mappedExplanation(q,i,text))+'</p>';
 return blocks.map((v,j)=>{
  if(v.badge)return '<div class="ev"><strong>'+v.badge+'</strong><div class="evbody">'+v.paragraphs.map(paragraph).join('')+'</div></div>';
  if(v.rows)return '<div class="tablewrap" tabindex="0" role="region" aria-label="题目表格，可横向滚动"><table><tbody>'+v.rows.map((row,k)=>{
   if(['行动','条件','动作','团队成员的估算'].includes(row[0])&&!row.slice(1).some(Boolean))return '<tr><td class="tblhead" colspan="'+row.length+'">'+esc(row[0])+'</td></tr>';
   let tag=k?'td':'th';
   return '<tr>'+row.map(cell=>'<'+tag+'>'+esc(cell)+'</'+tag+'>').join('')+'</tr>'
  }).join('')+'</tbody></table></div>';
  if(v.img && i===null)return '<img class="studyImage" alt="'+esc(v.alt)+'" src="'+v.img+'">';
  if(v.img)return btn('zoom','<img alt="'+esc(v.alt)+'" style="width:'+v.w+'px" src="'+v.img+'"><span>'+icon('zoom')+'点击放大</span>','diagram','data-part="'+part+'" data-i="'+q[part].indexOf(v)+'"');
  if(v.formula)return '<div class="formula">'+esc(v.formula)+'</div>';
  if(part==='exp')return paragraph(v);
  let text=v.replace(/[（(]\s*选择[一两]个选项[。.]?\s*[）)]/g,'').trim();
  if(!text)return '';
  const cls=/^(?:[a-eA-E]|\d+|[ivxIVX]+)\.(?!\d)|^•/.test(text)?'item':/^o /.test(text)?'item subitem':/^(INPUT:|IF \(|ELSE )/.test(text)?'code':/[?？]$/.test(text)?'ask':'';
  text=text.replace(/^o /,'◦ ').replace(/^([a-eA-E]|\d+|[ivxIVX]+)\.(?=[\u4e00-\u9fff])/,'$1. ');
  return '<p class="'+cls+'">'+esc(text)+'</p>'
 }).join('');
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
function scoreParts(o){
 const n=size(o),r=numRight(o),main=regularRight(o);
 if(isStudy(o))return [(o.scope.includes('.')?'知识点':'章节')+'得分　'+r+' / '+n,summaryName(o)];
 if(o.notebook)return ['重练得分　'+r+' / '+n,''];
 if(isMix(o)){
  const breakdown=o.sources.map(p=>{
   let count=0,good=0;
   o.order.forEach((uid,i)=>{if(at(o,i).paper===p){count++;if(correct(o,i))good++}});
   return count?p+' 卷 '+good+'/'+count:'';
  }).filter(Boolean).join('　');
  const extras=quiz(o).filter(q=>q.extra).length;
  return ['混合卷得分　'+r+' / '+n,breakdown+(extras?' · 含附加题 '+extras+' 题':'')];
 }
 if(o.onlyExtra)return ['附加题得分　'+r+' / 26',''];
 return ['正题得分　'+main+' / 40',o.extra?'附加题　'+(r-main)+' / 26（单独计分）':''];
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
 menu();document.title=sessionName(run)+' · '+fullTitle+' · CTFL 练习室';
 app.innerHTML=`<div class="between subbar"><div class="mid"><h1>${sessionName(run)}</h1><span class="pill">${read?(filter==='wrong'?'错题解析':filter==='flag'?'标记回顾':'试卷回顾'):mode(run)}</span></div>
 <span class="muted narrowhide">${read?(isOriginal(q.paper)?'大纲第 '+q.page+' 页':'原卷第 '+pageRef(q,'q')+' 页'):'共 '+len+' 题'}</span>${btn('map',icon('grid')+'答题卡','nav-btn mobile')}</div>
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
 if(run.instant&&complete(run,i))recordJudgement(run,i);
 const old=window.scrollY;
 saveRun();renderQ(true);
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
function archiveRun(){
 run.finished=Date.now();
 if(!run.instant)run.order.forEach((uid,i)=>recordJudgement(run,i,run.finished));
 db.records.unshift({...run});db.records=db.records.slice(0,30);
 delete db.drafts[keyOf(run)];persist();
}
function finish(){
 if(state!=='exam'||total(run)!==size(run))return;
 pop.close();archiveRun();results(true);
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
function records(){
 const drafts=draftsByDate();
 const history=db.records;
 const stampDate=t=>new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hour12:false});
 const unfinished=drafts.map(o=>btn('load','<span><b>'+stamp(o)+'</b><small>已答 '+total(o)+' / '+size(o)+' 题　'+stampDate(o.changed)+'</small></span><span class="quiet">继续答题</span>','histitem','data-id="'+keyOf(o)+'"')).join('');
 const graded=history.map((o,i)=>btn('past','<span><b>'+stamp(o)+'</b><small>'+scoreParts(o).filter(Boolean).join('　')+'　'+stampDate(o.finished)+'</small></span><span class="quiet">查看结果</span>','histitem','data-i="'+i+'"')).join('');
 showDialog('练习记录',(unfinished?'<h3>进行中</h3><div>'+unfinished+'</div>':'')+(graded?'<h3>已交卷</h3><div>'+graded+'</div>':'')+(!unfinished&&!graded?'<div class="nothing">暂无练习记录，选择一套试卷开始吧。</div>':'')+'<p class="cite">'+(canStore?'记录仅保存在当前浏览器，最多保留最近 30 次交卷。':'浏览器已限制本地存储，关闭页面后记录可能丢失。')+'</p>');
}
function startConfirm(){
 if(mixError(setting()))return;
 if(!saved())return begin();
 confirmBox('重新开始本次练习？','这会清除 '+stamp(setting())+' 的未完成进度。已交卷的记录会保留。','new','重新开始');
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(state==='book'){
  if(['bookInstant','bookShuffle','bookOpts'].includes(t.id)){
   bookPrefs[{bookInstant:'instant',bookShuffle:'shuffle',bookOpts:'mixOpts'}[t.id]]=t.checked;
   bookView();$('#'+t.id).focus({preventScroll:true});return;
  }
  if(t.id==='chooseAll'){
   for(const uid of listedIDs())t.checked?chosenIDs.add(uid):chosenIDs.delete(uid);
   document.querySelectorAll('[data-uid]').forEach(box=>box.checked=t.checked);
   bookControls();$('#chooseAll').focus({preventScroll:true});return;
  }
  if(t.dataset?.uid&&db.mistakes[t.dataset.uid]){
   t.checked?chosenIDs.add(t.dataset.uid):chosenIDs.delete(t.dataset.uid);
   bookControls();
  }
  return;
 }
 if(state!=='home')return;
 if(t.name==='studyPref'){
  if(studyPrefs&&['instant','shuffle','mixOpts'].includes(t.value))studyPrefs[t.value]=t.checked;
  return;
 }
 if(t.name==='paper'){setup.paper=t.value;rememberPaper(t.value)}
 else if(t.name==='scope')aScope=t.value;
 else if(t.name==='source'){
  const sources=new Set(mixState.sources);
  t.checked?sources.add(t.value):sources.delete(t.value);
  updateSources([...sources]);$('input[name="source"][value="'+t.value+'"]')?.focus({preventScroll:true});return;
 }else if(t.id==='mixExtra'){mixState.extra=t.checked;updateSources(mixState.sources);$('#mixExtra')?.focus({preventScroll:true});return}
 else if(t.id==='instant')setup.instant=t.checked;
 else if(t.id==='mixOpts')setup.mixOpts=t.checked;
 else if(t.id==='shuffle'){if(isMix(setup))mixState.shuffle=t.checked;else paperShuffle=t.checked}
 else return;
 updateSettings();
 if(t.id)$('#'+t.id).focus({preventScroll:true});
 if(t.name==='scope')$('input[name="scope"]:checked')?.focus({preventScroll:true});
});
pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const {do:act,l,id,f,part}=b.dataset,i=Number(b.dataset.i);
 switch(act){
  case 'help':help();break;
  case 'theme':dark=!dark;paintTheme(true);menu();$('[data-do="theme"]')?.focus({preventScroll:true});break;
  case 'peek':peekAnswer();break;
  case 'studyJump':focusStudy();break;
  case 'studyExpand':{
   const open=!openedChapters.has(id);
   if(open)openedChapters.add(id);else openedChapters.delete(id);
   b.setAttribute('aria-expanded',String(open));
   $('#branch-'+id).hidden=!open;
   $('.studyExpandAll').textContent=openedChapters.size===chapters.length?'全部收起':'全部展开';
   break;
  }
  case 'studyAll':
   if(openedChapters.size===chapters.length)openedChapters.clear();
   else chapters.forEach(c=>openedChapters.add(c.id));
   refreshStudy();$('.studyExpandAll').focus({preventScroll:true});break;
  case 'studySource':{
   if(id===studySource)break;
   studySource=id;
   refreshStudy();
   if(pop.open)studyPicker(studyScope);
   $((pop.open?'#pop':'#study')+' [data-do="studySource"][aria-pressed="true"]').focus({preventScroll:true});
   break;
  }
  case 'studyTopic':
  case 'studyChapter':studyPicker(id);break;
  case 'studySingle':
  case 'studyStart':{
   const spec={...studySpec(studyScope,studySource),...studyPrefs};
   if(act==='studySingle'){
    spec.single=id;
    const d=db.drafts[keyOf(spec)];
    if(d){pop.close();resume(d);break}
   }
   requestStudy(spec);break;
  }
  case 'newStudy':launchStudy();break;
  case 'family':
   if(family===i&&setup.paper!=='M')break;
   family=i;setup.paper=lastPaper[i];home(true);
   $('[data-do="family"][data-i="'+i+'"]')?.focus({preventScroll:true});break;
  case 'sourceFamily':
   updateSources(families[i]);$('[data-do="sourceFamily"][data-i="'+i+'"]')?.focus({preventScroll:true});break;
  case 'allSources':updateSources(mixState.sources.length===paperCodes.length?[]:paperCodes);$('[data-do="allSources"]')?.focus({preventScroll:true});break;
  case 'quantity':mixState.count=Number(b.dataset.n);updateSettings();$('.qtyBtn[data-n="'+mixState.count+'"]')?.focus({preventScroll:true});break;
  case 'book':exitPractice(true);break;
  case 'thisBook':bookView(true,true);break;
  case 'paperFilter':bookPaper=f;bookView();break;
  case 'unselect':chosenIDs.clear();bookView();break;
  case 'continueBook':resume(savedBook());break;
  case 'practice':requestPractice(chosenIDs.size?bookIDs().filter(k=>chosenIDs.has(k)):listedIDs());break;
  case 'single':requestPractice([id]);break;
  case 'newBook':pop.close();launchPractice();break;
  case 'finishBook':if(run.notebook&&run.instant)finish();break;
  case 'remove':removeMistakes([id]);break;
  case 'clean':askCleanup(bookIDs().filter(uid=>db.mistakes[uid].solved));break;
  case 'cleanResult':askCleanup(availableToRemove());break;
  case 'removeBatch':pop.close();removeMistakes(removal);removal=[];break;
  case 'records':records();break;
  case 'close':pop.close();break;
  case 'home':if(state==='exam'&&!canStore){confirmBox('返回选卷？','当前浏览器限制本地存储。请保持此页面打开，以免丢失进度。','leave','返回选卷');break}exitPractice(false);break;
  case 'leave':pop.close();exitPractice(false);break;
  case 'resume':resume(saved());break;
  case 'load':pop.close();resume(db.drafts[id]);break;
  case 'past':pop.close();run={...db.records[i]};results(true);break;
  case 'retry':
   if(isStudy(run)){
    restoreSetup(run);
    const spec={...studySpec(run.scope,run.source),...studyPrefs};
    if(run.single)spec.single=run.single;
    requestStudy(spec);
   }else if(run.notebook){
    bookPrefs={instant:run.instant,shuffle:run.shuffle,mixOpts:!!run.mixOpts};
    requestPractice(run.order);
   }else{restoreSetup(run);startConfirm()}
   break;
  case 'start':startConfirm();break;
  case 'new':pop.close();begin();break;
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
});
document.addEventListener('keydown',e=>{
 if(pop.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!['exam','review'].includes(state))return;
 if(/^[a-e]$/i.test(e.key)&&state==='exam')pick(e.key.toUpperCase());
 if(e.target.closest('.tablewrap'))return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowLeft'?-1:1)}
});
home();
