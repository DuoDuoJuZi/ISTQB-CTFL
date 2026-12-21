import { label, isMix, size, summaryName, at, quiz, correct, numRight, regularRight, db, mistakeCount, persist, isStudy } from './engine.js?v=7';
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
function bookLink(what='错题本'){
 return btn('book',icon('notebook')+what+(mistakeCount()?'<span class="badge">'+mistakeCount()+'</span>':''),'nav-btn booklink');
}
function showDialog(title,html,cl=''){
 pop.className=cl;
 pop.innerHTML='<div class="between dhead"><h2 id="popTitle">'+esc(title)+'</h2>'+btn('close',icon('cross'),'close','aria-label="关闭"')+'</div><div class="dbody">'+html+'</div>';
 if(!pop.open)pop.showModal();else $('.close').focus();
}
function confirmBox(title,body,action,txt,cancel='取消'){
 showDialog(title,'<p>'+body+'</p><div class="dialogBtns">'+btn('close',cancel,'secondary')+btn(action,txt)+'</div>');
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

pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}});
function renderParts(q,part,i=null,blocks=q[part],map=text=>text){
 const paragraph=text=>'<p>'+esc(map(text))+'</p>';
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

let notice;
function toggleTheme(menu){
 dark=!dark;paintTheme(true);menu();
 $('[data-do="theme"]')?.focus({preventScroll:true});
}
function readingChoice(always,context){
 const choices=`<div role="radiogroup" class="readingChoices" aria-label="大纲解析显示时机">
  ${[['always','始终显示'],['after','答完本题后显示']].map(([value,text])=>
    `<label><input type="radio" name="reading-${context}" data-reading value="${value}" ${always===(value==='always')?'checked':''}><span>${text}</span></label>`
   ).join('')}</div>`;
 return context==='question'?choices:`<div class="readingSetting"><strong>${icon('book')}大纲解析</strong>${choices}</div>`;
}
function storageError(err){
 console.error(err);
 showDialog('无法保存本次操作','<p>浏览器存储不可用或空间不足。请保留当前页面，检查浏览器存储权限和可用空间后重试。</p>');
}
function unavailable(){
 app.innerHTML='<section class="panel emptybook"><h2>未找到这次练习</h2><p>练习保存在开始答题的浏览器里。请返回主页，从练习记录继续。</p><a href="./index.html">返回主页</a></section>';
}
function clearSolved(ids){
 const cleared=ids.filter(uid=>db.mistakes[uid]?.solved);
 if(!cleared.length)return [];
 for(const uid of cleared)delete db.mistakes[uid];
 persist();
 msg('已从错题本移除 '+cleared.length+' 题');
 return cleared;
}

export { $, app, nav, pop, icon, esc, btn, topTools, topPage, toggleTheme, support, bookLink, msg, showDialog, confirmBox, scoreParts, renderParts, readingChoice, storageError, unavailable, clearSolved };
