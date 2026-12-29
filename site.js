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
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[’‘'\s._/·‐‑–-]+/g,'');
 const parts=s=>s.normalize('NFKC').toLowerCase().split(/[^a-z0-9+#]+/).filter(Boolean);
 const field=s=>({key:normalize(s),words:new Set(parts(s))});
 const groups=new Map(),rows=volumes.map(v=>{
  const course=all('header h2,header div>i',v).map(el=>field(el.textContent));
  return {v,lines:all('.entry',v).map(line=>{
   const title=$('.en',line),href=line.getAttribute('href');
   const id=href.split('/').pop().split('.')[0];
   const name=[...title.childNodes].map(node=>field(node.textContent));
   return {line,title,href,id,course,name,base:field(line.dataset.key),topics:[]}
  })}
 });
 const summary=document.createElement('span');
 summary.setAttribute('role','status');summary.className='results-count';$('.search').after(summary);
 const sectionURL='/topics.json?v=6332cb237b';
 let pending,ready=false;
 function loadTopics(){
  if(ready||pending)return pending;
  pending=fetch(sectionURL,{credentials:'omit'}).then(r=>{
   if(!r.ok)throw Error('Index unavailable');
   return r.json()
  }).then(({aliases,topics})=>{
   for(const names of aliases){
    const keys=[...new Set(names.map(normalize))];
    for(const k of keys)groups.set(k,keys)
   }
   for(const row of rows)for(const item of row.lines){
    item.topics=(topics[item.id]||[]).map(([id,text,tags])=>({
     id,text,heading:field(text),tags:tags?field(tags):null
    }))
   }
   ready=true;if(input.value)filter()
  }).catch(()=>{pending=null}).finally(()=>{library.removeAttribute('aria-busy')});
  library.setAttribute('aria-busy','true');
  return pending
 }
 const token=t=>({key:t,forms:[t,...(groups.get(t)||[]).filter(x=>x!==t)]});
 function query(s){
  const phrase=normalize(s);
  if(!phrase)return [];
  if(groups.has(phrase))return [token(phrase)];
  return [...new Set(s.trim().split(/[\s、,，]+/).map(normalize).filter(Boolean))].slice(0,10).map(token)
 }
 function score(f,t){
  if(!f)return 0;
  let best=0;
  for(const w of t.forms){
   const exact=w===t.key;
   if(f.key===w)return exact?10:9;
   if(f.words.has(w))best=Math.max(best,exact?7:6);
   else if(!/^[a-z0-9]{1,4}$/.test(w)&&f.key.includes(w))best=Math.max(best,exact?5:4)
  }
  return best
 }
 function find(item,terms){
  item.rank=0;
  if(!terms.length)return true;
  // The ordinary title and course matches still work without the secondary index.
  const specific=terms.filter(t=>{
   const course=Math.max(...item.course.map(f=>score(f,t)));
   const title=Math.max(...item.name.map(f=>score(f,t)));
   if(!course&&!title)return true;
   item.rank+=Math.max(course,title+(title>=9?5:2));
   return false
  });
  if(!specific.length)return true;
  let best=0,hit;
  for(const row of item.topics){
   let points=0;
   for(const term of specific){
    const n=score(row.heading,term)||Math.min(3,score(row.tags,term));
    if(!n){points=0;break}
    points+=n
   }
   if(points>best){best=points;hit=row}
  }
  if(hit){
   item.rank+=best;return hit
  }
  const ok=specific.every(t=>score(item.base,t)||item.topics.some(r=>score(r.heading,t)||score(r.tags,t)));
  if(!ok)item.rank=0;
  return ok
 }
 function rank(list,node){
  const ordered=[...list].sort((a,b)=>b.rank-a.rank);
  const root=ordered[0][node].parentElement;
  ordered.forEach((v,i)=>{
   if(root.children[i]!==v[node])root.insertBefore(v[node],root.children[i])
  })
 }
 function filter(){
  const terms=query(input.value),global=!!terms.length;
  let count=0;
  library.classList.toggle('single',paperBooks()||global);
  modes.forEach((a,i)=>current(a,!global&&i===(choice==='books'?2:choice==='papers'?1:0)));
  if(archive)all('.links a').forEach((a,i)=>current(a,!global&&i===(choice==='books'?3:choice==='papers'?2:1)));
  for(const option of options)current(option,option.hash==='#'+choice);
  for(const row of rows){
   const {v,lines}=row;
   let show=false;row.rank=0;
   for(const item of lines){
    const {line,href,title}=item,hit=find(item,terms);
    line.hidden=!hit;
    if(hit){show=true;count++;row.rank=Math.max(row.rank,item.rank)}
    if(hit&&hit.id){
     if(!item.hint){
      item.hint=document.createElement('span');item.hint.className='topic-hit';title.append(item.hint)
     }
     item.hint.textContent=hit.text;
     line.setAttribute('href',href+'#'+encodeURIComponent(hit.id))
    }else if(item.hint){
     item.hint.remove();item.hint=null;line.setAttribute('href',href)
    }
   }
   rank(lines,'line');
   v.hidden=!show||(!global&&v.id!==choice)
  }
  rank(rows,'v');
  $('#empty').hidden=!!count;
  summary.textContent=global?'找到 '+count+' 篇笔记':'';
  pick.firstChild.data=($('#'+choice+' h2')?.textContent||'')+' · 切换课程 '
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
 function remember(target){
  if(!target||!input.value)return;
  try{history.replaceState({q:input.value,from:target.pathname},'')}catch{}
 }
 library.addEventListener('click',e=>remember(e.target.closest('.entry')));
 function clear(){
  input.value='';filter();
  if(history.state?.q)try{history.replaceState(null,'')}catch{}
 }
 function restore(){
  const saved=history.state;
  choose(selPage(),false);
  if(!saved?.q)return;
  input.value=saved.q;filter();
  Promise.resolve(loadTopics()).then(()=>{
   if(input.value!==saved.q)return;
   const a=all('.entry').find(el=>el.pathname===saved.from);
   if(a&&!a.hidden)a.scrollIntoView({block:'nearest',behavior:'instant'})
  })
 }
 input.addEventListener('focus',loadTopics);
 input.addEventListener('input',()=>{
  if(input.value)loadTopics();
  else if(history.state?.q)try{history.replaceState(null,'')}catch{}
  filter()
 });
 input.addEventListener('keydown',async e=>{
  if(e.key!=='Enter'||e.isComposing||!input.value.trim())return;
  e.preventDefault();
  const requested=input.value;
  await loadTopics();
  if(input.value===requested&&document.activeElement===input)$('.volume:not([hidden]) .entry:not([hidden])')?.click()
 });
 $('#empty button').onclick=()=>{clear();input.focus()};
 addEventListener('popstate',restore);
 addEventListener('pageshow',e=>{if(e.persisted&&history.state?.q)restore()});
 restore();
 if(location.search==='?search'&&!history.state?.q)input.focus();
 if(!history.state?.q&&location.hash&&volumes.some(v=>'#'+v.id===location.hash))addEventListener('load',()=>scrollTo({top:archive?0:library.offsetTop,behavior:'instant'}),{once:true});
 document.addEventListener('keydown',e=>{
  if(e.isComposing||e.defaultPrevented||e.target!==input&&e.target.closest('input,textarea,select,[contenteditable]'))return;
  if(e.key==='/'&&document.activeElement!==input&&!e.altKey&&!e.ctrlKey&&!e.metaKey){e.preventDefault();input.focus();library.scrollIntoView()}
  if(e.key==='Escape'){setPick(false);if(document.activeElement===input){clear();input.blur()}}
 });
}
