'use strict';
const el=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const online=document.documentElement.hasAttribute('data-public');
const sources=['自家的鱼鱼','Claworld','其他写作'].filter(s=>articles.some(a=>a.source===s));
const lanes={
 industry:['国企制造业','从车间、设备到一线操作，记录我在制造业做数字化产品的经历。'],
 maker:['个人产品','我和伙伴们做的 Claworld、创作工具，以及从想法到产品的实验。'],
 learn:['实操教程','选一个手边的问题，跟着步骤、试错过程和工具自己做一次。'],
 people:['人物写作','从一个人做过的选择出发，看看他当时的处境与取舍。'],
 more:['随笔与观察','写家人、读书笔记，也写技术与生意。']
};
const laneKeys={
 industry:['ppt','construction','voice','tank'],
 maker:['design','product-film','vacuum','monitor','workbuddy','wechat','selling'],
 learn:['ppt','construction','voice','tank','design','product-film','workbuddy','wechat','codex','codex-guide','jev','cursor','monitor','hongkong'],
 people:['axing-notes','cic-notes','enheng-notes','birthday','sun-mom','cz-notes','prediction']
};
function belongs(a,key){
 if(!key)return true;
 if(key==='more')return !Object.keys(laneKeys).some(n=>belongs(a,n));
 return (key==='people'&&a.topic==='人物')||laneKeys[key]?.includes(a.id)
}
let lane='';
const amount=s=>articles.filter(a=>!s||a.source===s).length;
const topics=[...new Set(articles.map(a=>a.topic))];
const index=new Map(articles.map(a=>[a.id,a]));
const flat=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
const plain=h=>h.replace(/<[^>]+>/g,' ').replace(/&(?:nbsp|quot|amp|lt|gt|#39);/g,' ').replace(/\s+/g,' ').trim();
const min=a=>Math.max(1,Math.round(a.chars/420));
for(const a of articles){a.text=plain(a.body);a.matchKey=flat([a.title,a.source,a.text,a.topic].join(' '))}
const tools=[
 ['空间与工业',[
  ['claworld-3d-factory','Claworld 3D Factory','把三维委托从询价、建模、渲染一直管到验收。','tank'],
  ['arung-valley-walk','喇荣漫游','用历史影像和公开高程数据，在浏览器里重建山谷与经堂。'],
  ['bidding','中集易标 · 投标工具箱','中集数科出品，辅助梳理招标要求和整理投标文档。'],
 ]],
 ['创作与设计',[
  ['claworld-wechat-article','公众号排版工具','写 Markdown，换主题，复制到公众号编辑器。','wechat'],
  ['claworld-recording','爪播 ClawCast Studio','在 Mac 上录制教程和演示，管理创作现场。'],
  ['claworld-VI','Claworld 视觉识别系统','龙虾星球的品牌手册、界面组件和设计方法。','design'],
  ['claworld-lobster-king','龙虾王','像素办公室的角色、动作和房间图层。'],
  ['claworld-shop','Claworld 皮肤商城','给像素办公室换装的早期实验。']
 ]],
 ['人物与学习',[
  ['persona-skill','人物思维 Skill','研究一个人如何判断，把方法整理成能实际使用的工具。','cic'],
  ['budage-skill','不答哥 Skill','把流量和内容方法做成工具，在 WorkBuddy 中试用。','workbuddy'],
  ['cic-skill','关娜西 CIC','研究一个手艺人如何做品牌。','cic'],
  ['enheng-skill','嗯哼 Skill','从人物经历中抽出一套关于选择与情绪的提问。','enheng'],
  ['lishanglong-storyteller','故事陪练','从采访素材里找到故事，打磨成长文和短口播。'],
  ['lama','藏传佛教学习百科','为阅读和研究搭建有出处的知识索引。'],
  ['lama-mumtso','门措上师研读','从公开教言检索原文，对照藏汉资料。']
 ]],
 ['信息与数据',[
  ['claworld-x-monitor','Claworld X Monitor','跟踪指定账号，把新动态翻译、整理后推送到飞书。'],
  ['claworld-stock-monitor','行情监控','用机器人跟踪美股 K 线变化。'],
  ['claworld-fomo','Fomo 监测工作台','把多链信息筛选、历史回放和复盘放在同一处。']
 ]]
];
el('toolcount').textContent=tools.reduce((n,t)=>n+t[1].length,0);
// Project entry points
const projectEntries={
 "claworld-desktop": [
  "Mac 本地运行",
  "https://github.com/David0936/claworld-desktop/blob/main/README.md"
 ],
 "claworld-3D-office": [
  "看效果图",
  "https://github.com/David0936/claworld-3D-office/tree/main/renders"
 ],
 "claworld-lobster-king": [
  "看像素原图",
  "https://github.com/David0936/claworld-lobster-king/blob/master/room-bg.png"
 ],
 "claworld-VI": [
  "品牌手册",
  "https://github.com/David0936/claworld-VI/blob/main/design-system/README.md"
 ],
 "claworld-shop": [
  "界面参考",
  "https://github.com/David0936/claworld-shop/blob/main/DESIGN.md"
 ],
 "scale-map": [
  "制作教程",
  "https://github.com/David0936/scale-map/blob/main/docs/%E6%95%99%E7%A8%8B.md"
 ],
 "claworld-3d-factory": [
  "安装说明",
  "https://github.com/David0936/claworld-3d-factory/blob/main/README.md"
 ],
 "arung-valley-walk": [
  "本地运行",
  "https://github.com/David0936/arung-valley-walk/blob/main/README.md"
 ],
 "claworld-wechat-article": [
  "在线排版",
  "https://david0936.github.io/claworld-wechat-article/"
 ],
 "claworld-recording": [
  "Mac 本地运行",
  "https://github.com/David0936/claworld-recording/blob/main/README.md"
 ],
 "claworld-x-monitor": [
  "看新闻雷达",
  "https://claworld-invest-radar.vercel.app/news"
 ],
 "claworld-stock-monitor": [
  "使用指南",
  "https://github.com/David0936/claworld-stock-monitor/blob/main/docs/USAGE.md"
 ],
 "claworld-fomo": [
  "安装说明",
  "https://github.com/David0936/claworld-fomo/blob/main/AGENT_INSTALL.md"
 ],
 "cic-skill": [
  "读 Skill",
  "https://github.com/David0936/cic-skill/blob/main/SKILL.md"
 ],
 "budage-skill": [
  "对话示例",
  "https://github.com/David0936/budage-skill/blob/main/examples/demo-conversation.md"
 ],
 "enheng-skill": [
  "读 Skill",
  "https://github.com/David0936/enheng-skill/blob/main/SKILL.md"
 ],
 "lishanglong-storyteller": [
  "读 Skill",
  "https://github.com/David0936/lishanglong-storyteller/blob/main/SKILL.md"
 ],
 "lama": [
  "阅读路线",
  "https://github.com/David0936/lama/blob/main/00_%E5%AF%BC%E8%A7%88/%E5%A4%96%E6%9D%A5%E8%AF%BB%E8%80%85%E9%98%85%E8%AF%BB%E8%B7%AF%E7%BA%BF.md"
 ],
 "lama-mumtso": [
  "使用指南",
  "https://github.com/David0936/lama-mumtso/blob/main/docs/USAGE.md"
 ]
};
const articleEntries={"design": "claworld-VI", "selling": "claworld-shop", "wechat": "claworld-wechat-article", "product-film": "scale-map", "workbuddy": "budage-skill", "cic": "cic-skill"};
function projectAction(repo){
 const entry=projectEntries[repo];
 if(!entry)return '';
 return '<a href="'+esc(entry[1])+'" target="_blank" rel="noopener noreferrer">'+esc(entry[0])+' ↗</a>';
}
// End project entry points
function toolGroup(active=0){
 el('tool-list').innerHTML='<div class="filters tool-tabs">'+tools.map(([name,items],i)=>'<button data-set="'+i+'" aria-pressed="'+(active===i)+'">'+name+' <small>'+items.length+'</small></button>').join('')+'</div>'+
 tools[active][1].map(([repo,title,detail,id])=>'<div><div><h3>'+title+'</h3><p>'+detail+'</p></div><div class="links">'+projectAction(repo)+(id&&index.has(id)?'<a href="#post/'+id+'">相关文章</a>':'')+'<a href="https://github.com/David0936/'+repo+'" target="_blank" rel="noreferrer">GitHub ↗</a></div></div>').join('');
}
toolGroup();
el('tool-list').onclick=e=>{const b=e.target.closest('[data-set]');if(!b)return;let idx=Number(b.dataset.set);toolGroup(idx);el('tool-list').querySelector('[aria-pressed=true]').focus({preventScroll:true})};
el('total').textContent=articles.length;
el('total2').textContent=articles.length;
const sourceLink=s=>'#library?source='+encodeURIComponent(s);
el('channels').innerHTML=sources.map((s,i)=>'<a href="'+sourceLink(s)+'"><b>'+s+'</b><span>'+amount(s)+' 篇 ↗</span></a>').join('');
el('stats').textContent=online?articles.length+' 篇精选文章。按方向、主题或来源浏览，也可以直接搜索正文。':articles.length+' 篇本地稿件，按文件和署名归组。日期为文件修改日，未核对公众号发布记录。';
if(online){
 el('order').querySelector('[value="new"]').textContent='推荐顺序';
 el('order').querySelector('[value="old"]').textContent='反向浏览';
}
for(const t of topics)el('topic').add(new Option(t,t));
const featured=['tank','cic','product-film','wechat','levels'].filter(id=>index.has(id)).slice(0,5);
el('editors').innerHTML=featured.map(id=>{const a=index.get(id);return '<a class="pick" href="#post/'+id+'"><small>'+a.topic+'</small><b>'+esc(a.title)+'</b><span>↗</span></a>'}).join('');
let source='',page=1,scrollHome=0,scrollLibrary=0,origin='#library',previous='',showing='';
const pageSize=12;
const siteTitle='David Yu · 于义航 / David 小鱼';
const mainRoutes=['home','work','go-office','writing','about','contact','content'];
const series=[['ppt','construction','voice'],['vacuum','product-film'],['leopold','report'],['axing','workbuddy','axing-notes'],['cic','cic-notes'],['codex','codex-guide'],['enheng','a9','back','enheng-notes'],['levels','cic'],['tony','tony-tech']];
function jumpTop(y=0){window.scrollTo({top:y,behavior:'instant'})}
function linkFromUI(){
 const q=new URLSearchParams();
 if(lane)q.set("lane",lane);
 if(source)q.set('source',source);
 if(el('search').value)q.set('q',el('search').value);
 if(el('topic').value)q.set('topic',el('topic').value);
 if(el('order').value!=='new')q.set('order',el('order').value);
 if(page>1)q.set('p',page);
 return '#library'+(q.toString()?'?'+q.toString():'')
}
function list(update=true){
 const raw=el('search').value.trim(),terms=raw.split(/\s+/).filter(Boolean).map(flat);
 let rows=articles.filter(a=>belongs(a,lane)&&(!source||a.source===source)&&(!el('topic').value||el('topic').value===a.topic)&&terms.every(t=>a.matchKey.includes(t)));
 const order=el('order').value;
 if(order==='old')rows.reverse();
 if(order==='short'||order==='long')rows.sort((a,b)=>(order==='short'?1:-1)*(a.chars-b.chars));
 const pages=Math.max(1,Math.ceil(rows.length/pageSize));
 page=Math.min(pages,Math.max(1,page||1));
 el('result-count').textContent='共 '+rows.length+' 篇'+(pages>1?'　·　第 '+page+' / '+pages+' 页':'');
 el('shelves').innerHTML=['',...Object.keys(lanes)].filter(k=>!k||articles.some(a=>belongs(a,k))).map(k=>'<button data-shelf="'+k+'" aria-pressed="'+(k===lane)+'">'+(k?lanes[k][0]:'全部方向')+'<small>'+articles.filter(a=>belongs(a,k)).length+'</small></button>').join('');
 el('filters').innerHTML=['',...sources].map(s=>'<button data-filter="'+s+'" aria-pressed="'+(source===s)+'">'+(s||'全部')+' <small>'+amount(s)+'</small></button>').join('');
 el('results').innerHTML=rows.slice((page-1)*pageSize,page*pageSize).map(a=>{
  const pos=raw?a.text.toLowerCase().indexOf(raw.toLowerCase()):-1;
  const match=pos<0?'':'<span class="match">'+(pos>22?'…':'')+esc(a.text.slice(Math.max(0,pos-22),pos))+'<mark>'+esc(a.text.slice(pos,pos+raw.length))+'</mark>'+esc(a.text.slice(pos+raw.length,pos+raw.length+46))+'…</span>';
  return '<a class="entry" href="#post/'+a.id+'"><time>'+(online?a.topic:a.date.replaceAll('-','.'))+'</time><div><strong>'+esc(a.title)+'</strong>'+match+'<small>'+a.source+(online?'':'　/　'+a.topic)+'　·　约 '+min(a)+' 分钟</small></div><span>↗</span></a>'
 }).join('')||'<p class="empty">没有找到匹配的文章。换个关键词，或重置筛选看看。</p>';
 el('pages').innerHTML=pages>1?Array.from({length:pages},(_,i)=>'<button data-page="'+(i+1)+'" aria-label="第 '+(i+1)+' 页" '+(page===i+1?'aria-current="page"':'')+'>'+(i+1)+'</button>').join(''):'';
 if(update){history.replaceState(null,'',linkFromUI());previous=location.hash}
}
function reset(){lane='';source='';el('search').value='';el('topic').value='';el('order').value='new';page=1;list()}
el('shelves').addEventListener('click',e=>{const b=e.target.closest('[data-shelf]');if(!b)return;lane=b.dataset.shelf;page=1;list();el('shelves').querySelector('[aria-pressed=true]').focus({preventScroll:true})});
el('filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;source=b.dataset.filter;page=1;list();[...el('filters').children].find(b=>b.dataset.filter===source)?.focus({preventScroll:true})});
el('pages').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(!b)return;page=Number(b.dataset.page);list();jumpTop(0);el('results').querySelector('a')?.focus({preventScroll:true})});
el('search').addEventListener('input',()=>{page=1;list()});
for(const id of ['order','topic'])el(id).addEventListener('change',()=>{page=1;list()});
el('clear').addEventListener('click',reset);
el('random').addEventListener('click',()=>{location.hash='post/'+articles[Math.floor(Math.random()*articles.length)].id});
function showArticle(a){
 document.title=a.title+' · David Yu';
 const seq=series.find(seq=>seq.includes(a.id));
 let others=[...new Set([...(seq||[]),...articles.filter(b=>b.topic===a.topic).map(b=>b.id),...featured])].filter(id=>a.id!==id&&index.has(id)).slice(0,3);
 const trail=seq===series[0]?'<div class="series">'+(online?'工厂手记 ':'工厂手记 ')+seq.map((id,i)=>'<a href="#post/'+id+'" '+(id===a.id?'aria-current="page"':'')+'>0'+(i+1)+' '+['申报','影像','声音'][i]+'</a>').join('')+'</div>':'';
 const demo=a.id==='tank'?'<div class="resources"><a href="media/factory.html" target="_blank" rel="noopener">三维工厂漫游 ↗</a><a href="media/factory.html#parts" target="_blank" rel="noopener">储罐拆解 ↗</a><a href="media/factory.mp4" target="_blank" rel="noopener">看视频 ↗</a></div>':'';
 const sourceRow=online?'<div class="article-links">'+projectAction(articleEntries[a.id])+'<a href="read/'+a.id+'/">单篇阅读 ↗</a><a href="https://github.com/David0936/David0936/blob/main/writing/'+a.id+'.md" rel="noopener noreferrer" target="_blank">GitHub 版 ↗</a><a href="https://github.com/David0936/'+a.repo+'" rel="noopener noreferrer" target="_blank">相关项目 ↗</a></div>':'';
 const back='<a class="back" href="'+esc(origin)+'">← '+(origin.startsWith('#library')?'返回文集':'返回首页')+'</a>';
 el('reader').innerHTML='<div class="reader-bar">'+back+'<div><button id="typeSize" aria-pressed="false">大字阅读</button><a href="#library">全部文章 ↗</a></div></div>'+
 '<article class="page"><div class="label">'+a.source+'　/　'+a.topic+'</div>'+trail+'<h1>'+esc(a.title)+'</h1><div class="meta">'+(online?'David 小鱼　·　':('本地稿件　·　'+a.date+' 修改　·　'))+'约 '+min(a)+' 分钟</div>'+demo+
 sourceRow+'<div id="toc"></div><div class="prose">'+a.body+'</div><div class="after"><div class="label">继续阅读</div>'+
 others.map(id=>'<a class="pick" href="#post/'+id+'"><b>'+esc(index.get(id).title)+'</b><span>↗</span></a>').join('')+'<div class="bottom-nav">'+back+'<button id="top">回到文首 ↑</button></div></div></article>';
 const heads=[...el('reader').querySelectorAll('.prose h2')];
 if(heads.length>=3){
  el('toc').innerHTML='<details><summary>文章目录 · '+heads.length+' 节</summary>'+heads.map((node,i)=>'<button data-heading="'+i+'">'+esc(node.textContent)+'</button>').join('')+'</details>';
  el('toc').onclick=e=>{const b=e.target.closest('[data-heading]');if(!b)return;el('toc').querySelector('details').open=false;heads[Number(b.dataset.heading)].scrollIntoView({block:'start'})}
 }
 const prose=el('reader').querySelector('.prose');
 if(seq===series[0]){
  const lead=prose.querySelector('blockquote p');
  if(lead&&lead.textContent.includes("工厂手记"))lead.textContent=lead.textContent.split('工厂手记')[0].trim();
 }
 for(const v of prose.querySelectorAll('video')){
  const poster=null;
  if(poster)v.poster='media/'+poster;
 }

 let big=false;try{big=localStorage.getItem('davidyu:big')==='1'}catch{}
 function type(){prose.classList.toggle('big',big);el('typeSize').textContent=big?'标准字号':'大字阅读';el('typeSize').setAttribute('aria-pressed',String(big))}
 type();el('typeSize').onclick=()=>{big=!big;type();try{localStorage.setItem('davidyu:big',big?'1':'0')}catch{}};
 el('top').onclick=()=>jumpTop();
 for(const item of prose.querySelectorAll('audio,video'))item.addEventListener('play',()=>prose.querySelectorAll('audio,video').forEach(other=>{if(other!==item)other.pause()}));
 for(const img of prose.querySelectorAll('img')){
  img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','放大图片 '+img.alt);
  function open(){const dialog=document.createElement('dialog');dialog.className='lightbox';dialog.innerHTML='<button aria-label="关闭图片">关闭 ×</button><img alt="'+esc(img.alt)+'" src="'+esc(img.getAttribute('src'))+'">';document.body.append(dialog);dialog.addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{dialog.remove();img.focus({preventScroll:true})});dialog.showModal()}
  img.onclick=open;img.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}}
 }
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
function route(){
 const hash=location.hash||'#home';
 const [part,query]=hash.slice(1).split('?');
 const params=new URLSearchParams(query);
 const id=part.startsWith('post/')?part.slice(5):'';
 const target=index.has(id)?'reader':part==='library'?'archive':'homepage';
 const prior=showing;
 if(prior==='homepage'&&target!=='homepage')scrollHome=scrollY;
 if(prior==='archive'&&target==='reader')scrollLibrary=scrollY;
 if(target==='reader'&&prior!=='reader')origin=prior==='archive'?linkFromUI():prior==='homepage'?previous||'#home':'#library';
 if(prior==='reader')el('reader').replaceChildren();
 showing=target;
 for(const name of ['homepage','reader','archive'])el(name).hidden=name!==target;
 document.body.dataset.view=target;
 document.title=siteTitle;
 if(target==='archive'){
  document.title='全部文章 · David Yu';
  lane=Object.hasOwn(lanes,params.get('lane'))?params.get('lane'):'';
  source=sources.includes(params.get('source'))?params.get('source'):'';
  el('search').value=params.get('q')||'';
  el('topic').value=topics.includes(params.get('topic'))?params.get('topic'):'';
  el('order').value=['new','old','short','long'].includes(params.get('order'))?params.get('order'):'new';
  page=parseInt(params.get('p'),10)||1;list(false);
  jumpTop(prior==='reader'&&hash===origin?scrollLibrary:0)
 }else if(target==='reader'){
  showArticle(index.get(id));jumpTop();el('reader').focus({preventScroll:true})
 }else{
  const channel=part.split('/')[1];
  const selection=part.startsWith('work/')&&['industry','maker','learn','people'].includes(channel)?channel:'all';
  document.dispatchEvent(new CustomEvent('workroute',{detail:selection}));
  if(prior==='reader'&&origin===hash)jumpTop(scrollHome);
  else if(part.startsWith('work/'))el('work').scrollIntoView({block:'start'});
  else if(mainRoutes.includes(part)&&!['home','content'].includes(part))el(part).scrollIntoView({block:'start'});
  else jumpTop();
 }
 previous=hash;progress();document.dispatchEvent(new CustomEvent('routechange',{detail:target}));
}
function progress(){
 const distance=document.documentElement.scrollHeight-innerHeight;
 el('progress').style.transform='scaleX('+(showing==='reader'&&distance>0?Math.min(1,scrollY/distance):0)+')'
}
addEventListener('hashchange',route);addEventListener('scroll',progress,{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&showing==='reader'&&!document.querySelector('dialog[open]'))location.hash=origin});
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();el('content').focus()});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a&&a.hash===location.hash&&showing!=='reader')route()});
route();
