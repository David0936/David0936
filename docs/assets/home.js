/* BLACKTIP — original articulated reef shark. +X points toward the snout.
   Hull stations are [longitudinal, ridge, keel, semibeam] in local units.
   All ink and reflected light travels with the surface, including at full bank. */
function createShark(canvas,size=480){
 const T=THREE,PI=Math.PI,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt;
 const config={alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:true,powerPreference:'low-power'};
 const gl=canvas.getContext('webgl2',config)||canvas.getContext('webgl',config);
 if(!gl)throw Error('WebGL unavailable');
 const renderer=new T.WebGLRenderer({canvas,context:gl,...config});
 renderer.setSize(size,size*.75,false);renderer.setClearColor(0x000000,0);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-2.2,2.2,1.65,-1.65,.1,16);
 camera.position.set(0,.27,7.2);camera.lookAt(0,0,0);
 const root=new T.Group();scene.add(root);
 const uniforms={beat:{value:1},speed:{value:0},lightMix:{value:0},surfaced:{value:0}};
 const vertex=[
 'varying vec2 tex;varying vec3 pos,norm;',
 'uniform float beat,speed,mode,surfaced,expand;',
 'void main(){',
 ' tex=uv;pos=position;vec3 n=normal,p=position+expand*n;',
 // Anguilliform wave begins aft of the gills. Lateral travel increases at the tail.
 ' float k=clamp((.53-p.x)/2.67,0.,1.);',
 ' float w=beat-4.38*k;',
 ' float a=.237+.36*speed;',
 ' float dzdx=a*k*(4.38*k*cos(w)-2.*sin(w))/2.67;',
 ' p.z+=k*k*a*sin(w);p.x+=k*k*k*(.021+.055*speed)*(1.+.82*cos(2.*w));',
 ' n.x-=n.z*dzdx;p.y+=k*k*.029*sin(beat*.47-.98);',
 ' if(mode>2.5 && mode<3.5){float v=tex.x;p.y+=v*v*.083*sin(beat*.51);p.z+=sign(p.z)*v*.023*sin(beat*.51);}',
 ' norm=normalize(normalMatrix*n);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}'
 ].join('\n');
 const header=[
 'varying vec2 tex;varying vec3 pos,norm;',
 'uniform float beat,speed,mode,surfaced,lightMix;',
 'float sat(float v){return clamp(v,0.,1.);}',
 'float cut(float f,float a){return smoothstep(a-.012,a+.012,f);}',
 'float stripe(float f,float a,float b){return cut(f,a)-cut(f,b);}',
 'void main(){',
 'vec3 n=normalize(norm);if(!gl_FrontFacing)n=-n;',
 'vec3 night=mix(vec3(.014,.045,.121),vec3(.054,.029,.133),lightMix);',
 'vec3 shadow=mix(vec3(.031,.109,.220),vec3(.096,.074,.218),lightMix);',
 'vec3 mid=mix(vec3(.124,.295,.456),vec3(.226,.217,.418),lightMix);',
 'vec3 clear=mix(vec3(.314,.549,.683),vec3(.438,.391,.637),lightMix);',
 'vec3 sky=mix(vec3(.464,.877,.999),vec3(1.,.591,.765),lightMix);',
 'vec3 bone=mix(vec3(.975,.958,.862),vec3(1.,.887,.786),lightMix);',
 'vec3 sun=mix(vec3(1.,.682,.338),vec3(1.,.525,.36),lightMix);',
 'float value=dot(n,normalize(vec3(-.25,.83,.54)));',
 'float edge=1.-sat(n.z);',
 'float blueRim=dot(n,normalize(vec3(-.63,.56,.16)));',
 'float orangeRim=dot(n,normalize(vec3(.7,.81,.10)));',
 'vec3 col=night;'
 ].join('\n');
 const mat=(mode,frag,expand=0,side=T.DoubleSide)=>new T.ShaderMaterial({
   uniforms:{...uniforms,mode:{value:mode},expand:{value:expand}},vertexShader:vertex,
   fragmentShader:header+'\n'+frag.join('\n')+'\ngl_FragColor=vec4(col,1.);\n}',side});
 const paint=mat(0,[
  'float x=pos.x,y=pos.y,u=tex.x,v=cos(tex.y*6.283185);',
  'float along=clamp(1.-abs(x-.47)*.42,.19,1.);',
  'float lane=(y-.022*sin(x*3.6))/along;',
  'col=mix(shadow,mid,.27+.47*value+.12*sin(pos.x*2.4));',
  'col=mix(col,clear,.60*cut(value-.04*sin(x*3.7),.731));',
  'col=mix(col,mid*.64,.81*cut(value,.967));',
  'col=mix(col,night,.41*cut(lane+.036*sin(4.3*x),.301));',
  'float brow=.149+.067*cos((x-.75)*2.)-.018*sin(5.8*x);',
  'float ridge=stripe(lane,brow,brow+.039+.016*sin(4.8*x))*stripe(x,-1.31,1.28);',
  'col=mix(col,sky,.47*ridge);',
  'col=mix(col,sky,.58*cut(blueRim,.72)*cut(edge,.25));',
  'col=mix(col,sun,.83*cut(orangeRim,.737)*cut(edge,.301));',
  'col=mix(col,bone,.71*cut(orangeRim,.845)*cut(edge,.504));',
  // Dark dorsum, streak along the lateral line, warm paper-white countershading.
  'float seam=-.123+.028*sin(4.1*x+.17)+.041*smoothstep(1.17,1.78,x)+.123*smoothstep(1.65,2.,x);',
  'float lower=seam-lane;',
  'float mask=cut(lower,-.004);',
  'vec3 milk=mix(mix(clear,sky,.18),bone,.29+.69*cut(n.y,-.61));',
  'milk=mix(milk,mid,.31*cut(-n.y,.83));',
  'col=mix(col,milk,mask);',
  'col=mix(col,sky,.25*stripe(lower,-.067,-.052)*stripe(x,-1.3,.47));',
  'col=mix(col,night,.69*stripe(lower,-.026,-.006)*stripe(x,-1.15,1.21));',
  'col=mix(col,night,.46*cut(edge,.916));'
 ]);
 const finCode=[
  'float u=tex.x,theta=tex.y*6.283185,across=.5+.5*cos(theta);',
  'float blade=across-.28*u+.08*sin(u*3.14);',
  'col=mix(shadow,mid,.22+.55*value+.13*sin(u*3.1));',
  'col=mix(col,mid,.70*cut(blade,.18));',
  'col=mix(col,clear,.76*cut(blade,.6));',
  'col=mix(col,night,.91*cut(u+.24*(1.-across),.789));',
  'col=mix(col,night,.69*(1.-cut(across,.136)));',
  'col=mix(col,sky,.87*stripe(across,.052,.115));',
  'col=mix(col,sky,.65*stripe(across,.785,.825)*stripe(u,.10,.56));',
  'col=mix(col,night,.63*stripe(across,.863,.919));',
  'col=mix(col,sun,.96*cut(across,.899));',
  'col=mix(col,bone,.93*cut(across,.964));',
  'col=mix(col,night,.55*cut(across,.998));',
  'float glint=exp(-pow(abs((u-.17-.65*fract(beat*.067))*12.),2.));',
  'col=mix(col,bone,.9*glint*cut(across,.83)*(1.-surfaced));'
 ];
 const fin=mat(1,finCode);
 const fluke=mat(2,finCode);
 const pectoral=mat(3,[
   'float f=.5+.5*cos(tex.y*6.283185);',
   'col=mix(shadow,mid,.44+.37*value);',
   'col=mix(col,night,.74*cut(tex.x+.28*(1.-f),.712));',
   'col=mix(col,sky,.72*stripe(f,.73,.79));',
   'col=mix(col,bone,.91*cut(f,.92));'
 ]);
 const dark=mat(5,['col=night*.566;']);
 const highlight=mat(5,['col=mix(bone,sky,.23);']);
 const grey=mat(5,['col=clear*.93;']);
 const warm=mat(5,['col=mix(sun,bone,.07);']);
 const iris=mat(5,['col=vec3(1.,.782,.226);']);
 const kohl=mat(5,['col=vec3(.005,.016,.04);']);
 const ink=mat(0,['col=night*.54;'],.014,T.BackSide);
 const wingInk=mat(3,['col=night*.54;'],.011,T.BackSide);
 const add=(geo,material,group=root)=>{const o=new T.Mesh(geo,material);group.add(o);return o};
 function solid(geo,material,outline=ink){add(geo,outline);add(geo,material)}
 function surface(n,m,fn,flip=false){
  const xyz=[],uv=[],ix=[],stride=m+1;
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const u=i/n,v=j/m;xyz.push(...fn(u,v));uv.push(u,v);
   if(i<n&&j<m){
     const a=i*stride+j,b=a+stride;
     if(!flip)ix.push(a,b,a+1,a+1,b,b+1);else ix.push(a,a+1,b,a+1,b+1,b);
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 function seam(g,n,m){
   const a=g.attributes.normal,avg=new T.Vector3(),tmp=new T.Vector3();
   for(let i=0;i<=n;i++){
     let j=i*(m+1);avg.fromBufferAttribute(a,j).add(tmp.fromBufferAttribute(a,j+m)).normalize();
     a.setXYZ(j,avg.x,avg.y,avg.z);a.setXYZ(j+m,avg.x,avg.y,avg.z);
   }return g;
 }
 const bez=(a,b,c,d,t)=>{const u=1-t;return a*u*u*u+3*b*u*u*t+3*c*u*t*t+d*t*t*t};
 const station=[
   [-1.608,.005,-.013,.012],[-1.495,.088,-.094,.064],[-1.335,.111,-.10,.086],
   [-1.06,.168,-.134,.125],[-.777,.233,-.186,.169],[-.394,.339,-.272,.232],
   [-.07,.419,-.349,.291],[.345,.445,-.383,.334],[.662,.419,-.377,.341],
   [.96,.383,-.364,.334],[1.246,.311,-.303,.299],[1.511,.238,-.218,.243],
   [1.729,.165,-.102,.189],[1.868,.123,-.043,.137],[1.962,.087,-.002,.08],
   [2.005,.037,.037,.001]
 ];
 function hull(x){
    let i=0;while(i<station.length-2&&station[i+1][0]<x)i++;
    const l=station[Math.max(0,i-1)],a=station[i],b=station[i+1],r=station[Math.min(i+2,station.length-1)];
    const d=b[0]-a[0],t=Math.max(0,Math.min(1,(x-a[0])/d));
    const h=k=>bez(a[k],a[k]+(b[k]-l[k])*d/(3*(b[0]-l[0])),b[k]-(r[k]-a[k])*d/(3*(r[0]-a[0])),b[k],t);
    return [h(1),h(2),h(3)]
 }
 const outer=(x,y)=>{
   const [top,bot,z]=hull(x),h=(2*y-top-bot)/(top-bot);
   return z*sqrt(Math.max(.001,1-h*h))
 };
 const body=surface(108,64,(u,v)=>{
    const x=station[0][0]+(2.005-station[0][0])*(.5-.5*cos(PI*u));
    const [top,bot,z]=hull(x),a=PI*2*v;
    return [x,(top+bot)*.5+(top-bot)*.5*sin(a),z*cos(a)]
 });
 solid(seam(body,108,64),paint);
 // Foil sections rather than sheets keep the leading edges visible on both tacks.
 function blade(material,leading,trailing,base,height,depth,notch=0){
   const s=surface(56,28,(u,v)=>{
     const a=v*2*PI,front=bez(...leading,u),aft=bez(...trailing,u)+notch*Math.max(0,1-Math.abs(u-.615)/.047);
     return [aft+(front-aft)*(.5+.5*cos(a)),base+u*height,depth*sin(a)*(1.-u)**.68]
   },height<0);
   solid(seam(s,56,28),material)
 }
 blade(fin,[.532,.16,-.108,-.451],[-.538,-.245,-.424,-.451],.278,.975,.10,.068);
 blade(fin,[-.893,-.979,-1.1,-1.171],[-1.224,-1.123,-1.13,-1.171],.117,.217,.036);
 blade(fin,[-.84,-.97,-1.013,-1.127],[-1.16,-1.079,-1.108,-1.127],-.076,-.20,.036);
 blade(fluke,[-1.206,-1.417,-1.703,-2.019],[-1.615,-1.771,-1.913,-2.019],-.013,.888,.075,.079);
 blade(fluke,[-1.284,-1.408,-1.669,-1.963],[-1.63,-1.70,-1.835,-1.963],.011,-.596,.062);
 for(const dir of [-1,1]){
   const wing=surface(32,24,(u,v)=>{
     const a=2*PI*v,fore=bez(.755,.489,.102,-.445,u),aft=bez(.103,.137,-.195,-.445,u);
     return [(fore-aft)*(.5+.5*cos(a))+aft,-.084-.281*u-.135*u*u+.072*(1-u)*sin(a),dir*(.208+.929*u)]
   },dir>0);
   solid(seam(wing,32,24),pectoral,wingInk);
   const lesser=surface(16,16,(u,v)=>{
     const a=2*PI*v;
     return [-.44-.443*u+.154*(1-u)*cos(a),-.212-.115*u+.044*(1-u)*sin(a),dir*(.082+.343*u)]
   },dir>0);
   solid(seam(lesser,16,16),pectoral,wingInk)
 }
 // Tapered strokes follow the curved hull on both sides. The brow and jaw share a shallow rake.
 for(const side of [-1,1]){
   const mark=(material,fn,offset=.006,segments=28)=>add(surface(segments,6,(u,v)=>{
      const [x,y]=fn(u,v*2-1);return [x,y,side*(outer(x,y)+offset)]
   }),material);
   for(let i=0;i<5;i++){
     const base=.631+.073*i;
     mark(dark,(t,v)=>[base-.076*t-.042*sin(t*PI)+(.008+.010*sin(t*PI))*v,.186-.018*i-t*(.338-.024*i)],.006,15);
     mark(grey,(t,v)=>[base-.022-.088*t-.044*sin(t*PI)+.009*v*sin(PI*t),.178-.018*i-t*(.30-.024*i)],.006,14);
   }
   // Shallow crescent of a closed jaw and a dark, narrow nasal opening.
   mark(dark,(t,v)=>[1.037+.762*t,-.156+.042*sin(PI*t)+.026*t+.119*t*t+(.002+.017*sin(PI*t)**.47)*v],.008);
   mark(grey,(t,v)=>[1.092+.592*t,-.179+.037*sin(PI*t)+.019*t+.083*t*t+.012*v*sin(PI*t)],.007);
   mark(dark,(t,v)=>[1.084-.042*t,-.114-.132*t+.040*t*t+.009*v*sin(PI*t)],.007);
   mark(dark,(t,v)=>[1.672+.118*t,.061+.021*t+.017*v*sin(PI*t)],.01,13);
   mark(dark,(t,v)=>[1.041+.52*t,.153-.087*t-.014*sin(PI*t)+.048*v*sin(PI*t)**.79],.009);
   mark(grey,(t,v)=>[1.248+.209*t,.070-.035*sin(PI*t)+.009*v*sin(PI*t)],.011,20);
   mark(highlight,(t,v)=>[1.077+.499*t,.211-.103*t+.014*v*sin(PI*t)],.014);
   mark(warm,(t,v)=>[1.249+.151*t,.092-.018*t+.031*v*sin(PI*t)],.013,16);
   mark(iris,(t,v)=>[1.284+.098*t,.090-.011*t+.025*v*sin(PI*t)],.016,16);
   mark(kohl,(t,v)=>[1.316+.037*t,.081+.023*v*sqrt(Math.max(0,1-(2*t-1)**2))],.02,12);
   mark(highlight,(t,v)=>[1.338+.024*t,.097+.009*v*sin(PI*t)],.023,8);
   // Two pale scars echo the notch on the dorsal fin.
   for(let i=0;i<2;i++)mark(grey,(t,v)=>[.318-.098*i-.111*t+.011*v*sin(PI*t),.245-.172*t+.025*i],.006,12);
 }
 function pose({t=0,phase=t*4.7,yaw=.14,pitch=0,speed=0,light=0,roll=0,rise=0}={}){
   uniforms.beat.value=phase;uniforms.speed.value=speed;uniforms.lightMix.value=light;uniforms.surfaced.value=rise;
   root.rotation.order='YZX';root.rotation.y=-yaw;root.rotation.z=pitch;root.rotation.x=roll;
   renderer.render(scene,camera);
 }
 function destroy(){
   const sets=new Set(),materialSet=new Set();root.traverse(m=>{if(m.isMesh){materialSet.add(m.material);sets.add(m.geometry)}});
   for(const v of [...sets,...materialSet])v.dispose();renderer.dispose()
 }
 return {pose,destroy};
}


(()=>{
'use strict';
const $=(q,p=document)=>p.querySelector(q),all=(q,p=document)=>[...p.querySelectorAll(q)];
const root=document.documentElement,page=$('#home'),info=$('.notice'),pref=matchMedia('(prefers-reduced-motion:reduce)'),query=new URLSearchParams(location.search);
const pilot=$('#yu'),movie=$('#tour'),screens=all('.player video'),modes=$('#show-0 .stageTabs'),model=$('.cutaway'),strip=$('.frames'),meter=$('#light'),tones=all('[data-tone]'),tabs=all('[data-tab]'),scenes=all('.exhibit');
const get=(key,fallback)=>{try{return localStorage.getItem('dy7.'+key)??fallback}catch{return fallback}},save=(key,v)=>{try{localStorage.setItem('dy7.'+key,v)}catch{}};
let pilotFish=null,view='home',poster=false,paused=pref.matches,nTimer,headerAnim,selected=0,manualScene=false,returnToPet=false,sceneAnim;
const allowsMotion=()=>!paused&&!document.hidden;
const reduced=()=>pref.matches||paused;
const to=(id,instant=false)=>{
 const el=document.getElementById(id);if(!el)return;
 if(id!=='home')pilotFish?.hide(false);
 el.scrollIntoView({block:'start',behavior:instant||reduced()?'instant':'smooth'});
};
const stopReel=()=>screens.forEach(v=>{if(!v.paused)v.pause()});
function selectScene(i,user=true){
 if(user)manualScene=true;
 const changed=selected!==i;
 if(changed)stopReel(); selected=i;
 for(const [j,tab] of tabs.entries()){
  const on=i===j;tab.setAttribute('aria-selected',String(on));tab.tabIndex=on?0:-1;scenes[j].hidden=!on;
 }
 if(changed&&user&&allowsMotion()){
  sceneAnim?.cancel();
  sceneAnim=scenes[i].animate([{opacity:.3,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:352,easing:'cubic-bezier(.18,.67,.21,1)'});
 }
}
function say(s,d=1650){
 clearTimeout(nTimer);info.textContent=s;info.classList.add('active');nTimer=setTimeout(()=>info.classList.remove('active'),d);
}
const label=['米白双行','斜体横排','手绘海报'],brand=$('.monogram'),identity=$('.identity');
function setType(t,remember=true){
 t=[1,2,3].includes(t)?t:1;page.dataset.type=String(t);
 if(remember)save('type',t);
 brand.title=label[t-1]+' · 点击切换字标（1 / 2 / 3）';brand.setAttribute('aria-label','DY · 切换至'+label[t%3]);
 headerAnim?.cancel();if(remember&&allowsMotion())headerAnim=identity.animate([{opacity:.28,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:270,easing:'ease-out'});
}
brand.onclick=e=>{if(scrollY<18&&!poster){e.preventDefault();setType(Number(page.dataset.type)%3+1)}};
setType(Number(query.get('type')||get('type','1')),false);
let mix=0,aim=0,fade=0;
function paint(v){
 mix=Math.max(0,Math.min(1,v));const val=Math.round(mix*100);
 page.style.setProperty('--mix',mix.toFixed(4));
 page.style.setProperty('--gold','rgb(255 '+Math.round(218-41*mix)+' '+Math.round(120+86*mix)+')');
 page.dataset.theme=val>=50?'pink':'blue';root.dataset.sky=page.dataset.theme;root.style.setProperty('--light',mix.toFixed(4));$('.explore span').textContent=val>=50?'去像素办公室':'走进工厂';if(!manualScene&&selected!== (val>=50?1:0))selectScene(val>=50?1:0,false);meter.value=String(val);
 meter.setAttribute('aria-valuetext',val===0?'海岸蓝':val===100?'粉紫晚霞':'晚霞 '+val+'%');
 tones[0].setAttribute('aria-pressed',String(val<50));tones[1].setAttribute('aria-pressed',String(val>=50));
 $('meta[name="theme-color"]').content=val<50?'#102e57':'#371d5f';
 pilotFish?.repaint();
}
function light(v,animate=true,persist=true){
 cancelAnimationFrame(fade);aim=Math.max(0,Math.min(1,Number(v)||0));
 if(persist)save('light',Math.round(aim*100));
 if(!animate||!allowsMotion()||Math.abs(mix-aim)<.005){paint(aim);return}
 const start=performance.now(),s=mix,len=420+Math.abs(s-aim)*530;
 const tick=now=>{const t=Math.max(0,Math.min(1,(now-start)/len));paint(s+(aim-s)*(t*t*(3-2*t)));if(t<1)fade=requestAnimationFrame(tick)};
 fade=requestAnimationFrame(tick);
}
const flip=()=>{manualScene=false;light(aim<.5?1:0)};
tones.forEach((b,i)=>b.onclick=()=>{manualScene=false;light(i)});
meter.oninput=()=>{manualScene=false;light(Number(meter.value)/100,false,false)};
meter.onchange=()=>save('light',meter.value);
meter.onpointerdown=()=>page.classList.add('mixing');
for(const n of ['pointerup','pointercancel','lostpointercapture','blur'])meter.addEventListener(n,()=>page.classList.remove('mixing'));
light(query.has('theme')?+(query.get('theme')==='pink'):Number(get('light',0))/100,false,false);
function posterMode(on,announce=true){
 if(on&&view!=='home')return;
 document.documentElement.classList.toggle('show-poster',on);$('#mast').inert=on; poster=on;page.classList.toggle('printing',on);pilotFish?.sync();
 $('#print').setAttribute('aria-pressed',String(on));
 $('header').inert=$('footer').inert=$('.usc').inert=on;
 clearTimeout(nTimer);info.classList.remove('active');
 if(on&&announce)say('轻点画面退出海报',1400);
 if(!on)$('#print').focus({preventScroll:true});
}
$('#print').onclick=e=>{e.stopPropagation();posterMode(!poster)};

const cues=all('.cue-list button'),chapterBar=$('.cue-list');
function showChapter(){
 const t=movie.currentTime;
 for(const [i,b] of cues.entries()){
  const here=t>=Number(b.dataset.sec)&&(!cues[i+1]||t<Number(cues[i+1].dataset.sec));
  if(here)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')
 }
}
for(const b of cues)b.onclick=()=>{
 movie.currentTime=Number(b.dataset.sec);showChapter();
 if(movie.paused)movie.play().catch(()=>say('请点播放继续'))
};
movie.addEventListener('playing',()=>{chapterBar.hidden=!model.hidden;showChapter()});
movie.addEventListener('timeupdate',showChapter);
movie.addEventListener('ended',()=>chapterBar.hidden=true);
function setMedia(kind){
 const split=kind==='parts';
 $('.player',scenes[0]).hidden=split;model.hidden=!split;chapterBar.hidden=split||movie.ended||!movie.hasAttribute('src');
 if(split){movie.pause();if(!strip.hasAttribute('src'))strip.src=strip.dataset.frames}
 for(const b of all('[data-play]',modes))b.setAttribute('aria-pressed',String(b.dataset.play===kind));
 const modelLink=$('.micro-jump',modes);modelLink.href='media/factory.html'+(split?'#parts':'#tour');
}
for(const b of all('[data-play]'))b.onclick=()=>{setMedia(b.dataset.play);sceneLink()};
for(const vid of screens){
 const player=vid.parentElement,launch=$('.startFilm',player);vid.controls=false;
 launch.onclick=async()=>{
   if(!vid.hasAttribute('src'))vid.src=vid.dataset.src;
   vid.controls=true;launch.hidden=true;
   try{if(vid.ended)vid.currentTime=0;await vid.play()}
   catch(e){if(e.name!=='AbortError'){launch.hidden=false;vid.controls=false;say('暂时无法播放，请重试。')}}
 };
 vid.addEventListener('play',()=>{for(const other of screens)if(other!==vid)other.pause()});
 vid.addEventListener('ended',()=>{vid.controls=false;launch.hidden=false});
}
const playbackVisibility=new IntersectionObserver(records=>{for(const e of records)if(!e.isIntersecting&&!e.target.paused)e.target.pause()},{rootMargin:'-54px 0px 0px'});
for(const vid of screens)playbackVisibility.observe(vid);
const room=$('.room'),pixel=$('.pixel',room),spots=all('[data-place]',room);
let arrival;
function seatTarget(e){
 const current=Number(room.dataset.seat),next=(current+1)%3;
 if(e.currentTarget!==room||e.detail===0&&e.type==='click')return next;
 let distance=Infinity,closest=0;
 for(const hint of spots){
  const r=hint.getBoundingClientRect();
  const d=(e.clientX-r.x-r.width*.5)**2+(e.clientY-r.y-r.height*.5)**2;
  if(d<distance){closest=Number(hint.dataset.place);distance=d}
 }
 return closest===current?next:closest;
}
function seat(e){
 const i=seatTarget(e);
 room.dataset.seat=String(i);delete room.dataset.over;
 $('.station').textContent=['去窗边坐坐','去床边歇会儿','坐回沙发'][i];
 room.setAttribute('aria-label',['龙虾在沙发上，点一下去窗边','龙虾在窗边，点一下去床边','龙虾在床边，点一下回到沙发'][i]);
 arrival?.cancel();
 if(allowsMotion())arrival=pixel.animate([{opacity:0,translate:'0 -10px'},{opacity:1,translate:'0 1px',offset:.72},{opacity:1,translate:'0 0'}],{duration:330,easing:'ease-out'});
}
room.onpointermove=e=>{if(e.pointerType==='mouse')room.dataset.over=String(seatTarget(e))};
room.onpointerleave=()=>delete room.dataset.over;
room.onclick=$('.station').onclick=seat;

function sceneLink(){
 const id=selected===1?'go-office':selected===2?'sweep':model.hidden?'factory':'parts';
 window.history.replaceState({...history.state,scene:id},'','#'+id)
}
for(const [i,button] of tabs.entries()){
 button.onclick=()=>{selectScene(i);sceneLink()};
 button.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
  e.preventDefault();const j=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
  tabs[j].click();tabs[j].focus({preventScroll:true})
 });
}
let tx=0,ty=0,x=0,y=0,raf=0;
function shift(){
 raf=0;if(!allowsMotion())return;x+=(tx-x)*.13;y+=(ty-y)*.13;
 for(const [k,v] of Object.entries({bx:-x*.44,by:-y*.65,px:x,py:y,tx:x*.19,ty:y*.16}))page.style.setProperty('--'+k,v.toFixed(2)+'px');
 if(Math.abs(tx-x)+Math.abs(ty-y)>.025)raf=requestAnimationFrame(shift);
}
function move(a,b){tx=a;ty=b;if(!raf&&allowsMotion())raf=requestAnimationFrame(shift)}
document.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&view==='home'&&!page.classList.contains('mixing'))move((e.clientX/innerWidth-.5)*Math.min(15,innerWidth*.024),(e.clientY/innerHeight-.5)*Math.min(6,innerHeight*.015));
},{passive:true});
document.documentElement.addEventListener('pointerleave',()=>move(0,0));

function syncMotion(){
 root.classList.toggle('paused',!allowsMotion());pilotFish?.sync();
 if(!allowsMotion()){
  if(arrival?.playState==='running')arrival.finish();
  if(headerAnim?.playState==='running')headerAnim.finish();
  if(sceneAnim?.playState==='running')sceneAnim.finish();
  cancelAnimationFrame(fade);paint(aim);stopReel()
 }else move(tx,ty);
 const btn=$('#motion');btn.setAttribute('aria-pressed',String(paused));btn.title=paused?'播放动效':'暂停动效';btn.setAttribute('aria-label',btn.title)
}
$('#motion').onclick=()=>{paused=!paused;syncMotion()};
pref.addEventListener?.('change',e=>{paused=e.matches;syncMotion()});
document.addEventListener('visibilitychange',syncMotion);window.addEventListener('pagehide',stopReel);
let start=null;
page.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1&&!e.target.closest('button,a,video,label,input,aside,footer,#lagoon,#pearls')?{x:t.clientX,y:t.clientY}:null},{passive:true});
page.addEventListener('touchend',e=>{
 if(!start||!e.changedTouches.length)return;
 const t=e.changedTouches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;start=null;
 if(Math.abs(dx)>Math.max(innerWidth*.12,46)&&Math.abs(dx)>Math.abs(dy)*1.66){if(e.cancelable)e.preventDefault();flip()}
},{passive:false});
page.addEventListener('touchcancel',()=>start=null);

// All routes below are available from file://, static hosts and keyboard navigation.
const books=JSON.parse($('#book-index').textContent),bookList=$('#results'),search=$('#search'),topic=$('#topic'),source=$('#source'),order=$('#order'),perPage=4;
const rows=new Map(all('.bookrow').map(a=>[a.dataset.id,a]));
for(const a of books)a.hay=(rows.get(a.id).textContent+' '+a.source+' '+a.body).normalize('NFKC').toLowerCase();
let shelf='',pageNumber=1;
let indexState='idle',wantedPage=1;
const searchNotice=$('#search-progress');
function loadFullText(){
 if(indexState==='ready'||indexState==='loading')return;
 indexState='loading';
 const script=document.createElement('script');
 script.src='assets/reading-index.js?v='+$('#book-index').dataset.revision;
 script.accept=data=>{
  if(!books.every(b=>typeof data?.[b.id]==='string'))return;
  for(const b of books)b.hay+=' '+data[b.id].normalize('NFKC').toLowerCase();
  indexState='ready';
 };
 function done(){
  script.remove();
  if(indexState!=='ready')indexState='failed';
  if(search.value.trim()){pageNumber=wantedPage;refreshBooks(false)}
 }
 script.onload=script.onerror=done;
 document.head.append(script)
}
search.addEventListener('focus',loadFullText);
addEventListener('online',()=>{if(search.value.trim()&&indexState==='failed')loadFullText()});
function expandFilter(show){$('#sortRow').hidden=!show;$('.filterOpen').setAttribute('aria-expanded',String(show))}
$('.filterOpen').onclick=()=>expandFilter($('#sortRow').hidden);
function refreshBooks(saveState=false){
 const parts=search.value.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(parts.length&&indexState==='idle')loadFullText();
 wantedPage=pageNumber;
 const pending=parts.length&&indexState==='loading';
 searchNotice.hidden=!parts.length||indexState==='ready';
 searchNotice.textContent=searchNotice.hidden?'':pending?'正在搜索正文…':'正文暂时未加载，当前仅搜索标题与简介。';
 bookList.setAttribute('aria-busy',String(!!pending));
 let found=books.filter(a=>(!shelf||a.lanes.includes(shelf))&&(!source.value||a.source===source.value)&&(!topic.value||a.topic===topic.value)&&parts.every(s=>a.hay.includes(s)));
 if(shelf==='people')found.sort((a,b)=>a.rank-b.rank);
 if(order.value==='old')found.reverse();if(['short','long'].includes(order.value))found.sort((a,b)=>(a.chars-b.chars)*(order.value==='long'?-1:1));
 const surprise=$('#shuffle');surprise.hidden=found.length<2;
 const randomize=()=>{const pool=found.filter(a=>!surprise.href.endsWith('/'+a.id+'/index.html'));if(pool.length)surprise.href=rows.get(pool[Math.floor(Math.random()*pool.length)].id).href};
 randomize();surprise.onpointerdown=randomize;
 const maxP=Math.max(1,Math.ceil(found.length/perPage));pageNumber=Math.max(1,Math.min(pageNumber,maxP));
 for(const b of all('[data-shelf]'))b.setAttribute('aria-pressed',String(b.dataset.shelf===shelf));
 for(const el of rows.values())el.hidden=true;
 const from=(pageNumber-1)*perPage;
 for(const a of found.slice(from,from+perPage)){const el=rows.get(a.id);bookList.append(el);el.hidden=false}
 $('#empty').hidden=found.length>0||!!pending;
 $('#result-count').textContent=found.length?(from+1)+'–'+Math.min(from+perPage,found.length)+' / '+found.length+' 篇':pending?'搜索中…':'共 0 篇';
 const pages=$('#pages');pages.replaceChildren();
 for(let i=1;i<=maxP&&maxP>1;i++){
  const b=document.createElement('button');b.type='button';b.textContent=String(i);b.setAttribute('aria-label','第 '+i+' 页');if(i===pageNumber)b.setAttribute('aria-current','page');
  b.onclick=()=>{pageNumber=i;refreshBooks(true);to('library');if(b.matches(':focus-visible'))$('#pages [aria-current]')?.focus({preventScroll:true})};
  pages.append(b)
 }
 const showOn=!!(topic.value||source.value||order.value!=='new');$('.filterOpen').classList.toggle('active',showOn);
 if(saveState){
   const q=new URLSearchParams();
   for(const [k,v] of Object.entries({lane:shelf,source:source.value,topic:topic.value,q:search.value.trim(),order:order.value==='new'?'':order.value,p:pageNumber>1?pageNumber:''}))if(v)q.set(k,String(v));
   history.replaceState(history.state,'','#library'+(q.size?'?'+q:''))
 }
}
function restoreBooks(queryString){
 const q=new URLSearchParams(queryString);
 shelf=all('[data-shelf]').some(x=>x.dataset.shelf===q.get('lane'))?q.get('lane'):'';
 search.value=q.get('q')||'';pageNumber=parseInt(q.get('p'),10)||1;
 for(const [key,select] of [['source',source],['order',order],['topic',topic]])select.value=Array.from(select.options).some(o=>o.value===q.get(key))?q.get(key):select.options[0].value;
 expandFilter(!!(source.value||topic.value||order.value!=='new'));refreshBooks()
}
const update=()=>{pageNumber=1;refreshBooks(true)};
for(const b of all('[data-shelf]'))b.onclick=()=>{shelf=b.dataset.shelf;update()};
for(const b of all('.resetAll'))b.onclick=()=>{restoreBooks('');refreshBooks(true);search.focus({preventScroll:true})};
for(const field of [source,order,topic])field.onchange=update;
search.oninput=()=>{if(search.value.trim()&&indexState==='failed')loadFullText();update()};
restoreBooks(location.hash.startsWith('#library?')?location.hash.slice(9):'');
const paths={work:'work',read:'library',about:'about',contact:'contact'};
const shortcuts={writing:'library',read:'library',tools:'work',cv:'about',homepage:'home',random:'library',cinema:'work',desk:'library',archive:'library'};
function goToHash(hash,instant=false){
 let [key,q]=hash.replace(/^#/,'').split('?');if(!key)key='home';
 if(key.startsWith('work/')){
  const category=key.slice(5);
  if(['industry','maker','learn','people','github','all'].includes(category)){location.replace('work/index.html#'+category);return}
  key='work'
 }
 if(key==='content')key='home';
 if(key.startsWith('post/')){
  const article=key.slice(5);if(rows.has(article)){location.replace(rows.get(article).href);return}key='library'
 }
 if(['go-office','sweep','factory','parts','storyboard','go-factory'].includes(key)){
  selectScene(key==='go-office'?1:(key==='sweep'||key==='storyboard')?2:0);
  if(!selected)setMedia(key==='parts'?'parts':'tour');
  key='work';
 }else if(key==='work'&&instant&&history.state?.scene){return goToHash('#'+history.state.scene,true)}
 if(shortcuts[key])key=shortcuts[key];
 if(key==='library'&&q!==undefined)restoreBooks(q);
 if(key==='usc'){for(const d of all('.milestones details'))d.open=d.id==='usc-story';key='about'}
 to(key,instant);
}
function navigate(hash,kbd=false,fromPet=false){
 if(fromPet){history.replaceState({...history.state,fromFin:true},'','#home');returnToPet=true}
 if(location.hash!==hash)history.pushState(null,'',hash);
 goToHash(hash);
 if(kbd){const target=$('#'+(hash==='#usc'?'about':hash.slice(1))+' h2');if(target){target.tabIndex=-1;target.focus({preventScroll:true})}}
}
function openRoot(port,launcher,kbd){navigate('#'+paths[port],kbd,true)}
$('.usc').onclick=e=>navigate('#usc',e.detail===0);
document.addEventListener('click',e=>{
 if(poster){if(!e.target.closest('#print'))posterMode(false);return}
 if(!e.target.closest('#lagoon,#pearls'))pilotFish?.hide(false);
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
 const href=a.getAttribute('href');
 if(href==='#main')return;
 e.preventDefault();if(href==='#work'&&scrollY<innerHeight*.58&&!manualScene)selectScene(aim>=.5?1:0,false);
 navigate(href,e.detail===0)
});
window.addEventListener('popstate',()=>{
 goToHash(location.hash,true);
 if(history.state?.fromFin&&(location.hash==='#home'||!location.hash)){
    requestAnimationFrame(()=>{view='home';pilotFish?.section();pilotFish?.show(false);returnToPet=false})
 }
});
let lastView=view;
function trackHero(){
 view=scrollY<page.offsetHeight*.79?'home':'chapters';
 if(lastView!==view){lastView=view;pilotFish?.section();page.classList.toggle('away',view!=='home')}
}
window.addEventListener('scroll',trackHero,{passive:true});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey||e.repeat||root.classList.contains('sharing'))return;
 if(e.key==='Escape'){
  if(pilotFish?.cancel())return;if(poster){posterMode(false);return}
  if(e.target.matches('input,select,textarea,video'))return;
  if(returnToPet&&scrollY>100)history.back();
  else if(scrollY>100)navigate('#home');
  return
 }
 if(e.target.closest('input,select,video,textarea')||view!=='home')return;
 const k=e.key.toLowerCase();
 if(/^[1-3]$/.test(k)){setType(+k);return}
 if(k==='p'){posterMode(!poster);return}if(k==='t'){flip();return}
 if(['arrowright','arrowleft'].includes(k)){
  if(pilot.getAttribute('aria-expanded')==='true'){
   e.preventDefault();const bs=all('.pearl'),i=bs.indexOf(document.activeElement);
   bs[i<0?(k==='arrowright'?0:bs.length-1):(i+(k==='arrowright'?1:bs.length-1))%bs.length].focus()
  }else if(!poster){e.preventDefault();flip()}
 }
});
function installFish(){
 const stageEl=$('#lagoon'),reef=$('#reef'),plate=$('.plate'),fan=$('#pearls'),choices=all('.pearl',fan);
 const swim=$('.swimmer'),live=$('#liveFish'),lite=$('#liteFish'),atlas=$('#poses'),wake=$('#wake'),water=wake.getContext('2d');
 const PI=Math.PI,cos=Math.cos,sin=Math.sin,abs=Math.abs,min=Math.min,max=Math.max;
 const clamp=(n,lo,hi)=>min(hi,max(lo,n)),sat=n=>clamp(n,0,1),lerp=(a,b,t)=>a+(b-a)*t,ease=n=>sat(n)**2*(3-2*sat(n));
 const mobile=matchMedia('(max-aspect-ratio:9/10)'),sizeReduced=matchMedia('(pointer:coarse), (max-width:740px)');
 let model=null,sprites=null,lastPose=-1,lastMirror=0,frame=0,prev=0,elapsed=0,phase=.74;
 let unit=55,d=65,stageW=0,stageH=0,line=0,lo=0,hi=0,anchor=0,x=NaN,startX=0,prevX=0,direction=1,homeDirection=1,approach=1;
 let open=false,hot=false,press=null,still=0,progress=0,drift=0,submerge=0,turn=-1,waterW=0,waterH=0,ratio=1;
 let ignoreUntil=0,animations=[],look=0,watch=0,lookDelay=0,hoverOrigin=0,mode='gl',dirty=true;
 let lastLight=-1;
 let randomState=135791;
 function random(){randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState/4294967296}
 const air=[],spray=[];
 function useFrames(){
   mode='frames';live.hidden=true;lite.hidden=false;lastPose=-1;
   sprites=lite.getContext('2d');lite.width=256;lite.height=192;
   stageEl.dataset.render=mode;
 }
 if(!sizeReduced.matches&&query.get('fish')!=='lite'){
   try{model=createShark(live,624);stageEl.dataset.render='gl'}catch{useFrames()}
 }else useFrames();
 live.addEventListener('webglcontextlost',e=>{e.preventDefault();useFrames();draw(0)});
 function picture(yaw,pitch,phaseNow,energy,roll,rise){
   if(mode==='gl'){
    model.pose({t:elapsed,yaw,pitch,phase:phaseNow,speed:energy,light:mix,roll,rise});return;
   }
   const isLeft=yaw>PI*.5;
   const at=Math.round(phaseNow*12/PI)%24;
   const i=rise<.032?at:rise<.94?24+Math.round(15*rise):40+at;
   const light=Math.round(mix*26)/26;
   if(i!==lastPose||lastMirror!==isLeft||light!==lastLight){
    sprites.setTransform(isLeft?-1:1,0,0,1,isLeft?256:0,0);sprites.clearRect(0,0,256,192);
    const paintFrame=j=>sprites.drawImage(atlas,(j%16)*256,Math.floor(j/16)*192,256,192,0,0,256,192);
    paintFrame(i);
    if(light>0){
     sprites.save();sprites.globalCompositeOperation='source-atop';sprites.globalAlpha=light;paintFrame(i+64);sprites.restore()
    }
    lastPose=i;lastMirror=isLeft;lastLight=light;
   }
 }
 function resize(){
   const r=plate.getBoundingClientRect(),width=page.clientWidth,height=page.clientHeight,vertical=mobile.matches;
   const oldW=stageW;
   stageW=r.width;stageH=r.height;line=vertical?.7364:.7062;
   unit=vertical?clamp(min(width*.103,height*.058),28,83):clamp(min(width*.0454,height*.0734),22,118);
   d=vertical?clamp(min(width*.17,height*.089),53,94):clamp(min(width*.055,height*.094),46,108);
   lo=vertical?width*.161-r.left:max(width*.126,unit*2.07)-r.left;
   hi=vertical?width*.369-r.left:width*.494-r.left;
   if(!Number.isFinite(x)){x=(vertical?.244:.392)*width-r.left;direction=1}
   else x=clamp(x*stageW/max(1,oldW),lo,hi);
   if(!open)homeDirection=direction;
   startX=x;prevX=x;
   anchor=vertical?width*.246-r.left:clamp(x+direction*.974*unit,width*.212-r.left,width*.538-r.left-2.13*unit);
   const controls=$('.settings').getBoundingClientRect(),top=controls.top||height*.91;
   const canFit=controls.left>5.39*d+12;
   const dockX=vertical?width*.512:clamp(anchor+r.left,2.87*d,min(width*.546-2.28*d,canFit?controls.left-2.464*d-8:width*.49));
   const dockY=vertical?min(height*.864,top-32):min(height*.897,height-31,canFit?height:top-32);
   stageEl.style.setProperty('--unit',unit+'px');
   fan.style.setProperty('--slot',d+'px');
   fan.style.setProperty('--dock-x',dockX+'px');fan.style.setProperty('--dock-y',dockY+'px');
   if(choices[0].style.getPropertyValue('--i')==='')choices.forEach((b,i)=>b.style.setProperty('--i',i));
   waterW=unit*8.02;waterH=unit*3.71;
   ratio=clamp(devicePixelRatio,1.6,2.5);
   wake.width=Math.ceil(waterW*ratio);wake.height=Math.ceil(waterH*ratio);
   wake.style.width=waterW+'px';wake.style.height=waterH+'px';
   if(open)x=anchor;
   dirty=true;draw(0);
 }
 function addAir(count,atMouth=false){
   if(!allowed())return;
   for(let i=0;i<count;i++){
    const origin=atMouth?(random()>.44?-1:1)*(1.06+random()*.31)*homeDirection:-direction*(.60+random()*.59);
    air.push({x:x+(origin+(random()-.5)*.46)*unit,y:atMouth?-.075:-.024,life:0,limit:.91+random()*.91,r:.024+random()**1.72*.048,
      vy:.441+random()*.33,vx:(random()-.52)*.33,delay:i*.119,seed:random()*PI*2});
   }
   if(air.length>22)air.splice(0,air.length-22);
 }
 function splash(n=19){
   if(!allowed())return;
   for(let i=0;i<n;i++){
     const sign=i%2===0?1:-1;
     spray.push({x:sign*(.73+random()*.86),y:-.025,vy:-.42-random()*1.59,vx:sign*(.52+random()*1.79),r:.006+random()*.017,life:0});
   }
   if(spray.length>62)spray.splice(0,spray.length-62);
 }
 const allowed=()=>allowsMotion()&&!poster&&view==='home';
 function bubble(g,x,y,r,opacity){
   if(r<.3)return;g.save();g.translate(x,y);g.globalAlpha=opacity;
   const glass=g.createLinearGradient(-r*.5,-r,r*.55,r);
   glass.addColorStop(0,'#d6fcffb9');glass.addColorStop(.26,'#bdeaff35');
   glass.addColorStop(.65,'#00396942');glass.addColorStop(1,mix<.5?'#6de2ffbf':'#ffa7d9cb');
   g.fillStyle=glass;g.lineWidth=max(.5,r*.11);g.strokeStyle='#c5f3ffbe';
   g.beginPath();g.arc(0,0,r,0,2*PI);g.fill();g.stroke();
   g.strokeStyle='#fffce6';g.lineWidth=max(.69,.18*r);g.beginPath();g.arc(0,0,r*.73,-2.58,-1.52);g.stroke();g.restore();
 }
 function waterFX(dt,rise,swift,depth,bend){
   const g=water,U=unit,t=elapsed,q=direction;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,wake.width,wake.height);
   g.setTransform(ratio,0,0,ratio,ratio*waterW*.5,ratio*waterH*.86);
   const foam=mix<.5?'#e6feff':'#fff3e8',azure=mix<.5?'#77e4ff':'#edb8ff';
   const faded=1.-submerge*.76;
   g.lineCap='round';g.lineJoin='round';
   // The lower crop follows the top of the parked car. The visible wake never crosses the foreground railing.
   g.save();g.beginPath();
   const roof=(mobile.matches?.772:.722)*stageH-line*stageH,rail=(mobile.matches?.779:.743)*stageH-line*stageH;
   const carLeft=stageW*(mobile.matches?.065:.168)-x,carRight=stageW*(mobile.matches?.328:.348)-x;
   g.moveTo(-stageW,-waterH);g.lineTo(-stageW,rail);g.lineTo(carLeft,rail);
   g.lineTo(carLeft+stageW*.054,roof);g.lineTo(carRight-stageW*.04,roof);g.lineTo(carRight,rail);
   g.lineTo(stageW,rail);g.lineTo(stageW,-waterH);g.closePath();g.clip();
   const streak=(a,b,c,curve,depth,wide,alpha,color)=>{
     g.globalAlpha=sat(alpha);g.lineWidth=wide;g.strokeStyle=color;
     g.beginPath();g.moveTo(a*U,b*U);g.quadraticCurveTo((a+c)*U/2,curve*U,c*U,depth*U);g.stroke();
   };
   const shadowWidth=2.13+rise*.22;
   g.save();g.scale(shadowWidth*U,.216*U);g.translate(-q*.063,.33);
   const shadow=g.createRadialGradient(0,0,0,0,0,1);
   shadow.addColorStop(0,'#031127ad');shadow.addColorStop(.6,'#05244859');shadow.addColorStop(1,'#06254a00');
   g.fillStyle=shadow;g.globalAlpha=.77*faded;g.fillRect(-1,-1,2,2);g.restore();
   // Refract the submerged hull in narrow slices along the water plane.
   const source=mode==='gl'?live:lite;
   const cut=(1.65-depth)/3.3*source.height;
   const portion=min(.645,(source.height-cut)/source.height*1.16);
   if(cut>=0 && cut<source.height && portion>.015){
     g.save();
     const step=portion/8;
     for(let j=0;j<8;j++){
       const h=step*U,p0=cut+j*step/1.16*source.height;
       const offset=sin(.28*t+j*7.3)*(.008+.021*j);
       g.globalAlpha=(.54-.058*j)*faded;
       g.drawImage(source,0,p0,source.width,step/1.16*source.height,(-2.2+offset)*U,-.3+j*h,4.4*U,h+.65);
     }
     g.restore();
   }
   // A broken reflection under the fin, plus two receding diverging bow waves.
   for(let i=0;i<8;i++){
    const y=.048+i*.027,offset=.038*sin(i*11+t*5.2)-q*i*.018;
    const band=(.39+rise*1.09)*(1-i/10);
    streak(offset-band,y,offset+band,y+sin(t*3+i*8)*.03,y-.012,1.6+.32*cos(i+t),(.39-.033*i)*faded,'#082144');
   }
   for(let i=0;i<10;i++){
    const m=(t*(.5+.16*swift)+i*.379)%1,h=i%2===0?-1:1;
    const origin=q*(.378+1.35*rise-2.45*m)-.1*q,end=origin-q*(.11+.48*m);
    const lineY=(.018+h*(.118*m+.020*sin(m*5.4+t+i)));
    streak(origin,lineY,end,lineY+.028*h+.011*cos(i*4+t),lineY+h*.017,.57+.51*(1-m),sin(m*PI)*swift*.69,foam);
   }
   if(swift>.04){
    for(let j=0;j<6;j++){
     const a=((t*(.68+j*.025)+j*.341)%1),px=-q*(1.34+.93*a),y=.045*sin(j*4.66+t);
     streak(px,y-.008,px-q*(.112+.38*a),y-.04*sin(a*PI),y+.014,.72,sin(PI*a)*.80*swift,foam);
    }
   }
   const span=.47+rise*1.415;
   for(let j=0;j<28;j++){
     const s=(j*1.718+t*(.55+.021*j))%1,y=sin(j*31.1+t*2)*.027;
     const a=q*(span*(1-2*s)),len=.039+(.54+.47*sin(j+2*t))*.13;
     streak(a,y,a-len*q,y-.031,y+.013*sin(t+j),.61+.67*sin(s*PI),(.18+.61*sin(s*PI))*faded,j%4?foam:azure);
   }
   // Irregular bow wash catches the same edge light as the spine.
   for(let j=0;j<22;j++){
     const u=(t*(.97+j*.011)+j*.443)%1,side=j%3===0?-q:q;
     const head=side*(.274+1.313*rise+.353*u+.075*sin(j*52.42)),power=sin(PI*u);
     const trail=.065+.139*u+.161*power*(.5+.5*cos(j*35.437));
     const y=.024*sin(71*j+t*2.8)+.021+u*.025,k=(.071+.114*bend)*power;
     const spark=.5+.5*sin(6.28*u+2.41*j);
     const strength=sat(.84*rise+.38*swift+1.26*bend)*faded;
     g.globalAlpha=strength*power*(j%2?.61:.34);
     g.fillStyle=j%3===2?azure:foam;
     g.beginPath();g.moveTo(head*U,y*U);
     g.quadraticCurveTo((head-side*.082)*U,(y-k)*U,(head-side*trail)*U,(y-.04*power)*U);
     g.quadraticCurveTo((head-side*trail*.51)*U,(y-k*.12)*U,head*U,(y+.018*power)*U);
     g.fill();
     g.globalAlpha=strength*power*(.33+.59*spark);
     g.fillStyle=foam;
     g.beginPath();g.ellipse((head-side*.097)*U,(y-.059*spark-.028)*U,(.005+.025*spark)*U,(.005+.004*spark)*U,side*(.08-.48*spark),0,2*PI);g.fill();
   }
   for(let i=0;i<3;i++){
    const p=(t*.64+i/3)%1;
    for(const side of [-1,1]){
      const a=side*(.79+.944*p);
      streak(a,.094+p*.087,a+side*.446,.073+p*.087,.077+p*.06,.62+(1-p)*.65,.66*(1-p)*rise,i%2?foam:azure)
    }
   }
   for(let j=spray.length-1;j>=0;j--){
     const a=spray[j];a.life+=dt;a.vy+=dt*5.71;a.x+=dt*a.vx;a.y+=dt*a.vy;
     if(a.y>.03){spray.splice(j,1);continue}
     g.globalAlpha=.88;g.fillStyle=foam;
     g.beginPath();g.ellipse(a.x*U,a.y*U,a.r*U,a.r*1.78*U,a.vx*.48,0,PI*2);g.fill();
   }
   g.restore();
   for(let j=air.length-1;j>=0;j--){
    const b=air[j];b.life+=dt;if(b.life<b.delay)continue;
    if(b.life-b.delay>b.limit){air.splice(j,1);continue}
    b.y-=b.vy*dt;b.x+=dt*b.vx*U;
    const k=(b.life-b.delay)/b.limit;
    bubble(g,b.x-x+.062*U*sin(b.seed+k*7.4),b.y*U,b.r*U*(.73+.45*k),.976*ease(k*9)*(1-ease((k-.63)/.37)));
   }
   if(hot&&!open&&allowed()){
    const k=(elapsed-hoverOrigin)%1.43;
    g.save();g.globalAlpha=.69*(1.-k/1.43);g.strokeStyle='#ffecc4';g.lineWidth=1.3;
    g.beginPath();g.ellipse(0,0,U*(.58+.57*k),U*(.092+.088*k),0,0,PI*2);g.stroke();g.restore()
   }
 }
 let bubbleClock=.11,previousRise=0;
 function draw(dt){
   const play=allowed();
   if(play){
     elapsed+=dt;phase+=dt*(3.29+cos(elapsed*.93)*.34+1.41*(1-progress));
     still=max(0,still-dt);lookDelay=max(0,lookDelay-dt);
     if(lookDelay<=0)watch*=Math.exp(-dt*3);
     look+=(watch-look)*(1.-Math.exp(-dt*7));
     if(open)progress=sat(progress+dt/.845);
     else progress=sat(progress-dt/.641);
     if(open){
       x=lerp(startX,anchor,ease((progress-.064)*1.071));
       if(progress>.23&&direction!==approach)direction=approach;
       homeDirection=direction;
     }
     if(!open&&progress===0&&!hot&&!press&&still<=0){
       const v=(mobile.matches?.452:.719)*unit*(1.+.122*cos(elapsed*.86));
       if(turn>=0){
        turn+=dt/.97;submerge=sin(PI*sat(turn));
        if(turn>=.5)direction=x>(lo+hi)/2?-1:1;
        if(turn>=1){turn=-1;submerge=0}
       }else{
        x+=v*dt*direction;
        if(x<lo||x>hi){x=clamp(x,lo,hi);turn=0}
       }
       homeDirection=direction;
     }
     bubbleClock-=dt;
     if(bubbleClock<=0){addAir(open?2:3,open);bubbleClock=(open?2.36:1.68)+random()*.89}
   }else if(view==='home'&&!poster){
     progress=open?1:0;submerge=0;turn=-1;if(open){x=anchor;homeDirection=direction=approach;}
   }
   if(open&&progress>.59&&previousRise<=.59)splash(34);
   if(!open&&progress<.56&&previousRise>=.56)splash(23);
   previousRise=progress;
   const lift=ease((progress-.176)/.824),bend=sin(PI*lift);
   const swirl=sin(PI*sat(progress/.527));
   const breath=sin(elapsed*2.17)*.024;
   const dip=.79*submerge*(1-lift)+.724*swirl;
   const depth=lerp(.512+.014*sin(elapsed*3.31),-.129+breath,lift)+dip-.13*bend;
   const level=(.2+depth)*unit;
   const velocity=dt>0?abs(x-prevX)/dt/unit:0;
   drift+=((play?sat(velocity*1.84):.45)-drift)*(dt>0?1-Math.exp(-dt*6):1);
   const energy=(.59+.28*drift)*(1.-lift)+.556*lift+.245*bend;
   const orient=homeDirection===1?1:-1;
   const side=.128+.022*cos(phase),bank=.367+.053*sin(phase)-orient*look*.19;
   const angle=lerp(side,bank,lift)+.442*bend;
   const yaw=orient>0?angle:PI-angle;
   const pitch=lerp(.092,.052+.013*cos(phase),lift)+.041*bend;
   const roll=orient*(lerp(.021*sin(phase),.181+.054*sin(phase),lift)+.29*bend+look*.057*lift);
   picture(yaw,pitch,phase,energy,roll,lift);
   swim.style.transform='translate3d(0,'+level.toFixed(2)+'px,0)';
   reef.style.transform='translate3d('+x.toFixed(2)+'px,0,0)';
   waterFX(dt,lift,((1-lift)*(.36+.64*drift)+.32*lift)*(1-submerge),depth,bend);prevX=x;dirty=false;
 }
 function loop(now){
  frame=0;if(!allowed())return;
  const step=(progress>0&&progress<1||open&&progress!==1||press||hot)?16:1000/30;
  if(!prev||now-prev>=step-.65||dirty){const dt=prev?min(.052,(now-prev)/1000):0;prev=now;draw(dt)}
  frame=requestAnimationFrame(loop)
 }
 function sync(){
   cancelAnimationFrame(frame);frame=0;prev=0;
   if(poster||view!=='home'||document.hidden){
     if(open)hide(false);
     if(press)clearPress();
     if(!document.hidden){air.length=0;spray.length=0;progress=0}
     return;
   }
   if(!allowed()){air.length=0;spray.length=0;draw(0)}
   else {draw(0);frame=requestAnimationFrame(loop)}
 }
 function gaze(i){
   watch=clamp((i-1.5)*.66,-1,1);lookDelay=1.44;
   if(!allowed())draw(0);
 }
 function show(kbd=false){
   if(poster||view!=='home'||open)return;
   const saved=x;
   turn=-1;submerge=0;homeDirection=direction;resize();startX=saved;
   approach=abs(anchor-saved)<unit*.14?direction:Math.sign(anchor-saved);
   open=true;hot=false;still=.56;pilot.setAttribute('aria-expanded','true');
   pilot.setAttribute('aria-label','收起黑鳍鲨导航');
   for(const a of animations)a.cancel();animations=[];
   fan.hidden=false;stageEl.classList.add('showing');bubbleClock=.79;
   if(allowed()){
     splash(9);addAir(3,false);
     animations.push(fan.querySelector('.ink-trail').animate([
      {clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}
     ],{duration:331,delay:press?.moved?0:194,easing:'cubic-bezier(.21,.73,.22,1)',fill:'backwards'}));
     for(const [i,c] of choices.entries())animations.push(c.animate([
       {opacity:0,transform:'translate3d(-8px,2px,0)'},
       {opacity:1,transform:'translate3d(0,0,0)'}
     ],{duration:212,delay:(press?.moved?39:242)+i*42,easing:'cubic-bezier(.22,.76,.30,1)',fill:'backwards'}));
   }else draw(0);
   if(kbd)choices[0].focus({preventScroll:true});
 }
 function hide(focus=false){
   if(!open)return;
   open=false;still=.75;watch=0;fan.hidden=true;stageEl.classList.remove('showing');
   for(const anim of animations)anim.cancel();animations=[];
   for(const b of choices)b.classList.remove('aim');
   pilot.setAttribute('aria-expanded','false');pilot.setAttribute('aria-label','点鲨鱼背鳍，打开导航');
   if(!allowed()&&view==='home')draw(0);
   if(focus)pilot.focus({preventScroll:true})
 }
 function navigate(b,kbd=false){
  if(!open||!b)return;
  hide(false);openRoot(b.dataset.port,pilot,kbd)
 }
 function aimAt(px,py){
   let best=null,r=Infinity;
   for(const b of choices){
     const t=b.getBoundingClientRect(),dst=Math.hypot(px-(t.left+t.width/2),py-(t.top+t.height/2));
     if(px>=t.left-6&&px<=t.right+6&&py>=t.top-9&&py<=t.bottom+9&&dst<r){r=dst;best=b}
   }
   for(const b of choices)b.classList.toggle('aim',b===best);
   if(best)gaze(choices.indexOf(best));return best
 }
 function clearPress(){
   const data=press;press=null;
   if(data&&pilot.hasPointerCapture?.(data.id))pilot.releasePointerCapture(data.id);
   for(const b of choices)b.classList.remove('aim');
   return data
 }
 pilot.addEventListener('pointerenter',e=>{
   if(e.pointerType!=='mouse'||open)return;
   hot=true;still=.24;hoverOrigin=elapsed;
   if(turn>=0){turn=-1;submerge=0}
   addAir(2);
 });
 pilot.addEventListener('pointerleave',()=>{hot=false;still=.29});
 pilot.addEventListener('focus',()=>{if(pilot.matches(':focus-visible'))hot=true});
 pilot.addEventListener('blur',()=>hot=false);
 pilot.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary||press)return;
   press={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
   pilot.setPointerCapture?.(e.pointerId);
 });
 pilot.addEventListener('pointermove',e=>{
   if(!press||press.id!==e.pointerId)return;
   if(!press.moved&&Math.hypot(press.x-e.clientX,press.y-e.clientY)>7){
     press.moved=true;show(false)
   }
   if(press.moved)aimAt(e.clientX,e.clientY);
 });
 pilot.addEventListener('pointerup',e=>{
   if(!press||press.id!==e.pointerId)return;
   const data=clearPress();if(data.moved){
     ignoreUntil=performance.now()+512;
     const b=aimAt(e.clientX,e.clientY);
     if(b)navigate(b);else hot=false;
   }
 });
 pilot.addEventListener('pointercancel',clearPress);
 pilot.addEventListener('lostpointercapture',e=>{if(press?.id===e.pointerId)clearPress()});
 pilot.onclick=e=>{if(e.detail&&performance.now()<ignoreUntil)return;open?hide(e.detail===0):show(e.detail===0)};
 for(const [i,b] of choices.entries()){
   b.addEventListener('pointerenter',()=>gaze(i));b.addEventListener('focus',()=>gaze(i));
   b.addEventListener('click',e=>navigate(b,e.detail===0))
 }
 window.addEventListener('resize',resize,{passive:true});
 window.addEventListener('blur',()=>{hot=false;clearPress()});
 const observer=new ResizeObserver(resize);observer.observe(plate);
 resize();stageEl.classList.add('ready');sync();
 return {show,hide,cancel(){if(press){clearPress();ignoreUntil=performance.now()+410}if(open){hide(true);return true}return false},
   section(){stageEl.inert=fan.inert=view!=='home';hot=false;sync()},
   sync,repaint(){dirty=true;if(!allowed()&&!poster&&view==='home')draw(0)}};
}

const launch=async()=>{
 const want3d=!matchMedia('(pointer:coarse), (max-width:740px)').matches&&query.get('fish')!=='lite';
 const shaders=want3d?new Promise(resolve=>{const script=document.createElement('script');script.src='assets/three.min.js';script.onload=resolve;script.onerror=resolve;document.head.append(script)}):null;
 await Promise.all([shaders,$('#poses').decode(),document.fonts.ready]);
 trackHero();pilotFish=installFish();pilotFish.section();page.dataset.ready='true';
};
syncMotion();if(query.get('poster')==='1')posterMode(true,false);
if(location.hash)goToHash(location.hash,true);
launch().catch(e=>{page.dataset.ready='error';console.error(e);say('海湾动效载入失败，仍可使用顶部导航。')});
})();
