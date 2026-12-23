// Run "node _tools/guides.mjs" with Node 22.7+ after editing the bank or outline.
// Commit the generated HTML and sitemap. Pages needs no custom build step.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {byID,studyIDs} from '../assets/engine.js';
import {chapters,topicList,topicNames} from '../data/syllabus.js';

const base='https://ctfl.duoduojuzi.com/';
const source='https://www.tsting.cn/download/istqb/fl/foundation-level';
const file=name=>new URL('../'+name,import.meta.url);
const write=(name,content)=>writeFileSync(file(name),content);
const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const siteName='CTFL 练习室';
const guides=[
 {
  tagline:'七项测试原则、测试目的与缺陷成因',
  intro:'从一条失败的测试追溯到代码缺陷，再区分人为错误和根本原因。结合七项测试原则，判断看到的证据能支持什么结论。',
  points:[
   ['怎样区分错误、缺陷和失效？','开发人员误读“满 100 元免运费”的要求，这是人的错误。代码写成金额大于 100，是工作产品中的缺陷。恰好 100 元时系统仍收取运费，才是运行中观察到的失效。'],
   ['回归用例一直全绿，能说明什么？','只能说明这批检查在当前条件下通过了。若新增了优惠券叠加规则，重复原来的单券用例可能发现不了新问题。保留有价值的回归检查，再针对变化补充用例，体现了大纲中的“测试会无效”原则。'],
   ['测试和调试如何分工？','测试可以暴露失效，也可以通过评审直接发现缺陷。调试负责定位与修复原因。判断题目时，先看活动要达到的目的，再看执行者的岗位。']
  ], examples:[2,3]
 },
 {
  tagline:'测试级别、测试先行与回归测试',
  intro:'把测试活动放回软件开发生存周期，区分测试级别与测试类型，比较测试驱动开发、左移、确认测试和回归测试。',
  points:[
   ['测试级别看对象，测试类型看目的','检查一个计价函数和检查整个下单系统，测试对象的范围不同。检查下单金额是否正确和检查并发下单时的响应速度，关注的质量特性不同。先找出题目是在改变哪个维度。'],
   ['修复后为什么还要测别处？','原来无法撤销订单，修复后复现原步骤，目的是确认缺陷已修复。若订单和退款共用一段状态判断，还要检查退款是否受到影响，这部分属于回归测试。'],
   ['左移从哪里开始？','评审需求时就让业务方举出退款期限的反例，可以提早发现歧义。左移让合适的测试活动更早发生，真实环境中的系统级检查仍然有价值。']
  ], examples:[10,14]
 },
 {
  tagline:'静态分析、评审活动与角色职责',
  intro:'用需求文档和代码评审场景区分静态测试与动态测试。复习评审角色、走查、技术评审和审查的目的。',
  points:[
   ['判断静态测试，看被测对象是否执行','人工阅读需求、评审设计图、用工具检查不可达代码，都可以在不运行被测程序时完成。静态分析工具本身会运行，判断依据仍是被测对象。'],
   ['谁负责，谁主持，谁记录？','评审组长承担整体组织责任，例如安排人员和时间。主持人帮助会议有效进行，记录员整理发现和决定。题干出现“会议”时，还要看具体动词。'],
   ['用评审目标区分类型','作者带着其他人逐步阅读工作产品，常见于走查。需要具备相应技术能力的人员达成共识、作出技术决定时，可考虑技术评审。审查的正式程度更高，通常有明确准则和度量。']
  ], examples:[16,18]
 },
 {
  tagline:'等价类、边界值、判定表与覆盖率',
  intro:'结合计算例题复习等价类划分、二值和三值边界值分析、判定表测试、状态转移、语句覆盖与分支覆盖。',
  points:[
   ['二值和三值边界值分析怎么算？','假设输入只接受 1 到 5 的整数。二值分析在两处切换点分别取 0、1 和 5、6。三值分析还要考虑有效边界在区间内的相邻值 2 和 4。若上下界很近，最后要去掉重复的输入。'],
   ['判定表和状态转移怎么选？','多个条件组合决定折扣时，可以把各组合列成规则，排除不可行组合。账户连续输错三次密码才锁定时，同一输入的结果与此前状态有关，更适合画出状态和转移。'],
   ['覆盖率计算时先去重','两条用例都执行过同一语句，分子只计一次。对于没有 else 的 if，走一次真分支可能覆盖全部语句，却没有走到判断为假的分支。']
  ], examples:[21,24]
 },
 {
  tagline:'工作量估算、风险管理与测试报告',
  intro:'练习三点估算、测试用例优先级和风险分析，区分项目风险与产品风险，梳理测试计划、度量与缺陷报告。',
  points:[
   ['怎样做加权三点估算？','设最乐观、最可能、最悲观工作量分别为 a、m、b。加权估算值为 (a + 4m + b) / 6，标准差为 (b − a) / 6。若三者为 3、6、15 人时，估算值为 7 人时，标准差为 2 人时。'],
   ['项目风险与产品风险的区别','环境延期交付会妨碍测试按时完成，属于项目风险。系统高并发时重复扣款会损害用户利益，属于产品风险。看题目描述的直接后果，就能区分这两类风险。'],
   ['如何按附加覆盖率排序？','每选出一条用例，就从其余用例的覆盖集合中扣除已经覆盖的项。下一轮比较各自还能新增多少覆盖项，同时要满足用例依赖关系。']
  ], examples:[32,35]
 },
 {
  tagline:'工具选型与自动化测试的收益和风险',
  intro:'根据测试活动匹配测试管理、静态分析、执行和性能测试工具，判断哪些场景适合自动化，以及如何评估维护成本。',
  points:[
   ['先找到工具要解决的问题','要在提交代码时发现未使用的变量，可使用静态分析工具。要追踪需求关联了哪些用例和执行结果，可考虑测试管理工具。模拟大量用户并发请求时，需要关注负载生成和性能度量。'],
   ['自动化最适合什么任务？','稳定、重复执行、预期结果明确的回归检查，容易从自动执行和一致的比较中获益。对于全新交互是否容易理解，人的观察与探索仍很重要。'],
   ['怎样识别被低估的成本？','录制脚本只是起点。页面结构、接口、测试数据发生变化时，脚本和环境都可能需要维护。评估工具时应把培训、集成、维护与结果分析一起纳入。']
  ], examples:[39,40]
 }
];
const rows=chapters.map((ch,i)=>({
 ...ch,...guides[i],path:`chapters/${ch.id}.html`,
 count:studyIDs({scope:ch.id,source:'all'}).length,
 topics:ch.sections.flatMap(s=>s.topics)
}));
if(rows.reduce((n,c)=>n+c.count,0)!==byID.size)throw Error('Check chapter totals');
const meta=(path,title,description,data)=>{
 const url=base+path;
 const graph=JSON.stringify({'@context':'https://schema.org','@graph':data}).replaceAll('<','\\u003c');
 return `<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<meta property="og:locale" content="zh_CN">
<meta property="og:type" content="${path?'article':'website'}">
<meta property="og:site_name" content="${siteName}">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<script type="application/ld+json">${graph}</script>`;
};
const title='ISTQB CTFL 4.0.1 中文模拟题库与在线刷题 | CTFL 练习室';
const description=`免费练习 ISTQB 认证测试工程师基础级（CTFL）4.0.1 中文模拟题。8 套试卷共 ${byID.size} 题，覆盖 6 章 ${topicList.length} 个知识点，支持逐题解析、闭卷模拟考试、错题重练和章节正确率统计。`;
const homepageMeta=meta('',title,description,[
 {'@type':'WebSite','@id':base+'#site',url:base,name:siteName,alternateName:'ISTQB CTFL 中文练习室',inLanguage:'zh-CN'},
 {'@type':'WebApplication',name:siteName,url:base,description,inLanguage:'zh-CN',applicationCategory:'EducationalApplication',operatingSystem:'Web',isAccessibleForFree:true,isPartOf:{'@id':base+'#site'}}
]);
const contents=`<h2 id="guideTitle">ISTQB CTFL 章节复习与例题解析</h2>
<p class="guideIntro">这套中文题库按 CTFL 4.0.1 大纲整理，含 A–D 四套官方模拟卷及 A 卷附加题、E–H 四套原创练习卷，共 ${byID.size} 题。可免费在线刷题、闭卷模拟考试或重练错题。下方六章整理了 ${topicList.length} 个知识点，每章附两道原创例题与逐项解析。</p>
<div class="guideList">
${rows.map(c=>` <a class="panel guideCard" href="./${c.path}"><small>第 ${c.id} 章　·　${c.count} 题</small><strong>${c.name}</strong><span>${c.tagline}</span></a>`).join('\n')}
</div>
<p class="guideSource">官方模拟卷和中文版大纲来自 <a href="${source}">CSTQB® 基础级资料下载页</a>。本站为独立的非商业学习项目，作答记录保存在当前浏览器。</p>`;
let home=readFileSync(file('index.html'),'utf8');
for(const [section,value] of [['search',homepageMeta],['guides',contents]]){
 const sectionRE=new RegExp(`<!-- ${section}:start -->[\\s\\S]*?<!-- ${section}:end -->`);
 if(!sectionRE.test(home))throw Error('Missing section '+section);
 home=home.replace(sectionRE,()=>`<!-- ${section}:start -->\n${value}\n<!-- ${section}:end -->`);
}
write('index.html',home);


function example(id,index){
 const q=byID.get('E:'+id), topic=q.lo.slice(3);
 if(![...q.stem,...q.exp].every(s=>typeof s==='string'))throw Error('Use a text example');
 return `<section class="panel guideExample">
 <h3>例题 ${index+1}　${topicNames.get(topic)}</h3>
 <p class="guideMeta">原创 E 卷 · 第 ${q.id} 题 · ${q.key.length>1?'多选，选两项':'单选'} · ${q.lo}</p>
 ${q.stem.map(t=>'<p>'+esc(t)+'</p>').join('\n ')}
 <ol type="A">${q.opts.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol>
 <details><summary>查看答案与解析</summary>
  <p><strong>正确答案　${[...q.key].join('、')}</strong></p>
  ${q.exp.map(t=>'<p>'+esc(t.replace(/^([a-e])\) /,(_,l)=>l.toUpperCase()+'　'))+'</p>').join('\n  ')}
  <a href="../#practice=${topic}">练习这个知识点 →</a>
 </details>
</section>`;
}
function chapterPage(c){
 const url=base+c.path;
 const name=`第 ${c.id} 章　${c.name}`;
 const head=meta(c.path,`${c.name}练习题与解析 | ISTQB CTFL 4.0.1 第 ${c.id} 章`,c.intro+`本章共 ${c.count} 道中文习题，支持分知识点练习。`,[
  {'@type':'LearningResource',name:'ISTQB CTFL '+name,url,description:c.intro,inLanguage:'zh-CN',isAccessibleForFree:true,learningResourceType:'复习指南与练习题',teaches:c.topics.map(t=>t.title),isPartOf:{'@id':base+'#site'}},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:siteName,item:base},{'@type':'ListItem',position:2,name,item:url}]}
 ]);
 return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${head}
<link rel="stylesheet" href="../assets/style.css">
<link rel="stylesheet" href="../assets/guides.css">
<script>try{if(localStorage.getItem('ctfl-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}</script>
</head>
<body>
<header><div class="bar wrap">
 <a class="brand" href="../"><img width="36" height="36" src="../favicon.svg" alt=""><span>CTFL <b>练习室</b></span></a>
 <a class="nav-btn" href="../#guideIndex">全部章节</a>
</div></header>
<main class="wrap guidePage">
 <nav class="crumbs" aria-label="面包屑"><a href="../">CTFL 练习室</a><span aria-hidden="true">/</span>第 ${c.id} 章</nav>
 <p class="guideEyebrow">ISTQB CTFL 4.0.1　·　${c.topics.length} 个知识点　·　${c.count} 题</p>
 <h1>${c.name}</h1>
 <p class="guideIntro">${c.intro}</p>
 <div class="guideStart"><a class="primary" href="../#practice=${c.id}">练习第 ${c.id} 章 →</a><a href="#examples">先看例题 ↓</a></div>
 <section class="guideNotes"><h2>复习要点</h2>
${c.points.map(([title,body])=>`  <h3>${esc(title)}</h3>\n  <p>${esc(body)}</p>`).join('\n')}
 </section>
 <section id="examples"><h2>原创例题与解析</h2>
${c.examples.map(example).join('\n')}
 </section>
 <section class="guideTopics">
  <h2>按知识点练习</h2>
${c.sections.map(s=>`  <h3>${s.number}　${esc(s.title)}</h3>
  <div>${s.topics.map(t=>`<a href="../#practice=${t.id}"><small>${t.id}</small> ${esc(t.title)}</a>`).join('')}</div>`).join('\n')}
 </section>
 <nav class="chapterNav" aria-label="其他章节">${rows.filter(other=>other.id!==c.id).map(other=>`<a href="./${other.id}.html">${other.id}　${other.name}</a>`).join('')}</nav>
</main>
<footer class="wrap">复习要点与例题依据 <a href="${source}">CTFL 4.0.1 中文大纲</a>编写，供个人非商业学习。<a href="../">返回在线题库</a></footer>
</body>
</html>
`;
}
mkdirSync(file('chapters'),{recursive:true});
for(const c of rows)write(c.path,chapterPage(c));
write('robots.txt',`User-agent: *
Allow: /

Sitemap: ${base}sitemap.xml
`);
write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${['',...rows.map(c=>c.path)].map(path=>`  <url><loc>${base}${path}</loc></url>`).join('\n')}
</urlset>
`);

