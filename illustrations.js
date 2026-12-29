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
experiments.projection=c=>{
 const samples=[[-3,-1.9],[-2.45,-1],[-1.75,-1.6],[-1.2,-.3],[-.6,-.7],[.6,.7],[1.2,.3],[1.75,1.6],[2.45,1],[3,1.9]];
 const theta=Math.atan2(2*sum(samples.map(([x,y])=>x*y)),sum(samples.map(([x,y])=>x*x-y*y)))/2*180/Math.PI;
 diagram(c,'点云在一条直线上的正交投影，虚线标出每个点丢失的分量',285,[['投影轴',-90,90,-18,.1,v=>fmt(v,1)+'°']],a=>{
  const r=a*Math.PI/180,u=Math.cos(r),v=Math.sin(r),s=31;
  let g=grid(44,33,372,217,31,31)+seg(39,141,421,141)+seg(230,26,230,255);
  const extent=Math.min(188/Math.abs(u),112/Math.abs(v));
  g+=seg(230-extent*u,141+extent*v,230+extent*u,141-extent*v,ink,2.7);
  let err=0;
  for(const [x,y] of samples){
   const z=x*u+y*v,xx=z*u,yy=z*v;err+=(x-xx)**2+(y-yy)**2;
   const X=230+s*x,Y=141-s*y,P=230+s*xx,Q=141-s*yy;
   g+=seg(X,Y,P,Q,clay,1.45,'stroke-dasharray="4 4"')+dot(X,Y,5.7,clay)+dot(P,Q,4.7,ink,'stroke="#fbfaf4" stroke-width="1.2"');
  }
  g+=dot(110,272,5,clay)+text(124,277,'原始点','accent','start')+dot(265,272,5,ink)+text(279,277,'重构点','','start');
  return [g,stats(['每点平方误差',fmt(err/samples.length,3),true],['保留方差',fmt(100*(1-err/sum(samples.map(([x,y])=>x*x+y*y))),1)+'%'])];
 },[['最小误差',()=>[theta]],['垂直方向',()=>[theta-90]],['水平投影',()=>[0]]]);
};
experiments.normal=c=>{
 diagram(c,'先验和近似后验的概率密度，以及重参数化后的样本',225,[['均值 μ',-2,2,1.1,.05],['标准差 σ',.25,1.75,.6,.05],['噪声 ε',-1.5,1.5,-.4,.05]],(mu,s,e)=>{
  const z=mu+s*e,k=.5*(mu*mu+s*s-1-2*Math.log(s));
  const X=x=>230+42*x,Y=(x,m,d)=>184-93*Math.exp(-.5*((x-m)/d)**2)/(Math.sqrt(2*Math.PI)*d);
  let g=seg(20,184,440,184)+N(9,i=>seg(X(i-4),184,X(i-4),189)+text(X(i-4),209,i-4)).join('');
  g+=curve(181,t=>[X(10*t-5),Y(10*t-5,0,1)],ink,2.4,'stroke-dasharray="4 4"')+curve(181,t=>[X(10*t-5),Y(10*t-5,mu,s)],clay,3.2);
  g+=seg(X(z),Y(z,mu,s),X(z),184,clay,1.5)+dot(X(z),Y(z,mu,s),5.4,clay)+dot(X(z),184,4.4,clay);
  g+=text(15,19,'先验 p','','start')+text(445,19,'后验近似 q','accent','end');
  return [g,stats(['样本 z',fmt(z,3),true],['KL',fmt(k,3)+' nat'])];
 },[['与先验重合',()=>[0,1,0]],['窄分布',()=>[1.2,.25,0]],['采样 · 限幅 ±1.5',()=>[null,null,clip(Math.sqrt(-2*Math.log(1-Math.random()))*Math.sin(2*Math.PI*Math.random()),-1.5,1.5)]]]);
};
experiments.vq=c=>{
 const pts=[[1,1],[3,1],[1,3],[3,3]];
 const x=a=>96+67*a,y=b=>282-67*b;
 const graph=diagram(c,'四个码字划分潜在空间，点跨过边界时量化结果改变',300,[['坐标 x',0,4,1.8,.01],['坐标 y',0,4,2.7,.01]],(a,b)=>{
  const ds=pts.map(([u,v])=>(a-u)**2+(b-v)**2),best=ds.indexOf(Math.min(...ds)),[u,v]=pts[best];
  let g=pts.map(([u,v],i)=>rect(x(u-1),y(v+1),134,134,[leaf,blush,sky,'#e3d1b6'][i],2,'opacity="'+(best===i?.92:.29)+'"')).join('');
  g+=seg(x(2),14,x(2),282,line,1.5,'stroke-dasharray="4 5"')+seg(96,y(2),364,y(2),line,1.5,'stroke-dasharray="4 5"');
  g+=pts.map(([p,q],i)=>dot(x(p),y(q),best===i?8:5.6,ink)+text(x(p)+14,y(q)+7,'e'+(i+1),'legend','start')).join('');
  g+=seg(x(a),y(b),x(u),y(v),clay,2.4,'class="trail"')+dot(x(a),y(b),7.5,clay,'stroke="white" stroke-width="2"');
  return [g,stats(['码字','e'+(best+1),true],['输出','('+u+', '+v+')'],['平方距离',fmt(ds[best],3)])]
 });
 graph.svg.style.cursor='crosshair';
 graph.svg.addEventListener('click',e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(graph.svg.getScreenCTM().inverse());
  graph.set([(p.x-96)/67,(282-p.y)/67])
 })
};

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
function play(graph,index=0,delay=680,label='演示',step=1){
 const root=graph.svg.closest('.sketch'),panel=$('.controls',root);
 let buttons=$('.buttons',panel);
 if(!buttons){buttons=document.createElement('div');buttons.className='buttons';panel.append(buttons)}
 const btn=document.createElement('button');
 btn.textContent='▷ '+label;buttons.append(btn);
 const el=graph.inputs[index];let id;
 function stop(){if(id){clearInterval(id);id=0;btn.textContent='▷ '+label;btn.setAttribute('aria-pressed','false')}}
 function frame(){
  if(document.hidden||!root.getClientRects().length){stop();return}
  const next=Math.min(+el.max,+el.value+step);
  graph.set(graph.inputs.map((_,n)=>n===index?next:null));
  if(next>=+el.max)stop()
 }
 btn.onclick=()=>{
  if(id)return stop();
  if(+el.value>=+el.max)graph.set(graph.inputs.map((_,n)=>n===index?+el.min:null));
  btn.setAttribute('aria-pressed','true');btn.textContent='Ⅱ 暂停';
  id=setInterval(frame,delay);
 };
 panel.addEventListener('input',stop);
 root.addEventListener('pointerdown',e=>{if(e.target!==btn)stop()});
}
const arrow=(x,y,X,Y,color=ink,w=2,r=8)=>{
 const a=Math.atan2(Y-y,X-x),u=Math.cos(a)*r,v=Math.sin(a)*r;
 return seg(x,y,X,Y,color,w)+path('M'+(X-u-v*.48)+' '+(Y-v+u*.48)+'L'+X+' '+Y+'L'+(X-u+v*.48)+' '+(Y-v-u*.48),color,w)
};
const fillPath=(d,fill,opacity=1,more='')=>'<path d="'+d+'" fill="'+fill+'" opacity="'+opacity+'" '+more+'/>';
const palette=(v,from=[249,242,224],to=[40,93,88])=>'rgb('+from.map((a,i)=>Math.round(a+(to[i]-a)*clip(v,0,1))).join(',')+')';
const dashed='stroke-dasharray="5 5"';

experiments.grpo=c=>{
 diagram(c,'同一道题产生四个候选答案，按奖励计算各自的相对优势',246,[['正确答案数',0,4,1]],n=>{
  const r=N(4,i=>+(i<n)),mu=n/4,d=Math.sqrt(mu*(1-mu));
  let g=text(48,22,'候选','legend')+text(132,22,'奖励','legend')+text(305,22,'组内标准化后的优势','legend')+seg(301,35,301,230);
  for(let i=0;i<4;i++){
   const a=d?(r[i]-mu)/d:0,y=61+i*47,L=55*a;
   g+=text(48,y+5,'ABCD'[i])+rect(108,y-14,48,28,r[i]?leaf:blush,13)+text(132,y+5,r[i])+rect(301+Math.min(0,L),y-10,Math.max(1,Math.abs(L)),20,L>0?ink:clay,2)+text(301+L+(a<0?-7:7),y+5,(a>0?'+':'')+fmt(a,2),a<0?'accent':'',a<0?'end':'start');
  }
  return [g,stats(['平均奖励',fmt(mu)],['标准差',fmt(d)],['可区分',d?'是':'否',!d])]
 })
};
experiments.janus=c=>{
 let state=0;
 diagram(c,'同一张图在理解和生成训练中的两种编码路线',280,[],()=>{
  let g='';
  const mod=(x,y,w,h,t,on)=>rect(x,y,w,h,on?leaf:'#efece3',7,'stroke="'+(on?'#5d8777':'#c2c5b8')+'"')+text(x+w/2,y+h/2+5,t,on?'legend':'secondary');
  g+=mod(172,5,116,34,'同一张图',true);
  for(let i=0;i<2;i++){
   const mid=i?347:113,on=i===state,x=mid-93;
   g+=path('M230 39V51H'+mid+'V77',on?clay:line,on?2.5:1,on?'class="trail"':'');
   g+=mod(x,77,186,44,i?'VQ 量化器':'SigLIP',on);
   g+=text(mid,144,i?'离散编号 → 嵌入':'连续语义特征',on?'accent':'secondary');
   g+=seg(mid,151,mid,176,on?clay:line,on?2.5:1,on?'class="trail"':'');
   g+=seg(mid,219,mid,239,on?clay:line,on?2.5:1,on?'class="trail"':'');
   g+=mod(x,239,186,35,i?'预测图像编号':'预测文本',on);
  }
  g+=rect(20,176,420,43,ink,7)+text(230,203,'共享 Transformer','legend','middle','style="fill:#fffaf0"');
  return [g,stats(['监督位置',state?'图像序列':'回答文本'],['预测头',state?'图像头':'语言头',true]),state];
 },[['看图回答',()=>{state=0}],['学会画图',()=>{state=1}]])
};
experiments.budget=c=>{
 let stage=2;const mix=[[50,0,50],[20,30,50],[35,15,50]],pro=[[25,0,75],[20,30,50],[50,10,40]];
 diagram(c,'比较 Janus 两个版本的理解、文本和生成任务采样比例',224,[],()=>{
  let g=['多模态理解','纯文本','视觉生成'].map((v,i)=>dot(29+155*i,25,7,[ink,gold,clay][i])+text(46+155*i,30,v,'','start')).join('');
  for(let j=0;j<2;j++){
   const vals=(j?pro:mix)[stage],Y=74+j*85;let x=15;
   g+=text(15,Y-9,j?'Janus-Pro':'Janus','legend','start');
   vals.forEach((v,i)=>{if(!v)return;const w=v*4.3;
    g+=rect(x,Y,w,41,[ink,gold,clay][i],2)+text(x+w/2,Y+26,v+'%','','middle','style="fill:'+(i===1?'#182a2b':'white')+'"');x+=w});
  }
  const delta=pro[stage][0]-mix[stage][0];
  return [g,stats(['理解占比变化',(delta>0?'+':'')+delta+' 个百分点',true]),stage];
 },['接口对齐','统一预训练','指令微调'].map((t,i)=>[t,()=>{stage=i}]))
};
experiments.llava=c=>{
 let mode=0;
 diagram(c,'文字标注与真实图像为看图对话提供的信息并不相同',257,[],()=>{
  let g=rect(12,12,436,232,'#fffcf0',5);
  if(mode!==1){
   g+=rect(12,176,436,68,'#c4a379',0)+rect(69,151,157,27,ink)+rect(75,155,144,18,'#fff8e9')+rect(89,124,127,27,clay)+rect(94,129,114,16,'#f7edd9')+rect(80,96,118,28,sky)+rect(86,101,105,18,'#fffae9');
   g+=path('M340 118 Q400 93 382 137 Q371 158 344 154',ink,7)+rect(261,95,90,80,'#77958e',14)+rect(261,92,90,13,ink,6)+text(306,149,'✦','legend','middle','style="font-size:31px;fill:#ffebae"');
   if(mode===2)g+=text(229,61,'杯子旁边有几本书？','legend')+text(230,220,'三本。','legend');
   else g+=rect(65,92,165,91,'none',2,'stroke="'+clay+'" stroke-width="2" stroke-dasharray="5 3"')+rect(255,87,136,96,'none',2,'stroke="'+ink+'" stroke-width="2" stroke-dasharray="5 3"')+text(147,76,'书','accent')+text(322,72,'杯子');
  }else{
   g+=text(36,53,'图片描述','legend','start')+text(36,85,'桌上有一叠书，旁边放着杯子。','','start')+seg(37,107,416,107)+text(36,140,'物体框  [x₁, y₁, x₂, y₂]','legend','start')+text(36,176,'书堆   [65, 92, 230, 183]','','start')+text(36,207,'杯子   [255, 87, 391, 183]','','start')
  }
  return [g,stats(['可判断',mode===1?'方位可知，数量未知':mode===0?'书在左，杯子在右':'数量与方位',true]),mode]
 },['原始场景','文本教师的输入','视觉学生的输入'].map((s,i)=>[s,()=>{mode=i}]))
};

experiments.morph=c=>{
 diagram(c,'同方向但长度不同的向量具有相同的余弦相似度',260,[['方向夹角',-180,180,40,1,v=>v+'°'],['预测长度',.2,1.8,1.3,.05]],(a,s)=>{
  const co=Math.cos(a*Math.PI/180),si=Math.sin(a*Math.PI/180),x=230+61*co*s,y=130-61*si*s;
  let g=grid(32,16,396,228,33,38)+seg(26,130,434,130)+seg(230,9,230,251);
  g+=dot(230,130,61,'none','stroke="#92aaa3" stroke-dasharray="4 4" stroke-width="1.6"');
  g+=seg(230,130,291,130,ink,3)+dot(291,130,6,ink)+text(302,y>130?114:158,'目标','','start');
  g+=seg(230,130,x,y,clay,3.3)+dot(x,y,6,clay)+text(x+(co<0?-12:12),y+5,'预测','accent',co<0?'end':'start')+dot(230,130,3,ink);
  g+=curve(25,t=>[230+26*Math.cos(a*t*Math.PI/180),130-26*Math.sin(a*t*Math.PI/180)],gold,3);
  return [g,stats(['余弦损失',fmt(1-co,3),true],['L₁ 距离',fmt(Math.abs(s*co-1)+Math.abs(s*si),3)])]
 },[['方向相同',()=>[0,1.75]],['垂直',()=>[90,1]],['方向相反',()=>[180,1]]])
};
experiments.scale=c=>{
 const sizes=[2,4,8,16,32],side=244;
 function color(u,v){
  if((u-.74)**2+(v-.255)**2<.014)return [208,134,80];
  if(v>.78+.06*Math.sin(6*u))return [54,98,94];
  if(v>.48+.9*Math.abs(u-.28))return [85,137,125];
  if(v>.57+.79*Math.abs(u-.72))return [139,165,150];
  if(v>.38+.69*Math.abs(u-.45))return [178,188,157];
  return [240,226,197]
 }
 function pixel(i,j,k){
  const n=32/k;let r=0,g=0,b=0;
  for(let a=0;a<n;a++)for(let d=0;d<n;d++){
   const [R,G,B]=color((n*i+a+.5)/32,(n*j+d+.5)/32);r+=R;g+=G;b+=B
  }
  return 'rgb('+[r,g,b].map(x=>Math.round(x/(n*n))).join(',')+')'
 }
 let current=2;
 const modes=sizes.map(k=>N(k,i=>N(k,j=>rect(11+side*i/k,14+side*j/k,side/k+.2,side/k+.2,pixel(i,j,k),0,'stroke="#fff8eb42" stroke-width=".8"')).join('')).join(''));
 const graph=diagram(c,'模拟多尺度网格，同一层的所有位置一同更新',276,[['尺度',1,5,current,1,v=>sizes[v-1]+'²']],step=>{
  current=step;const k=sizes[step-1];
  let g=modes[step-1];
  sizes.forEach((size,i)=>{
   const y=35+51*i;
   if(i)g+=seg(298,y-37,298,y-13,i<step?ink:line,1.5);
   g+=dot(298,y,12,i<step?ink:'#cccdbf')+text(298,y+5,i+1,'','middle','style="fill:#fffefa"')+text(323,y+5,size+' × '+size,i+1===step?'accent':'','start');
   if(i+1===step)g+=text(440,y+5,'←','accent')
  });
  return [g,stats(['本层位置',k*k],['累计位置',sum(sizes.slice(0,step).map(x=>x*x))],['串行层数',step,true])]
 },[['上一级',()=>[Math.max(1,current-1)]],['下一级',()=>[Math.min(5,current+1)]],['从头演示',()=>{let n=1;clearInterval(c._step);if(reduce.matches)return [n];c._step=setInterval(()=>{graph.set([++n]);if(n===5)clearInterval(c._step)},660);return [1]}]]);
};

function catfigure(x,y,coat,spot=false,bow=false,scale=1){
 return '<g transform="translate('+x+' '+y+') scale('+scale+')"><path d="M-32 -8Q-37 -53 -30 -47L-11 -30Q0 -33 12 -29L31 -48Q36 -48 33 -6C44 41 -45 41 -32 -8" stroke="#855d42" stroke-width="1.6" fill="'+coat+'"/><path d="M-28 -23l-1 -16 11 12M19 -27l10 -12 -1 16" fill="#d99783"/>'+ (spot?dot(-13,-7,12,'#fcf1d7'):'')+dot(-12,-6,3.4,ink)+dot(12,-6,3.4,ink)+path('M-3 3Q0 7 3 3M0 5Q-6 13 -9 8M0 5Q6 13 9 8',ink,1.65)+path('M-20 3L-39 -1M-20 8L-40 10M20 3L39 -1M20 8L40 10','#805640',1.3)+(bow?'<path d="M-12 22L12 38V22L-12 38Z" fill="#6a8b89"/>'+dot(0,30,5,ink):'')+'</g>'
}
experiments.concept=c=>{
 const scores=[.27,.55,.63,.72,.8,.92],is=[0,0,1,0,1,1],labels='ABCDEF';
 diagram(c,'调节识别阈值，观察三只目标与三只非目标的接纳情况',242,[['识别阈值',.1,1,.7,.01]],th=>{
  let g=grid(19,45,420,124,70,31),tp=0,fp=0;
  const y=t=>169-124*t;
  for(let i=0;i<scores.length;i++){
   const x=54+70*i,v=scores[i],yes=v>=th;
   if(yes&&is[i])tp++;
   if(yes&&!is[i])fp++;
   g+=rect(x-17,y(v),34,169-y(v),is[i]?ink:'#bd815a',4,'opacity="'+(yes?1:.34)+'"')+text(x,y(v)-8,v.toFixed(2))+text(x,195,labels[i],'legend')+text(x,220,yes?'注入':'略过',yes?'accent':'secondary');
  }
  g+=seg(13,y(th),447,y(th),clay,2.4,'stroke-dasharray="5 4"')+dot(113,17,6,ink)+text(129,21,'目标','','start')+dot(255,17,6,'#bd815a')+text(271,21,'非目标','','start');
  return [g,stats(['正确注入',tp+'/3'],['误报',fp,true],['漏报',3-tp,true])]
 })
};
experiments.negative=c=>{
 let n=0;
 const animals=[['#8ca698',false,false,'不同毛色'],['#ddaa76',false,true,'同毛色、同领结'],['#ddaa76',true,false,'同一只，摘掉领结']];
 diagram(c,'分辨一只左眼带浅色斑点的猫和相似错例',228,[],()=>{
  const [coat,spot,bow,key]=animals[n];
  let g=rect(15,5,202,217,'#fff9ea',7)+rect(243,5,202,217,'#fff9ea',7);
  g+=text(116,36,'参照 · 栗子','legend')+text(344,36,'新照片','legend')+catfigure(116,123,'#ddaa76',true,true,1.35)+catfigure(344,123,coat,spot,bow,1.35);
  g+=text(116,201,'左眼浅斑，戴领结','secondary')+text(344,201,key,'accent');
  return [g,stats(['真实关系',n===2?'同一主体':'不同主体',true]),n]
 },['容易负例','困难负例','变化的正例'].map((label,i)=>[label,()=>{n=i}]))
};
experiments.pvit=c=>{
 let n=0;
 diagram(c,'示意名字在参考资料缺失和目标在场景中缺失的区别',265,[],()=>{
  let g=rect(8,6,444,83,'#fffaf0',6)+text(25,51,'参考资料','legend','start');
  g+=catfigure(168,52,'#a9b2ae',false,true,.69)+text(201,55,'小灰','','start');
  if(n!==1)g+=catfigure(320,52,'#dfae72',true,false,.69)+text(353,55,'栗子','','start');
  g+=text(230,116,'问题　栗子在什么旁边？','legend')+rect(8,135,444,125,'#d9e6db',5)+rect(8,230,444,30,'#d6c0a0');
  g+=catfigure(124,207,'#a9b2ae',false,true,1.01)+rect(35,198,46,33,clay)+rect(31,190,54,10,ink);
  if(n!==2)g+=catfigure(316,204,'#dfae72',true,false,1.07);
  g+=dot(396,205,24,clay)+path('M381 187Q413 198 408 225M376 218Q384 203 417 199','#ffefdc',2);
  return [g,stats(['回答',['在球旁边','没有介绍过栗子','画面里没有栗子'][n],true]),n]
 },['资料齐全','缺少名字','缺少目标'].map((label,i)=>[label,()=>{n=i}]))
};

experiments.lifetime=c=>{
 diagram(c,'假设性能达到同一目标，比较训练和服务成本之和的交点',254,[['调用量',0,120,55,1]],q=>{
  const X=n=>41+n*3.14,Y=v=>225-v*.63;
  let g=grid(41,34,376,190,94,38)+seg(41,28,41,225)+seg(41,225,424,225);
  g+=text(47,19,'示意成本','','start')+text(190,19,'小模型','','start')+seg(165,14,184,14,ink,3)+text(328,19,'大模型','accent','start')+seg(303,14,322,14,clay,3);
  g+=seg(41,Y(100),X(120),Y(220),ink,3)+seg(41,Y(60),X(120),Y(300),clay,3)+dot(X(40),Y(140),6,gold);
  g+=N(5,i=>text(X(30*i),246,30*i)).join('')+seg(X(q),30,X(q),225,line,1.6,'stroke-dasharray="5 4"')+dot(X(q),Y(100+q),6.4,ink)+dot(X(q),Y(60+2*q),6.4,clay);
  return [g,stats(['小模型',100+q],['大模型',60+2*q,true],['差额',Math.abs(q-40)])]
 },[['交点',()=>[40]],['小批使用',()=>[12]],['长期服务',()=>[108]]]);
};
experiments.rope=c=>{
 diagram(c,'把两个词元的向量同时旋转，内积随角度差变化',284,[['共同位移',0,24,2],['相对距离',0,12,3]],(s,gap)=>{
  const f=Math.PI/12,a=s*f,b=(s+gap)*f;
  const X=r=>230+107*Math.cos(r),Y=r=>140-107*Math.sin(r);
  let g=seg(85,140,375,140)+seg(230,11,230,269)+dot(230,140,107,'none','stroke="'+line+'"');
  g+=N(24,i=>dot(X(i*f),Y(i*f),2.5,line)).join('')+curve(48,t=>[230+45*Math.cos(a+(b-a)*t),140-45*Math.sin(a+(b-a)*t)],gold,4);
  g+=seg(230,140,X(a),Y(a),ink,3.5)+seg(230,140,X(b),Y(b),clay,3)+dot(X(a),Y(a),6,ink)+dot(X(b),Y(b),5,clay);
  g+=text(12,35,'q · '+s,'legend','start')+text(448,35,'k · '+(s+gap),'accent','end');
  return [g,stats(['夹角',gap*15+'°'],['内积',fmt(Math.cos(gap*f),3),true])]
 });
};
experiments.gqa=c=>{
 let mode=1;
 diagram(c,'八个查询头共享不同数量的键值头，计算一个批次整套缓存容量',210,[['序列长度',256,4096,2048,256],['批大小',1,8,1]],(t,b)=>{
  const count=[8,2,1][mode],X=(j,n)=>18+(j+.5)*424/n;
  let g=text(230,19,'8 个查询头','legend')+text(230,201,count+' 组键和值','legend');
  for(let i=0;i<8;i++){
   const group=Math.floor(i/(8/count)),x=X(i,8),z=X(group,count);
   g+=path('M'+x+' 66 C'+x+' 103 '+z+' 108 '+z+' 140',group%2?clay:ink,1.8)+rect(x-21,32,42,34,group%2?blush:leaf,4)+text(x,55,'Q'+(i+1))
  }
  for(let i=0;i<count;i++){const x=X(i,count);g+=rect(x-22,140,44,34,i%2?blush:leaf,5)+text(x,162,'KV')}
  const mb=2*b*32*t*count*128*2/1024**2;
  return [g,stats(['缓存',mb+' MiB',true],['相对 MHA',fmt(100*count/8,1)+'%']),mode];
 },['MHA','GQA','MQA'].map((t,i)=>[t,()=>{mode=i}]));
};
experiments.ppo=c=>{
 let A=1;
 diagram(c,'正优势和负优势下的 PPO 裁剪目标',245,[['概率比 ρ',.3,1.7,1.35,.01]],r=>{
  const X=x=>40+(x-.3)*274,Y=y=>220-110*(y+(A>0?0:1.9)),fn=x=>Math.min(A*x,A*clip(x,.8,1.2));
  let g=rect(X(.8),20,X(1.2)-X(.8),200,'#cddccb',3)+seg(40,220,431,220)+seg(40,220,40,13)
  g+=seg(40,Y(.3*A),X(1.7),Y(1.7*A),line,2,'stroke-dasharray="4 5"')+curve(142,t=>[X(.3+1.4*t),Y(fn(.3+1.4*t))],ink,3.2);
  g+=[.3,.8,1,1.2,1.7].map(t=>text(X(t),240,t)).join('')+seg(X(r),Y(fn(r)),X(r),220,clay,1.7)+dot(X(r),Y(fn(r)),7,clay);
  return [g,stats(['未裁剪',fmt(A*r)],['实际目标',fmt(fn(r)),true]),A>0?0:1]
 },[['正优势 +1',()=>{A=1}],['负优势 −1',()=>{A=-1}]])
};
experiments.bpe=c=>{
 const levels=[['b','a','n','a','n','a'],['b','an','an','a'],['b','an','ana'],['ban','ana'],['banana']];
 const desc=['ASCII 字符与字节一一对应','a + n → an','an + a → ana','b + an → ban','ban + ana → banana'];
 diagram(c,'按预设合并优先级将 banana 的字节逐步合并',211,[['合并轮次',0,4,1]],n=>{
  let s=text(230,32,'b a n a n a','legend')+text(230,191,desc[n],'accent'),x=17;
  levels[n].forEach((part,i)=>{
   const w=part.length*71;
   s+=rect(x,76,w-5,62,i%2?blush:leaf,6)+text(x+(w-5)/2,114,part,'legend');x+=w
  })
  return [s,stats(['字节数',6],['词元数',levels[n].length,true])]
 },[['上一步',([n])=>[Math.max(0,n-1)]],['下一步',([n])=>[(n+1)%5]]])
};

experiments.nash=c=>{
 const games=[[[[0,2],[3,1],[2,3]],[[1,4],[2,1],[4,1]],[[2,1],[4,4],[3,2]]],[[[0,4],[4,0],[5,3]],[[4,0],[0,4],[5,3]],[[3,5],[3,5],[6,6]]]];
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
experiments.mix=c=>{
 diagram(c,'左图是给定列方选左概率时行方两个动作的期望收益，右图是给定行方选上概率时列方的收益。',259,[['行方 p',0,1,.25,.01],['列方 q',0,1,.2,.01]],(p,q)=>{
  const fs=[[x=>2-2*x,x=>1+3*x],[x=>1+3*x,x=>2-x]],probs=[q,p],regrets=[];
  let a='';
  for(let k=0;k<2;k++){
   const X=v=>34+k*228+v*177,Y=v=>202-36*v,t=probs[k],u=probs[1-k];
   a+=grid(X(0),58,177,144,44.25,36)+text(X(.5),22,k?'列方收益':'行方收益','legend');
   a+=text(X(.5),247,(k?'p':'q')+' = '+fmt(t,2),'accent')+text(X(0)-9,Y(4)+5,4,'secondary','end')+text(X(0),222,0)+text(X(1),222,1);
   a+=seg(X(t),50,X(t),202,ink,1.4,dashed);
   const values=fs[k].map((f,j)=>{
    const color=j?clay:ink;
    a+=seg(X(0),Y(f(0)),X(1),Y(f(1)),color,2.4)+dot(X(t),Y(f(t)),5.2,color)+text(X(.24+.53*j),44,['UD','LR'][k][j]+' '+fmt(f(t),2),j?'accent':'');
    return f(t)
   });
   regrets.push(Math.max(...values)-values[0]*u-values[1]*(1-u))
  }
  return [a,stats(['行方偏离增益',fmt(regrets[0],3)],['列方偏离增益',fmt(regrets[1],3)],['状态',Math.max(...regrets)<1e-7?'均衡':'可改进',true])]
 },[['双方无差异',()=>[.25,.2]],['只改 p',()=>[.8,.2]],['只改 q',()=>[.25,.7]]])
};
experiments.support=c=>{
 const rows=[[0,6,2,4],[4,2,1,6]],cols=[[2,1,3,6],[3,6,2,1]],names='ABCD',colors=[ink,clay,'#567faf','#896ca3'];
 const sub=['AB','AC','AD','BC','BD','CD'];let mode=0;
 diagram(c,'四条收益线分别表示列方的四个纯行动。给定行方混合比例，只有最高的那些列可能进入支撑集。',296,[],()=>{
  const [i,j]=sub[mode].split('').map(v=>names.indexOf(v)),incr=k=>cols[0][k]-cols[1][k],diff=k=>rows[0][k]-rows[1][k];
  const p=(cols[1][j]-cols[1][i])/(incr(i)-incr(j)),q=-diff(j)/(diff(i)-diff(j)),val=(k,t)=>cols[1][k]+incr(k)*t;
  const X=t=>40+t*284,Y=v=>251-34*v,V=val(i,p),best=Math.max(...N(4,k=>val(k,p)));
  let a=grid(40,47,284,204,71,34)+seg(X(p),40,X(p),251,line,1.6,dashed)+text(40,23,'列方收益','','start')+text(371,23,'p = '+fmt(p,3),'accent');
  for(let k=0;k<4;k++){
   const on=[i,j].includes(k);
   a+=seg(X(0),Y(val(k,0)),X(1),Y(val(k,1)),colors[k],on?3.1:1.9,on?'':dashed);
   a+=dot(X(p),Y(val(k,p)),4.7,colors[k])+dot(351,72+48*k,5,colors[k])+text(364,77+48*k,names[k]+'  '+fmt(val(k,p),2),Math.abs(val(k,p)-best)<.0001?'accent':'','start')
  }
  a+=dot(X(p),Y(V),10,'none','stroke="'+ink+'" stroke-width="1.8"');
  for(let i=0;i<=6;i+=2)a+=text(24,Y(i)+5,i);
  a+=text(40,275,0)+text(324,275,1)+text(186,283,'行方选择 U 的概率');
  return [a,stats([names[i]+' 的概率',fmt(q,3)], [names[j]+' 的概率',fmt(1-q,3)],['检验',q<=0||q>=1?'概率越界':best>V+.0001?'存在更优列':'均衡',true]),mode]
 },sub.map((s,i)=>[s,()=>{mode=i}]))
};
experiments.labels=c=>{
 let left=1,right=2;
 const pts=[[0,0],[1/3,0],[1/4,1/4],[0,1/3]];
 const sets=[[[1,2],[2,4],[3,4],[1,3]],[[3,4],[4,1],[1,2],[3,2]]];
 const graph=diagram(c,'两组缩放后的最佳回应多面体。点选两侧的顶点，合并紧约束的标签。',248,[['左顶点',1,4,2],['右顶点',1,4,3]],(l,r)=>{
  left=l-1;right=r-1;
  let a='';
  for(let j=0;j<2;j++){
   const X=v=>35+225*j+v*439,Y=v=>192-439*v,act=j?right:left;
   a+=text(X(.17),22,j?'Q · 列策略':'P · 行策略','legend')+arrow(X(0),Y(0),X(.395),Y(0))+arrow(X(0),Y(0),X(0),Y(.37));
   const d=pts.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join('')+'Z';
   a+=fillPath(d,leaf,.75)+path(d,ink,1.75);
   pts.forEach(([u,v],i)=>{a+=dot(X(u),Y(v),i===act?8:5,i===act?clay:ink)+text(X(u)+[-14,1,16,16][i],Y(v)+[8,21,-4,0][i],i+1,'legend')});
   a+=text(X(.17),239,'标签  '+sets[j][act].join('、'),'accent')
  }
  const unique=new Set([...sets[0][left],...sets[1][right]]),ok=unique.size===4&&left&&right;
  return [a,stats(['覆盖标签',unique.size+' / 4'],['结果',ok?'均衡':(!left&&!right?'平凡原点':'未全标号'),true])]
 },[['原点',()=>[1,1]],['试两个轴端',()=>[2,4]],['取两个折点',()=>[3,3]]]);
 pointOn(graph,(x,y)=>{let k=+(x>226),ds=pts.map(([u,v])=>Math.hypot(x-(35+225*k+u*439),y-(192-v*439))),n=1+ds.indexOf(Math.min(...ds));return k?[null,n]:[n,null]},false)
};

experiments.bargainTree=c=>{
 const model=diagram(c,'完全信息扩展式博弈。沿着终点向上计算各参与人的最优行动。',290,[['归纳层数',0,3,0]],n=>{
  const pts=[[230,31],[150,109],[371,109],[75,187],[222,187],[326,187],[414,187],[35,257],[114,257],[182,257],[261,257]];
  const pay=['3, 2','3, 2','2, 3','3, 2','4, 1','2, 3','5, 1','2, 1','3, 2','2, 3','4, 1'],own=['甲','乙','乙','甲','甲'],best=[1,3,5,8,10],steps=[3,2,2,1,1];
  let a='';
  for(let i=1;i<pts.length;i++){
   let par=Math.floor((i-1)/2),[X,Y]=pts[i],[u,v]=pts[par],on=steps[par]<=n&&best[par]===i;
   a+=seg(u,v,X,Y,on?clay:line,on?3.5:1.6);
   a+=text((u+X)/2+(i%2?-14:14),(v+Y)/2+2,(i%2?'L':'R')+['','′','′','″','″'][par],on?'accent':'secondary')
  }
  pts.forEach(([x,y],i)=>{
   const solved=i>4||n>=steps[i];
   a+=rect(x-29,y-17,58,34,solved?i>4?'#fffaf1':blush:own[i]==='甲'?sky:leaf,16,'stroke="#97a997"')+text(x,y+6,solved?pay[i]:own[i],'legend')
  });
  return [a,stats(['当前',['从底层开始','甲比较第一个数','乙比较第二个数','甲选择左支'][n]],['根节点',n===3?'(3, 2)':'待定',true])]
 },[['回到叶子',()=>[0]],['展开答案',()=>[3]]]);
 play(model,0,1350,'逆向归纳')
};
experiments.infoSet=c=>{
 let knows=0;
 diagram(c,'三个人依次二选一。第三人行动时哪些节点无法区分，取决于知道谁的选择。',272,[],()=>{
  let a='';
  for(let i=0;i<2;i++){
   const x=120+220*i;
   a+=seg(230,32,x,102)+text((x+230)/2+(i?13:-13),61,i?'R':'L');
   for(let j=0;j<2;j++){
    const v=65+110*(2*i+j);
    a+=seg(x,102,v,184)+text((x+v)/2+(j?15:-15),139,j?'R′':'L′');
    a+=seg(v,184,v-23,239)+seg(v,184,v+23,239)+text(v,263,(i?'R':'L')+(j?'R′':'L′'),'secondary')
   }
  }
  for(const [i,j] of (knows?[[0,2],[1,3]]:[[0,1],[2,3]])){
   const y=knows&&i===1?228:131;
   a+=path('M'+(65+110*i)+' 184Q'+(65+55*(i+j))+' '+y+' '+(65+110*j)+' 184',i===0?clay:ink,2.7,dashed)
  }
  a+=dot(230,32,20,sky)+text(230,38,'甲','legend');
  for(let i=0;i<2;i++)a+=dot(120+220*i,102,20,leaf)+text(120+220*i,108,'乙','legend');
  for(let k=0;k<4;k++)a+=dot(65+110*k,184,19,(knows?k%2:k>1)?leaf:blush)+text(65+110*k,190,'丙','legend');
  return [a,stats(['丙可区分',knows?'乙的选择':'甲的选择',true],['信息集数',2],['丙的纯策略数',4]),knows]
 },[['知道甲',()=>{knows=0}],['知道乙',()=>{knows=1}]])
};
experiments.bayesNash=c=>{
 const model=diagram(c,'对手采用强型出 U、弱型出 D 的计划时，先验概率如何影响甲的两个行动收益。',270,[['强型概率 p',0,1,.65,.01]],p=>{
  const x=u=>55+356*u,y=v=>98-34*v;
  const u=2-6*p,d=-2*p;
  let a=grid(55,30,356,204,89,34)+seg(55,98,411,98)+seg(x(.5),30,x(.5),234,ink,1.5,dashed);
  a+=seg(x(0),y(2),x(1),y(-4),ink,2.7)+seg(x(0),y(0),x(1),y(-2),clay,2.7);
  a+=text(88,18,'甲选 U','legend')+text(329,18,'甲选 D','accent')+text(233,18,'p = 0.5','secondary');
  a+=seg(x(p),30,x(p),234,gold,2)+dot(x(p),y(u),5.4,ink)+dot(x(p),y(d),5.4,clay);
  for(let i=0;i<=4;i++)a+=text(x(i/4),258,i/4);
  for(let i=-4;i<=2;i+=2)a+=text(35,y(i)+5,i);
  return [a,stats(['U',fmt(u)],['D',fmt(d)],['最佳回应',Math.abs(u-d)<1e-8?'都可以':u>d?'U':'D',true])]
 },[['弱型居多',()=>[.2]],['临界点',()=>[.5]],['强型居多',()=>[.8]]])
};
experiments.core=c=>{
 const v=[[230,21],[75,266],[385,266]];
 const pt=p=>[sum(p.map((u,i)=>v[i][0]*u)),sum(p.map((u,i)=>v[i][1]*u))];
 const outline=a=>a.map((p,i)=>(i?'L':'M')+pt(p).join(' ')).join('')+'Z';
 let p=[.33,.33,.34];
 const model=diagram(c,'三名玩家的分配单纯形，绿区表示三个两人联盟都不愿退出的分配。拖动橙点可选择不同分配。',304,[['两人价值 α',0,1,.55,.001,v=>Math.abs(v-2/3)<.0005?'2/3':fmt(v,3)]],value=>{
  const a=Math.abs(value-2/3)<.0005?2/3:value,limit=1-a;
  let poly=[[1,0,0],[0,1,0],[0,0,1]];
  const outside=p=>p>limit+1e-8;
  for(let i=0;i<3;i++){
   const q=[];
   poly.forEach((u,j)=>{
    const z=poly[(j+1)%poly.length];
    if(!outside(u[i]))q.push(u);
    if(outside(u[i])!==outside(z[i])){
     const r=(limit-u[i])/(z[i]-u[i]);q.push(u.map((w,k)=>w+r*(z[k]-w)))
    }
   });
   poly=q
  }
  const tri=outline([[1,0,0],[0,1,0],[0,0,1]]);
  let g=fillPath(tri,blush,.4)+path(tri,line,1.6);
  if(poly.length){
   const d=outline(poly);
   g+=fillPath(d,'#84b5a1',.81)+path(d,ink,2)
  }
  for(let k=0;k<3;k++){
   const u=N(3,j=>+(j===k)),b=N(3,j=>j===k?limit:j===(k+1)%3?a:0),z=N(3,j=>j===k?limit:j===(k+2)%3?a:0);
   g+=seg(...pt(b),...pt(z),ink,1.5,dashed)+text(v[k][0],v[k][1]+(k===0?-9:24),['甲','乙','丙'][k],'legend')
  }
  g+=dot(...pt(p),7,clay,'stroke="white" stroke-width="2"');
  const blocked=p.map((x,i)=>outside(x)?['乙丙','甲丙','甲乙'][i]:'').filter(Boolean);
  return [g,stats(['分配',p.map(z=>fmt(z,2)).join(' / ')],['核',a>2/3?'空':a===2/3?'一个点':'非空'],['能阻挡',blocked.join('、')||'无',true])]
 },[['平分',()=>{p=[1/3,1/3,1/3]}],['偏向甲',()=>{p=[.7,.2,.1]}],['临界值',()=>{p=[1/3,1/3,1/3];return [.667]}],['核为空',()=>[.8]]]);
 pointOn(model,(x,y)=>{
  const a=clip((266-y)/245,0,1),b=clip((385-155*a-x)/310,0,1-a);
  p=[a,b,1-a-b];return []
 })
};
experiments.shapley=c=>{
 const orders=['123','132','213','231','312','321'],people=['厂主','工程师','工人'];
 const value=s=>s.length===3?6:s.includes('1')&&s.includes('2')?3:0;
 const gains=orders.map(s=>people.map((_,i)=>{const n=s.indexOf(''+(i+1));return value(s.slice(0,n+1))-value(s.slice(0,n))}));
 const model=diagram(c,'依次列出六种加入次序，计算三人的边际贡献，再求各列平均。',304,[['已看顺序',1,6,1]],n=>{
  let a=text(82,26,'加入顺序','legend')+people.map((v,i)=>text(206+99*i,26,v,'legend')).join('');
  orders.forEach((s,i)=>{
   const y=56+37*i;
   if(i+1===n)a+=rect(12,y-20,436,34,'#f4dcb9');
   a+=text(82,y+4,s.split('').map(x=>["厂","师","工"][x-1]).join(' → '),i===n-1?'accent':'');
   gains[i].forEach((z,j)=>{a+=text(206+99*j,y+4,i<n?z:'·',z&&i<n?'legend':'secondary')})
  });
  const av=people.map((_,j)=>avg(gains.slice(0,n).map(v=>v[j])));
  a+=seg(12,261,448,261)+text(82,287,'当前均值','legend')+av.map((v,i)=>text(206+99*i,287,fmt(v,2),'accent')).join('');
  return [a,stats(['边际总和','6 万元'],['进度',n===6?'全部次序':n+' / 6',true])]
 },[['从第一种开始',()=>[1]],['看夏普利值',()=>[6]]]);
 play(model,0,980,'换次序')
};

experiments.discount=c=>{
 const rewards=[0,-1,2,0,5];
 const graph=diagram(c,'同一条轨迹上的原始奖励与折扣贡献，可改变开始观察的时刻。',260,[['折扣 γ',0,1,.9,.01],['起点 t',0,4,0]],(d,t)=>{
  let g=seg(32,197,435,197);
  rewards.forEach((r,i)=>{
   const x=63+83*i,v=i<t?0:r*d**(i-t);
   g+=text(x,20,'R'+(i+1)+' = '+r,i<t?'secondary':'')+rect(x-22,197-24*Math.max(0,r),44,Math.abs(r)*24,'#d0d8ca')+rect(x-14,197-24*Math.max(v,0),28,Math.abs(v)*24,r<0?clay:ink);
   g+=text(x,184-Math.max(0,r)*24,i<t?'—':fmt(v,3),i<t?'secondary':'accent')+dot(x,241,5,i===t?clay:i<t?line:ink)
  });
  return [g,stats(['剩余步数',5-t],['折扣回报 G',fmt(sum(rewards.slice(t).map((r,i)=>r*d**i)),4),true])]
 },[['只看下一步',()=>[0,0]],['向后看',()=>[.9,0]],['不折扣',()=>[1,0]]]);
 play(graph,1,1100,'沿轨迹移动')
};
experiments.qrooms=c=>{
 const rooms=[[66,216],[205,40],[66,126],[205,126],[205,216],[369,125]];
 const paths=[[1,5],[3,1],[2,3],[4,5],[0,4],[3,4],[5,5]];
 const model=diagram(c,'六个房间的 Q 表更新。连接代表可选转移，只有进入房间 5 的行动给出 100 分。',267,[['已更新',0,7,2],['折扣 γ',.1,.95,.8,.05]],(n,d)=>{
  const links=[[0,4],[1,3],[1,5],[2,3],[3,4],[4,5],[5,5]];
  let g='',q=N(6,()=>N(6,()=>0));
  for(const [u,v] of links)g+=u!==v?seg(...rooms[u],...rooms[v],line,2.5):path('M367 99C360 29 447 45 396 120',line,2);
  for(let i=0;i<n;i++){
   const [u,v]=paths[i],r=v===5?100:0;
   q[u][v]=r+d*Math.max(...q[v]);
   const [x,y]=rooms[u],[X,Y]=rooms[v],dx=X-x,dy=Y-y,D=Math.hypot(dx,dy)||1;
   g+=u!==v?arrow(x+dx*23/D,y+dy*23/D,X-dx*24/D,Y-dy*24/D,i===n-1?clay:ink,3):path('M367 99C360 29 447 45 396 120',clay,3);
   const shift=[[8,-15],[28,4],[0,-11],[9,21],[0,-11],[28,3],[48,-86]][i];
   g+=text((x+X)/2+shift[0],(y+Y)/2+shift[1],Number(q[u][v].toFixed(2)),i===n-1?'accent':'')
  }
  rooms.forEach(([x,y],i)=>{g+=dot(x,y,22,i===5?blush:leaf)+text(x,y+6,i,'legend')});
  const [u,v]=paths[n-1]||[0,0];
  return [g,stats(['本步',n?u+' → '+v:'尚未更新'],['即时奖',n&&v===5?100:0],['新 Q',fmt(q[u][v],2),true])]
 },[['全零开始',()=>[0,.8]],['两次更新',()=>[2,.8]],['允许自环',()=>[7,.8]]]);
 play(model,0,960,'逐边更新')
};
experiments.gae=c=>{
 const graph=diagram(c,'三步轨迹上的时序差分误差和逐步衰减的 GAE 权重，颜色条表示每一项的有符号贡献。',257,[['折扣 γ',.1,1,.9,.01],['混合 λ',0,1,.8,.01]],(d,l)=>{
  const v=[2,2,1,0],r=[1,0,3],e=r.map((z,i)=>z+d*v[i+1]-v[i]),a=e.map((z,i)=>z*(d*l)**i);
  let g=text(62,24,'时刻','legend')+text(152,24,'误差 δ','legend')+text(248,24,'权重','legend')+text(370,24,'贡献','legend');
  a.forEach((z,i)=>{
   const y=68+67*i;
   g+=rect(12,y-25,436,53,i%2?'#fff9e99f':'#d7e2d944')+text(62,y+5,'t + '+i)+text(152,y+5,fmt(e[i],2))+text(248,y+5,fmt((d*l)**i,3));
   g+=seg(367,y-20,367,y+20,line)+rect(367+Math.min(z,0)*34,y-7,Math.abs(z)*34,14,z<0?clay:ink,1)+text(367,y+27,fmt(z,3),z<0?'accent':'')
  });
  return [g,stats(['优势估计',fmt(sum(a),4),true],['加回 V 后',fmt(v[0]+sum(a),4)])]
 },[['单步 TD',()=>[.9,0]],['折中',()=>[.9,.8]],['整段回报',()=>[.9,1]]]);
};
experiments.pickQ=c=>{
 let double=false;
 const graph=diagram(c,'比较同一份后继状态中，在线网络与目标网络对三个动作的不同估计。',248,[['在线 Q(B)',1,9,6,.1],['目标 Q(A)',1,9,8,.1]],(b,a)=>{
  const v=[[5,b,3],[a,4,2]],h=+!double,idx=v[h].indexOf(Math.max(...v[h]));
  let g='';
  for(let j=0;j<2;j++){
   const off=j*224;
   g+=text(120+off,19,['在线网络','目标网络'][j],'legend')+seg(off+26,202,off+212,202);
   v[j].forEach((z,i)=>{
    const x=56+off+i*65;
    g+=rect(x-19,202-16*z,38,16*z,j===1&&i===idx?clay:j===h&&i===idx?ink:leaf,4)+text(x,192-16*z,z)+text(x,225,'ABC'[i],i===idx?'accent':'')
   })
  }
  return [g,stats(['选中的动作','ABC'[idx]],['评估',v[1][idx]],['目标',fmt(1+.9*v[1][idx]),true]),+double]
 },[['DQN',()=>{double=false}],['Double DQN',()=>{double=true}],['恢复算例',()=>[6,8]]]);
};
experiments.baseVar=c=>{
 const model=diagram(c,'两个动作的回报不同。调整基线后两种采样梯度朝同一均值靠拢，均值不变，方差变化。',226,[['基线 b',0,6,0,.05],['选 A 概率',.05,.95,.5,.05]],(b,p)=>{
  const a=(1-p)*(5-b),z=-p*(1-b),m=p*a+(1-p)*z,s=p*(a-m)**2+(1-p)*(z-m)**2;
  const X=v=>230+35*v;
  let g=seg(42,192,418,192)+seg(230,19,230,196,line,1.3,dashed);
  for(let i=-5;i<=5;i++)g+=text(X(i),215,i);
  [a,z,m].forEach((v,i)=>{
   const y=44+i*58;
   g+=text(10,y-17,['抽到 A','抽到 B','平均'][i],'','start')+rect(X(Math.min(v,0)),y-7,Math.abs(v*35),14,[ink,gold,clay][i])+dot(X(v),y,4,[ink,gold,clay][i])+text(X(v),y-14,fmt(v,2),'legend')
  });
  return [g,stats(['平均梯度',fmt(m,3)],['方差',fmt(s,4),true])]
 },[['不减基线',()=>[0,.5]],['减状态价值',([,p])=>[1+4*p]],['该例最小方差',([,p])=>[5-4*p]]]);
};
experiments.dpo=c=>{
 diagram(c,'比较模型与参考策略给两份回答的概率，展示相对对数胜算和偏好损失的变化。',224,[['模型偏好',.01,.99,.7,.01],['参考偏好',.01,.99,.5,.01],['系数 β',.1,3,1,.1]],(p,q,b)=>{
  const m=b*(Math.log(p/(1-p))-Math.log(q/(1-q))),loss=Math.log1p(Math.exp(-m)),prob=1/(1+Math.exp(-m));
  let g=dot(104,17,5,ink)+text(117,22,'偏好答案','','start')+dot(286,17,5,clay)+text(299,22,'另一答案','accent','start');
  [p,q].forEach((v,i)=>{
   const y=49+i*72;
   g+=text(74,y+23,i?'参考':'模型','','end')+rect(97,y,335*v,34,ink)+rect(97+335*v,y,335*(1-v),34,clay)+text(99,y+55,fmt(100*v,0)+'%','','start')+text(429,y+55,fmt(100*(1-v),0)+'%','accent','end')
  });
  g+=text(230,213,'β × 对数胜算差 = '+fmt(m,3),'legend');
  return [g,stats(['预测偏好率',fmt(100*prob,2)+'%'],['损失',fmt(loss,4),true])]
 },[['与参考相同',()=>[.7,.7,1]],['超过参考',()=>[.7,.4,1]],['仍比参考弱',()=>[.7,.9,1]]])
};

experiments.labelPool=c=>{
 const p=[.98,.43,.72,.09,.53,.61,.06,.96,.22,.84,.48,.99];
 let reveal=false;
 const graph=diagram(c,'十二个未标记样本的模型判断。高置信的候选伪标签与靠近决策边界的人工标注候选分开标记。',254,[['伪标签门槛',.65,.99,.9,.01],['人工预算',1,4,3]],(threshold,k)=>{
  const order=N(p.length,i=>i).sort((i,j)=>Math.abs(p[i]-.5)-Math.abs(p[j]-.5)),targets=[1,1,0,0,1,0,0,0,0,1,1,1];
  let g='',np=0,err=0;
  p.forEach((v,i)=>{
   const x=16+73*(i%6),y=12+104*Math.floor(i/6),ask=order.indexOf(i)<k,auto=!ask&&Math.max(v,1-v)+1e-9>=threshold,wrong=+(v>.5)!==targets[i];
   if(auto){np++;if(wrong)err++}
   g+=rect(x,y,64,93,auto?leaf:ask?blush:'#fffaf1',6);
   g+=text(x+32,y+21,String.fromCharCode(i+65),'legend')+text(x+32,y+44,fmt(v))+seg(x+9,y+56,x+55,y+56,line,2)+dot(x+9+v*46,y+56,4,ink);
   g+=text(x+32,y+82,reveal?(targets[i]?'有猫':'无猫'):ask?'问人':auto?(v>.5?'拟为 1':'拟为 0'):'暂留',reveal&&wrong&&auto?'accent':'')
  });
  g+=dot(83,237,6,clay)+text(96,242,'人工','','start')+dot(218,237,6,ink)+text(231,242,'伪标签候选','','start');
  return [g,stats(['送标',k],['候选',np],['候选中错标',reveal?err:'待核对',true]),+reveal]
 },[['模型预测',()=>{reveal=false}],['揭开真值',()=>{reveal=true}],['初始预算',()=>{reveal=false;return [.9,3]}]])
};
experiments.earlyStop=c=>{
 const train=i=>.05+.83*Math.exp(-i/11),valid=i=>train(i)+.06+.00035*(i-10)**2;
 const k=N(51,i=>i).reduce((a,b)=>valid(a)<valid(b)?a:b);
 const graph=diagram(c,'训练误差持续下降，验证误差随后反弹。只用验证集选择模型复杂度。',262,[['训练轮数',0,50,37]],n=>{
  const X=i=>43+i*7.7,Y=v=>213-v*181;
  let g=grid(43,32,385,181,77,45)+seg(43,213,428,213)+text(42,19,'误差','','start')+text(288,18,'验证','accent')+text(394,18,'训练','','end');
  for(let j=0;j<=50;j+=10)g+=text(X(j),237,j);
  g+=seg(X(k),30,X(k),213,line,1.6,dashed)+text(X(k),20,'最低点','secondary');
  [train,valid].forEach((v,i)=>{g+=curve(101,t=>[X(t*50),Y(v(t*50))],i?clay:ink,2.6)+dot(X(n),Y(v(n)),5.6,i?clay:ink)});
  return [g,stats(['训练',fmt(train(n),3)],['验证',fmt(valid(n),3),true],['差距',fmt(valid(n)-train(n),3)])]
 },[['欠拟合',()=>[4]],['验证最优',()=>[k]],['继续训练',()=>[48]]]);
 play(graph,0,175,'观察训练')
};
experiments.cleanData=c=>{
 const base=[1,2,2.5,3,4],med=a=>{let b=[...a].sort((u,v)=>u-v);return(b[2]+b[3])/2};
 const graph=diagram(c,'五笔普通借阅时长，一笔可调整的极端值，以及待补的第七笔。对比均值与中位数。',219,[['第六笔',4,48,24,.5,v=>v+' 天']],x=>{
   const a=base.concat([x]),m=avg(a),h=med(a),X=v=>38+v*8;
   let g=seg(38,125,422,125);
   for(let k=0;k<=48;k+=6)g+=seg(X(k),125,X(k),132)+text(X(k),154,k);
   g+=a.map((v,i)=>dot(X(v),108-14*(i%3),5.5,i>=5?clay:ink)).join('');
   g+=seg(X(m),30,X(m),125,clay,2,dashed)+text(X(m)+10,35,'均值 '+fmt(m),'accent','start')+seg(X(h),123,X(h),188,ink,2,dashed)+text(X(h)+10,193,'中位数 '+fmt(h),'','start');
   return [g,stats(['均值补全',fmt(m,2),true],['中位数补全',fmt(h,2)])]
 },[['短时借阅',()=>[4]],['一次超长借阅',()=>[48]]])
};

experiments.gand=c=>{
 const graph=diagram(c,'在同一位置固定真实与生成的密度，观察判别器对数似然及最优判别概率。',256,[['真实密度',.1,1,.8,.1],['生成密度',.1,1,.2,.1],['判真概率',.01,.99,.5,.01]],(a,b,q)=>{
  const f=p=>a*Math.log(p)+b*Math.log1p(-p),X=p=>34+p*391,Y=v=>30-40*v,opt=a/(a+b);
  let g=grid(34,30,391,185,97.75,37)+seg(34,30,425,30)+text(34,17,'局部目标','','start')+text(425,17,'判真概率 →','accent','end');
  g+=curve(200,t=>[X(.01+.98*t),Y(f(.01+.98*t))],ink,2.7)+seg(X(opt),30,X(opt),215,line,1.5,dashed)+dot(X(opt),Y(f(opt)),6,ink)+dot(X(q),Y(f(q)),5,clay);
  for(let i=0;i<=4;i++)g+=text(X(i/4),241,i/4);
  return [g,stats(['最优 D',fmt(opt,3)],['当前目标',fmt(f(q),3)],['离最优还差',fmt(f(opt)-f(q),3),true])]
 },[['推到最优',([a,b])=>[null,null,a/(a+b)]],['两边相同',()=>[.5,.5,.5]],['假样本更多',()=>[.2,.8,.5]]])
};
experiments.context=c=>{
 const words=['那','只','橘','猫','打','了','盹'],modes=['CBOW','Skip-gram','GPT','BERT'];let mode=0;
 const g=diagram(c,'同一句话切换四种预测任务。绿色是已知上下文，橙色是预测目标，灰色不参与这次预测。',183,[['中心位置',2,6,4]],i=>{
  const mid=i-1,x=t=>42+63*t;
  const target=t=>mode===1?Math.abs(t-mid)===1:t===mid,given=t=>[Math.abs(t-mid)===1,t===mid,t<mid,t!==mid][mode];
  let a='';
  words.forEach((s,j)=>{
   const on=target(j),v=given(j);
   if((mode===1?on:v)&&j!==mid){
    const start=mode===1?mid:j,end=mode===1?j:mid,Y=72-Math.min(60,18*Math.abs(end-start));
    a+=path('M'+x(start)+' 94Q'+x(start)+' '+Y+' '+(x(start)+x(end))/2+' '+Y+'T'+x(end)+' 88',ink,1.8)+arrow(x(end),84,x(end),91,ink,1.8,6)
   }
   a+=rect(x(j)-25,94,50,47,on?blush:v?leaf:'#e5e4db',6)+text(x(j),124,on&&mode===3?'?':s,'legend')
  });
  a+=dot(118,166,5,ink)+text(132,171,'已知','','start')+dot(262,166,5,clay)+text(276,171,'预测目标','','start');
  return [a,stats(['已知',words.filter((_,j)=>given(j)).join('')],['目标',words.filter((_,j)=>target(j)).join('、'),true]),mode]
 },modes.map((s,i)=>[s,()=>{mode=i}]));
 pointOn(g,x=>[1+Math.round((x-42)/63)],false)
};

experiments.nms=c=>{
 const m=diagram(c,'同类的两只候选框。绿色框分数较高，橙色框移动后交并比改变。',267,[['横移',-60,185,30,1],['纵移',-40,40,10,1],['NMS 阈值',.1,.95,.5,.01]],(dx,dy,t)=>{
  const w=155,h=118,i=Math.max(0,w-Math.abs(dx))*Math.max(0,h-Math.abs(dy)),union=2*w*h-i,r=i/union;
  let g=grid(17,35,427,203,20,20),X=88,Y=76;
  g+=rect(X,Y,w,h,leaf,0,'opacity=".55"')+rect(X+dx,Y+dy,w,h,blush,0,'opacity=".52"');
  if(i)g+=rect(Math.max(X,X+dx),Math.max(Y,Y+dy),w-Math.abs(dx),h-Math.abs(dy),'#7c9385',1);
  g+=rect(X,Y,w,h,'none',0,'stroke="'+ink+'" stroke-width="2.8"')+rect(X+dx,Y+dy,w,h,'none',0,'stroke="'+clay+'" stroke-width="2.8" '+(r>t?dashed:''));
  g+=dot(33,18,5,ink)+text(47,23,'A  ·  0.94','','start')+dot(320,18,5,clay)+text(334,23,'B  ·  0.81','accent','start');
  g+=text(122,259,'交集 '+i)+text(325,259,'并集 '+union);
  return [g,stats(['IoU',fmt(r,3)],['结果',r>t?'抑制 B':'都保留',true])]
 },[['同一位置',()=>[0,0,.5]],['靠得很近',()=>[30,10,.5]],['分开',()=>[161,0,.5]]]);
 pointOn(m,(x,y)=>[x-165.5,y-135])
};
experiments.pose=c=>{
 let mode=0;
 const g=diagram(c,'两组关节分别归属于两个不同的人，移动人物靠近时，比较先找人框和先连接关节。',280,[['间距',25,185,115]],d=>{
  let a='';
  const bones=[[0,1],[1,2],[2,3],[1,4],[4,5],[1,6],[6,7],[7,8],[6,9],[9,10]];
  for(let j=0;j<2;j++){
   const dir=j?-1:1,x=230-dir*d/2,y=42+24*j;
   const k=[[0,0],[0,38],[-32,67],[-42,32],[44,62],[66,38],[0,97],[-28,137],[-39,181],[19,142],[42,181]].map(([u,v])=>[x+u*dir,y+v]);
   const col=j?clay:ink;
   if(mode===0)a+=rect(x-(dir>0?57:79),y-27,136,221,'none',5,'stroke="'+col+'" stroke-width="2" '+dashed);
   if(mode!==1){a+=dot(x,y,18,j?blush:leaf);bones.forEach(([u,v])=>{a+=seg(...k[u],...k[v],col,3.8)})}
   k.forEach(pt=>{a+=dot(...pt,5,mode===1?ink:col,'stroke="#fffaf0" stroke-width="1.4"')})
  }
  a+=text(230,275,['先框出每个人，再分别定位关节','先检测所有人的关键点','根据连接线索组织成实例'][mode],'secondary');
  return [a,stats(['主要难点',['漏掉整个人','同类关节如何配对','遮挡与交叉'][mode],true]),mode]
 },['自顶向下','只找关节','自底向上'].map((s,i)=>[s,()=>{mode=i}]))
};

experiments.pinhole=c=>{
 function tree(X,y,h,a){
  const u=h/100;
  return '<g transform="translate('+X+' '+y+') scale('+u+')" opacity="'+a+'">'+rect(-3,-57,6,57,'#885f42',1)+fillPath('M0 -100 Q21 -91 25 -71 Q44 -45 25 -37 Q13 -27 0 -33 Q-28 -26 -32 -48 Q-35 -60 -20 -71 Q-17 -92 0 -100','#619284',.8)+dot(-6,-65,20,'#97b292','opacity=".8"')+path('M0 -30L0 -76 M0 -44l-17 -14M0 -57l15 -11','#614c39',2)+dot(11,-79,4,clay)+dot(-13,-54,4,clay)+'</g>'
 }
 const model=diagram(c,'虚拟成像平面截取连接树和光心的光束，树的投影长度随距离改变',236,[['物距 Z',3,11,6,.1,v=>v+' m'],['像素焦距',150,750,420,5,v=>v+' px']],(z,f)=>{
  const x=46+34*z,xi=46+34*f/300,h=34*3,hi=h*f/(300*z),y=164;
  let g=grid(46,28,374,170,34,34)+arrow(24,y,441,y,ink,1.8)+text(445,y+20,'Z')+tree(x,y,h,.98);
  g+=fillPath('M46 '+y+'L'+x+' '+(y-h)+'V'+y+'Z',gold,.1)+seg(46,y,x,y-h,clay,1.8,'class="trail"')+dot(46,y,5.5,ink)+text(40,y+25,'光心');
  g+=seg(xi,38,xi,186,sky,5)+text(xi,23,'像平面','secondary')+tree(xi,y,hi,.78)+dot(xi,y-hi,4,clay)+dot(x,y-h,4,clay);
  g+=seg(46,211,x,211,line,1.6)+seg(46,206,46,216)+seg(x,206,x,216)+rect((46+x)/2-25,199,50,23,'#f4f2e7')+text((46+x)/2,216,z+' m','legend');
  return [g,stats(['树高','3 m'],['像高',fmt(3*f/z,1)+' px',true],['每米',fmt(f/z,1)+' px'])];
 },[['近处',()=>[3,300]],['退后一倍',()=>[6,300]],['拉近镜头',()=>[6,600]]]);
 pointOn(model,x=>[(x-46)/34,null])
};
experiments.radial=c=>{
 diagram(c,'同心方格随一阶径向畸变参数变化，越靠画面边缘偏移越大',294,[['系数 k₁',-.15,.18,-.11,.01]],k=>{
  const pos=(x,y)=>[230+98*x*(1+k*(x*x+y*y)),147+98*y*(1+k*(x*x+y*y))];
  let g=grid(132,49,196,196,24.5,24.5);
  for(let i=-4;i<=4;i++){
   g+=curve(48,t=>pos(i/4,2*t-1),ink,1.65)+curve(48,t=>pos(2*t-1,i/4),ink,1.65)
  }
  g+=dot(230,147,4,clay)+text(246,139,'O','accent');
  for(const x of [-1,1])for(const y of [-1,1]){
   const p=pos(x,y);g+=seg(230+98*x,147+98*y,p[0],p[1],clay,2)+dot(...p,4.2,clay)
  }
  return [g,stats(['形态',k>0?'枕形':k<0?'桶形':'无畸变',true],['角点半径倍率',fmt(1+2*k)])];
 },[['桶形',()=>[-.13]],['复原',()=>[0]],['枕形',()=>[.16]]])
};
experiments.bilateral=c=>{
 const values=[35,44,50,32,46,56,40,38,52,198,207,194,214,189,196,207,215,193,201];
 const X=i=>32+22*i,Y=n=>176-.65*n;
 const model=diagram(c,'亮度有阶跃的一行像素。下方每根柱是该像素对当前输出的归一化贡献权重',282,[['像素位置',0,18,8],['空间 σ',.5,6,3,.1],['灰度 σ',3,250,32,1]],(p,s,r)=>{
  function get(i,b){
   const w=values.map((v,j)=>Math.exp(-.5*((j-i)/s)**2-(b?.5*((v-values[i])/r)**2:0)));
   const a=sum(w),z=w.map(x=>x/a);
   return [sum(z.map((v,j)=>v*values[j])),z]
  }
  let g=seg(32,175,428,175)+seg(32,257,428,257)+seg(X(p),27,X(p),258,clay,1,dashed)+text(29,18,'原值','secondary','start')+text(228,18,'空间高斯','secondary')+text(431,18,'双边','accent','end');
  for(const b of [false,true])g+=path(values.map((_,j)=>(j?'L':'M')+X(j)+' '+Y(get(j,b)[0])).join(''),b?clay:line,b?2.6:2.3,b?'':dashed);
  const [v,w]=get(p,true);
  g+=w.map((weight,i)=>dot(X(i),Y(values[i]),i===p?5.6:3.8,ink)+rect(X(i)-6,257-76*weight/Math.max(...w),12,76*weight/Math.max(...w),i===p?clay:'#719d8b',1.7)).join('')+dot(X(p),Y(v),4,clay)+text(230,280,'相对权重');
  return [g,stats(['原值',values[p]],['高斯',fmt(get(p,false)[0],1)],['双边',fmt(v,1),true])];
 },[['留住边缘',()=>[8,3,28]],['跨过边缘',()=>[8,3,250]],['几乎不动',()=>[8,3,3]]]);
 pointOn(model,x=>[Math.round((x-32)/22)])
};
experiments.bilinear=c=>{
 const v=[20,200,120,240];
 const model=diagram(c,'在四个像素值之间插值。四块面积的权重分别给对角的顶点',272,[['横坐标 x',0,1,.3,.01],['纵坐标 y',0,1,.6,.01]],(x,y)=>{
  const X=62+206*x,Y=30+206*y;
  const w=[(1-x)*(1-y),x*(1-y),(1-x)*y,x*y],z=sum(w.map((t,i)=>t*v[i])),cs=[blush,sky,leaf,'#debdc7'];
  let g=rect(62,30,X-62,Y-30,cs[3],0)+rect(X,30,268-X,Y-30,cs[2],0)+rect(62,Y,X-62,236-Y,cs[1],0)+rect(X,Y,268-X,236-Y,cs[0],0);
  g+=path('M62 30H268V236H62Z',ink,1.4)+seg(62,Y,268,Y,ink,1,dashed)+seg(X,30,X,236,ink,1,dashed);
  g+=v.map((n,i)=>dot(i%2?268:62,i>1?236:30,7.3,cs[i],'stroke="'+ink+'" stroke-width="1"')+text(i%2?268:62,i>1?262:16,n,'legend')+rect(311,39+46*i,14,14,cs[i],2)+text(339,52+46*i,n+' × '+fmt(w[i],2),'','start')).join('');
  g+=dot(X,Y,11,'rgb('+[z,z,z].map(Math.round).join(',')+')','stroke="#fff" stroke-width="3"')+dot(X,Y,13,'none','stroke="'+ink+'" stroke-width="1"')+text(372,240,'= '+fmt(z,2),'legend');
  return [g,stats(['上边',fmt(v[0]*(1-x)+v[1]*x,1)],['下边',fmt(v[2]*(1-x)+v[3]*x,1)],['插值',fmt(z,2),true])];
 },[['取中心',()=>[.5,.5]],['贴近左上',()=>[.1,.15]],['落在右边',()=>[1,.6]]]);
 pointOn(model,(x,y)=>x<=300?[(x-62)/206,(y-30)/206]:null)
};

experiments.tone=c=>{
 const w=200,h=144,canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),d=ctx.createImageData(w,h);
 const light=N(w*h,i=>{
  const x=i%w,y=Math.floor(i/w);
  let v=122+y/3+26*Math.exp(-((x-132)**2+(y-47)**2)/1160);
  if(Math.hypot(x-132,y-47)<23)v=198;
  if(y>86+17*Math.sin((x-16)*.024)+6*Math.cos(x*.064))v=112+x*.07+(y-80)*.26;
  if(y>106+12*Math.cos((x+47)*.031)+7*Math.sin(x*.061))v=76+x*.03+(y-80)*.19;
  for(const [X,Y,r] of [[45,54,9],[26,40,7],[65,33,6]]){
   const u=Math.abs(x-X)/r;
   if(u<1&&Math.abs(y-Y+Math.sin(u*2.2)*r*.46)<1.55-u)v=52;
  }
  return Math.round(v+2*Math.sin(x*.41+y*.23)+1.2*Math.cos(x*.51-y*.25))
 });
 const bins=N(256,()=>0);for(const v of light)bins[v]++;
 let cum=0;const lut=bins.map(v=>Math.round(255*(cum+=v)/light.length));
 function render(fn){
  const a=N(64,()=>0);let total=0,cut=0;
  for(let i=0;i<light.length;i++){
   const t=Math.round(fn(light[i])),v=clip(t,0,255);
   d.data[4*i]=d.data[4*i+1]=d.data[4*i+2]=v;d.data[4*i+3]=255;
   total+=v;a[v>>2]++;cut+=+(v!==t)
  }
  ctx.putImageData(d,0,0);
  return [canvas.toDataURL(),a,total/light.length,cut/light.length]
 }
 const before=render(v=>v);
 let mode=0;
 const model=diagram(c,'一幅灰度风景与它的直方图。左为固定的输入，右为经过灰度变换的图像和直方图。',271,[['亮度偏移',-150,150,0,1],['对比度',0,3,1.6,.05]],(b,a)=>{
  const after=render(v=>mode===1?lut[v]:mode===2?255-v:(v-128)*a+128+b);
  const peak=Math.max(...before[1],...after[1]);
  let g=[before,after].map(([src,hist],i)=>{
   const x=15+i*230;
   return text(x+100,17,i?['线性变换','直方图均衡','反相'][mode]:'原灰度',i?'accent':'')+'<image x="'+x+'" y="28" width="200" height="144" href="'+src+'"/>'+seg(x,247,x+200,247)+hist.map((v,j)=>rect(x+3.125*j,247-v*66/peak,3,66*v/peak,i?clay:ink,.4)).join('')+text(x,266,'0','','start')+text(x+200,266,'255','','end')
  }).join('');
  return [g,stats(['平均灰度',fmt(after[2],1)],['越界截断',fmt(after[3]*100,1)+'%',true]),mode]
 },[['线性',()=>{mode=0}],['均衡',()=>{mode=1}],['反相',()=>{mode=2}],['还原',()=>{mode=0;return [0,1]}]]);
 model.inputs.forEach(el=>el.addEventListener('input',()=>{mode=0;model.redraw()}))
};

experiments.canny=c=>{
 const rows=[
 [0,0,0,0,0,0,0,0,0,0,0],
 [0,1,4,9,4,0,0,2,3,1,0],
 [0,0,2,6,3,0,0,3,5,2,0],
 [0,0,1,2,4,3,0,3,6,2,0],
 [0,0,0,1,1,5,3,0,1,0,0],
 [0,0,0,0,1,6,2,0,3,6,0],
 [0,1,3,2,1,4,1,0,2,5,0],
 [0,3,6,3,1,7,4,0,1,3,0]
 ];
 const stages=['幅度','局部峰','双阈值','连通追踪'];
 const model=diagram(c,'横向比较梯度幅值，保留大峰，再沿八邻域从强边缘出发连接弱边缘',278,[['步骤',0,3,2,1,i=>stages[i]],['低阈值',1,6,4],['高阈值',7,9,8]],(n,lo,hi)=>{
  const peak=rows.map(row=>row.map((v,j)=>v>(row[j-1]||0)&&v>(row[j+1]||0)?v:0));
  const ok=new Set(peak.flatMap((row,i)=>row.map((v,j)=>v>=hi?i*11+j:-1)).filter(a=>a>=0));
  const strong=ok.size;
  for(const a of ok){
   const u=a%11,v=Math.floor(a/11);
   for(let i=Math.max(v-1,0);i<=Math.min(v+1,7);i++)for(let j=Math.max(u-1,0);j<=Math.min(u+1,10);j++)if(peak[i][j]>=lo)ok.add(i*11+j);
  }
  let count=0,g=rows.map((row,i)=>row.map((v,j)=>{
   const x=43+34*j,y=8+30*i;
   const visible=n===0?v:n===1?peak[i][j]:n===2?peak[i][j]>=lo:ok.has(i*11+j);
   const color=!visible?'#e2e4d980':n<2?palette(v/10):v>=hi?ink:n===2?blush:'#8fb49d';
   count+=+!!visible;
   return rect(x,y,31,27,color,2)+(!visible?'':text(x+15.5,y+19,v,'','middle',n<2?v>=6?'style="fill:white"':'':v>=hi?'style="fill:white"':''));
  }).join('')).join('');
  g+=text(230,271,['每格为梯度大小','每一行只留左右邻居之间的峰','深色为强边，浅橙为弱边','浅绿是从强边走到的弱边'][n]);
  return [g,stats(['保留',count+' 格',true],['强边',strong+' 格'],['最终连通',ok.size+' 格'])];
 },[['下一步',([n])=>[(n+1)%4]],['重新开始',()=>[0,4,8]]]);
 play(model,0,1550,'逐步检测')
};
experiments.harris=c=>{
 let which=2;
 const mod=diagram(c,'三种局部纹理对应不同的位移误差等值线。箭头改变方向时，竖直边缘的响应可接近零',244,[['位移方向',0,360,55,1,n=>n+'°']],a=>{
  const [p,q]=[[.1,.1],[5,.1],[4,3]][which],r=Math.PI*a/180,x=Math.cos(r),y=Math.sin(r),e=p*x*x+q*y*y;
  let g=rect(22,24,179,179,'#eadcbc');
  if(which)g+=rect(112,which===1?24:114,89,which===1?179:89,ink,0);
  function windowBox(i,j,k){return rect(i-47,j-47,94,94,'none',0,'stroke="'+(k?clay:line)+'" stroke-width="2.6" '+(k?'':dashed))}
  g+=windowBox(112,114,0)+windowBox(112+x*28,114-y*28,1)+arrow(112,114,112+x*28,114-y*28,clay,2.3,6);
  g+=seg(240,114,435,114)+seg(338,17,338,211)+text(440,110,'u')+text(346,16,'v');
  g+='<ellipse cx="338" cy="114" rx="'+(28/Math.sqrt(p))+'" ry="'+(28/Math.sqrt(q))+'" stroke="'+ink+'" fill="'+leaf+'" fill-opacity=".5" stroke-width="2"/>';
  g+=seg(338,114,338+28*x/Math.sqrt(e),114-28*y/Math.sqrt(e),clay,1.6,dashed)+dot(338+28*x/Math.sqrt(e),114-28*y/Math.sqrt(e),4.6,ink);
  g+=arrow(338,114,338+x*28,114-y*28,clay,2.2,7)+text(112,233,'窗口平移')+text(338,233,'E = 1 等值线');
  return [g,stats(['特征值',p+'，'+q],['单位位移 E',fmt(e,2),true],['响应 R',fmt(p*q-.05*(p+q)**2,3)]),which]
 },['平坦','直边','拐角'].map((t,i)=>[t,()=>{which=i}]));
 pointOn(mod,(x,y)=>{const a=Math.atan2(114-y,x-(x<225?112:338))*180/Math.PI;return [(a+360)%360]});
 play(mod,0,50,'转一圈',4)
};
experiments.blob=c=>{
 const model=diagram(c,'左图实心圆是目标，虚线为滤波器零交叉圆。右图显示中心归一化响应随尺度变化的曲线。',222,[['圆半径 R',6,32,18,1],['尺度 σ',2,38,8,.1]],(r,s)=>{
  const score=t=>{const a=r*r/(2*t*t);return 2*a*Math.exp(-a)},X=x=>235+5*x,Y=y=>184-194*y;
  let g=dot(111,107,r*1.72,ink)+dot(111,107,s*Math.SQRT2*1.72,'none','stroke="'+clay+'" stroke-width="2.5" '+dashed)+dot(111,107,3.5,'white')+text(110,215,'滤波器的零交叉圆');
  g+=seg(235,184,435,184)+seg(235,184,235,24)+text(235,205,0)+text(435,205,40)+text(335,205,'σ');
  g+=curve(190,t=>[X(.1+t*39.9),Y(score(.1+t*39.9))],ink,2.4)+seg(X(s),184,X(s),Y(score(s)),clay,2,dashed)+dot(X(s),Y(score(s)),5.6,clay)+text(329,20,'中心响应的绝对值','secondary');
  return [g,stats(['当前响应',fmt(score(s),3),true],['最优尺度',fmt(r/Math.SQRT2,2)])]
 },[['对准峰值',([r])=>[r,r/Math.SQRT2]],['小圆',()=>[10,10]],['大圆',()=>[28,10]]]);
 pointOn(model,x=>x<218?null:[null,(x-235)/5])
};

experiments.ransac=c=>{
 const points=[[.6,1.5],[1.4,1.86],[1.8,2.23],[2.5,2.4],[3.2,3.2],[4.3,3.72],[4.8,4.31],[5.6,4.45],[6.1,4.66],[7.2,5.64],[8,6.06],[9.3,6.98],[.8,7.2],[2.8,6.4],[4.3,1.5],[6.6,1.9],[9.1,3.12],[8.2,1.6]];
 const picks=[[12,16],[3,13],[13,17],[0,3],[8,12],[1,10],[4,17],[4,7],[2,11],[6,15],[0,11]];
 const fit=pp=>{
  const x=avg(pp.map(p=>p[0])),y=avg(pp.map(p=>p[1])),den=sum(pp.map(p=>(p[0]-x)**2));
  const m=sum(pp.map(p=>(p[0]-x)*(p[1]-y)))/den;
  return [m,y-m*x]
 };
 const X=x=>38+x*39,Y=y=>229-y*25.5;
 let mode=0;
 const model=diagram(c,'按固定抽样顺序尝试直线。虚线为残差阈值，深绿色为当前模型的内点',270,[['抽样轮次',1,picks.length,1],['残差阈值',.1,1.7,.42,.02]],(n,u)=>{
  const inside=([m,b])=>points.map(([x,y],i)=>Math.abs(y-m*x-b)<=u?i:-1).filter(i=>i>=0);
  const candidates=picks.slice(0,n).map((p,i)=>{const q=fit(p.map(j=>points[j]));return {p,q,i,cons:inside(q)}});
  const best=candidates.reduce((a,b)=>a.cons.length>=b.cons.length?a:b);
  const {q,p}=candidates[n-1];
  const [m,b]=mode===0?q:mode===1?fit(points):fit(best.cons.map(i=>points[i])),good=inside([m,b]);
  const id='rc-'+[...document.querySelectorAll('[data-demo]')].indexOf(c);
  let g=text(39,17,['当前抽样','全体最小二乘','最大共识集重拟合'][mode],'legend','start')+text(429,17,'最佳抽样 · 第 '+(best.i+1)+' 轮','secondary','end')+grid(38,25,390,204,39,25.5);
  g+='<clipPath id="'+id+'">'+rect(38,25,390,204,'black',0)+'</clipPath><g clip-path="url(#'+id+')">';
  g+=fillPath('M38 '+Y(b+u)+'L428 '+Y(10*m+b+u)+'L428 '+Y(10*m+b-u)+'L38 '+Y(b-u)+'Z',leaf,.7);
  for(const d of [-u,u])g+=seg(38,Y(b+d),428,Y(10*m+b+d),ink,1,dashed);
  g+=seg(38,Y(b),428,Y(10*m+b),ink,2.4)+'</g>';
  g+=points.map(([x,y],i)=>dot(X(x),Y(y),5.4,good.includes(i)?ink:clay,'stroke="#fff9ec" stroke-width="1.2"')+(mode===0&&p.includes(i)?dot(X(x),Y(y),10,'none','stroke="'+clay+'" stroke-width="2"'):'')).join('');
  g+=dot(88,253,5,ink)+text(100,258,'内点','','start')+dot(200,253,5,clay)+text(212,258,'外点','','start')+dot(302,253,7,'none','stroke="'+clay+'" stroke-width="2"')+text(317,258,'抽样点','','start');
  return [g,stats(['当前内点',good.length+' / '+points.length,true],['最多共识',best.cons.length],['斜率',fmt(m)]),mode];
 },[['尝试直线',()=>{mode=0}],['全体拟合',()=>{mode=1}],['最佳重拟合',()=>{mode=2}]]);
 model.inputs[0].addEventListener('input',()=>{mode=0;model.redraw()});
 play(model,0,1020,'抽到最后')
};
experiments.trials=c=>{
 diagram(c,'横轴为抽样轮数，曲线表示至少一次抽到纯内点样本的概率',217,[['内点率',10,95,50,1,v=>v+'%'],['每轮点数',2,8,4],['成功目标',90,99.9,99,.1,v=>v+'%']],(percent,s,a)=>{
  const p=(percent/100)**s,rate=Math.log1p(-p),n=Math.ceil(Math.log1p(-a/100)/rate);
  const limit=Math.max(5,Math.ceil(n*1.18));
  const X=i=>45+376*i/limit,Y=v=>175-144*v;
  let g=grid(45,31,376,144,94,36)+seg(45,Y(a/100),421,Y(a/100),clay,1.5,dashed)+text(46,17,'成功概率','','start');
  g+=curve(200,t=>[X(t*limit),Y(-Math.expm1(t*limit*rate))],ink,2.8)+dot(X(n),Y(-Math.expm1(n*rate)),5,clay)+seg(X(n),Y(-Math.expm1(n*rate)),X(n),175,clay,1.4,dashed);
  g+=text(40,181,'0','','end')+text(40,38,'1','','end')+text(45,199,'0')+text(X(n),199,n.toLocaleString('en-US')+' 轮','accent')+text(420,17,a+'%','accent','end');
  return [g,stats(['单轮命中',Number((100*p).toPrecision(4))+'%'],['至少',n.toLocaleString('en-US')+' 轮',true])];
 },[['直线',()=>[50,2,99]],['单应',()=>[50,4,99]],['八点法',()=>[50,8,99]]])
};
experiments.homography=c=>{
 const model=diagram(c,'左侧为原始网格，右侧为投影变换后网格。改变最后一行系数看平行边是否仍平行',228,[['透视 g',-.35,.35,.24,.01],['透视 h',-.35,.35,.1,.01],['错切 s',-.5,.5,.1,.01]],(a,b,s)=>{
  const p=(x,y)=>[(x+s*y)/(1+a*x+b*y),y/(1+a*x+b*y)];
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]],mag=Math.max(...pts.flatMap(t=>p(...t).map(Math.abs)),1),k=86/mag;
  let g=arrow(199,114,252,114,clay,2.2)+text(225,99,'H','legend');
  for(let side=0;side<2;side++){
   const X=side?351:108,F=(x,y)=>{let q=side?p(x,y):[x,y];return [X+q[0]*k,113+q[1]*k]};
   g+=fillPath(pts.map(([x,y],i)=>(i?'L':'M')+F(x,y).join(' ')).join('')+'Z',side?leaf:blush,.65);
   for(let j=-4;j<=4;j++){
    g+=seg(...F(j/4,-1),...F(j/4,1),j===0?clay:ink,j===0?2.1:1.1)+seg(...F(-1,j/4),...F(1,j/4),j===0?clay:ink,j===0?2.1:1.1)
   }
   for(let i=0;i<4;i++)g+=dot(...F(...pts[i]),4.4,[clay,gold,ink,'#708ca1'][i]);
   g+=text(X,221,side?'投影后':'原网格')
  }
  return [g,stats(['模型',a||b?'射影':'仿射',true],['最小分母',fmt(1-Math.abs(a)-Math.abs(b))])];
 },[['仿射错切',()=>[0,0,.35]],['一点透视',()=>[.33,0,0]],['两点透视',()=>[.27,-.24,0]],['复原',()=>[0,0,0]]])
};

experiments.calibration=c=>{
 const pts=N(6,i=>N(8,j=>[(j-3.5)*.12,(i-2.5)*.12,1.5+.028*j+.012*i])).flat();
 const project=([x,y,z],f,cx,k)=>{
  const r=(x*x+y*y)/(z*z),a=f*(1+k*r)/z;
  return [cx+a*x,120+a*y]
 };
 const model=diagram(c,'网格上的四十八个标定点。将空心预测圆与实心观测点对齐，观察像素均方根误差',277,[['焦距 f',220,480,285,1],['主点 cₓ',190,270,252],['畸变 k₁',-.9,.9,.19,.01]],(f,cx,k)=>{
  const ref=pts.map(t=>project(t,385,225,-.56)),est=pts.map(t=>project(t,f,cx,k));
  const rms=Math.sqrt(avg(est.map(([x,y],i)=>(x-ref[i][0])**2+(y-ref[i][1])**2)));
  let g=grid(16,8,428,224,21.4,22.4);
  for(let i=0;i<6;i++)g+=path(N(8,j=>(j?'L':'M')+est[8*i+j].join(' ')).join(''),line,1);
  for(let j=0;j<8;j++)g+=path(N(6,i=>(i?'L':'M')+est[8*i+j].join(' ')).join(''),line,1);
  g+=ref.map((p,i)=>seg(...p,...est[i],clay,1.3)+dot(...p,3.4,ink)+dot(...est[i],5.4,'none','stroke="'+clay+'" stroke-width="1.5"')).join('');
  g+=dot(84,258,4,ink)+text(97,263,'观测','','start')+dot(196,258,5,'none','stroke="'+clay+'" stroke-width="1.6"')+text(209,263,'预测','','start')+text(351,263,'共 48 个点','secondary');
  return [g,stats(['重投影 RMS',fmt(rms,2)+' px',true],['误差平方和',fmt(rms*rms*48,1)])]
 },[['焦距偏小',()=>[292,225,-.56]],['主点偏右',()=>[385,247,-.56]],['忽略畸变',()=>[385,225,0]],['对齐',()=>[385,225,-.56]]])
};
experiments.parallax=c=>{
 diagram(c,'平行相机从相距 B 的两个位置看同一目标。虚线表示右图的像素误差导致交点改变',262,[['基线 B',.04,.8,.2,.02,n=>n+' m'],['深度 Z',1,12,4,.1,n=>n+' m'],['视差误差',-2,2,1,.1,n=>n+' px']],(b,z,e)=>{
  const f=900,d=f*b/z,est=f*b/(d+e),Z=Math.max(z,est),X=112+160*b,Y=n=>219-174*n/Z;
  let g=seg(44,219,303,219)+seg(112,219,112,29,ink,2)+seg(X,219,112,Y(z),ink,2.3)+seg(X,219,112,Y(est),clay,2.1,dashed);
  g+=dot(112,219,6,ink)+dot(X,219,6,ink)+dot(112,Y(z),5.2,ink)+dot(112,Y(est),5.4,'none','stroke="'+clay+'" stroke-width="2"');
  g+=text(102,242,'左','','end')+text(X+10,242,'右','','start')+text(112+80*b,242,'B','legend');
  g+=text(108,14,'俯视示意','secondary')+text(368,14,'深度对照','secondary');
  const y0=214,l=157;
  g+=seg(289,y0,444,y0)+[z,est].map((v,i)=>rect(309+71*i,y0-l*v/Z,46,l*v/Z,i?clay:ink,2)+text(332+71*i,y0-l*v/Z-10,fmt(v,2),i?'accent':'')+text(332+71*i,239,i?'估计':'真实')).join('');
  return [g,stats(['视差',fmt(d,1)+' px'],['估计深度',fmt(est,2)+' m'],['偏差',fmt(100*(est-z),1)+' cm',true])];
 },[['近处',()=>[.2,2,1]],['远处',()=>[.2,10,1]],['加宽基线',()=>[.5,10,1]],['无误差',()=>[null,null,0]]])
};
experiments.epipolar=c=>{
 let mode=0;
 const graph=diagram(c,'左图点固定一条空间射线，改变深度时右图候选点沿极线移动。可切换相机平移方向。',243,[['横坐标',-43,43,-22,1],['纵坐标',-40,40,24,1],['深度 Z',2.8,15,5,.1,n=>n+' m']],(x,y,z)=>{
  const [b,a]=[[.65,0],[.5,.85],[0,.85]][mode],f=100,origin=117;
  const projected=t=>[(x*t-f*b)/(t-a),y*t/(t-a)];
  const P=(side,px,py)=>[side?346+px:114+px,origin+py];
  const [xp,yp]=projected(z),q=P(1,xp,yp);
  let g='';
  for(let i=0;i<=1;i++){
   const l=i?246:14,u=i?346:114;
   g+=grid(l,37,200,160,20,20)+rect(l,37,200,160,'none',2,'stroke="#90aa9a"')+text(u,21,i?'右视图':'左视图','legend');
   g+=seg(u,37,u,197)+seg(l,117,l+200,117)
  }
  const epi=a?f*b/a:null,dist=a?Math.hypot(epi-x,y):100;
  if(dist>1e-7){
   const lineAt=(side,px,py)=>{
    if(!a)return seg(...P(side,-100,py),...P(side,100,py),clay,2);
    const u=px-epi,v=py,top=Math.min(u>0?(100-epi)/u:u<0?(-100-epi)/u:1e6,v?80/Math.abs(v):1e6),bot=Math.max(u>0?(-100-epi)/u:u<0?(100-epi)/u:-1e6,v?-80/Math.abs(v):-1e6);
    return seg(...P(side,epi+bot*u,bot*v),...P(side,epi+top*u,top*v),clay,2);
   };
   g+=lineAt(0,x,y)+lineAt(1,x,y);
   for(const t of [2.8,3.2,4,5,7.5,12,15])g+=dot(...P(1,...projected(t)),3.8,clay,'opacity=".6"');
  }
  if(a)for(let i=0;i<=1;i++)g+=dot(...P(i,epi,0),5.2,gold)+text(P(i,epi,0)[0],106,i?'e′':'e','legend');
  g+=dot(...P(0,x,y),6.5,ink,'stroke="white" stroke-width="1.5"')+dot(...q,6.5,ink,'stroke="white" stroke-width="1.5"');
  g+=text(115,227,'x = ('+x+', '+y+')')+text(346,227,'x′ = ('+fmt(xp,1)+', '+fmt(yp,1)+')');
  return [g,stats(['极点',a?'画面内':'无穷远'],['极线',dist<1e-7?'退化':a?'经过极点':'水平',true]),mode];
 },['横向移动','斜向前进','正向前进'].map((label,i)=>[label,()=>{mode=i}]));
 pointOn(graph,(x,y)=>x<222?[x-114,y-117]:null);
 play(graph,2,65,'沿射线移动',.2)
};

experiments.epifit=c=>{
 const x0=343.53,y0=221.7;
 const a=-.00310695*x0-.0025646*y0+2.96584,b=-.028094*x0-.00771621*y0+56.3813,h=13.1905*x0-29.2007*y0-9999.79;
 const norm=Math.hypot(a,b),lineY=x=>-(a*x+h)/b;
 const F=(x,y)=>[230+(x-240)*1.8,121+(y-258)*1.8];
 const model=diagram(c,'凯旋门算例的右图坐标局部放大。赭色虚线为候选像点到极线的最短距离。',252,[['候选 u′',140,340,185,.1],['候选 v′',211,305,238,.1],['矩阵倍数',1,10,1]],(x,y,s)=>{
  const d=(x*a+y*b+h)/norm,p=F(x,y),q=F(x-a*d/norm,y-b*d/norm);
  let g=grid(50,13,360,216,36,36)+seg(...F(140,lineY(140)),...F(340,lineY(340)),ink,2.4);
  g+=seg(...p,...q,clay,2,dashed)+dot(...q,4,ink)+dot(...p,6.4,clay,'stroke="white" stroke-width="1.5"');
  for(let u=140;u<=340;u+=40)g+=text(F(u,258)[0],246,u);
  for(let v=218;v<310;v+=20)g+=text(43,F(200,v)[1]+5,v,'secondary','end');
  g+=text(437,124,'ℓ′','legend')+text(412,15,'u′ →','','end');
  return [g,stats(['代数残差',fmt(s*norm*d,2)],['垂距',fmt(Math.abs(d),3)+' px',true])];
 },[['投到线上',([x])=>[x,lineY(x)]],['沿线换一点',([x])=>{const u=x>235?165:310;return [u,lineY(u)]}],['偏离 20 格',([x])=>[x,lineY(x)+20]]]);
 pointOn(model,(x,y)=>[240+(x-230)/1.8,258+(y-121)/1.8])
};

experiments.match=c=>{
 let kind=0,metric=0;
 const raw=[12,44,112,77,31,140,100,40,59,160,32,46,41,72,86,93,162,35,123,69,80,140,73,127,88,106,82,51,41,81];
 const select=(i,t)=>t===0?raw[i]:t===1?[48,65,168,42][i%4]:100;
 const graph=diagram(c,'上方两条灰度扫描线中的框为参与比较的窗口。下方代价越小，两个窗口的内容越接近',275,[['试探视差',0,10,2],['窗口半径',1,4,2],['右图增亮',0,80,0,1]],(d,r,offset)=>{
  const left=N(22,i=>select(i,kind)),right=N(22,i=>select(i+5,kind)+offset);
  const w=left.slice(15-r,16+r),loss=j=>{
   const z=right.slice(15-r-j,16+r-j);
   if(!metric)return sum(z.map((x,i)=>(x-w[i])**2));
   const l=w.map(x=>x-avg(w)),h=z.map(x=>x-avg(z)),std=Math.hypot(...l)*Math.hypot(...h);
   if(std<1e-10)return null;
   return Math.max(0,1-sum(l.map((x,i)=>x*h[i]))/std)
  };
  const scores=N(11,loss),valid=scores[0]!==null,small=Math.min(...scores),best=scores.map((v,i)=>Math.abs(v-small)<1e-6?i:-1).filter(i=>i>=0);
  const X=i=>37+i*18.4;
  let g=[left,right].map((row,i)=>{
   const y=i?77:18,center=15-(i?d:0);
   return text(17,y+22,i?'右':'左')+row.map((v,j)=>rect(X(j),y,18,32,'rgb('+v+','+v+','+v+')',1)).join('')+rect(X(center-r)-1.3,y-3,18.4*(r*2+1)+2,38,'none',2,'stroke="'+clay+'" stroke-width="3"')+dot(X(center)+9.2,y+16,3.4,blush);
  }).join('');
  g+=seg(X(15)+9.2,53,X(15-d)+9.2,74,clay,1.6,dashed)+text(35,139,metric?'代价  1 − ZNCC':'代价  SSD','secondary','start')+text(432,139,'越低越好','secondary','end')+seg(37,239,439,239);
  if(valid)g+=scores.map((v,i)=>{
   const h=84*v/Math.max(1e-9,...scores),x=50+i*37.3;
   return rect(x-10,238-h,20,Math.max(2,h),i===d?clay:best.includes(i)?ink:line,2)+text(x,261,i,i===d?'accent':'')+(i===d?dot(x,239-h-8,4,clay):'')
  }).join('');
  else g+=text(230,195,'常量窗口没有可归一化的变化量','accent');
  return [g,stats(['最优视差',!valid||best.length===11?'无法确定':best.join('、'),true],['当前代价',valid?fmt(scores[d],metric?3:0):'无定义'],['真实视差','5'])];
 },[['自然灰度',()=>{kind=0}],['重复条纹',()=>{kind=1}],['平墙',()=>{kind=2}],['SSD',()=>{metric=0}],['ZNCC',()=>{metric=1}]]);
 pointOn(graph,(x,y)=>y>148?[Math.round((x-50)/37.3)]:y>60?[Math.round(15-(x-46)/18.4)]:null)
};
experiments.scanDP=c=>{
 const A=[1,4,8,6,2,7],B=[1,5,6,2,7];
 const mod=diagram(c,'动态规划格中每个数字是左、右扫描线前缀的最小累计代价。橙色路径回溯最佳对齐。',307,[['跳过一格',1,14,3,1],['已填行数',0,B.length,B.length,1]],(u,stage)=>{
  const D=N(B.length+1,i=>N(A.length+1,j=>i?j?0:i*u:j*u)),P=D.map(row=>[...row]);
  for(let i=1;i<=B.length;i++)for(let j=1;j<=A.length;j++){
   const options=[D[i-1][j-1]+(A[j-1]-B[i-1])**2,D[i][j-1]+u,D[i-1][j]+u];
   D[i][j]=Math.min(...options);P[i][j]=options.indexOf(D[i][j])
  }
  const X=j=>94+j*51,Y=i=>70+i*40;
  let i=stage,j=A.length,pathstr='M'+X(j)+' '+Y(i),cells=new Set([i*10+j]),n=0;
  while(i||j){
   const k=!i?1:!j?2:P[i][j];
   if(k===0)n++;
   if(k!==1)i--;if(k!==2)j--;
   cells.add(i*10+j);pathstr+='L'+X(j)+' '+Y(i)
  }
  let g=text(206,18,'左行的前缀 →','secondary')+text(11,151,'右')+text(11,171,'↓');
  g+=['∅',...A].map((v,j)=>text(X(j),42,v,'legend')).join('')+['∅',...B].map((v,i)=>text(48,Y(i)+5,v,'legend')).join('');
  g+=D.map((row,i)=>row.map((v,j)=>rect(X(j)-24,Y(i)-18,48,36,i<=stage?cells.has(i*10+j)?blush:palette(v/180):'#e2e4d680',3)).join('')).join('');
  g+=path(pathstr,clay,2.7);
  g+=D.map((row,i)=>i>stage?'':row.map((v,j)=>(cells.has(i*10+j)?dot(X(j),Y(i),13,'#f8dfbd'):'')+text(X(j),Y(i)+5,v,cells.has(i*10+j)?'accent':'')).join('')).join('');
  return [g,stats(['前缀总代价',D[stage][A.length],true],['匹配',n],['跳过',stage+A.length-2*n])];
 },[['从边界开始',()=>[null,0]],['下一行',([,i])=>[null,Math.min(i+1,B.length)]],['完整路径',()=>[null,B.length]]]);
 play(mod,1,910,'填表')
};
experiments.gauge=c=>{
 const model=diagram(c,'同步放大场景和相机间距，两台相机的像点横坐标保持不变',268,[['整体倍率',.5,2.5,1,.05],['点的横移',-.8,.8,.3,.05,n=>n+' m']],(s,x)=>{
  const L=230-45*s,R=230+45*s,Y=190-56*s,X=230+45*s*x;
  let g=grid(17,22,426,168,21.3,21)+fillPath('M'+L+' 190L'+X+' '+Y+'L'+R+' 190Z',leaf,.55);
  g+=seg(185,190,230+45*x,134,line,1.4,dashed)+seg(275,190,230+45*x,134,line,1.4,dashed);
  g+=seg(L,190,X,Y,ink,2.2)+seg(R,190,X,Y,ink,2.2)+seg(L,190,R,190,ink,1.6)+dot(X,Y,5.5,clay)+text(X,Y-13,'X','legend')+text(230,208,'基线 '+fmt(2*s)+' m');
  const pixels=[100*(x+1)/4,100*(x-1)/4];
  for(let i=0;i<2;i++){
   const C=i?344:116;
   g+=dot(i?R:L,190,6,ink)+rect(C-87,219,174,19,'#d6e2d3')+seg(C,215,C,242,line,1.5)+dot(C+pixels[i]*1.7,228,5.1,clay)+text(C,260,(i?'右':'左')+'图 u = '+fmt(pixels[i],2))
  }
  return [g,stats(['深度',fmt(4*s)+' m'],['两图视差',fmt(pixels[0]-pixels[1],0)+' px',true])];
 },[['缩小一半',()=>[.5]],['原大小',()=>[1]],['放大两倍',()=>[2]]]);
 play(model,0,80,'整体缩放',.05)
};
experiments.sfm=c=>{
 const visible=[[1,1,1,1,1,1,1,1,0,0,0,0],[1,1,1,1,1,1,1,1,1,1,0,0],[0,0,1,1,1,1,1,1,1,1,1,1],[0,0,0,0,1,1,1,1,1,1,1,1]];
 const stages=['已有的观测','选取初始相机对','三角化共有点','用已有点定位 C3','与 C2 三角化新点','定位 C4 并补点','联合重投影优化'];
 const mod=diagram(c,'相机和空间点的可见性矩阵。每一行对应一个相机，每一列对应一条轨迹',241,[['阶段',0,6,1,1,n=>n+'/6']],step=>{
  const seen=[0,2,2,3,3,4,4][step],pts=[0,0,8,8,10,12,12][step];
  let g=text(230,21,stages[step],'legend');
  g+=N(12,j=>text(79+j*30.7,51,j+1,j<pts?'accent':'secondary')).join('');
  g+=visible.map((row,i)=>{
   const y=62+i*35;
   return text(31,y+20,'C'+(i+1),i<seen?'legend':'secondary')+row.map((v,j)=>{
    const x=66+j*30.7,used=i<seen&&j<pts&&v;
    const changed=used&&(step===2||step===3&&i===2||step===4&&j>=8||step===5&&(i===3||j>=10));
    return rect(x,y,26,28,!v?'#e5e5db':used?changed?blush:step===6?ink:'#96bdac':'#faf8ed',4)+(v?dot(x+13,y+14,3.5,step===6?'#f9efde':used?ink:line):'')
   }).join('')
  }).join('');
  g+=dot(52,223,4,line)+text(63,228,'可见','','start')+rect(138,216,14,14,blush)+text(160,228,'新加入','','start')+rect(242,216,14,14,'#96bdac')+text(264,228,'已使用','','start')+rect(345,216,14,14,'#e5e5db')+text(366,228,'缺测','','start');
  const n=sum(visible.slice(0,seen).map(row=>sum(row.slice(0,pts))));
  return [g,stats(['相机',seen],['空间点',pts],['可优化的观测',n,true])];
 },[['上一步',([n])=>[n-1]],['下一步',([n])=>[n+1]],['回到起点',()=>[0]]]);
 play(mod,0,1380,'增量重建')
};

experiments.sweep=c=>{
 const W=17,tex=t=>clip(110+67*Math.cos(.7*t)+40*Math.sin(1.12*t+.8)+34*Math.cos(.28*t),6,244);
 const capture=(z,j)=>N(W,i=>tex(i+(j-1)*32*(1/z-1/4)));
 const variance=z=>{
  const a=N(3,j=>capture(z,j));
  return avg(N(W,i=>{
   const line=a.map(row=>row[i]),m=avg(line);
   return avg(line.map(k=>(k-m)**2))
  }))
 };
 const data=N(121,i=>variance(2+i*.05)),limit=Math.max(...data);
 const graph=diagram(c,'在不同深度假设下把三条扫描线映射到参考视图，颜色方差在深度正确时最小',268,[['平面深度',2,8,3,.05,n=>n+' m']],z=>{
  const x=t=>50+380*(t-2)/6,y=v=>233-80*v/limit;
  let g=N(3,j=>text(47,26+38*j,['左','参考','右'][j],'','end')+capture(z,j).map((v,i)=>rect(60+i*21.5,5+38*j,21,31,palette(v/255),1)).join('')).join('');
  g+=rect(231,3,23,111,'none',0,'stroke="'+clay+'" stroke-width="2.5"')+text(47,141,'跨视图方差的均值','secondary','start')+seg(50,233,430,233)+seg(50,153,50,233);
  g+=path(data.map((v,i)=>(i?'L':'M')+x(2+i*.05)+' '+y(v)).join(''),ink,2.3)+seg(x(z),y(variance(z)),x(z),233,clay,1.6,dashed)+dot(x(z),y(variance(z)),5,clay);
  g+=N(7,i=>text(x(i+2),255,(i+2)+' m')).join('');
  return [g,stats(['当前代价',fmt(variance(z),2),true],['最优平面','4 m'])];
 },[['最小代价',()=>[4]],['近一米',()=>[3]],['远一米',()=>[5]]]);
 pointOn(graph,(x,y)=>y>135?[2+6*(x-50)/380]:null);play(graph,0,48,'扫描',.05)
};
experiments.patches=c=>{
 const scores=[[0,.75,.58,.83],[.75,0,.52,.71],[.58,.52,0,.45],[.83,.71,.45,0]],names=['A','B','C','D'];
 const graph=diagram(c,'四幅图之间的六个匹配分数，选取一幅参照图，比较通过阈值的支持视角数量',257,[['相似度阈值',.4,.9,.7,.01],['参考图',0,3,0,1,v=>names[v]]],(t,k)=>{
  const keep=scores[k].map((v,i)=>i===k||v>t);
  let g=text(116,23,'两两相关','legend')+text(342,23,'分数总和','legend');
  for(let i=0;i<4;i++){
   const y=65+i*45;
   g+=text(15,y+5,names[i],i===k?'accent':'legend')+text(258,y+5,names[i],i===k?'accent':'legend');
   for(let j=0;j<4;j++){
    const x=31+j*45,v=scores[i][j];
    g+=rect(x,y-19,42,38,i===j?'#d8dcd1':i===k||j===k?v>t?leaf:blush:'#faf7ed')+text(x+21,y+5,i===j?'—':fmt(v));
   }
   const v=sum(scores[i]);
   g+=rect(280,y-11,v*53,22,i===k?clay:line,1.8)+text(447,y+6,fmt(v),'','end')
  }
  const n=keep.filter(Boolean).length;
  return [g,stats(['保留',names.filter((_,i)=>keep[i]).join('、')],['含参考图',n+' 张'],['至少三张',n>=3?'通过':'不足',n<3])];
 },[['选择总分最高者',()=>[null,0]],['高光视图',()=>[null,2]],['放宽阈值',()=>[.5]]]);
 pointOn(graph,(x,y)=>y>=45&&y<=223?[null,Math.round((y-65)/45)]:null,false)
};
experiments.opacity=c=>{
 const rgb=[[186,94,54],[40,124,119],[96,134,181],[248,236,201]];
 const cols=rgb.map(t=>'rgb('+t.join(',')+')');
 const graph=diagram(c,'沿射线按前后顺序吸收光，前层越不透明，后层对最终颜色的贡献就越小',257,[['前层密度',0,5,.4,.05],['中层密度',0,5,.8,.05],['后层密度',0,5,1.4,.05]],(...sigmas)=>{
  const a=sigmas.map(v=>-Math.expm1(-v));let trans=1;
  const weights=a.map(v=>{const w=trans*v;trans*=1-v;return w});weights.push(trans);
  const pixel=N(3,k=>Math.round(sum(rgb.map((v,i)=>v[k]*weights[i]))));
  let g=text(31,17,'相机','','start')+text(430,17,'背景','','end')+arrow(38,75,421,75,ink,1.8)+dot(38,75,5.4,ink);
  for(let i=0;i<3;i++){
   const x=100+i*108;
   g+=rect(x,32,60,84,cols[i],4,'fill-opacity="'+a[i]+'" stroke="'+cols[i]+'" stroke-width="1.2"')+text(x+30,138,'α '+fmt(a[i],2));
  }
  g+=rect(410,32,20,84,cols[3],1,'stroke="#ad9364"');
  let at=28;
  for(let i=0;i<4;i++){
   g+=rect(at,158,404*weights[i],23,cols[i],0);
   at+=404*weights[i];
   g+=dot(38+103*i,205,5,cols[i],'stroke="#7c8475" stroke-width=".6"')+text(50+103*i,210,['前层','中层','后层','背景'][i],'','start')+text(68+103*i,238,fmt(100*weights[i],1)+'%','legend')
  }
  const results='<span style="display:flex;gap:8px;align-items:center"><i style="width:32px;height:32px;border-radius:50%;border:1px solid #758780;background:rgb('+pixel.join(',')+')"></i>合成像素</span>';
  return [g,results+stats(['RGB',pixel.join(' · '),true])];
 },[['透明前景',()=>[0,.8,1.4]],['浓雾遮挡',()=>[4,.8,1.4]],['只看背景',()=>[0,0,0]],['三层',()=>[.4,.8,1.4]]])
};

experiments.photoNormals=c=>{
 const lights=[[-1,0,1],[0,1,1],[1,0,1]].map(p=>p.map(v=>v/Math.SQRT2)),dot3=(l,n)=>sum(n.map((x,j)=>x*l[j]));
 const canvas=document.createElement('canvas'),w=150;canvas.width=canvas.height=w;
 const ctx=canvas.getContext('2d');
 const pics=lights.map(l=>{
  const d=ctx.createImageData(w,w);
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const a=(x+.5-w/2)*2/w,b=(w/2-y-.5)*2/w,t=1-a*a-b*b;
   if(t<0)continue;
   const i=(y*w+x)*4,s=Math.max(0,dot3(l,[a,b,Math.sqrt(t)]));
   d.data[i]=255*s;d.data[i+1]=250*s;d.data[i+2]=231*s;d.data[i+3]=255;
  }
  ctx.putImageData(d,0,0);return canvas.toDataURL()
 });
 const graph=diagram(c,'三盏灯分别照射同一个球，在三幅图中选取相同的表面点，读出亮度和法向',257,[['方向 p',-.98,.98,.4,.01],['方向 q',-.98,.98,.3,.01],['反照率 ρ',.1,1,.9,.01]],(p,q,r)=>{
  const n=[p,q,1].map(v=>v/Math.hypot(p,q,1));
  let g='';
  for(let i=0;i<3;i++){
   const x=80+i*150,y=105,I=dot3(n,lights[i])*r;
   g+=text(x,20,['左侧光','上方光','右侧光'][i],'legend')+dot(x,y,67,'#111')+'<image x="'+(x-67)+'" y="38" width="134" height="134" opacity="'+r+'" href="'+pics[i]+'"/>';
   const u=x+n[0]*67,v=y-n[1]*67;
   g+=dot(u,v,5.5,clay,'stroke="#fff9eb" stroke-width="2"')+seg(x-55,198,x+55,198,line,8)+rect(x-55,194,I*110,8,ink,1)+text(x,226,'I'+(i+1)+' = '+fmt(I,3));
  }
  g+=text(230,251,'同一点 · 三个读数','secondary');
  return [g,stats(['单位法向','('+n.map(v=>fmt(v,2)).join(', ')+')',true])];
 },[['球心投影',()=>[0,0,.9]],['向左',()=>[-.85,0,.9]],['换深色材料',()=>[null,null,.35]]]);
 pointOn(graph,(x,y)=>{
  const i=clip(Math.round((x-80)/150),0,2),a=(x-80-i*150)/67,b=(105-y)/67,z=Math.sqrt(Math.max(.04,1-a*a-b*b));
  if(a*a+b*b>1.08)return null;
  return [a/z,b/z]
 })
};
experiments.integrate=c=>{
 diagram(c,'沿两条不同路径累加高度。横向梯度出现与纵坐标有关的偏差时，两个终点高度不同',242,[['横向偏差',-.8,.8,.4,.05]],e=>{
  let g=grid(45,35,160,160,40,40)+text(37,216,'(0,0)')+text(213,22,'(1,1)');
  for(let i=0;i<4;i++){
   g+=arrow(45+i*40,195,45+(i+1)*40,195,ink,2.6,6)+arrow(205,195-i*40,205,155-i*40,ink,2.6,6);
   g+=arrow(45,195-i*40,45,155-i*40,clay,2.6,6)+arrow(45+i*40,35,45+(i+1)*40,35,clay,2.6,6);
  }
  g+=dot(45,195,4.6,ink)+dot(205,35,4.6,ink)+text(124,105,'y ↑')+text(124,130,'x →');
  g+=seg(264,195,446,195)+[2,2+e].map((v,i)=>rect(280+92*i,195-54*v,56,54*v,i?clay:ink,2)+text(308+92*i,184-54*v,fmt(v,2),'legend')+text(308+92*i,219,i?'先上后右':'先右后上')).join('');
  return [g,stats(['终点差',fmt(e,2),true],['可积性',Math.abs(e)<1e-8?'满足':'不满足'])];
 },[['消除偏差',()=>[0]],['上方偏大',()=>[.7]],['上方偏小',()=>[-.7]]])
};
experiments.aperture=c=>{
 let corner=false;
 const graph=diagram(c,'通过圆形窗口观察一条边的运动，边的切向位移无法从亮度变化确定。可增加另一条边形成角点。',252,[['法向位移 u',-3,3,1,.1],['切向位移 v',-3,3,1.5,.1]],(u,v)=>{
  const px=113+u*14,py=117-v*14,id='ap-'+Array.from(document.querySelectorAll('[data-demo]')).indexOf(c);
  let g='<clipPath id="'+id+'">'+dot(113,117,90,ink)+'</clipPath><g clip-path="url(#'+id+')">'+rect(22,26,182,182,blush)+rect(px,corner?py:20,180,205,ink,0)+seg(113,corner?117:15,113,230,'#fffdf5',2.6,dashed);
  if(corner)g+=seg(113,117,208,117,'#fffdf5',2.6,dashed);
  g+='</g>'+dot(113,117,90,'none','stroke="'+line+'" stroke-width="2"')+text(113,230,'窗口里的第二帧');
  g+=grid(259,33,168,168,21,21)+arrow(247,117,439,117,line,1.3)+arrow(343,211,343,23,line,1.3)+text(443,138,'u')+text(359,21,'v');
  g+=seg(343+u*21,33,343+u*21,201,clay,2.5,dashed);
  if(corner)g+=seg(259,117-v*21,427,117-v*21,ink,2.5,dashed);
  if(Math.hypot(u,v)>.25)g+=arrow(343,117,343+u*21,117-v*21,ink,2.2,6);
  g+=dot(343+u*21,117-v*21,5.8,clay)+text(343,230,corner?'两条约束相交':'整条直线都可行');
  return [g,stats(['可观测 u',fmt(u,1)],['可观测 v',corner?fmt(v,1):'不确定',true]),+corner];
 },[['一条边',()=>{corner=false}],['加入拐角',()=>{corner=true}],['只沿边移动',()=>[0,-2.5]]]);
 pointOn(graph,(x,y)=>x>245?[(x-343)/21,(117-y)/21]:[(x-113)/14,(117-y)/14]);
 play(graph,1,75,'沿边移动',.1)
};
experiments.coarse=c=>{
 const labels=['原图','缩小一半','缩小四倍','缩小八倍','缩小十六倍'];
 const model=diagram(c,'同一运动在不同层级的像素距离，用两格特征在下采样网格中的位移表示。',220,[['原始位移',2,28,16,1,v=>v+' px'],['层级 l',0,4,2,1]],(d,l)=>{
  const t=d/(2**l),x=72,y=62,k=12.1;
  let g=text(25,21,labels[l],'legend','start')+text(432,21,'每格 = '+(2**l)+' 个原图像素','secondary','end')+grid(24,39,411.4,121,k,k);
  for(let i=0;i<2;i++){
   const X=i?x+k*t:x,Y=63.2+i*72.6;
   g+=rect(X-12.1,Y-12.1,24.2,24.2,i?clay:ink,4)+dot(X,Y,3.7,'#fff9e9')
  }
  g+=seg(x,78,x,105,line,1,dashed)+seg(x+k*t,99.5,x+k*t,119,line,1,dashed)+seg(x,99.5,x+k*t,99.5,ink,2.5)+text(230,198,'残余位移尺度  '+fmt(t,3)+' px','legend');
  return [g,stats(['像素位移',fmt(t,3),true],['回到上一级',l?fmt(t*2,3)+' px':'已在原图'])];
 },[['下一层',([,l])=>[null,(l+1)%5]],['回到原图',()=>[null,0]]]);
 play(model,1,970,'逐层缩小')
};

experiments.pyramid=c=>{
 const n=40,signal=N(n,i=>.44+(i>=17?.22:-.17)+.09*Math.sin(i*.87)+.12*Math.cos(i*2.62));
 const half=N(n/2,j=>{const i=j*2;return (signal[Math.max(0,i-1)]+signal[i]*2+signal[i+1])/4});
 const exp=N(n,i=>i%2?(half[(i-1)/2]+half[Math.min((i+1)/2,n/2-1)])/2:half[i/2]);
 diagram(c,'输入信号降采样并插值后只剩较缓慢的变化，原信号和预测信号的差可以加回来。',290,[['细节占比',0,100,100,1,n=>n+'%'],['量化间隔',0,.25,0,.005]],(ratio,q)=>{
  const diff=signal.map((v,i)=>v-exp[i]),coarse=diff.map(d=>q>0?q*Math.round(d/q):d),rec=exp.map((v,i)=>v+ratio*coarse[i]/100);
  const X=i=>108+8.5*i;
  let g='';
  [signal,exp,coarse,rec].forEach((a,r)=>{
   const y=40+68*r,b=r===2?0:.48;
   const y0=v=>y-60*(v-b);
   g+=text(12,y+6,['原信号','放大的粗层','残差','重建'][r],r===2?'accent':'','start')+seg(105,y,445,y);
   const draw=(data,col,style='')=>path(data.map((t,i)=>(i?'L':'M')+X(i)+' '+y0(t)).join(''),col,2.3,style);
   if(r===3)g+=draw(signal,clay,dashed);
   g+=draw(a,r===2?clay:ink);
   if(r===1)g+=half.map((v,i)=>dot(X(2*i),y0(v),3,clay)).join('')
  });
  const error=Math.max(...rec.map((x,i)=>Math.abs(x-signal[i])));
  return [g,stats(['粗层',20+' 点'],['最大绝对误差',fmt(error,4),true])]
 },[['只留粗层',()=>[0,0]],['加回残差',()=>[100,0]],['粗量化',()=>[100,.2]]])
};
experiments.twoLayer=c=>{
 const stages=['输入','隐藏层','预测值','损失','回传输出层','回传输入层','更新参数'];
 const model=diagram(c,'二输入、两个线性隐藏单元和一个标量输出，逐步计算预测误差和各参数的梯度。',282,[['步骤',0,6,2,1,i=>stages[i]],['学习率',0,.3,.1,.01]],(n,a)=>{
  const ws=[1,.5,.5,.7,1,2],grad=[1.05,2.1,2.1,4.2,2.1,1.995],w=ws.map((v,i)=>v-(n===6?a*grad[i]:0));
  const h1=w[0]*.5+w[1],h2=w[2]*.5+w[3],y=h1*w[4]+h2*w[5];
  const positions=[[34,66],[34,216],[235,66],[235,216],[426,141]];
  const pairs=[[0,2],[1,2],[0,3],[1,3],[2,4],[3,4]],places=[[130,46],[93,193],[98,89],[130,239],[340,78],[340,207]];
  let g='';
  const x=i=>positions[i][0],v=i=>positions[i][1];
  pairs.forEach(([u,t],i)=>{
   const back=n<6&&n>=(i>=4?4:5),active=n>=(i>=4?2:1),[px,py]=places[i];
   g+=seg(x(u),v(u),x(t),v(t),back?clay:active?ink:line,back?3:1.8,active?'':dashed);
   g+=text(px,py,(back?'∂':'w')+(i+1)+' '+Number((back?grad[i]:w[i]).toFixed(4)),back?'accent':'secondary','middle','style="paint-order:stroke;stroke:#f4f2e8;stroke-width:5px"')
  });
  [.5,1,h1,h2,y].forEach((z,i)=>{
   const seen=i<2||i<4&&n>=1||i===4&&n>=2;
   g+=dot(x(i),v(i),29,i===4?blush:leaf)+text(x(i),v(i)+5,seen?Number(z.toFixed(3)):'?','legend');
   g+=text(x(i),v(i)-37,['x₁','x₂','h₁','h₂','ŷ'][i],'legend')
  });
  const l=.5*(y-.8)**2;
  g+=text(230,274,n===6?'新权重下重新前向计算':n>=4?'橙色数字为梯度':'目标 y = 0.8','accent');
  return [g,stats(['预测',n>=2?fmt(y,4):'—'],['误差',n>=3?fmt(y-.8,4):'—'],['损失',n>=3?fmt(l,5):'—',true])]
 },[['从头算',()=>[0,.1]],['看梯度',()=>[5]],['更新一次',()=>[6]]]);
 play(model,0,1270,'逐步计算')
};

experiments.attention=c=>{
 const words=['书柜','重','它','搬出','书房'],vv=[-.5,1,.25,-.3,.8];
 diagram(c,'示意一个查询怎样把注意力分配给候选词，并从值向量读出结果',267,[['相对分数',-3,3,-1.5,.1],['温度 T',.2,3,1,.1]],(x,t)=>{
  const raw=[1-x,-1,0,.15,1+x],ex=raw.map(v=>Math.exp(v/t)),p=ex.map(v=>v/sum(ex));
  let g=text(230,23,'查询来自「它」','legend')+dot(230,43,7,ink);
  p.forEach((v,i)=>{
   const X=54+i*88;
   g+=path('M230 43Q'+(230+(X-230)*.28)+' 102 '+X+' 134',v===Math.max(...p)?clay:ink,1+12*v,'opacity="'+(.35+.64*Math.sqrt(v))+'"');
   g+=rect(X-37,133,74,43,v===Math.max(...p)?blush:leaf,6)+text(X,161,words[i],'legend')+text(X,202,fmt(v*100,1)+'%')+text(X,236,'V='+vv[i],'secondary')
  });
  return [g,stats(['输出分量',fmt(sum(p.map((u,i)=>u*vv[i])),3),true],['权重和',fmt(sum(p))])]
 },[['偏向书柜',()=>[-2,1]],['两词同分',()=>[0,1]],['偏向书房',()=>[2,1]]])
};
experiments.mask=c=>{
 const tokens=['起','我','爱','看','书'],target=['我','爱','看','书','止'];let leak=false;
 diagram(c,'因果掩码控制每一行能读到哪些输入，目标比输入左移一位',280,[['预测行',1,5,3]],n=>{
  let g=text(59,28,'输入 →','secondary')+text(384,28,'监督目标','secondary');
  tokens.forEach((s,i)=>{g+=text(117+i*44,28,s,'legend')});
  for(let i=0;i<5;i++){
   const y=45+44*i;
   if(i===n-1)g+=rect(9,y-3,442,43,'#f4dbbf',5);
   g+=text(45,y+24,'第 '+(i+1)+' 行',i===n-1?'accent':'secondary')+text(384,y+25,target[i],'legend');
   for(let j=0;j<5;j++){
    const on=leak||j<=i,X=98+44*j;
    g+=rect(X,y,38,36,!on?'#e5e5da':j===i+1?clay:i===n-1?ink:leaf,4)+text(X+19,y+24,on?'✓':'×','','middle',(on&&(j===i+1||i===n-1))?'style="fill:white"':'')
   }
  }
  return [g,stats(['可见输入',tokens.slice(0,leak?5:n).join(' ')],['目标',target[n-1],true]),+leak];
 },[['因果掩码',()=>{leak=false}],['移除掩码',()=>{leak=true}]])
};
experiments.debug=c=>{
 all('.pair h3,.chapter>h3',c.closest('article')).filter(el=>/^0[1-7] · /.test(el.textContent)).forEach((el,n)=>{el.id='diagnosis-'+(n+1)});
 const names=['突然跳高','不下降','周期振荡','过早变平','泛化差距','验证不动','验证抖动'];
 let state=0;
 const train=[x=>.15+.8*Math.exp(-5*x)+(x>.63?.59+.1*Math.cos(101*x):0),x=>.55+.21*Math.sin(60*x)+.12*Math.sin(113*x),x=>.15+.6*Math.exp(-4*x)+.14*Math.sin(29*x)**2,x=>.62+.26*Math.exp(-5*x)];
 const val=[x=>.49+.46*Math.exp(-4*x),x=>.83+.03*Math.sin(x*4),x=>.21+.66*Math.exp(-3*x)+(.06+.16*x)*Math.sin(96*x)*Math.cos(19*x)];
 diagram(c,'切换训练和验证损失的七种典型走势',250,[],()=>{
  let g=grid(42,29,388,180,97,45)+seg(42,25,42,211)+seg(42,211,433,211)+text(42,17,'损失','','start')+text(407,240,'步数');
  g+=seg(182,16,210,16,ink,3)+text(219,21,'训练','','start');
  const plot=(f,z)=>curve(145,t=>[42+388*t,211-180*f(t)],z,3);
  g+=plot(train[state]||(x=>.08+.8*Math.exp(-4*x)),ink);
  if(state>=4){
   g+=seg(305,16,333,16,clay,3)+text(343,21,'验证','accent','start')+plot(val[state-4],clay)
  }
  return [g,stats(['先查',['首个异常批次','单批拟合情况','数据顺序与步长','梯度与容量','训练和验证分布','验证代码路径','验证样本量'][state],true])+'<a href="#diagnosis-'+(state+1)+'">查看诊断 0'+(state+1)+' →</a>',state];
 },names.map((title,i)=>[title,()=>{state=i}]))
};
experiments.transport=c=>{
 diagram(c,'两个宽度为一的均匀分布相对平移，比较 JS 散度和 Wasserstein 距离',252,[['平移距离',0,2.8,1.65,.05]],a=>{
  const x=t=>37+t*101;
  let g=seg(29,195,435,195)+N(5,i=>text(x(i),219,i)).join('');
  g+=rect(x(0),59,101,136,ink,3,'opacity=".52"')+rect(x(a),59,101,136,clay,3,'opacity=".43"');
  g+=text(x(.5),41,'真实 p','legend')+text(x(a+.5),83,'生成 q','accent');
  for(let j=0;j<4;j++){
   const p=.14+.24*j,Y=104+20*j;
   g+=seg(x(p),Y,x(p+a),Y,'#825235',1.5,'stroke-dasharray="5 4"')+dot(x(p),Y,4,ink)+dot(x(p+a),Y,4.5,clay)
  }
  const tv=Math.min(1,a);return [g,stats(['TV',fmt(tv)],['JS',fmt(tv*Math.log(2),3)],['W₁',fmt(a),true])]
 },[['完全重合',()=>[0]],['刚好分开',()=>[1]],['继续远离',()=>[2.5]]])
};
experiments.flow=c=>{
 diagram(c,'一维概率密度经过缩放和平移，水平拉长时高度降低，面积不变',258,[['尺度 a',.45,2,1.5,.05],['平移 b',-2,2,.1,.1]],(a,b)=>{
  const x=u=>230+33*u,y=(u,s,t)=>220-80*Math.exp(-.5*((u-t)/s)**2)/s;
  let g=grid(32,36,396,184,33,46)+seg(20,220,440,220)+N(7,i=>text(x(i*2-6),242,i*2-6)).join('');
  const D=N(200,i=>{let u=-6.2+12.4*i/199;return 'L'+x(u)+' '+y(u,a,b)}).join('');
  g+='<path d="M'+x(-6.2)+' 220'+D+'L'+x(6.2)+' 220Z" fill="#d5915e" opacity=".28"/>';
  g+=curve(200,t=>[x(12.4*t-6.2),y(12.4*t-6.2,1,0)],ink,2.5,'stroke-dasharray="5 4"')+curve(200,t=>[x(12.4*t-6.2),y(12.4*t-6.2,a,b)],clay,3);
  g+=text(20,22,'标准正态','','start')+text(440,22,'变换后','accent','end')+dot(x(b),y(b,a,b),5.5,clay);
  return [g,stats(['峰高',fmt(1/(Math.sqrt(2*Math.PI)*a),3)],['对数密度修正',fmt(-Math.log(a),3),true])]
 },[['恢复原分布',()=>[1,0]],['拉长一倍',()=>[2,0]],['只平移',()=>[1,1.5]]])
};
experiments.ddpm=c=>{
 diagram(c,'多步线性噪声日程下的信号与噪声系数曲线',266,[['时刻 t',0,1000,350,1],['末端 β',.005,.04,.02,.001]],(step,last)=>{
  const cum=[1];
  for(let i=0;i<1000;i++)cum.push(cum[i]*(1-(.0001+(last-.0001)*i/999)));
  const x=t=>37+t*.392,y=v=>219-181*v;
  let g=grid(37,38,392,181,98,45.25)+seg(37,219,429,219)+N(5,i=>text(x(250*i),245,i*250)).join('')+text(37,21,'信号系数','','start')+text(429,21,'噪声系数','accent','end');
  g+=seg(x(step),36,x(step),219,line,2,'stroke-dasharray="3 5"');
  const at=cum[step];
  for(let i=0;i<2;i++){
   const f=t=>Math.sqrt(i?1-cum[t]:cum[t]);
   g+=curve(251,t=>[x(1000*t),y(f(Math.round(1000*t)))],i?clay:ink,3)+dot(x(step),y(f(step)),6,i?clay:ink)
  }
  return [g,stats(['累计 ᾱ',fmt(at,5)],['信号',fmt(Math.sqrt(at),3)],['噪声',fmt(Math.sqrt(1-at),3),true])]
 },[['起点',()=>[0]],['中途',()=>[500]],['终点',()=>[1000]]])
};

experiments.raster=c=>{
 const n=14,values=N(n*n,i=>{const x=i%n-6.5,y=Math.floor(i/n)-6.5;
 const a=Math.abs(x);
 return (x*x+(y-.5)**2*1.62<31||y>=-5&&y<=0&&a<=4.5&&a>=-y-.5)?(a===2.5&&y===-.5?3:a===.5&&y===1.5?2:1):0});
 const model=diagram(c,'按行生成一个像素小猫，下一格只使用上方和左方已知的像素。右侧为该格的四个示例概率。',273,[['第几格',1,n*n,92]],m=>{
  const k=m-1,co=['#fff9ec','#dbb081','#bd6754',ink],x=i=>6+i%n*17.3,y=i=>16+Math.floor(i/n)*17.3;
  let g='';
  for(let i=0;i<n*n;i++)g+=rect(x(i),y(i),16.4,16.4,i<k?co[values[i]]:i===k?sky:'#dbdfd7',2);
  g+=rect(x(k)-1,y(k)-1,18,18,'none',2,'stroke="'+clay+'" stroke-width="2"')+text(347,31,'当前格的分布','legend');
  const above=k>=n?values[k-n]:0,left=k%n?values[k-1]:0,p=[.1,.1,.1,.1];p[above]+=.32;p[left]+=.28;
  p.forEach((v,i)=>{g+=rect(275,62+i*43,21,21,co[i])+rect(306,64+i*43,v*117,17,i===values[k]?clay:ink)+text(444,79+i*43,Math.round(100*v)+'%','','end')});
  g+=text(355,248,'真值概率 '+fmt(p[values[k]]),'accent');
  return [g,stats(['已知',k],['本格损失',fmt(-Math.log(p[values[k]]),3)+' nat',true])];
 },[['第一格',()=>[1]],['眼睛',()=>[89]],['最后一格',()=>[n*n]]]);
 play(model,0,65,'逐格揭开');
 pointOn(model,(xx,yy)=>{let i=Math.floor((xx-6)/17.3),j=Math.floor((yy-16)/17.3);if(i>=0&&i<n&&j>=0&&j<n)return [j*n+i+1]},false)
};

experiments.norm2=c=>{
 let tiny=true;
 const g=diagram(c,'在同一个词元内，两个分量先减均值，再除以稳定化的标准差。两项相等时，稳定项保证分母为正。',254,[['第一分量 a',-3,5,2,.05],['第二分量 b',-3,5,1,.05]],(a,b)=>{
  const m=(a+b)/2,v=(a-b)**2/4,e=tiny?0.00001:.25,r=(a-m)/Math.sqrt(v+e);
  let s='';
  [[a,b],[a-m,b-m],[r,-r]].forEach(([u,v],i)=>{
   const base=210,orig=51+i*78,k=i===2?110:30,Y=orig-5;
   s+=text(12,orig-24,['输入','减均值','除以尺度'][i],'legend','start')+seg(76,orig,366,orig)+seg(base,orig-23,base,orig+24,line,1.3,dashed);
   [u,v].forEach((t,j)=>{
    const x=base+t*k,y=Y+j*17,clr=j?clay:ink;
    s+=seg(base,y,x,y,clr,5)+dot(x,y,6,clr)+text(444,y+5,fmt(t,i===2?4:3),j?'accent':'','end')
   })
  });
  s+=text(230,248,'γ = 1      β = 0      ε = '+e,'secondary');
  return [s,stats(['均值',fmt(m,3)],['方差',fmt(v,4)],['归一化后均值','0',true])]
 },[['第一列',()=>{tiny=true;return [2,1]}],['第二列',()=>{tiny=true;return [0,2]}],['第三列',()=>{tiny=true;return [2,0]}],['第四列',()=>{tiny=true;return [4,1]}],['两项相等',()=>[1,1]],['放大 ε',()=>{tiny=false}],['ε 复原',()=>{tiny=true}]]);
};
experiments.nucleus=c=>{
 let mode=1;
 const words=['书','海','花','猫','雪','戏','展'],source=[.35,.25,.17,.11,.06,.04,.02];
 diagram(c,'“去看”之后的七个候选词。切换采样规则，横线标出纳入采样范围的最后一个词。',304,[['保留数 k',1,7,3],['概率门槛 p',.05,1,.8,.01],['温度',.3,2,1,.05]],(k,p,t)=>{
  const v=source.map(z=>z**(1/t)),pr=v.map(z=>z/sum(v)),cdf=pr.map((_,i)=>sum(pr.slice(0,i+1))),used=[k,1+cdf.findIndex(x=>x+1e-10>=p),1,7][mode],den=cdf[used-1];
  let s=text(22,22,'去看…','secondary','start')+text(146,22,'温度调整后','legend')+text(281,22,'累计','legend')+text(393,22,'可采概率','accent');
  words.forEach((w,i)=>{
   const y=48+i*38,yes=i<used;
   s+=rect(14,y-15,428,33,yes?'#fffaf1':'#f0eee4',4)+text(46,y+7,w,yes?'legend':'secondary')+rect(73,y-6,118*pr[i],15,yes?ink:line)+text(234,y+6,fmt(pr[i]*100,1)+'%','','end')+text(300,y+6,fmt(cdf[i],3))+text(394,y+6,yes?fmt(pr[i]/den,3):'—',yes?'accent':'secondary');
  });
  s+=seg(15,30+used*38,440,30+used*38,clay,2);
  return [s,stats(['候选数',used],['保留质量',fmt(den,3),true]),mode]
 },['Top-k','Top-p','贪心','全部'].map((s,i)=>[s,()=>{mode=i}]))
};
experiments.gLoss=c=>{
 const g=diagram(c,'判别器原始分数很负时，饱和损失对该分数的梯度趋近零，非饱和损失的梯度幅度接近一。',242,[['判别 logit',-7,7,-4,.05]],a=>{
  const X=z=>37+(z+7)*27.6,Y=p=>198-148*p,d=sigmoid(a);
  let s=grid(37,50,386.4,148,96.6,37)+seg(37,198,423,198)+text(21,202,'0')+text(21,55,'1');
  for(const j of [0,1]){
   const f=t=>j?1-sigmoid(t):sigmoid(t),co=j?clay:ink;
   s+=curve(200,t=>[X(t*14-7),Y(f(t*14-7))],co,2.7)+dot(X(a),Y(f(a)),6,co)+seg(32+j*190,20,65+j*190,20,co,3)+text(74+j*190,26,j?'非饱和梯度幅度':'原梯度幅度',j?'accent':'','start')
  }
  s+=seg(X(a),49,X(a),201,line,1,dashed)+text(X(-7),224,'−7')+text(X(0),224,'0')+text(X(7),224,'7');
  return [s,stats(['D',fmt(d,4)],['原梯度',fmt(-d,4)],['非饱和梯度',fmt(d-1,4),true])]
 },[['判为假',()=>[-6]],['无法区分',()=>[0]],['判为真',()=>[5]]]);
 pointOn(g,x=>[(x-37)/27.6-7])
};
experiments.coupling=c=>{
 const graph=diagram(c,'仿射耦合对横坐标相同的每条竖线进行缩放和平移。橘色线段在左、右网格中一一对应。',278,[['选中横坐标',-1,1,.6,.05],['伸缩强度 a',-.85,.85,.65,.05],['平移强度 b',-1,1,.65,.05]],(x,a,b)=>{
  const X=(i,u)=>121+218*i+93*u,Y=(i,u,v)=>146-33*(i?v*Math.exp(a*u)+b*Math.sin(3*u):v),d=Math.exp(a*x);
  let s=text(121,21,'原坐标  z','legend')+text(339,21,'变换后  x','legend');
  for(let i=0;i<2;i++){
   for(const z of N(11,k=>k/5-1)){
    s+=seg(X(i,z),Y(i,z,-1),X(i,z),Y(i,z,1),line,1.2)+curve(47,t=>[X(i,2*t-1),Y(i,2*t-1,z)],ink,z===0?2.5:1.2);
   }
   s+=seg(X(i,x),Y(i,x,-1),X(i,x),Y(i,x,1),clay,4)+dot(X(i,x),Y(i,x,0),5,clay);
   s+=text(121+218*i,267,i?'长度  '+fmt(2*d,3):'长度  2','accent')
  }
  s+=arrow(220,146,240,146,clay,2,6);
  return [s,stats(['面积倍率',fmt(d,3),true],['对数倍率',fmt(a*x,3)],['密度倍率',fmt(1/d,3)])]
 },[['只平移',()=>[.6,0,1]],['只拉伸',()=>[.8,.85,0]],['翻到左侧',()=>[-.8,.85,0]],['都打开',()=>[.6,.65,.65]]]);
 pointOn(graph,x=>[(x-(x<230?121:339))/93]);
 play(graph,0,90,'扫描竖线',.05)
};
experiments.scoreMixture=c=>{
 const graph=diagram(c,'两个等概率的干净信号分别是负一和一。随累计信号强度变化，正态混合分布从两峰变成一峰。观察边缘分数和后验均值。',275,[['带噪观测',-2.2,2.2,.35,.01],['累计 ᾱ',.02,.96,.78,.01]],(x,a)=>{
  const m=Math.sqrt(a),v=1-a,r=Math.sqrt(v),f=(z,i)=>.5*Math.exp(-.5*(z-i*m)**2/v)/Math.sqrt(2*Math.PI*v),q=z=>f(z,-1)+f(z,1),w=sigmoid(2*x*m/v),x0=2*w-1,score=(m*x0-x)/v;
  const X=t=>230+t*85,Y=h=>212-155*h;
  let g=grid(26,42,408,170,102,42.5)+seg(26,212,434,212)+text(20,21,'边缘密度','legend','start')+text(440,21,'箭头指向密度上升方向','accent','end');
  for(let j=-2;j<=2;j++)g+=text(X(j),235,j);
  for(let k of [-1,1])g+=curve(151,t=>[X(t*4.8-2.4),Y(f(t*4.8-2.4,k))],k<0?clay:line,1.7,dashed);
  g+=curve(201,t=>[X(t*4.8-2.4),Y(q(t*4.8-2.4))],ink,3)+seg(X(x),212,X(x),Y(q(x)),clay,1.5,dashed)+dot(X(x),Y(q(x)),6,clay);
  if(Math.abs(score)>.01)g+=arrow(X(x),Y(q(x))-13,X(x)+Math.tanh(score)*50,Y(q(x))-13,clay,2.5,Math.min(8,30*Math.abs(score)));
  g+=rect(26,251,408,14,leaf)+rect(26,251,408*(1-w),14,blush);
  return [g,stats(['分数',fmt(score,3),true],['原值为 +1',fmt(w,3)],['原值估计',fmt(x0,3)])]
 },[['两个峰',()=>[.35,.89]],['合成一峰',()=>[.35,.21]],['中心',()=>[0,.89]]]);
 pointOn(graph,x=>[(x-230)/85])
};

experiments.collar=c=>{
 let has=true;
 const g=diagram(c,'项圈特征在猫、狗中出现的概率不同。带宽表示联合概率，比较只保留观察到的特征后两类的占比。',228,[['狗的先验',.01,.99,.25,.01],['狗戴项圈',0,1,.7,.01],['猫戴项圈',0,1,.1,.01]],(p,d,b)=>{
  const h=x=>has?x:1-x,v=[p*h(d),(1-p)*h(b)],S=sum(v);
  let a='';
  for(let i=0;i<2;i++){
   const k=[p,1-p][i],x=22,y=42+74*i,color=[sky,blush][i];
   a+=text(x,y-12,['狗','猫'][i]+'   '+fmt(k)+' × '+fmt(i===0?h(d):h(b))+' = '+fmt(v[i],3),'','start')+rect(x,y,416,30,'#fffcf5')+rect(x,y,416*k,30,color,3)+rect(x,y,416*v[i],30,i?clay:ink,3)
  }
  a+=rect(22,183,416,31,'#fffcf5');
  if(S>0)a+=rect(22,183,416*v[0]/S,31,ink)+rect(22+416*v[0]/S,183,416*v[1]/S,31,clay);
  a+=text(230,174,has?'只看戴项圈的动物':'只看不戴项圈的动物','secondary');
  return [a,stats(['狗的后验',S?fmt(100*v[0]/S,1)+'%':'无样本',true],['预测',S?Math.abs(v[0]-v[1])<1e-10?'并列':v[0]>v[1]?'狗':'猫':'证据概率为零']),has?0:1]
 },[['戴项圈',()=>{has=true}],['没戴项圈',()=>{has=false}],['原分布',()=>{has=true;return [.25,.7,.1]}]]);
};
experiments.folds=c=>{
 const groups=[[9,1,1],[6,1,3],[3,2,2],[7,1,2],[8,2,0]],f=a=>2*a[0]/(2*a[0]+a[1]+a[2]);
 const scores=groups.map(f),m=avg(scores),se=Math.sqrt(sum(scores.map(s=>(s-m)**2))/20),combined=f(N(3,i=>sum(groups.map(row=>row[i]))));
 const g=diagram(c,'五折交叉验证。每轮只将一折作为验证集，最右侧的测试集在所有轮次中都保持独立。',300,[['查看轮次',1,5,1]],k=>{
  let a='';
  for(let i=0;i<5;i++){
   let x=57+43*i,y=43+i*37;
   a+=text(x+20,25,'ABCDE'[i],'legend')+text(29,y+20,i+1,'secondary');
   for(let j=0;j<5;j++)a+=rect(57+j*43,y,40,31,i===j?clay:leaf,4,'opacity="'+(i===k-1?1:.55)+'"');
   a+=rect(286,y,36,31,'#d5d5ca')+text(361,y+20,fmt(scores[i],3),i===k-1?'accent':'secondary');
   if(i===k-1)a+=rect(48,y-2,353,35,'none',5,'stroke="'+ink+'" stroke-width="1.5"')
  }
  a+=text(304,25,'测试','secondary')+text(362,25,'F1','legend');
  const r=groups[k-1];
  a+=text(225,249,'TP  '+r[0]+'       FP  '+r[1]+'       FN  '+r[2],'legend')+dot(43,281,6,ink)+text(59,286,'训练','','start')+dot(169,281,6,clay)+text(185,286,'验证','','start')+text(330,286,'SE ≈ '+fmt(se,3),'secondary');
  return [a,stats(['分折平均 F1',fmt(m,3),true],['合并 F1',fmt(combined,3)])]
 });
 play(g,0,1010,'轮换验证集')
};
experiments.fluency=c=>{
 const pairs=[['他没回家。',.95,.79],['他回家了。',.12,.98],['他没去往家中。',.91,.34]];
 const g=diagram(c,'三种译文的示意打分。调节权重观察哪种翻译排在第一。',254,[['流畅度权重',0,1,.5,.01]],r=>{
  const scores=pairs.map(([,a,b])=>(1-r)*a+r*b),w=scores.indexOf(Math.max(...scores));
  let s=dot(64,16,6,ink)+text(81,21,'忠实度贡献','','start')+dot(241,16,6,clay)+text(258,21,'流畅度贡献','','start');
  pairs.forEach(([label,a,b],j)=>{
   const Y=51+69*j,U=(1-r)*344*a,V=r*344*b;
   s+=text(18,Y+4,(w===j?'✓  ':'')+label,w===j?'accent':'','start')+rect(18,Y+16,344,22,'#fffdf6')+rect(18,Y+16,U,22,ink)+rect(18+U,Y+16,V,22,clay)+text(437,Y+33,fmt(scores[j],3),'legend','end')
  });
  return [s,stats(['选中的译文',pairs[w][0],true])]
 },[['两项兼顾',()=>[.5]],['只看流畅度',()=>[1]],['只看忠实度',()=>[0]]])
};
experiments.surprise=c=>{
 const g=diagram(c,'概率每减半一次，意外度就多一比特。选择指定的意外度反推出概率。',210,[['意外度',0,10,3,.1,v=>v+' bit']],s=>{
  const v=2**(-s),X=p=>36+p*394,Y=h=>182-h*15.4;
  let a=grid(36,28,394,154,98.5,30.8)+curve(201,u=>[X(2**(-10*u)),Y(10*u)],ink,3);
  for(let j=0;j<=4;j++)a+=text(X(j/4),204,j/4);
  for(let j=0;j<=10;j+=2)a+=text(20,Y(j)+5,j);
  a+=text(38,17,'bit','secondary')+text(448,204,'p')+seg(X(v),Y(s),X(v),182,clay,2,dashed)+seg(36,Y(s),X(v),Y(s),clay,2,dashed)+dot(X(v),Y(s),6,clay);
  return [a,stats(['条件概率',fmt(v,5)],['意外度',fmt(s,1)+' bit',true])]
 },[['二选一',()=>[1]],['八选一',()=>[3]],['罕见',()=>[10]]]);
 pointOn(g,x=>[-Math.log2(clip((x-36)/394,1/1024,1))])
};

const miniCorpus=['i love pku .','i like thu .','you love pku .','you do not like thu .'].map(x=>x.split(' ').concat('STOP'));
const vocabMini=[...new Set(miniCorpus.flat()),'UNK'];
const countMini=(ctx,w)=>{
 let hits=0,total=0;
 for(const sample of miniCorpus){
  const line=['S','S',...sample];
  for(let i=2;i<line.length;i++)if(ctx.every((q,j)=>q===line[i-ctx.length+j])){total++;if(line[i]===w)hits++}
 }
 return [hits,total]
};
experiments.gramWindow=c=>{
 let selected=0;
 const samples=[miniCorpus[1],['you','like','pku','.','STOP'],['i','hate','thu','.','STOP']];
 const g=diagram(c,'用四句训练语料预测屏幕上的一行词。浅绿是可见历史，橙色是当步预测项。每个词的条件概率重新计数。',300,[['阶数 n',1,3,2],['预测位置',1,5,2],['加性常数',0,1,0,.05]],(order,j,k)=>{
  const words=samples[selected],raw=['S','S',...words.map(v=>vocabMini.includes(v)?v:'UNK')];
  const d=N(5,i=>{
   const h=raw.slice(i+3-order,i+2),[a,t]=countMini(h,raw[i+2]),den=t+vocabMini.length*k;
   return {a,t,p:den?(a+k)/den:null,h}
  }),here=d[j-1],x=i=>40+63*i;
  let a='';
  raw.forEach((w,i)=>{
   const hl=i>j+1-order&&i<j+1;
   a+=rect(x(i)-29,37,58,43,hl?leaf:i===j+1?blush:'#fcfaf2')+text(x(i),64,w,i===j+1?'accent':'')
  });
  a+=text(x(j+1),23,'预测','accent');
  a+=text(230,107,'上下文  '+(here.h.join(' ')||'空')+'     ·     目标  '+raw[j+1],'legend');
  a+=text(230,136,'共同出现  '+here.a+'  次      上下文出现  '+here.t+'  次','secondary');
  a+=text(230,164,here.p===null?'历史未见，分母为零':'('+here.a+' + '+k+') / ('+here.t+' + '+vocabMini.length+' × '+k+') = '+fmt(here.p,4),'accent');
  d.forEach(({p},i)=>{
   const X=61+85*i;
   a+=rect(X-27,186,54,65,'#fffcf6')+(p==null?'':rect(X-27,251-65*p,54,65*p,i===j-1?clay:ink))+text(X,273,words[i])+text(X,294,p===null?'—':fmt(p,3),i===j-1?'accent':'')
  });
  const ppl=d.some(t=>t.p===0)?'∞':d.some(t=>t.p==null)?'未定义':fmt(Math.exp(-avg(d.map(t=>Math.log(t.p)))),3);
  return [a,stats(['整句 PPL',ppl,true],['词表大小',vocabMini.length]),selected]
 },['i like thu','you like pku','i hate thu'].map((s,i)=>[s,()=>{selected=i;return [2,2,0]}]));
 pointOn(g,(x,y)=>y<84&&x>131?[null,Math.round((x-40)/63)-1]:y>=183?[null,1+Math.round((x-61)/85)]:null,false);
 play(g,1,1080,'沿句子预测')
};
experiments.mixLM=c=>{
 const probs=[[.84,.68,.25],[.75,.54,.25],[0,.49,.15],[0,0,.24],[.72,.51,.35],[.89,.69,.20]];
 const g=diagram(c,'三种语言模型分别给六个验证词打分。每轮把责任按权重与当前预测的乘积分配，再更新全局混合权重。',273,[['重估轮数',0,30,0]],n=>{
  let weights=[1/3,1/3,1/3],P=[],resp=[];
  for(let t=0;t<=n;t++){
   P=probs.map(row=>sum(row.map((p,i)=>p*weights[i])));
   resp=probs.map((row,r)=>row.map((p,i)=>weights[i]*p/P[r]));
   if(t<n)weights=N(3,j=>avg(resp.map(row=>row[j])))
  }
  const colors=[ink,clay,gold],C=['三元','二元','一元'];
  let a='';
  weights.forEach((v,i)=>{a+=dot(18+149*i,17,6,colors[i])+text(32+149*i,22,C[i]+' '+fmt(v,3),'','start')});
  a+=text(204,53,'分给各模型的责任','secondary')+text(402,53,'混合概率','secondary');
  resp.forEach((row,r)=>{
   const y=66+34*r;
   a+=text(18,y+17,r+1);
   let x=43;
   row.forEach((v,j)=>{a+=rect(x,y,309*v,24,colors[j],1);x+=309*v});
   a+=text(403,y+18,fmt(P[r],3))
  });
  return [a,stats(['验证对数似然',fmt(sum(P.map(v=>Math.log(v))),3),true],['PPL',fmt(Math.exp(-avg(P.map(v=>Math.log(v)))),3)])]
 },[['等权',()=>[0]],['第一轮',()=>[1]],['三十轮',()=>[30]]]);play(g,0,480,'更新权重')
};
experiments.smooth=c=>{
 const g=diagram(c,'一个上下文后只出现过两个词，其余词从未出现过。看添加相同计数后，概率总量如何在两组之间移动。',249,[['词表大小',3,40,12],['两词各出现',1,40,1],['平滑 δ',0,1,1,.05]],(n,c,k)=>{
  const den=2*c+n*k,known=(c+k)/den,unseen=k/den,K=2*known;
  let a=text(23,24,'两种已见词','legend','start')+text(438,24,(n-2)+' 种未见词','accent','end');
  a+=rect(22,38,416*K,36,ink,4)+rect(22+416*K,38,416*(1-K),36,clay,4);
  const w=416/n;
  for(let j=0;j<n;j++){
   const h=(j<2?known:unseen)*236;
   a+=rect(22+j*w,217-h,w-2,h,j<2?ink:clay,2)
  }
  a+=seg(22,217,438,217)+text(230,241,'每一根柱子代表词表中的一个词','secondary');
  return [a,stats(['单个已见',fmt(known,3)],['单个未见',fmt(unseen,3)],['未见总量',fmt(100*(1-K),1)+'%',true])]
 },[['原始计数',()=>[12,1,0]],['加一',()=>[12,1,1]],['缩小增量',()=>[12,1,.1]],['增加观测',()=>[12,20,1]]])
};
experiments.kn=c=>{
 const g=diagram(c,'三种后续词分别和多少种不同的前词搭配。改变同一个固定搭配的计数，对比总词频与不同前缀数。',280,[['固定搭配次数',1,60,30]],n=>{
  const names=['弗朗西斯科','咖啡','茶'],counts=[[n,0,0],[0,2,1],[0,4,3],[0,1,0],[0,2,3]],t=N(3,i=>sum(counts.map(row=>row[i]))),r=N(3,i=>counts.filter(row=>row[i]>0).length);
  let a=names.map((w,i)=>text(147+i*125,24,w,'legend')).join('');
  ['圣','买','喝','磨','泡'].forEach((v,j)=>{
   const y=39+j*36;
   a+=text(51,y+21,v,'legend');
   counts[j].forEach((v,i)=>{a+=rect(91+i*125,y,112,32,v?leaf:'#fffcf5')+text(147+i*125,y+22,v||'·',v?'':'secondary')})
  });
  a+=text(47,238,'词频','secondary')+text(47,266,'接续','secondary');
  names.forEach((_,j)=>a+=text(147+j*125,238,fmt(t[j]/sum(t),3))+text(147+j*125,266,fmt(r[j]/sum(r),3),'accent'));
  return [a,stats(['词频最高',names[t.indexOf(Math.max(...t))]],['不同前词最多','咖啡',true])]
 },[['六次',()=>[6]],['六十次',()=>[60]]])
};

experiments.orderWords=c=>{
 let flip=false,bag=false;
 const g=diagram(c,'把猫与狗调换位置。在相同词向量下比较平均池化和按主宾位置计算的上下文，预测下一词。',280,[],()=>{
  const words=flip?['狗','追','猫']:['猫','追','狗'],e={'猫':[1,0],'狗':[0,1],'追':[.2,.2]},weights=bag?[1/3,1/3,1/3]:[1,.5,0];
  const v=[0,1].map(i=>sum(words.map((s,j)=>e[s][i]*weights[j]))),p=sigmoid(3*(v[0]-v[1]));
  let a='';
  words.forEach((s,j)=>{
   const x=77+130*j;
   a+=rect(x-53,13,106,40,j===1?'#fffcf4':leaf,5)+text(x,39,s,'legend')+text(x,80,'['+e[s].join(', ')+']')+text(x,109,'× '+(bag?'⅓':weights[j]),'accent');
   if(weights[j])a+=arrow(x,116,210+35*(j-1),151,ink,1.5+weights[j]*2)
  });
  a+=rect(399,13,46,40,blush,5)+text(422,39,'?','legend')+rect(112,154,200,40,leaf,5)+text(212,180,'h = ['+v.map(x=>fmt(x,2)).join(', ')+']','legend');
  [p,1-p].forEach((q,j)=>{const Y=214+35*j;a+=text(39,Y+15,['喵','汪'][j],'legend')+rect(83,Y,280,21,'#fdfaf1')+rect(83,Y,280*q,21,j?clay:ink)+text(442,Y+16,fmt(q*100,1)+'%','','end')});
  return [a,stats(['权重',bag?'等权':'按位置'],['预测',Math.abs(p-.5)<1e-8?'并列':p>.5?'喵':'汪',true]),(bag?2:0)+(+flip)]
 },['猫追狗','狗追猫','平均 · 猫追狗','平均 · 狗追猫'].map((s,i)=>[s,()=>{bag=i>1;flip=i%2===1}]))
};
experiments.lmParams=c=>{
 let route=0;
 diagram(c,'固定历史窗口的神经语言模型参数量分解。可比较直连、去掉直连和共享位置权重。',253,[['词表 V',2000,48000,18000,1000],['维度 d',10,140,60,10],['隐层 H',20,300,100,10],['历史长度',1,8,3]],(v,d,h,k)=>{
  const sizes=[v*d,k*d*v*+(route===0),d*h*(route===2?1:k),h*v,v+h],tot=sum(sizes),n=['嵌入 M','直连 A','隐层 T','输出 W','偏置'];
  let a='';
  sizes.forEach((q,i)=>{
   const y=i*49+11;
   a+=text(8,y+19,n[i],'','start')+rect(86,y,234,26,'#fffcf4')+rect(86,y,234*q/tot,26,i===1?clay:ink)+text(448,y+19,q.toLocaleString('en-US'),'','end')
  });
  return [a,stats(['总参数',tot.toLocaleString('en-US'),true],['直连占比',fmt(100*sizes[1]/tot,1)+'%']),route]
 },['保留直连','去掉直连','共享隐层'].map((s,j)=>[s,()=>{route=j}]))
};
experiments.phraseFilter=c=>{
 const versions=[['我','喜','欢','这','本','书'],['我','很','喜','欢','这','本','书'],['我','很','喜','欢','欢','喜','书']];
 let choice=0;
 const g=diagram(c,'用同一个宽度为二的卷积核从字符序列中寻找相邻的喜和欢。交换次序得到不同的输出。',273,[['窗口末端',2,6,3]],t=>{
  const seq=versions[choice],n=seq.length,x=j=>230+(j-(n-1)/2)*61;
  let a='',pool=[];
  for(let j=0;j<n;j++){
   const hit=j===t-2||j===t-1;
   a+=rect(x(j)-27,16,54,44,hit?blush:'#fcfbf1')+text(x(j),44,seq[j],'legend')+text(x(j),85,seq[j]==='喜'?'[1,0]':seq[j]==='欢'?'[0,1]':'[0,0]');
   if(j>0){
    const val=Math.max(0,+(seq[j-1]==='喜')+ +(seq[j]==='欢')-1);pool.push(val);
    const X=x(j)-30.5;
    a+=rect(X-24,136,48,38,val?leaf:'#fffcf6')+text(X,160,val,'legend');
    if(j===t-1)a+=arrow(x(j-1),91,X-4,132,clay)+arrow(x(j),91,X+4,132,clay);
    a+=seg(X,178,230,224,val?ink:line,val?2:1.2)
   }
  }
  a+=rect(145,218,170,42,leaf)+text(230,245,'最大池化  '+Math.max(...pool),'legend');
  return [a,stats(['当前短语',seq.slice(t-2,t).join('')],['响应',pool[t-2],true],['均值',fmt(avg(pool),3)]),choice]
 },['喜欢','插入一个字','再放入欢喜'].map((s,i)=>[s,()=>{choice=i;g.inputs[0].max=versions[i].length;return [i===0?3:i===1?4:6]}]));
 play(g,0,920,'滑动窗口');
 pointOn(g,x=>[Math.round((x-230)/61+(versions[choice].length-1)/2)+1],false)
};
experiments.gruCell=c=>{
 const g=diagram(c,'门控循环单元的一维计算。重置门调节旧状态怎样参与候选计算，更新门调节最后混合比例。',249,[['保留权重 z',0,1,.7,.01],['重置门 r',0,1,.25,.01],['输入贡献',-1,1,-.4,.05]],(z,r,x)=>{
  const h=.8,v=Math.tanh(x+r*h),y=z*h+(1-z)*v;
  let a=text(16,20,'h 旧 = 0.8','legend','start')+text(445,20,'h 新','legend','end');
  a+=seg(16,48,136,48,ink,3)+seg(159,48,324,48,ink,1+6*z)+arrow(356,48,446,48,ink,3)+seg(55,48,55,172,clay,2)+arrow(55,172,128,172,clay,1+6*r)+seg(224,172,339,172,clay,2)+arrow(339,153,339,70,clay,1+6*(1-z));
  a+=ringNode(148,48,'×',18)+ringNode(55,117,'×',18)+ringNode(339,48,'+',18)+ringNode(339,172,'×',18)+rect(131,151,99,42,blush)+text(181,177,'tanh','legend');
  a+=text(238,35,fmt(z*h,3))+text(148,87,'z = '+fmt(z))+text(86,123,'r = '+fmt(r),'accent','start')+text(181,140,'输入 '+fmt(x),'accent')+arrow(181,101,181,120,clay)+text(278,159,fmt(v,3),'accent')+text(339,215,'1 − z = '+fmt(1-z),'accent')+text(356,112,fmt((1-z)*v,3),'accent','start')+text(444,76,fmt(y,3),'','end')
  return [a,stats(['候选',fmt(v,3)],['新状态',fmt(y,3),true])]
 },[['重置候选',()=>[.7,0,-.4]],['只保留旧值',()=>[1,0,-.4]],['只用候选',()=>[0,1,-.4]]])
};

experiments.bio=c=>{
 let mode=0;
 const words='China Mobile is a communication giant in east Asia'.split(' '),widths=[78,89,39,38,166,69,43,69,61];
 const g=diagram(c,'同一句话在词性、名词块和命名实体任务中的不同标记。高亮背景标出抽取的片段。',250,[],()=>{
  const labs=[['N','N','V','DT','N','N','P','ADJ','N'],['B','I','O','B','I','I','O','B','I'],['B-Org','I-Org','O','O','O','O','O','O','B-Loc']][mode];
  let a='',left=18,y=15,grp=0;
  words.forEach((v,i)=>{
   if(i===5){left=100;y+=111}
   const l=labs[i],bg=l==='O'?'#f6f3ea':mode===0?l==='N'?leaf:l==='V'?blush:'#f8f4e9':l.startsWith('B')?(++grp%2?leaf:blush):grp%2?leaf:blush;
   a+=rect(left,y,widths[i]-3,79,bg,4)+text(left+widths[i]/2-2,y+28,v,'legend')+text(left+widths[i]/2-2,y+59,l,l==='O'?'secondary':'accent');left+=widths[i]
  });
  a+=text(230,236,['简化词性标签','B 开头，I 延续，O 在块外','Org 组织 · Loc 地点'][mode],'secondary');
  return [a,stats(['标注结果',['5 个名词','3 个名词块','2 个实体'][mode],true]),mode]
 },['词性','名词块','命名实体'].map((s,i)=>[s,()=>{mode=i}]))
};
experiments.wordBreak=c=>{
 const chars=[...'南京市长江大桥'];
 let borders=[3];
 const g=diagram(c,'中文分词，选中字符作为词首。内部显示由词界推得的 BMES 序列。',203,[['待切位置',2,7,4]],j=>{
  const p=[0,...borders.sort((a,b)=>a-b),7];
  let a='',words=[];
  for(let i=0;i<p.length-1;i++){
   const l=p[i],r=p[i+1],x=13+l*62;
   a+=rect(x,34,(r-l)*62-5,106,i%2?blush:leaf,5);
   for(let t=l;t<r;t++)a+=text(41+t*62,78,chars[t],'legend')+text(41+t*62,113,r===l+1?'S':t===l?'B':t===r-1?'E':'M','secondary');
   words.push(chars.slice(l,r).join(''))
  }
  a+=arrow(41+62*(j-1),6,41+62*(j-1),28,clay,2.4)+text(230,181,words.join('  /  '),'legend');
  return [a,stats(['词数',words.length],['当前字',chars[j-1],true])]
 },[['这里分合',([j])=>toggle(j-1)],['桥名',()=>{borders=[3];return [4]}],['另一种切法',()=>{borders=[2,4];return [3]}],['逐字',()=>{borders=[1,2,3,4,5,6]}]]);
 function toggle(v){if(v>0&&v<7)borders=borders.includes(v)?borders.filter(p=>p!==v):borders.concat(v)}
 pointOn(g,x=>{const j=Math.floor((x-13)/62);toggle(j);return [j+1]},false)
};
const toyTags=(p,k=4)=>{
 const emit=[[.25,.02],[.17,.32],[.04,.54],[.39,.01]],trans=[[p,1-p],[.86,.14]],start=[.85,.15];
 const s=[],b=[],m=[];
 for(let j=0;j<k;j++){
  const back=[];
  s.push([0,1].map(v=>{
   const c=j?s[j-1].map((x,i)=>x*trans[i][v]):[start[v]];
   back.push(c.indexOf(Math.max(...c)));
   return Math.max(...c)*emit[j][v]
  }));
  b.push(back);
  m.push([0,1].map(v=>(j?sum(m[j-1].map((x,i)=>x*trans[i][v])):start[v])*emit[j][v]))
 }
 const opt=[s[k-1][1]>s[k-1][0]?1:0];
 for(let j=k-1;j>0;j--)opt.unshift(b[j][opt[0]]);
 return {s,b,m,opt};
};
experiments.tagPath=c=>{
 let total=false;
 const words=['fruit','flies','like','bananas'];
 const g=diagram(c,'两种词性的隐马尔可夫模型。每个节点写出以此词性结尾的最佳前缀分数或前向概率，线条标出保留的前驱。',281,[['读到第几词',1,4,2],['名词接名词',.05,.95,.44,.01]],(k,p)=>{
  const {s,b,m,opt}=toyTags(p,k),X=i=>82+i*110,Y=i=>91+109*i;
  let a='';
  for(let i=1;i<4;i++)for(let j=0;j<2;j++)for(let t=0;t<2;t++){
   const best=i<k&&b[i][t]===j,on=best&&opt[i]===t&&!total;
   a+=seg(X(i-1),Y(j),X(i),Y(t),on?clay:i<k&&(total||best)?ink:'#bbc4b8',on?3.8:1.6,!total&&!best?dashed:'')
  }
  for(let i=0;i<4;i++){
   a+=text(X(i),28,words[i],i===k-1?'accent':'legend');
   for(let j=0;j<2;j++){
    const v=i>=k?null:(total?m:s)[i][j],x=X(i),y=Y(j),chosen=!total&&i<k&&opt[i]===j;
    a+=rect(x-38,y-21,76,42,i>=k?'#fefbf2':chosen?blush:leaf,6)+text(x,y+5,v==null?'—':fmt(v,3),'');
    if(i===0)a+=text(18,y+5,['N','V'][j],'legend')
   }
  }
  a+=text(225,260,total?'每条入边按转移概率加权求和':'橙色是读完当前前缀后的最优路径','secondary');
  const best=Math.max(...s[k-1]);
  return [a,stats([total?'观测概率':'最优联合概率',fmt(total?sum(m[k-1]):best,6),true],['最佳前缀',opt.map(j=>'NV'[j]).join(' · ')]),+total]
 },[['最大值',()=>{total=false}],['求和',()=>{total=true}],['读前两个词',()=>{total=false;return [2,.44]}],['读完整句',()=>{total=false;return [4,.44]}]]);
 play(g,0,1290,'逐词解码')
};

experiments.perceive=c=>{
 let after=false;
 diagram(c,'giant 被错标为形容词时，名词与形容词相关的两组特征如何更新。未激活的特征保持不变。',277,[['步长 η',.01,1,1,.01]],lr=>{
  const w=[.25,.15,-.08,.30,.12,.04],delta=[1,1,0,-1,-1,0],v=w.map((z,i)=>z+(after?lr*delta[i]:0));
  let a=text(16,25,'条件与标签','legend','start')+text(222,25,'原权重','legend')+text(312,25,'变化','legend')+text(413,25,'现权重','legend');
  const names=['giant · N','后缀 ant · N','前词 the · N','giant · ADJ','后缀 ant · ADJ','前词 the · ADJ'];
  names.forEach((s,i)=>{
   const y=57+i*39;
   a+=rect(8,y-19,443,34,delta[i]===0?'#f9f5eb':delta[i]>0?leaf:blush,3,'opacity=".78"')+text(17,y+5,s,'','start')+text(222,y+5,fmt(w[i]))+text(312,y+5,(after&&delta[i]>0?'+':'')+fmt(v[i]-w[i]),'accent')+text(413,y+5,fmt(v[i]))
  });
  const n=v[0]+v[1],ad=v[3]+v[4];
  return [a,stats(['N',fmt(n)],['ADJ',fmt(ad)],['预测',n>ad?'N':'ADJ',true]),+after]
 },[['更新前',()=>{after=false}],['更新一次',()=>{after=true}]])
};
const phraseScores=z=>[.4+.9+z,.4+.1,.42+.9-.3,.42+.1+.4];
experiments.tagBeam=c=>{
 let useAll=false;
 diagram(c,'giant 和 in 的四种词性组合。宽度为一时只保留第一步的最高分，可能漏掉全局最佳。',253,[['N → P 加分',-.6,1.8,1.2,.05]],z=>{
  const scores=phraseScores(z),best=useAll?scores.indexOf(Math.max(...scores)):2;
  let a=text(69,23,'giant','legend')+text(227,23,'in','legend')+text(386,23,'总分','legend');
  for(let i=0;i<4;i++){
   const src=i<2?0:1,out=i%2,v=[z,0,-.3,.4][i],y=58+53*i,active=useAll||src===1;
   a+='<g opacity="'+(active?1:.36)+'">'+rect(12,y-18,113,36,src===0?leaf:blush)+text(68,y+6,src===0?'N   0.40':'ADJ   0.42')+arrow(128,y,171,y,ink,1.7)+rect(174,y-18,100,36,'#fffdf4')+text(224,y+6,out===0?'P   0.90':'N   0.10')+text(315,y+5,(v<0?'':'＋')+fmt(v),v!==0?'accent':'secondary')+rect(359,y-18,90,36,best===i?blush:'#fffcf4')+text(404,y+6,fmt(scores[i]),'legend')+'</g>';
   if(!active)a+=seg(14,y,123,y,clay,2)
  }
  return [a,stats(['所选',['N P','N N','ADJ P','ADJ N'][best]],['最佳保留分',fmt(scores[best]),true],['少得',fmt(Math.max(...scores)-scores[best])]),+useAll]
 },[['束宽 1',()=>{useAll=false}],['束宽 2',()=>{useAll=true}]])
};
experiments.crfZ=c=>{
 const names=['N → P','N → N','ADJ → P','ADJ → N'];
 const g=diagram(c,'对四条标签序列的完整分数做全局归一化，显示每条路径的条件概率与金标的负对数似然。',246,[['N → P 加分',-.6,1.8,1.2,.05],['分数倍率',0,5,1,.1]],(z,a)=>{
  const S=phraseScores(z).map(q=>a*q),U=S.map(Math.exp),Z=sum(U),P=U.map(v=>v/Z);
  let s=text(53,22,'序列','legend')+text(164,22,'得分','legend')+text(322,22,'归一化概率','legend');
  S.forEach((v,j)=>{
   const y=45+51*j;
   s+=text(13,y+17,names[j],j===0?'accent':'','start')+text(164,y+17,fmt(v))+rect(211,y,147,24,'#fffdf7')+rect(211,y,147*P[j],24,j===0?clay:ink)+text(447,y+16,fmt(100*P[j],1)+'%','','end')
  });
  return [s,stats(['log Z',fmt(Math.log(Z),3)],['金标损失',fmt(-Math.log(P[0]),3),true],['N → P 边际',fmt(P[0],3)])]
 },[['全为零',()=>[1.2,0]],['原始分数',()=>[1.2,1]],['偏爱错误路径',()=>[-.6,4]]])
};

experiments.f1Matrix=c=>{
 const matrix=[[10,2,1],[3,50,5],[0,1,8]],names=['A','B','C'];
 let k=2;
 const graph=diagram(c,'真实类别为行，预测类别为列。选中一类后，行中浅橘色是漏报，列中浅蓝色是误报。',280,[['B 预测正确数',0,150,50]],n=>{
  matrix[1][1]=n;
  let scores=[],a=text(133,25,'预测  →','secondary','start')+text(41,74,'真实','secondary');
  for(let i=0;i<3;i++){
   const tp=matrix[i][i],fp=sum(matrix.map(z=>z[i]))-tp,fn=sum(matrix[i])-tp;
   scores.push(2*tp/(2*tp+fp+fn));
   const y=91+i*61;
   a+=text(136+i*80,59,names[i],i===k?'accent':'legend')+text(47,y+7,names[i],i===k?'accent':'legend');
   for(let j=0;j<3;j++)a+=rect(99+80*j,y-24,74,54,i===k&&j===k?leaf:i===k?blush:j===k?sky:'#fbfaf4',7)+text(136+j*80,y+9,matrix[i][j],i===j?'legend':'');
   a+=text(397,y+8,fmt(scores[i],3),i===k?'accent':'secondary')
  }
  a+=text(397,59,'F1')+dot(71,266,6,ink)+text(109,272,'TP '+matrix[k][k])+dot(203,266,6,clay)+text(240,272,'FN '+(sum(matrix[k])-matrix[k][k]))+dot(331,266,6,sky)+text(369,272,'FP '+(sum(matrix.map(r=>r[k]))-matrix[k][k]));
  return [a,stats(['宏平均',fmt(avg(scores),4),true],['微平均',fmt((n+18)/(n+30),4)]),k]
 },[...names.map((n,i)=>['看 '+n+' 类',()=>{k=i}]),['复原计数',()=>[50]]]);
 pointOn(graph,(x,y)=>{if(y>=66&&y<250){k=clip(Math.floor((y-66)/61),0,2);return []}},false)
};
experiments.tfWeight=c=>{
 diagram(c,'一百篇文档中，词出现的文档数越多，逆文档频率越低。左图调词频，右图观察相同词频下的权重。',240,[['文中次数',0,100,10],['含词文档',1,100,10]],(t,d)=>{
  const tf=t?1+Math.log10(t):0,idf=Math.log10(100/d),x=i=>18+1.91*i,X=i=>249+1.91*i,Y=u=>192-24*u;
  let a=text(114,23,'词频 TF')+text(344,23,'权重 TF × IDF','accent');
  for(const f of [x,X])a+=seg(f(0),48,f(0),192)+seg(f(0),192,f(100),192)+text(f(0)+4,215,f===x?'0':'1')+text(f(100)-4,215,'100');
  a+=curve(100,r=>[x(1+99*r),192-46*(1+Math.log10(1+99*r))])+dot(x(0),192,3,ink)+dot(x(t),192-46*tf,6,clay);
  a+=curve(100,r=>[X(1+99*r),Y(tf*Math.log10(100/(1+99*r)))],clay,2.6)+seg(X(d),Y(tf*idf),X(d),192,ink,1,dashed)+dot(X(d),Y(tf*idf),6,ink);
  return [a,stats(['TF',fmt(tf,3)],['IDF',fmt(idf,3)],['权重',fmt(tf*idf,3),true])]
 },[['普遍出现',()=>[100,100]],['一处独有',()=>[1,1]],['重复十次',()=>[10,10]]])
};

const captions=['橘猫','小鸟','书'];
const coverZones=[[322,83,49,36],[322,39,24,23],[282,102,27,22],[286,172,109,37]];
const coverChip=(j,x,y,d)=>{
 const [u,v,w,h]=coverZones[j],z=d/(2*w);
 const id='clip-crop-'+j;
 return '<defs><clipPath id="'+id+'">'+rect(x,y,d,d,ink,7)+'</clipPath></defs><image href="/cover.jpg" x="'+(x+d/2-u*z)+'" y="'+(y+d/2-v*z)+'" width="'+460*z+'" height="'+259*z+'" clip-path="url(#'+id+')"/>'+rect(x,y,d,d,'none',7,'stroke="#d0cbb4" stroke-width="1"');
};
experiments.coverRead=c=>{
 let n=0;
 const scores=[[2.5,.35,.85,.4],[.4,2.6,.05,.1],[.55,-.1,2.1,2.05],[1.75,-.15,2.25,.25],[1.15,.15,.2,2.5]];
 const graph=diagram(c,'点猫脸、鸟或两本书，也可以选择“读”和“飞”。用示意分数计算四个区域的注意力。',304,[['温度 T',.25,3,1,.05]],t=>{
  const a=scores[n].map(z=>Math.exp(z/t)),p=a.map(v=>v/sum(a));
  let g='<image href="/cover.jpg" width="460" height="259" x="0" y="0"/>';
  g+=rect(8,12,131,229,'#fffbf0e8',6)+text(20,42,'预测「'+[...captions,'读','飞'][n]+'」','legend','start');
  p.forEach((v,j)=>{
   const [x,y,r,h]=coverZones[j],b=69+45*j;
   const k=v>=.3;
   g+=text(20,b,['橘猫','小鸟','小书','大书'][j],'','start')+text(126,b,fmt(100*v,1)+'%',k?'accent':'','end')+rect(20,b+8,106,10,'#e7dfcd',5)+rect(20,b+8,106*v,10,k?clay:ink,5);
   g+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="#fff9df" fill-opacity=".04" stroke="#fff7e5" stroke-width="'+(3+v*3)+'" opacity="'+(.15+.85*Math.sqrt(v))+'"/>';
   g+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+h+'" fill="transparent" stroke="'+(k?ink:clay)+'" stroke-width="'+(.9+2.2*v)+'" '+(k?'class="trail"':'stroke-dasharray="3 5"')+' opacity="'+(.3+.7*Math.sqrt(v))+'"/>';
  });
  g+=text(230,288,'小鸟停在猫头上，猫捧着小书，坐着大书飞。','legend');
  return [g,stats(['示意分数',scores[n].join('  /  ')],['权重和',fmt(sum(p),2),true]),n]
 },[...captions,'读','飞'].map((s,i)=>[s,()=>{n=i}]));
 pointOn(graph,(x,y)=>{
  const pick=coverZones.map(([a,b,r,h])=>((x-a)/r)**2+((y-b)/h)**2);
  if(x<143&&y>=50&&y<230)n=[0,1,3,4][clip(Math.floor((y-50)/45),0,3)];
  else if(Math.min(...pick)<=1.25)n=[0,1,3,4][pick.indexOf(Math.min(...pick))];else return;
  return []
 },false)
};
experiments.clipBatch=c=>{
 let mode=0;
 const graph=diagram(c,'三个图像裁剪和三个词组成小批量。对行或列做归一化，高亮当前查询。可逐格查看双向交叉熵对 logits 的梯度。',351,[['查看配对',1,3,1],['温度 τ',.05,1,.3,.01],['相似度扰动',0,1,0,.01]],(i,t,z)=>{
  const norms=v=>v.map(x=>x/Math.sqrt(sum(v.map(e=>e*e))));
  const vectors=[[1-z,.2,z],[.55,1,.1],[z,.05,1-z]].map(norms);
  const raw=vectors.map(row=>row.map(v=>v/t)),sm=row=>row.map(v=>Math.exp(v)/sum(row.map(w=>Math.exp(w))));
  const rows=raw.map(sm),cols=N(3,j=>sm(raw.map(row=>row[j])));
  const a=avg(rows.map((row,j)=>-Math.log(row[j]))),b=avg(cols.map((row,j)=>-Math.log(row[j])));
  let g=text(45,48,'图像','secondary')+text(254,17,mode===3?'∂L / ∂Sᵢⱼ':'文字','secondary');
  for(let j=0;j<3;j++){
   const x=90+115*j,y=67+92*j;
   g+=text(x+54,48,captions[j],mode===1&&i-1===j?'accent':'legend')+coverChip(j,5,y+4,75);
   for(let k=0;k<3;k++){
    const X=90+115*k,yes=j===k;
    const gradient=(rows[j][k]+cols[k][j]-(yes?2:0))/6;
    const p=mode===3?gradient:mode===1?cols[k][j]:mode===0?rows[j][k]:vectors[j][k];
    const on=mode===3?k===i-1||j===i-1:mode===1?k===i-1:j===i-1;
    g+=rect(X,y,108,83,palette(mode===3?3*Math.abs(p):p,[249,245,230],yes?[148,194,164]:[238,161,124]),5,on?'stroke="'+ink+'" stroke-width="2"':'')+text(X+54,y+47,fmt(p,3),'legend');
    if(yes)g+=text(X+16,y+21,'✓')
   }
  }
  return [g,stats(['图 → 词',fmt(a,3)],['词 → 图',fmt(b,3)],['平均损失',fmt(.5*(a+b),3),true]),mode]
 },[['图找词',()=>{mode=0}],['词找图',()=>{mode=1}],['余弦值',()=>{mode=2}],['损失梯度',()=>{mode=3}],['交换猫与书',()=>{mode=0;return [1,.3,1]}],['恢复匹配',()=>{mode=0;return [1,.3,0]}]]);
 pointOn(graph,(x,y)=>{
  if(y<65&&x>=89){mode=1;return [1+Math.floor((x-89)/115)]}
  if(y>=65){if(x<86)mode=0;return [1+Math.floor((mode===1?x-89:y-65)/(mode===1?115:92))]}
 },false)
};
experiments.macCount=c=>{
 let mode=0;
 const f=x=>x.toLocaleString('en-US');
 diagram(c,'按输出元素个数算激活量，按一处输出所需的乘加数算总运算量。切换普通与深度可分离卷积。',236,[['输出边长',1,112,56],['输入通道',1,64,3],['输出通道',1,128,64],['核边长',1,11,11,2]],(w,m,n,k)=>{
  const out=n*w*w,weights=k*k*m*n,dw=k*k*m+m*n;
  let g=text(13,24,'计算一个位置的全部通道','legend','start');
  const a=[['普通卷积',weights],['逐通道',k*k*m],['逐点',m*n],['可分离合计',dw]],max=Math.max(dw,weights);
  a.forEach(([name,z],i)=>{
   const y=41+46*i;
   g+=text(12,y+20,name,i===(mode?3:0)?'accent':'','start')+rect(121,y,214,27,'#fffaf4')+rect(121,y,214*z/max,27,i===(mode?3:0)?clay:leaf)+text(449,y+20,f(z),'legend','end')
  });
  return [g,stats(['权重和偏置',f((mode?dw+m:weights)+n)],['MAC',f((mode?dw:weights)*w*w),true],['输出 KiB',fmt(out*4/1024,2)]),mode]
 },[['普通',()=>{mode=0}],['深度可分离',()=>{mode=1}],['原题',()=>{mode=0;return [56,3,64,11]}],['3 × 3',()=>{mode=1;return [56,32,64,3]}]])
};
experiments.focal=c=>{
 const g=diagram(c,'调节容易样本的数量和焦点参数。观察一个困难样本在全部损失中的占比。',240,[['容易样本数',1,2000,1000],['聚焦 γ',0,4,2,.1],['难例真类概率',.05,.8,.25,.01]],(n,g,p)=>{
  const loss=(p,k)=>-((1-p)**k)*Math.log(p),easy=.99;
  let a=dot(26,19,6,ink)+text(42,24,'容易样本','','start')+dot(236,19,6,clay)+text(252,24,'一个难例','accent','start');
  const shares=[0,g].map((k,i)=>{
   const v=n*loss(easy,k),u=loss(p,k),q=u/(u+v),y=64+101*i;
   a+=text(20,y,[ '交叉熵','Focal Loss'][i],'legend','start')+text(439,y,'难例占 '+fmt(q*100,2)+'%','accent','end')+rect(20,y+14,420,34,clay,6)+rect(20,y+14,420*(1-q),34,ink,2);
   return q
  });
  return [a,stats(['容易样本总损失',fmt(n*loss(easy,g),6)],['单个难例',fmt(loss(p,g),4),true])]
 },[['等权',()=>[1000,0,.25]],['压低易例',()=>[1000,2,.25]],['加倍易例',()=>[2000,2,.25]]])
};

experiments.fusionGrid=c=>{
 let mode=1;
 diagram(c,'给两种模态各加一个常数一。乘积表中的最后一列保留图像自身信息，最后一行保留文本自身信息。',288,[['图像中的猫',-1,1,.8,.05],['文字里的读',-1,1,.6,.05]],(a,b)=>{
  const x=[a,.3,1],y=[b,.7,1];
  let g=text(258,24,'文本向量','legend')+text(46,45,'图像','legend');
  const show=(i,j)=>mode===1||(mode===0?i<2&&j<2:i===2||j===2);
  for(let i=0;i<3;i++){
   const Y=72+i*69;
   g+=text(48,Y+35,i===2?'1':fmt(x[i]),'legend')+text(136+119*i,54,i===2?'1':fmt(y[i]),'legend');
   for(let j=0;j<3;j++){
    const X=81+119*j,yes=show(i,j),v=x[i]*y[j];
    g+=rect(X,Y,110,62,yes?i===2&&j===2?'#e4e1d7':i===2?blush:j===2?sky:leaf:'#fcfaf1')+text(X+55,Y+37,yes?fmt(v,3):'—',yes?'legend':'secondary')
   }
  }
  return [g,stats(['交互项',mode===2?0:4],['单模态项',mode===0?0:4],['常数项',mode===0?0:1,true]),mode]
 },[['只看交互',()=>{mode=0}],['补入常数',()=>{mode=1}],['单模态与偏置',()=>{mode=2}],['图像置零一项',()=>[0,null]]])
};
experiments.meanGraph=c=>{
 const pos=[[61,111],[157,52],[167,197],[268,114],[375,53],[402,191]],adj=[[1,2],[0,3],[0,3],[1,2,4,5],[3],[3]],names=['猫','看','捧','书','红','厚'];
 let full=true;
 const g=diagram(c,'图上六个词的无向关系。初始只给猫一个单位信号，逐层平均邻居，观察信号何时到达红和厚。',261,[['消息轮数',0,8,1]],n=>{
  let v=[1,0,0,0,0,0];
  for(let i=0;i<n;i++)v=adj.map((nb,j)=>avg((full?[...nb,j]:nb).map(k=>v[k])));
  let a='';
  adj.forEach((nb,j)=>nb.filter(k=>k>j).forEach(k=>{a+=seg(...pos[j],...pos[k],v[j]||v[k]?ink:line,2.5)}));
  pos.forEach(([x,y],i)=>{
   a+=dot(x,y,30,palette(Math.sqrt(v[i]),[249,244,232],[217,141,98]),'stroke="'+ink+'" stroke-width="1.4"')+text(x,y+5,names[i],'legend')+text(x,y+52,fmt(v[i],3))
  });
  return [a,stats(['书',fmt(v[3],4)],['红',fmt(v[4],4),true],['最大差',fmt(Math.max(...v)-Math.min(...v),3)]),full?0:1]
 },[['包含自己',()=>{full=true}],['只看邻居',()=>{full=false}],['重置',()=>[0]]]);
 play(g,0,930,'传递信号')
};

// Out-of-sample estimates, losses and trainable mappings
const linSolve=(a,b)=>{
 const n=a.length,q=a.map((row,i)=>[...row,b[i]]);
 for(let i=0;i<n;i++){
  let p=i;
  for(let r=i+1;r<n;r++)if(Math.abs(q[r][i])>Math.abs(q[p][i]))p=r;
  [q[i],q[p]]=[q[p],q[i]];
  const s=q[i][i];
  if(Math.abs(s)<1e-14)return null;
  q[i]=q[i].map(v=>v/s);
  for(let r=0;r<n;r++)if(r!==i){
   const factor=q[r][i];
   q[r]=q[r].map((v,k)=>v-factor*q[i][k])
  }
 }
 return q.map(row=>row[n])
};
experiments.ridge=c=>{
 const train=[-.98,-.78,-.5,-.27,-.12,.15,.37,.47,.8,.98],noise=[.08,.15,-.14,.26,-.23,.11,.25,-.18,-.22,.16];
 const val=N(17,i=>-.94+1.88*i/16);
 const target=x=>.67*Math.sin(x*3.5)+.1*x;
 const y=train.map((x,i)=>target(x)+noise[i]),yv=val.map((x,i)=>target(x)+.05*Math.cos(71*x));
 const graph=diagram(c,'固定训练点和验证点后重新拟合带正则化的多项式，比较两组均方误差',275,[['最高次数',1,9,3],['正则强度',-9,2,-2,.5,v=>'10^'+v]],(d,exp)=>{
  const lambda=10**exp;
  const G=N(d+1,i=>N(d+1,j=>sum(train.map(x=>x**(i+j)))+(i===j&&i!==0?lambda:0)));
  const b=N(d+1,i=>sum(train.map((x,j)=>y[j]*x**i))),w=linSolve(G,b);
  const prediction=x=>sum(w.map((v,i)=>v*x**i)),mse=(xx,yy)=>avg(xx.map((x,i)=>(prediction(x)-yy[i])**2));
  const scale=Math.max(1.28,...N(241,i=>Math.abs(prediction(-1+i/120))))*1.04;
  const X=x=>230+194*x,Y=v=>120-102*v/scale;
  let g=grid(36,18,388,204,48.5,51)+seg(36,120,424,120)+seg(230,18,230,222)+text(29,25,fmt(scale,1),'secondary','end');
  g+=curve(251,t=>[X(2*t-1),Y(prediction(2*t-1))],ink,2.5);
  g+=val.map((x,i)=>dot(X(x),Y(yv[i]),4.5,'#fcfaf3','stroke="'+ink+'" stroke-width="1.5"')).join('');
  g+=train.map((x,i)=>dot(X(x),Y(y[i]),5.1,clay,'stroke="#fffcf1" stroke-width="1.2"')).join('');
  g+=dot(63,251,5,clay)+text(78,256,'训练点','','start')+dot(199,251,4.6,'#fcfaf3','stroke="'+ink+'" stroke-width="1.4"')+text(215,256,'验证点','','start')+seg(313,251,349,251,ink,2.5)+text(358,256,'拟合','','start');
  return [g,stats(['训练 MSE',fmt(mse(train,y),4)],['验证 MSE',fmt(mse(val,yv),4),true])];
 },[['直线',()=>[1,-2]],['追随噪声',()=>[9,-9]],['加正则',()=>[9,-2]],['三次',()=>[3,-2]]])
};
experiments.scores=c=>{
 const names=['猫','车','蛙'];
 diagram(c,'将三个类别分数经过 softmax 变成概率，比较交叉熵和多类间隔损失。真类为猫。',238,[['猫',-5,8,3.2,.1],['车',-5,8,5.1,.1],['蛙',-5,8,-1.7,.1]],(...s)=>{
  const max=Math.max(...s),z=s.map(v=>Math.exp(v-max)),tot=sum(z),p=z.map(v=>v/tot);
  const xe=-Math.log(p[0]),svm=sum(s.slice(1).map(v=>Math.max(0,1+v-s[0])));
  let g=text(55,20,'类别','legend')+text(159,20,'分数','legend')+text(333,20,'归一化概率','legend')+seg(145,40,145,207);
  for(let i=0;i<3;i++){
   const y=65+i*60,color=i?line:clay;
   g+=text(53,y+6,names[i]+(i?'':' ✓'),i?'':'accent')+rect(145+Math.min(0,s[i]*11),y-10,Math.abs(11*s[i]),20,color,2)+rect(251,y-11,124,22,'#dfdfd3',2)+rect(251,y-11,p[i]*124,22,color,2)+text(446,y+5,fmt(100*p[i],1)+'%',i?'':'accent','end');
  }
  return [g,stats(['交叉熵',fmt(xe,4),true],['间隔损失',fmt(svm,2)],['预测',names.filter((_,i)=>s[i]===max).join(' / ')])];
 },[['误判',()=>[3.2,5.1,-1.7]],['刚好胜出',()=>[5.2,5.1,-1.7]],['跨过间隔',()=>[6.1,5.1,-1.7]],['很有把握',()=>[7,-2,-3]]])
};
experiments.optim=c=>{
 let method=0;
 const names=['梯度下降','动量法','Nesterov','Adam'];
 const model=diagram(c,'二次损失曲面的等高线与离散更新轨迹。不同坐标的曲率相差十二倍。',264,[['迭代步数',0,50,14],['学习率',.01,.21,.15,.005]],(n,a)=>{
  const f=([x,y])=>(x*x+12*y*y)/2,step=v=>[v[0],v[1]*12];
  let pos=[3.7,1.78],v=[0,0],m=[0,0],r=[0,0],points=[pos];
  for(let i=1;i<=n;i++){
   const g=step(method===2?pos.map((x,j)=>x+.8*v[j]):pos);
   if(method===3){
    m=m.map((x,j)=>.9*x+.1*g[j]);r=r.map((x,j)=>.999*x+.001*g[j]*g[j]);
    v=m.map((x,j)=>-a*x/(1-.9**i)/(Math.sqrt(r[j]/(1-.999**i))+1e-8));
   }else v=v.map((x,j)=>(method===0?0:.8*x)-a*g[j]);
   pos=pos.map((x,j)=>x+v[j]);points.push(pos)
  }
  const X=x=>230+x*49,Y=y=>132-49*y;
  const id='opt-'+Array.from(document.querySelectorAll('[data-demo]')).indexOf(c);
  let g='<clipPath id="'+id+'">'+rect(12,17,436,230,'#eee')+'</clipPath><g clip-path="url(#'+id+')">'+grid(34,34,392,196,49,49);
  for(const radius of [8,6,4,3,2,1,.45])g+='<ellipse cx="230" cy="132" rx="'+radius*49+'" ry="'+radius*49/Math.sqrt(12)+'" fill="#b5d4bb" fill-opacity=".12" stroke="'+line+'" stroke-width="1.1"/>';
  g+=dot(230,132,5,ink)+path(points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join(''),clay,1.8);
  g+=points.map(([x,y],i)=>dot(X(x),Y(y),i===n?5.7:2.6,clay,i===n?'stroke="#fff9ed" stroke-width="1.5"':'')).join('')+'</g>';
  g+=text(17,16,names[method],'legend','start')+text(444,16,'第 '+n+' 步','secondary','end');
  if(Math.abs(pos[1])>2.34)g+=text(230,259,'轨迹已离开绘图区','accent');
  const nice=t=>Math.abs(t)>9999?t.toExponential(2):fmt(t,3);
  return [g,stats(['横轴 x',nice(pos[0])],['纵轴 y',nice(pos[1])],['损失',nice(f(pos)),true]),method]
 },names.map((a,i)=>[a,()=>{method=i}]));
 play(model,0,240,'迭代')
};
experiments.lr=c=>{
 const model=diagram(c,'三种学习率随训练进度改变的曲线。竖线是当前时刻。',215,[['训练进度',0,100,45,1,v=>v+'%'],['预热比例',0,35,10,1,v=>v+'%']],(t,w)=>{
  const fixed=x=>1,step=x=>x<45?1:x<80?.3:.09,cos=x=>x<w?x/w:.5*(1+Math.cos(Math.PI*(x-w)/(100-w)));
  const x=v=>32+4*v,y=v=>174-126*v;
  let g=grid(32,48,400,126,80,31.5)+seg(x(t),30,x(t),174,clay,1,dashed);
  for(const [f,color,label,i] of [[fixed,gold,'固定',0],[step,ink,'分段',1],[cos,clay,'余弦',2]]){
   g+=curve(501,u=>[x(u*100),y(f(u*100))],color,2.7)+dot(x(t),y(f(t)),4.4,color)+seg(45+i*132,16,73+i*132,16,color,3)+text(83+i*132,21,label,'','start')
  }
  g+=text(24,53,'1','','end')+text(24,180,'0','','end')+text(34,197,'开始')+text(430,197,'结束');
  return [g,stats(['分段倍率',fmt(step(t),2)],['余弦倍率',fmt(cos(t),3),true])];
 });
 play(model,0,45,'走完训练')
};

experiments.xor=c=>{
 let relu=true;
 const model=diagram(c,'左图是异或分类平面，右侧显示一个隐藏层计算绝对差的中间值。点选平面试验。',273,[['输入 x₁',0,1,.77,.01],['输入 x₂',0,1,.26,.01],['判别阈值',.1,.9,.5,.05]],(x,y,t)=>{
  const X=u=>33+200*u,Y=v=>234-200*v,act=v=>relu?Math.max(0,v):v;
  const m=act(x-y),n=act(y-x),s=m+n;
  let g=rect(33,34,200,200,leaf,0);
  if(relu){
   for(let tri of [[[0,1],[1-t,1],[0,t]],[[1,0],[t,0],[1,1-t]]]){
    const d=tri.map(([u,v],i)=>(i?'L':'M')+X(u)+' '+Y(v)).join('')+'Z';
    g+=fillPath(d,blush)+seg(X(tri[1][0]),Y(tri[1][1]),X(tri[2][0]),Y(tri[2][1]),clay,1.65,dashed)
   }
  }
  g+=grid(33,34,200,200,40,40)+text(132,264,'x₁')+text(12,142,'x₂');
  for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]])g+=dot(X(a),Y(b),7,a===b?ink:clay,'stroke="#fff9ed" stroke-width="1.6"')+text(X(a),Y(b)+(b?-14:23),a^b,'legend');
  g+=dot(X(x),Y(y),9,'none','stroke="'+ink+'" stroke-width="2"')+dot(X(x),Y(y),4,'#fffdf5');
  g+=text(357,30,relu?'ReLU 隐层':'线性隐层','legend');
  for(let i=0;i<2;i++){
   const top=48+i*58;
   g+=rect(278,top,159,43,i?leaf:blush,7)+text(357,top+27,(i?'h₂ = ':'h₁ = ')+fmt(i?n:m,2),'legend');
  }
  g+=arrow(357,155,357,185,ink,1.8)+rect(278,190,159,42,s>t?blush:leaf,7)+text(357,217,'h₁ + h₂ = '+fmt(s,2),'legend');
  return [g,stats(['输出类别',s>t?1:0,true],['四个顶点',relu?'全对':'只对 2 个']),+!relu]
 },[['使用 ReLU',()=>{relu=true}],['去掉激活',()=>{relu=false}],['输入 (1, 0)',()=>[1,0]],['输入 (1, 1)',()=>[1,1]]]);
 pointOn(model,(x,y)=>x<262?[(x-33)/200,(234-y)/200]:null)
};
const sigmoid=x=>1/(1+Math.exp(-x));
const erfApprox=x=>{
 const s=Math.sign(x),a=Math.abs(x),t=1/(1+.3275911*a);
 return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-a*a))
};
const activations=[
 ['Sigmoid',sigmoid,x=>sigmoid(x)*(1-sigmoid(x))],
 ['Tanh',Math.tanh,x=>1-Math.tanh(x)**2],
 ['ReLU',x=>Math.max(0,x),x=>+(x>0)],
 ['Leaky ReLU',x=>x>0?x:.1*x,x=>x>0?1:.1],
 ['GELU',x=>x*(1+erfApprox(x/Math.SQRT2))/2,x=>(1+erfApprox(x/Math.SQRT2))/2+x*Math.exp(-.5*x*x)/Math.sqrt(2*Math.PI)],
 ['SiLU',x=>x*sigmoid(x),x=>sigmoid(x)+x*sigmoid(x)*(1-sigmoid(x))],
 ['ELU',x=>x>0?x:Math.expm1(x),x=>x>0?1:Math.exp(x)]
];
experiments.activations=c=>{
 let selected=2;
 const model=diagram(c,'同一个横坐标上，实线显示激活值，赭色虚线显示对输入的导数。',265,[['预激活 x',-5,5,1.5,.05]],x=>{
  const [name,f,d]=activations[selected],X=a=>230+a*39,Y=a=>184-a*(selected<2?48:29);
  const atCorner=[2,3].includes(selected)&&Math.abs(x)<1e-10;
  let g=grid(35,39,390,174,39,29)+seg(22,184,439,184)+seg(230,24,230,250);
  g+=curve(241,t=>[X(t*10-5),Y(f(t*10-5))],ink,2.8)+curve(241,t=>[X(t*10-5),Y(d(t*10-5))],clay,2,dashed);
  g+=seg(X(x),31,X(x),244,line,1.2)+dot(X(x),Y(f(x)),5.6,ink)+(!atCorner?dot(X(x),Y(d(x)),5.1,clay):'');
  g+=N(5,i=>text(X(i*2-4),256,2*i-4)).join('');
  g+=text(33,17,name,'legend','start')+seg(219,12,246,12,ink,2.3)+text(252,17,'激活值','','start')+seg(340,12,370,12,clay,2.2,dashed)+text(380,17,'导数','accent','start');
  return [g,stats(['输出',fmt(f(x),4)],['局部导数',atCorner?'折点':fmt(d(x),4),true]),selected];
 },activations.map(([label],i)=>[label,()=>{selected=i}]));
 pointOn(model,x=>[(x-230)/39])
};
experiments.tent=c=>{
 const f=x=>.6*Math.sin(3*x)-.13*x*x+.2;
 const graph=diagram(c,'紫灰虚线为目标函数，绿色折线由多个平移后的 ReLU 加权组合。节点增多可以减少误差。',236,[['区间数',1,18,4]],n=>{
  const X=x=>230+88*x,Y=y=>101-95*y;
  const pts=N(n+1,i=>-2+4*i/n),delta=4/n,slope=N(n,i=>(f(pts[i+1])-f(pts[i]))/delta);
  const approximated=x=>f(-2)+slope[0]*(x+2)+sum(pts.slice(1,-1).map((p,i)=>(slope[i+1]-slope[i])*Math.max(x-p,0)));
  let g=grid(54,16,352,203,44,29)+seg(44,101,416,101)+seg(230,14,230,220);
  g+=curve(240,t=>[X(-2+4*t),Y(f(-2+4*t))],clay,2.3,dashed)+path(pts.map((p,i)=>(i?'L':'M')+X(p)+' '+Y(f(p))).join(''),ink,2.6);
  g+=pts.map((p,i)=>dot(X(p),Y(f(p)),4,ink)).join('');
  const err=Math.max(...N(1001,i=>Math.abs(approximated(i/250-2)-f(i/250-2))));
  return [g,stats(['内部折点',n-1],['采样最大误差',fmt(err,3),true])];
 },[['直线',()=>[1]],['四段',()=>[4]],['十六段',()=>[16]]]);
 play(graph,0,450,'增加折点')
};
experiments.backward=c=>{
 const stages=['前向','输出种子','乘法反传','分支累加','到达输入'];
 const model=diagram(c,'x 和 y 先相加，和 a 一路乘以 x 得到损失。反向传播时 x 必须合并两个分支的梯度。',264,[['输入 x',-3,4,2,.5],['输入 y',-3,4,3,.5],['阶段',0,4,0,1,v=>stages[v]]],(x,y,n)=>{
  const a=x+y,b=a*x;
  const cell=(X,Y,name,value,back,show)=>rect(X-39,Y-22,78,44,leaf,8,'stroke="'+line+'"')+text(X,Y+6,name+' = '+fmt(value,1).replace('.0',''),'legend')+(show?text(X,Y+45,'梯度 '+fmt(back,1).replace('.0',''),'accent'):'');
  let g=arrow(91,83,174,125,ink,1.8)+arrow(91,192,174,153,ink,1.8)+arrow(254,138,359,138,ink,1.8)+path('M52 54V25H398V111',ink,1.8)+arrow(398,68,398,111,ink,1.8);
  g+=text(214,97,'加法','secondary')+text(337,119,'乘法','secondary');
  if(n>=2)g+=arrow(349,155,263,155,clay,2.6)+text(307,181,'× x','accent')+path('M382 106V40H76V52',clay,2.1,'class="trail"')+text(222,62,'直接路径  +('+a+')','accent');
  if(n>=3)g+=arrow(167,110,104,78,clay,2.6)+text(130,69,'+('+x+')','accent');
  if(n>=4)g+=arrow(166,174,106,203,clay,2.6)+text(144,220,'× 1','accent');
  g+=cell(52,78,'x',x,a+x,n>=3)+cell(52,206,'y',y,x,n>=4)+cell(214,138,'a',a,x,n>=2)+cell(398,138,'L',b,1,n>=1);
  g+=text(301,246,['先算 a = x + y，然后 L = a × x','从 ∂L/∂L = 1 出发','乘法把对侧的数送回各分支','x 收到 a 和 x 两笔贡献','y 只有一条反传路径'][n],'secondary');
  return [g,stats(['损失 L',fmt(b,1)],['∂L / ∂x',n>=3?fmt(2*x+y,1):'…',true],['∂L / ∂y',n>=4?fmt(x,1):'…'])];
 },[['从头算',()=>[null,null,0]],['上一步',([,,i])=>[null,null,i-1]],['下一步',([,,i])=>[null,null,i+1]]]);
 play(model,2,1460,'反向传播')
};

experiments.matrix=c=>{
 const X=[[2,1,-3],[-3,4,2]],W=[[3,2,1,-1],[2,1,3,2],[3,2,1,-2]],G=[[2,3,-3,9],[-8,1,4,6]];
 const tr=A=>A[0].map((_,i)=>A.map(row=>row[i]));
 const product=(a,b)=>a.map(row=>tr(b).map(col=>sum(col.map((x,i)=>x*row[i]))));
 const choices=[[X,W,'X','W','Y'],[G,tr(W),'G','Wᵀ','∂L / ∂X'],[tr(X),G,'Xᵀ','G','∂L / ∂W']];
 let action=0;
 const left=15,right=311;
 const layout=(j,A)=>[76+j*151-(A[0].length-1)*16,119-(A.length-1)*16];
 const model=diagram(c,'点选最后一个矩阵的任一项，查看该项所使用的行与列及其点积',254,[['结果编号',1,12,1]],i=>{
  const [a,b,m,n,q]=choices[action],c=product(a,b),r=c[0].length;
  const curr=Math.min(i-1,c.length*r-1),u=Math.floor(curr/r),v=curr%r;
  let g='';
  [a,b,c].forEach((mat,j)=>{
   const [x0,y0]=layout(j,mat);
   g+=text(76+j*151,19,[m,n,q][j],'legend')+text(76+j*151,41,mat.length+' × '+mat[0].length,'secondary');
   g+=mat.map((row,l)=>row.map((e,k)=>{
    const on=j===0?l===u:j===1?k===v:l===u&&k===v;
    return rect(x0+k*32-15,y0+l*32-15,30,30,on?(j===2?blush:leaf):'#fdfbf4')+text(x0+k*32,y0+l*32+5,e,on?'accent':'')
   }).join('')).join('')
  });
  g+=text(151,124,'×','legend')+text(303,124,'=','legend');
  const f=n=>n<0?'('+n+')':n;
  g+=text(230,222,a[u].map((z,k)=>f(z)+' × '+f(b[k][v])).join(' + ')+' = '+c[u][v],'legend');
  return [g,stats(['行',u+1],['列',v+1],['结果',c[u][v],true]),action];
 },['前向 Y','反传给 X','反传给 W'].map((name,i)=>[name,()=>{action=i;return [1]}]));
 function adjust(){
  const [a,b]=choices[action];
  model.inputs[0].max=a.length*b[0].length;
 }
 all('button',c).forEach(b=>b.addEventListener('click',adjust));adjust();
 pointOn(model,(x,y)=>{
  const [a,b]=choices[action],mat=product(a,b),[x0,y0]=layout(2,mat);
  if(x<right-2)return null;
  const u=clip(Math.round((y-y0)/32),0,mat.length-1),v=clip(Math.round((x-x0)/32),0,mat[0].length-1);
  return [1+u*mat[0].length+v]
 },false)
};

experiments.tile=c=>{
 const colors=['#f7f3e9','#edd3ac','#b7cec5','#97b5a2','#81a5a7'];
 const original=[[0,0,1,3,3],[0,0,1,3,3],[0,0,1,3,3],[0,0,1,3,3],[0,0,1,3,3]];
 const pixels=original.map(row=>[...row]);
 const kernels=[['找竖边',[-1,0,1,-1,0,1,-1,0,1]],['找横边',[-1,-1,-1,0,0,0,1,1,1]],['均值核',Array(9).fill(1)],['锐化',[0,-1,0,-1,5,-1,0,-1,0]]];
 let choice=0;
 const model=diagram(c,'五乘五的可编辑输入与三乘三滑窗核，当前输出由九个按位乘积求和得到',293,[['窗口位置',1,9,2]],idx=>{
  const ker=kernels[choice][1],r=Math.floor((idx-1)/3),s=(idx-1)%3,div=choice===2?9:1;
  const values=(i,j)=>N(9,k=>pixels[i+Math.floor(k/3)][j+k%3]*ker[k]);
  const v=values(r,s),final=sum(v)/div;
  let g=text(78,23,'输入','legend')+text(236,23,'共享核'+(div>1?' ÷ 9':''),'legend')+text(385,23,'输出','legend');
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   const x=9+j*28,y=44+i*28,n=pixels[i][j];
   g+=rect(x,y,26,26,colors[n],2)+text(x+13,y+18,n)
  }
  g+=rect(7+s*28,42+r*28,86,86,'none',3,'stroke="'+clay+'" stroke-width="2.8"');
  for(let k=0;k<9;k++){
   const i=Math.floor(k/3),j=k%3,x=189+j*32,y=67+i*32;
   const m=ker[k],o=sum(values(i,j))/div,here=k===idx-1,X=331+j*36;
   g+=rect(x,y,30,30,m<0?blush:m>0?leaf:'#fffdf6')+text(x+15,y+20,m);
   g+=rect(X,y,34,30,here?clay:'#fcfbf1',3)+text(X+17,y+20,div===1?o:fmt(o,1),'','middle',here?'style="fill:#fffdf6"':'')
  }
  g+=text(167,119,'⋆','legend')+text(307,119,'=','legend');
  g+=text(14,210,'逐行相乘','secondary','start')+seg(100,205,444,205,line,1);
  for(let i=0;i<3;i++){
   const row=pixels[r+i].slice(s,s+3),ks=ker.slice(i*3,i*3+3),val=sum(v.slice(i*3,i*3+3));
   g+=text(14,233+i*25,row.map((p,j)=>p+'×'+(ks[j]<0?'(−1)':ks[j])).join(' + ')+' = '+val,'','start');
  }
  g+=text(357,254,div===1?'和 = '+final:sum(v)+' / 9 = '+fmt(final,2),'legend');
  return [g,stats(['位置','['+r+', '+s+']'],['响应',div===1?final:fmt(final,3),true]),choice];
 },[...kernels.map(([name],i)=>[name,()=>{choice=i}]),['还原输入',()=>{pixels.forEach((row,i)=>row.splice(0,5,...original[i]));return [2]}]]);
 pointOn(model,(x,y,size)=>{
  if(x>=8&&x<149&&y>=44&&y<184){
   const i=Math.floor((y-44)/28),j=clip(Math.floor((x-9)/28),0,4);
   pixels[i][j]=(pixels[i][j]+1)%4;return [...size]
  }
  if(x>=331&&x<439&&y>=67&&y<163)return [1+3*Math.floor((y-67)/32)+Math.floor((x-331)/36)]
 },false);
 play(model,0,910,'滑动卷积核')
};
experiments.convSize=c=>{
 const n=9;
 const model=diagram(c,'九乘九输入上的三个采样位置可分开，白格是边界外补零，右侧是由步幅决定的输出网格。',260,[['填充 P',0,3,1],['步幅 S',1,3,1],['膨胀 D',1,3,1],['输出序号',1,169,1]],(p,s,d,k)=>{
  const K=2*d+1,w=Math.floor((n+2*p-K)/s)+1;
  const idx=Math.min(w*w,k)-1,r=Math.floor(idx/w),col=idx%w;
  const cell=200/(n+2*p),cell2=156/w;
  let g=text(116,18,'输入 9 × 9','legend')+text(363,18,'输出 '+w+' × '+w,'legend');
  for(let i=0;i<n+2*p;i++)for(let j=0;j<n+2*p;j++){
   const off=i<p||j<p||i>=p+n||j>=p+n,a=i-r*s,b=j-col*s;
   const hit=a>=0&&b>=0&&a<K&&b<K&&a%d===0&&b%d===0;
   g+=rect(16+j*cell,36+i*cell,cell-1.2,cell-1.2,hit?off?blush:clay:off?'#fffff6':leaf,1);
  }
  g+=rect(16+col*s*cell,36+r*s*cell,K*cell-1,K*cell-1,'none',0,'stroke="'+clay+'" stroke-width="2.3"')+arrow(234,136,266,136,ink,2);
  for(let i=0;i<w;i++)for(let j=0;j<w;j++)g+=rect(285+j*cell2,58+i*cell2,cell2-1.3,cell2-1.3,i===r&&j===col?clay:sky,1);
  g+=text(116,257,'采样外框 '+K+' × '+K)+text(363,246,'坐标 ['+r+', '+col+']');
  return [g,stats(['有效核宽',K],['输出宽度',w,true],['参与乘法',9])]
 },[['同尺寸',()=>[1,1,1,41]],['步幅 2',()=>[1,2,1,13]],['空洞 2',()=>[2,1,2,41]],['不填充',()=>[0,1,1,25]]]);
 const refresh=()=>{
  const [p,s,d,k]=model.inputs.map(t=>+t.value),w=Math.floor((8+2*p-2*d)/s)+1;
  model.inputs[3].max=w*w;model.redraw()
 };
 model.inputs.slice(0,3).forEach(t=>t.addEventListener('input',refresh));
 all('button',c).forEach((b,i)=>b.addEventListener('click',()=>{refresh();model.set([null,null,null,[41,13,41,25][i]])}));refresh();
 pointOn(model,(x,y,values)=>{
  if(x<280||x>445||y<52||y>220)return null;
  const w=Math.round(Math.sqrt(+model.inputs[3].max)),row=clip(Math.floor((y-58)*w/156),0,w-1),col=clip(Math.floor((x-285)*w/156),0,w-1);
  return [null,null,null,row*w+col+1]
 },false)
};
experiments.grouped=c=>{
 let mode=0;
 const options=[['普通',1,3],['两组',2,3],['四组',4,3],['逐通道',8,3],['逐点',1,1]];
 const model=diagram(c,'八个输入通道和八个输出通道之间的连接图。高亮路径通向选中的输出。',259,[['输出通道',1,8,2]],j=>{
  const [name,g,k]=options[mode],m=8/g,src=Math.floor((j-1)/m),x=i=>37+55*i;
  let art=text(230,18,'输入通道','secondary')+text(230,252,'输出通道','secondary');
  for(let layer=0;layer<2;layer++)for(let u=0;u<8;u++)for(let v=0;v<8;v++){
   if(Math.floor(u/m)!==Math.floor(v/m)||+(v===j-1)!==layer)continue;
   art+=seg(x(u),68,x(v),201,layer?clay:line,layer?2.7:1,layer?'':'opacity=".45"')
  }
  for(let i=0;i<8;i++){
   art+=rect(x(i)-18,32,36,36,Math.floor(i/m)===src?blush:leaf)+text(x(i),56,i+1,'legend');
   art+=rect(x(i)-18,201,36,36,j===i+1?blush:sky)+text(x(i),225,i+1,'legend')
  }
  art+=rect(178,113,104,36,'#fffaf0',18)+text(230,137,k+' × '+k+' 核','legend');
  return [art,stats(['输入数 / 核',m],['总权重',8*m*k*k,true],['组数',g]),mode]
 },options.map(([name],i)=>[name,()=>{mode=i}]));
 pointOn(model,(x,y)=>y>=178?[1+Math.round((x-37)/55)]:null,false)
};
experiments.normAxes=c=>{
 let mode=0;
 const set=['BatchNorm','LayerNorm','InstanceNorm','GroupNorm'];
 const model=diagram(c,'两张样本各含四个通道，每个通道有四个位置。深色点选择一处激活，高亮所有与它共用统计量的位置。',230,[['样本',1,2,1],['通道',1,4,2]],(s,k)=>{
  const x=(n,j)=>32+215*n+47*j;
  let g='',numbers=[];
  for(let n=0;n<2;n++){
   g+=text(124+215*n,21,'样本 '+(n+1),'legend');
   for(let j=0;j<4;j++){
    const here=n===s-1&&j===k-1,on=[j===k-1,n===s-1,here,n===s-1&&Math.floor(j/2)===Math.floor((k-1)/2)][mode];
    g+=text(x(n,j)+20,51,'C'+(j+1),'secondary');
    for(let t=0;t<4;t++){
     const z=4*n+2*j+t+1;
     if(on)numbers.push(z);
     g+=rect(x(n,j),62+38*t,40,34,here&&!t?clay:on?leaf:'#fffaf3')+text(x(n,j)+20,85+38*t,z,'','middle',here&&!t?'style="fill:white"':'')
    }
   }
  }
  const mean=avg(numbers),sd=Math.sqrt(avg(numbers.map(t=>(t-mean)**2)));
  return [g,stats(['参与统计',numbers.length+' 项',true],['均值',fmt(mean,2)],['标准差',fmt(sd,2)]),mode];
 },set.map((t,i)=>[t,()=>{mode=i}]));
 pointOn(model,(x,y)=>{const n=+(x>229);return [n+1,1+Math.floor((x-30-n*215)/47)]},false)
};
experiments.variance=c=>{
 let relu=true;
 const model=diagram(c,'独立零均值近似下，经过多层网络后的二阶矩和初始化系数的关系。纵轴为常用对数。',229,[['层数',1,30,12],['系数 c',.5,3,1,.05]],(n,s)=>{
  const factor=relu?s/2:s,log=Math.log10(factor),bound=Math.max(1,Math.ceil(Math.abs(n*log)));
  const X=i=>56+374*i/n,Y=t=>111-76*t/bound;
  let g=grid(56,35,374,152,37.4,38)+seg(56,111,430,111,ink,1.3)+text(56,20,'log₁₀ 二阶矩','','start')+text(430,20,relu?'ReLU':'无激活','accent','end');
  g+=path(N(n+1,i=>(i?'L':'M')+X(i)+' '+Y(i*log)).join(''),clay,2.4);
  g+=N(n+1,i=>dot(X(i),Y(i*log),3,clay)).join('')+text(42,40,bound,'','end')+text(42,116,0,'','end')+text(42,192,-bound,'','end')+text(56,210,'输入')+text(430,210,n+' 层');
  return [g,stats(['每层倍率',fmt(factor,3)],['末层',Math.pow(factor,n).toPrecision(3),true]),+!relu]
 },[['ReLU',()=>{relu=true}],['线性',()=>{relu=false}],['Xavier',()=>[null,1]],['Kaiming',()=>[null,2]]])
};

experiments.params=c=>{
 const db=[['AlexNet',2469696,54575114,4097],['VGG16',14714688,119586826,4097],['GoogLeNet',5973552,10250,1025],['ResNet-18',11176512,5130,513],['ResNeXt-50',22979904,20490,2049]];
 let mode=1,ratio=false;
 const model=diagram(c,'五种卷积网络的参数量。绿色代表特征网络，橙色代表全连接分类头。',268,[['类别数',1,1000,10]],k=>{
  let g=dot(100,21,6,ink)+text(115,27,'特征网络','','start')+dot(277,21,6,clay)+text(292,27,'分类头','accent','start');
  const a=db.map(([n,f,h,d])=>[n,f,h+(k-10)*d]),max=Math.max(...a.map(([,f,h])=>f+h));
  a.forEach(([name,f,h],i)=>{
   const y=57+i*44,d=251/(ratio?f+h:max);
   if(i===mode)g+=rect(2,y-20,456,40,'#f4e4cb',6);
   g+=text(10,y+6,name,i===mode?'accent':'','start')+rect(124,y-9,d*f,18,ink,0)+rect(124+d*f,y-9,d*h,18,clay,0)+text(452,y+5,ratio?fmt(100*h/(f+h),1)+'%':fmt((f+h)/1e6,1)+' M','secondary','end')
  });
  const [label,b,h]=a[mode];
  return [g,stats([label,(b+h).toLocaleString('en-US')],['分类头',h.toLocaleString('en-US'),true],['占比',fmt(100*h/(b+h),2)+'%']),mode]
 },db.map(([n],i)=>[n,()=>{mode=i}]).concat([['看占比',()=>{ratio=true}],['看总量',()=>{ratio=false}],['千类',()=>[1000]],['十类',()=>[10]]]));
 pointOn(model,(x,y)=>{mode=clip(Math.round((y-57)/44),0,4);return []},false)
};

experiments.gram=c=>{
 const glyph=['01100110','12211221','12222221','12222221','01222210','00122100','00011000','00000000'].join('').split('').map(Number);
 let grid2=glyph.slice();
 const model=diagram(c,'一幅心形的双通道特征图，置换像素后形状变化，右侧通道相关矩阵保持不变。',236,[],()=>{
  const paint=(a,x)=>a.map((d,j)=>rect(x+j%8*17.4,61+Math.floor(j/8)*17.4,16.1,16.1,['#ebe6d5',ink,clay][d],2)).join('');
  const features=[ [0,0],[1,0],[1,1] ],dist=sum(grid2.map((v,i)=>sum(features[v].map((x,j)=>(x-features[glyph[i]][j])**2))));
  let g=paint(glyph,9)+paint(grid2,169)+text(80,35,'原始特征')+text(238,35,'重新排列','accent')+text(386,35,'Gram');
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){
   const k=sum(grid2.map(z=>features[z][i]*features[z][j]));
   g+=rect(330+58*j,75+57*i,55,54,palette(k/64,[250,237,213],[171,205,189]),5)+text(357+58*j,108+57*i,fmt(k/64,3),'secondary')
  }
  return [g,stats(['逐点平方差',dist,true],['Gram 平方差',0])];
 },[['打乱位置',()=>{for(let i=63;i>0;i--){let j=Math.floor(Math.random()*(i+1));[grid2[i],grid2[j]]=[grid2[j],grid2[i]]}}],['上下翻转',()=>{grid2=grid2.map((_,n)=>grid2[n^56])}],['复原',()=>{grid2=glyph.slice()}]]);
};
experiments.cam=c=>{
 const left=[0,1,0,0,0,1,3,2,0,0,1,2,1,0,0,0,1,0,0,0,0,0,0,1,0],right=[0,0,0,0,0,0,1,0,0,0,0,0,1,1,1,0,0,1,3,2,0,0,0,2,1];
 const model=diagram(c,'将两个特征通道用不同的有符号权重逐点相加，得到位置对分类分数的贡献。',234,[['权重 A',-2,2,1,.25],['权重 B',-2,2,-1,.25]],(a,b)=>{
  const m=left.map((v,i)=>v*a+right[i]*b);
  let g='';
  [left,right,m].forEach((values,k)=>{
   const x=8+156*k;
   g+=text(x+66,25,['通道 A','通道 B','贡献图'][k],k===2?'accent':'');
   values.forEach((v,i)=>{
    const X=x+i%5*27,Y=46+Math.floor(i/5)*27,clr=v<0?[216,133,101]:[86,153,137];
    g+=rect(X,Y,26,26,palette(Math.abs(v)/(k===2?6:3),[247,243,226],clr),3);
    if(k!==2)g+=text(X+13,Y+18,v,'secondary')
   });
   g+=text(x+67,211,'均值 '+fmt(avg(values),2),'legend')
  });
  return [g,stats(['A 的贡献',fmt(a*avg(left),2)],['B 的贡献',fmt(b*avg(right),2)],['总分',fmt(avg(m),2),true])];
 },[['偏左上',()=>[1,-1]],['偏右下',()=>[-1,1]],['都支持',()=>[1,1]]]);
};

experiments.iou=c=>{
 const a=['000000000','001000100','001111100','011111110','011111110','001111100','000111000','000000000','000000000'].join('').split('').map(Number);
 let pred=a.slice(),p=0;
 const model=diagram(c,'二值分割掩膜。点右侧格子可以涂改预测，绿色是真阳性，橙色是误报，蓝色是漏报。',282,[],()=>{
  let tp=0,fp=0,fn=0,g=text(117,23,'真值','legend')+text(342,23,'预测 · 点格子修改','legend');
  a.forEach((t,i)=>{
   const v=pred[i],x=16+i%9*22.6,y=38+Math.floor(i/9)*22.6;
   if(t&&v)tp++;else if(t)fn++;else if(v)fp++;
   g+=rect(x,y,21,21,t?ink:'#fffcf2')+rect(x+225,y,21,21,t&&v?ink:t?sky:v?clay:'#fffcf2')
  });
  g+=dot(78,264,5,ink)+text(91,269,'命中 '+tp,'','start')+dot(199,264,5,clay)+text(212,269,'误报 '+fp,'','start')+dot(320,264,5,sky)+text(333,269,'漏报 '+fn,'','start');
  return [g,stats(['像素准确率',fmt(100*(1-(fp+fn)/81),1)+'%'],['IoU',fmt(tp/(tp+fp+fn),3),true],['Dice',fmt(2*tp/(2*tp+fp+fn),3)]),p]
 },[['完美轮廓',()=>{p=0;pred=a.slice()}],['向右一格',()=>{p=1;pred=a.map((_,i)=>i%9?a[i-1]:0)}],['只留核心',()=>{p=2;pred=a.map((t,i)=>+(t&&i%9>=3&&i%9<=5&&i>=27&&i<54))}],['全猜背景',()=>{p=3;pred=a.map(()=>0)}]]);
 pointOn(model,(x,y)=>{
  const i=Math.floor((x-241)/22.6),j=Math.floor((y-38)/22.6);
  if(i>=0&&i<9&&j>=0&&j<9){p=-1;pred[9*j+i]^=1;return []}
 },false)
};
experiments.transpose=c=>{
 let stride=2;
 const model=diagram(c,'转置卷积把每个输入的贡献叠加到输出。核是全一矩阵，重叠部分直接相加。',261,[['已放置',1,4,3]],n=>{
  const w=3+stride,values=N(w*w,()=>0),at=210+stride*42*(n-1)% (stride*84),ay=35+stride*42*Math.floor((n-1)/2);
  let g=text(85,20,'输入 2 × 2')+text(315,20,'输出 '+w+' × '+w);
  for(let t=0;t<4;t++){
   const a=t%2,b=Math.floor(t/2),x=29+a*56,y=81+b*56;
   g+=rect(x,y,51,51,t===n-1?blush:t<n?leaf:'#fffaf5')+text(x+25,y+32,t+1,'legend');
   if(t<n)for(let j=0;j<3;j++)for(let i=0;i<3;i++)values[(b*stride+j)*w+a*stride+i]+=t+1
  }
  g+=arrow(151,136,198,136,ink);
  values.forEach((v,i)=>{
   const x=210+i%w*42,y=35+Math.floor(i/w)*42;
   g+=rect(x,y,40,40,palette(v/10,[252,249,237],[145,187,164]))+text(x+20,y+26,v,'legend')
  });
  g+=rect(at-1,ay-1,126,126,'none',4,'stroke="'+clay+'" stroke-width="2.5"');
  return [g,stats(['本次各格增加',n,true],['最大值',Math.max(...values)],['总和',sum(values)]),stride-1]
 },[['步幅 1',()=>{stride=1;return [1]}],['步幅 2',()=>{stride=2;return [1]}],['全部相加',()=>[4]]]);
 play(model,0,930,'逐块叠加')
};

const ringNode=(x,y,v,r=17,focus=false,col=ink)=>dot(x,y,r,focus?blush:'#faf8ed','stroke="'+col+'" stroke-width="'+(focus?2.5:1.4)+'"')+text(x,y+5,v,focus?'accent':'');
experiments.minimax=c=>{
 const g=diagram(c,'根节点为 MIN 的三层博弈树。每层只从两个子局面中选出一个结果，橙线连起最优应对。',296,[['回传层数',0,3,3],['首个得分',0,99,33]],(n,v)=>{
  const values=[[v,76,7,88,46,89,24,48]],X=(i,d)=>7+(i+.5)*446/(8>>d),Y=d=>262-75*d;
  let chosen=0,a='';
  for(let d=1;d<=3;d++)values.push(N(8>>d,j=>(d===2?Math.max:Math.min)(...values[d-1].slice(2*j,2*j+2))));
  const hit=[0,0,0,0];
  for(let d=3;d>0;d--){
   const p=values[d-1],u=values[d][chosen];
   chosen=2*chosen+(u===p[chosen*2]?0:1);hit[d-1]=chosen
  }
  for(let d=2;d>=0;d--)values[d].forEach((_,j)=>{
   const on=d<n&&values[d+1][j>>1]===values[d][j]&&(n!==3||hit[d]===j);
   a+=seg(X(j,d),Y(d),X(j>>1,d+1),Y(d+1),on?clay:line,on?3:1.4)
  });
  for(let d=0;d<4;d++){
   if(d)a+=text(12,Y(d)-12,d===2?'MAX':'MIN','secondary','start');
   values[d].forEach((v,i)=>{a+=ringNode(X(i,d),Y(d),d<=n?v:'?',18,n===3&&i===hit[d])})
  }
  return [a,stats(['根的结果',n<3?'待回传':values[3][0],true],['根的选择',n<3?'待比较':values[2][0]===values[2][1]?'均可':hit[2]?'右':'左'])]
 },[['初始树',()=>[0,33]],['改变结局',()=>[3,64]]]);play(g,0,1000,'逐层回传')
};
experiments.cutTree=c=>{
 let mode=0;
 const cases=[[3,12,8],[2,4,9],[14,5,2]];
 const g=diagram(c,'根取最大值，下层取最小值，依次查看末端的分数。虚线省略的分支无法改变根的选择。',273,[['查看叶子',0,9,4]],step=>{
  const order=cases.map(row=>mode===1?[...row].sort((a,b)=>a-b):row),visited=[],cut=[],val=[],bound=[],trace=[];
  let a='',alpha=-Infinity;
  for(let i=0;i<3;i++){
   let b=Infinity;
   for(let j=0;j<3;j++){
    const k=i*3+j;
    if(mode!==2&&b<=alpha){cut.push(k);continue}
    const read=visited.length<step;
    visited.push(k);
    if(read){b=Math.min(b,order[i][j]);trace.push(k)}else break;
   }
   if(b===Infinity)break;
   val[i]=b;bound[i]=cut.includes(i*3+2)||!trace.includes(i*3+2);
   if(!bound[i])alpha=Math.max(alpha,b);
   if(trace.length>=step)break;
  }
  const done=val.length===3&&(!bound[2]||cut.includes(8));
  const X=i=>82+i*148,L=k=>X(Math.floor(k/3))+(k%3-1)*44;
  for(let i=0;i<3;i++){
   a+=seg(230,33,X(i),120,ink,1.6);
   for(let j=0;j<3;j++){
    const k=i*3+j,x=L(k),past=trace.includes(k),skip=cut.includes(k);
    a+=seg(X(i),120,x,206,past?ink:line,past?2:1.3,skip?dashed:'')+ringNode(x,206,skip?'×':past?order[i][j]:'·',16,k===trace.at(-1),skip?clay:past?ink:line);
   }
  }
  for(let i=0;i<3;i++)a+=rect(X(i)-32,100,64,37,i===Math.floor(trace.at(-1)/3)?blush:leaf,12)+text(X(i),124,'ABC'[i]+' '+(val[i]==null?'?':(bound[i]?'≤':'')+val[i]));
  a+=rect(177,13,106,40,leaf,14)+text(230,38,alpha===-Infinity?'MAX':done?'MAX  '+alpha:'α = '+alpha,'legend')+text(14,103,'MIN','secondary','start');
  a+=text(230,258,done?'结束 · 根选择 A':cut.length?'×  省去不影响决策的叶子':'从左往右，依次查看叶子','secondary');
  return [a,stats(['已查看',trace.length],['已省略',cut.length,true],['根的下界',alpha===-Infinity?'−∞':alpha]),mode]
 },['原顺序','小值优先','全展开'].map((s,i)=>[s,()=>{mode=i;g.inputs[0].max=[7,5,9][i];return [+g.inputs[0].max]}]));
 g.inputs[0].max=7;play(g,0,1020,'逐步检查')
};
experiments.uct=c=>{
 const g=diagram(c,'三条候选分支的平均得分和探索奖励，虚线圈出下一轮将选的分支。',266,[['探索系数',0,2,.7,.05],['C 访问数',1,40,3]],(coef,n)=>{
  const counts=[40,10,n],avg=[.7,.6,1/3],T=sum(counts),bonus=counts.map(t=>coef*Math.sqrt(Math.log(T)/t)),scores=avg.map((v,i)=>v+bonus[i]),best=scores.indexOf(Math.max(...scores));
  const unit=310/Math.max(1.55,...scores);
  let a=dot(75,20,5,ink)+text(89,25,'平均回报','','start')+dot(248,20,5,clay)+text(262,25,'探索奖励','','start');
  counts.forEach((v,i)=>{
   const y=49+72*i,x=79;
   if(i===best)a+=rect(8,y-8,445,62,'none',8,'stroke="'+clay+'" stroke-width="1.6" '+dashed);
   a+=text(28,y+22,'ABC'[i],'legend')+rect(x,y,unit*avg[i],26,ink,3)+rect(x+unit*avg[i],y,unit*bonus[i],26,clay,3)+text(x+unit*scores[i]+8,y+18,fmt(scores[i]),'accent','start')+text(x,y+46,'n = '+v+'       '+fmt(avg[i])+' + '+fmt(bonus[i]),'secondary','start')
  });
  return [a,stats(['父节点访问数',T],['下一次走','ABC'[best],true])]
 },[['只按平均值',()=>[0,3]],['少试过的分支',()=>[.7,3]],['补足样本',()=>[.7,36]]])
};

experiments.nega=c=>{
 const g=diagram(c,'负极大值搜索的剪枝过程。分数写在接收它的节点，逐层取负，根节点的候选 3 让右侧提前停止。',311,[['回传步骤',0,6,6]],k=>{
  const V=['?',k>=2?3:'?',k>=3?'−3':k>=1?'−5':'?',k>=5?'−2':'?',5,'−3','−2',2,'A','B','C'];
  V[0]=k>=4?3:'?';
  const pos=[[230,34],[160,198],[122,111],[340,111],[46,196],[117,276],[204,276],[289,196],[380,196],[339,276],[420,276]],
   h=[0,4,5,1,2,7,8],e=[[0,2],[0,3],[2,4],[2,1],[1,5],[1,6],[3,7],[3,8],[8,9],[8,10]];
  let a=text(84,38,'当前行动者的分数','secondary')+text(382,38,k<4?'α = −∞':'α = 3','accent');
  for(let [u,v] of e){
   const skip=k===6&&v>=8;
   a+=seg(...pos[u],...pos[v],skip?clay:v===h[k]?clay:line,v===h[k]?3:1.5,skip?dashed:'')
  }
  pos.forEach(([x,y],i)=>{a+=ringNode(x,y,V[i],18,h[k]===i,i>=8&&k===6?clay:ink)});
  a+=text(160,167,'P')+text(338,80,'Q');
  if(k===6)a+=path('M340 163l16 -17M340 146l16 17',clay,3);
  const why=['全窗口开始','左侧至少 −5','P 至少有 3','左侧回传 −3','根已能拿 3','Q 至少有 −2','剪掉 A、B、C'];
  return [a,stats(['当前步骤',why[k],true],['根的候选',k>=4?'3':'待定'])]
 },[['开始',()=>[0]],['进入右侧',()=>[4]],['截止',()=>[6]]]);play(g,0,1060,'逐步取负')
};

experiments.hill=c=>{
 const H=[1,3,5,8,6,3,4,4,4,7,10,9,6],X=i=>26+34*i,Y=v=>219-18*v;
 const g=diagram(c,'一排十三个位置，每步只接受严格升高的邻居，橙线标出搜索的全部轨迹。',268,[['起点',0,12,1]],start=>{
  let p=start,road=[p];
  for(let i=0;i<H.length;i++){
   const best=[p,p-1,p+1].reduce((a,b)=>H[b]>H[a]?b:a);
   if(best===p)break;
   road.push(best);p=best
  }
  let a=grid(26,39,408,180,34,36)+fillPath('M26 219'+H.map((v,i)=>'L'+X(i)+' '+Y(v)).join('')+'L434 219Z',leaf,.64)+path(H.map((v,i)=>(i?'L':'M')+X(i)+' '+Y(v)).join(''),ink,2.5);
  H.forEach((v,i)=>{a+=text(X(i),244,i)+dot(X(i),Y(v),4,ink)});
  road.forEach((i,j)=>{if(j)a+=arrow(X(road[j-1]),Y(H[road[j-1]]),X(i),Y(H[i]),clay,3,10)});
  a+=dot(X(start),Y(H[start]),7,blush,'stroke="'+clay+'" stroke-width="2"')+ringNode(X(p),Y(H[p]),H[p],13,true,clay);
  return [a,stats(['走了',road.length-1+' 步'],['停在','x = '+p],['高度',H[p],true])]
 },[['左坡',()=>[1]],['平台',()=>[7]],['换个起点',()=>[12]]]);
 pointOn(g,x=>[Math.round((x-26)/34)])
};
experiments.anneal=c=>{
 diagram(c,'模拟退火对较差邻居的接受概率随温度上升。虚线为本次随机数，橙点是当前接受概率。',243,[['温度 T',.1,10,3,.1],['下降量',0,6,2,.1],['随机数',0,.99,.4,.01]],(t,d,u)=>{
  const X=t=>44+38*t,Y=p=>202-166*p,p=x=>Math.exp(-d/x);
  let a=grid(44,36,380,166,76,41.5)+seg(44,36,44,202)+seg(44,202,424,202)+text(27,42,1)+text(27,207,0)+text(44,21,'接受概率','','start');
  a+=curve(160,v=>[X(.01+v*9.99),Y(p(.01+v*9.99))],ink,2.5)+seg(44,Y(u),424,Y(u),clay,1.8,dashed)+seg(X(t),Y(p(t)),X(t),202,line,1.6,dashed)+dot(X(t),Y(p(t)),6,clay);
  a+=N(6,i=>text(X(i*2),225,2*i)).join('')+text(448,225,'T');
  return [a,stats(['概率',fmt(p(t)*100,1)+'%'],['本次',p(t)>u?'接受':'留在原地',true])]
 },[['降温前',()=>[3,2,.4]],['冷却后',()=>[.5,2,.4]],['重抽一次',()=>[null,null,Math.floor(Math.random()*100)/100]]])
};
experiments.gene=c=>{
 const m=[1,1,0,0,1,0,1,0],p=[0,1,1,1,0,1,0,1];
 const g=diagram(c,'双亲在指定位置做单点交叉，点选子代的某位模拟一次突变。每多一个一得一分。',256,[['切口',1,7,4],['翻转位',0,8,0,1,v=>v||'无']],(k,t)=>{
  const d=m.map((e,j)=>j<k?e:p[j]),s=d.map((v,j)=>v^(j+1===t?1:0)),X=i=>84+45*i;
  let a='';
  for(const [row,y,name,r] of [[m,42,'亲本甲',0],[p,94,'亲本乙',1],[d,166,'子代',2],[s,219,'突变后',3]]){
   a+=text(8,y+5,name,'','start');
   row.forEach((v,j)=>{
    const muted=r<2&&+!(j<k)!==r,change=r===3&&t===j+1;
    a+=rect(X(j)-2,y-19,41,38,muted?'#eeebe2':change?blush:j<k?leaf:sky,5,change?'stroke="'+clay+'" stroke-width="2"':'')+text(X(j)+18.5,y+6,v,muted?'secondary':'legend')
   })
  }
  a+=seg(X(k)-4,7,X(k)-4,121,clay,2,dashed)+arrow(230,120,230,141,ink,2);
  return [a,stats(['双亲得分',sum(m)+' / '+sum(p)],['子代',sum(d)],['突变后',sum(s),true])]
 },[['四四分',()=>[4,0]],['保留前两位',()=>[2,0]],['翻转第五位',()=>[2,5]]]);
 pointOn(g,(x,y,vs)=>{const t=Math.floor((x-81)/45)+1;return y>=142&&t>=1&&t<=8?[null,t===vs[1]?0:t]:null},false)
};
experiments.arc=c=>{
 let colors=2;
 const g=diagram(c,'三角形的相邻顶点必须异色。每个圆中的色点表示剩余候选，固定 A 后按轮传播约束。',267,[['阶段',0,3,0,1,n=>['初始','指定 A','第一轮','第二轮'][n]]],step=>{
  const ok=colors===3||step<3;
  const pts=[[230,62],[105,192],[355,192]],colorset=[clay,ink,gold];
  let a='';
  pts.forEach((u,i)=>{a+=seg(...u,...pts[(i+1)%3],step===3&&!ok&&i===1?clay:line,2.8)});
  for(let i=0;i<3;i++){
   const [x,y]=pts[i];
   const domain=N(colors,z=>z).filter(z=>i===0?step<1||z===0:step<2||z!==0);
   if(!ok&&i===1)domain.length=0;
   a+=dot(x,y,48,'#fffcf3','stroke="'+(domain.length?ink:clay)+'" stroke-width="2"')+text(x,y-6,'ABC'[i],'legend');
   domain.forEach((z,j)=>{a+=dot(x+(j-(domain.length-1)/2)*26,y+15,10,colorset[z])});
   if(!domain.length)a+=text(x,y+21,'∅','accent')
  }
  a+=text(230,196,'≠','legend')+text(230,258,step===0?'尝试给每个颜色找一个异色邻居':step===1?'A 固定为橙色':step===2?'两条边分别删掉一个颜色':ok?'仍有互相支持的取值':'检查 B → C 时，B 失去了最后一个颜色','secondary');
  return [a,stats(['整图可行方案',colors===2?0:step?2:6],['传播结果',ok?'域非空':'出现空域',true]),colors-2]
 },[['两色',()=>{colors=2;return [0]}],['三色',()=>{colors=3;return [0]}]]);play(g,0,1320,'逐轮传播')
};

experiments.tictac=c=>{
 const combos=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const final=(s)=>{let line=combos.find(l=>s[l[0]]!=='-'&&l.every(i=>s[i]===s[l[0]]));return line?(s[line[0]]==='X'?1:-1):s.includes('-')?null:0};
const moves=(s,t)=>[...s].flatMap((v,i)=>v==='-'?[s.slice(0,i)+t+s.slice(i+1)]:[]);
const go=(s,me,p)=>{const stop=final(s);if(stop!=null)return stop;const v=moves(s,me?'X':'O').map(next=>go(next,!me,p));return me?Math.max(...v):p*Math.min(...v)+(1-p)*v.reduce((r,x)=>r+x,0)/v.length};
 const init='XO----OX-',actions=moves(init,'X'),spots=[2,3,4,5,8];
 const g=diagram(c,'井字棋轮到 X。根据对手下出最坏应对的概率，穷举每一种首步后双方行动的结果。',261,[['对手最优分支',0,1,1,.05,v=>Math.round(v*100)+'%'],['候选位置',1,5,3,1,v=>spots[v-1]+1]],(prob,i)=>{
  const y=actions.map(v=>go(v,false,prob)),best=Math.max(...y),idx=spots[i-1];
  let a=text(113,22,'轮到 X','legend')+text(341,22,'各位置的期望得分','legend');
  [...init].forEach((t,k)=>{
   const x=k%3*67+12,b=Math.floor(k/3)*67+37;
   a+=rect(x,b,64,64,idx===k?blush:t==='-'?'#fffcf3':leaf,6);
   if(t==='O')a+=dot(x+32,b+32,16,'none','stroke="'+ink+'" stroke-width="4"');
   if(t==='X'||idx===k)a+=path('M'+(x+17)+' '+(b+17)+'l30 30m-30 0l30 -30',idx===k?clay:ink,4);
   if(t==='-'&&idx!==k)a+=text(x+32,b+37,k+1,'secondary')
  });
  y.forEach((v,j)=>{
   const y0=40+j*41;
   a+=text(245,y0+17,spots[j]+1,'legend')+rect(265,y0,122,23,'#fffcf5')+rect(265,y0,122*v,23,i===j+1?clay:ink)+text(447,y0+17,fmt(v,3),v===best?'accent':'','end')
  });
  return [a,stats(['当前位置',idx+1],['最高分位置',spots.filter((_,j)=>Math.abs(y[j]-best)<1e-8).map(v=>v+1).join('、'),true])]
 },[['最优对手',()=>[1,3]],['偶尔出错',()=>[.5,3]],['随机对手',()=>[0,3]]]);
 pointOn(g,(x,y)=>{if(x>215||y<37||x<12||y>238)return null;const j=spots.indexOf(Math.floor((x-12)/67)+Math.floor((y-37)/67)*3);return j<0?null:[null,j+1]},false)
};
experiments.backup=c=>{
 const g=diagram(c,'一步时序差分更新。奖励与下一局面的估值生成目标，学习率决定沿着差距走多远。',217,[['学习率 α',0,1,.25,.01],['折扣 γ',0,1,1,.01],['后继估值',-1,1,.8,.05],['即时收益',-1,1,0,.05]],(a,d,v,r)=>{
  const old=.4,t=r+d*v,q=old+a*(t-old),X=n=>230+97*n;
  let s=seg(32,137,428,137);
  for(let i=-2;i<=2;i++)s+=seg(X(i),133,X(i),142)+text(X(i),158,i);
  s+=text(230,24,fmt(r)+' + '+fmt(d)+' × '+fmt(v)+' = '+fmt(t),'legend');
  const mark=(x,z,txt,col)=>seg(X(x),z<137?z+10:z-18,X(x),137,col,1.6,dashed)+text(clip(X(x),52,408),z,txt,col===clay?'accent':'');
  s+=mark(old,61,'旧值 0.4',ink)+mark(t,98,'目标 '+fmt(t),ink)+mark(q,203,'新值 '+fmt(q,3),clay);
  s+=seg(X(old),137,X(t),137,line,3)+seg(X(old),137,X(q),137,clay,4)+dot(X(t),137,5,ink)+dot(X(q),137,6,clay);
  return [s,stats(['TD 误差',fmt(t-old,3)],['更新后',fmt(q,3),true])]
 },[['对弈中',()=>[.25,1,.8,0]],['赢棋',()=>[.25,1,0,1]],['输棋',()=>[.25,1,0,-1]]]);
};
const randStream=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
experiments.bandit=c=>{
 let mode=0,seed=3;
 const g=diagram(c,'三种动作的真实均值为 0.3、0.55 和 0.75。比较不同探索策略在同一批奖励序列上的选择。',289,[['轮数',3,180,60],['探索率 ε',0,1,.15,.05],['置信系数 c',0,2,.65,.05]],(n,e,c0)=>{
  const handles=all('input',c);
  handles[1].closest('label').hidden=mode!==1;handles[2].closest('label').hidden=mode!==2;
  const f=randStream(seed),rewards=[.30,.55,.75],draws=rewards.map(p=>N(180,()=>+(f()<p))),hits=[0,0,0],scores=[0,0,0],trace=[];
  let a=text(14,25,'动作','','start')+text(114,25,'次数','secondary')+text(245,25,'估值与真实均值','legend')+text(438,25,'奖励','','end');
  for(let i=0;i<n;i++){
   const U=f(),V=f(),q=hits.map((h,j)=>scores[j]/(h||1)+(mode===2&&h?c0*Math.sqrt(Math.log(i+1)/h):0));
   const j=i<3?i:mode===1&&U<e?Math.floor(3*V):q.indexOf(Math.max(...q)),r=draws[j][hits[j]++];
   scores[j]+=r;trace.push([j,r]);
  }
  const C=[ink,clay,gold];
  hits.forEach((h,j)=>{
   const Y=44+50*j,m=scores[j]/h,x=156+185*rewards[j];
   a+=dot(28,Y+10,7,C[j])+text(49,Y+15,'ABC'[j],'legend')+text(114,Y+15,h)+rect(156,Y,185,21,'#fffcf6')+rect(156,Y,185*m,21,C[j])+seg(x,Y-5,x,Y+25,ink,2.5)+text(353,Y+15,fmt(m),'secondary','start')+text(425,Y+15,scores[j])
  });
  a+=text(14,205,'从左到右，每格一轮 · 浅色表示没有得奖','secondary','start');
  trace.forEach(([k,r],i)=>{a+=rect(15+i%60*7.2,218+Math.floor(i/60)*21,5.9,18,C[k],2,'opacity="'+(r?1:.26)+'"')});
  return [a,stats(['奖励总数',sum(scores)],['平均奖励',fmt(sum(scores)/n,3),true],['选 C',hits[2]+' 次']),mode]
 },['贪心','ε 贪心','UCB','换组样本','还原样本'].map((s,i)=>[s,()=>{if(i<3)mode=i;else if(i===3)seed++;else {seed=3;return [60,.15,.65]}}]));
 play(g,0,100,'模拟',2)
};

experiments.searchMaze=c=>{
 let mode=0;
 const W=12,H=8,start=1+4*W,goal=10+4*W,blocks=['......#.....','.##...#.....','..#...#..#..','....#.#..#..','..#.#.#..#..','..#......#..','..#..##.....','............'].join('');
 const X=i=>34+35*(i%W),Y=i=>23+35*Math.floor(i/W),h=i=>Math.abs(i%W-10)+Math.abs(Math.floor(i/W)-4);
 function walk(){
  let i=0,open=[start],closed=[],ds={[start]:0},par={},frames=[];
  const take=()=>frames.push({open:open.slice(),closed:closed.slice(),p:{...par}});
  take();
  while(open.length){
   const node=open.shift();closed.push(node);
   if(node===goal){take();break}
   const j=node%W,k=Math.floor(node/W);
   let next=[node-W,j===W-1?-1:node+1,node+W,j===0?-1:node-1];
   if(mode===1)next.reverse();
   for(let p of next)if(blocks[p]==='.'&&(!Object.hasOwn(ds,p)||(mode===2&&ds[node]+1<ds[p]))){
    par[p]=node;ds[p]=ds[node]+1;
    if(!open.includes(p))mode===1?open.unshift(p):open.push(p)
   }
   if(mode===2)open.sort((a,b)=>ds[a]+h(a)-ds[b]-h(b)||h(a)-h(b));
   take()
  }
  return frames
 }
 let route=walk();
 const g=diagram(c,'同一张四邻域网格上的搜索。深色墙不可走，绿格已取出，橙色格仍在等待。',320,[['取出节点',0,route.length-1,10]],n=>{
  const {open,closed,p}=route[n],end=closed.at(-1),solved=end===goal;
  let a='',road=[];
  for(let i=0;i<W*H;i++){
   const color=blocks[i]==='#'?'#576e6a':closed.includes(i)?leaf:open.includes(i)?blush:'#fffaf2';
   a+=rect(X(i)-16,Y(i)-16,32,32,color,4)
  }
  for(let v=end;v!=null;v=p[v]){road.push(v);if(p[v]!=null)a+=seg(X(v),Y(v),X(p[v]),Y(p[v]),clay,3)}
  if(end!=null)a+=dot(X(end),Y(end),6,clay);
  a+=ringNode(X(start),Y(start),'S',14)+ringNode(X(goal),Y(goal),'G',14,solved);
  a+=rect(30,295,14,14,leaf)+text(54,308,'已取出','','start')+rect(153,295,14,14,blush)+text(177,308,'待处理','','start')+seg(284,302,313,302,clay,3)+text(323,308,solved?'最终路径':'当前路径','','start');
  return [a,stats(['待处理',solved?'结束':open.length],['已取出',closed.length],['路径长度',Math.max(0,road.length-1),true]),mode]
 },['BFS','DFS','A*','从起点出发'].map((s,i)=>[s,()=>{if(i===3)return [0];mode=i;route=walk();g.inputs[0].max=route.length-1;return [route.length-1]}]));
 play(g,0,175,'走迷宫')
};
experiments.road=c=>{
 let mode=0;
 const nodes=[[43,96],[215,34],[128,191],[288,191],[414,104]],links=[[0,1,99],[0,2,80],[1,4,211],[2,3,97],[3,4,101]],titles=['一致代价','宽度优先','贪心','A*'],H=[150,89,161,85,0],L='SFRPB';
 function solve(){
  const points=[0],bp={},d={0:0},closed=[],frames=[];
  const priority=p=>[d[p],0,H[p],d[p]+H[p]][mode];
  function take(){frames.push({points:[...points],d:{...d},bp:{...bp},closed:[...closed]})}
  take();
  while(points.length){
   const u=points.shift();closed.push(u);
   if(u===4){take();break}
   for(const [a,b,c] of links)if(a===u&&!closed.includes(b)){
    if(d[b]===undefined||(mode!==1&&mode!==2&&d[b]>d[a]+c)){
     if(d[b]===undefined)points.push(b);
     d[b]=d[a]+c;bp[b]=a
    }
   }
   points.sort((x,y)=>priority(x)-priority(y));take()
  }
  return frames
 }
 let trace=solve();
 const g=diagram(c,'从 S 到 B 的单向有权图。切换搜索规则，比较目标第一次入队的路线与最终出队时的路线。',345,[['取出节点',0,trace.length-1,3]],n=>{
  const {points,d,bp,closed}=trace[n],finish=closed.includes(4),on=[];
  for(let t=4;t!==0&&t!=null;t=bp[t])if(bp[t]!=null)on.push(t);
  let a='';
  for(const [u,v,cost] of links){
   const [x,y]=nodes[u],[X,Y]=nodes[v],len=Math.hypot(X-x,Y-y),hot=bp[v]===u&&on.includes(v),sx=(X-x)*22/len,sy=(Y-y)*22/len;
   a+=arrow(x+sx,y+sy,X-sx,Y-sy,hot?clay:line,hot?3:2);
   a+=rect((X+x)/2-21,(Y+y)/2-13,42,25,'#fffcf2',6)+text((X+x)/2,(Y+y)/2+5,cost,hot?'accent':'')
  }
  nodes.forEach(([x,y],i)=>{
   const here=closed.at(-1)===i;
   a+=dot(x,y,20,here?blush:closed.includes(i)?leaf:'#fffcf2','stroke="'+(points.includes(i)?clay:ink)+'" stroke-width="1.9"')+text(x,y+6,L[i],'legend');
   if(mode>=2)a+=text(x,i===1?y+43:y+42,'h '+H[i],'secondary')
  });
  a+=seg(15,246,445,246)+text(12,272,'取出顺序','secondary','start')+text(119,272,closed.map(i=>L[i]).join('  →  ')||'—','legend','start')+text(12,306,'前沿与代价','secondary','start')+text(119,306,finish?'结束':points.map(i=>L[i]+' ('+d[i]+')').join('       '),'legend','start');
  return [a,stats(['当前规则',titles[mode]],['到 B 的代价',d[4]??'未知',true],['已取出',closed.length]),mode]
 },titles.map((s,i)=>[s,()=>{mode=i;trace=solve();g.inputs[0].max=trace.length-1;return [trace.length-1]}]));
 play(g,0,1220,'逐次出队')
};

experiments.relax=c=>{
 let free=false;
 const g=diagram(c,'在七行十一列的四邻域地图中，墙挡住直路。拖动起点观察欧氏距离、曼哈顿距离与真正的最短路。',278,[['起点列',0,10,1],['起点行',0,6,2]],(x,y)=>{
  const step=35,X0=54,Y0=24,X=i=>X0+step*(i%11),Y=i=>Y0+step*Math.floor(i/11);
  const end=31,from=x+y*11,wall=i=>!free&&i%11===5&&i<60;
  let a='';
  const q=[end],next={[end]:null};
  while(q.length){
   const i=q.shift();
   for(const j of [i-1,i+1,i+11,i-11]){
    if(j<0||j>=77||Math.abs(i%11-j%11)>1||wall(j)||j in next)continue;
    next[j]=i;q.push(j)
   }
  }
  for(let i=0;i<77;i++)a+=rect(X(i)-16,Y(i)-16,32,32,wall(i)?ink:leaf,4,'opacity="'+(wall(i)?1:.58)+'"');
  let n=0;
  if(!wall(from)){
   for(let k=from;k!==end;k=next[k]){a+=seg(X(k),Y(k),X(next[k]),Y(next[k]),clay,3.3);n++}
   if(from!==end)a+=seg(X(from),Y(from),X(end),Y(end),ink,1.8,dashed)+ringNode(X(from),Y(from),'S',13)
  }
  a+=ringNode(X(end),Y(end),from===end?'0':'G',13,true)+text(230,272,wall(from)?'起点落在墙上，请移到空格':'虚线为直线距离，橙线为实际路径','secondary');
  return [a,wall(from)?stats(['起点','墙内']):stats(['欧氏',fmt(Math.hypot(x-9,y-2),2)],['曼哈顿',Math.abs(x-9)+Math.abs(y-2)],['实际',n,true]),+free]
 },[['保留墙',()=>{free=false}],['移去墙',()=>{free=true}],['原始位置',()=>{free=false;return [1,2]}]]);
 pointOn(g,(x,y)=>[Math.round((x-54)/35),Math.round((y-24)/35)])
};

experiments.mdpCafe=c=>{
 const g=diagram(c,'在车站选直达或换乘。直达收益确定，换乘可能得到四分或零分，比较两种动作的期望与混合策略。',272,[['接上车的概率',0,1,.7,.05],['选择换乘的概率',0,1,.5,.05],['折扣 γ',0,1,.9,.05]],(p,q,d)=>{
  const a=2,b=4*p*d;
  let s=arrow(75,130,191,53,ink,1+4*(1-q))+arrow(75,130,191,204,ink,1+4*q)+arrow(239,204,366,143,clay,1+p*4)+arrow(239,204,366,238,clay,1+4*(1-p))+arrow(241,53,366,53,clay,2);
  const item=(x,y,z,color,w)=>rect(x-w/2,y-19,w,38,color,7)+text(x,y+6,z,'legend');
  s+=item(46,130,'车站',leaf,67)+item(216,53,'直达',leaf,67)+item(216,205,'换乘',leaf,67)+item(403,53,'得 2',blush,74)+item(403,143,'得 4',blush,74)+item(403,238,'得 0',blush,74);
  s+=text(123,62,fmt(1-q))+text(118,194,fmt(q))+text(291,148,fmt(p),'accent')+text(287,249,fmt(1-p),'accent')+text(216,21,'策略选择','','middle')+text(403,21,'环境结果','accent');
  return [s,stats(['直达 Q','2'],['换乘 Q',fmt(b,2)],['当前 V',fmt((1-q)*a+q*b,3),true])]
 },[['各走一半',()=>[.7,.5,.9]],['总是换乘',()=>[.7,1,.9]],['晚点风险',()=>[.35,1,.9]]]);
};
const gridMove=s=>s===15?[13,14,15,12]:[s<4?s:s-4,s%4===3?s:s+1,s>=12?s:s+4,s%4===0?s:s-1].map(v=>v===15?16:v);
const dirs=['↑','→','↓','←'],gridPolicy=(s,V,gamma)=>gridMove(s).map(t=>-1+gamma*V[t]);
const evalGrid=(V,gamma,maximize)=>V.map((v,i)=>i===0||i===16?0:(maximize?Math.max(...gridPolicy(i,V,gamma)):avg(gridPolicy(i,V,gamma))));
experiments.gridWorld=c=>{
 let method=0;
 const g=diagram(c,'四乘四方格世界及下方额外的状态 15。点击一格，比较四个动作的一步回看结果，选择策略评估或值迭代。',342,[['选中状态',1,15,11],['迭代轮数',0,240,180],['折扣 γ',0,1,1,.05]],(s,n,discount)=>{
  let V=N(17,()=>0);
  for(let t=0;t<n;t++)V=evalGrid(V,discount,method);
  const act=gridPolicy(s,V,discount),high=Math.max(...act);
  let a='';
  for(let i=0;i<17;i++){
   const k=i===16?15:i===15?17:i,x=10+k%4*65,y=10+Math.floor(k/4)*64,term=i===16||i===0,hit=i===s;
   const v=Number(V[i].toFixed(1));
   a+=rect(x,y,62,61,hit?blush:term?ink:palette(Math.min(.42,-V[i]/50)),5,hit?'stroke="'+clay+'" stroke-width="2"':'');
   if(term)a+=text(x+31,y+36,'终点','','middle','style="fill:#faf6eb"');
   else a+=text(x+9,y+19,i,'secondary','start')+text(x+31,y+45,v,'legend');
  }
  a+=text(362,32,'从 '+s+' 出发','legend')+text(362,63,'动作  ·  一步值','secondary');
  act.forEach((v,i)=>{
   const yy=94+45*i;
   if(Math.abs(v-high)<1e-8)a+=rect(285,yy-19,154,36,leaf,6);
   a+=text(305,yy+6,dirs[i],'legend')+text(426,yy+6,fmt(v,2),'','end')
  });
  a+=text(362,288,method?'取最大值':'取等权平均','secondary')+text(362,318,fmt(method?high:avg(act),3),'legend');
  const next=evalGrid(V,discount,method);
  return [a,stats(['本轮 V',fmt(V[s],3)],['下轮 V',fmt(next[s],3),true],['最大改变量',fmt(Math.max(...V.map((v,i)=>Math.abs(v-next[i]))),4)]),method]
 },[['策略评估',()=>{method=0;return [null,240,1]}],['值迭代',()=>{method=1;return [null,6,1]}],['第一轮',()=>[null,1]],['额外一格',()=>[15]]]);
 pointOn(g,(x,y)=>{
  const i=Math.floor((x-10)/65),j=Math.floor((y-10)/64),s=i+4*j;
  if(i<0||i>3||j<0||j>4||s===0||s===15||s>=16&&s!==17)return null;
  return [s===17?15:s]
 },false)
};
experiments.newCell=c=>{
 const g=diagram(c,'新状态 15 向下回到自身，其余三个动作转移到原有世界。调整自环概率，其余方向平分剩下的概率。',271,[['自环概率',0,.95,.25,.05]],p=>{
  const q=(1-p)/3,v=-1/(1-p)-56/3;
  const pos=[[230,44],[387,155],[73,155]];
  let a='';
  pos.forEach(([x,y],i)=>{
   const dx=(x-230)/Math.hypot(x-230,y-155),dy=(y-155)/Math.hypot(x-230,y-155);
   a+=arrow(230+dx*33,155+dy*33,x-dx*(i?52:31),y-dy*32,ink,1.5+q*8);
   a+=rect(x-49,y-27,98,54,leaf,6)+text(x,y-5,'状态 '+[13,14,12][i])+text(x,y+17,['−20','−14','−22'][i],'legend')
  });
  a+=path('M209 181C125 276 335 276 251 181',clay,1.3+p*5)+arrow(265,199,251,181,clay,2);
  a+=dot(230,155,31,blush)+text(230,153,'15','legend')+text(230,172,fmt(v,1),'accent');
  a+=text(283,106,fmt(q,3))+text(160,137,fmt(q,3))+text(301,137,fmt(q,3))+text(230,225,fmt(p,2),'accent');
  return [a,stats(['平均离开步数',fmt(1/(1-p),2)],['V(15)',fmt(v,3),true])]
 },[['四向等概率',()=>[.25]],['没有自环',()=>[0]],['很难离开',()=>[.9]]])
};

experiments.gates=c=>{
 const model=diagram(c,'橙色路径把旧记忆乘以遗忘门，蓝绿色路径把候选值乘以输入门。两路相加得到新记忆，经过 tanh 和输出门再向外读出。',270,[['保留 f',0,1,.95,.01],['写入 i',0,1,.1,.01],['读出 o',0,1,.8,.01],['候选 g',-1,1,-.8,.05]],(f,i,o,z)=>{
  const hist=f*.8,update=i*z,C=hist+update,A=Math.tanh(C),H=o*A;
  const node=(x,y,label,bg)=>dot(x,y,16,bg,'stroke="#fcf8ed" stroke-width="2"')+text(x,y+5,label,'legend');
  const flow=(x,y,u,v,n,co)=>seg(x,y,u,v,co,1+7*n,'opacity=".58"')+(n>.02?seg(x,y,u,v,co,2.25,'class="trail"'):'');
  let g=text(9,24,'cₜ₋₁ = 0.80','','start')+text(447,24,'新记忆 cₜ','accent','end')+text(447,83,fmt(C,3),'accent','end');
  g+=flow(20,53,125,53,1,clay)+flow(125,53,257,53,f,clay)+flow(257,53,423,53,Math.abs(C)/1.8,ink);
  g+=arrow(423,53,446,53,ink,2.5)+text(191,37,fmt(hist,3),'accent');
  g+=flow(123,157,257,157,Math.abs(z),ink)+flow(257,157,257,53,Math.abs(update),ink)+text(238,107,fmt(update,3),'','end')+text(118,162,'g = '+fmt(z),'','end');
  g+=flow(340,53,340,209,Math.abs(C)/1.8,ink)+rect(312,90,56,35,leaf,18)+text(340,113,'tanh')+text(349,155,fmt(A,3),'secondary','start');
  g+=flow(340,209,427,209,Math.abs(H),ink)+arrow(425,209,446,209,ink,2.4)+text(447,190,'hₜ','accent','end')+text(447,238,fmt(H,3),'accent','end');
  g+=arrow(125,99,125,73,clay)+arrow(257,211,257,176,ink)+arrow(340,244,340,227,ink);
  g+=node(125,53,'×',blush)+node(257,53,'+',leaf)+node(257,157,'×',leaf)+node(340,209,'×',leaf);
  g+=text(125,118,'f = '+fmt(f),'accent')+text(257,232,'i = '+fmt(i))+text(340,262,'o = '+fmt(o));
  return [g,stats(['旧值保留',fmt(hist,3)],['新增',fmt(update,3)],['cₜ',fmt(C,3),true],['hₜ',fmt(H,3),true])]
 },[['保留',()=>[.95,.1,.8,-.8]],['改写',()=>[.05,.95,.8,-.8]],['关闭输出',()=>[.95,.1,0,-.8]],['相抵',()=>[.5,.5,1,-.8]]])
};
experiments.forget=c=>{
 const model=diagram(c,'从一份初始记忆出发，没有新写入时，保留下来的部分随时间和遗忘门的变化。',234,[['步数',0,60,20],['保留 f',0,1,.95,.005]],(n,f)=>{
  const X=t=>45+390*t/60,Y=y=>185-150*y;
  let g=grid(45,35,390,150,65,37.5)+text(42,20,'保留比例','','start')+text(29,41,'1')+text(29,190,'0');
  for(let k=0;k<=60;k+=10)g+=text(X(k),210,k,'secondary');
  g+=curve(61,t=>[X(t*60),Y(Math.pow(f,Math.round(t*60)))],ink,2.7)+seg(X(n),35,X(n),185,clay,1.5,dashed)+dot(X(n),Y(f**n),6,clay);
  const d=f**n;
  return [g,stats(['剩余',d<.0001&&d>0?d.toExponential(1):fmt(d,4),true],['首次不超过一半',f===1?'∞':Math.max(1,Math.ceil(Math.log(.5)/Math.log(f)))+' 步'])]
 },[['f = 0.90',()=>[0,.9]],['f = 0.99',()=>[0,.99]],['f = 1',()=>[0,1]]]);
 play(model,0,110,'向后传递')
};
experiments.swin=c=>{
 const size=12,dx=17,x=j=>14+dx*j,y=i=>26+dx*i;
 let shift=true;
 const model=diagram(c,'左图逐层追踪左上附近的一个标记所携带的信息能到达哪些格子，右图为全局自注意力。',265,[['层数',0,6,2],['窗口边长',2,6,4,1]],(n,m)=>{
  let set=new Set([3*size+3]),before=set,offset=0;
  const group=(i,off)=>Math.floor((i+off)/m);
  for(let t=1;t<=n;t++){
   offset=t%2===0&&shift?Math.floor(m/2):0;
   const win=k=>group(Math.floor(k/size),offset)*20+group(k%size,offset),wins=new Set([...set].map(win));
   before=set;set=new Set(N(size**2,i=>i).filter(i=>wins.has(win(i))))
  }
  let g=text(116,16,shift?'常规与移位交替':'固定窗口','legend')+text(344,16,'全局注意力','legend');
  for(let i=0;i<size**2;i++){
   const r=Math.floor(i/size),j=i%size;
   for(const side of [0,1])g+=rect(x(j)+228*side,y(r),15.5,15.5,i===39?clay:side?(n?leaf:'#fffaf0'):before.has(i)?sky:set.has(i)?leaf:'#fffaf0',2)
  }
  for(let i=1;i<size;i++)if(group(i,offset)!==group(i-1,offset)){
   g+=seg(x(0),y(i)-1,x(12),y(i)-1,ink,1.65)+seg(x(i)-1,y(0),x(i)-1,y(12),ink,1.65)
  }
  g+=dot(61,249,5,clay)+text(74,254,'起点','','start')+dot(176,249,5,sky)+text(189,254,'已有路径','','start')+dot(321,249,5,leaf)+text(334,254,'本层新增','','start');
  return [g,stats(['局部可达',set.size+' / 144',true],['全局可达',n?144:1]),+!shift];
 },[['移位窗口',()=>{shift=true;return [2,4]}],['固定窗口',()=>{shift=false;return [2,4]}]]);
 play(model,0,1000,'逐层连接')
};

experiments.parabola=c=>{
 const g=diagram(c,'抛物线 f(x) 等于 x 减二的平方。从原点按固定学习率下降，标出每一个落点。',268,[['步数',0,14,3],['学习率',.05,1.15,.1,.05]],(n,lr)=>{
  const xx=N(n+1,i=>-2*(1-2*lr)**i),d=Math.max(2.4,...xx.map(v=>Math.abs(v)*1.1)),X=v=>230+183*v/d,Y=v=>221-191*v*v/d**2;
  let a=grid(47,30,366,191,61,47.75)+seg(32,221,440,221)+seg(230,22,230,221)+curve(141,t=>{const v=(2*t-1)*d;return [X(v),Y(v)]},ink,2.75);
  for(let i=-1;i<=1;i++)a+=text(X(i*d),246,fmt(2+i*d,1));
  xx.forEach((v,i)=>{if(i)a+=seg(X(xx[i-1]),Y(xx[i-1]),X(v),Y(v),clay,1.65,dashed);a+=dot(X(v),Y(v),i===n?6.5:4.2,i===n?clay:gold,'stroke="#fffcf2" stroke-width="1"')});
  a+=text(230,20,'误差倍率  '+fmt(1-2*lr),'legend');
  const z=xx[n];
  return [a,stats(['当前 x',fmt(2+z,4),true],['函数值',fmt(z*z,4)],['梯度',fmt(2*z,4)])]
 },[['前三步',()=>[3,.1]],['一步到达',()=>[1,.5]],['来回接近',()=>[6,.8]],['越走越远',()=>[7,1.1]]]);play(g,0,740,'迭代')
};
experiments.binary=c=>{
 let target=1;
 const g=diagram(c,'沿着逻辑回归的分数轴移动。上面是预测为正类的概率，下面是两种损失对原始分数的梯度大小。',288,[['分数 z',-8,8,-5,.1]],z=>{
  const X=t=>232+24*t,Y=v=>157-128*v,p=sigmoid(z),d=p-target,L=-Math.log(target?p:1-p);
  let a=grid(40,29,384,128,48,32)+seg(232,24,232,163,ink,1.4,dashed)+seg(40,Y(.5),424,Y(.5),line,1,dashed)+curve(151,u=>[X(16*u-8),Y(sigmoid(16*u-8))],ink,2.9)+seg(X(z),Y(p),X(z),157,clay,2)+dot(X(z),Y(p),5.8,clay)+text(21,35,1)+text(21,99,'0.5')+text(21,161,0);
  for(let i=-8;i<=8;i+=4)a+=text(X(i),178,i);
  for(const [name,val,y0,col] of [['交叉熵',Math.abs(d),209,clay],['半平方误差',Math.abs(d*p*(1-p)),253,ink]])a+=text(9,y0+6,name,'','start')+rect(114,y0-10,245,20,'#fffcf4')+rect(114,y0-10,245*val,20,col)+text(447,y0+6,fmt(val,4),'','end');
  return [a,stats(['正类概率',fmt(p,4)],['交叉熵',fmt(L,4)],['梯度 p − y',fmt(d,4),true]),1-target]
 },[['真值为 1',()=>{target=1}],['真值为 0',()=>{target=0}],['分界点',()=>[0]]]);
 pointOn(g,(x,y)=>y<180?[(x-232)/24]:null)
};
experiments.nearby=c=>{
 const points=[[1.5,1.5,0],[-2.4,0,1],[-2.3,-1.3,1],[3.1,.2,0],[2,-2.2,0],[-3.3,2,1],[-1,2.7,1],[3.9,2.5,0],[3.6,-2,0],[-4,-.8,1]];
 let metric=0;const cache={};
 const g=diagram(c,'两个类别的训练样本。拖动十字查询点，背景显示当前方法的投票结果，虚线连向最近的 k 个样本。',310,[['邻居数 k',1,9,1,2],['横坐标',-4.8,4.8,0,.1],['纵坐标',-3,3,0,.1]],(k,u,v)=>{
  const X=x=>230+42*x,Y=y=>147-42*y;
  const nearest=(x,y)=>points.map(([a,b,t],i)=>[i,metric===0?Math.hypot(a-x,b-y):Math.abs(a-x)+Math.abs(b-y),t]).sort((p,q)=>p[1]-q[1]).slice(0,k);
  const predict=ns=>sum(ns.map(e=>e[2]))>k/2?1:0,nb=nearest(u,v),winner=predict(nb);
  const key=k+'-'+metric;
  if(!cache[key]){
   let areas=['',''];
   for(let r=0;r<40;r++)for(let j=0;j<64;j++){
    const z=predict(nearest((j-31.5)/6.4,(19.5-r)/6.4));
    areas[z]+='M'+(20+j*6.5625)+' '+(15.75+r*6.5625)+'h6.8v6.8h-6.8Z'
   }
   cache[key]=fillPath(areas[0],leaf,.5)+fillPath(areas[1],blush,.5)
  }
  let a=cache[key];
  a+=grid(20,21,420,252,42,42)+seg(20,Y(0),440,Y(0))+seg(X(0),21,X(0),273);
  for(const [i] of nb)a+=seg(X(u),Y(v),X(points[i][0]),Y(points[i][1]),ink,1.9,dashed);
  points.forEach(([x,y,t],i)=>{const hit=nb.some(([j])=>j===i);if(hit)a+=dot(X(x),Y(y),11,'#fff9ef','stroke="'+ink+'" stroke-width="1.6"');a+=t?rect(X(x)-6,Y(y)-6,12,12,clay,1):dot(X(x),Y(y),6,ink)});
  a+=dot(X(u),Y(v),9,'#fff9ed','stroke="'+(winner?clay:ink)+'" stroke-width="2"')+path('M'+(X(u)-5)+' '+Y(v)+'h10m-5 -5v10',ink,2);
  const B=sum(nb.map(e=>e[2]));
  a+=dot(108,298,5,ink)+text(122,303,'A 类   '+(k-B)+' 票','','start')+rect(261,292,11,11,clay,1)+text(283,303,'B 类   '+B+' 票','','start');
  return [a,stats(['最近距离',fmt(nb[0][1],3)],['预测',winner?'B 类':'A 类',true]),metric]
 },[['欧氏距离',()=>{metric=0}],['曼哈顿距离',()=>{metric=1}],['回到原点',()=>[1,0,0]]]);
 pointOn(g,(x,y)=>[(x-230)/42,(147-y)/42])
};

experiments.dense=c=>{
 const W=[[1,2],[-2,1],[1,-1]];
 let mode=0;
 const g=diagram(c,'从三个输入到两个输出的全连接层。选一个输出，突出它收到的三个权重和偏置。',273,[['第二个输入',-3,3,2,.5],['第一项偏置',-3,3,.5,.5]],(q,b)=>{
  const X=[1,q,3],B=[b,-1],Y=B.map((u,i)=>u+sum(X.map((x,j)=>x*W[j][i])));
  let a=text(59,20,'输入','legend')+text(220,20,'权重','legend')+text(394,20,'输出','legend');
  [1-mode,mode].forEach(i=>{
   for(let j=0;j<3;j++){
    const active=i===mode;
    a+=seg(54,61+72*j,396,92+82*i,active?ink:'#bcc9bb',active?2.6:1.3);
    if(active)a+=rect(136,53+54*j+21*i,38,29,leaf,5)+text(155,73+54*j+21*i,W[j][i]);
   }
  });
  X.forEach((v,j)=>{a+=ringNode(54,61+72*j,v,22)});
  Y.forEach((v,i)=>{a+=ringNode(396,92+82*i,v,23,mode===i)+text(396,i?222:52,'b = '+B[i],'secondary')});
  const signed=x=>x<0?'('+x+')':x;
  a+=text(230,259,X.map((x,j)=>signed(x)+' × '+signed(W[j][mode])).join(' + ')+' + '+signed(B[mode])+' = '+Y[mode],'legend');
  return [a,stats(['输出一',Y[0],mode===0],['输出二',Y[1],mode===1],['参数量',8]),mode]
 },['第一列','第二列'].map((s,i)=>[s,()=>{mode=i}]));
 pointOn(g,(x,y)=>{if(x>352){mode=+(y>=133);return []}return null},false)
};
experiments.lossCenter=c=>{
 const g=diagram(c,'给五个观测值只预测一个常数。两条损失曲线分别用自身的最大值归一化，最小点标在下方。',274,[['最后一个值',5,24,14],['预测值',0,14,4,.1]],(t,p)=>{
  const a=[1,2,3,4,t],m=avg(a),X=v=>25+16.8*v,S=v=>avg(a.map(x=>(x-v)**2)),A=v=>avg(a.map(x=>Math.abs(x-v)));
  const YS=v=>230-135*S(v)/Math.max(S(0),S(14)),YA=v=>230-135*A(v)/Math.max(A(0),A(14));
  let b=seg(25,46,435,46)+grid(25,95,235.2,135,33.6,33.75)+seg(X(p),80,X(p),230,gold,2,dashed);
  a.forEach(x=>{b+=dot(X(x),46,5.5,ink)});
  b+=text(25,23,'观测  1、2、3、4、'+t,'','start')+text(435,23,'预测 '+fmt(p,1),'accent','end')+path('M'+X(p)+' 60l-6 10h12Z',clay,2);
  b+=curve(141,z=>[X(z*14),YS(z*14)],ink,2.6)+curve(141,z=>[X(z*14),YA(z*14)],clay,2.6)+dot(X(m),YS(m),5.5,ink)+dot(X(3),YA(3),5.5,clay);
  for(let i=0;i<=14;i+=2)b+=text(X(i),255,i);
  b+=dot(297,121,5,ink)+text(311,126,'MSE 最小','','start')+text(311,150,'均值 '+fmt(m,1),'legend','start')+dot(297,192,5,clay)+text(311,197,'MAE 最小','accent','start')+text(311,221,'中位数 3','legend','start');
  return [b,stats(['MSE',fmt(S(p),2)],['MAE',fmt(A(p),2)],['预测值',fmt(p,1),true])]
 },[['取均值',([t])=>[t,(10+t)/5]],['取中位数',()=>[null,3]],['远离人群',()=>[24,3]]]);
 pointOn(g,(x,y)=>y>80&&x<=269?[null,(x-25)/16.8]:null)
};
experiments.dropout=c=>{
 let train=true,seed=42;
 const g=diagram(c,'十个隐藏单元的输入都为 1，训练时随机将部分单元置零，保留部分按保留率的倒数放大。',262,[['丢弃率 p',0,.9,.3,.05],['重复次数',1,500,1]],(p,n)=>{
  const roll=randStream(seed);
  let total=0,mask=[];
  for(let i=0;i<n;i++){mask=N(10,()=>!train||roll()>=p);total+=sum(mask.map(Number))/(train?1-p:1)}
  let a=text(230,20,'输入 · 十个相同的激活值','legend');
  mask.forEach((keep,i)=>{
   const x=23+i*46;
   a+=dot(x,62,17,leaf)+text(x,67,'1')+seg(x,80,x,128,keep?ink:line,keep?1.9:1.2,keep?'':dashed)+dot(x,147,20,keep?sky:'#e8dfd3')+text(x,152,keep?train?fmt(1/(1-p),1):1:0,keep?'':'secondary');
   if(keep)a+=seg(x,168,230,223,ink,1.3);
   else a+=path('M'+(x-6)+' 96l12 12m-12 0l12 -12',clay,2)
  });
  a+=rect(164,210,132,41,blush,7)+text(230,236,'求和 '+fmt(sum(mask.map(Number))/(train?1-p:1),2),'legend');
  return [a,stats(['本次保留',sum(mask.map(Number))+' / 10'],['输出和的均值',fmt(total/n,3),true]),+!train]
 },[['训练',()=>{train=true}],['评估',()=>{train=false}],['再抽一次',()=>{train=true;seed++;return [null,1]}],['平均 500 次',()=>{train=true;return [null,500]}]])
};

const teleWords=['I','saw','the','boy','with','a','telescope'];
const telePos=['NP','V','Det','N','P','Det','N'];
const chartData=z=>{
 const dict={},key=(i,j)=>i+':'+j;
 teleWords.forEach((v,i)=>{dict[key(i,i+1)]={x:telePos[i],i,j:i+1,v:[.1,1,.4,.5,1,.6,.5][i],word:v}});
 const rules=[['S','NP','VP',1],['VP','VP','PP',z],['VP','V','NP',1-z],['NP','Det','N',.6],['NP','NP','PP',.3],['PP','P','NP',1]];
 for(let span=2;span<=7;span++)for(let i=0;i<=7-span;i++){
  const j=i+span;
  for(let k=i+1;k<j;k++){
   const a=dict[key(i,k)],b=dict[key(k,j)];
   if(!a||!b)continue;
   for(let [x,l,r,q] of rules)if(l===a.x&&r===b.x){
    const val=q*a.v*b.v,old=dict[key(i,j)];
    if(!old||val>old.v)dict[key(i,j)]={i,j,k,x,l:a,r:b,q,v:val}
   }
  }
 }
 return dict
};
experiments.attach=c=>{
 let manual=-1;
 const g=diagram(c,'两棵可能的句法树，橙边表示介词短语 with a telescope 挂到动词短语或名词短语上的位置。',295,[['VP 加 PP',.05,.95,.5,.05]],z=>{
  const scores=[.1*.12*.18*z*(1-z),.1*.12*.18*.30*(1-z)],nom=manual===-1?+(scores[1]>scores[0]):manual;
  const X=[24,80,139,198,260,319,401],y=226,points=telePos.map((v,j)=>[X[j],y,v]).concat([[166,nom?138:151,'NP'],[361,151,'NP'],[313,110,'PP'],nom?[234,92,'NP']:[125,103,'VP'],[204,58,'VP'],[104,15,'S']]);
  const children=[[2,3],[5,6],[4,8],nom?[7,9]:[1,7],nom?[1,10]:[10,9],[0,11]];
  let a='';
  children.forEach((row,i)=>row.forEach(k=>{
   const hl=k===9;
   a+=seg(...points[i+7].slice(0,2),...points[k].slice(0,2),hl?clay:line,hl?4:1.7)
  }));
  points.forEach(([x,Y,name],j)=>{
   const hl=j===9||j===(nom?10:11);
   a+=rect(x-21,Y-13,42,26,hl?blush:j>=7?leaf:'#fdf9f0',6)+text(x,Y+5,name,hl?'accent':'');
   if(j<7)a+=seg(x,Y+14,x,247)+text(x,267,teleWords[j],'legend')
  });
  a+=seg(234,282,442,282,clay,2.5);
  return [a,stats(['挂 VP',fmt(scores[0],7),nom===0],['挂 NP',fmt(scores[1],7),nom===1],['优选',Math.abs(scores[0]-scores[1])<1e-10?'并列':scores[0]>scores[1]?'VP':'NP']),manual+1]
 },['按概率','我在用','男孩带着'].map((s,i)=>[s,()=>{manual=i-1}]))
};
experiments.cky=c=>{
 const spans=Object.values(chartData(.5)).sort((a,b)=>(a.j-a.i)-(b.j-b.i)||a.i-b.i);
 const g=diagram(c,'七个词的 CKY 表。橙格是当前跨度，绿格是生成该跨度的两个子项。选择不同的合法区间，查看最佳规则与乘积。',362,[['表项',1,spans.length,10,1,v=>'['+spans[v-1].i+', '+spans[v-1].j+')'],['VP 加 PP',.05,.95,.5,.05]],(p,z)=>{
  const data=chartData(z),item=spans[p-1],u=data[item.i+':'+item.j],x=j=>60+(j-1)*61,y=i=>46+i*32;
  let a=text(22,22,'i / j','secondary');
  for(let j=1;j<=7;j++){
   a+=text(x(j),22,j,'secondary')+text(18,y(j-1)+5,j-1,'secondary');
   for(let i=0;i<j;i++){
    const v=data[i+':'+j],active=v&&spans.findIndex(e=>e.i===i&&e.j===j)<p,child=v&&(u.l===v||u.r===v);
    a+=rect(x(j)-27,y(i)-14,56,29,active?v===u?blush:child?leaf:'#e6ebe0':'#fffcf4',3)+text(x(j),y(i)+6,active?v.x:'·',v===u?'accent':'')
   }
  }
  const num=v=>+v.toFixed(9);
  a+=text(230,285,teleWords.slice(u.i,u.j).join(' '),'legend')+text(230,313,u.word?u.x+' → '+u.word:u.x+' → '+u.l.x+'  '+u.r.x+'      切分 k = '+u.k,'accent')+text(230,346,u.word?'词法概率 '+u.v:num(u.l.v)+' × '+num(u.r.v)+' × '+num(u.q)+' = '+num(u.v),'legend');
  return [a,stats(['当前跨度',u.j-u.i+' 个词'],['最佳分数',num(u.v),true])]
 },[['单个词',()=>[1,.5]],['the boy',()=>[8,.5]],['介词短语',()=>[11,.5]],['两个 VP',()=>[spans.length-1,.5]],['完整句子',()=>[spans.length,.5]]]);
 pointOn(g,(x,y)=>{
  if(x<32||y<32||y>254)return null;
  const i=Math.round((y-46)/32),j=1+Math.round((x-60)/61),k=spans.findIndex(v=>v.i===i&&v.j===j);
  return k>=0?[k+1]:null
 },false);play(g,0,980,'填表')
};

experiments.brackets=c=>{
 let mode=0;
 const g=diagram(c,'句子的标注跨度以横向色带表示。改变分析结果，橙色提示多出的跨度，虚框表示漏掉的跨度。',288,[],()=>{
  const ref=[[2,4,'NP'],[5,7,'NP'],[4,7,'PP'],[1,4,'VP'],[1,7,'VP']];
  const own=ref.slice(0,3).concat(mode===0?ref.slice(3):mode===1?[[2,7,'NP'],[1,7,'VP']]:mode===2?[[1,7,'VP']]:[[1,4,'NP'],[1,7,'VP']]);
  const same=(x,y)=>x.join()===y.join();
  const tp=own.filter(v=>ref.some(u=>same(v,u))).length,fp=own.length-tp,fn=ref.length-tp;
  let a='';
  const X=i=>8+63*i;
  ['I','saw','the','boy','with','a','tele…'].forEach((v,i)=>{a+=text(X(i)+32,143,v,'legend')});
  const ly=([u,v,w])=>v-u===2?0:w==='PP'?1:u===1&&v===7?3:2;
  [ref,own].forEach((set,j)=>set.forEach(e=>{
   const [u,v,w]=e,present=(j?ref:own).some(oth=>same(oth,e)),y=(j?159:91)+(j?1:-1)*28*ly(e);
   a+=rect(X(u)+1,y,63*(v-u)-3,25,present?leaf:j?blush:'none',4,!present&&!j?'stroke="'+clay+'" stroke-width="1.5" '+dashed:'')+text((X(u)+X(v))/2,y+18,w);
  }));
  a+=text(11,25,'标准','secondary','start')+text(11,262,'预测','secondary','start');
  return [a,stats(['匹配',tp],['误报',fp],['遗漏',fn],['F1',fmt(2*tp/(ref.length+own.length),3),true]),mode]
 },['完全一致','挂到名词','少一层','只错标签'].map((s,i)=>[s,()=>{mode=i}]))
};

const depArc=(x,X,y,h,tag='',accent=false,col=ink)=>{
 const color=accent?clay:col,mid=(x+X)/2;
 let s=path('M'+x+' '+y+' V'+(y-h+10)+' Q'+x+' '+(y-h)+' '+(x+(X>x?9:-9))+' '+(y-h)+' H'+(X+(X>x?-9:9))+' Q'+X+' '+(y-h)+' '+X+' '+(y-h+10)+' V'+(y-4),color,accent?2.65:1.6)+arrow(X,y-10,X,y,color,accent?2.65:1.6,6.5);
 if(tag){
  const w=14+tag.length*8;
  s+=rect(mid-w/2,y-h-12,w,23,accent?blush:'#f8f6ec',6)+text(mid,y-h+5,tag,accent?'accent':'')
 }
 return s
};
experiments.dependency=c=>{
 const words=['ROOT','John','is','carefully','checking','the','machine'],xx=[29,89,135,202,286,349,410],tags=['','nsubj','aux','advmod','root','det','obj'],heads=[-1,4,4,4,0,6,4],heights=[0,103,68,31,139,32,86];
 let alt=0;
 function steps(){
  let stack=[0],queue=[1,2,3,4,5,6],edges=[],frames=[];
  const snapshot=(name,edge)=>frames.push({stack:[...stack],queue:[...queue],edges:edges.slice(),name,edge});
  const shift=()=>{const id=queue.shift();stack.push(id);snapshot('Shift  '+words[id])};
  const link=left=>{
   const l=alt?stack.at(-2):stack.at(-1),r=alt?stack.at(-1):queue[0],d=left?l:r,h=left?r:l;
   if(h!==heads[d])throw Error('transition');
   if(alt)stack.splice(left?-2:-1,1);else if(left)stack.pop();else queue[0]=stack.pop();
   edges.push(d);snapshot((left?'Left':'Right')+'  ·  '+tags[d],d)
  };
  snapshot('初始状态');shift();shift();shift();if(alt)shift();
  link(true);link(true);link(true);if(!alt)shift();shift();if(alt)shift();link(true);
  link(false);link(false);if(!alt)shift();
  return frames
 }
 let list=steps();
 const g=diagram(c,'逐个检查词序列、栈与队列。上方显示已经确定的依存弧，绿色是尚留在栈里的词，橙色是当前队首。',342,[['动作步数',0,12,4]],n=>{
  const {stack,queue,edges,name,edge}=list[n];
  let a='';
  for(const d of edges){
   const p=heads[d],x=xx[p]+(p===4?[-12,-7,0,7,0,0,13][d]:0);
   a+=depArc(x,xx[d],155,heights[d],tags[d],edge===d)
  }
  words.forEach((s,j)=>{
   const w=[50,48,32,77,78,37,74][j];
   a+=rect(xx[j]-w/2,162,w,34,stack.includes(j)?leaf:queue[0]===j?blush:'#fffaf0',5)+text(xx[j],184,s,'','middle','style="font-size:14px"')+text(xx[j],213,j,'secondary')
  });
  a+=text(12,250,'栈','legend','start')+text(108,250,stack.map(i=>words[i]).join('    ')||'空','','start');
  a+=text(12,284,'队列','legend','start')+text(108,284,queue.map(i=>words[i]).join('    ')||'空','','start','style="font-size:14px"');
  a+=text(230,328,edge==null?name:name+'     '+words[heads[edge]]+' → '+words[edge],'accent');
  return [a,stats(['已连边',edges.length+' / 6'],['栈顶',words[stack.at(-1)]||'空'],['队首',words[queue[0]]||'空',true]),alt]
 },[['栈顶与队首',()=>{alt=0;list=steps();return [4]}],['栈顶两项',()=>{alt=1;list=steps();return [5]}],['回到开始',()=>[0]],['上一步',([j])=>[j-1]],['下一步',([j])=>[j+1]]]);
 play(g,0,1280,'走完整句')
};
experiments.projective=c=>{
 let cross=false;
 diagram(c,'两个图都连通且每个实词只有一个父节点。改变一条边的起点以后，另外两条边的端点交错。',222,[],()=>{
  const x=i=>39+i*95;
  const pairs=[[0,1,33],[1,2,33],[1,3,122],[cross?2:3,4,cross?72:33]];
  let a='';
  pairs.forEach(([u,v,h],j)=>{a+=depArc(x(u)+(u===1&&v===2?9:u===1?0:5),x(v)-(v<4?6:0),143,h,'',j===3,cross&&j===2?clay:ink)});
  for(let i=0;i<5;i++)a+=ringNode(x(i),164,i===0?'根':i,16,cross&&i===3);
  a+=text(230,211,cross?'2 → 4 跨过了 3，但 3 不在 2 的子树中':'每条边覆盖的内部节点都属于中心词的子树','secondary');
  return [a,stats(['连通','是'],['无环','是'],['投射',cross?'否':'是',true]),+cross]
 },[['投射树',()=>{cross=false}],['把 4 改接给 2',()=>{cross=true}]])
};
experiments.attachScore=c=>{
 let heads=false,labels=false;
 diagram(c,'标准与预测的六个词依次对齐，绿色完全正确，橙色有误。可以单独修复中心词和标签错误。',267,[],()=>{
  const words=['Book','me','the','flight','through','Houston'],refs=['ROOT','Book','flight','Book','Houston','flight'],tags=['root','obj','det','iobj','case','nmod'];
  let a=text(14,18,'词','','start')+text(198,18,'标准 · 中心 / 关系','secondary')+text(368,18,'预测 · 中心 / 关系','secondary');
  words.forEach((s,i)=>{
   const y=31+39*i,err=i===1&&!heads||i===3&&!labels;
   a+=text(12,y+23,s,'legend','start')+rect(111,y,164,33,'#fcf9f2')+text(193,y+22,refs[i]+' / '+tags[i])+rect(282,y,172,33,err?blush:leaf)+text(368,y+22,i===1&&!heads?'flight / nsubj':i===3&&!labels?'Book / x-comp':refs[i]+' / '+tags[i])
  });
  return [a,stats(['UAS',fmt((5+Number(heads))*100/6,1)+'%'],['LAS',fmt((4+Number(heads)+Number(labels))*100/6,1)+'%',true],['整句',heads&&labels?'对':'错']),+heads+2*labels]
 },['原预测','修好 me','修好 flight','全部修好'].map((s,j)=>[s,()=>{heads=!!(j%2);labels=j>=2}]))
};

experiments.relativeClause=c=>{
 const words='the guy who fixed the car carefully packed his tools'.split(' ');
 const chain=[[0,2,'NP'],[4,6,'NP'],[3,6,'VP'],[2,6,'RC'],[0,6,'NP'],[8,10,'NP'],[7,10,'VP'],[6,10,'VP'],[0,10,'S']];
 const note=['被修饰的名词短语','修理的对象','修车','关系从句','句子的主语','收拾的对象','收拾工具','句子的谓语','完整句子'];
 const level=[0,0,1,2,3,0,1,3,4];
 const graph=diagram(c,'关系从句在左侧名词短语内部，而 carefully 修饰右侧的整个动作。逐次合并连续短语。',300,[['合并次数',1,9,4]],n=>{
  const X=[9,48,90,139,193,230,265,331,384,417,461].map(x=>x*.98);
  let a='';
  words.forEach((w,i)=>{
   const [l,r]=chain[n-1],x=(X[i]+X[i+1])/2;
   a+=text(x,252,w,i>=l&&i<r?'accent':'','middle','style="font-size:14px"')+text(x,277,i+1,'secondary')
  });
  chain.slice(0,n).forEach(([i,j,lab],q)=>{
   const y=190-44*level[q],x=X[i],end=X[j]-2;
   a+=rect(x,y,end-x,32,q===n-1?blush:leaf,6)+text((x+end)/2,y+22,lab,q===n-1?'accent':'')
  });
  return [a,stats(['当前跨度',note[n-1],true],['合并',n+' / 9'])]
 },[['关系从句',()=>[4]],['整个主语',()=>[5]],['整句',()=>[9]]]);
 play(graph,0,1030,'合并短语')
};
experiments.newsTree=c=>{
 const words=['Economic','news','had','little','effect','on','financial','markets','.'];
 const head=[1,2,-1,4,2,4,7,5,2],xx=[40,104,145,188,237,272,325,397,442],hh=[28,57,158,27,85,27,27,56,121];
 const g=diagram(c,'Economic news had little effect on financial markets. 选择词，找出指向它的中心词。',252,[['查看词',1,9,8]],j=>{
  let a='';
  for(let z=0;z<9;z++){
   const h=head[z],X=xx[z],color=z===j-1?blush:h===-1?leaf:'#fcfaf3';
   if(h>=0)a+=depArc(xx[h]+[0,-10,0,-4,6,8,0,3,12][z],X,182,hh[z],'',z===j-1);
   else a+=text(X,25,'ROOT','legend')+arrow(X,34,X,182,z===j-1?clay:ink,2);
   a+=rect(X-[36,22,17,19,24,12,31,34,8][z],190,2*[36,22,17,19,24,12,31,34,8][z],29,color)+text(X,210,words[z],'','middle','style="font-size:14px"')+text(X,242,z+1,'secondary')
  }
  return [a,stats(['中心词',words[head[j-1]]||'ROOT'],['从属词',words[j-1],true])]
 },[['找谓语',()=>[3]],['谁修饰 markets',()=>[7]],['标点',()=>[9]]]);
 pointOn(g,(x,y)=>y<175?null:[1+xx.map(t=>Math.abs(t-x)).indexOf(Math.min(...xx.map(t=>Math.abs(t-x))))],false)
};

for(const el of all("[data-demo]")){const draw=experiments[el.dataset.demo];if(draw)draw(el,el.dataset.args.split("|"));else console.error("Unknown diagram",el.dataset.demo)}
})();
