(()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const input=$('#find'),tabs=all('[data-lane]'),rows=all('.record'),groups=all('.group'),out=$('.matches');
 const clean=t=>t.normalize('NFKC').toLowerCase();
 for(const row of rows)row.hay=clean(row.innerText+' '+row.dataset.keywords+' '+row.dataset.repo);
 let lane='all';
 function render(save=false){
  const terms=clean(input.value).trim().split(/\s+/).filter(Boolean);let n=0;
  for(const row of rows){
   const fits=lane==='all'||(lane==='github'?!!row.dataset.repo:lane===row.closest('[data-area]').dataset.area);
   row.hidden=!fits||!terms.every(t=>row.hay.includes(t));if(!row.hidden)n++;
  }
  for(const g of groups)g.hidden=!g.querySelector('.record:not([hidden])');
  for(const t of tabs)if(t.dataset.lane===lane)t.setAttribute('aria-current','true');else t.removeAttribute('aria-current');
  out.textContent=n+' 项';$('.nothing').hidden=n!==0;
  if(save)history.replaceState(null,'','#'+lane+(input.value?'?q='+encodeURIComponent(input.value):''));
 }
 function route(){
  const [id,q]=location.hash.slice(1).split('?');if(id==='main')return;
  const row=rows.find(r=>r.id===id);lane=tabs.some(t=>t.dataset.lane===id)?id:'all';input.value=new URLSearchParams(q).get('q')||'';
  render();if(row)row.scrollIntoView({block:'center',behavior:'instant'});else if(id)window.scrollTo(0,0);
 }
 input.oninput=()=>render(true);
 for(const t of tabs)t.onclick=e=>{if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();lane=t.dataset.lane;render(true)};
 $('#allAgain').onclick=()=>{input.value='';lane='all';render(true);input.focus()};
 for(const a of all('.recordAnchor,.back-top'))a.onclick=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();const id=a.getAttribute('href');history.replaceState(history.state,'',id);
  if(id==='#main')window.scrollTo(0,0);else route();
 };
 addEventListener('hashchange',route);route();
})();
