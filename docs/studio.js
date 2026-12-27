'use strict';
(()=>{
const all=(q,root=document)=>[...root.querySelectorAll(q)];
const stage=el('home'),film=el('film'),motion=()=>document.documentElement.dataset.motion==='on';
const playing=new Set();
function syncVideo(v){
 const enabled=playing.has(v)&&motion()&&!document.hidden&&document.body.dataset.view==='homepage'&&!v.closest('[hidden]');
 if(!enabled){if(!v.paused)v.pause();return}
 v.muted=true;
 if(!v.getAttribute('src'))v.src=v.dataset.video;
 if(v.paused)v.play().catch(()=>{});
}
const sync=()=>all('[data-video]').forEach(syncVideo);
const watch=new IntersectionObserver(entries=>{
 for(const e of entries){
  if(e.isIntersecting&&e.intersectionRatio>.19)playing.add(e.target);else playing.delete(e.target);
  syncVideo(e.target)
 }
},{threshold:[0,.2,.75]});
all('[data-video]').forEach(v=>watch.observe(v));
document.addEventListener('motionchange',sync);document.addEventListener('visibilitychange',sync);document.addEventListener('routechange',sync);
const scenes=all('[data-scene]'),panes=all('.pane');
function scene(key){
 if(!panes.some(p=>p.id===key))return;
 for(const b of scenes)b.setAttribute('aria-pressed',String(key===b.dataset.scene));
 for(const p of panes){p.hidden=key!==p.id;p.classList.toggle('show',!p.hidden)}
 if(key==='cinema'&&!film.getAttribute('src'))film.src=film.dataset.video;
 sync()
}
for(const [i,b] of scenes.entries()){
 b.onclick=()=>scene(b.dataset.scene);
 b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();const next=scenes[(i+(e.key==='ArrowLeft'?-1:1)+3)%3];next.click();next.focus()}
}
const firstScene=new URLSearchParams(location.search).get('scene');if(firstScene)scene(firstScene);
let startX=0,startY=0;
stage.addEventListener('touchstart',e=>{
 if(!e.target.closest('.pane')||e.target.closest('input,button,a')){startX=0;return}
 startX=e.touches[0].clientX;startY=e.touches[0].clientY
},{passive:true});
stage.addEventListener('touchend',e=>{
 if(!startX)return;
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY;startX=0;
 if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.8)return;
 const i=panes.findIndex(p=>!p.hidden);scenes[(i+(dx<0?1:-1)+3)%3].click()
},{passive:true});
const chapters=all('.chapters button'),titles=['从山谷入厂','掀开厂房的屋顶','沿生产线走一遍','哪只罐子在动？','把储罐拆开看'];
function seek(t){
 if(!film.getAttribute('src'))film.src=film.dataset.video;
 film.currentTime=t;updateFilm(t)
}
function updateFilm(t){
 el('timestamp').textContent='00:'+String(Math.floor(t)).padStart(2,'0');
 el('seek').value=t;const n=Math.max(0,chapters.findLastIndex(b=>Number(b.dataset.sec)<=t));
 chapters.forEach((b,i)=>b.setAttribute('aria-current',String(i===n)));
 el('filmName').textContent=titles[n];el('filmName').parentElement.href=n===4?'media/factory.html#parts':'media/factory.html'
}
film.addEventListener('timeupdate',()=>updateFilm(film.currentTime));
film.addEventListener('loadedmetadata',()=>{el('seek').max=film.duration});
el('seek').oninput=e=>seek(Number(e.target.value));
chapters.forEach(b=>{b.onclick=()=>seek(Number(b.dataset.sec))});updateFilm(0);
const books=[...new Set([...featured.map(k=>index.get(k)),...articles])].filter(Boolean);
let current=0;
const rack=el('spines');
rack.innerHTML=books.map((a,i)=>'<button class="spine" type="button" data-book="'+i+'" aria-label="'+esc(a.title)+'" title="'+esc(a.title)+'" style="--spine:'+['#99caec','#ffb77b','#eeead6'][Math.max(0,sources.indexOf(a.source))]+';--length:'+Math.round(25+60*Math.min(1,a.chars/7900))+'%"></button>').join('');
const spines=all('.spine');
function book(n){
 current=(n+books.length)%books.length;const a=books[current];
 el('desk-title').textContent=a.title;
 el('desk-title').href=el('desk-go').href='#post/'+a.id;
 el('desk-channel').textContent=a.source+'　/　'+a.topic+'　·　'+min(a)+' 分钟';
 el('desk-no').textContent=String(current+1).padStart(2,'0')+' / '+books.length;
 spines.forEach((b,i)=>{b.setAttribute('aria-pressed',String(current===i));b.tabIndex=current===i?0:-1})
}
book(0);
for(const b of spines){b.onclick=()=>book(+b.dataset.book);b.onpointerenter=e=>{if(e.pointerType==='mouse')book(+b.dataset.book)}}
rack.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();book(e.key==='Home'?0:e.key==='End'?books.length-1:current+(e.key==='ArrowLeft'?-1:1));spines[current].focus({preventScroll:true})
};
all('[data-step]').forEach(b=>{b.onclick=()=>book(current+Number(b.dataset.step))});
let spot=0;
el('go-office').addEventListener('click',e=>{
 spot=(spot+1)%3;e.currentTarget.dataset.spot=spot;
 el('office-label').textContent=['让龙虾去上班 →','起来，去转一圈 →','下班，回家 →'][spot]
});
const shots=[[0,'古代','先有一把扫帚'],[6.9,'1876','把灰尘收进去'],[10.2,'1901','吸尘机停在门外'],[15.2,'1908','机器跟着人走']];
const clip=el('storyboard').querySelector('video');
const showShot=t=>{
 const n=Math.max(0,shots.findLastIndex(item=>item[0]<=t));
 el('sweepYear').textContent=shots[n][1];el('sweepCaption').textContent=shots[n][2];
 el('storyboard').querySelector('span').textContent='下一镜　'+(n+1)+' / '+shots.length+' →'
};
clip.addEventListener('timeupdate',()=>showShot(clip.currentTime));
el('storyboard').onclick=()=>{
 const n=shots.findLastIndex(item=>item[0]<=clip.currentTime+.1);
 const next=shots[(n+1)%shots.length][0];
 if(!clip.getAttribute('src'))clip.src=clip.dataset.video;
 clip.currentTime=next;showShot(next)
};
showShot(0);
const pipe='<path d="M77 164H186V82H339V163H470"/><path d="M186 164V241H339V163"/>';
el('pipeDemo').innerHTML='<svg viewBox="0 0 560 315" xmlns="http://www.w3.org/2000/svg"><defs><pattern id="mesh" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".8" fill="#98b2c8"/></pattern></defs><rect width="560" height="315" fill="url(#mesh)"/><g fill="none" stroke="#0d355d" stroke-linejoin="round" stroke-width="21">'+pipe+'</g><g fill="none" stroke="#b7d8e8" stroke-linejoin="round" stroke-width="16">'+pipe+'</g><g class="flow" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="7" stroke="#f36137" stroke-dasharray="10 8">'+pipe+'</g><g stroke-width="3" stroke="#123154" fill="#fff9e8"><rect x="44" y="105" width="77" height="118" rx="30"/><rect x="439" y="105" width="77" height="118" rx="30"/><circle cx="186" cy="164" r="18"/><circle cx="339" cy="163" r="18"/></g><g fill="#193652" font-size="16" font-weight="600" text-anchor="middle"><text x="82" y="170">入口</text><text x="478" y="170">出口</text><text x="262" y="55">路线 A</text><text x="262" y="277">路线 B</text></g><path d="M176 157l20 14v-14l-20 14zM329 156l20 14v-14l-20 14z" fill="#e25227"/></svg>';
function projects(key){
 const rows=all('.project'),featuredOnly=key==='all';
 all('[data-lane]').forEach(b=>{if(b.dataset.lane===key)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 const chosen=new Set();
 for(const row of rows){
  row.hidden=!(featuredOnly?row.classList.contains('feature'):row.dataset.groups.split(' ').includes(key));
  if(!row.hidden)chosen.add(row.dataset.key);
  row.classList.toggle('arrive',!row.hidden&&!featuredOnly)
 }
 el('lane-note').hidden=featuredOnly;
 el('extra-stories').innerHTML='';
 if(!featuredOnly){
  const rows=articles.filter(a=>belongs(a,key));
  el('lane-note').innerHTML='<span>'+lanes[key][1]+'</span><a class="arrow" href="#library?lane='+key+'">全部 '+rows.length+' 篇 ↗</a>';
  const more=rows.filter(a=>!chosen.has(a.id)).slice(0,4);
  if(more.length)el('extra-stories').innerHTML='<div class="story-label">接着读 · '+lanes[key][0]+'</div>'+more.map(a=>'<a class="pick" href="#post/'+a.id+'"><b>'+esc(a.title)+'</b><small>'+min(a)+' 分钟</small><span>↗</span></a>').join('')
 }
 sync()
}
document.addEventListener('workroute',e=>projects(e.detail));
projects(el('lanes').querySelector('a[href="'+(location.hash.match(/^#work\/[a-z]+$/)?location.hash:'#work')+'"]')?.dataset.lane||'all');
const copyName=async b=>{
 let ok=false;
 try{await navigator.clipboard.writeText(b.dataset.copy);ok=true}catch{
  const t=document.createElement('textarea');t.value=b.dataset.copy;t.style.cssText='position:fixed;left:-5000px;top:0';document.body.append(t);t.select();
  try{ok=document.execCommand('copy')}catch{}t.remove();b.focus({preventScroll:true})
 }
 el('copied').textContent=ok?'已复制「'+b.dataset.copy+'」':'请在微信搜索「'+b.dataset.copy+'」'
};
all('[data-copy]').forEach(b=>{b.onclick=()=>copyName(b)});
})();
