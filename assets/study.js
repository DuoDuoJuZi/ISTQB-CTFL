import { chapters, topicList, topicNames, sourceNames } from '../data/syllabus.js';
import { byID, reference, statsFor, studyIDs, draftFor, mode, size, total } from './engine.js?v=8';
import {readingChoice} from './ui.js?v=8';

const signs = { new:'未练', done:'已答对', missed:'待订正' };
const status = stat => stat.wrong ? 'missed' : stat.seen ? 'done' : 'new';
const rateText = stat => stat.rate===null ? '—' : stat.rate+'%';
const dot = state => `<span class="studyDot ${state}" aria-hidden="true">${state==='new'?'':state==='done'?'✓':'×'}</span>`;
const studySpec = (scope, source) => ({paper:'L', scope, source});
const sourcePicker = (source, inDialog=false) => `<div class="studySources" role="group" aria-label="出题范围">
 ${Object.entries(sourceNames).map(([id,label])=>`<button type="button" data-do="studySource" data-id="${id}" aria-pressed="${source===id}">${label}${!inDialog && id!=='all'?` <small>${id==='official'?'A–D':'E–H'}</small>`:''}</button>`).join('')}
</div>`;

function topicRow(t) {
 const {id,title,state,stats,count}=t;
 return `<button type="button" class="topicLink ${state}" data-do="studyTopic" data-id="${id}" aria-haspopup="dialog"
  aria-label="${id} ${title}，${signs[state]}，共 ${count} 题${stats.attempts?'，正确率 '+rateText(stats):''}">
  ${dot(state)}<span class="topicTitle"><small>${id}</small>${title}</span>
  <span class="topicCount">${count} 题<small>${stats.attempts?'正确率 '+rateText(stats):'未练习'}</small></span>
  <span class="studyChevron" aria-hidden="true"></span>
 </button>`;
}
function chapterRow(ch,source,index,expanded) {
 const topics=ch.sections.flatMap(s=>s.topics.map(t=>index.get(t.id)));
 const spec=studySpec(ch.id,source), ids=studyIDs(spec);
 const stats=statsFor(ids), draft=draftFor(spec);
 const seen=topics.filter(t=>t.stats.seen).length;
 return `<section class="chapterNode">
  <div class="chapterRow">
   <h3><button type="button" class="chapterToggle" data-do="studyExpand" data-id="${ch.id}" aria-controls="branch-${ch.id}" aria-expanded="${expanded}">
    <span class="studyChevron" aria-hidden="true"></span>
    <span><small>第 ${ch.id} 章</small>${ch.name}</span></button></h3>
   <div class="topicOverview">
    <div class="topicTrack" role="group" aria-label="第 ${ch.id} 章知识点">${topics.map(t=>{
     const title=`${t.id} ${t.title} · ${signs[t.state]} · ${t.count} 题${t.stats.seen?' · 正确率 '+rateText(t.stats):''}`;
     return `<button type="button" class="topicMark ${t.state}" data-do="studyTopic" data-id="${t.id}" aria-label="${title}" title="${title}" aria-haspopup="dialog"></button>`;
    }).join('')}</div>
    <small>已练 ${seen} / ${topics.length} 个知识点</small>
   </div>
   <div class="chapterRate"><b>${rateText(stats)}</b><small>${stats.attempts?`答对 ${stats.right} / ${stats.seen} 题`:'暂无作答'}</small></div>
   <button type="button" class="chapterGo" data-do="studyChapter" data-id="${ch.id}" aria-label="练习第 ${ch.id} 章，共 ${ids.length} 题" aria-haspopup="dialog">${draft?'继续练习':`练习 · ${ids.length} 题`}</button>
  </div>
  <div class="studyBranch" id="branch-${ch.id}" ${expanded?'':'hidden'}>
   ${ch.sections.map(s=>`<section class="studySection">
     <h4>${s.number}　${s.title}</h4>
     <div class="topicGrid">${s.topics.map(t=>topicRow(index.get(t.id))).join('')}</div>
    </section>`).join('')}
  </div></section>`;
}
function dashboard(source,opened) {
 const index=new Map(), counts={new:0,done:0,missed:0};
 for(const topic of topicList) {
  const ids=studyIDs(studySpec(topic.id,source)), stats=statsFor(ids), state=status(stats);
  counts[state]++;
  index.set(topic.id,{...topic,stats,state,count:ids.length});
 }
 return `<div class="studyHead">
   <div><h2 id="studyHeading" tabindex="-1">章节练习与大纲</h2>
    <p>已练 <b>${counts.done+counts.missed} / ${topicList.length}</b> 个知识点</p>
   </div>
   ${sourcePicker(source)}
  </div>
  <div class="panel studyPanel">
   <div class="studyKey">
    <div class="studyLegend">${Object.keys(signs).map(state=>`<span>${dot(state)}${signs[state]} ${counts[state]}</span>`).join('')}</div>
    <span class="rateLabel">最新正确率</span>
    <button type="button" class="studyExpandAll" data-do="studyAll">${opened.size===chapters.length?'全部收起':'全部展开'}</button>
   </div>
   ${chapters.map(c=>chapterRow(c,source,index,opened.has(c.id))).join('')}
  </div>
  <p class="studyNote">点击章节名展开大纲，点击知识点查看题目。每题只看最近一次判分，未答题不计入。红色表示还有错题，全部订正后转绿。闭卷交卷后更新。</p>`;
}

function questionRow(uid,spec,preview) {
 const q=byID.get(uid), stats=statsFor([uid]), state=status(stats);
 const saved=draftFor({...spec,single:uid});
 return `<div class="studyQuestion">
   <div class="studyQuestionHead">
    <span>${dot(state)}${reference(q)} · ${q.key.length===2?'双选':'单选'}</span>
    <button type="button" class="quiet" data-do="studySingle" data-id="${uid}">${saved?'继续本题':'练这题'}</button>
   </div>
   <div class="studyPreview">${preview(q)}</div>
   <details><summary>查看选项</summary>
    <ol type="A">${q.opts.map(opt=>`<li>${escapeOption(opt)}</li>`).join('')}</ol>
   </details>
  </div>`;
}
function escapeOption(s){
 return s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}
function studyDialog(scope,source,prefs,preview) {
 const spec=studySpec(scope,source), ids=studyIDs(spec), draft=draftFor(spec);
 const ch=chapters.find(c=>c.id===scope), stats=statsFor(ids);
 const title=ch?`第 ${scope} 章 · ${ch.name}`:`${scope} · ${topicNames.get(scope)}`;
 const extra=ids.filter(uid=>byID.get(uid).extra).length;
 const hint=sourceNames[source]+(extra?'，含 '+extra+' 道 A 卷附加题':'');
 const controls=[['shuffle','打乱题目'],['mixOpts','打乱选项'],['instant','每题公布答案']];
 const html=`<div class="studyRange"><b>出题范围</b>${sourcePicker(source,true)}</div>
  <p class="studyFacts">${hint} · 共 ${ids.length} 题 · 已练 ${stats.seen} 题${stats.seen?`<br>最新正确率 <b>${rateText(stats)}</b>（${stats.right}/${stats.seen} 题） · 累计正确率 ${stats.cumulativeRate}%（${stats.allRight}/${stats.attempts} 次）`:''}</p>
  <div class="studyOptions">${controls.map(([key,label])=>`<label><input type="checkbox" name="studyPref" value="${key}" ${prefs[key]?'checked':''}>${label}</label>`).join('')}</div>
  ${readingChoice(prefs.always,'study')}
  <div class="studyResume">${draft?`<p class="studyDraft">上次已答 ${total(draft)} / ${size(draft)} 题 · ${mode(draft)}，续答保留上次设置</p>`:''}
  <div class="studyActions">
   ${draft?`<button type="button" class="secondary" data-do="studyStart">另开练习</button><button type="button" class="primary" data-do="load" data-id="${draft.id}">继续答题</button>`:
   `<button type="button" class="primary" data-do="studyStart" ${ids.length?'':'disabled'}>${ch?'开始章节练习':'练习全部'} · ${ids.length} 题</button>`}
  </div></div>
  ${ch?'':`<div class="studyQuestionList"><h3>对应题目</h3>${ids.map(uid=>questionRow(uid,spec,preview)).join('')}</div>`}`;
 return {title,html};
}
export { dashboard, studyDialog, studySpec };
