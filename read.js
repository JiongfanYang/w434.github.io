'use strict';
(()=>{
const article=$('article');
if(!article)return;
const pick=$('.tabs'),pages=all('.chapter'),links=all('.tablinks a'),toggle=$('.spread');
let active=0,spread=false,printing=false,restore=[];
const decode=target=>{try{return decodeURIComponent(target)}catch{return target}};
const jumpTo=target=>document.getElementById(decode(target.replace(/^#/,'')));
function renderMath(){
 if(!window.katex)return;
 for(const t of all('.math')){
  const tex=t.textContent;
  t.dataset.tex=tex;
  try{
   katex.render(tex,t,{displayMode:t.classList.contains('equation'),strict:'ignore',trust:false,throwOnError:true,macros:{'\\E':'\\mathbb{E}','\\R':'\\mathbb{R}','\\Var':'\\operatorname{Var}','\\Cov':'\\operatorname{Cov}','\\KL':'\\operatorname{KL}','\\sg':'\\operatorname{sg}','\\argmax':'\\operatorname*{arg\\,max}','\\argmin':'\\operatorname*{arg\\,min}','\\softmax':'\\operatorname{softmax}'}})
  }catch(err){t.classList.add('math-failed');t.textContent=tex;console.error(err.message)}
 }
}
renderMath();
function setupDirectory(){
 const top=$('.tabs>div');
 const icons='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round"><path d="M8 6h13 M8 12h10 M8 18h13 M3 6h.6 M3 12h.6 M3 18h.6"/></svg>';
 const btn=document.createElement('button');
 btn.className='sections';btn.innerHTML=icons+'<span></span>';
 btn.title='本篇目录';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','section-index');
 const quick=document.createElement('div');quick.className='quick';
 quick.innerHTML='<button aria-label="上一节">←</button><button aria-label="下一节">→</button>';
 const [prev,next]=all('button',quick);
 const menu=document.createElement('section');menu.className='directory';menu.id='section-index';menu.setAttribute('aria-label','章节索引');
 const menuLinks=links.map((a,i)=>{
  const name=a.textContent;
  const line=document.createElement('a');
  line.href=a.hash;
  const nr=document.createElement('i');nr.textContent=String(i+1).padStart(2,'0');line.append(nr,document.createTextNode(name));menu.append(line);
  for(const sub of all('.topic',pages[i])){
   const inner=document.createElement('a');inner.className='minor';
   inner.href='#'+sub.id;const title=$('h2',sub).cloneNode(true);
   for(const m of all('.katex-mathml',title))m.remove();
   inner.textContent=title.textContent;menu.append(inner)
  }
  return line
 });
 top.prepend(btn);toggle.before(quick);top.append(menu);menu.hidden=true;
 const hide=()=>{menu.hidden=true;btn.setAttribute('aria-expanded','false')};
 function position(){
  if(!pick.getClientRects().length)return;
  const bar=pick.getBoundingClientRect();
  const below=innerHeight-bar.bottom-18;
  const above=bar.top-18;
  menu.classList.toggle('above',below<248&&above>below);
  menu.style.maxHeight=Math.max(80,Math.min(innerHeight*.72,menu.classList.contains('above')?above:below))+'px'
 }
 btn.onclick=()=>{
  if(!menu.hidden){hide();return}
  position();menu.hidden=false;btn.setAttribute('aria-expanded','true');
  menu.scrollTop=menuLinks[active].offsetTop-16;
 };
 menu.addEventListener('click',e=>{if(e.target.closest('a'))hide()});
 addEventListener('click',e=>{if(!btn.contains(e.target)&&!menu.contains(e.target))hide()});
 addEventListener('scroll',()=>{if(!menu.hidden)position()},{passive:true});
 addEventListener('resize',hide);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!menu.hidden){hide();btn.focus()}
 });
 pick.addEventListener('focusout',e=>{if(e.relatedTarget&&!pick.contains(e.relatedTarget))hide()});
 function check(){
  const bar=$('.tablinks');
  const total=links.reduce((s,a)=>s+a.offsetWidth,0)+parseFloat(getComputedStyle(bar).gap)*(links.length-1)+toggle.offsetWidth+45;
  pick.classList.toggle('compact',innerWidth<775||total>top.clientWidth);
 }
 prev.onclick=()=>links[active-1]?.click();next.onclick=()=>links[active+1]?.click();
 check();document.fonts.ready.then(check);addEventListener('resize',check);
 return ()=>{
  const name=links[active].textContent;
  $('span',btn).textContent=name;
  btn.setAttribute('aria-label','本篇目录，当前为'+name+'，第'+(active+1)+'节，共'+links.length+'节');
  prev.disabled=active===0;next.disabled=active===links.length-1;
  menuLinks.forEach((a,i)=>current(a,i===active));
 }
}
const syncDirectory=pick?setupDirectory():null;


function indicate(){
 syncDirectory?.();
 links.forEach((a,i)=>current(a,i===active));
 const el=links[active],bar=$('.tablinks');
 if(el&&(el.offsetLeft<bar.scrollLeft+2||el.offsetLeft+el.offsetWidth>bar.scrollLeft+bar.clientWidth-2)){
  bar.scrollTo({left:el.offsetLeft+el.offsetWidth/2-bar.clientWidth/2,behavior:reduce.matches?'instant':'smooth'})
 }
}
function show(n){
 if(!pages.length)return;
 active=Math.max(0,n);
 pages.forEach((el,i)=>el.hidden=!(spread||i===active));
 toggle.textContent=spread?'分章阅读':'展开全文';toggle.title=spread?'切换为分章阅读':'切换为连续阅读';toggle.setAttribute('aria-pressed',spread);
 article.classList.toggle('continuous',spread);indicate();
}
function openPath(el){
 if(!el)return;
 const parent=el.closest('.chapter');
 if(parent)show(pages.indexOf(parent));
 for(let p=el.parentElement;p&&p!==article;p=p.parentElement){
  if(p.matches('details'))p.open=true;
  if(p.matches('.choice-pane'))p._show?.()
 }
}
function go(el,scroll=true){
 if(!el)return;
 openPath(el);
 if(scroll){
  const primary=el.matches('.chapter');
  if(primary&&pick.getBoundingClientRect().top>0&&!spread)return;
  const dest=primary&&!spread?pick:el;
  const offset=dest===pick?0:(pick?.offsetHeight||0)+18;
  const y=dest.getBoundingClientRect().top+scrollY-offset;
  if(dest===pick&&Math.abs(dest.getBoundingClientRect().top)<1&&scrollY>article.offsetTop+$('.mast').offsetHeight+12){
   scrollTo({top:article.offsetTop+$('.mast').offsetHeight,behavior:'instant'});
  }else if(Math.abs(y-scrollY)>1)scrollTo({top:y,behavior:'instant'});
 }
}
if(pick){
 toggle.onclick=()=>{
  const at=pages[active],before=at.getBoundingClientRect().top;
  spread=!spread;show(active);
  const delta=at.getBoundingClientRect().top-before;
  if(Math.abs(delta)>2)scrollTo({top:scrollY+delta,behavior:'instant'});
 };
 article.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.ctrlKey||e.shiftKey||e.altKey||e.metaKey)return;
  const target=jumpTo(a.hash);if(!target)return;
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState({},'',a.hash);
  go(target)
 });
 addEventListener('popstate',()=>{const target=jumpTo(location.hash);if(target)go(target);else show(0)});
 addEventListener('hashchange',()=>{const t=jumpTo(location.hash);if(t)go(t)});
 show(0)
}
const up=$('.up');
let seen=0;
const track=()=>{
 seen=0;up.hidden=scrollY<490;
 if(pick&&spread){
  let next=0;
  for(let n=0;n<pages.length;n++)if(pages[n].getBoundingClientRect().top<=pick.offsetHeight+55)next=n;
  if(next!==active){active=next;indicate()}
 }
};
addEventListener('scroll',()=>{if(!seen)seen=requestAnimationFrame(track)},{passive:true});track();
for(const chooser of all('.choice')){
 const opts=all(':scope > .choice-pane',chooser);
 const buttons=document.createElement('div');buttons.className='switches';buttons.setAttribute('role','group');
 const labels=opts.map((pane,n)=>{
  const b=document.createElement('button');b.textContent=pane.dataset.name;
  b.onclick=pane._show=()=>{
   opts.forEach((p,i)=>{p.hidden=i!==n;labels[i].setAttribute('aria-pressed',i===n)});
  };
  buttons.append(b);return b;
 });
 chooser.prepend(buttons);labels[0]?.click();
}
for(const quiz of all('.quiz')){
 const out=$('p',quiz),opts=all('button',quiz);
 for(const b of opts)b.onclick=()=>{
  const ok=b.dataset.answer==='1';
  opts.forEach(o=>o.setAttribute('aria-pressed',String(o===b)));
  out.hidden=false;out.dataset.ok=String(ok);
 };
}
for(const slab of all('pre')){
 const wrap=document.createElement('div');wrap.className='code';
 const btn=document.createElement('button');btn.textContent='复制';btn.setAttribute('aria-label','复制代码');
 slab.replaceWith(wrap);wrap.append(slab,btn);
 btn.onclick=async()=>{
  try{await navigator.clipboard.writeText(slab.innerText);btn.textContent='已复制'}catch{const r=document.createRange();r.selectNodeContents(slab);const s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='已选中'}
  setTimeout(()=>btn.textContent='复制',1800)
 };
}
const box=$('#zoom'),pic=$('img',box),view=$('.zoom-body'),items=all('article img:not(.nozoom)').sort((a,b)=>Number(a.dataset.index||0)-Number(b.dataset.index||0));
let index=0;
const actual=$('#actual');
function size(big){view.classList.toggle('big',big);actual.textContent=big?'适应':'放大';view.scrollTo(0,0)}
function zoom(n){
 index=(n+items.length)%items.length;
 const image=items[index];pic.alt=image.alt;pic.src=image.currentSrc||image.src;
 $('.zoom-tools span').textContent=(index+1)+' / '+items.length;size(false);
 if(!box.open)box.showModal();
}
for(const [n,img] of items.entries()){
 img.setAttribute('role','button');img.tabIndex=0;img.onclick=()=>zoom(n);
 img.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();zoom(n)}}
}
for(const b of all('[data-move]',box)){b.hidden=items.length<2;b.onclick=()=>zoom(index+Number(b.dataset.move))}
pic.onclick=actual.onclick=()=>size(!view.classList.contains('big'));
box.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')zoom(index+(e.key==='ArrowRight'?1:-1))};
$('#exit').onclick=()=>box.close();
box.onclick=e=>{if(e.target===box||e.target===view)box.close()};
const init=jumpTo(location.hash);
if(init&&init!==article&&init.id!=='top'){
 openPath(init);
 document.fonts.ready.then(()=>{if(init===jumpTo(location.hash))go(init)})
}
document.addEventListener('keydown',e=>{
 if(box.open||e.target.matches('input,textarea,button,select,[contenteditable]'))return;
 if(e.key==='/'&&!e.metaKey&&!e.ctrlKey){e.preventDefault();location.assign('/notes/?search')}
 if(pick&&(e.metaKey||e.ctrlKey)&&e.key==='f'&&!spread)toggle.click()
});
addEventListener('beforeprint',()=>{
 if(printing)return;printing=true;
 restore=all('details:not([open])');restore.forEach(d=>d.open=true)
});
addEventListener('afterprint',()=>{restore.forEach(d=>d.open=false);printing=false});
})();

(()=>{
 if(!$('article .tour'))return;
 for(const tour of all('.tour')){
  const board=$('.sketch',tour),items=all('.stop',tour);
  if(!board||!items.length)continue;
  function select(item){
   for(const other of items)other.open=item===other;
   const name=item.dataset.act;
   if(name){
    const btn=all('button',board).find(b=>b.textContent===name);
    if(btn)btn.click();else console.warn('Missing preset: '+name)
   }
   if(item.dataset.values)board._graph?.set(item.dataset.values.split(',').map(v=>v===''?null:+v))
  }
  for(const item of items){
   $('summary',item).addEventListener('click',e=>{
    e.preventDefault();select(item)
   });
  }
  select(items[0]);
 }
})();

(()=>{
 const topics=all('.topic');
 topics.forEach(t=>$('h2',t).dataset.num=t.dataset.num);
 const cards=topics.filter(t=>$('.cue',t));
 if(!cards.length)return;
 const start=document.createElement('button');
 start.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="8" y="5" width="13" height="16" rx="2"/><path d="M5 18 2 6q-.3-1.5 1.3-2l10-2.3q2-.5 2.7 1M12 10h5M12 14h3"/></svg>抽题自测';
 start.className='draw';start.setAttribute('aria-haspopup','dialog');$('.crumb').append(start);
 const win=document.createElement('dialog');win.className='recall';win.setAttribute('aria-labelledby','rq');
 win.innerHTML='<div class="sheet"><div class="strip"><span></span><button aria-label="关闭自测">×</button></div><div class="line"><i></i></div><div aria-live="polite"><h2 id="rq"></h2><div class="reply" hidden></div></div><div class="actions"><button class="affirm"></button><button class="again">再复习</button><a href="#">回看推导 ↗</a></div></div>';
 document.body.append(win);
 const act=$('.affirm',win),repeat=$('.again',win),answer=$('.reply',win),title=$('h2',win),jump=$('a',win);
 let todo=[],flipped=false,done=0,busy=false;
 function show(){
  const current=todo[0];
  flipped=false;answer.hidden=true;repeat.hidden=true;answer.innerHTML='';
  $('.strip span',win).textContent='已掌握  '+done+' / '+cards.length;
  $('.line i',win).style.width=(100*done/cards.length)+'%';
  if(current){
   title.innerHTML=$('h2',current).innerHTML;
   answer.innerHTML=$('.cue',current).innerHTML;
   jump.href='#'+current.id;jump.hidden=false;
   act.textContent='看答案'
  }else{
   title.textContent='这一轮，全都记住了。';jump.hidden=true;
   act.textContent='再抽一轮'
  }
  win.scrollTop=0;act.focus({preventScroll:true})
 }
 function newRound(){
  busy=true;todo=cards.slice();done=0;
  for(let j=todo.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[todo[j],todo[k]]=[todo[k],todo[j]]}
  show()
 }
 start.onclick=()=>{win.showModal();if(!busy||!todo.length)newRound();else act.focus()};
 act.onclick=()=>{
  if(!todo.length)return newRound();
  if(flipped){todo.shift();done++;show();return}
  flipped=true;answer.hidden=false;repeat.hidden=false;act.textContent='记住了'
 };
 repeat.onclick=()=>{todo.push(todo.shift());show()};
 jump.onclick=e=>{e.preventDefault();const node=todo[0];win.close();const a=$('.directory a[href="#'+node.id+'"]');if(a)a.click();else location.hash=node.id};
 $('.strip button',win).onclick=()=>win.close();
 win.onclick=e=>{if(e.target===win)win.close()}
})();

