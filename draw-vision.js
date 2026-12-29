'use strict';
// Interactive diagrams. All values are computed locally.
(()=>{
const ink='#265955',clay='#b35e41',gold='#c69b51',line='#879f95',blush='#eec7a1',sky='#a0c4ca',leaf='#c3d8c8';
const fmt=(x,d=2)=>Number(x.toFixed(d))===0?'0':x.toFixed(d).replace(/^-/,'−');
const N=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const sum=a=>a.reduce((r,v)=>r+v,0),avg=a=>sum(a)/a.length;
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const path=(d,color=ink,w=2,more='')=>'<path d="'+d+'" fill="none" stroke="'+color+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+w+'" '+more+'/>';
const seg=(x,y,X,Y,color=line,w=1,more='')=>path('M'+x+' '+y+'L'+X+' '+Y,color,w,more);
const dot=(x,y,r=4,fill=clay,more='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" '+more+'/>';
const rect=(x,y,w,h,c,r=3,more='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" '+more+'/>';
const text=(x,y,str,cls='',anchor='middle',more='')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'" text-anchor="'+anchor+'" '+more+'>'+esc(str)+'</text>';
const curve=(n,f,c=ink,w=2,more='')=>path(N(n,i=>(i?'L':'M')+f(i/(n-1)).join(' ')).join(''),c,w,more);
const grid=(x,y,w,h,dx,dy)=>N(1+Math.floor(w/dx),i=>seg(x+i*dx,y,x+i*dx,y+h,'#97a39944',.9)).join('')+N(1+Math.floor(h/dy),i=>seg(x,y+i*dy,x+w,y+i*dy,'#97a39944',.9)).join('');
const stats=(...pairs)=>pairs.map(([key,value,warm])=>'<span>'+esc(key)+'<b class="'+(warm?'warm':'')+'">'+esc(value)+'</b></span>').join('');
const clip=(v,a,b)=>Math.max(a,Math.min(v,b));
function diagram(container,desc,height,sliders,fn,buttons=[],width=460){
 const c=container;
 c.innerHTML='<div class="plot"><svg role="img" viewBox="0 0 '+width+' '+height+'" aria-label="'+esc(desc)+'"></svg></div><div class="controls">'+sliders.map(([label,min,max,v,step=1])=>'<label><span>'+esc(label)+'</span><input type="range" min="'+min+'" max="'+max+'" value="'+v+'" step="'+step+'" aria-label="'+esc(label)+'"><output></output></label>').join('')+(buttons.length?'<div class="buttons">'+buttons.map(([label])=>'<button>'+esc(label)+'</button>').join('')+'</div>':'')+'</div><div class="results" aria-live="polite"></div>';
 const inputs=all('input',c),svg=$('svg',c),btns=all('button',c);
 function redraw(){
  const vals=inputs.map((el,i)=>{
   el.nextElementSibling.textContent=sliders[i][5]?sliders[i][5](+el.value):el.value;
   return +el.value
  });
  const [art,metrics,choice]=fn(...vals);
  svg.innerHTML=art;$('.results',c).innerHTML=metrics;
  btns.forEach((b,i)=>{if(choice!==undefined)b.setAttribute('aria-pressed',i===choice)});
 }
 function set(values){inputs.forEach((el,i)=>{if(values&&values[i]!=null)el.value=values[i]});redraw()}
 inputs.forEach(el=>el.oninput=redraw);
 btns.forEach((b,i)=>b.onclick=()=>set(buttons[i][1](inputs.map(el=>+el.value))));
 redraw();c._graph={svg,set,redraw,inputs};return c._graph
}
const experiments={};
experiments.raySplat=c=>{
 const colors=['#b85e46','#567d73','#658daf'];
 const graph=diagram(c,'上图是沿射线对连续密度采样，下图是三个投影高斯的截面。单击截面可选择像素，贡献按近到远累积。',318,[['像素坐标 u',-2,2,-.2,.02],['近层不透明度',0,1,.8,.02],['采样点数',4,28,12]],(u,a,n)=>{
  const bell=(t,m,s)=>Math.exp(-.5*((t-m)/s)**2);
  const layer=[[-.76,.65,a],[.16,.55,.92],[.82,.72,.86]],X=t=>230+97*t;
  const alpha=layer.map(([m,s,k])=>k*bell(u,m,s)),weights=[];let T=1;
  alpha.forEach(p=>{weights.push(T*p);T*=1-p});
  const rho=t=>sum(alpha.map((p,i)=>p*bell(t,[.2,.48,.81][i],[.056,.09,.068][i])));
  let g=text(18,19,'NeRF  ·  σ(t)','legend','start')+text(439,19,'射线深度 →','secondary','end')+seg(29,105,431,105);
  g+=curve(101,t=>[35+390*t,105-72*rho(t)],ink,2.2);
  for(let j=0;j<n;j++){
   const t=(j+.5)/n,x=35+390*t,y=105-72*rho(t);
   g+=seg(x,105,x,y,clay,1.25)+dot(x,y,3.2,clay);
  }
  g+=text(18,140,'GS  ·  αᵢ(u)','legend','start')+text(440,140,'成像平面 →','secondary','end')+seg(36,236,424,236);
  layer.forEach(([m,s,k],i)=>{
   g+=curve(97,t=>[X(t*4-2),236-83*k*bell(t*4-2,m,s)],colors[i],2.6);
   g+=dot(X(u),236-83*alpha[i],4.3,colors[i]);
  });
  g+=seg(X(u),150,X(u),243,ink,1.6,'stroke-dasharray="4 3"')+text(X(u),260,'u','accent');
  let x=36;
  [...weights,T].forEach((v,i)=>{g+=rect(x,271,v*388,16,colors[i]||'#dbcca6',0);x+=v*388});
  ['近层','中层','远层','背景'].forEach((l,i)=>{g+=dot(72+93*i,305,4.8,colors[i]||'#dbcca6')+text(84+93*i,310,l,'','start')});
  return [g,stats(...[...weights,T].map((p,i)=>[['近','中','远','背景'][i],fmt(p,3),i===0]))];
 },[['近层中心',()=>[-.76]],['交叠区',()=>[.38]],['移除近层',()=>[null,0]]]);
 graph.svg.addEventListener('click',e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.svg.getScreenCTM().inverse());
  if(p.y>145&&p.y<265)graph.set([(p.x-230)/97])
 });
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
