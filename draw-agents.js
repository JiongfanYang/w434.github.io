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
function pointOn(graph,handler,continuously=true){
 const svg=graph.svg;
 const at=e=>{
  if(!svg.getScreenCTM())return;
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const vs=handler(pt.x,pt.y,graph.inputs.map(el=>+el.value));
  if(vs)graph.set(vs);
 };
 svg.style.cursor=continuously?'crosshair':'pointer';
 if(continuously){
  svg.style.touchAction='pan-y';
  svg.addEventListener('pointerdown',e=>{if(e.button===0){svg.setPointerCapture(e.pointerId);at(e)}});
  svg.addEventListener('pointermove',e=>{if(svg.hasPointerCapture(e.pointerId))at(e)})
 }else svg.addEventListener('click',at)
}
experiments.nashReview=c=>{
 const games=[[[[0,2],[3,1],[2,3]],[[1,4],[2,1.1],[4,1]],[[2,1],[4,4],[3,2]]],[[[0,4],[4,0],[5,3]],[[4,0],[0,4],[5,3]],[[3,5],[3,5],[6,6]]]];
 let game=0,display=2;
 const g=diagram(c,'两个三阶双矩阵博弈。每格左侧是行玩家的收益，右侧是列玩家的收益，两方的最佳回应各有下划线。',239,[['选中格',1,9,8]],z=>{
  const v=games[game],p=Math.floor((z-1)/3),q=(z-1)%3,u=v[p][q];
  let a='';
  for(let i=0;i<3;i++){
   a+=text(48,82+60*i,'上中下'[i],'legend')+text(136+119*i,28,'左中右'[i],'legend');
   for(let j=0;j<3;j++){
    const x=136+119*j,y=76+60*i,[r,s]=v[i][j];
    const row=v.every(t=>t[j][0]<=r),col=v[i].every(t=>t[1]<=s);
    a+=rect(x-57,y-27,114,54,row&&col&&display===2?blush:i===p||j===q?leaf:'#fffcf4',5,i===p&&j===q?'stroke="'+clay+'" stroke-width="2.7"':'');
    a+=text(x-21,y+5,r,'legend')+text(x,y+5,',','secondary')+text(x+21,y+5,s,'legend');
    if(display!==1&&row)a+=seg(x-32,y+13,x-10,y+13,ink,3);
    if(display!==0&&col)a+=seg(x+10,y+13,x+32,y+13,clay,3)
   }
  }
  return [a,stats(['行方可多得',Math.max(...v.map(t=>t[q][0]))-u[0]],['列方可多得',Math.max(...v[p].map(t=>t[1]))-u[1]],['当前',v.every(t=>t[q][0]<=u[0])&&v[p].every(t=>t[1]<=u[1])?'均衡':'可偏离',true]),display]
 },[['只看行方',()=>{display=0}],['只看列方',()=>{display=1}],['找交点',()=>{display=2}],['矩阵一',()=>{game=0;display=2;return [8]}],['矩阵二',()=>{game=1;display=2;return [9]}]]);
 pointOn(g,(x,y)=>[1+clip(Math.round((y-76)/60),0,2)*3+clip(Math.round((x-136)/119),0,2)],false)
};
experiments.trustEllipse=c=>{
 diagram(c,'二次 KL 近似的椭圆边界，比较相同 KL 预算下沿欧氏梯度和自然梯度更新的线性收益。',257,[['纵向曲率 h',1,12,5,.1],['KL 预算 δ',.01,.15,.08,.01]],(h,d)=>{
  const r=Math.sqrt(2*d),q=r/Math.sqrt(1+h),z=r/Math.sqrt(1+1/h),S=182,X=x=>217+x*S,Y=y=>133-y*S;
  let a=grid(55,27,324,212,27,26.5)+seg(28,Y(0),414,Y(0))+seg(X(0),26,X(0),240);
  a+=text(428,138,'Δ₁')+text(216,18,'Δ₂')+curve(161,t=>[X(r*Math.cos(2*Math.PI*t)),Y(r*Math.sin(2*Math.PI*t)/Math.sqrt(h))],line,2);
  const k=z+z/h;
  a+=seg(X(k-.52),Y(.52),X(Math.min(.88,k+.52)),Y(Math.max(k-.88,-.52)),gold,1.4,'stroke-dasharray="4 4"');
  a+=seg(X(0),Y(0),X(q),Y(q),ink,2.8)+dot(X(q),Y(q),5,ink)+seg(X(0),Y(0),X(z),Y(z/h),clay,2.8)+dot(X(z),Y(z/h),4,clay);
  a+=dot(27,45,5,ink)+text(41,50,'梯度方向','','start')+dot(27,72,5,clay)+text(41,77,'自然梯度','accent','start');
  return [a,stats(['沿梯度收益',fmt(q*2,3)],['最优线性收益',fmt(k,3),true],['KL',fmt((z*z+h*(z/h)**2)/2)])]
 },[['等曲率',()=>[1,.08]],['纵向收紧',()=>[9,.08]]])
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
