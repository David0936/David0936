(() => {
 'use strict';
 const $=id=>document.getElementById(id);
 if(document.body.dataset.section==='work'){
  const groups=Array.from(document.querySelectorAll('.project-group'));
  const tabs=Array.from(document.querySelectorAll('.work-filters a'));
  const field=$('search-project'),clear=$('reset-search'),count=$('row-count');
  const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
  const words=new Map();
  for(const section of groups){
   for(const line of section.querySelectorAll('.project-line')){
    words.set(line,normalize(section.querySelector('h2').textContent+line.textContent+line.dataset.keywords))
   }
  }
  function current(){
   const url=new URLSearchParams(location.hash.slice(1).split('?')[1]||'');
   const part=location.hash.slice(1).split('?')[0];
   const focused=document.getElementById(part);
   return {active:tabs.find(a=>a.hash==='#'+part)||tabs[0],term:url.get('q')||'',focused:focused?.matches('.project-line')?focused:null}
  }
  function show(push=false){
   const {active,term,focused}=current();
   if(!push)field.value=term;
   const value=field.value;
   if(push){
    const query=new URLSearchParams();
    if(value)query.set('q',value);
    history.replaceState(null,'',active.hash+(value?'?'+query.toString():''))
   }
   for(const a of tabs)if(a===active)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
   const query=value.trim().split(/\s+/).filter(Boolean).map(normalize);
   let n=0;
   for(const section of groups){
    const github=active.hash==='#github';
    const ok=github||active.hash==='#all'||active.hash==='#'+section.dataset.group;
    let has=false;
    for(const line of section.querySelectorAll('.project-line')){
     line.hidden=!ok||(github&&!line.dataset.repo)||!query.every(k=>words.get(line).includes(k));
     if(!line.hidden){n++;has=true}
    }
    section.hidden=!has
   }
   count.textContent=n?'共 '+n+' 项':'没有符合的条目，试试项目名或用途。';
   clear.hidden=!value&&active===tabs[0];
   if(focused&&!push)requestAnimationFrame(()=>focused.scrollIntoView({block:'center'}));
  }
  for(const tab of tabs)tab.addEventListener('click',e=>{
   if(!field.value||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   e.preventDefault();location.hash=tab.hash+'?'+new URLSearchParams({q:field.value}).toString()
  });
  clear.onclick=()=>{history.replaceState(null,'','#all');field.value='';show();field.focus({preventScroll:true})};
  field.addEventListener('input',()=>show(true));
  field.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){field.blur();count.scrollIntoView({block:'start'})}});
  addEventListener('hashchange',()=>show());show();
 }
})();
