/* The static reader and the on-page reader share the same link and QR image. */
(() => {
  const dir = new URL('.', document.currentScript.src);
  const url = document.querySelector('link[rel="canonical"]').href;
  const page = document.querySelector('.online-essay');
  const idForPage = page ? new URL(url).pathname.split('/').filter(Boolean).pop() : '';
  let active;
  function mount(){
    const host = document.querySelector('.article-links');
    if (!host || host.querySelector('.open-share')) return;
    const id = idForPage || location.hash.match(/^#post\/([\w-]+)$/)?.[1];
    if (!id || !/^[\w-]+$/.test(id)) return;
    const a = document.createElement('a');
    a.href = new URL('media/cards/' + id + '.png', dir);
    a.className = 'open-share';
    a.dataset.card = id;
    a.textContent = '分享文章 ↗';
    a.setAttribute('aria-haspopup', 'dialog');
    host.append(a)
  }
  mount();
  document.addEventListener('routechange', () => {active?.close();mount()});
  document.addEventListener('click', e => {
    const a = e.target.closest('a.open-share');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || typeof HTMLDialogElement==='undefined') return;
    const id = a.dataset.card;
    if (!id || !/^[\w-]+$/.test(id)) return;
    e.preventDefault();
    const href = page || id==='home' ? url : new URL('read/'+id+'/', url).href;
    const card = document.createElement('dialog');
    const title = id==='home' ? 'David Yu · 个人名片' : '分享文章';
    active=card;
    card.setAttribute('aria-label',title);
    card.className='share-sheet';
    card.innerHTML='<header><strong></strong><button type="button" title="关闭" aria-label="关闭分享" autofocus>×</button></header><img width="1080" height="1440"><div class="share-actions"><a>保存图片 ↓</a><button type="button">复制链接</button></div><output aria-live="polite">微信里可以长按图片保存或识别二维码</output>';
    card.querySelector('strong').textContent=title;
    const img=card.querySelector('img');img.alt=id==='home'?title:'《'+document.querySelector('article.page h1').textContent+'》分享卡';
    img.src=a.href;
    const download=card.querySelector('a');
    download.href=img.src;download.download='David-Yu-'+id+'.png';
    const copy=card.querySelector('.share-actions button'),tip=card.querySelector('output');
    copy.onclick=async()=>{
      try{
        await navigator.clipboard.writeText(href);
        tip.textContent='已复制'+(id==='home'?'个人站':'文章')+'链接'
      }catch{
        const field=document.createElement('input');field.type='url';field.value=href;field.readOnly=true;
        field.setAttribute('aria-label','请手动复制链接');
        tip.replaceChildren(field);field.focus();field.select()
      }
    };
    card.querySelector('header button').onclick=()=>card.close();
    card.addEventListener('click',event=>{
      if (event.target!==card) return;
      const r=card.getBoundingClientRect();
      if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)card.close()
    });
    card.onclose=()=>{if(active===card)active=null;card.remove();if(a.isConnected)a.focus({preventScroll:true})};
    document.body.append(card);card.showModal()
  });
})();
