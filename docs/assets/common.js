(()=>{
'use strict';
const mast=document.querySelector('#mast'),front=document.body.dataset.page==='home';
const bottomSections=['work','library','about','contact'].map(id=>document.getElementById(id));
const menu=[...mast.querySelectorAll('nav a')],reduced=matchMedia('(prefers-reduced-motion:reduce)');
let action='',raf=0;
function setActive(){
 raf=0;const y=window.scrollY,h=innerHeight;
 const isScrolled=y>Math.max(46,h*.16);
 mast.classList.toggle('solid',isScrolled||!front);document.documentElement.classList.toggle('past-top',isScrolled);
 if(front){
   let current='';for(const node of bottomSections)if(node&&node.getBoundingClientRect().top<=h*.33)current=node.id;
   if(y+h>=document.documentElement.scrollHeight-15)current='contact';
   if(current!==action){action=current;for(const link of menu)if(link.dataset.nav===current)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')}
 }
}
const sync=()=>{if(!raf)raf=requestAnimationFrame(setActive)};
addEventListener('scroll',sync,{passive:true});addEventListener('resize',sync);addEventListener('pageshow',sync);setActive();
async function copy(value){
 try{await navigator.clipboard.writeText(value);return true}catch{}
 const t=document.createElement('textarea');t.style.cssText='position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px';t.readOnly=true;t.value=value;const f=document.activeElement;
 document.body.append(t);t.select();t.setSelectionRange(0,value.length);let ok=false;
 try{ok=document.execCommand('copy')}catch{}t.remove();f?.focus({preventScroll:true});return ok
}
for(const b of document.querySelectorAll('[data-copy]')){
 const text=b.querySelector('small'),label=text.textContent;let t;
 b.onclick=async()=>{clearTimeout(t);const ok=await copy(b.dataset.copy);
  text.textContent=ok?'已复制':'请选中复制';text.setAttribute('aria-live','polite');
  if(!ok){const r=document.createRange();const target=b.querySelector('span');if(target)r.selectNodeContents(target);else{text.textContent=b.dataset.copy;r.selectNodeContents(text)}const sel=getSelection();sel.removeAllRanges();sel.addRange(r)}
  t=setTimeout(()=>text.textContent=label,2100)
 };
}
const sheet=document.querySelector('#share-card');
if(sheet&&typeof sheet.showModal==='function'){
 const image=sheet.querySelector('img'),close=sheet.querySelector('.card-header button');
 let trigger;
 for(const entry of document.querySelectorAll('a[data-card]'))entry.addEventListener('click',e=>{
  if(e.altKey||e.metaKey||e.shiftKey||e.ctrlKey||e.defaultPrevented)return;
  e.preventDefault();trigger=entry;
  if(!image.hasAttribute('src'))image.src=image.dataset.picture;
  sheet.showModal();document.documentElement.classList.add('sharing');
 });
 close.addEventListener('click',()=>sheet.close());
 sheet.addEventListener('click',e=>{if(e.target===sheet){const f=sheet.getBoundingClientRect();if(e.clientX<f.left||e.clientX>f.right||e.clientY<f.top||e.clientY>f.bottom)sheet.close()}});
 sheet.addEventListener('close',()=>{document.documentElement.classList.remove('sharing');trigger?.focus({preventScroll:true})});
}
if(front){
 const details=[...document.querySelectorAll('.milestones details')];for(const el of details)el.addEventListener('toggle',()=>{if(el.open)for(const other of details)if(other!==el)other.open=false});
}
for(const a of document.querySelectorAll('[data-history-back]'))a.addEventListener('click',e=>{
 if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
 const from=document.referrer;
 if(from&&new URL(from).origin===location.origin&&history.length>1){
  e.preventDefault();history.back();return;
 }
 try{const last=JSON.parse(sessionStorage.getItem('dy7.origin')||'null');
  if(last&&last.to.split('#')[0]===location.href.split('#')[0]&&last.url!==location.href&&history.length>1&&Date.now()-last.at<3600000){e.preventDefault();history.back()}
 }catch{}
});
document.addEventListener('click',e=>{
 const link=e.target.closest('a[href]');if(!link||link.target==='_blank'||link.matches('[data-history-back],[download],[data-card]')||e.defaultPrevented||e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
 const target=new URL(link.href);
 if(target.origin===location.origin&&target.pathname!==location.pathname){
  try{sessionStorage.setItem('dy7.origin',JSON.stringify({url:location.href,to:link.href,at:Date.now()}))}catch{}
 }
});
if(reduced.matches)document.documentElement.classList.add('reduce');
})();

// A full-size play target makes a tap on the poster work on desktop and touch devices.
(()=>{
 const launch=document.querySelector('.film-start');if(!launch)return;
 const video=launch.previousElementSibling;
 function reset(){video.controls=false;launch.hidden=false}
 launch.addEventListener('click',async e=>{
  const key=e.detail===0;launch.hidden=true;video.controls=true;
  try{await video.play();if(key)video.focus({preventScroll:true})}catch{reset()}
 });
 video.addEventListener('play',()=>{launch.hidden=true;video.controls=true});
 video.addEventListener('ended',reset);
 addEventListener('pagehide',()=>video.pause());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause()});
 new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)video.pause()}).observe(video);
 reset()
})();
