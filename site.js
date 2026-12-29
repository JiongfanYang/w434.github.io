'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
if($('#search')){
 const filters={"?books":"书评","?papers":"论文"};
 if(filters[location.search])$("#category").value=filters[location.search];
 function filter(){
  const term=$('#search').value.trim().toLowerCase(),cat=$('#category').value;
  if($('.tools h1'))$('.tools h1').textContent=cat||'课程笔记';
  let n=0;
  for(const e of all('[data-cat]')){
   e.hidden=!!((cat && e.dataset.cat!==cat)||!(e.dataset.title||e.textContent).toLowerCase().includes(term));
   if(!e.hidden)n++;
  }
  for(const s of all('.list section,.series'))s.hidden=!s.querySelector('a:not([hidden])');
  $('#empty').hidden=n>0;
 }
 $('#search').oninput=$('#category').onchange=filter;
 filter();
}
if($('article')){
 const box=$('dialog'),pic=box.querySelector('img');
 box.querySelector('button').onclick=()=>box.close();
 box.onclick=e=>{if(e.target===box)box.close()};
 pic.onclick=()=>box.classList.toggle('big');
 const zoom=img=>{pic.src=img.dataset.full||img.src;pic.alt=img.alt;box.classList.remove('big');box.showModal()};
 for(const img of all('article img')){
  img.onclick=()=>zoom(img);
  img.onkeydown=e=>{if(e.key==='Enter')zoom(img)};
 }
 for(const b of all('.ocr'))b.onclick=()=>{
  const txt=b.nextElementSibling;
  txt.hidden=!txt.hidden;b.setAttribute('aria-expanded',String(!txt.hidden));
  b.textContent=txt.hidden?'识别文字 ＋':'收起文字 −';
 };
 const up=$('.back');function scrollCheck(){up.hidden=scrollY<650}
 window.addEventListener('scroll',scrollCheck,{passive:true});scrollCheck();
}
if($('#pixels')){
 const input=[1,1,4,4,1,1,4,4,1,1,3,3,1,1,3,3];
 let pos=0;
 function draw(id,size,values,tag='i'){
  const el=$(id);el.style.gridTemplateColumns='repeat('+size+',1fr)';
  values.forEach((v,i)=>{const c=document.createElement(tag);c.textContent=v;el.append(c);if(tag==='button'){c.onclick=()=>show(i);c.setAttribute('aria-label','第'+(1+Math.floor(i/3))+'行第'+(1+i%3)+'列，值为'+v)}});
 }
 const start=i=>i+Math.floor(i/3),cells=i=>[0,1,4,5].map(d=>start(i)+d);
 draw('#pixels',4,input);draw('#kernel',2,[-1,1,-1,1]);
 draw('#result',3,Array.from({length:9},(_,i)=>cells(i).reduce((s,j,k)=>s+input[j]*(k%2?1:-1),0)),'button');
 function show(i){
  pos=i;const ids=cells(i),[a,b,c,d]=ids.map(j=>input[j]);
  all('#pixels i').forEach((e,j)=>e.className=ids.includes(j)?'lit':'');
  all('#result button').forEach((e,j)=>{e.className=j===i?'hot':'';e.setAttribute('aria-pressed',String(j===i))});
  $('#calc').textContent='(−'+a+' + '+b+') + (−'+c+' + '+d+') = '+(b-a+d-c);
 }
 $('#step').onclick=()=>show((pos+1)%9);show(1);
}
if($('.gates')){
 function refresh(){
  const [f,i,o]=all('.gates input').map(t=>{const v=t.value/100;t.nextElementSibling.textContent=v.toFixed(2);return v});
  const c=f*.8-i*.6;
  $('#state').textContent='c = '+(f*.8).toFixed(3)+' − '+(i*.6).toFixed(3)+' = '+c.toFixed(3);
  $('#hidden').textContent='h = '+o.toFixed(2)+' × tanh('+c.toFixed(3)+') = '+(o*Math.tanh(c)).toFixed(3);
 }
 $('.gates').oninput=refresh;refresh();
}
if($('#temp')){
 function update(){
  const t=$('#temp').value/100,v=[2,1,0].map(s=>Math.exp(s/t)),sum=v.reduce((a,b)=>a+b);
  $('#tv').textContent=t.toFixed(2);
  $('#weights').innerHTML=v.map((n,i)=>'<div>键 '+(i+1)+'<i style="width:'+100*n/sum+'%"></i><b>'+(100*n/sum).toFixed(1)+'%</b></div>').join('');
  $('#mix').textContent='加权结果 ≈ '+((3*v[0]-v[1]+2*v[2])/sum).toFixed(3);
 }
 $('#temp').oninput=update;update();
}
if($('#scene')){
 const swap=()=>{
  const night=$('header').classList.toggle('night');
  $('#scene').setAttribute('aria-pressed',String(night));
  $('#scene').title=night?'水彩月景':'切换原版月景';
 };
 $('#scene').onclick=swap;
}
if($('.model')){
 const views=JSON.parse($('.model').dataset.views);
 function renderStage(i){
  const parts=views[i].split(':');
  const btns=all('.stages button');
  btns.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  $('.model p').textContent=btns[i].dataset.detail;
  let art='';
  const line=(x,y,u,v)=>'<path d="M'+x+' '+y+'L'+u+' '+v+'" stroke="#68857f" stroke-width="2"/>';
  const word=(x,y,t,size=23)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'">'+t+'</text>';
  if(parts.length===2){
   const count=Number(parts[1]);
   art+=word(47,54,'查询',20)+word(47,150,'键值',20);
   for(let j=0;j<8;j++){
    const x=120+j*69,u=85.5+(Math.floor(j*count/8)+.5)*552/count;
    art+=line(x,70,u,120)+'<circle cx="'+x+'" cy="49" r="21" fill="#c3d7d0"/>'+word(x,56,j+1,20);
   }
   for(let j=0;j<count;j++){
    const x=85.5+(j+.5)*552/count;
    art+='<rect x="'+(x-26)+'" y="120" width="52" height="42" rx="8" fill="#e7c9b4"/>'+word(x,148,j+1,20);
   }
  }else if(parts[1]==='粗网格'||parts[1]==='细网格'){
   const scales=parts[1]==='粗网格'?[2,4,8]:[8,16,32];
   scales.forEach((n,j)=>{
    const start=37+230*j;
    if(j)art+='<path d="M'+(start-75)+' 75h45l-9 -8m9 8l-9 8" fill="none" stroke="#708b83" stroke-width="3"/>';
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
     const u=(x+.5)/n,v=(y+.5)/n;
     let color=(u-.66)**2+(v-.3)**2<.036?'#f5d3a2':v>.81?'#7e9c9a':v>.43+Math.abs(u-.28)*.6?'#80948a':v>.48+Math.abs(u-.7)*.4?'#acb9ae':'#d3e0e3';
     art+='<rect x="'+(start+x*126/n)+'" y="'+(12+y*126/n)+'" width="'+(126/n-.35)+'" height="'+(126/n-.35)+'" fill="'+color+'"/>';
    }
    art+=word(start+63,171,n+' × '+n,21);
   });
  }else if(parts[0]==='同一题'){
   art+=word(60,104,'问题');
   [0,1,2].forEach(j=>{
    const y=36+60*j;
    art+=line(110,96,218,y)+line(362,y,428,y)+'<rect x="218" y="'+(y-22)+'" width="144" height="44" fill="#c6d9d6" rx="10"/>'+word(290,y+8,'解法 '+(j+1));
    art+='<rect x="428" y="'+(y-11)+'" width="'+[54,172,94][j]+'" height="22" fill="#af8268" rx="4"/>';
   });
  }else{
   parts.forEach((t,j)=>{
    const x=100+j*230;
    if(j)art+='<path d="M'+(x-137)+' 94h42l-9 -8m9 8l-9 8" fill="none" stroke="#708b83" stroke-width="3"/>';
    art+='<rect x="'+(x-88)+'" y="53" width="176" height="82" rx="22" fill="'+['#c7dbd3','#f5e1cb','#c9d8e0'][j]+'"/>'+word(x,102,t,t.length>8?21:25);
   });
  }
  $('.diagram').innerHTML='<svg viewBox="0 0 660 190">'+art+'</svg>';
 }
 all('.stages button').forEach((b,i)=>b.onclick=()=>renderStage(i));renderStage(0);
}
/* === Numerical examples === */
function slider(id,fn){
 const s=$(id);if(!s)return;
 s.oninput=()=>{const v=s.value/100;s.nextElementSibling.textContent=v.toFixed(2);fn(v)};s.oninput();
}
slider('#prob',p=>{
 all('.columns i')[2].style.height=p*100+'%';
 $('#perp').textContent='PPL = (0.5 × 0.5 × '+p.toFixed(2)+')⁻¹ᐟ³ ≈ '+Math.cbrt(4/p).toFixed(3);
});
slider('#weight',w=>{
 const err=2*w-3;
 $('#dot').setAttribute('cx',30+w*100);$('#dot').setAttribute('cy',130-12*err*err);
 $('#loss').textContent='L = ½ (2w − 3)² = '+(.5*err*err).toFixed(4);
 $('#grad').textContent='∂L/∂w = (2w − 3) × 2 = '+(err*2).toFixed(2);
 $('#learn').onclick=()=>{const s=$('#weight');s.value=Math.round(100*(w-.2*err));if(s.value/100===w)s.value=150;s.oninput()};
});
if($('#diffusion')){
 const c=$('#diffusion'),ctx=c.getContext('2d'),frame=ctx.createImageData(c.width,c.height);
 const noise=Array.from({length:c.width*c.height},()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random()));
 slider('#signal',a=>{
  const f=Math.sqrt(a),g=Math.sqrt(1-a);
  noise.forEach((z,j)=>{
   const x=j%c.width,y=Math.floor(j/c.width);
   const v=(x-197)**2+(y-55)**2<1156?1:y>123?-.25:y>60+Math.abs(x-90)*.36?-.94:y>68+Math.abs(x-242)*.4?-.56:.3;
   const val=128+98*(f*v+g*z);
   frame.data.set([val,val,val,255],j*4);
  });ctx.putImageData(frame,0,0);
  $('#noise').textContent='xₜ = '+f.toFixed(3)+' x₀ + '+g.toFixed(3)+' ε';
 });
}
slider('#stay',s=>{
 const emit=[[.6,.1],[.3,.4],[.1,.5]],scores=[[.24,.06]],prev=[[]],names=['晴','雨'];
 for(let t=1;t<3;t++){
  scores[t]=[];prev[t]=[];
  for(let j=0;j<2;j++){
   const choices=scores[t-1].map((v,k)=>v*(j===k?s:1-s));
   prev[t][j]=choices[0]>=choices[1]?0:1;
   scores[t][j]=choices[prev[t][j]]*emit[t][j];
  }
 }
 const best=[0,0,scores[2][0]>=scores[2][1]?0:1];
 for(let i=1;i>=0;i--)best[i]=prev[i+1][best[i+1]];
 let svg='';
 for(let t=0;t<2;t++)for(let a=0;a<2;a++)for(let b=0;b<2;b++){
  const on=best[t]===a&&best[t+1]===b;
  svg+='<path d="M'+(66+119*t)+' '+(61+79*a)+'l119 '+(79*(b-a))+'" stroke="'+(on?'#a4553e':'#b7c7be')+'" stroke-width="'+(on?4:1)+'"/>';
 }
 scores.forEach((row,t)=>{
  const x=66+119*t;
  svg+='<text x="'+x+'" y="18">'+['散步','购物','打扫'][t]+'</text>';
  row.forEach((value,j)=>{
   const y=61+79*j;
   svg+='<rect x="'+(x-42)+'" y="'+(y-19)+'" width="84" height="38" rx="9" fill="'+(best[t]===j?'#ebceba':'#d4e2de')+'"/><text x="'+x+'" y="'+(y+5)+'">'+names[j]+' '+value.toFixed(4)+'</text>';
  });
 });
 $('#trellis').innerHTML=svg;$('#path').textContent=best.map(j=>names[j]).join(' → ')+'　'+scores[2][best[2]].toFixed(6);
});
