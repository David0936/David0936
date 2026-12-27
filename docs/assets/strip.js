(()=>{
'use strict';
const $=(s,p=document)=>p.querySelector(s),model=$('.cutaway'),strip=$('.frames',model);
function renderParts(){
 if(!strip.naturalWidth)return;
 const cv=$('canvas',model),index=Number($('input',model).value),w=strip.naturalWidth/5,h=strip.naturalHeight/5;
 if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
 $('input',model).setAttribute('aria-valuetext',index===24?'完全拆开':index===0?'整罐':'拆开 '+Math.round(100*index/24)+'%');
 const ctx=cv.getContext('2d',{alpha:false,willReadFrequently:true});
 ctx.drawImage(strip,(index%5)*w,Math.floor(index/5)*h,w,h,0,0,w,h);
}
const amount=$('input',model);amount.oninput=renderParts;strip.addEventListener('load',renderParts);


renderParts();
})();
