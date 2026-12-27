'use strict';
/* A hand-pixeled day on the water. This pure drawing function also renders
   the short, seamless loop for the GitHub README. All coordinates are pixels. */
function paintBay(ctx,t,{dusk=0,lookX=0,lookY=0,leap=0,glints=[]}={}){
 let seed=46;
 const random=n=>{seed=seed*16807%2147483647;return Math.floor(n*seed/2147483647)};
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
 const tau=Math.PI*2,a=t*tau/12,inks=['#102e54','#fff8df','#fffdf3','#ff592b','#ff943c','#ffcd77'];
 const [ink,paper,white,coral,gold]=inks;
 const tint=(day,night)=>{
  if(!dusk)return day;if(dusk===1)return night;
  const c=x=>parseInt(x,16),b=c(day.slice(1)),e=c(night.slice(1));
  return 'rgb('+[16,8,0].map(n=>Math.round(((b>>n)&255)*(1-dusk)+((e>>n)&255)*dusk)).join(',')+')'
 };
 const line=(x,y,X,Y,color,w=1)=>{
  const n=Math.max(1,Math.abs(Math.round(x-X)),Math.abs(Math.round(y-Y)));
  for(let i=0;i<=n;i++)rect(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,color)
 };
 const dot=(x,y,s,c)=>{rect(x,y-s,1,s*2+1,c);rect(x-s,y,2*s+1,1,c)};
 const clouds=tint(white,'#696db2'),shadows=tint('#d8ecfb','#434880');
 function cloud(x,y,s){
  const blocks=[[0,0,58,2],[10,-3,40,3],[20,-6,19,4],[23,-9,12,4],[36,-4,8,3],[4,-1,6,1],[-8,1,5,1]];
  rect(x+4*s,y+2*s,48*s,1*s,shadows);
  for(const [dx,dy,w,h] of blocks)rect(x+dx*s,y+dy*s,Math.ceil(w*s),Math.ceil(h*s),clouds)
 }
 function blade(x,y,r){
  for(let i=0;i<3;i++){
   const dx=Math.sin(r+i*tau/3),dy=Math.cos(r+i*tau/3);
   for(let k=0;k<15;k++)rect(x+dx*k,y+dy*k,k<8?2:1,k<8?2:1,tower)
  }
 }
 const tower=tint(white,'#94a4c9'),shell=tint('#bce4f1','#394975');
 function turbine(x,y,r){rect(x,y,2,137-y,tower);rect(x+2,y+2,1,135-y,shell);blade(x,y,r);rect(x-1,y-1,4,4,tower);rect(x,y,2,2,coral)}
 function warehouse(x,y,w,color,shade){
  rect(x,y,w,140-y,tint(color,'#31446c'));rect(x+w-6,y,6,140-y,tint(shade,'#142548'));
  for(let d=0;d<4;d++)rect(x+d*2,y-d-1,w-d*4,1,tint(shade,'#182842'));
  rect(x,y,w,1,tint(paper,'#7d8da5'));for(let d=2;d<w-7;d+=4)rect(x+d,y+4,2,4,tint('#a8e5ef',d%3===0?'#fff3ad':'#f6a25b'));
  rect(x+w-12,132,6,7,ink)
 }
 const day=['#4397ec','#51a4f2','#60aef6','#70b9fb','#82c5fd','#8bcefd','#a2d9fc','#b4e2fb','#d0edfc','#dbf0f3','#f6f3df'];
 const night=['#12183c','#1a2050','#212860','#282e6a','#333979','#454787','#5a5398','#7862a0','#a074a6','#d89194','#ffaf84'];
 day.forEach((v,i)=>rect(0,i*12,240,12,tint(v,night[i])));
 if(dusk){
  ctx.globalAlpha=dusk;
  for(let i=0;i<102;i++){const x=random(240),y=random(116);if(i%9===0)dot(x,y,1+(Math.sin(a*3+x)>0),paper);else rect(x,y,1,1,i%3?'#eee6e4':'#9cb8f7')}
  for(const [x,y,w,h] of [[-4,-9,9,19],[-6,-7,13,15],[-8,-5,17,11],[-9,-3,19,7]])rect(191+x,42+y,w,h,'#fff6d0');
  rect(186,41,4,3,'#f4d590');rect(191,37,2,2,'#f4d590');rect(191,45,5,2,'#f4d590');
  const p=(a/tau*2)%1;if(p<.16)for(let i=0;i<12;i++)rect(58-p*254+i,10+p*125-i/2,1,1,i<4?white:'#708cca');
  ctx.globalAlpha=1;
 }
 seed=47;
 cloud(-15+Math.sin(a)*7,34,1.2);cloud(173+Math.sin(a+1)*7,23,.94);cloud(39+Math.sin(a-.4)*8,14,.51);
 cloud(193+Math.sin(a+.7)*13,80,1.32);cloud(-44+Math.sin(a+.2)*12,78,1.5);
 for(let i=0;i<3;i++){
  let x=169+Math.sin(a+2)*22+i*8,y=90-i*3+Math.sin(a*3+i);
  const d=Math.round(1.3*Math.sin(a*7+i));line(x-2,y-d,x,y,ink);line(x,y,x+2,y-d,ink)
 }
 for(let i=0;i<240;i+=3){
  let h=18+Math.sin(i/27)*9+Math.sin(i/8)*5+Math.cos(i/11)*3+random(3);
  rect(i,135-h,3,h+6,tint('#75b9dc','#484878'));
  let q=12+Math.cos(i/15)*7+random(3);
  rect(i,138-q,3,q+4,tint('#4594ba','#30395b'))
 }
 turbine(203,99,a*2);turbine(226,108,a*2+2);
 for(let i=0;i<240;i+=3){const h=5+Math.cos(i/24)*6+random(3);rect(i,137-h,3,h+8,tint('#278c8e','#1e3b55'))}
 for(let x of [14,31,60]){
  let y=x===14?94:x===31?102:114;
  rect(x,y,6,133-y,'#30618c');rect(x+1,y,3,133-y,tint('#f6ebcd','#8392b1'));
  for(let j=0;j<2;j++)rect(x,y+2+j*8,5,4,tint('#f16335','#b7414a'));rect(x-1,y-1,8,2,ink);
  if(Math.sin(a*5+x)>0)rect(x+1,y-3,2,2,coral)
 }
 const iron=tint('#285b78','#142448');
 rect(76,112,2,27,iron);rect(72,111,11,2,iron);rect(73,106,2,5,iron);line(74,106,92,114,iron);line(77,114,96,114,iron);rect(92,115,1,7,iron);rect(91,122,3,1,iron);
 for(let x of [167,182,198]){
  rect(x,125,12,15,tint('#e8f5ed','#717ba5'));rect(x+8,125,4,15,tint('#a0c9cc','#3e527b'));rect(x+2,123,8,2,'#57879d');rect(x-1,126,14,1,'#6da2b4')
 }
 warehouse(-6,118,32,'#3978aa','#194f84');warehouse(21,122,33,'#f8c775','#c77345');
 warehouse(49,126,24,'#417cb1','#22568c');warehouse(208,127,38,'#3876aa','#235987');
 for(let x of [1,8,43,75,80,154,162,207,232]){rect(x,135,2,5,ink);rect(x-2,130,6,6,tint('#11666c','#102844'));rect(x,127,3,5,tint('#156569','#102844'))}
 rect(0,139,240,4,'#113e63');rect(0,142,240,40,tint('#1873b6','#183461'));
 rect(0,142,240,3,tint('#6fdbdf','#e49c9b'));rect(0,145,240,5,tint('#23a2ca','#76598a'));rect(0,150,240,9,tint('#188bc3','#2e4974'));rect(0,174,240,8,tint('#175caa','#132954'));
 const water=['#47aee2','#bff2ed','#0c5aab','#66c7e9'].map((v,i)=>tint(v,['#43548a','#a38ba4','#0c2651','#657ca3'][i]));
 for(let i=0;i<132;i++)rect(random(250)-5+Math.sin(a*(1+i%3)+i)*5,143+random(39),random(10)+2,1,water[i%4]);
 if(dusk>.2)for(let i=0;i<13;i++)rect(178+random(18)+Math.sin(a*3+i)*4,143+i*2,random(9)+3,1,tint('#8be1ef','#ffe49a'));
 // Tugboat, signal pennant, wake.
 const bx=121+Math.sin(a-.9)*25,by=149+Math.round(.9*Math.sin(a*5));
 rect(bx-15,by,30,3,ink);rect(bx-12,by+3,24,2,ink);rect(bx-13,by+3,25,1,coral);
 rect(bx-8,by-4,15,4,paper);rect(bx-4,by-8,8,4,paper);rect(bx-5,by-9,10,1,coral);
 rect(bx-7,by-2,9,1,ink);rect(bx-3,by-7,6,2,ink);rect(bx+8,by-13,1,13,ink);
 rect(bx+9,by-13,4,3,coral);rect(bx+12,by-13,2,2,coral);
 for(let i=0;i<5;i++)rect(bx-10+Math.cos(a*4+i)*6+i*5,by+5+i%2,9-i,1,'#d3faf3');
 const jump=Math.sin(leap*Math.PI),y0=46+Math.round(3*Math.sin(a*3))-15*jump+2*lookY;
 const x0=67+2*Math.sin(2*a)+5*lookX+5*Math.sin(leap*tau);
 const sprite=[
 '       ######             ',
 '     ##rrrrrr##           ',
 '    #rrroooorrr#          ',
 '   #rroooooooooo##    ####',
 '  #roooooooyyooorr####rrr#',
 ' #rooo##ooooooooorrrroorr#',
 '#roooo##ooooorrrroorooor# ',
 '#rooooooooooroorroooooor# ',
 '#roooooooooorrrrooorroor# ',
 ' #ooowwwwwwooooorr####orr#',
 '  ##wwwwwwwwwwrr##    ####',
 '    ###wwwwwrr##          ',
 '       #######            '];
 const palette={'#':ink,r:coral,o:gold,w:paper,y:'#ffcd67'};
 const blink=(t+1.5)%4<.17;
 sprite.forEach((row,y)=>[...row].forEach((v,x)=>{
  if(v===' ')return;
  let shift=x>19?Math.round(Math.sin(6*a)*(x-19)/2.9):0;
  let c=palette[v];if((y===5||y===6)&&(x===6||x===7)&&blink)c=gold;
  rect(x0+x*4,y0+y*4+shift,4,4,c)
 }));
 if(!blink)rect(x0+26+lookX*2,y0+21+lookY,2,2,white);else rect(x0+23,y0+24,10,2,ink);
 for(const [x,y] of [[62,40],[39,62],[183,62],[147,111],[96,102]]){
  const s=Math.sin(a*4+x)>.2?3:1;
  rect(x,y-s,2,2*s+2,white);rect(x-s,y,2*s+2,2,white)
 }
 const bubble=(x,y,s)=>{rect(x-s,y-1,s*2+1,2,white);rect(x-1,y-s,2,2*s+1,white);rect(x-s+1,y-s+1,s*2-1,s*2-1,tint('#9cdafa','#6966b2'));rect(x-1,y-s+1,1,1,white)};
 bubble(55,69-((t*4)%12),3);bubble(49,49-((t*2)%8),2);
 for(const p of glints){
  const elapsed=t-p.at;if(elapsed>1.2||elapsed<0)continue;
  const xx=p.x+Math.sin(elapsed*4+p.i)*elapsed*12,yy=p.y-20*elapsed-p.i*2;
  if(p.i%2)bubble(xx,yy,2);else dot(xx,yy,elapsed<.7?2:1,white)
 }
}
if(document.getElementById('sky'))(()=>{
 const sky=document.getElementById('sky'),ctx=sky.getContext('2d'),pause=document.getElementById('pause'),light=document.getElementById('dusk');
 let visible=true,t=0,timer,lookX=0,lookY=0,px=0,py=0,leapt=-5,dusk=0,aim=0,glints=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stopped=reduced.matches;
 function draw(){
  const leap=Math.max(0,Math.min(1,(t-leapt)/.84));
  paintBay(ctx,t,{dusk,lookX,lookY,leap,glints})
 }
 function run(){
  clearInterval(timer);
  pause.textContent=stopped?'▷':'Ⅱ';pause.title=stopped?'播放动态效果':'暂停动态效果';pause.setAttribute('aria-label',pause.title);
  document.documentElement.dataset.motion=stopped?'off':'on';
  document.dispatchEvent(new CustomEvent('motionchange',{detail:!stopped}));
  if(!stopped&&visible&&!document.hidden)timer=setInterval(()=>{
   t+=1/16;lookX+=(px-lookX)*.25;lookY+=(py-lookY)*.25;
   if(dusk!==aim)dusk=aim>dusk?Math.min(1,dusk+.1):Math.max(0,dusk-.1);
   glints=glints.filter(p=>t-p.at<1.2);
   draw()
  },62.5)
 }
 pause.onclick=()=>{stopped=!stopped;run()};
 light.onclick=()=>{
  aim=1-aim;
  light.setAttribute('aria-pressed',String(!!aim));light.setAttribute('aria-label',aim?'切换到白天':'切换到夜晚');
  light.innerHTML=aim?'<span>☀</span> 白天':'<span>☾</span> 夜晚';
  if(stopped){dusk=aim;draw()}
 };
 function pointer(e){const r=sky.getBoundingClientRect();px=2*(e.clientX-r.left)/r.width-1;py=2*(e.clientY-r.top)/r.height-1}
 sky.addEventListener('pointermove',pointer);sky.addEventListener('pointerleave',()=>{px=py=0});
 function leap(e){
  if(stopped){light.click();return}
  if(e?.clientX)pointer(e);else{px=py=0}
  leapt=t;for(let i=0;i<9;i++)glints.push({x:120*(1+px)+i*2,y:91*(1+py),i,at:t+i*.04});
 }
 sky.onclick=leap;
 sky.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();leap()}};
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;run()}).observe(sky);
 document.addEventListener('visibilitychange',run);reduced.addEventListener('change',e=>{stopped=e.matches;run()});
 draw();run()
})();
