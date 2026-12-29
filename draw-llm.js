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
const lmKey=(x,y,hue,txt)=>seg(x,y,x+20,y,hue,3.1)+text(x+27,y+5,txt,'legend','start');
const lmPlot=(p,f,v,g,names)=>{
 const X=s=>43+390*s,Y=t=>214-164*t;
 let d=grid(43,50,390,164,97.5,41)+lmKey(47,19,ink,names[0])+lmKey(227,19,clay,names[1]);
 for(let i=0;i<5;i++)d+=text(X(i/4),238,25*i+'%','legend')+text(35,Y(i/4)+4,25*i,'legend','end');
 return d+curve(180,u=>[X(u),Y(f(u))],ink,3)+curve(180,u=>[X(u),Y(g(u))],clay,3)+seg(X(p),50,X(p),214,line,1.5,'stroke-dasharray="3 3"')+dot(X(p),Y(f(p)),5,ink)+dot(X(p),Y(g(p)),5,clay)+text(230,266,v,'legend');
};
experiments.lmPower=c=>{
 diagram(c,'幂律下降的可约损失，每次把资源翻倍，绝对收益随之下降',270,[['翻倍次数',0,12,5],['指数 α',.02,.4,.095,.005]],(n,a)=>{
  const X=i=>48+32*i,Y=v=>212-156*v,f=i=>2**(-a*i);
  let d=grid(48,56,384,156,64,39)+lmKey(45,20,ink,'可约损失 / 初值')+lmKey(261,20,clay,'下一次降幅');
  for(let i=0;i<=12;i++){
   if(i%2===0)d+=text(X(i),234,i,'legend');
   d+=rect(X(i)-8,Y(f(i)-f(i+1)),16,212-Y(f(i)-f(i+1)),i===n?clay:blush);
  }
  for(let i=0;i<=4;i++)d+=text(39,Y(i/4)+5,fmt(i/4,2),'legend','end');
  d+=curve(140,t=>[X(t*12),Y(f(t*12))],ink,2.5)+dot(X(n),Y(f(n)),6,clay)+text(240,262,'资源翻倍次数','legend');
  return [d,stats(['投入',2**n+' 倍'],['相对初值',fmt(f(n),4)],['下一次降幅',fmt(f(n)-f(n+1),4),true])];
 },[['计算',v=>[v[0],.05]],['数据',v=>[v[0],.095]],['较陡曲线',v=>[v[0],.32]]]);
};
const lmOpt=h=>Math.log10((.34*406.4/(.28*410.7))**(1/.62)*(10**h/6)**(.28/.62));
experiments.lmIso=c=>{
 diagram(c,'固定 FLOPs 后损失随参数量呈 U 形，虚线标记解析最优点',288,[['log₁₀ FLOPs',19,25,22,.1],['log₁₀ 参数',7,12,10,.01]],(h,n)=>{
  const N=10**n,K=10**h/6,D=K/N,b=lmOpt(h),f=t=>1.69+406.4*10**(-.34*t)+410.7*(10**t/K)**.28,low=f(b),max=Math.max(f(7),f(12)),X=t=>55+76*(t-7),Y=v=>220-164*(v-low)/(max-low);
  let d=grid(55,56,380,164,76,41)+lmKey(50,19,ink,'拟合损失')+lmKey(215,19,clay,'当前模型');
  for(let i=7;i<=12;i++)d+=text(X(i),244,i,'legend');
  for(let i=0;i<=4;i++)d+=text(45,225-41*i,fmt(low+(max-low)*i/4,2),'legend','end');
  d+=curve(200,t=>[X(7+5*t),Y(f(7+5*t))],ink,3)+seg(X(b),56,X(b),220,ink,1.5,'stroke-dasharray="5 3"')+dot(X(b),220,5,ink)+dot(X(n),Y(f(n)),6,clay)+text(237,274,'参数量的常用对数','legend');
  return [d,stats(['参数 · B',fmt(N/1e9,3)],['数据 · B',fmt(D/1e9,3)],['损失',fmt(f(n),4),true],['最优参数 · B',fmt(10**(b-9),3)])];
 },[['靠近谷底',([h])=>[h,lmOpt(h)]],['模型较小',([h])=>[h,lmOpt(h)-1]],['模型较大',([h])=>[h,Math.min(12,lmOpt(h)+1)]]]);
};
experiments.lmExact=c=>{
 diagram(c,'独立条件下的单项正确率与序列完全匹配率',276,[['逐项正确率',0,100,90,.5,x=>x+'%'],['序列长度',1,64,32]],(v,m)=>{
  const p=v/100;
  return [lmPlot(p,t=>t,'单项正确率',t=>t**m,['逐项正确率','完全匹配率']),stats(['整题通过率',fmt(100*p**m,3)+'%',true],['错误项期望',fmt(m*(1-p),3)])];
 });
};
experiments.lmAgents=c=>{
 diagram(c,'给定计算增幅下，最优模型规模与环境交互次数的相对增长',266,[['预算倍数',1,81,16],['αN / αE',.25,4,1,.05]],(C,r)=>{
  const a=1/(1+r),b=1-a,X=t=>45+388*t,Y=x=>215-167*x/(81**Math.max(a,b)),t=(C-1)/80;
  let d=grid(45,48,388,167,97,41.75)+lmKey(45,19,ink,'模型参数')+lmKey(226,19,clay,'环境交互次数');
  for(let i=0;i<=4;i++)d+=text(X(i/4),240,1+20*i+'×','legend')+text(37,220-i*41.75,fmt(81**Math.max(a,b)*i/4,1),'legend','end');
  for(const [s,color] of [[a,ink],[b,clay]])d+=curve(190,u=>[X(u),Y((1+80*u)**s)],color,2.9,s===b&&a===b&&color===clay?'stroke-dasharray="4 7"':'')+dot(X(t),Y(C**s),5,color);
  return [d,stats(['参数指数',fmt(a,4)],['模型倍数',fmt(C**a,3)],['交互倍数',fmt(C**b,3),true])];
 });
};
experiments.lmPass=c=>{
 diagram(c,'独立采样至少一次成功的概率和使用不完美验证器后的成功概率',273,[['单次正确率',1,100,16,1,x=>x+'%'],['候选个数 k',1,32,8],['选对概率 q',1,100,79,1,x=>x+'%']],(p,k,q)=>{
  const X=t=>43+390*(t-1)/31,Y=u=>214-164*u,f=i=>1-(1-p/100)**i;
  let d=grid(43,50,390,164,390/31*4,41)+lmKey(43,19,ink,'存在正确解')+lmKey(231,19,clay,'最终选对');
  for(let i=0;i<=4;i++)d+=text(35,Y(i/4)+4,i*25,'legend','end');
  for(const i of [1,4,8,12,16,20,24,28,32])d+=text(X(i),238,i,'legend');
  for(const [s,col] of [[1,ink],[q/100,clay]]){
   d+=curve(32,u=>[X(1+31*u),Y(s*f(1+31*u))],col,2.4);
   for(let i=1;i<=32;i++)d+=dot(X(i),Y(s*f(i)),i===k?6:2.1,col);
  }
  return [d+text(228,263,'候选个数 k','legend'),stats(['pass@k',fmt(100*f(k),2)+'%'],['选对',fmt(q*f(k),2)+'%',true],['新增成功概率',fmt(100*(f(k+1)-f(k)),3)+'%'])];
 });
};

const lmProb=(a,t=1)=>{
 const m=Math.max(...a),b=a.map(x=>Math.exp((x-m)/t)),z=sum(b);
 return b.map(x=>x/z);
};
experiments.gptLogits=c=>{
 const tokens=['a','also','actually','not'];
 diagram(c,'温度与候选分数改变 Softmax 分布',246,[['温度 τ',.1,3,1,.05],['also 分数增量',-4,4,0,.05]],(t,a)=>{
  const scores=[68,20,4,2].map((x,i)=>Math.log(x)+(i===1?a:0)),p=lmProb(scores,t),m=Math.max(...p);
  let d=text(21,23,'token','legend','start')+text(123,23,'logit','legend')+text(274,23,'Softmax','legend')+text(446,23,'概率','legend','end');
  tokens.forEach((w,j)=>{
   let y=63+j*49;
   d+=text(21,y,w,'legend','start')+text(123,y,fmt(scores[j],2),'legend')+rect(162,y-14,202,17,'#e1e8db')+rect(162,y-14,202*p[j],17,p[j]===m?clay:ink)+text(446,y,fmt(p[j]*100,2)+'%','legend','end');
  });
  return [d,stats(['p(a)',fmt(p[0],5)],['p(also)',fmt(p[1],5)],['Greedy',tokens[p.indexOf(m)],true])];
 },[['原分数',()=>[1,0]],['低温',()=>[.35,0]],['替换首选',()=>[1,2]]]);
};
experiments.gptMasked=c=>{
 const words=['a','fluffy','blue','creature','roamed'];
 diagram(c,'每列是一个 Query，未来位置由交叉线遮蔽，圆面积表示权重',318,[['Query 位置',1,5,4,1,i=>words[i-1]],['fluffy 分数',-3,5,2,.1],['blue 分数',-3,5,1.5,.1]],(i,f,b)=>{
  let g=text(34,28,'K ↓','legend')+text(85,28,'Q →','legend'),chosen;
  for(let q=0;q<5;q++){
   let x=131+70*q,s=[0,f,b,.6,.9].slice(0,q+1),w=lmProb(s);
   if(q+1===i){chosen=w;g+=rect(x-32,40,64,260,'#f1dfcc',9)}
   g+=text(x,28,words[q],'legend');
   for(let k=0;k<5;k++){
    let y=65+52*k;
    if(q===0)g+=text(89,y+4,words[k],'legend','end');
    if(q<k)g+=seg(x-6,y-6,x+6,y+6,line,1.4)+seg(x+6,y-6,x-6,y+6,line,1.4);
    else g+=dot(x,y,21*Math.sqrt(w[k]),q+1===i?clay:ink);
   }
  }
  return [g,stats(...words.map((w,j)=>[w,fmt(chosen[j]||0,3),!!chosen[j]&&chosen[j]===Math.max(...chosen)]))];
 },[['creature',()=>[4,2,1.5]],['遮住 blue',()=>[2,1,5]],['只读自身',()=>[1,2,2]]]);
};
experiments.gptFeature=c=>{
 diagram(c,'两个特征方向的证据叠加与 ReLU 折线，彩色区域内单元响应为正',284,[['Michael · u',0,1,1,.01],['Jordan · v',0,1,.8,.01],['阈值 b',0,2,1.5,.05]],(u,v,b)=>{
  const X=x=>40+184*x,Y=y=>229-184*y,lo=Math.max(0,b-1),hi=Math.min(1,b),n=Math.max(0,u+v-b);
  let d=grid(40,45,184,184,46,46);
  const poly=b>=1?[[lo,1],[1,1],[1,lo]]:[[0,1],[1,1],[1,0],[hi,0],[0,hi]];
  d+='<polygon fill="#afccbb88" points="'+poly.map(([x,y])=>[X(x),Y(y)]).join(' ')+'"/>';
  d+=text(41,25,'v','legend')+text(132,269,'u','legend')+seg(X(lo),Y(hi),X(hi),Y(lo),ink,2)+seg(X(u),Y(v),X(u),Y(0),line)+seg(X(u),Y(v),X(0),Y(v),line)+dot(X(u),Y(v),6,clay);
  for(let i=0;i<3;i++)d+=text(X(i/2),247,i/2,'legend')+text(30,Y(i/2)+5,i/2,'legend','end');
  d+=grid(264,45,176,184,44,46)+text(351,25,'ReLU(u + v − b)','legend')+text(264,247,'0','legend')+text(440,247,'2','legend')+text(351,269,'u + v','legend')+path('M264 229L'+(264+88*b)+' 229L440 '+Y((2-b)/2),ink,2.4)+dot(264+88*(u+v),Y(n/2),6,clay);
  return [d,stats(['证据和',fmt(u+v,2)],['偏置后',fmt(u+v-b,2)],['写入系数',fmt(n,2),true])];
 },[['单个特征',()=>[0,1,1.5]],['联合特征',()=>[1,1,1.5]],['降低阈值',()=>[0,1,.6]]]);
};
experiments.gptCount=c=>{
 diagram(c,'模型宽度、深度和共享权重方式决定三类参数量',226,[['层数 L',1,128,96],['宽度 d',128,16384,12288,128],['嵌入共享',0,1,0,1,v=>v?'共享':'独立']],(l,d,w)=>{
  const ns=[(2-w)*50257*d,4*l*d*d,8*l*d*d],n=sum(ns);
  let g='',x=19;
  ns.forEach((v,i)=>{
   let col=[gold,ink,clay][i],y=102+43*i;
   g+=rect(x,20,422*v/n,39,col,0)+rect(20,y-13,13,13,col,2)+text(45,y,['Embedding','Attention','MLP'][i],'legend','start')+text(315,y,v.toLocaleString('en-US'),'legend','end')+text(439,y,fmt(100*v/n,2)+'%','legend','end');
   x+=422*v/n;
  });
  return [g,stats(['总权重',n.toLocaleString('en-US'),true],['十亿',fmt(n/1e9,4)],['头数 · 128 维',d/128])];
 },[['GPT-3 图中配置',()=>[96,12288,0]],['宽度减半',()=>[96,6144,0]],['共享',()=>[96,12288,1]]]);
};

experiments.dsRoute=c=>{
 diagram(c,'四选二的专家路由，偏置加在用于排序的分数上，权重用原始亲和度归一化',262,[['专家 A 偏置',-.6,.3,0,.01],['专家 C 亲和度',.1,.95,.55,.01]],(b,h)=>{
  const s=[.8,.7,h,.38],v=[.8+b,.7,h,.38],sel=[0,1,2,3].sort((x,y)=>v[y]-v[x]||x-y).slice(0,2),sumS=sum(sel.map(i=>s[i])),w=s.map((a,i)=>sel.includes(i)?a/sumS:0);
  let d=lmKey(28,23,ink,'亲和度 s')+lmKey(202,23,clay,'排序分数 s + b')+text(430,23,'权重','legend','end');
  for(let i=0;i<4;i++){
   const y=65+53*i;
   if(w[i])d+=rect(10,y-23,440,46,'#dbe9dcbc',5);
   d+=text(32,y+5,'ABCD'[i])+rect(62,y-16,s[i]*221,13,ink)+rect(62,y+3,v[i]*221,13,clay)+text(319,y-5,fmt(s[i]),'legend','start')+text(319,y+15,fmt(v[i]),'legend','start')+text(434,y+5,fmt(w[i],3),'legend','end');
  }
  return [d,stats(...w.map((q,i)=>['ABCD'[i],fmt(q,4),q>0]))];
 },[['无偏置',()=>[0,.55]],['排序改变',()=>[-.15,.55]],['换组',()=>[-.36,.55]]]);
};
experiments.dsRotation=c=>{
 diagram(c,'同步平移两个位置不改变点积。左侧两向量在单位圆上转动，右侧以查询为参考',273,[['起点 m',0,50,3],['相对距离 n − m',0,20,2],['频率 θ',.05,1,.45,.05]],(m,dt,t)=>{
  const f=Math.atan2(.8,.6),a=m*t,b=(m+dt)*t+f;
  let d=lmKey(57,18,ink,'Query')+lmKey(240,18,clay,'Key');
  function face(x,label,r,s){
   let g=dot(x,136,84,'none','stroke="#b5c5b6" stroke-width="1.7"')+seg(x-96,136,x+96,136)+seg(x,40,x,232)+text(x,261,label,'legend');
   for(const [v,col] of [[r,ink],[s,clay]]){
    const X=x+84*Math.cos(v),Y=136-84*Math.sin(v);
    g+=seg(x,136,X,Y,col,3.3)+dot(X,Y,5,col);
   }
   const diff=Math.atan2(Math.sin(s-r),Math.cos(s-r));
   return g+curve(40,z=>[x+32*Math.cos(r+z*diff),136-32*Math.sin(r+z*diff)],gold,3);
  }
  d+=face(116,'绝对位置旋转',a,b)+face(344,'相对旋转',0,b-a);
  return [d,stats(['位置 m',m],['位置 n',m+dt],['点积',fmt(Math.cos(a)*Math.cos(b)+Math.sin(a)*Math.sin(b),5),true],['相对式',fmt(.6*Math.cos(dt*t)-.8*Math.sin(dt*t),5)])];
 },[['起点 0',([m,j,t])=>[0,Math.max(0,j),t]],['同步平移',([m,j,t])=>[m>40?10:m+10,j,t]],['重合位置',([m,j,t])=>[m,0,t]]]);
};
experiments.dsPages=c=>{
 diagram(c,'请求 A 与 B 的逻辑块映射到分散的物理槽位，随新 token 到来按需分配',316,[['A 的长度',1,12,9]],n=>{
  const a=[7,1,3],b=[5,2],cx=j=>258+j*46,cy=i=>54+30*i,L=Math.ceil(n/4);
  let g=text(85,23,'逻辑块 → 物理块','legend')+text(331,23,'物理块 / 4 个槽位','legend');
  for(let i=0;i<9;i++){
   g+=text(218,cy(i)+4,i,'legend');
   for(let j=0;j<4;j++)g+=rect(cx(j)-21,cy(i)-13,42,26,'#ebe7dd');
  }
  for(let row=0;row<5;row++){
   let y=69+row*50,A=row<3,idx=A?row:row-3,k=(A?a:b)[idx],busy=!A||idx<L,col=A?leaf:sky,ix=A?ink:clay;
   if(busy){
    g+=path('M131 '+y+'C176 '+y+' 166 '+cy(k)+' 202 '+cy(k),ix,1.9)+dot(202,cy(k),3,ix);
    for(let j=0;j<4;j++){
     const pos=4*idx+j+1,filled=pos<=(A?n:6);
     g+=rect(cx(j)-21,cy(k)-13,42,26,filled?col:'#f6f5ef',3,'stroke="'+(A&&n===pos?clay:col)+'" stroke-width="'+(A&&n===pos?2.5:1)+'"')+text(cx(j),cy(k)+5,filled?(A?'A':'B')+pos:'–','legend');
    }
   }
   g+=rect(12,y-16,116,32,busy?col:'#e9e5db')+text(70,y+5,(A?'A':'B')+'['+idx+'] → '+(busy?k:'—'),'legend');
  }
  return [g,stats(['逻辑块数',L],['末块编号',a[L-1]],['末位偏移',(n-1)%4],['A 空槽',4*L-n,true])];
 },[['Prompt',()=>[7]],['fathers',()=>[8]],['brought',()=>[9]]]);
};
experiments.dsKV=c=>{
 diagram(c,'固定 32 个查询头，选择每组共享的键值头数并计算所占的缓存',282,[['KV 头数',0,5,3,1,v=>2**v],['长度 · K',1,128,8],['批量',1,8,1]],(r,t,b)=>{
  const n=2**r,m=2*b*t*1024*32*n*128*2/2**30,x=j=>29+402*j;
  let g=text(230,20,'32 个 Query 头','legend')+text(230,187,n+' 组 K / V','legend');
  for(let i=0;i<32;i++){
   const j=Math.floor(i*n/32),col=j%2?clay:ink,u=x((i+.5)/32),v=x((j+.5)/n);
   g+=seg(u,59,v,111,col,1)+rect(u-5,34,10,24,col,2);
  }
  for(let j=0;j<n;j++){
   const X=x((j+.5)/n),w=Math.min(36,340/n);
   g+=rect(X-w/2,111,w,19,j%2?clay:ink,2)+rect(X-w/2,135,w,19,j%2?blush:leaf,2);
  }
  g+=rect(29,211,402,20,'#e2dfd5')+rect(29,211,402*n/32,20,ink)+text(29,258,'当前占比 '+fmt(n/32*100,2)+'%','legend','start')+text(431,258,'MHA = 100%','legend','end');
  return [g,stats(['每组查询头',32/n],['KV · GiB',fmt(m,5),true],['MHA · GiB',fmt(m*32/n,3)])];
 },[['MHA',([r,t,b])=>[5,t,b]],['GQA',([r,t,b])=>[3,t,b]],['MQA',([r,t,b])=>[0,t,b]]]);
};
experiments.dsSwish=c=>{
 diagram(c,'比较 ReLU 和 Swish 的响应，显示指定位置的切线和门控结果',287,[['门输入 z',-4,3,0,.05],['β',.5,3,1,.05],['内容分量',-2,2,1,.1]],(z,b,v)=>{
  const s=x=>1/(1+Math.exp(-b*x)),f=x=>x*s(x),slope=s(z)*(1+b*z*(1-s(z))),X=x=>44+56*(x+4),Y=y=>208-48*y;
  let g=grid(44,64,392,192,56,48)+seg(X(0),49,X(0),257)+seg(44,Y(0),436,Y(0))+lmKey(24,20,ink,'Swish')+lmKey(172,20,clay,'ReLU')+lmKey(318,20,gold,'切线');
  for(let i=-4;i<=3;i++)g+=text(X(i),278,i,'legend');
  for(let j=-1;j<=3;j++)g+=text(29,Y(j)+5,j,'legend');
  g+=path('M44 208L268 208L436 64',clay,3.7)+curve(200,t=>[X(7*t-4),Y(f(7*t-4))],ink,2.7);
  const a=Math.max(-4,z-.72),d=Math.min(3,z+.72);
  g+=seg(X(a),Y(f(z)+slope*(a-z)),X(d),Y(f(z)+slope*(d-z)),gold,3)+dot(X(z),Y(f(z)),5,ink);
  return [g,stats(['Swish',fmt(f(z),4)],['导数',fmt(slope,4)],['门控结果',fmt(v*f(z),4),true])];
 },[['负区间',()=>[-2,1,1]],['原点',()=>[0,1,1]],['内容反向',()=>[1,1,-1]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
