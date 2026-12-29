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
experiments.binaryKL=c=>{
 diagram(c,'固定 Bernoulli 数据概率 p，横轴是模型概率 q。橙线为交叉熵，绿色水平线为熵，二者之间的差就是相对熵。',268,[['数据分布 p',.01,.99,.6,.01],['模型分布 q',.01,.99,.3,.01]],(p,q)=>{
  const H=(u,v)=>-u*Math.log2(v)-(1-u)*Math.log2(1-v),a=H(p,p),b=H(p,q),X=v=>42+380*v,Y=v=>215-v*161/Math.max(H(p,.01),H(p,.99));
  let g=text(38,24,'bit','legend')+text(151,24,'H(p)', 'legend')+text(313,24,'H(p, q)','accent');
  g+=seg(42,45,42,215)+seg(42,215,422,215)+seg(42,Y(a),422,Y(a),ink,2)+text(29,Y(a)+5,fmt(a,1),'secondary');
  g+=curve(300,r=>{let x=.01+.98*r;return[X(x),Math.max(39,Y(H(p,x)))]},clay,2.5);
  for(const t of [0,.25,.5,.75,1])g+=seg(X(t),215,X(t),219)+text(X(t),242,String(t),'secondary');
  g+=text(442,239,'q')+seg(X(q),Y(a),X(q),Y(b),gold,5)+dot(X(p),Y(a),5,ink)+dot(X(q),Y(b),6,clay)+seg(X(q),Y(a),X(q),215,line,1,'stroke-dasharray="3 4"');
  return [g,stats(['熵',fmt(a,3)],['交叉熵',fmt(b,3)],['KL(p ‖ q)',fmt(b-a,3),true],['KL(q ‖ p)',fmt(H(q,p)-H(q,q),3)])]
 },[['匹配分布',([p])=>[p,p]],['交换 p 和 q',([p,q])=>[q,p]],['偏离最优点',()=>[.6,.9]]]);
};
experiments.coinLikelihood=c=>{
 diagram(c,'给定正面与反面次数，在单位区间分别画出按峰值归一的似然与后验密度。先验为对称 Beta(a,a)。',256,[['正面次数',1,24,6],['反面次数',1,24,4],['先验 a',1,12,2]],(r,s,a)=>{
  const X=u=>39+385*u,Y=v=>207-149*v,peak=i=>(r+i)/(r+s+2*i);
  const con=(t,i)=>Math.pow(t/peak(i),r+i)*Math.pow((1-t)/(1-peak(i)),s+i);
  let g=seg(39,54,39,207)+seg(39,207,424,207)+text(88,26,'相对高度','secondary')+text(231,26,'似然','legend')+text(353,26,'后验','accent');
  for(const t of [0,.25,.5,.75,1])g+=seg(X(t),207,X(t),213)+text(X(t),235,String(t),'secondary');
  g+=text(445,234,'θ')+text(22,65,'1','secondary');
  [0,a-1].forEach((v,j)=>{
   const p=peak(v),col=j?clay:ink;
   g+=curve(240,u=>[X(u),Y(con(u,v))],col,j?2.6:2,j?'':'stroke-dasharray="5 4"')+seg(X(p),Y(1),X(p),207,col,1.5,'stroke-dasharray="4 4"')+dot(X(p),Y(1),5,col)
  });
  return [g,stats(['MLE',fmt(peak(0),4)],['MAP',fmt(peak(a-1),4),true],['下次正面概率',fmt(peak(a),4)])];
 },[['六正四反',()=>[6,4,2]],['均匀先验',()=>[null,null,1]],['加强先验',()=>[null,null,8]]]);
};
experiments.weatherPrior=c=>{
 diagram(c,'在否这一类中，五次记录含三次雨、两次晴和零次阴。比较三类频率、加伪计数后的预测分布和新观测的作用。',259,[['每类伪计数 α',0,4,1,.25],['新增阴天次数',0,10,0]],(a,m)=>{
  const n=[3,2,m],N=5+m,t=N+3*a,x=i=>105+128*i,Y=p=>204-145*p;
  let g=text(145,23,'样本频率','legend')+rect(71,11,19,13,ink)+text(333,23,'平滑后预测','accent')+rect(256,11,19,13,clay)+seg(44,204,434,204);
  for(let i=0;i<3;i++){
   const z=x(i),p=n[i]/N,q=(n[i]+a)/t;
   g+=rect(z-34,Y(p),31,204-Y(p),ink,3)+rect(z+3,Y(q),31,204-Y(q),clay,3)+text(z-24,Y(p)-9,fmt(p,2),'secondary')+text(z+26,Y(q)-9,fmt(q,2),'accent')+text(z,234,['雨','晴','阴'][i]+' · '+n[i]+' 次','legend');
  }
  return [g,stats(['分母',String(t)],['P(阴 | 否)',fmt((m+a)/t,4),true],['三项之和','1'])];
 },[['原始计数',()=>[0,0]],['加一平滑',()=>[1,0]],['新增两次阴天',()=>[1,2]]]);
};

experiments.gdaBoundary=c=>{
 diagram(c,'二维高斯分类。两类的水平标准差均为 1，绿色类中心为负一，橙色类中心为正一。实线表示两个后验相同的位置。',300,[['第一类先验',.05,.95,.5,.05],['第二类纵向标准差',.55,2.4,1,.05],['样本纵坐标',-2,2,1,.1]],(p,s,u)=>{
  const X=x=>230+x*54,Y=y=>149-y*54,q=y=>Math.log((1-p)/p)-Math.log(s)+.5*y*y*(1-1/(s*s)),root=y=>-q(y)/2;
  const XY=t=>{let y=2.2-4.4*t;return[X(clip(root(y),-3.85,3.85)),Y(y)]};
  let linePts=N(151,i=>XY(i/150).join(' ')).join(' ');
  let a=rect(22,30,416,238,'#f5decd')+'<polygon fill="#dfe9dd" points="22,30 '+linePts+' 22,268"/>'+grid(22,30,416,238,52,59.5)+seg(X(0),30,X(0),268)+seg(22,Y(0),438,Y(0));
  for(const [m,v,color] of [[-1,1,ink],[1,s,clay]]){
   a+=curve(121,r=>[X(m+.83*Math.cos(2*Math.PI*r)),Y(.83*v*Math.sin(2*Math.PI*r))],color,1.5,'stroke-dasharray="4 3"')+dot(X(m),Y(0),5,color)
  }
  a+=curve(151,XY,ink,2.6)+text(98,21,'类 1','legend')+text(362,21,'类 2','accent')+text(218,289,'0')+text(425,289,'x₁')+text(215,20,'x₂');
  const v=1/(1+Math.exp(q(u)));
  a+=seg(X(0),Y(u),X(clip(root(u),-3.85,3.85)),Y(u),gold,2)+dot(X(0),Y(u),6,'#fffaf0','stroke="'+ink+'" stroke-width="2"');
  return [a,stats(['边界',s===1?'直线':'二次曲线'],['P(类 1 | x)',fmt(v,3),true],['P(类 2 | x)',fmt(1-v,3)])];
 },[['共享协方差',()=>[.5,1,1]],['调整先验',()=>[.75,1,1]],['不同协方差',()=>[.5,2,1]]]);
};
experiments.fisherLine=c=>{
 const offset=[[1.25,1],[.65,.2],[-.2,.4]],r=offset.concat(offset.map(p=>p.map(v=>-v))),d=[2.4,.4],A=sum(r.map(p=>p[0]**2)),B=sum(r.map(p=>p[0]*p[1])),C=sum(r.map(p=>p[1]**2)),ang=(x,y)=>180/Math.PI*Math.atan2(y,x),best=ang(C*d[0]-B*d[1],A*d[1]-B*d[0]);
 diagram(c,'两组固定二维观测投影到同一单位方向。下方两行点共享投影坐标，短竖线是投影均值，旋转方向时重算 Fisher 准则。',333,[['方向角度',-90,90,0,.1]],t=>{
  const a=t*Math.PI/180,c=Math.cos(a),s=Math.sin(a),X=x=>230+x*51,Y=y=>128-y*51,P=z=>230+z*70;
  let g=seg(X(-2.1*c),Y(-2.1*s),X(2.1*c),Y(2.1*s),line,2.1)+text(25,24,'x₂','secondary')+text(428,143,'x₁','secondary')+seg(32,128,419,128,'#bac7bf',1)+seg(230,18,230,235,'#bac7bf',1);
  let means=[],scatter=0;
  for(const i of [0,1]){
   const h=268+i*40,col=i?clay:ink,m=(i-.5)*(d[0]*c+d[1]*s);means.push(m);
   g+=seg(37,h,424,h,line,1)+text(20,h+5,i+1)+seg(P(m),h-14,P(m),h+14,col,2);
   for(const [u,v] of r){
    const x=u+(i-.5)*d[0],y=v+(i-.5)*d[1],z=x*c+y*s;
    scatter+=(z-m)**2;
    g+=seg(X(x),Y(y),X(z*c),Y(z*s),col,.85,'stroke-dasharray="3 4"')+dot(X(x),Y(y),5,col)+dot(X(z*c),Y(z*s),3,col)+dot(P(z),h,4.5,col);
   }
  }
  const between=(means[1]-means[0])**2;
  return [g,stats(['均值差平方',fmt(between,3)],['类内散度',fmt(scatter,3)],['J(w)',fmt(between/scatter,4),true])];
 },[['水平投影',()=>[0]],['均值连线',()=>[ang(...d).toFixed(1)]],['Fisher 方向',()=>[best.toFixed(1)]]]);
};
experiments.interceptNewton=c=>{
 diagram(c,'只有截距的 Logistic 回归，比较固定步长梯度下降与单位步长牛顿法。损失曲线和每个点来自真实迭代。',263,[['正例数 / 10',1,9,7],['迭代次数',0,15,2],['梯度法步长',.25,3,1,.25]],(k,n,eta)=>{
  const y=k/10,opt=Math.log(y/(1-y)),f=x=>Math.log1p(Math.exp(x))-y*x,p=x=>1/(1+Math.exp(-x)),X=x=>232+70*x,Y=z=>219-z*70;
  let g=grid(43,37,378,182,63,45.5)+text(103,23,'梯度下降','legend')+text(350,23,'Newton','accent')+curve(240,t=>[X(5.4*t-2.7),Y(f(5.4*t-2.7))],line,2.2)+seg(X(opt),Y(f(opt)),X(opt),218,gold,2,'stroke-dasharray="3 4"');
  let vals=[];
  for(const h of [0,1]){
   let b=0;const col=h?clay:ink;
   for(let i=0;i<n;i++){
    const v=p(b),z=b-(v-y)*(h?1/(v*(1-v)):eta);
    g+=seg(X(b),Y(f(b)),X(z),Y(f(z)),col,2)+dot(X(b),Y(f(b)),3.5,col);b=z;
   }
   g+=dot(X(b),Y(f(b)),h?4:7,col);vals.push(b)
  }
  for(let i=-2;i<=2;i++)g+=text(X(i),244,i,'secondary');
  g+=text(428,244,'b');
  return [g,stats(['GD',fmt(vals[0],5)],['Newton',fmt(vals[1],5),true],['最优截距',fmt(opt,5)])];
 },[['初值',()=>[null,0]],['下一步',([k,n])=>[k,Math.min(n+1,15)]],['复现示例',()=>[7,2,1]]]);
};

experiments.residualView=c=>{
 const x=[-3,-2,-1,0,1,2,3],y=[-1.6,-1.4,.3,1.6,1.6,1.8,4.7],fit=sum(x.map((v,i)=>v*y[i]))/sum(x.map(z=>z*z)),b0=avg(y);
 let mode=0;
 const modes=['拟合直线','残差图','真实值与预测值'];
 diagram(c,'同一组七个观测，在原坐标、残差坐标和真实输出对预测值的坐标中查看误差。',278,[['斜率',-1.5,2,0.4,.001,v=>fmt(v,3)],['截距',-2,3,1,.001,v=>fmt(v,3)]],(w,b)=>{
   const p=x.map(v=>v*w+b),r=y.map((v,i)=>v-p[i]),rss=sum(r.map(v=>v*v)),s=mode===1?12:10;
   const X=z=>228+(mode===2?18.5:57)*z,Y=z=>145-103*z/s;
   let a=seg(42,145,414,145)+seg(228,37,228,249)+text(228,22,modes[mode],'legend')+text(443,150,mode===2?'y':'x')+text(207,47,['y','ε','ŷ'][mode]);
   if(mode===0)a+=seg(X(-3.15),Y(b-3.15*w),X(3.15),Y(b+3.15*w),ink,2.3);
   if(mode===2)a+=seg(X(-10),Y(-10),X(10),Y(10),ink,2);
   for(let i=0;i<x.length;i++){
    const h=X(mode===2?y[i]:x[i]),v=Y([y[i],r[i],p[i]][mode]),base=Y([p[i],0,y[i]][mode]);
    a+=seg(h,base,h,v,clay,2)+dot(h,base,3.3,ink)+dot(h,v,5.5,clay,'stroke="white" stroke-width="1"');
   }
   for(const z of [-3,-2,-1,0,1,2,3])if(mode!==2)a+=text(X(z),268,z,'secondary');
   if(mode===2)for(let z=-10;z<=10;z+=5)a+=text(X(z),268,z,'secondary');
   return [a,stats(['RSS',fmt(rss,3)],['RMSE',fmt(Math.sqrt(rss/x.length),3),true],['残差和',fmt(sum(r),3)]),mode]
 },[...modes.map((v,i)=>[v,()=>{mode=i}]),['最小二乘',()=>[fit,b0]]])
};
experiments.shrinkage=c=>{
 diagram(c,'固定单坐标的二次项系数为一。横轴是线性项系数，纵轴是最优权重。阴影范围内 Lasso 解为零。',265,[['β',-3,3,1.5,.05],['λₘ',0,2.5,.7,.05]],(b,l)=>{
  const X=z=>230+62*z,Y=z=>134-32*z,soft=z=>Math.sign(z)*Math.max(Math.abs(z)-l,0),ridge=z=>z/(1+2*l);
  let a=rect(X(-l),38,124*l,192,'#e8d8bc88',0)+seg(43,134,417,134)+seg(230,36,230,232)+text(439,139,'β')+text(216,35,'w')+text(96,22,'Ridge','legend')+text(357,22,'Lasso','accent');
  a+=seg(X(-3),Y(-3),X(3),Y(3),line,1,'stroke-dasharray="4 4"')+seg(X(-3),Y(ridge(-3)),X(3),Y(ridge(3)),ink,2);
  a+=path('M'+[X(-3),Y(soft(-3))]+'L'+[X(-l),134]+'L'+[X(l),134]+'L'+[X(3),Y(soft(3))],clay,3)+seg(X(b),Y(soft(b)),X(b),Y(ridge(b)),gold,3)+dot(X(b),Y(ridge(b)),6,ink)+dot(X(b),Y(soft(b)),4.8,clay);
  for(let t=-3;t<=3;t++)a+=text(X(t),251,t,'secondary');
  return [a,stats(['未正则化',fmt(b,3)],['Ridge',fmt(ridge(b),3)],['Lasso',fmt(soft(b),3),true])];
 },[['零解区间内',()=>[.4,.7]],['恰在阈值',([,l])=>[l,l]],['负半轴',()=>[-1.7,.7]]]);
};
experiments.hillWeather=c=>{
 const flow=[[[2/3,.5,.4,.6,.6],[1/3,0,.4,.2,.4]],[[11/18,.5,.4,.6,.6],[7/18,0,.4,.2,.4]],[[.6,6/13,5/13,7/13,7/12],[.4,1/8,3/8,.25,3/7]]];
 const labels=['类先验','阴','适中','中','弱'];
 diagram(c,'三种方法并排比较。绿色表示是，橙色表示否。每一行先给出两个未归一化分数，色带显示归一化概率。',312,[['乘入条件',0,4,4,1,k=>labels[k]]],t=>{
  let a=seg(38,31,420,31,line,1);
  for(let j=0;j<5;j++)a+=rect(7+95*j,14,66,34,j===t?blush:j<t?leaf:'#efede2',6)+text(40+95*j,36,labels[j],j===t?'accent':'legend');
  let out=[];
  for(let i=0;i<3;i++){
    const [p,q]=flow[i].map(row=>row.slice(0,t+1).reduce((a,b)=>a*b)),u=p/(p+q),y=84+i*78;out.push(u);
    a+=text(18,y,['MLE','MAP','后验预测'][i],'legend','start')+text(196,y,'是  '+fmt(p,5),'legend')+text(363,y,'否  '+fmt(q,5),'accent');
    a+=rect(18,y+13,424,16,clay,2)+rect(18,y+13,424*u,16,ink,2);
  }
  a+=text(228,297,'色带长度为归一化后的类别概率','secondary');
  return [a,stats(['MLE · 是',fmt(out[0],4)],['MAP · 是',fmt(out[1],4)],['预测 · 是',fmt(out[2],4),true])];
 },[['从先验开始',()=>[0]],['下一条件',([i])=>[Math.min(4,i+1)]],['完整观测',()=>[4]]]);
};
experiments.huffmanClass=c=>{
 diagram(c,'按给定的四类频数从小到大合并。每个内部节点标注权值，选中叶到根的路径高亮。左一右零。',333,[['类别 A 频数',1,20,4],['目标类',1,4,1,1,i=>'ABCD'[i-1]]],(a,k)=>{
  let stack=[a,3,3,2].map((w,i)=>({w,i,hit:i+1===k})),n=4;
  while(stack.length>1){stack.sort((a,b)=>a.w-b.w||a.i-b.i);const [r,l]=stack.splice(0,2);stack.push({w:l.w+r.w,l,r,i:n++,hit:l.hit||r.hit})}
  let pos=0,code='',cost=0,g='',nodes='';
  function visit(t,s){
   const y=34+82*s.length;
   if(t.l){
    const L=visit(t.l,s+'1'),R=visit(t.r,s+'0');t.x=(L+R)/2;
    [t.l,t.r].forEach((v,i)=>{
     g+=seg(t.x,y,v.x,y+82,v.hit?clay:line,v.hit?3:1.5)+text((t.x+v.x)/2+(i?12:-12),y+47,i?0:1,v.hit?'accent':'legend');
    });
   }else{
    t.x=56+pos++*116;
    cost+=s.length*t.w;
    if(t.hit)code=s;
    nodes+=text(t.x,y+43,'ABCD'[t.i]+' · '+s,t.hit?'accent':'legend');
   }
   nodes+=dot(t.x,y,19,t.hit?blush:t.l?'#eae5d7':leaf)+text(t.x,y+6,t.w,t.hit?'accent':'legend');
   return t.x
  }
  visit(stack[0],'');
  return [g+nodes,stats(['目标编码',code,true],['路径长度',code.length],['平均长度',fmt(cost/stack[0].w,3)])];
 },[['作业频数',()=>[4,1]],['高频 A',()=>[18,1]],['低频 D',()=>[18,4]]]);
};
experiments.splitCriterion=c=>{
 const a=[0,0,1,0,0,1,1,0,1,1],H=p=>p===0||p===1?0:-p*Math.log2(p)-(1-p)*Math.log2(1-p),G=p=>2*p*(1-p),cost=(k,f)=>k/10*f(avg(a.slice(0,k)))+(10-k)/10*f(avg(a.slice(k)));
 const best=f=>N(9,i=>i+1).reduce((l,k)=>cost(k,f)<cost(l,f)?k:l,1);
 diagram(c,'十个按特征值排序的样本。九个候选切分位置下方的柱高给出加权 Gini 不纯度。',274,[['阈值',1.5,9.5,4.5,1]],v=>{
  const k=v-.5,X=i=>50+40*i;
  let g=text(95,22,'类别 0','legend')+text(364,22,'类别 1','accent')+rect(30,36,40*k,55,'#d3e1d4',4)+rect(X(k)-20,36,400-40*k,55,'#f1ded1',4);
  a.forEach((t,i)=>{g+=dot(X(i),55,8,t?clay:ink)+text(X(i),82,i+1,'secondary')});
  g+=seg(X(k)-20,29,X(k)-20,99,ink,2)+text(230,124,'加权 Gini','legend')+seg(50,227,410,227);
  for(let i=1;i<=9;i++){
   let h=cost(i,G)*163;
   g+=rect(X(i)-32,227-h,24,h,i===k?clay:line,2)+text(X(i)-20,251,i+.5,'secondary')
  }
  return [g,stats(['左 / 右样本数',k+' / '+(10-k)],['加权 Gini',fmt(cost(k,G),4),true],['信息增益',fmt(H(avg(a))-cost(k,H),4)])];
 },[['最低 Gini',()=>[best(G)+.5]],['最大信息增益',()=>[best(H)+.5]],['下个阈值',([v])=>[v>=9?1.5:v+1]]]);
};
experiments.attentionCounts=c=>{
 const nn=v=>v.toLocaleString('en-US');
 diagram(c,'输入宽度为一千，改变序列长度或头数，分别计算四组权重的参数量以及所有头的注意力矩阵元素数。',270,[['序列长度 S',1,1000,5],['头数',1,16,8]],(s,h)=>{
  const counts=[256,256,100,100].map(t=>t*h*1000);
  let a=text(228,24,'权重矩阵 · 不含偏置','legend');
  counts.forEach((v,i)=>{
   const y=58+45*i;
   a+=text(35,y+6,['WQ','WK','WV','WO'][i],'legend')+rect(73,y-11,228,22,'#e7e7db',3)+rect(73,y-11,228*v/4096000,22,i<2?ink:clay,3)+text(439,y+6,nn(v),'','end');
  });
  a+=text(227,246,'每头注意力  '+s+' × '+s+'     ·     输出  '+s+' × 1000','legend');
  return [a,stats(['总参数',nn(sum(counts)),true],['注意力元素',nn(s*s*h)],['拼接宽度',h*100])];
 },[['原题',()=>[5,8]],['长序列',()=>[1000,8]],['单头',()=>[5,1]]]);
};
experiments.svmGap=c=>{
 diagram(c,'正负样本和两个支持平面。橙色大点可移动，虚线代表函数间隔正负一，带圈的点违反间隔约束。',300,[['正类样本 x₁',-2.1,2.1,.45,.05],['截距 b',-.85,.85,0,.05],['惩罚 C',.1,5,1,.1]],(z,b,C)=>{
  const X=x=>230+74*x,Y=y=>149-54*y;
  let a=rect(X(-1-b),43,148,219,'#efdfc1',0)+grid(30,43,400,219,50,54.75)+seg(30,Y(0),430,Y(0));
  [-1,0,1].forEach(q=>{const x=X(q-b);a+=seg(x,43,x,262,q===0?ink:line,q===0?2.5:1.7,q===0?'':'stroke-dasharray="5 4"')+text(x,26,['−1','0','+1'][q+1],'legend')});
  const data=[[-2.2,-1.4,-1],[-1.9,1.5,-1],[-1,.5,-1],[-1.6,-.3,-1],[1.2,1.2,1],[1,-1,1],[2.08,.5,1],[1.9,-1.45,1],[z,.02,1]];
  let total=0;
  data.forEach(([x,y,t],i)=>{
   const v=Math.max(0,1-t*(x+b));total+=v;
   if(v>1e-9)a+=seg(X(x),Y(y),X(t-b),Y(y),gold,3)+dot(X(x),Y(y),12,'none','stroke="'+clay+'" stroke-width="1"');
   a+=dot(X(x),Y(y),i===8?8:5,t>0?clay:ink)
  });
  for(let i=-2;i<=2;i++)a+=text(X(i),285,i,'secondary');
  a+=text(431,286,'x₁');
  return [a,stats(['所选点间隔',fmt(z+b)],['所选点 ξ',fmt(Math.max(0,1-z-b)),true],['目标函数',fmt(.5+C*total,3)])];
 },[['间隔外',()=>[1.5,0]],['间隔内',()=>[.45,0]],['分类错误',()=>[-.6,0]]]);
};
experiments.densityClass=c=>{
 const pts=[[77,103],[91,72],[112,94],[92,128],[121,121],[138,145],[163,149],[192,153],[235,144],[271,135],[309,139],[331,99],[346,132],[319,159],[367,158],[361,192],[280,71],[54,222],[404,75],[215,231]];
 const dist=(i,j)=>Math.hypot(pts[i][0]-pts[j][0],pts[i][1]-pts[j][1]);
 diagram(c,'二维样本的 DBSCAN 聚类。每次修改邻域半径和最少其它邻居数，重新计算连通分量、核心点和边界点。',288,[['半径 ε',18,78,45],['最少邻居 γ',1,7,3],['样本编号',1,pts.length,6]],(r,m,ii)=>{
  const i=ii-1,hood=pts.map((v,k)=>pts.map((_,j)=>j).filter(j=>j!==k&&dist(k,j)<=r)),core=hood.map(x=>x.length>=m),labels=pts.map(()=>-1);
  let k=0;
  for(let j=0;j<pts.length;j++)if(labels[j]<0&&core[j]){
   const q=[j];labels[j]=k;
   for(const v of q)for(const u of hood[v])if(labels[u]<0){labels[u]=k;if(core[u])q.push(u)}
   k++
  }
  const colors=[ink,clay,'#8b6f89','#c49746','#477494','#796b4a'];
  let a=rect(17,24,426,232,'#e8ebe3',7)+dot(...pts[i],r,'#fff1cb94','stroke="'+gold+'" stroke-width="1.7"');
  for(let j of hood[i])a+=seg(...pts[i],...pts[j],line,1,'stroke-dasharray="4 3"');
  pts.forEach(([x,y],j)=>{
   let col=colors[labels[j]%colors.length];
   a+=labels[j]<0?seg(x-5,y-5,x+5,y+5,line,2)+seg(x-5,y+5,x+5,y-5,line,2):dot(x,y,5.7,core[j]?col:'#fff9f2','stroke="'+col+'" stroke-width="2"');
   if(j===i)a+=dot(x,y,11,'none','stroke="'+gold+'" stroke-width="2"');
  });
  a+=text(230,279,'实心 · 核心点      空心 · 边界点      × · 噪声','secondary');
  return [a,stats(['邻居数',hood[i].length],['所选点',core[i]?'核心':labels[i]<0?'噪声':'边界',true],['簇数',k],['噪声数',labels.filter(l=>l<0).length])];
 },[['两个分量',()=>[45,3,6]],['连接',()=>[74,3,8]],['孤立点',()=>[45,3,18]]]);
};
experiments.bernoulliEM=c=>{
 diagram(c,'六个一和四个零的 Bernoulli 混合模型。按观测值分组显示 E 步的两组责任度以及更新后的分量均值。',280,[['π₁',.05,.95,.4,.05],['θ₁',.05,.95,.8,.05],['θ₂',.05,.95,.25,.05]],(p,u,v)=>{
  const q=p*u+(1-p)*v,r1=p*u/q,r0=p*(1-u)/(1-q),n=6*r1+4*r0,n2=10-n,t=6*r1/n,h=6*(1-r1)/n2;
  let a=text(134,23,'分量 1','legend')+text(323,23,'分量 2','accent');
  [r1,r0].forEach((r,i)=>{
   const y=59+i*75;
   a+=text(48,y+4,i?'x = 0':'x = 1')+rect(95,y-11,334,22,clay,3)+rect(95,y-11,r*334,22,ink,3)+text(99,y+38,fmt(r,4),'legend','start')+text(427,y+38,fmt(1-r,4),'accent','end')
  });
  a+=seg(31,190,429,190)+text(126,220,'N₁ = '+fmt(n,3),'legend')+text(332,220,'N₂ = '+fmt(n2,3),'accent')+text(126,252,'θ₁′ = '+fmt(t,4),'legend')+text(332,252,'θ₂′ = '+fmt(h,4),'accent');
  return [a,stats(['原边缘概率',fmt(q,4)],['π₁′',fmt(n/10,4)],['更新后边缘',fmt((n*t+n2*h)/10,4),true])];
 },[['不对称初值',()=>[.4,.8,.25]],['分量相同',()=>[.5,.4,.4]],['交换分量',([p,u,v])=>[1-p,v,u]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
