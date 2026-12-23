import sections from '../data/reading.js';
import {esc, icon, readingChoice} from './ui.js?v=8';

function paragraphs(lines){
 let inList=false, out='';
 for(const line of lines){
  const bullet=line.startsWith('•');
  if(bullet!==inList)out+=bullet?'<ul>':'</ul>';
  inList=bullet;
  if(bullet)out+='<li>'+esc(line.slice(1).trim())+'</li>';
  else out+='<p>'+esc(line)+'</p>';
 }
 return out+(inList?'</ul>':'');
}
function reading(q,afterAnswer,review,always){
 const info=sections[q.lo];
 if(!info)return '';
 const pages=info.from===info.to?info.from:info.from+'–'+info.to;
 const visible=always||afterAnswer||review;
 return `<section class="reading" aria-labelledby="readingTitle">
  <div class="readingHead"><h3 id="readingTitle">${icon('book')}大纲解析</h3>
  ${review?'':readingChoice(always,'question')}</div>
  ${visible?`<div class="readingText">
    <h4>${info.section}　${esc(info.title)}</h4>
    <p class="readingGoal"><strong>${q.lo} · ${q.level}</strong> ${esc(info.goal)}</p>
    ${paragraphs(info.paragraphs)}
    <div class="cite">摘自 ISTQB®《认证测试工程师基础级大纲》v4.0.1，CSTQB® 中文版 CN2.1，第 ${pages} 页。© ISTQB®，仅供个人非商业学习。<a href="https://www.tsting.cn/download/istqb/fl/foundation-level" target="_blank" rel="noopener noreferrer">查看大纲来源</a></div>
   </div>`:''}
 </section>`;
}
export {reading};
