'use strict';
(()=>{
for(const c of all('[data-chart]')){
 const labels=c.dataset.chart.split(',');
 const [title,...metrics]=c.dataset.args.split('|').map(raw=>raw.trim());
 const fig=document.createElement('figure'),btns=document.createElement('div'),head=document.createElement('figcaption');
 btns.className='switches';fig.className='bars';head.textContent=title;
 const body=document.createElement('div');body.setAttribute('aria-live','polite');fig.append(head,body);
 let actions=[];
 function show(i){
  const [name,limit,unit,...v]=metrics[i].split(',').map(x=>x.trim());
  if(v.length!==labels.length)throw new Error('Chart mismatch '+name);
  actions.forEach((a,j)=>a.setAttribute('aria-pressed',i===j));
  body.replaceChildren();
  labels.forEach((label,n)=>{
   const band=document.createElement('div'),tag=document.createElement('span'),bar=document.createElement('div'),fill=document.createElement('i'),value=document.createElement('b');
   band.className='band';tag.textContent=label.trim();value.textContent=v[n]+unit;
   const fn=name.includes('↓')?Math.min:Math.max;
   fill.className=fn(...v.map(Number))===Number(v[n])?'on':'';
   fill.style.setProperty('--w',Number(v[n])/Number(limit)*100+'%');
   bar.append(fill);band.append(tag,bar,value);body.append(band)
  })
 }
 actions=metrics.map((s,i)=>{
  const b=document.createElement('button');b.textContent=s.split(',')[0];b.onclick=()=>show(i);btns.append(b);return b
 });
 c.append(btns,fig);show(0)
}
})();

