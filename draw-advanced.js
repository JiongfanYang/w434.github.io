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
// Optional calculations placed next to the corresponding derivations.
const light='#fdfaf0',faint='#aabbaf85',slate='#6d849b',lavender='#d0cad9';
const disc=(x,y,r,color)=>dot(x,y,r,color,'stroke="#fdfaf0" stroke-width="1.8"');
const strokeLine=(pts,color=ink,w=2.5,props='')=>path(pts.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(''),color,w,props);
const keyline=(x,y,label,color,dashed=false)=>seg(x,y-5,x+24,y-5,color,3,dashed?'stroke-dasharray="4 4"':'')+text(x+32,y,label,color===clay?'accent':'secondary','start');
const pretty=v=>Math.abs(v)>0&&(Math.abs(v)<.001||Math.abs(v)>=1000)?v.toExponential(2).replace('e-','e−'):fmt(v,4);
const percentage=v=>fmt(v*100,1)+'%';
const labelBox=(x,y,w,h,caption,bg,cls='')=>rect(x,y,w,h,bg,6)+text(x+w/2,y+h/2+5,caption,cls);

experiments.fieldPaths=c=>{
 const cases=[[1,1,1],[1,1,3],[2,1,2],[1,2,1]];
 diagram(c,'从同一个输出沿两层三点卷积反向追溯。底行数字表示各输入位置通往该输出的路径条数，空心点为缺口。',255,
  [['第一层膨胀率 D₁',1,3,2],['第一层步幅 S₁',1,3,1],['第二层膨胀率 D₂',1,3,2]],(d,s,e)=>{
   const length=1+2*d+2*s*e,arr=Array(length).fill(0);
   const x=i=>32+i*396/(length-1),colors=[slate,clay,ink];
   let g=text(14,22,'输出','secondary','start')+text(446,22,'K₁ = K₂ = 3','secondary','end');
   for(let b=0;b<3;b++){
    const m=86+144*b,l=colors[b];
    g+=seg(230,25,m,99,l,2.4);
    for(let a=0;a<3;a++){
     const ix=b*s*e+a*d;
     arr[ix]++;
     g+=seg(m,99,x(ix),182,l,1.7,'opacity=".76"')
    }
    g+=disc(m,99,7,l)+text(m+[-12,14,12][b],79,'b = '+b,'secondary',b?'start':'end')
   }
   g+=disc(230,25,8,ink);
   for(let i=0;i<length;i++){
    g+=arr[i]?disc(x(i),182,5+arr[i],arr[i]>1?clay:ink):dot(x(i),182,4.6,'none','stroke="#8c9e94" stroke-width="1.4"');
    if(arr[i])g+=text(x(i),209,arr[i],arr[i]>1?'accent':'');
   }
   g+=seg(32,223,428,223)+seg(32,217,32,229)+seg(428,217,428,229)+text(230,247,'跨度  r₂ = '+length,'legend');
   const count=arr.filter(Boolean).length;
   return [g,stats(['非空位置',count+' / '+length,true],['缺口数',length-count],['路径总数',sum(arr)]),cases.findIndex(a=>a.join()===[d,s,e].join())]
  },cases.map((a,i)=>[['普通卷积','跨度 9 · 连续','跨度 9 · 间隔','步幅 2'][i],()=>a]))
};

experiments.lstmPaths=c=>{
 diagram(c,'同一个标量 LSTM 计算图中，从初始 Cell State 到当前记忆的直接路径系数与完整偏导。纵轴为以 10 为底的对数。',272,
  [['遗忘门 f',.55,.95,.8,.05],['候选权重 u',-2,2,.8,.1],['时间步 n',2,20,10]],(f,u,n)=>{
   const step=f+u/4,direct=t=>Math.pow(f,t),full=t=>t?f*Math.pow(step,t-1):1;
   const lo=Math.min(-1,Math.floor(Math.log10(Math.min(direct(n),full(n)))));
   const hi=Math.max(1,Math.ceil(Math.log10(Math.max(1,full(n)))));
   const x=t=>62+369*t/n,y=v=>45+166*(hi-v)/(hi-lo);
   let g=keyline(49,20,'完整偏导',clay)+keyline(260,20,'直接路径',ink,true);
   for(const level of (hi/(hi-lo)<.14?[0,lo]:[hi,0,lo])){
    g+=seg(62,y(level),431,y(level),level===0?line:faint,level===0?1.4:1)+text(51,y(level)+5,level,'secondary','end')
   }
   g+=seg(62,45,62,211)+seg(62,211,431,211);
   for(let i=0;i<=n;i++){
    g+=seg(x(i),211,x(i),216);
    if(i===0||i===n||i===Math.floor(n/2))g+=text(x(i),236,i,'secondary')
   }
   const pts=fn=>N(n+1,i=>[x(i),y(Math.log10(fn(i)))]);
   g+=strokeLine(pts(full),clay,3.8)+strokeLine(pts(direct),ink,2.5,'stroke-dasharray="5 6"');
   g+=disc(431,y(Math.log10(full(n))),6,clay)+disc(431,y(Math.log10(direct(n))),4,ink);
   g+=text(49,264,'纵轴   log₁₀ 梯度倍率','secondary','start')+text(435,264,'时间步 t','secondary','end');
   return [g,stats(['直接路径',pretty(direct(n))],['完整偏导',pretty(full(n)),true],['后续单步因子',fmt(step,3)])]
  },[['切断反馈',()=>[.8,0,10]],['恰好持平',()=>[.8,.8,10]],['梯度放大',()=>[.8,1.6,10]],['加速衰减',()=>[.8,-1.2,10]]])
};

experiments.lkCondition=c=>{
 diagram(c,'左图为速度空间中的两条约束直线及带噪交点，右图为按长轴归一化的等残差曲线。梯度越接近平行，椭圆越狭长。',268,
  [['梯度夹角 θ',5,90,18,1,v=>v+'°'],['第二项扰动 ε',-.10,.10,.08,.005,v=>fmt(v,3)]],(angle,e)=>{
   const a=angle*Math.PI/180,m=Math.sin(a),n=Math.cos(a),dv=e/m;
   let g=text(115,21,'速度空间','legend')+text(345,21,'等残差线','legend');
   const Y=v=>139-72*v;
   for(const h of [115,345]){
    g+=rect(h-103,36,206,206,'#fffcf454',6)+seg(h-100,139,h+100,139,faint)+seg(h,39,h,239,faint);
   }
   const X=u=>115+72*(u-1);
   const constraint=de=>{
    // Line through (1+de cos θ, de sin θ) with tangent (−sin θ, cos θ).
    const u=de*n,v=de*m,limits=[];
    for(const t of [(-1.36-u)/-m,(1.36-u)/-m,...(Math.abs(n)>.0001?[(-1.36-v)/n,(1.36-v)/n]:[])]){
     if(Math.max(Math.abs(u-t*m),Math.abs(v+t*n))<1.361)limits.push([X(1+u-t*m),Y(v+t*n)])
    }
    return [limits[0],limits.find(z=>Math.hypot(z[0]-limits[0][0],z[1]-limits[0][1])>1)]
   };
   g+=seg(115,40,115,238,ink,2.4)+strokeLine(constraint(0),slate,1.5,'stroke-dasharray="4 4"')+strokeLine(constraint(e),clay,2.5);
   g+=disc(115,139,4.7,slate)+disc(115,Y(dv),5.6,clay);
   const scale=90*Math.sqrt(1-n)/.08;
   for(const r of [.025,.05,.08]){
    // ||A δd|| = r.  Solve A δd = r (cos φ,sin φ) for every direction φ.
    g+=curve(145,t=>{const phi=t*2*Math.PI,u=r*Math.cos(phi);return [345+scale*u,139-scale*(r*Math.sin(phi)-n*u)/m]},r===.08?ink:slate,r===.08?2.3:1.25)
   }
   g+=dot(345,139,2.8,ink)+text(115,263,'u = 1','secondary')+text(345,263,'轴比  '+fmt(Math.sqrt((1+n)/(1-n)),2)+' ∶ 1','secondary');
   return [g,stats(['最小特征值',fmt(1-n,4)],['纵向误差 Δv',fmt(dv,3),true],['放大倍数',fmt(1/m,2)])]
  },[['近似平行',()=>[5,.08]],['夹角 30°',()=>[30,.08]],['正交',()=>[90,.08]],['无扰动',()=>[null,0]]])
};

experiments.elboTerms=c=>{
 const D=(q,p)=>(q?q*Math.log(q/p):0)+(q<1?(1-q)*Math.log((1-q)/(1-p)):0);
 const bound=q=>q*Math.log(.8)+(1-q)*Math.log(.2)-D(q,.5);
 diagram(c,'左图为观测的对数证据和 ELBO，右图在相同的变分参数下比较与先验、与真实后验的两个 KL 散度。',274,
  [['变分概率 r',0,1,.5,.01,v=>fmt(v)]],q=>{
   const X=t=>24+184*t,Z=t=>252+184*t,Y=b=>45-b*67,H=k=>199-94*k;
   let g=keyline(18,19,'log p(x)',ink,true)+keyline(132,19,'ELBO',clay);
   g+=keyline(244,19,'对先验',ink)+keyline(343,19,'对后验',clay);
   for(const x of [X,Z]){
    g+=rect(x(0)-7,32,198,178,'#fffdf672',5);
    g+=seg(x(0),199,x(1),199)+seg(x(0),45,x(0),199);
    g+=seg(x(q),42,x(q),199,line,1,'stroke-dasharray="3 4"');
    for(const t of [0,.5,.8,1])g+=seg(x(t),199,x(t),205)+text(x(t),225,t,'secondary')
   }
   const z=Math.log(.5);
   g+=seg(X(0),Y(z),X(1),Y(z),ink,2,'stroke-dasharray="4 4"')+curve(121,t=>[X(t),Y(bound(t))],clay,2.8);
   g+=seg(X(q),Y(bound(q)),X(q),Y(z),gold,3.5)+disc(X(q),Y(z),4.7,ink)+disc(X(q),Y(bound(q)),5.3,clay);
   for(const [p,col] of [[.5,ink],[.8,clay]])g+=curve(121,t=>[Z(t),H(D(t,p))],col,2.6)+disc(Z(q),H(D(q,p)),5.3,col);
   g+=text(116,257,'下界与对数证据','legend')+text(344,257,'两项 KL 散度','legend');
   return [g,stats(['ELBO',fmt(bound(q),4)],['先验正则项',fmt(D(q,.5),4)],['下界差距',fmt(D(q,.8),4),true])]
  },[['与先验一致',()=>[.5]],['与后验一致',()=>[.8]],['集中在 z = 0',()=>[0]]])
};

experiments.gaussianProduct=c=>{
 diagram(c,'在同一条 u 轴上比较前一步的条件密度、归一化似然和乘积归一化后的后验密度，圆点标出各自的均值。',272,
  [['累计保留率 ᾱₜ₋₁',.1,.95,.65,.05],['单步方差 βₜ',.02,.35,.18,.01],['观测 xₜ',-1.4,1.4,-.2,.05]],(p,b,x)=>{
   const a=1-b,m0=Math.sqrt(p),v0=1-p,m1=x/Math.sqrt(a),v1=b/a,v=v0*v1/(v0+v1),m=(v1*m0+v0*m1)/(v0+v1);
   const X=u=>230+65*u,Y=(u,M,V)=>222-162*Math.sqrt(v/V)*Math.exp(-.5*(u-M)**2/V);
   let g=keyline(15,21,'给定 x₀',ink,true)+keyline(150,21,'观测似然',slate,true)+keyline(327,21,'后验',clay);
   g+=seg(X(-3.2),222,X(3.2),222)+seg(X(0),42,X(0),222,faint,1);
   for(let i=-3;i<=3;i++)g+=seg(X(i),222,X(i),228)+text(X(i),249,i,'secondary');
   const area=N(181,j=>{const u=-3.2+6.4*j/180;return X(u)+','+Y(u,m,v)}).join(' ');
   g+='<polygon points="22,222 '+area+' 438,222" fill="'+blush+'" opacity=".3"/>';
   for(const [M,V,col] of [[m0,v0,ink],[m1,v1,slate],[m,v,clay]]){
    const base=Y(M,M,V);
    g+=seg(X(M),base,X(M),222,col,1.5,'opacity=".46"');
    g+=curve(221,t=>[X(t*6.4-3.2),Y(t*6.4-3.2,M,V)],col,col===clay?3.1:2.4,col===clay?'':'stroke-dasharray="6 4"');
    g+=disc(X(M),base,4.7,col);
   }
   g+=text(444,249,'u','secondary');
   return [g,stats(['后验均值',fmt(m,3),true],['后验方差',fmt(v,4)],['似然中心权重',percentage(v0/(v0+v1))])]
  },[['两项并用',()=>[.65,.18,-.2]],['单步低噪声',()=>[.65,.02,-.2]],['前一步更确定',()=>[.95,.35,-.2]]])
};

experiments.areaChange=c=>{
 diagram(c,'一个均匀分布的单位正方形经过三角矩阵映射为平行四边形，网格中的每小格保留相同概率。圆点标识同一个样本。',245,
  [['水平缩放 s',.4,2,1.6,.05],['剪切 k',-1,1,.6,.05],['方向 η',-1,1,1,2,v=>v===1?'+1':'−1']],(s,k,sign)=>{
   let g=text(104,21,'输入 z','legend')+text(343,21,'输出 x = Az','legend')+text(221,121,'→','legend');
   for(const side of [0,1]){
    const cx=side?343:104,cy=117;
    const pt=(u,v)=>[cx+67*(side?s*sign*u+k*v:u),cy-67*v];
    g+=grid(cx-89,50,178,134,22.25,22.33)+seg(cx-93,cy,cx+93,cy)+seg(cx,46,cx,188);
    const shape=[pt(-.5,-.5),pt(.5,-.5),pt(.5,.5),pt(-.5,.5)];
    g+='<polygon points="'+shape.map(p=>p.join(',')).join(' ')+'" fill="'+ink+'" fill-opacity="'+(.43/(side?s:1) ** .66)+'" stroke="'+ink+'" stroke-width="2"/>';
    for(let i=1;i<4;i++){
     const t=i/4-.5;
     g+=strokeLine([pt(t,-.5),pt(t,.5)],light,1.2)+strokeLine([pt(-.5,t),pt(.5,t)],light,1.2)
    }
    g+=disc(...pt(.25,.25),6,clay)+text(cx,219,side?'面积  '+fmt(s):'面积  1','legend')
   }
   return [g,stats(['det A',fmt(sign*s)],['区域内密度',fmt(1/s,3),true],['每格质量','1 / 16'])]
  },[['仅剪切',()=>[1,.9,1]],['面积加倍',()=>[2,.3,1]],['压缩',()=>[.5,0,1]],['翻转方向',a=>[a[0],a[1],-a[2]]]])
};

experiments.policyShift=c=>{
 const old=[.3,.8],gamma=.9,cost=.45,base=old[0]*(gamma*old[1]-cost);
 diagram(c,'两步 MDP 的真实回报变化与固定旧状态分布的代理目标。横轴为从旧策略到新策略的插值系数，起点切线重合。',277,
  [['进入 B 的概率 p',0,1,.8,.05],['在 B 成功的概率 q',0,1,.4,.05]],(p,q)=>{
   const dp=p-old[0],dq=q-old[1];
   const L=t=>t*((gamma*old[1]-cost)*dp+gamma*old[0]*dq);
   const J=t=>(old[0]+t*dp)*(gamma*(old[1]+t*dq)-cost)-base;
   const v=Math.max(.045,...N(81,i=>Math.max(Math.abs(J(i/80)),Math.abs(L(i/80))))),max=Math.ceil(v*20)/20;
   const X=t=>72+361*t,Y=z=>139-91*z/max;
   let g=keyline(48,19,'真实变化 ΔJ',clay)+keyline(252,19,'代理变化 ΔL',ink,true);
   for(const t of [-max,0,max])g+=seg(X(0),Y(t),X(1),Y(t),t===0?line:faint,1.2)+text(60,Y(t)+5,fmt(t),'secondary','end');
   g+=seg(X(0),47,X(0),230)+seg(X(1),Y(J(1)),X(1),Y(L(1)),gold,3.7);
   for(const t of [0,.25,.5,.75,1])g+=seg(X(t),230,X(t),235)+text(X(t),254,t,'secondary');
   g+=curve(101,t=>[X(t),Y(J(t))],clay,3.5)+seg(X(0),Y(0),X(1),Y(L(1)),ink,2.5,'stroke-dasharray="6 5"');
   g+=disc(X(1),Y(J(1)),6,clay)+disc(X(1),Y(L(1)),4.7,ink)+text(252,275,'策略插值系数 t','secondary');
   return [g,stats(['ΔJ',fmt(J(1),4),true],['ΔL',fmt(L(1),4)],['ΔJ − ΔL',fmt(J(1)-L(1),4)])]
  },[['改进方向相反',()=>[.8,.4]],['仅改变 p',()=>[.8,.8]],['小幅更新',()=>[.35,.75]],['同时增加',()=>[.7,.95]]])
};

experiments.trigramState=c=>{
 const nn=.85*.25*.44*.17,vn=.15*.02*.86*.17;
 diagram(c,'对第三个词 like 的状态 (N,V) 比较两个二阶前驱。高亮的路径决定回溯表中的第一个标签。',276,
  [['q(V | N,N)',0,.08,.01,.001,v=>fmt(v,3)],['q(V | V,N)',0,1,.8,.01]],(p,q)=>{
   const a=nn*p*.54,b=vn*q*.54,best=Math.max(a,b),m=Math.max(a,b,.00001);
   let g=text(84,22,'fruit · flies','legend')+text(360,22,'flies · like','legend');
   for(const [i,v] of [a,b].entries()){
    const y=66+93*i,on=best>0&&v===best,col=on?ink:line;
    g+=seg(148,y,311,112,col,on?3.3:1.4);
    g+=labelBox(12,y-25,137,50,(i?'V, N':'N, N'),on?leaf:'#e8e5dc','legend');
    g+=text(81,y+44,fmt(i?vn:nn,7),'secondary');
    g+=text(226,i?178:57,'× '+fmt(i?q:p,3)+' × 0.54',on?'accent':'secondary')
   }
   g+=labelBox(311,86,106,52,'N, V',blush,'legend')+text(365,164,best===0?'不可达':'回溯到 '+(a===b?'N / V':a>b?'N':'V'),'accent');
   for(const [i,v] of [a,b].entries()){
    const y=218+36*i;
    g+=text(29,y+6,i?'V':'N','legend')+rect(53,y-6,221,12,'#dce3db')+rect(53,y-6,221*v/m,12,v===best?clay:slate)+text(444,y+6,fmt(v,8),'','end')
   }
   return [g,stats(['最优前缀',best===0?'不可达':a===b?'并列':a>b?'N N V':'V N V',true],['π(3, N, V)',fmt(best,8)])]
  },[['V 前驱胜出',()=>[.01,.8]],['N 前驱胜出',()=>[.045,.8]],['相同转移率',()=>[.05,.05]]])
};

experiments.reopenAStar=c=>{
 const pos={S:[48,140],A:[230,58],B:[230,219],G:[410,140]};
 const edges=[['S','A',3],['S','B',1],['B','A',1],['A','G',3]];
 function simulate(h,reopen){
  const g={S:0,A:Infinity,B:Infinity,G:Infinity},queue=new Set(['S']),closed=new Set(),parent={},order=[];
  const f=n=>g[n]+(n==='B'?h:0);
  while(queue.size){
   const u=[...queue].sort((a,b)=>f(a)-f(b)||a.localeCompare(b))[0];queue.delete(u);closed.add(u);order.push(u);
   if(u==='G')break;
   for(const [a,b,d] of edges){
    if(a!==u||g[b]<=g[u]+d||closed.has(b)&&!reopen)continue;
    g[b]=g[u]+d;parent[b]=a;queue.add(b);closed.delete(b)
   }
  }
  return {g,parent,order}
 }
 diagram(c,'四节点图上比较 A* 是否允许再次打开代价被改进的已关闭节点。深色线为最终路径，底部依次列出取出的节点。',316,
  [['启发值 h(B)',0,4,4,.5],['允许重新打开',0,1,0,1,v=>v?'是':'否']],(h,reopen)=>{
   const {g,parent,order}=simulate(h,reopen);
   let art=text(12,22,'边权为真实代价','secondary','start')+text(448,22,h<=1?'一致启发式':'可采纳 · 不一致',h<=1?'secondary':'accent','end');
   for(const [a,b,d] of edges){
    const [x,y]=pos[a],[X,Y]=pos[b],dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),ux=dx/len,uy=dy/len;
    const u=X-25*ux,v=Y-25*uy,color=parent[b]===a&&(b!=='B'||parent.A==='B')?ink:line;
    art+=seg(x+22*ux,y+22*uy,u,v,color,color===ink?3:1.5);
    art+=strokeLine([[u-9*ux+5*uy,v-9*uy-5*ux],[u,v],[u-9*ux-5*uy,v-9*uy+5*ux]],color,2.5);
    const off=a==='B'?22:0;art+=text((x+X)/2+off,(y+Y)/2+(a==='B'?5:b==='B'?21:-9),d,'accent')
   }
   for(const [k,[x,y]] of Object.entries(pos))art+=disc(x,y,22,k==='A'&&order.length===5?blush:leaf)+text(x,y+5,k,'legend');
   art+=text(230,277,'取出次序   '+order.join('  →  '),'legend');
   art+=text(230,307,'终点路径   '+(parent.A==='B'?'S  →  B  →  A  →  G':'S  →  A  →  G'),'secondary');
   return [art,stats(['到 A 的代价',g.A],['解的代价',g.G,true],['最优代价',5])]
  },[['禁止重开',()=>[4,0]],['允许重开',()=>[4,1]],['一致启发式',()=>[1,0]],['UCS',()=>[0,0]]])
};

experiments.predictivePair=c=>{
 diagram(c,'共享同一个 Bernoulli 参数时，两次未来试验的正面次数服从 Beta-Binomial。图中与直接代入后验均值得到的二项分布比较。',256,
  [['后验参数 a',1,20,2],['后验参数 b',1,20,2]],(a,b)=>{
   const n=a+b,p=a/n,v=p*(1-p)/(n+1),ind=[(1-p)**2,2*p*(1-p),p*p],full=ind.map((t,i)=>t+(i===1?-2:1)*v);
   let g=keyline(30,20,'积分消去参数',ink)+keyline(248,20,'代入均值',clay);
   g+=seg(26,208,434,208);
   for(let i=0;i<3;i++){
    const x=90+140*i;
    for(const [j,v] of [full[i],ind[i]].entries()){
     const X=x-25+50*j,Y=208-154*v;
     g+=rect(X-18,Y,36,208-Y,j?clay:ink,3)+text(X,Y-8,fmt(v),j?'accent':'')
    }
    g+=text(x,240,i+' 次正面','legend');
   }
   return [g,stats(['单次正面',fmt(p,3)],['两次正面',fmt(full[2],4),true],['协方差',fmt(v,4)])]
  },[['均匀后验',()=>[1,1]],['相同均值 · 集中',()=>[15,15]],['正面较多',()=>[6,2]]])
};

// Conditional on j correct draws, distribute k − j wrong draws over m equally
// likely wrong answers. Equal vote counts break uniformly, including the winner.
const factorial=n=>n?n*factorial(n-1):1;
const tiesCache=new Map();
function pluralityWin(k,j,m){
 const id=k+':'+j+':'+m;
 if(tiesCache.has(id))return tiesCache.get(id);
 let prob=0;
 function visit(left,bins,den,ties){
  if(!bins){
   if(!left)prob+=factorial(k-j)/(den*m**(k-j)*(ties+1));
   return
  }
  if(left>bins*j)return;
  for(let v=0;v<=Math.min(left,j);v++)visit(left-v,bins-1,den*factorial(v),ties+(v===j?1:0))
 }
 if(j>0)visit(k-j,m,1,0);
 tiesCache.set(id,prob);
 return prob
}
function votingRate(k,p,m){
 return sum(N(k+1,j=>factorial(k)/(factorial(j)*factorial(k-j))*p**j*(1-p)**(k-j)*pluralityWin(k,j,m)))
}
experiments.voteAnswer=c=>{
 diagram(c,'固定单题、独立采样。横轴为回答数，比较至少答对一次、最高票答案正确和单次答对的概率。',284,
  [['单次正确率 p',.05,.95,.4,.01,percentage],['错误答案种数',1,5,4],['采样次数 k',1,9,5,2]],(p,m,k)=>{
   const X=n=>60+46*(n-1),Y=r=>233-184*r;
   let g=keyline(13,20,'至少一次',ink)+keyline(181,20,'最高票',clay)+keyline(333,20,'单次',slate,true);
   for(const r of [0,.5,1])g+=seg(X(1),Y(r),X(9),Y(r),faint)+text(49,Y(r)+5,fmt(100*r,0)+'%','secondary','end');
   for(let n=1;n<=9;n++){
    g+=text(X(n),259,n,k===n?'accent':'secondary');
    if(n===k)g+=rect(X(n)-12,42,24,199,'#d5b87a30',4)
   }
   g+=text(449,259,'k')+seg(X(1),Y(p),X(9),Y(p),slate,2.2,'stroke-dasharray="6 5"');
   for(const [fn,col] of [[n=>1-(1-p)**n,ink],[n=>votingRate(n,p,m),clay]]){
    const pts=N(9,i=>[X(i+1),Y(fn(i+1))]);
    g+=strokeLine(pts,col,2.6);
    for(let i=0;i<9;i++)g+=disc(...pts[i],i===k-1?6.4:3.7,col)
   }
   return [g,stats(['单次',percentage(p)],['至少一次',percentage(1-(1-p)**k)],['最高票正确',fmt(100*votingRate(k,p,m),2)+'%',true])]
  },[['错误集中',()=>[.4,1,5]],['四种错误',()=>[.4,4,5]],['单次较强',()=>[.75,1,5]]])
};

experiments.normOffset=c=>{
 diagram(c,'三个特征经相同平移与正比例缩放后的归一化结果。横向表示通道，左右两根柱分别代表 LayerNorm 与 RMSNorm。',262,
  [['共同平移 b',-3,3,1,.1],['缩放 a',.5,2,1,.1]],(b,a)=>{
   const x=[b-a,b,b+a],rms=Math.sqrt(avg(x.map(v=>v*v))),sd=a*Math.sqrt(2/3),Y=v=>135-49*v;
   let s=keyline(40,20,'LayerNorm',ink)+keyline(260,20,'RMSNorm',clay);
   for(let v=-1;v<=1;v++)s+=seg(28,Y(v),443,Y(v),v?faint:line)+text(14,Y(v)+5,v,'secondary');
   for(const [i,v] of x.entries()){
    const p=91+i*142;
    for(const [j,z] of [(v-b)/sd,v/rms].entries()){
     const l=p+(j?29:-29),y=Y(z);
     s+=rect(l-18,Math.min(135,y),36,Math.abs(135-y),j?clay:ink,3)+text(l,y+(z<0?18:-9),fmt(z),j?'accent':'')
    }
    s+=text(p,253,'x'+(i+1)+' = '+fmt(v,1),'secondary')
   }
   return [s,stats(['均值 μ',fmt(b)],['标准差 σ',fmt(sd,3)],['均方根',fmt(rms,3),true])]
  },[['零均值',()=>[0,1]],['整体右移',()=>[1.5,1]],['改变尺度',()=>[0,2]]])
};

experiments.bpbCompare=c=>{
 diagram(c,'同一份 120 字节文本在两种词表下的 token 数、总信息量和每字节信息量。A 的总负对数似然固定为 180 bit。',247,
  [['B 的 token 数',20,80,36,2],['B 的 bit/token',1,6,4,.1]],(n,l)=>{
   let g=text(16,21,'同一段文本 · 120 字节','legend','start')+text(444,21,'每格一个 token','secondary','end');
   for(const [i,t] of [60,n].entries()){
    const y=48+i*44,col=i?clay:ink;
    g+=text(22,y+17,i?'B':'A','legend');
    g+=N(t,j=>rect(47+j*324/t,y,324/t-.85,22,col,.75,'opacity="'+(.45+.11*(j%5))+'"')).join('');
    g+=text(443,y+17,t,'secondary','end')
   }
   g+=text(16,153,'总负对数似然 · bit','legend','start');
   for(const [i,bits] of [180,n*l].entries()){
    const y=169+i*39;
    g+=text(22,y+17,i?'B':'A','legend')+rect(47,y,324,21,'#dce3db')+rect(47,y,324*bits/Math.max(240,n*l),21,i?clay:ink)+text(443,y+17,fmt(bits,1),'secondary','end')
   }
   return [g,stats(['A · BPB','1.50'],['B · BPB',fmt(n*l/120,3),true],['B · PPL',fmt(2**l,2)])]
  },[['切分变短',()=>[36,4]],['总量相同',()=>[36,5]],['切分不变',()=>[60,4]]])
};

experiments.totalVariance=c=>{
 diagram(c,'两组内分别取关于组均值对称的两个观测。圆点面积表示概率，虚线标记总体均值。下方将总方差拆为组内和组间两部分。',287,
  [['P(Y = 1)',.05,.95,.5,.05],['均值差 d',0,4,3,.1],['组内标准差 σ',0,1.5,1,.1]],(p,d,s)=>{
   const X=u=>130+53*u,between=d*d*p*(1-p),inside=s*s,total=inside+between;
   let g=text(12,20,'条件分布','legend','start')+text(448,20,'总体均值  '+fmt(d*p,2),'secondary','end');
   for(let t=-1;t<6;t++)g+=seg(X(t),40,X(t),155,faint)+text(X(t),176,t,'secondary');
   g+=seg(X(d*p),36,X(d*p),155,clay,2.1,'stroke-dasharray="5 5"');
   for(const i of [0,1]){
    const x=i*d,y=65+58*i,r=Math.sqrt(i?p:1-p)*16;
    g+=text(9,y+5,i?'Y=1':'Y=0','secondary','start')+seg(X(x-s),y,X(x+s),y,ink,2);
    for(const a of s?[-1,1]:[0])g+=disc(X(x+a*s),y,s?r:r*Math.sqrt(2),i?slate:ink);
    g+=seg(X(x),y-12,X(x),y+12,gold,2.5)
   }
   const w=408/(total||1);
   g+=keyline(48,215,'组内方差',ink)+keyline(258,215,'组间方差',clay);
   g+=rect(26,232,408,21,'#dde3da')+rect(26,232,w*inside,21,ink,1)+rect(26+w*inside,232,w*between,21,clay,1);
   g+=text(230,279,total?'组间占比  '+percentage(between/total):'所有样本相同','secondary');
   return [g,stats(['组内',fmt(inside,3)],['组间',fmt(between,3)],['总方差',fmt(total,3),true])]
  },[['均值重合',()=>[.5,0,1]],['组内相同',()=>[.5,3,0]],['两种来源',()=>[.5,3,1]]])
};

experiments.microbatchGrad=c=>{
 diagram(c,'比较两个 microbatch 的平均损失直接相加、各占一半与按样本占比加权得到的梯度。零点右侧代表正梯度。',263,
  [['A 的样本数',1,8,4],['B 的样本数',1,8,1],['当前权重 w',.5,2.5,1,.1]],(a,b,w)=>{
   const ga=2*w,gb=2*(w-3),g=(ga*a+gb*b)/(a+b),X=t=>268+25*t;
   let art=labelBox(10,6,210,40,'A    g = '+fmt(ga,1),leaf)+labelBox(240,6,210,40,'B    g = '+fmt(gb,1),blush);
   art+=seg(X(0),62,X(0),232,line,1.5);
   for(let t of [-5,0,5])art+=seg(X(t),232,X(t),239)+text(X(t),256,t,'secondary');
   for(const [i,v] of [ga+gb,(ga+gb)/2,g].entries()){
    const y=77+61*i;
    art+=text(8,y+6,['直接相加','等权平均','按样本数'][i],i===2?'accent':'secondary','start');
    art+=rect(Math.min(X(v),X(0)),y-10,25*Math.abs(v),20,i===2?clay:i===1?ink:slate,3);
    art+=text(X(v)+(v<0?-7:7),y+6,fmt(v,2),'',v<0?'end':'start')
   }
   return [art,stats(['样本均值梯度',fmt(g,3),true],['SGD 更新后',fmt(w-.1*g,3)])]
  },[['批次不等长',()=>[4,1,1]],['批次等长',()=>[4,4,1]],['等权时抵消',()=>[4,1,1.5]]])
};

experiments.mergeBoundary=c=>{
 const inputs=['1','2b','2a'],cols=[leaf,lavender,blush];
 const merge=guard=>{
  const route=[];let i=0,j=2;
  while(i<=j)route.push((guard&&i>0)?j--:i++);
  return route
 };
 diagram(c,'右段逆置后的两个游标。左侧只比较两端，右侧在取数前先检查左段是否已耗尽。颜色标出两个排序码相同的记录。',279,
  [['写入记录数',0,3,2]],n=>{
   let s=seg(230,17,230,260,faint),results=[];
   for(const guard of [false,true]){
    const cx=guard?344:116,x=j=>cx+(j-1)*64;
    const order=merge(guard),wrote=order.slice(0,n);
    const col=guard?ink:clay;
    s+=text(cx,22,guard?'先检查边界':'只比较两端','legend');
    for(let j=0;j<3;j++){
     const done=wrote.includes(j),h=n>0&&order[n-1]===j;
     s+=labelBox(x(j)-27,58,54,38,inputs[j],done?'#ece9e1':cols[j],done?'secondary':'legend');
     if(h)s+=rect(x(j)-27,58,54,38,'none',5,'stroke="'+col+'" stroke-width="2.3"');
     if(!j)s+=seg(x(j)+32,47,x(j)+32,105,line,1.1,'stroke-dasharray="4 4"');
     s+=labelBox(x(j)-27,173,54,38,j<n?inputs[order[j]]:'',j<n?cols[order[j]]:'#ece9e1','legend')
    }
    if(n){
     const a=x(order[n-1]),b=x(n-1);
     s+=path('M'+a+' 98C'+a+' 135 '+b+' 135 '+b+' 165',col,2.5)+path('M'+(b-5)+' 158l5 7 5 -7',col,2.3)
    }else s+=text(cx,140,'尚未写入','secondary');
    const reason=!n?'左段 1 · 右段 2':n===1?'左段已空':n===2?(guard?'按右段次序取 a':'相等取左端 b'):(guard?'保留 a → b':'颠倒为 b → a');
    s+=text(cx,253,reason,guard?'':'accent');
    results.push(wrote.map(j=>['1','2b','2a'][j]).join(' · ')||'—')
   }
   return [s,stats(['只比较两端',results[0],n>=2],['检查边界',results[1]])]
  },[['复位',()=>[0]],['上一步',a=>[a[0]-1]],['下一步',a=>[a[0]+1]]])
};

experiments.compressPath=c=>{
 const operations=[[0,1],[2,3],[4,5],[6,7],[0,2],[4,6],[0,4]];
 function state(step){
  const par=N(8,i=>i),rank=N(8,()=>0);
  function find(i){if(i!==par[i])par[i]=find(par[i]);return par[i]}
  for(let [a,b] of operations){
   a=find(a);b=find(b);if(rank[a]<rank[b])[a,b]=[b,a];
   par[b]=a;if(rank[a]===rank[b])rank[a]++
  }
  const trace=i=>{const path=[i];while(i!==par[i]){i=par[i];path.push(i)}return path};
  const paths=[];
  for(let i of [7,3,5].slice(0,step)){paths.push(trace(i));find(i)}
  return {par,rank,paths,height:Math.max(...par.map((_,i)=>trace(i).length-1)),again:trace(7).length-1,depth:i=>trace(i).length-1}
 }
 diagram(c,'八个结点按秩合并后依次执行查找。上方为当前的父指针树，下方为 parent 数组。浅橙色标出当次访问的结点。',340,
  [['完成的查找次数',0,3,1]],n=>{
   const {par,rank,paths,height,again,depth}=state(n),vis=paths[n-1]||[],prev=state(Math.max(n-1,0)).par;
   const x=i=>n===3?(i?32+66*(i-1):230):n===2?[230,30,96,162,228,228,294,377][i]:n===1?[230,37,116,116,221,221,314,401][i]:[185,47,164,164,310,267,375,375][i],y=i=>53+depth(i)*55;
   let s=text(230,18,n?'本次查找经过  '+vis.join(' → '):'按秩合并完成','legend');
   for(let i=1;i<8;i++)s+=seg(x(i),y(i),x(par[i]),y(par[i]),par[i]!==prev[i]?clay:line,par[i]!==prev[i]?3.5:2);
   for(let i=0;i<8;i++){
    const X=85+47*i;
    s+=disc(x(i),y(i),18,vis.includes(i)?blush:leaf)+text(x(i),y(i)+5,i,'legend');
    s+=text(X,274,i,'secondary')+labelBox(X-20,287,40,34,par[i],par[i]!==prev[i]?blush:leaf)
   }
   s+=text(56,274,'i','secondary','end')+text(57,309,'parent','','end');
   return [s,stats(['根的秩',rank[0]],['实际树高',height,true],['再查 7 的边数',again]),n]
  },[['初始树',()=>[0]],['find(7)',()=>[1]],['接着查 3',()=>[2]],['再查 5',()=>[3]]])
};

experiments.closureFrames=c=>{
 const labels=['调用 compose1','返回 h','调用 h(x)','计算 g(x)','返回 f(g(x))'];
 diagram(c,'上方是定义环境和闭包。下方是调用 h 时建立的局部帧与中间值。改变 x 只改变本次调用中的局部绑定。',290,
  [['求值阶段',0,4,3,1,n=>n+1],['参数 x',-5,5,-3],['函数 g',0,1,0,1,v=>v?'inc':'abs']],(i,x,v)=>{
   const g=v?'inc':'abs',gx=v?x+1:Math.abs(x),value=gx*gx;
   let s=rect(13,14,196,122,'#d8e4d9',9)+text(111,44,'compose1 · 定义环境','legend');
   s+=text(111,81,'f  →  square')+text(111,111,'g  →  '+g);
   s+=rect(264,14,183,122,'#eee2d1',9)+text(355,44,i?(v?'square_inc':'square_abs'):'局部名称 h','legend');
   s+=text(355,77,'函数 h(x)')+text(355,106,'f(g(x))','accent');
   s+=seg(264,84,213,84,ink,2)+path('M221 78l-8 6 8 6',ink,2)+text(236,70,'引用','secondary');
   if(i>=2){
    s+=seg(356,136,356,166,ink,2)+path('M350 159l6 7 6 -7',ink,2);
    s+=labelBox(295,171,151,53,'h 帧 · x = '+x,leaf);
    for(let j=0;j<Math.min(i-2,2);j++){
     const X=166-j*143;
     s+=seg(X+124,197,X+110,197,clay,2.4)+path('M'+(X+116)+' 192l-6 5 6 5',clay,2);
     s+=labelBox(X-8,171,114,53,j?'f('+gx+') = '+value:g+'('+x+') = '+gx,j?blush:lavender,'legend')
    }
   }else s+=text(230,200,i?'已返回函数，尚未调用 h':'建立形参与实参的绑定','secondary');
   s+=text(230,269,(i+1)+' / 5    '+labels[i],'accent');
   return [s,stats(['g(x)',i>=3?gx:'—'],['h(x)',i>=4?value:'—',true])]
  },[['开始',a=>[0,a[1],a[2]]],['上一步',a=>[a[0]-1]],['下一步',a=>[a[0]+1]],['比较次序',a=>[4,-3,1]]])
};

experiments.memberLifetime=c=>{
 const items=['tyre','engine','car'];
 diagram(c,'按时间从左到右阅读。着色区间标记已构造并等待析构的对象。比较正常离开作用域、成员构造抛出和封闭类构造函数体抛出三种情况。',272,
  [['抛出位置',0,2,1,1,n=>['无','engine','car'][n]]],mode=>{
   const fail=mode===0?3:mode,logs=[];
   for(let i=0;i<fail;i++)logs.push([i,'构造完成']);
   if(mode)logs.push([fail,'抛出异常']);
   for(let i=fail-1;i>=0;i--)logs.push([i,'析构开始']);
   const step=354/logs.length,X=i=>89+step*(i+.5);
   let s=text(14,21,mode?'构造中抛出 · 逆序清理':'正常构造 · 离开作用域','legend','start');
   for(let i=0;i<3;i++){
    const y=82+61*i;
    s+=text(77,y+5,items[i],'','end')+seg(89,y,443,y,faint);
    if(i<fail)s+=seg(X(i),y,X(logs.length-1-i),y,leaf,16,'stroke-linecap="round"')
   }
   for(const [j,[i,label]] of logs.entries()){
    const x=X(j),y=82+61*i,col=label==='抛出异常'?clay:label==='构造完成'?ink:slate;
    s+=text(x,51,j+1,'secondary')+seg(x,59,x,225,faint,1,'stroke-dasharray="4 5"')+disc(x,y,10,col);
    if(label==='抛出异常')s+=path('M'+(x-3)+' '+(y-3)+'l6 6m0 -6l-6 6',light,2.3)
   }
   s+=keyline(17,255,'构造完成',ink)+keyline(172,255,'抛出异常',clay)+keyline(326,255,'开始析构',slate);
   return [s,stats(['构造完成',items.slice(0,fail).join(' → ')],['析构次序',items.slice(0,fail).reverse().join(' → '),true]),mode]
  },[['正常返回',()=>[0]],['成员抛出',()=>[1]],['函数体抛出',()=>[2]]])
};

experiments.rankCenter=c=>{
 diagram(c,'对两台相机观测到的八个点做 SVD。第一行是未减均值的奇异值，第二行是逐视图中心化后的奇异值，均除以根号八。',293,
  [['视图二平移 t',0,2,1,.1],['点集半厚度 d',0,1,.7,.05],['测量扰动 ε',0,.5,0,.01]],(t,d,e)=>{
   function normalized(offset){
    const w=offset*offset+e*e,plus=(2+w+Math.sqrt(4+w*w))/2;
    return [1,d,Math.sqrt(plus),Math.sqrt(w/plus)].sort((x,y)=>y-x)
   }
   const raw=normalized(t),center=normalized(0),M=Math.max(1.8,raw[0]),rank=x=>x.filter(y=>y>1e-9).length;
   let s=text(15,22,'奇异值 / √8','legend','start')+text(444,22,'同一纵轴刻度','secondary','end');
   for(const [i,vals] of [raw,center].entries()){
    const y=138+119*i;
    s+=text(58,y-28,i?'中心化后':'原始观测','legend')+seg(113,y,449,y,line);
    for(let j=0;j<4;j++){
     const h=69*vals[j]/M,x=155+j*83;
     s+=rect(x-19,y-h,38,h,j===3?clay:i?ink:slate,3)+text(x,y-h-7,fmt(vals[j],3),j===3?'accent':'');
     if(vals[j]===0)s+=disc(x,y,4,clay);
     if(i)s+=text(x,283,'σ'+(j+1),'secondary')
    }
   }
   return [s,stats(['原始秩',rank(raw)],['中心化后秩',rank(center)],['截断误差 ‖D−D₃‖F',fmt(Math.sqrt(8)*center[3],4),true])]
  },[['无噪声',()=>[1,.7,0]],['平面',()=>[1,0,0]],['加入扰动',()=>[1,.7,.2]],['取消平移',a=>[0,a[1],a[2]]]])
};

const polarPoint=(x,y,r,a)=>[x+r*Math.cos(a),y-r*Math.sin(a)];
const arrowRad=(x,y,r,a,col,w=3)=>{
 const tip=polarPoint(x,y,r,a);
 return seg(x,y,...tip,col,w)+strokeLine([polarPoint(...tip,10,a+2.66),tip,polarPoint(...tip,10,a-2.66)],col,w)
};
experiments.eulerRank=c=>{
 diagram(c,'固定偏航为零，在 XZ 平面内比较全局 Z 轴和滚转局部 X 轴。右图标出角速度变换矩阵的最小奇异值随俯仰角的变化。',278,
  [['Pitch θ',-90,90,80,1,x=>x+'°']],deg=>{
   const a=deg*Math.PI/180,z=-Math.sin(a),det=Math.cos(a),sigma=t=>Math.sqrt(Math.max(0,1-Math.abs(Math.sin(t))));
   let s=keyline(21,19,'偏航轴',ink)+keyline(135,19,'滚转轴',clay)+text(349,19,'最小奇异值','legend');
   s+=dot(115,138,83,'none','stroke="'+faint+'" stroke-width="1.4"')+seg(20,138,210,138)+seg(115,45,115,230);
   s+=arrowRad(115,138,83,Math.PI/2,ink,5)+arrowRad(115,138,73,-a,clay,3.5)+disc(115,138,4,ink);
   s+=text(114,262,Math.abs(deg)===90?(deg>0?'反向共线':'同向共线'):'XZ 平面','legend');
   const X=t=>349+92*2*t/Math.PI,Y=x=>216-157*x;
   for(let v of [0,.5,1])s+=seg(257,Y(v),441,Y(v),faint)+text(246,Y(v)+6,v,'secondary','end');
   for(let u of [-90,0,90])s+=text(X(u*Math.PI/180),241,u+'°','secondary');
   s+=curve(181,t=>{const r=Math.PI*(t-.5);return [X(r),Y(sigma(r))]},ink,2.5)+seg(X(a),Y(sigma(a)),X(a),216,clay,1.6)+disc(X(a),Y(sigma(a)),6,clay);
   return [s,stats(['两轴内积',fmt(z,3)],['det J',fmt(det,3)],['最小奇异值',fmt(sigma(a),4),true])]
  },[['负向奇点',()=>[-90]],['正交',()=>[0]],['接近奇点',()=>[89]],['正向奇点',()=>[90]]])
};
experiments.projectedArea=c=>{
 diagram(c,'左图为入射半球的轴截面，橙色圆弧对应圆锥覆盖的球冠。右图为沿法线的正投影，投影圆盘的面积给出余弦加权的立体角。',295,
  [['圆锥半角 α',0,90,45,1,v=>v+'°']],deg=>{
   const A=deg*Math.PI/180,r=89,h=162,w=r*Math.sin(A),x=115,v=h-r*Math.cos(A);
   let s=text(115,20,'球冠 · 轴截面','legend')+text(344,20,'正投影 · 俯视','legend');
   s+=seg(x-96,h,x+96,h)+seg(x,45,x,h+6,ink,1.4,'stroke-dasharray="5 4"')+curve(101,t=>polarPoint(x,h,r,t*Math.PI),line,2.2);
   s+='<path d="M'+(x-w)+' '+v+'A89 89 0 0 1 '+(x+w)+' '+v+'Z" fill="'+blush+'" opacity=".67"/>';
   s+=curve(91,t=>polarPoint(x,h,r,Math.PI/2+A*(2*t-1)),clay,4);
   for(const X of [x-w,x+w])s+=seg(x,h,X,v,ink,1.9)+seg(X,v,X,h,line,1.3,'stroke-dasharray="4 4"');
   s+=seg(x-w,h,x+w,h,clay,3)+disc(x,h,4,ink);
   s+=dot(344,126,89,'none','stroke="'+line+'" stroke-width="1.9"')+dot(344,126,w,blush,'opacity=".78"')+seg(344,126,344+w,126,ink,2.2)+disc(344,126,4,ink);
   s+=text(x,197,'半径 sin α = '+fmt(Math.sin(A),3),'secondary');
   for(const [i,ratio] of [1-Math.cos(A),Math.sin(A)**2].entries()){
    const X=20+i*228;
    s+=rect(X,236,191,11,'#dce3db')+rect(X,236,191*ratio,11,i?clay:ink)+text(X+95,277,(i?'辐照度占比  ':'立体角占比  ')+percentage(ratio),i?'accent':'legend')
   }
   return [s,stats(['立体角 (sr)',fmt(2*Math.PI*(1-Math.cos(A)),4)],['E(α) / Lᵢ',fmt(Math.PI*Math.sin(A)**2,4),true])]
  },[['30°',()=>[30]],['45°',()=>[45]],['60°',()=>[60]],['整个半球',()=>[90]]])
};

experiments.ropePair=c=>{
 const w=Math.PI/8;
 diagram(c,'左图显示两组不同位置的单位向量。右图让二者同时逆旋转 Query 的位置角。两幅图中的夹角与点积保持相同。',272,
  [['Query 位置 i',8,32,10],['相对位置 j − i',-8,8,3]],(i,d)=>{
   const a=i*w,b=(i+d)*w+Math.PI/2,dotProduct=Math.cos(b-a);
   let s=keyline(32,19,'Query',ink)+keyline(165,19,'Key',clay)+text(444,19,'ω = π / 8','secondary','end');
   for(let v=0;v<2;v++){
    const h=117+226*v,u=v?0:a,t=v?b-a:b,origin=[h,134];
    s+=seg(h-94,134,h+94,134,faint)+seg(h,40,h,228,faint)+dot(...origin,83,'none','stroke="'+line+'" stroke-width="1.4"');
    s+=arrowRad(...origin,83,u,ink,4)+arrowRad(...origin,83,t,clay,3);
    const q=polarPoint(...origin,83*dotProduct,u);
    s+=seg(...q,...polarPoint(...origin,83,t),slate,1.7,'stroke-dasharray="5 5"')+disc(...q,4.5,slate)+disc(...origin,3.8,ink);
    if(Math.abs(1-dotProduct)<1e-8)s+=disc(...polarPoint(...origin,49,t),5,clay);
    s+=text(h,256,v?'同时逆转 iω':'i = '+i+'，j = '+(i+d),'legend')
   }
   return [s,stats(['相对旋转角',fmt(d*22.5,1)+'°'],['左图内积',fmt(dotProduct,4)],['右图内积',fmt(-Math.sin(d*w),4),true])]
  },[['整体平移',a=>[a[0]>=29?8:a[0]+4,a[1]]],['同一位置',a=>[a[0],0]],['反向平行',a=>[a[0],4]],['同向平行',a=>[a[0],-4]]])
};
experiments.counterSpeed=c=>{
 diagram(c,'十二个连续时间窗内，编码器计数差给出的速度与真实恒速的比较。每根柱上标出新增脉冲数，水平虚线是真实速度。',285,
  [['恒速 (mm/s)',10,250,60,5],['时间窗 (ms)',2,40,10,1],['初始相位 (格)',0,.9,0,.1]],(v,t,q)=>{
   const count=i=>Math.floor((Math.round(q*1000)+i*v*t)/1000),ticks=N(12,i=>count(i+1)-count(i)),total=sum(ticks);
   const M=Math.max(v,Math.max(...ticks)*1000/t),Y=y=>228-160*y/M,X=i=>67+33*i;
   let s=keyline(20,20,'计数估速',ink)+keyline(161,20,'真实速度',clay,true)+text(443,20,'mm/s','secondary','end');
   for(const h of [0,M*.5,M])s+=seg(49,Y(h),446,Y(h),faint)+text(43,Y(h)+6,fmt(h,0),'secondary','end');
   for(let i=0;i<12;i++){
    const y=Y(ticks[i]*1000/t),x=X(i);
    s+=rect(x-11,y,22,228-y,leaf,3)+seg(x-11,y,x+11,y,ink,2.3)+text(x,253,i+1,'secondary');
    const ty=Math.abs(y-10-Y(v))<12?y-29:y-9;
    s+=text(x,ty,ticks[i],'legend')
   }
   s+=seg(50,Y(v),445,Y(v),clay,2.4,'stroke-dasharray="5 4"')+text(248,280,'连续采样窗','secondary');
   return [s,stats(['速度步长',fmt(1000/t,2)],['总脉冲数',total],['全程均速',fmt(1000*total/(12*t),2),true])]
  },[['短窗口',()=>[60,5,0]],['长窗口',()=>[60,25,0]],['恰好整格',()=>[50,20,0]]])
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
