// Chrome treats two local files as different origins and ignores "download".
// Prepare a Blob only on file://, on demand. Web hosts serve the original files.
(()=>{
 if(location.protocol!=='file:')return;
 const here=new URL('.',document.currentScript.src);
 for(const link of document.querySelectorAll('a[download][data-offline]')){
   const key=link.dataset.offline;
   if(!/^[\w-]+$/.test(key))continue;
   let ready=false,loading=null;
   function prepare(){
     if(loading)return loading;
     loading=new Promise(resolve=>{
       const payload=document.createElement('script');
       payload.src=new URL('offline/'+key+'.js',here).href;
       payload.accept=(mime,s)=>{
         const bytes=atob(s),array=new Uint8Array(bytes.length);
         for(let i=0;i<array.length;i++)array[i]=bytes.charCodeAt(i);
         link.href=URL.createObjectURL(new Blob([array],{type:mime}));
         ready=true;
       };
       payload.onload=payload.onerror=()=>{payload.remove();resolve(ready)};
       document.head.append(payload)
     });
     return loading
   }
   link.addEventListener('pointerenter',prepare,{once:true});
   link.addEventListener('focus',prepare,{once:true});
   link.addEventListener('touchstart',prepare,{once:true,passive:true});
   if(link.closest('dialog'))document.querySelector('[data-card]')?.addEventListener('click',prepare,{once:true});
   link.addEventListener('click',async e=>{
     if(ready||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     e.preventDefault();
     if(await prepare())link.click();else location.assign(link.href)
   })
 }
})();
