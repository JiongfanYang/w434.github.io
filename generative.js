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
const sigmoid=x=>1/(1+Math.exp(-x));
experiments.gand=c=>{
 const graph=diagram(c,'在同一位置固定真实与生成的密度，观察判别器对数似然及最优判别概率。',256,[['真实密度',.1,1,.8,.1],['生成密度',.1,1,.2,.1],['判真概率',.01,.99,.5,.01]],(a,b,q)=>{
  const f=p=>a*Math.log(p)+b*Math.log1p(-p),X=p=>34+p*391,Y=v=>30-40*v,opt=a/(a+b);
  let g=grid(34,30,391,185,97.75,37)+seg(34,30,425,30)+text(34,17,'局部目标','','start')+text(425,17,'判真概率 →','accent','end');
  g+=curve(200,t=>[X(.01+.98*t),Y(f(.01+.98*t))],ink,2.7)+seg(X(opt),30,X(opt),215,line,1.5,dashed)+dot(X(opt),Y(f(opt)),6,ink)+dot(X(q),Y(f(q)),5,clay);
  for(let i=0;i<=4;i++)g+=text(X(i/4),241,i/4);
  return [g,stats(['最优 D',fmt(opt,3)],['当前目标',fmt(f(q),3)],['离最优还差',fmt(f(opt)-f(q),3),true])]
 },[['推到最优',([a,b])=>[null,null,a/(a+b)]],['两边相同',()=>[.5,.5,.5]],['假样本更多',()=>[.2,.8,.5]]])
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
for(const el of all("[data-demo]")){const draw=experiments[el.dataset.demo];if(draw)draw(el,el.dataset.args.split("|"));else console.error("Unknown diagram",el.dataset.demo)}
})();
// Use the alternative alignments before the shared KaTeX pass, then reflow on rotation.
(()=>{
 if(!window.katex)return;
 for(const [attribute,width] of [['narrow',680],['small',384]]){
  const query=matchMedia('(max-width: '+width+'px)');
  const blocks=all('.equation[data-'+attribute+']').map(node=>[node,node.textContent,node.dataset[attribute]]);
  if(!blocks.length)continue;
  if(query.matches)for(const [node,,compact] of blocks)node.textContent=compact;
  query.addEventListener('change',evt=>{
   for(const [node,full,compact] of blocks){
    const tex=evt.matches?compact:full;
    katex.render(tex,node,{displayMode:true,strict:'ignore',trust:false,throwOnError:true,macros:{'\\E':'\\mathbb{E}','\\R':'\\mathbb{R}','\\Var':'\\operatorname{Var}','\\Cov':'\\operatorname{Cov}','\\KL':'\\operatorname{KL}','\\sg':'\\operatorname{sg}','\\argmax':'\\operatorname*{arg\\,max}','\\argmin':'\\operatorname*{arg\\,min}','\\softmax':'\\operatorname{softmax}'}});
    node.dataset.tex=tex;
   }
  });
 }
})();
// Add subsection navigation after the shared reader has initialised.
document.addEventListener('DOMContentLoaded',()=>{
 const book=document.querySelector('article[data-course="generative"]');
 if(!book)return;
 const tabs=book.querySelector('.tabs'),menu=tabs.querySelector('.directory');
 const allIn=(p,s)=>Array.from(p.querySelectorAll(s));
 const chapters=allIn(book,'.chapter');
 const nameOf=h=>{
  const copy=h.cloneNode(true);
  allIn(copy,'.katex-mathml,[aria-label="原图"]').forEach(e=>e.remove());
  return copy.textContent.trim().replace(/\s+/g,' ');
 };
 if(menu){
  const rows=allIn(menu,'a:not(.minor)');
  chapters.forEach((p,i)=>{
   const links=document.createDocumentFragment();
   if(p.querySelector('.topic')){
    for(const topic of allIn(p,'.topic')){
     const a=allIn(menu,'a.minor').find(a=>a.hash==='#'+topic.id);
     if(a){const num=document.createElement('i');num.textContent=topic.dataset.num;a.prepend(num)}
    }
    return;
   }
   for(const h of allIn(p,'[data-outline]')){
    const a=document.createElement('a');a.href='#'+encodeURIComponent(h.id);
    a.textContent=h.dataset.outline||nameOf(h);
    a.className='minor';links.append(a)
   }
   rows[i].after(links);
  })
 }
 const icon='<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9" r="1.5"/><path d="m3.5 17 4.2-4 3.4 2.4 4-5 5.4 6"/></svg>';
 for(const fig of allIn(book,'.source-eq')){
  const img=fig.querySelector('img'),caption=fig.querySelector('figcaption');
  if(!img.onclick||!window.katex)continue;
  const source=document.createElement('button'),desc=document.createElement('span'),label=document.createElement('span');
  source.type='button';source.setAttribute('aria-haspopup','dialog');source.title='查看原图';
  desc.append(...caption.childNodes);label.innerHTML=icon+'原图';source.append(desc,label);
  source.onclick=()=>img.click();caption.append(source);
  img.hidden=true;img.tabIndex=-1;fig.classList.add('inline-source');
 }
 // Locate the closest visible heading when reopening the chapter menu.
 const open=tabs.querySelector('.sections');
 open?.addEventListener('click',()=>{
  if(!menu||menu.hidden)return;
  let nearest;
  for(const a of allIn(menu,'a.minor')){
   a.removeAttribute('aria-current');
   const h=document.getElementById(decodeURIComponent(a.hash.slice(1)));
   if(!h?.getClientRects().length)continue;
   if(h.getBoundingClientRect().top<=tabs.offsetHeight+100)nearest=a;
  }
  if(nearest){
   nearest.setAttribute('aria-current','location');
   if(nearest.offsetTop+nearest.offsetHeight>menu.scrollTop+menu.clientHeight-8||nearest.offsetTop<menu.scrollTop){
    menu.scrollTop=Math.max(0,nearest.offsetTop-menu.clientHeight*.32)
   }
  }
 });
 // Provide a soft wrap option without altering indentation or copied code.
 const phone=matchMedia('(max-width: 700px)');
 for(const pre of allIn(book,'.code pre')){
  const control=document.createElement('button');
  control.className='wrap-code';control.type='button';control.textContent='折行';
  control.setAttribute('aria-label','代码自动折行');
  function wrap(on){
   pre.classList.toggle('soft-wrap',on);
   control.setAttribute('aria-pressed',String(on));
  }
  wrap(phone.matches);phone.addEventListener('change',ev=>wrap(ev.matches));
  control.onclick=()=>wrap(!pre.classList.contains('soft-wrap'));
  pre.parentNode.append(control)
 }
 const display=tabs.querySelector('.spread');
 let toClose=[];
 document.addEventListener('keydown',e=>{
  if(!(e.metaKey||e.ctrlKey)||e.key.toLowerCase()!=='f'||document.querySelector('#zoom[open]'))return;
  if(!book.classList.contains('continuous'))display.click();
  for(const el of allIn(book,'details:not([open])')){toClose.push(el);el.open=true}
 });
 display.addEventListener('click',()=>{
  if(!book.classList.contains('continuous')){
   for(const el of toClose)el.open=false;
   toClose=[];
  }
 });
 // The floating return link stays outside the reading column on a large screen.
 const up=document.querySelector('a.up');
 let prev=window.scrollY,timeout,userScroll=false;
 for(const evt of ['wheel','touchmove','keydown']){
  addEventListener(evt,()=>userScroll=true,{passive:true,once:true})
 }
 addEventListener('scroll',()=>{
  const dy=window.scrollY-prev;
  if(userScroll&&dy < -4&&up&&!up.hidden){
   up.classList.add('rising');
   clearTimeout(timeout);timeout=setTimeout(()=>up.classList.remove('rising'),1300)
  }else if(dy>0)up?.classList.remove('rising');
  prev=window.scrollY;
 },{passive:true});


 function progress(){
  const active=book.classList.contains('continuous')?book.querySelector('.folio'):chapters.find(ch=>!ch.hidden);
  if(!active)return;
  const r=active.getBoundingClientRect(),height=tabs.offsetHeight;
  const span=Math.max(r.height-innerHeight+height+24,1);
  const amount=tabs.getBoundingClientRect().top>0?0:Math.min(1,Math.max(0,(height-r.top+14)/span));
  tabs.style.setProperty('--progress',String(amount));
 }
 let tick=false;
 const schedule=()=>{
  if(tick)return;
  tick=true;requestAnimationFrame(()=>{tick=false;progress()})
 };
 const equations=allIn(book,'.equation');
 const widths=new Map();
 let frame=0;
 function measure(){
  frame=0;
  const changes=[];
  for(const [e,width] of widths){
   if(!width)continue;
   const formula=e.querySelector('.katex-display>.katex');
   if(!formula)continue;
   const scale=parseFloat(formula.dataset.scale)||1;
   const intrinsic=formula.getBoundingClientRect().width/scale;
   if(!intrinsic)continue;
   const fit=Math.max(width<300 ? .82 : .87,Math.min(1,(width-8)/intrinsic));
   changes.push([e,formula,scale,fit,intrinsic*fit>width-4]);
  }
  widths.clear();
  for(const [e,formula,scale,fit,long] of changes){
   if(Math.abs(fit-scale)>.002){
    formula.dataset.scale=fit;
    formula.style.fontSize=(fit*1.21)+'em';
   }
   e.classList.toggle('scrollable',long);
   if(long){
    e.tabIndex=0;e.setAttribute('role','region');e.setAttribute('aria-label','公式，可横向滚动')
   }else{
    e.removeAttribute('tabindex');e.removeAttribute('role');e.removeAttribute('aria-label')
   }
  }
  schedule()
 }
 const resize=new ResizeObserver(entries=>{
  for(const {target,contentRect} of entries)widths.set(target,contentRect.width);
  if(!frame)frame=requestAnimationFrame(measure);
 });
 document.fonts.ready.then(()=>{
  for(const e of equations)resize.observe(e);
  progress()
 });
 new ResizeObserver(schedule).observe(book);
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 if(location.hash&&window.katex){
  document.fonts.ready.then(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
   let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)))}catch{return}
   if(!target||!target.closest('.chapter')||target.matches('.chapter')||!target.getClientRects().length)return;
   const y=target.getBoundingClientRect().top+window.scrollY-tabs.offsetHeight-18;
   window.scrollTo({top:y,behavior:'instant'})
  })));
 }
});
