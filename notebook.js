// Use the alternative alignments before the shared KaTeX pass, then reflow on rotation.
(()=>{
 if(!window.katex)return;
 for(const [attribute,width] of [['narrow',680],['small',384]]){
  const query=matchMedia('(max-width: '+width+'px)');
  const blocks=all('.equation[data-'+attribute+']').map(node=>[node,node.textContent,node.dataset[attribute]]);
  if(!blocks.length)continue;
  if(query.matches)for(const [node,,compact] of blocks)node.textContent=compact;
  query.addEventListener('change',evt=>{
   for(const [node,full,compact] of blocks){
    const tex=evt.matches?compact:full;
    katex.render(tex,node,{displayMode:true,strict:'ignore',trust:false,throwOnError:true,macros:{'\\E':'\\mathbb{E}','\\R':'\\mathbb{R}','\\Var':'\\operatorname{Var}','\\Cov':'\\operatorname{Cov}','\\KL':'\\operatorname{KL}','\\sg':'\\operatorname{sg}','\\argmax':'\\operatorname*{arg\\,max}','\\argmin':'\\operatorname*{arg\\,min}','\\softmax':'\\operatorname{softmax}'}});
    node.dataset.tex=tex;
   }
  });
 }
})();

// Add subsection navigation after the shared reader has initialised.
document.addEventListener('DOMContentLoaded',()=>{
 const book=document.querySelector('article[data-course]');
 if(!book)return;
 const tabs=book.querySelector('.tabs'),menu=tabs.querySelector('.directory');
 const allIn=(p,s)=>Array.from(p.querySelectorAll(s));
 const chapters=allIn(book,'.chapter');
 const nameOf=h=>{
  const copy=h.cloneNode(true);
  allIn(copy,'.katex-mathml,[aria-label="原图"]').forEach(e=>e.remove());
  return copy.textContent.trim().replace(/\s+/g,' ');
 };
 if(menu){
  const rows=allIn(menu,'a:not(.minor)');
  chapters.forEach((p,i)=>{
   const links=document.createDocumentFragment();
   if(p.querySelector('.topic')){
    for(const topic of allIn(p,'.topic')){
     const a=allIn(menu,'a.minor').find(a=>a.hash==='#'+topic.id);
     if(a){const num=document.createElement('i');num.textContent=topic.dataset.num;a.prepend(num)}
    }
    return;
   }
   for(const h of allIn(p,'[data-outline]')){
    const a=document.createElement('a');a.href='#'+encodeURIComponent(h.id);
    a.textContent=h.dataset.outline||nameOf(h);
    a.className='minor';links.append(a)
   }
   rows[i].after(links);
  })
 }
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3.5 17 4.2-4 3.4 2.4 4-5 5.4 6"/></svg>';
 for(const fig of allIn(book,'.source-eq')){
  const img=fig.querySelector('img'),caption=fig.querySelector('figcaption');
  if(!img.onclick||!window.katex)continue;
  const source=document.createElement('button'),desc=document.createElement('span'),label=document.createElement('span');
  source.type='button';source.setAttribute('aria-haspopup','dialog');source.title='查看原图';
  desc.append(...caption.childNodes);label.innerHTML=icon+'原图';source.append(desc,label);
  source.onclick=()=>img.click();caption.append(source);
  img.hidden=true;img.tabIndex=-1;fig.classList.add('inline-source');
 }
 // Locate the closest visible heading when reopening the chapter menu.
 const open=tabs.querySelector('.sections');
 open?.addEventListener('click',()=>{
  if(!menu||menu.hidden)return;
  let nearest;
  for(const a of allIn(menu,'a.minor')){
   a.removeAttribute('aria-current');
   const h=document.getElementById(decodeURIComponent(a.hash.slice(1)));
   if(!h?.getClientRects().length)continue;
   if(h.getBoundingClientRect().top<=tabs.offsetHeight+100)nearest=a;
  }
  if(nearest){
   nearest.setAttribute('aria-current','location');
   if(nearest.offsetTop+nearest.offsetHeight>menu.scrollTop+menu.clientHeight-8||nearest.offsetTop<menu.scrollTop){
    menu.scrollTop=Math.max(0,nearest.offsetTop-menu.clientHeight*.32)
   }
  }
 });
 // Provide a soft wrap option without altering indentation or copied code.
 const phone=matchMedia('(max-width: 700px)');
 for(const pre of allIn(book,'.code pre')){
  const control=document.createElement('button');
  control.className='wrap-code';control.type='button';control.textContent='折行';
  control.setAttribute('aria-label','代码自动折行');
  function wrap(on){
   pre.classList.toggle('soft-wrap',on);
   control.setAttribute('aria-pressed',String(on));
  }
  wrap(phone.matches);phone.addEventListener('change',ev=>wrap(ev.matches));
  control.onclick=()=>wrap(!pre.classList.contains('soft-wrap'));
  pre.parentNode.append(control)
 }
 const display=tabs.querySelector('.spread');
 let toClose=[];
 document.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='f'||document.querySelector('#zoom[open]'))return;
  if(!book.classList.contains('continuous'))display.click();
  for(const el of allIn(book,'details:not([open])')){toClose.push(el);el.open=true}
 });
 display.addEventListener('click',()=>{
  if(!book.classList.contains('continuous')){
   for(const el of toClose)el.open=false;
   toClose=[];
  }
 });
 // The floating return link stays outside the reading column on a large screen.
 const up=document.querySelector('a.up');
 let prev=window.scrollY,timeout,userScroll=false;
 for(const evt of ['wheel','touchmove','keydown']){
  addEventListener(evt,()=>userScroll=true,{passive:true,once:true})
 }
 addEventListener('scroll',()=>{
  const dy=window.scrollY-prev;
  if(userScroll&&dy < -4&&up&&!up.hidden){
   up.classList.add('rising');
   clearTimeout(timeout);timeout=setTimeout(()=>up.classList.remove('rising'),1300)
  }else if(dy>0)up?.classList.remove('rising');
  prev=window.scrollY;
 },{passive:true});


 function progress(){
  const active=book.classList.contains('continuous')?book.querySelector('.folio'):chapters.find(ch=>!ch.hidden);
  if(!active)return;
  const r=active.getBoundingClientRect(),height=tabs.offsetHeight;
  const span=Math.max(r.height-innerHeight+height+24,1);
  const amount=tabs.getBoundingClientRect().top>0?0:Math.min(1,Math.max(0,(height-r.top+14)/span));
  tabs.style.setProperty('--progress',String(amount));
 }
 let tick=false;
 const schedule=()=>{
  if(tick)return;
  tick=true;requestAnimationFrame(()=>{tick=false;progress()})
 };
 const equations=allIn(book,'.equation');
 const widths=new Map();
 let frame=0;
 function measure(){
  frame=0;
  const changes=[];
  for(const [e,width] of widths){
   if(!width)continue;
   const formula=e.querySelector('.katex-display>.katex');
   if(!formula)continue;
   const scale=parseFloat(formula.dataset.scale)||1;
   const intrinsic=formula.getBoundingClientRect().width/scale;
   if(!intrinsic)continue;
   const fit=Math.max(width<300 ? .82 : .87,Math.min(1,(width-8)/intrinsic));
   changes.push([e,formula,scale,fit,intrinsic*fit>width-4]);
  }
  widths.clear();
  for(const [e,formula,scale,fit,long] of changes){
   if(Math.abs(fit-scale)>.002){
    formula.dataset.scale=fit;
    formula.style.fontSize=(fit*1.21)+'em';
   }
   e.classList.toggle('scrollable',long);
   if(long){
    e.tabIndex=0;e.setAttribute('role','region');e.setAttribute('aria-label','公式，可横向滚动')
   }else{
    e.removeAttribute('tabindex');e.removeAttribute('role');e.removeAttribute('aria-label')
   }
  }
  schedule()
 }
 const resize=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries)widths.set(target,contentRect.width);
  if(!frame)frame=requestAnimationFrame(measure);
 });
 document.fonts.ready.then(()=>{
  for(const e of equations)resize.observe(e);
  progress()
 });
 new ResizeObserver(schedule).observe(book);
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 if(location.hash&&window.katex){
  document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}
   if(!target||!target.closest('.chapter')||target.matches('.chapter')||!target.getClientRects().length)return;
   const y=target.getBoundingClientRect().top+window.scrollY-tabs.offsetHeight-18;
   window.scrollTo({top:y,behavior:'instant'})
  })));
 }
});
