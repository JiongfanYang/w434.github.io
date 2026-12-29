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
experiments.dogViterbi=c=>{
 diagram(c,'二阶 Viterbi 在 away 一列比较两个前驱。高亮分支的 dog 标签被写入回溯表，候选值按未舍入的数比较。',296,[['转移概率 q(ADV | N, V)',.02,.8,.25,.01],['发射概率 b(away | ADV)',.1,.9,.6,.05]],(q,b)=>{
  const score=[.03*q*b,.012*.45*b],best=score[0]+1e-15>=score[1]?0:1;
  let a=['The','dog','runs','away','STOP'].map((w,i)=>text(42+94*i,24,w,i===3?'accent':'legend')).join('');
  for(const y of [73,153]){
    const i=y===73?0:1,active=best===i;
    a+=seg(42,113,136,y,active?ink:line,active?3:1)+seg(136,y,230,113,active?ink:line,active?3:1)+dot(136,y,22,active?blush:'#e2e9e4')+text(136,y+6,i?'V':'N',active?'accent':'legend');
    a+=text(37,211+i*39,i?'V, V':'N, V',active?'accent':'secondary')+rect(78,195+i*39,230*score[i]/Math.max(...score),18,active?clay:sky,4)+text(440,211+i*39,fmt(score[i],6),active?'accent':'secondary','end');
  }
  a+=seg(230,113,324,113,ink,3)+seg(324,113,418,113,line,1.5,'stroke-dasharray="4 5"');
  for(const [x,t] of [[42,'DT'],[230,'V'],[324,'ADV'],[418,'*']])a+=dot(x,113,t==='ADV'?29:23,x===324?blush:leaf)+text(x,120,t,'legend');
  a+=text(230,286,'π(4, V, ADV)   =   max { 前缀  ×  转移  ×  发射 }','secondary');
  return [a,stats(['最优值',fmt(score[best],6),true],['回溯表',Math.abs(score[0]-score[1])<1e-14?'N、V 并列':best?'V':'N'],['乘上终止概率 0.8',fmt(.8*score[best],6)])]
 },[['选择 N',()=>[.25,.6]],['前驱并列',()=>[.18,.6]],['选择 V',()=>[.1,.6]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
