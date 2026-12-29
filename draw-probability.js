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
experiments.partBayes=c=>{
 let k=0;
 diagram(c,'四种互斥来源的先验、事件 A 的条件概率、联合概率与后验概率',268,[['P(B₁)',.1,.7,.25,.01],['P(A | B₁)',0,1,.8,.01]],(b,p)=>{
  const P=[b,(1-b)*.4,(1-b)*.32,(1-b)*.28],Q=[p,.35,.65,.15],R=P.map((x,i)=>x*Q[i]),a=sum(R);
  let x=20,g=text(20,20,'Ω','legend','start')+text(440,20,'A ∩ B'+(k+1)+' / A','legend','end');
  P.forEach((v,i)=>{const w=v*420,h=166*Q[i];
   g+=rect(x,35,w,166,i===k?'#ead9be':'#eff0e6',0)+rect(x,201-h,w,h,i===k?ink:sky,0)+seg(x,35,x,201,'#fbf7ef',2)+text(x+w/2,222,'B'+'₁₂₃₄'[i]);
   x+=w;
  });
  g+=seg(20,201,440,201)+text(20,252,'P(A | B'+(k+1)+') = '+fmt(Q[k]),'legend','start')+text(440,252,'P(B'+(k+1)+') = '+fmt(P[k],3),'legend','end');
  return [g,stats(['P(A)',fmt(a,3)],['P(A ∩ B'+(k+1)+')',fmt(R[k],3)],['后验',fmt(100*R[k]/a,1)+'%',true]),k];
 },N(4,i=>['B'+'₁₂₃₄'[i],()=>{k=i}]));
};
const probK=(n,k)=>{if(k>n||k<0)return 0;let v=1;for(let i=1;i<=Math.min(k,n-k);i++)v*= (n-i+1)/i;return v};
const probPhi=z=>{
 if(z===0)return .5;
 const x=Math.abs(z),t=1/(1+.2316419*x);
 const q=.3989422804014327*Math.exp(-x*x/2)*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));
 return z>0?1-q:q;
};
experiments.modeMass=c=>{
 let poisson=false;
 diagram(c,'比较二项分布和泊松分布的概率质量及各自的众数',238,[['参数 u 或 λ',.5,9.5,4,.1]],u=>{
  const p=u/10;
  let last=Math.exp(-u);
  const v=N(poisson?19:10,k=>poisson?(k>0?last*=u/k:last):probK(9,k)*p**k*(1-p)**(9-k));
  const top=Math.max(...v),modes=[],w=411/v.length;
  let g=seg(25,201,436,201)+text(24,20,poisson?'Poisson · λ = '+fmt(u,1):'Binomial · n = 9, p = '+fmt(p),'legend','start')+text(436,20,'P(X = k)','legend','end');
  v.forEach((y,i)=>{
   const x=25+w*(i+.5),h=152*y/top,on=top-y<1e-9;
   if(on)modes.push(i);
   g+=rect(x-.38*w,201-h,w*.76,h,on?clay:leaf,2);
   if(!poisson||i%2===0)g+=text(x,223,i);
  });
  return [g,stats(['众数',modes.join('、'),true],['最大概率',fmt(top,4)]),+poisson];
 },[['Binomial',()=>{poisson=false}],['Poisson',()=>{poisson=true}]]);
};
experiments.memExp=c=>{
 diagram(c,'生存函数上两点的高度之比仅取决于间隔 t',244,[['已经等待 s',0,3,1,.1],['继续等待 t',.1,3,1,.1],['速率 λ',.2,1.5,.6,.1]],(s,t,l)=>{
  const X=x=>36+65*x,Y=y=>203-y*164,S=x=>Math.exp(-l*x),a=S(s),b=S(s+t);
  let g=grid(36,39,390,164,65,41)+seg(36,203,426,203,ink)+text(20,44,'1')+N(7,i=>text(X(i),225,i)).join('')+(X(s+t/2)<225?text(426,21,'S(x) = P(X > x)','legend','end'):text(36,21,'S(x) = P(X > x)','legend','start'));
  g+=curve(160,u=>[X(6*u),Y(S(6*u))],ink,2.5);
  for(const [x,color] of [[s,clay],[s+t,ink]]){
   const y=Y(S(x));g+=seg(X(x),203,X(x),y,color,1.6)+seg(36,y,X(x),y,color,1,'stroke-dasharray="3 4"')+dot(X(x),y,4,color);
  }
  g+=seg(X(s),30,X(s+t),30,clay,2)+text((X(s)+X(s+t))/2,21,'t','accent');
  return [g,stats(['S(s)',fmt(a,4)],['S(s+t)',fmt(b,4)],['条件概率',fmt(b/a,4),true])];
 });
};
experiments.standardBell=c=>{
 diagram(c,'正态密度在均值左右 k 个标准差内的面积',238,[['标准差 σ',.5,2,1,.05],['区间半宽 kσ 中的 k',.1,3,1,.1]],(s,k)=>{
  const X=x=>230+33*x,Y=x=>195-84*Math.exp(-.5*(x/s)**2)/s,a=s*k;
  let g=path('M'+X(-a)+' 195'+N(121,i=>'L'+X(a*(i/60-1))+' '+Y(a*(i/60-1))).join('')+'L'+X(a)+' 195Z',ink,0,'style="fill:#c3d8c8"')+curve(241,t=>[X(t*12-6),Y(t*12-6)],ink,2.6)+seg(21,195,439,195)+text(20,20,'μ = 0','legend','start');
  g+=N(7,i=>text(X(2*i-6),219,2*i-6)).join('');
  for(let x of [-a,a])g+=seg(X(x),195,X(x),Y(x),clay,2)+dot(X(x),Y(x),3.5);
  return [g,stats(['区间','['+fmt(-a)+', '+fmt(a)+']'],['覆盖概率',fmt(100*(2*probPhi(k)-1),2)+'%',true])];
 },[1,2,3].map(x=>[x+'σ',()=>[null,x]]));
};
experiments.genInverse=c=>{
 let discrete=true;
 diagram(c,'在连续或有跳跃的分布函数上，从概率水平读取最小分位点',255,[['概率 p',.01,.99,.55,.01]],p=>{
  const X=x=>48+385*x,Y=y=>215-y*175,q=discrete?(p<=.2?.2:p<=.65?.5:.8):Math.sqrt(p),f=discrete?(p<=.2?.2:p<=.65?.65:1):p;
  let g=grid(48,40,385,175,77,35)+text(26,45,'1')+text(26,219,'0')+text(42,20,discrete?'X ∈ {0.2, 0.5, 0.8}':'F(x) = x²  ·  0 ≤ x ≤ 1','legend','start');
  if(discrete){
   const pts=[[0,0],[.2,.2],[.5,.65],[.8,1],[1,1]];
   pts.slice(0,-1).forEach(([x,y],i)=>{const [x2,y2]=pts[i+1];g+=seg(X(x),Y(y),X(x2),Y(y),ink,2.6)+dot(X(x),Y(y),3,ink);if(i<3)g+=seg(X(x2),Y(y),X(x2),Y(y2),line,1,'stroke-dasharray="3 4"')+dot(X(x2),Y(y),3.6,'#fff','stroke="'+ink+'" stroke-width="1.5"')});
  }else g+=curve(121,x=>[X(x),Y(x*x)],ink,2.5);
  g+=seg(48,Y(p),X(q),Y(p),clay,1.8)+seg(X(q),Y(f),X(q),215,clay,1.5,'stroke-dasharray="4 3"')+dot(X(q),Y(f),4,clay)+text(X(q),238,'q = '+fmt(q,3),'accent');
  return [g,stats(['F⁻¹(p)',fmt(q,3)],['F(q)',fmt(f,3),true],['超出 p',fmt(f-p,3)]),+discrete];
 },[['连续',()=>{discrete=false}],['离散',()=>{discrete=true}]]);
};
experiments.jensenVar=c=>{
 diagram(c,'抛物线上弦与曲线的竖直差等于两点分布的方差',255,[['P(X = b)',0,1,.4,.01],['左端 a',-3,0,-2,.1],['右端 b',0,3,1.5,.1]],(p,a,b)=>{
  const X=x=>230+65*x,Y=y=>218-y*21,u=a*(1-p)+b*p,v=a*a*(1-p)+b*b*p;
  let g=grid(35,29,390,189,65,21)+seg(30,218,430,218)+curve(130,t=>[X(6*t-3),Y((6*t-3)**2)],ink,2.6);
  g+=seg(X(a),Y(a*a),X(b),Y(b*b),gold,2)+seg(X(u),Y(v),X(u),Y(u*u),clay,3.5);
  for(const z of [a,b])g+=dot(X(z),Y(z*z),4,ink);
  g+=dot(X(u),Y(v),4.5,clay)+dot(X(u),Y(u*u),4.5,clay)+N(7,i=>text(X(i-3),241,i-3)).join('')+text(230,18,'φ(x) = x²','legend');
  return [g,stats(['[E(X)]²',fmt(u*u,3)],['E(X²)',fmt(v,3)],['Var(X)',fmt(v-u*u,3),true])];
 });
};
experiments.squareRoots=c=>{
 diagram(c,'标准正态密度在负根和正根之间的两份面积',240,[['阈值 y',.01,9,1,.01]],y=>{
  const a=Math.sqrt(y),X=x=>230+64*x,Y=x=>192-149*Math.exp(-.5*x*x);
  let g=seg(18,192,442,192);
  for(const [s,color] of [[-1,sky],[1,blush]]){
   g+=path('M230 192'+N(76,i=>{const x=s*a*i/75;return 'L'+X(x)+' '+Y(x)}).join('')+'L'+X(s*a)+' 192Z',line,0,'style="fill:'+color+'"')+seg(X(s*a),192,X(s*a),Y(a),s===1?clay:ink,2);
  }
  g+=curve(200,t=>[X(6.6*t-3.3),Y(6.6*t-3.3)],ink,2.4)+seg(230,43,230,192,ink,1,'stroke-dasharray="4 4"')+text(114,22,'−√y = '+fmt(-a,2),'legend')+text(346,22,'√y = '+fmt(a,2),'legend')+N(7,i=>text(X(i-3),217,i-3)).join('');
  return [g,stats(['负半轴',fmt(probPhi(a)-.5,4)],['正半轴',fmt(probPhi(a)-.5,4)],['P(X² ≤ y)',fmt(2*probPhi(a)-1,4),true])];
 });
};
experiments.spadeHand=c=>{
 let collapsed=false;
 const raw=N(6,k=>probK(13,k)*probK(39,5-k)/probK(52,5));
 diagram(c,'从五张手牌黑桃数的超几何分布得到阈值示性变量的分布',243,[['合并阈值 r',1,5,2]],r=>{
  const a=sum(raw.slice(r)),v=collapsed?[1-a,a]:raw,h=145/Math.max(...v),w=420/v.length;
  let g=seg(20,198,440,198)+text(230,18,collapsed?'Y = 1 { X ≥ '+r+' }':'X · 黑桃张数','legend');
  v.forEach((z,i)=>{const x=20+w*(i+.5),t=!collapsed?i>=r:i===1;
   g+=rect(x-.32*w,198-h*z,.64*w,h*z,t?clay:leaf,2)+text(x,222,i)+text(x,188-h*z,fmt(z,4),'legend');
  });
  return [g,stats(['P(X < r)',fmt(1-a,5)],['P(X ≥ r)',fmt(a,5),true]),+collapsed];
 },[['原分布',()=>{collapsed=false}],['合并取值',()=>{collapsed=true}]]);
};
experiments.mixedCDF=c=>{
 diagram(c,'分段变换的累积分布函数在 0 和 5 处跳跃，中间含一条斜线与两条平台',262,[['输出阈值 y',-1,6,3,.05]],y=>{
  const X=x=>34+(x+1)*56,Y=x=>209-167*x,p=y<0?0:y<1?.2:y<3?y*.2:y<5?.6:1;
  let g=grid(34,42,392,167,56,33.4)+text(20,47,'1')+text(17,114,'0.6')+text(17,180,'0.2')+N(8,i=>text(X(i-1),233,i-1)).join('')+text(230,20,'Fᵧ(y) = P(Y ≤ y)','legend');
  for(const [a,b,v,w] of [[-1,0,0,0],[0,1,.2,.2],[1,3,.2,.6],[3,5,.6,.6],[5,6,1,1]])g+=seg(X(a),Y(v),X(b),Y(w),ink,2.6);
  for(const [z,a,b] of [[0,0,.2],[5,.6,1]])g+=seg(X(z),Y(a),X(z),Y(b),line,1,'stroke-dasharray="3 5"')+dot(X(z),Y(a),4,'white','stroke="'+ink+'" stroke-width="2"')+dot(X(z),Y(b),4,ink);
  g+=seg(X(y),209,X(y),Y(p),clay,1.6)+seg(34,Y(p),X(y),Y(p),clay,1.3,'stroke-dasharray="4 4"')+dot(X(y),Y(p),4.5,clay);
  return [g,stats(['Fᵧ(y)',fmt(p),true],['P(Y = y)',fmt(y===0?.2:y===5?.4:0)])];
 },[0,1,3,5].map(x=>['y = '+x,()=>[x]]));
};
experiments.marginalGrid=c=>{
 diagram(c,'四个联合概率联动，边缘保持均匀不变',237,[['P(X=1,Y=1)',0,.5,.4,.01]],p=>{
  const v=[p,.5-p,.5-p,p];
  let g=text(65,22,'X / Y','legend')+text(158,22,'0')+text(263,22,'1')+text(377,22,'行和','legend')+text(65,219,'列和','legend');
  v.forEach((z,i)=>{const x=107+i%2*105,y=34+Math.floor(i/2)*77;
   g+=rect(x,y,102,74,i===0||i===3?sky:blush,2,'opacity="'+(.15+1.6*z)+'"')+text(x+51,y+42,fmt(z));
  });
  for(let i=0;i<2;i++)g+=text(65,76+i*77,i)+text(377,76+i*77,'0.5')+text(158+i*105,219,'0.5');
  return [g+text(377,219,'1'),stats(['Cov(X,Y)',fmt(p-.25)],['ρ',fmt(4*p-1),true],['独立性',p===.25?'独立':'不独立'])];
 },[['完全负相关',()=>[0]],['独立',()=>[.25]],['完全正相关',()=>[.5]]]);
};
experiments.corrEllipse=c=>{
 diagram(c,'标准双变量正态的等密度椭圆和给定纵坐标时的横向条件均值',295,[['相关系数 ρ',-.95,.95,.65,.05],['给定 v',-2,2,1,.05]],(r,v)=>{
  const X=x=>221+x*42,Y=y=>138-y*42;
  let g=grid(X(-3),Y(3),252,252,42,42)+seg(X(-3),Y(0),X(3),Y(0))+seg(X(0),Y(-3),X(0),Y(3))+text(X(3)+18,142,'u')+text(X(0)+12,21,'v');
  for(const q of [.5,1,1.5,2,2.5,3])g+=curve(161,t=>{const a=2*Math.PI*t,u=q*Math.cos(a);return [X(u),Y(r*u+Math.sqrt(1-r*r)*q*Math.sin(a))]},ink,1.8,'opacity="'+(1.15-.23*q)+'"');
  g+=seg(X(-3),Y(v),X(3),Y(v),clay,1.4,'stroke-dasharray="4 4"')+dot(X(r*v),Y(v),5,clay)+text(221,289,'U | V = '+fmt(v)+'   ·   条件均值','legend');
  return [g,stats(['条件均值 ρv',fmt(r*v,3),true],['条件方差',fmt(1-r*r,4)])];
 },[['负相关',()=>[-.8]],['独立',()=>[0]],['正相关',()=>[.8]]]);
};
experiments.uniformConvolve=c=>{
 diagram(c,'单位正方形内，直线 x+y=z 截取的面积以及线段水平投影',250,[['和 z',0,2,.7,.01]],z=>{
  const X=x=>38+x*169,Y=y=>201-169*y,u=Math.min(1,z),v=Math.max(z-1,0),a=z<=1?z*z/2:1-(2-z)**2/2;
  const points=z<1?[[0,0],[z,0],[0,z]]:[[0,0],[1,0],[1,z-1],[z-1,1],[0,1]];
  let g=rect(38,32,169,169,'#e8e7dc',0)+path(points.map(([x,y],i)=>(i?'L':'M')+X(x)+' '+Y(y)).join('')+'Z',ink,0,'style="fill:#c3d8c8"')+grid(38,32,169,169,42.25,42.25)+seg(X(v),Y(u),X(u),Y(v),clay,3)+seg(X(v),Y(u),X(v),209,clay,1,'stroke-dasharray="4 3"')+seg(X(u),Y(v),X(u),209,clay,1,'stroke-dasharray="4 3"')+seg(X(v),209,X(u),209,clay,4)+text(123,20,'x + y ≤ z','legend')+text(22,37,'1')+text(38,231,'0')+text(207,231,'1');
  const Z=x=>261+x*85,H=x=>201-169*x;
  g+=seg(261,201,431,201)+seg(261,201,261,32)+text(346,20,'p(z)','legend')+N(3,i=>text(Z(i),231,i)).join('')+path('M261 201L346 32L431 201',ink,2.5)+seg(Z(z),201,Z(z),H(u-v),clay,1.5)+dot(Z(z),H(u-v),4.5);
  return [g,stats(['面积 F(z)',fmt(a,4)],['水平投影 p(z)',fmt(u-v),true])];
 });
};
experiments.kthOrder=c=>{
 diagram(c,'8 个独立样本中至少 k 个不超过阈值对应的二项尾概率',248,[['次序 k',1,8,3],['F(x)',0,1,.4,.01]],(k,u)=>{
  const ps=N(9,j=>probK(8,j)*u**j*(1-u)**(8-j)),max=Math.max(...ps);
  let g=text(230,22,'8 个样本中不超过 x 的个数','legend')+seg(22,201,440,201);
  ps.forEach((p,i)=>{const x=46+i*46,h=152*p/max;g+=rect(x-17,201-h,34,h,i>=k?clay:leaf,2)+text(x,226,i)});
  return [g,stats(['阶数 k',k],['P(X₍ₖ₎ ≤ x)',fmt(sum(ps.slice(k)),5),true])];
 },[['最小值',()=>[1]],['第 4 个',()=>[4]],['最大值',()=>[8]]]);
};
experiments.whitenAxes=c=>{
 let step=0;
 diagram(c,'二元正态分布从原坐标到主轴坐标再到单位协方差，三个轮廓的马氏距离分别相同',246,[['旋转角度',-90,90,35,1,x=>x+'°'],['第一特征值',1,5,3.5,.1],['第二特征值',.2,1,.2,.1]],(a,l,m)=>{
  const t=step===0?a*Math.PI/180:0,c=Math.cos(t),s=Math.sin(t),u=step===2?1:l,v=step===2?1:m;
  let g=grid(30,19,400,200,25,25)+seg(30,119,430,119)+seg(230,19,230,219);
  for(let r of [.5,1,1.5,2])g+=curve(145,j=>{const q=j*2*Math.PI,x=r*Math.sqrt(u)*Math.cos(q),y=r*Math.sqrt(v)*Math.sin(q);return [230+22*(x*c-y*s),119-22*(x*s+y*c)]},ink,2,'opacity="'+(1.1-r*.25)+'"');
  g+=seg(230,119,230+44*Math.sqrt(u)*c,119-44*Math.sqrt(u)*s,clay,2.5)+seg(230,119,230-44*Math.sqrt(v)*s,119-44*Math.sqrt(v)*c,gold,2.5);
  return [g,stats(['Var₁',fmt(u*c*c+v*s*s)],['Var₂',fmt(v*c*c+u*s*s)],['Cov₁₂',fmt((u-v)*c*s),true]),step];
 },['原坐标','正交变换','白化'].map((x,i)=>[x,()=>{step=i}]));
};
const probBin=(n,p)=>N(n+1,i=>probK(n,i)*p**i*(1-p)**(n-i));
experiments.llnTail=c=>{
 diagram(c,'频率偏差概率和 Chebyshev 概率上界随重复试验次数的变化',240,[['成功率 p',.1,.9,.35,.05],['精度 ε',.05,.3,.1,.01],['样本量 n',5,200,80]],(p,e,n)=>{
  const T=N(200,i=>sum(probBin(i+1,p).map((v,j)=>Math.abs(j/(i+1)-p)+1e-10>=e?v:0))),B=i=>Math.min(1,p*(1-p)/((i+1)*e*e)),X=i=>35+390*i/199,Y=y=>201-160*y;
  let g=grid(35,41,390,160,97.5,40)+text(19,45,'1')+text(19,205,'0')+text(35,21,'实际偏差概率','legend','start')+text(425,21,'Chebyshev 上界','accent','end');
  g+=N(5,i=>text(X(i?i*50-1:0),224,i?i*50:1)).join('');
  for(let f of [i=>T[i],B])g+=path(T.map((_,i)=>(i?'L':'M')+X(i)+' '+Y(f(i))).join(''),f===B?clay:ink,f===B?2.2:1.6);
  g+=seg(X(n-1),41,X(n-1),201,line,1,'stroke-dasharray="4 4"')+dot(X(n-1),Y(T[n-1]),4,ink)+dot(X(n-1),Y(B(n-1)),4,clay);
  return [g,stats(['实际概率',fmt(T[n-1],5)],['上界',fmt(B(n-1),5),true])];
 });
};
experiments.binCLT=c=>{
 diagram(c,'二项计数中心化后按标准差缩放，将单位区间概率密度与标准正态曲线叠加',238,[['试验次数 n',2,160,16],['成功率 p',.1,.9,.3,.05]],(n,p)=>{
  const u=n*p,s=Math.sqrt(n*p*(1-p)),X=x=>230+49*x,Y=y=>201-340*y,v=probBin(n,p);
  let g=grid(34,31,392,170,49,34);
  v.forEach((z,i)=>{const a=X((i-u-.5)/s),b=X((i-u+.5)/s);
   if(a>=426||b<=34)return;
   g+=rect(Math.max(a,34),Y(z*s),Math.min(b,426)-Math.max(34,a),340*z*s,sky,0,'stroke="#f7f3e9" stroke-width="0.75"');
  });
  g+=seg(34,201,426,201)+curve(181,t=>[X(8*t-4),Y(Math.exp(-.5*(8*t-4)**2)/Math.sqrt(2*Math.PI))],clay,2.6)+N(9,i=>text(X(i-4),224,i-4)).join('')+text(34,19,'标准化二项分布','legend','start')+text(426,19,'标准正态密度','accent','end');
  return [g,stats(['np',fmt(u)],['标准差',fmt(s,3)],['Δz',fmt(1/s,3),true])];
 },[5,30,150].map(n=>['n = '+n,()=>[n]]));
};
experiments.varianceRisk=c=>{
 diagram(c,'三种方差估计量的均方误差分解为方差与偏差平方',239,[['样本数 n',2,40,5]],n=>{
  const m=n-1,q=[m,n,n+1].map(d=>[2*m/(d*d),(m/d-1)**2]),max=Math.max(...q.map(sum));
  let g=rect(89,8,16,12,sky)+text(112,19,'方差','legend','start')+rect(267,8,16,12,blush)+text(290,19,'偏差平方','legend','start')+seg(25,201,432,201);
  q.forEach(([x,y],i)=>{
   const z=92+138*i,a=x*140/max,b=y*140/max;
   g+=rect(z-42,201-a,84,a,sky,1)+rect(z-42,201-a-b,84,b,blush,1)+text(z,190-a-b,fmt(x+y,4),'legend')+text(z,224,['n − 1','n','n + 1'][i]);
  });
  return [g,stats(['分母 d = n − 1',fmt(sum(q[0]),4)],['d = n',fmt(sum(q[1]),4)],['d = n + 1',fmt(sum(q[2]),4),true])];
 });
};
const probInv=p=>{let a=-8,b=8;for(let i=0;i<50;i++){const m=(a+b)/2;if(probPhi(m)<p)a=m;else b=m}return (a+b)/2;};
experiments.ciCoverage=c=>{
 let seed=8301,vals=[];
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)+.5)/4294967296;
 function sample(){vals=N(32,()=>Math.sqrt(-2*Math.log(rand()))*Math.cos(2*Math.PI*rand()))}sample();
 diagram(c,'正态总体均值的三十二次区间估计和固定的总体真值，棕色为未覆盖',319,[['样本量 n',4,100,16],['置信度',.8,.99,.95,.01]],(n,p)=>{
  const z=probInv((1+p)/2),w=z/Math.sqrt(n),m=Math.max(3.2,...vals.map(t=>Math.abs(t)/2+1.3)),X=x=>230+x*200/m;
  let count=0,g=seg(230,25,230,295,clay,1.4,'stroke-dasharray="5 4"')+text(230,16,'μ = 0','accent');
  vals.forEach((t,i)=>{const x=t/Math.sqrt(n),y=35+i*8,hit=Math.abs(t)<=z;count+=+hit;
   g+=seg(X(x-w),y,X(x+w),y,hit?line:clay,1.9)+dot(X(x),y,2.6,hit?ink:clay);
  });
  g+=text(30,307,fmt(-m,1))+text(430,307,fmt(m,1))+text(230,307,'0');
  return [g,stats(['分位点',fmt(z,3)],['区间半宽',fmt(w,3)],['覆盖',count+' / 32',true])];
 },[['重新抽样',()=>{sample()}],['90%',()=>[null,.90]],['95%',()=>[null,.95]],['99%',()=>[null,.99]]]);
};
experiments.testPower=c=>{
 diagram(c,'对比原假设与右侧备择下同一临界值以右的面积，显示第一类错误、第二类错误和功效',258,[['水平 α',.01,.2,.05,.01],['备择位移 δ',.2,4,2,.05]],(a,d)=>{
  const z=probInv(1-a),b=probPhi(z-d),X=x=>28+(x+4)*34,Y=(x,m)=>213-149*Math.exp(-.5*(x-m)**2);
  let g=seg(28,213,436,213)+N(7,i=>text(X(i*2-4),238,i*2-4)).join('')+text(26,20,'H₀ · 原假设','accent','start')+text(435,20,'H₁ · 备择','legend','end');
  for(const m of [d,0])g+=path('M'+X(z)+' 213'+N(120,i=>{const x=z+(8-z)*i/119;return 'L'+X(x)+' '+Y(x,m)}).join('')+'L436 213Z',ink,0,'style="fill:'+(m?leaf:blush)+'"');
  for(const m of [d,0])g+=curve(180,t=>[X(12*t-4),Y(12*t-4,m)],m?ink:clay,2.3);
  g+=seg(X(z),43,X(z),213,line,1.7,'stroke-dasharray="4 3"')+text(X(z),36,'c = '+fmt(z,3),'legend');
  return [g,stats(['第一类错误',fmt(a)],['第二类错误',fmt(b,4)],['功效',fmt(1-b,4),true])];
 });
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
