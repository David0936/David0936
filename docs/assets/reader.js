(()=>{
 const bar=document.getElementById('progress'),body=document.querySelector('.articleText');
 const targets=[...document.querySelectorAll('.articleText h2,.articleText h3')],links=[...document.querySelectorAll('.jump')];
 let frame=0;
 function tick(){frame=0;const r=body.getBoundingClientRect(),y=innerHeight*.22;
 bar.style.transform='scaleX('+Math.min(1,Math.max(0,(innerHeight-r.top)/Math.max(1,r.height)))+')';
 let n=-1;targets.forEach((h,i)=>{if(h.getBoundingClientRect().top<=y)n=i});
 links.forEach((a,i)=>a.classList.toggle('here',i===n));
 }
 const refresh=()=>{if(!frame)frame=requestAnimationFrame(tick)};
 addEventListener('resize',refresh);addEventListener('scroll',refresh,{passive:true});addEventListener('load',refresh);tick();
})();

// A chapter jump stays inside the same article in browser history.
for (const a of document.querySelectorAll('.jump,.railTop'))a.addEventListener('click',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented)return;
 const id=a.getAttribute('href'),t=document.getElementById(id.slice(1));if(!t)return;
 e.preventDefault();history.replaceState(history.state,'',id);t.scrollIntoView({block:'start'});
 if(e.detail===0){t.tabIndex=-1;t.focus({preventScroll:true})}
});

for(const jump of document.querySelectorAll('.mini-jump')){
 jump.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.altKey||event.shiftKey||event.defaultPrevented)return;
  const id=jump.getAttribute('href'),target=document.getElementById(id.slice(1));if(!target)return;
  event.preventDefault();jump.closest('details').open=false;
  history.replaceState(history.state,'',id);
  target.tabIndex=-1;target.focus({preventScroll:true});
  target.scrollIntoView({block:'start',behavior:'instant'});
 });
}
