import { families, paperCodes, isOriginal, paperTitle, byID, isMix, paperIDs, poolIDs, size, mode, summaryName, reference, total, correct, stamp, db, sampleMix, canStore, isStudy, studyIDs, locked, storageKey, refresh, draftFor } from './engine.js?v=8';
import { $, app, nav, pop, icon, esc, btn, topTools, topPage, toggleTheme, bookLink, msg, showDialog, confirmBox, scoreParts, renderParts, readingChoice, storageError, clearSolved } from './ui.js?v=8';
import { start, resume, showRecord, resultFor } from './attempts.js?v=8';
import { chapters, topicNames } from '../data/syllabus.js';
import { dashboard, studyDialog, studySpec } from './study.js?v=8';

const homeTitle=document.title;
let setup={paper:'A',instant:true,extra:false,onlyExtra:false,shuffle:false,mixOpts:false},state='home';
let aScope='main',mixState={sources:paperCodes.slice(),extra:true,count:40,shuffle:true},paperShuffle=false;
const lastPaper = families.map(group => group[0]);
let family = 0, always=false;
try{always=localStorage.getItem('ctfl-reading')==='always'}catch{}
function startRun(spec,ids){
 start({always,...spec},ids)?.catch(storageError);
}
function rememberPaper(p){
 if(p==='M')return;
 family=isOriginal(p)?1:0;
 lastPaper[family]=p;
}
const draftsByDate=()=>Object.values(db.drafts).sort((a,b)=>b.changed-a.changed);
const recent=draftsByDate().find(d=>!d.notebook&&!isStudy(d));
const recentStudy=draftsByDate().find(isStudy);
let studySource=recentStudy?.source||'all', studyScope='', studyPrefs=null;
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
const saved=()=>draftFor(setting());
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
let bookPaper='all',chosenIDs=new Set(),bookPrefs=null,removal=[];
const savedBook=()=>draftFor({notebook:true});
const bookIDs=()=>[...byID.keys()].filter(id=>db.mistakes[id]);
const listedIDs=()=>bookIDs().filter(id=>bookPaper==='all'||byID.get(id).paper===bookPaper);
function menu(){
 let content='';
 if(state==='home')content=bookLink()+btn('records',icon('clock')+'<span>练习记录</span>','nav-btn records','aria-label="练习记录" title="练习记录"')+btn('help',icon('info')+'<span>答题说明</span>','nav-btn help','aria-label="答题说明" title="答题说明"');
 else content=btn('home',icon('home')+'返回选卷','nav-btn');
 nav.innerHTML=content+topTools();
}
function bookView(reset=false,wrongFrom=null){
 const old=state==='book'?window.scrollY:0;
 if(reset){
  bookPaper='all';
  chosenIDs=new Set(wrongFrom?wrongFrom.order.filter((id,i)=>db.mistakes[id]&&!correct(wrongFrom,i)):[]);
 }
 if(!bookPrefs)bookPrefs={instant:true,shuffle:setting().shuffle,mixOpts:setup.mixOpts};
 for(const id of chosenIDs)if(!db.mistakes[id])chosenIDs.delete(id);
 const ids=bookIDs(),d=savedBook();
 if(bookPaper!=='all'&&!ids.some(id=>byID.get(id).paper===bookPaper))bookPaper='all';
 const visible=listedIDs(),solved=ids.filter(id=>db.mistakes[id].solved).length;
 state='book';$('#welcome').hidden=$('#guideIndex').hidden=true;menu();document.title='错题本 · CTFL 练习室';
 app.innerHTML=`<section class="bookhead">
 <div><h1>错题本</h1>
 <p>共 <b>${ids.length}</b> 道错题<span>·</span>待巩固 ${ids.length-solved} 题<span>·</span>已答对 ${solved} 题</p></div>
 ${solved?btn('clean','移除已答对的 '+solved+' 题','secondary clean'):''}</section>
 ${d?`<div class="resume book-resume"><span>错题重练 · 已答 ${total(d)} / ${size(d)} 题 · ${mode(d)}${d.shuffle?' · 乱序':''}</span>${btn('load','继续练习','quiet','data-id="'+d.id+'"')}</div>`:''}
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
 ${readingChoice(always,'book')}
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
 startRun({notebook:true,instant:bookPrefs.instant,mixOpts:!!bookPrefs.mixOpts,shuffle:bookPrefs.shuffle&&ids.length>1},ids);
}
function removeMistakes(ids){
 locked(()=>{
  clearSolved(ids).forEach(uid=>chosenIDs.delete(uid));
  bookView();
 }).catch(storageError);
}
function askCleanup(ids){
 if(!ids.length)return;
 removal=ids;
 const scope=[...new Set(ids.map(id=>byID.get(id).paper))].join('、');
 confirmBox('移除已答对的错题？','将从错题本移除 '+scope+' 卷共 '+ids.length+' 道已答对的题目，练习记录会保留。以后再次答错时会重新收录。','removeBatch','确认移除');
}
function help(){
 showDialog('答题说明',`
 <h3>选择试卷</h3><p>A 卷可选 40 道正题、正题加 26 道附加题，或仅做附加题。B–D 卷各有 40 道正题。原创卷 E–H 每卷 40 题，含 38 道单选和 2 道双选。</p>
 <h3>混合卷</h3><p>默认从八套卷中抽取 40 题，包括 A 卷附加题。可指定来源和总题数，按所选卷尽量均分，不重复抽题。只选一套也能组卷。开启附加题时，分给 A 卷的名额会包含附加题。混合卷每题 1 分，合并计分。</p>
 <h3>章节练习与大纲</h3><p>点击“章节练习”，切换全部、官方卷或原创卷，可按章答题。点击章节名展开知识点，再点知识点可看题、单练或整组练习。官方卷包括 A 卷附加题。未完成的练习可从练习记录继续。</p>
 <h3>章节正确率</h3><p>最新正确率按每道题最近一次判分计算。比如一道题先错后对，最新正确率为 100%，累计正确率为 50%。点击章节练习或知识点即可对照两种正确率。所有练习模式都参与统计，逐题模式选满后更新，闭卷交卷后更新。灰色表示未练，绿色表示已练的题都答对了，红色表示还有待订正的题。移出错题本不会清除历史。</p>
 <p>首次使用时，从本浏览器保留的交卷记录、已判分的练习进度和错题本恢复统计。更早且已无记录的作答无法还原。之后累计统计独立于最近 30 次交卷记录。</p>
 <h3>题目和选项顺序</h3><p>两个乱序开关可以单独使用。答题中途退出后，继续练习会保留题目和选项的顺序。若开启选项乱序，解析会按屏幕上的选项顺序排列，文中的选项字母也会同步更新。</p>
 <h3>错题本</h3><p>逐题公布时，错题立即收录。关闭后，交卷时按最终答案收录。重复答错只累计次数。可按试卷筛选、跨卷勾选或单独练习一道题。答对后可在解析、成绩单或错题本中移除，之后再答错会重新收录。</p>
 <h3>单选与多选</h3><p>单选题选 1 项，多选题选 2 项。多选题须全部选对才能得分。多选题若要改选，请先点已选项取消选择。</p>
 <h3>大纲解析</h3><p>每题下方提供 CTFL v4.0.1 中文大纲 CN2.1 对应小节的完整正文。可始终显示，或在选满本题所需选项后显示。闭卷时大纲不会自动显示参考答案或对错。答题中切换只影响当前练习。</p>
 <h3>同时练习</h3><p>每次新练习独立保存，旧进度可从练习记录继续。同一练习在另一标签页打开时会复制当前进度，后续答题和交卷互不影响。已判分的历史不会因复制而重复统计。</p>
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
 state='home';$('#welcome').hidden=$('#guideIndex').hidden=false;menu();document.title=homeTitle;
 app.innerHTML=`<div class="studyToolbar"><div class="families" role="group" aria-label="试卷类型">${['模拟卷','原创卷'].map((name,i)=>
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
function studyContent(scope){
 return studyDialog(scope,studySource,{...studyPrefs,always},q=>renderParts(q,'stem'));
}
// Only patch the counters and resume buttons. Keep scroll, expanded choices
// and unsaved settings intact while another tab grades a question.
function syncStudyDialog(){
 const fresh=document.createElement('template');
 fresh.innerHTML=studyContent(studyScope).html;
 for(const selector of ['.studyFacts','.studyResume','.studyQuestionHead']){
  const parts=fresh.content.querySelectorAll(selector);
  pop.querySelectorAll(selector).forEach((el,i)=>{
   if(parts[i]&&el.innerHTML!==parts[i].innerHTML)el.innerHTML=parts[i].innerHTML;
  });
 }
}
function studyPicker(scope){
 studyScope=scope;
 const s=setting();
 studyPrefs??={instant:s.instant,shuffle:s.shuffle,mixOpts:s.mixOpts};
 const details=studyContent(scope);
 showDialog(details.title,details.html,'studyDialog');
 $('.studyDialog .dbody').scrollTop=0;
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
 return `${d?`<div class="resume"><span>练习 #${d.id.slice(-5)} · 已答 ${total(d)} / ${size(d)} 题</span>${btn('load','继续答题','quiet','data-id="'+d.id+'"')}</div>`:''}
 ${!canStore?'<div class="callout">浏览器已限制本地存储，关闭页面前请完成本次练习。</div>':''}
 <div class="action"><div class="summary row" aria-live="polite">${icon('list')}<span>${isMix(s)?'混合卷':summaryName(s)}</span><i class="sep"></i><span>共 <strong>${err?'—':size(s)}</strong> 题</span><i class="sep"></i><span>${mode(s)}</span></div>
 ${btn('start',icon('play')+(d?'另开练习':'开始答题'),'primary start',err?'disabled':'')}</div>`;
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
 </div>${readingChoice(always,'paper')}</section><div id="actions">${actionContent(s)}</div>`;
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

function records(){
 const drafts=draftsByDate();
 const history=db.records;
 const stampDate=t=>new Date(t).toLocaleString('zh-CN',{month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false});
 const unfinished=drafts.map(o=>btn('load','<span><b>'+stamp(o)+' · #'+o.id.slice(-5)+'</b><small>已答 '+total(o)+' / '+size(o)+' 题　'+stampDate(o.changed)+'</small></span><span class="quiet">继续答题</span>','histitem','data-id="'+o.id+'"')).join('');
 const graded=history.map(o=>btn('past','<span><b>'+stamp(o)+' · #'+o.id.slice(-5)+'</b><small>'+scoreParts(o).filter(Boolean).join('　')+'　'+stampDate(o.finished)+'</small></span><span class="quiet">查看结果</span>','histitem','data-id="'+o.id+'"')).join('');
 showDialog('练习记录',(unfinished?'<h3>进行中</h3><div>'+unfinished+'</div>':'')+(graded?'<h3>已交卷</h3><div>'+graded+'</div>':'')+(!unfinished&&!graded?'<div class="nothing">暂无练习记录，选择一套试卷开始吧。</div>':'')+'<p class="cite">'+(canStore?'记录仅保存在当前浏览器，最多保留最近 30 次交卷。':'浏览器已限制本地存储，关闭页面后记录可能丢失。')+'</p>');
}
document.addEventListener('change',e=>{
 const t=e.target;
 if(t.hasAttribute('data-reading')){
  always=t.value==='always';
  try{localStorage.setItem('ctfl-reading',t.value)}catch{}
  document.querySelectorAll('input[data-reading]').forEach(input=>input.checked=input.value===t.value);
  return;
 }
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
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 const {do:act,id,f}=b.dataset,i=Number(b.dataset.i);
 switch(act){
  case 'help':help();break;
  case 'theme':toggleTheme(menu);break;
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
    const d=draftFor(spec);
    if(d){pop.close();resume(d);break}
   }
   pop.close();startRun(spec,studyIDs(spec));break;
  }
  case 'family':
   if(family===i&&setup.paper!=='M')break;
   family=i;setup.paper=lastPaper[i];home(true);
   $('[data-do="family"][data-i="'+i+'"]')?.focus({preventScroll:true});break;
  case 'sourceFamily':
   updateSources(families[i]);$('[data-do="sourceFamily"][data-i="'+i+'"]')?.focus({preventScroll:true});break;
  case 'allSources':updateSources(mixState.sources.length===paperCodes.length?[]:paperCodes);$('[data-do="allSources"]')?.focus({preventScroll:true});break;
  case 'quantity':mixState.count=Number(b.dataset.n);updateSettings();$('.qtyBtn[data-n="'+mixState.count+'"]')?.focus({preventScroll:true});break;
  case 'book':bookView(true);break;
  case 'paperFilter':bookPaper=f;bookView();break;
  case 'unselect':chosenIDs.clear();bookView();break;
  case 'practice':requestPractice(chosenIDs.size?bookIDs().filter(k=>chosenIDs.has(k)):listedIDs());break;
  case 'single':requestPractice([id]);break;
  case 'remove':removeMistakes([id]);break;
  case 'clean':askCleanup(bookIDs().filter(uid=>db.mistakes[uid].solved));break;
  case 'removeBatch':pop.close();removeMistakes(removal);removal=[];break;
  case 'records':records();break;
  case 'close':pop.close();break;

  case 'home':history.replaceState(null,'','./index.html');home();break;
  case 'load':
   if(pop.open)pop.close();
   if(db.drafts[id])resume(db.drafts[id]);
   else if(resultFor(id))showRecord(id);
   else msg('该进度已更新，请重新选择练习。');
   break;
  case 'past':pop.close();showRecord(id);break;
  case 'start':begin();break;
 }
});
function updateHome(){
 if(pop.open)return;
 if(state==='book')bookView();
 else{menu();refreshStudy();$('#actions').innerHTML=actionContent(setting())}
}
let needsRefresh=false;
function syncHome(){
 refresh();
 if(!pop.open)return updateHome();
 if(pop.className==='studyDialog'){
  syncStudyDialog();
  refreshStudy();
 }
 needsRefresh=true;
}
window.addEventListener('storage',e=>{
 if(e.key===storageKey)syncHome();
});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible')syncHome();
});
pop.addEventListener('close',()=>{
 if(needsRefresh){needsRefresh=false;updateHome()}
});
const previousId=new URLSearchParams(location.search).get('from');
const previous=db.drafts[previousId]||resultFor(previousId);
if(previous)restoreSetup(previous);
if(location.hash==='#book'||location.hash==='#wrong'){
 if(previous?.notebook)bookPrefs={instant:previous.instant,shuffle:previous.shuffle,mixOpts:!!previous.mixOpts};
 bookView(true,location.hash==='#wrong'?previous:null);
}else{
 home();
 if(location.hash==='#study'&&studyScope)focusStudy(runScopeTarget(studyScope));
 else if(location.hash==='#guideIndex')$('#guideIndex').scrollIntoView();
 else if(location.hash.startsWith('#practice=')){
  const scope=location.hash.slice('#practice='.length);
  if(topicNames.has(scope)||chapters.some(c=>c.id===scope)){
   studySource='all';
   openedChapters.add(scope[0]);
   refreshStudy();
   focusStudy(runScopeTarget(scope));
   studyPicker(scope);
  }
 }
}
