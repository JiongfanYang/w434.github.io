(()=>{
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

})();