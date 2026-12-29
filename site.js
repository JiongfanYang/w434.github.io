'use strict';
const $=(s,c=document)=>c.querySelector(s),all=(s,c=document)=>Array.from(c.querySelectorAll(s));
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const hero=$('.hero');
if(hero){
 hero.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType!=='mouse'||innerWidth<960)return;
  hero.style.setProperty('--mx',(e.clientX/innerWidth-.5)*8+'px');
  hero.style.setProperty('--my',(e.clientY/innerHeight-.5)*7+'px');
 });
}
const input=$('#search');
function current(elem,yes){if(yes)elem.setAttribute('aria-current','true');else elem.removeAttribute('aria-current')}
if(input){
 const library=$('.library'), pick=$('#pick'), subjects=$('#subjects');
 const volumes=all('.volume'), options=all('.option'), modes=all('.modes a');
 const archive=!!$('.archive');
 const selPage=()=>volumes.find(v=>'#'+v.id===location.hash)?.id||({'?books':'books','?papers':'papers'}[location.search]||'vision');
 let choice=selPage();
 const setPick=b=>pick.setAttribute('aria-expanded',String(b));
 const paperBooks=()=>['papers','books'].includes(choice);
 const match=s=>s.toLowerCase().replace(/[\s’'\-]/g,'');
 function filter(){
  const q=match(input.value),global=!!q;
  let count=0;
  library.classList.toggle('single',paperBooks()||global);
  modes.forEach((a,i)=>current(a,!global&&i===(choice==='books'?2:choice==='papers'?1:0)));
  if(archive)all('.links a').forEach((a,i)=>current(a,!global&&i===(choice==='books'?3:choice==='papers'?2:1)));
  for(const option of options)current(option,option.hash==='#'+choice);
  for(const v of volumes){
   let show=false;
   for(const line of all('.entry',v)){
    const ok=!global||match(line.dataset.key).includes(q);
    line.hidden=!ok;show||=ok;
   }
   v.hidden=!show||(!global&&v.id!==choice);
   if(!v.hidden)count++;
  }
  $('#empty').hidden=!!count;
  pick.firstChild.data=($('#'+choice+' h2')?.textContent||'')+' · 切换课程 ';
 }
 function choose(id,add=true){
  choice=id;input.value='';setPick(false);filter();
  if(add){
   history.pushState(null,'',location.pathname+'#'+choice);
   if(library.getBoundingClientRect().top< -20)library.scrollIntoView({block:'start'});
  }
  const active=$('.option[aria-current]');
  if(active&&pick.offsetHeight===0){
   const dy=active.offsetTop-subjects.scrollTop;
   if(dy<0||dy+active.offsetHeight>subjects.clientHeight)subjects.scrollTop=active.offsetTop-42;
  }
 }
 for(const a of [...modes,...options])a.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  e.preventDefault();choose(a.hash.slice(1));
 });
 pick.onclick=()=>{const open=pick.getAttribute('aria-expanded')==='false';setPick(open);if(open)subjects.scrollTop=($('.option[aria-current]')?.offsetTop||0)-22};
 document.addEventListener('click',e=>{if(!e.target.closest('.chooser'))setPick(false)});
 input.oninput=filter;$('#empty button').onclick=()=>{input.value='';filter();input.focus()};
 addEventListener('popstate',()=>choose(selPage(),false));
 choose(choice,false);
 if(location.search==='?search')input.focus();
 if(location.hash&&volumes.some(v=>'#'+v.id===location.hash))addEventListener('load',()=>scrollTo({top:archive?0:library.offsetTop,behavior:'instant'}),{once:true});
 document.addEventListener('keydown',e=>{
  if(e.key==='/'&&document.activeElement!==input&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus();library.scrollIntoView()}
  if(e.key==='Escape'){setPick(false);if(document.activeElement===input){input.value='';filter();input.blur()}}
 });
}
