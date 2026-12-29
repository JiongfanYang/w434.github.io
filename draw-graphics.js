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
const hsvRgb=(h,s,v)=>{
 const c=s*v,a=(h%360)/60,z=c*(1-Math.abs(a%2-1));
 return [[c,z,0],[z,c,0],[0,c,z],[0,z,c],[z,0,c],[c,0,z]][Math.floor(a)].map(t=>Math.round(255*(t+v-c)));
};
experiments.hsvWheel=c=>{
 diagram(c,'色相环和当前饱和度、明度对应的 RGB 通道数值',280,[['色相 H',0,360,166,1,v=>v+'°'],['饱和度 S',0,100,58,1,v=>v+'%'],['明度 V',0,100,72,1,v=>v+'%']],(h,s,v)=>{
  let g='',P=(a,r)=>[131+Math.cos(a*Math.PI/180)*r,138+Math.sin(a*Math.PI/180)*r];
  for(let k=0;k<180;k++)g+=seg(...P(2*k,90),...P(2*k,111),'rgb('+hsvRgb(2*k,1,1)+')',5);
  const col=hsvRgb(h,s/100,v/100),hex='#'+col.map(x=>x.toString(16).padStart(2,'0')).join('');
  g+=dot(131,138,76,hex)+dot(...P(h,101),8,'white','stroke="'+ink+'" stroke-width="3"');
  ['R','G','B'].forEach((t,j)=>{const y=70+61*j;g+=text(281,y,t)+rect(300,y-14,139,16,'#e4e4dc')+rect(300,y-14,139*col[j]/255,16,['#b86955','#539876','#4c87b2'][j])+text(300,y+22,col[j],'legend','start')});
  return [g,stats(['Hex',hex.toUpperCase(),true],['8-bit RGB',col.join(' · ')])];
 },[['红',()=>[0,100,100]],['绿',()=>[120,100,100]],['蓝',()=>[240,100,100]],['中性灰',()=>[166,0,50]]]);
};
experiments.rasterStep=c=>{
 diagram(c,'直线的像素选择，比较理想纵坐标与两个候选像素之间的判定中点',299,[['终点高度 Δy',0,8,5],['当前横坐标',0,11,0]],(h,t)=>{
  const X=x=>33+32*x,Y=y=>246-26*y,step=2*h;
  let g=grid(X(0),Y(9),384,234,32,26),y=0,d=step-12,cy,cd;
  for(let x=0;x<=12;x++){
   if(x===t){cy=y;cd=d}
   g+=rect(X(x)-14,Y(y)-11,28,22,x===t?blush:x<t?leaf:'#e9e2d3',3);
   if(d>=0){y++;d-=24}
   d+=step;
   g+=text(X(x),272,x,'legend');
  }
  g+=seg(X(0),Y(0),X(12),Y(h),ink,2.4);
  for(let z=0;z<=1;z++)g+=rect(X(t+1)-15,Y(cy+z)-12,30,24,'none',3,'stroke="'+(z===+(cd>=0)?clay:line)+'" stroke-width="2.2"');
  for(let z=0;z<9;z+=2)g+=text(11,Y(z)+5,z,'legend');
  g+=dot(X(t+1),Y(cy+.5),4,clay)+dot(X(t),Y(cy),4,ink);
  return [g,stats(['中点 y',cy+.5],['直线 y',fmt((t+1)*h/12,3)],['D',cd],['下一点','('+(t+1)+', '+(cy+ +(cd>=0))+')',true])];
 },[['上一步',([h,t])=>[h,Math.max(0,t-1)]],['下一步',([h,t])=>[h,Math.min(11,t+1)]]]);
};
experiments.edgeTest=c=>{
 const tri=[[2,1],[11,2],[6,8]],edge=([a,b],[u,v],[x,y])=>(u-a)*(y-b)-(v-b)*(x-a),D=edge(...tri);
 diagram(c,'逆时针三角形沿有向边的判别式与三个重心分量',304,[['像素 x',0,13,6],['像素 y',0,9,4]],(x,y)=>{
  const X=x=>35+30*x,Y=y=>277-28*y,p=[x,y],pcol=[ink,clay,gold];
  let g=grid(X(0),Y(9),390,252,30,28),e=tri.map((a,i)=>edge(a,tri[(i+1)%3],p)),l=N(3,i=>e[(i+1)%3]/D);
  g+='<polygon points="'+tri.map(([a,b])=>[X(a),Y(b)].join(',')).join(' ')+'" fill="#c0d8c488"/>';
  tri.forEach(([a,b],j)=>{
   let [u,v]=tri[(j+1)%3];
   g+=seg(X(a),Y(b),X(u),Y(v),pcol[j],2.8)+seg(X(a),Y(b),X(x),Y(y),line,1.5,'stroke-dasharray="4 3"')+dot(X(a),Y(b),4,pcol[j])+text(X(a)+[-16,16,0][j],Y(b)+[2,2,-15][j],'P'+j,'legend');
  });
  g+=dot(X(x),Y(y),7,e.some(z=>z<0)?clay:ink,'stroke="white" stroke-width="2"')+text(230,298,'F = ('+e.join(', ')+')','legend');
  return [g,stats(['位置',e.some(z=>z<0)?'外部':e.includes(0)?'边界':'内部',true],...l.map((z,j)=>['λ'+j,fmt(z,3)]))];
 },[['内部',()=>[6,4]],['顶点',()=>[6,8]],['外部',()=>[2,7]]]);
};

experiments.aliasFold=c=>{
 diagram(c,'采样点同时落在原始信号与折叠频率的余弦上，下面标记 Nyquist 频率',267,[['信号频率 f',1,18,9,.5],['采样频率 fₛ',4,24,12]],(f,s)=>{
  const lo=Math.abs(f-s*Math.round(f/s)),X=t=>23+414*t,Y=(t,h)=>91-51*Math.cos(2*Math.PI*h*t);
  let g=seg(20,91,441,91)+text(132,19,'原信号  '+f+' Hz','legend')+text(318,19,'折叠后  '+lo+' Hz','accent');
  g+=curve(520,t=>[X(t),Y(t,f)],ink,1.8)+curve(520,t=>[X(t),Y(t,lo)],clay,2.4,'stroke-dasharray="5 5"');
  for(let i=0;i<=s;i++)g+=dot(X(i/s),Y(i/s,f),3.5,ink);
  const P=h=>27+405*h/18;
  g+=text(230,169,'1 秒内的采样位置','legend')+rect(27,209,P(s/2)-27,18,leaf)+seg(P(0),218,P(18),218);
  g+=seg(P(s/2),195,P(s/2),232,clay)+dot(P(f),211,5,ink)+dot(P(lo),225,5,clay);
  g+=text(27,249,'0','legend')+text(P(s/2),190,'fₛ / 2','accent')+text(422,248,'18 Hz','legend');
  return [g,stats(['Nyquist 频率',s/2+' Hz'],['观测频率',lo+' Hz',true],['采样情况',s<2*f?'频率折叠':s===2*f?'边界':'足够'])];
 },[['充分采样',()=>[3,12]],['刚好两倍',()=>[6,12]],['出现折叠',()=>[9,12]]]);
};
const lerpG=(p,q,t)=>p.map((z,j)=>(1-t)*z+t*q[j]);
experiments.casteljau2=c=>{
 diagram(c,'二次贝塞尔曲线的两轮线性插值与移动切线',280,[['参数 t',0,1,.35,.01,v=>fmt(v,2)],['P₁ 横坐标',1,9,4,.25],['P₁ 高度',1,9,8,.25]],(t,u,v)=>{
  const a=[0,1],b=[u,v],d=[10,2],pt=([x,y])=>[43+37*x,246-23*y],h=lerpG(a,b,t),q=lerpG(b,d,t),s=lerpG(h,q,t);
  const C=t=>pt(lerpG(lerpG(a,b,t),lerpG(b,d,t),t));
  let g=seg(...pt(a),...pt(b),line)+seg(...pt(b),...pt(d),line)+curve(110,C,ink,2.6);
  [a,b,d].forEach((p,j)=>{const [x,y]=pt(p);g+=dot(x,y,4,ink)+text(x,y+(j===1?-14:23),'P'+j,'legend')});
  g+=seg(...pt(h),...pt(q),clay,2.3)+dot(...pt(h),5,clay)+dot(...pt(q),5,clay)+dot(...pt(s),8,ink,'stroke="white" stroke-width="2"');
  return [g,stats(...[h,q,s].map(([x,y],j)=>[['Q₀','Q₁','S'][j],fmt(x)+', '+fmt(y),j===2]))];
 },[['起点',()=>[0]],['中点',()=>[.5]],['终点',()=>[1]]]);
};
function basisG(p,t){
 const U=[...N(p+1,()=>0),...N(5-p,j=>(j+1)/(6-p)),...N(p+1,()=>1)];
 if(t===1)return [0,0,0,0,0,1];
 let b=N(U.length-1,i=>+(U[i]<=t&&t<U[i+1]));
 for(let k=1;k<=p;k++){
  b=N(b.length-1,i=>{
   let d=U[i+k]-U[i],v=U[i+k+1]-U[i+1];
   return (d?(t-U[i])*b[i]/d:0)+(v?(U[i+k+1]-t)*b[i+1]/v:0);
  });
 }
 return b;
}
experiments.splineBasis=c=>{
 diagram(c,'夹持 B 样条的控制多边形、参数点以及六个 Cox de Boor 基函数',343,[['次数 p',1,4,3],['参数 t',0,1,.35,.01,x=>fmt(x,2)],['选中基 i',0,5,2],['控制点高度',0,8,6]],(p,t,i,u)=>{
  const pts=N(6,k=>[24+82*k,162-(k===i?u:[2,7,6,2,5,1][k])*16]),evalp=s=>{
   const b=basisG(p,s);return N(2,j=>sum(b.map((w,k)=>w*pts[k][j])));
  };
  let g='';
  pts.forEach(([x,y],j)=>{
   if(j)g+=seg(...pts[j-1],x,y,line,1.3);
   g+=dot(x,y,j===i?6:4,j===i?clay:ink)+text(x,y-12,'P'+j,j===i?'accent':'legend');
  });
  g+=curve(140,evalp,ink,2.4)+dot(...evalp(t),6,clay,'stroke="white" stroke-width="2"');
  const X=u=>24+410*u,Y=w=>311-110*w,b=basisG(p,t);
  g+=grid(24,201,410,110,410/(6-p),55);
  for(let j=0;j<6;j++)if(j!==i)g+=curve(140,a=>[X(a),Y(basisG(p,a)[j])],line,1.5);
  g+=curve(140,a=>[X(a),Y(basisG(p,a)[i])],clay,2.6)+seg(X(t),188,X(t),317,ink,1.2,'stroke-dasharray="3 3"')+dot(X(t),Y(b[i]),5,clay);
  g+=text(24,335,'0','legend')+text(230,335,'参数 t','legend')+text(434,335,'1','legend');
  return [g,stats(['选中权重',fmt(b[i],4),true],['非零基数',b.filter(z=>z>1e-10).length],['权重之和',fmt(sum(b),3)])];
 });
};
experiments.ditherGrid=c=>{
 let mode=1;
 const w=45,h=15,M=[6,8,4,1,0,3,5,2,7];
 diagram(c,'同一灰度图采用阈值、有序抖动、白噪声抖动与误差扩散的二值输出',269,[['中心灰度',0,1,.45,.01,z=>fmt(z)],['水平渐变',0,1,.5,.05,z=>fmt(z)]],(v,d)=>{
  const gray=i=>clip(v+(i/(w-1)-.5)*d,0,1),m=N(h,j=>N(w,gray));
  let seed=2017,n=0,dev=0,g=text(230,20,'输入灰度','legend');
  for(let x=0;x<w;x++){
   const c=Math.round(255*gray(x));g+=rect(5+x*10,31,10.2,35,'rgb('+[c,c,c]+')',0);
  }
  g+=rect(5,91,450,150,'#fafafa',0);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   seed=(1664525*seed+1013904223)>>>0;
   let a=m[y][x],q=+(a>[.5,M[(y%3)*3+x%3]/9,seed/4294967296,.5][mode]);
   if(mode===3){for(let [dx,dy,z] of [[1,0,7],[-1,1,3],[0,1,5],[1,1,1]])if(x+dx>=0&&x+dx<w&&y+dy<h)m[y+dy][x+dx]+=(a-q)*z/16}
   if(q)n++;else g+=rect(5+x*10,91+y*10,10.12,10.12,'#222',0);
  }
  const mean=avg(N(w,gray));
  g+=text(230,263,['阈值 0.5','3 × 3 阈值矩阵','固定随机噪声','Floyd–Steinberg'][mode],'legend');
  return [g,stats(['输入均值',fmt(mean,3)],['亮点比例',fmt(n/(w*h),3),true],['均值差',fmt(n/(w*h)-mean,3)]),mode];
 },['直接量化','有序','白噪声','误差扩散'].map((s,i)=>[s,()=>{mode=i}]));
};
experiments.poissonGrid=c=>{
 let mode=0;
 const w=11,make=f=>N(w,y=>N(w,x=>f(x,y))),edge=(x,y)=>x===0||y===0||x===w-1||y===w-1,neigh=(v,x,y)=>v[y][x+1]+v[y][x-1]+v[y+1][x]+v[y-1][x];
 const source=make((x,y)=>.32*Math.exp(-((x-5)**2+(y-5)**2)/3));
 diagram(c,'固定边界下求解像素灰度的 Jacobi 迭代，比较补全与保留源梯度',261,[['迭代轮数',0,180,20],['右侧亮度',.35,1,.8,.05,v=>fmt(v)]],(n,u)=>{
  const truth=make((x,y)=>.16+(u-.16)*x/10),b=make((x,y)=>mode&&!edge(x,y)?neigh(source,x,y)-4*source[y][x]:0);
  let A=make((x,y)=>edge(x,y)?truth[y][x]:0);
  for(let i=0;i<n;i++)A=make((x,y)=>edge(x,y)?A[y][x]:(neigh(A,x,y)-b[y][x])/4);
  let r=0,g=text(129,18,'当前灰度场','legend')+text(343,18,'中央行剖面','legend');
  for(let y=0;y<w;y++)for(let x=0;x<w;x++){
   const t=Math.round(clip(A[y][x],0,1)*255);
   g+=rect(13+x*20,30+y*20,19.9,19.9,'rgb('+[t,t,t]+')',0);
   if(!edge(x,y))r=Math.max(r,Math.abs(neigh(A,x,y)-4*A[y][x]-b[y][x]));
  }
  g+=rect(13,130,220,20,'none',0,'stroke="'+clay+'" stroke-width="2"')+grid(259,46,184,188,46,47);
  const X=x=>259+x*18.4,Y=y=>234-188*y/1.03;
  for(let i=0;i<11;i++){
   if(i)g+=seg(X(i-1),Y(A[5][i-1]),X(i),Y(A[5][i]),ink,2);
   g+=dot(X(i),Y(A[5][i]),3,clay);
  }
  g+=text(351,256,'x = 0 … 10','legend');
  return [g,stats(['中心灰度',fmt(A[5][5],4),true],['最大绝对残差',r.toExponential(2)]),mode];
 },[['平滑补全',()=>{mode=0}],['保留源梯度',()=>{mode=1}],['初始',()=>[0]],['再迭代 10 轮',([a])=>[Math.min(a+10,180)]]]);
};

const meshMean=ps=>ps[0].map((_,i)=>avg(ps.map(p=>p[i]))),meshPt=(xy)=>xy.join(' '),
 meshLoop=(ps,color=ink,width=2,fill='none',extra='')=>'<path d="M'+ps.map(meshPt).join('L')+'Z" fill="'+fill+'" stroke="'+color+'" stroke-linejoin="round" stroke-width="'+width+'" '+extra+'/>',
 arrowG=(p,q,color=ink,w=2.5)=>{const a=Math.atan2(q[1]-p[1],q[0]-p[0]);return seg(...p,...q,color,w)+path([-1,0,1].map((t,i)=>(i?'L':'M')+[q[0]-Math.abs(t)*9*Math.cos(a+t*.5),q[1]-Math.abs(t)*9*Math.sin(a+t*.5)].join(' ')).join(''),color,w)};
experiments.ccInterior=c=>{
 const stages=['面点','原边中点','边点','新四边形'];
 diagram(c,'四价顶点的一轮 Catmull-Clark 细分，中心移动后原边中点与新边点随权重而改变',305,[['中心偏移 s',-.8,.8,.65,.05],['步骤',1,4,4,1,v=>stages[v-1]]],(s,k)=>{
  const v=[s,0],ring=[[0,1],[1,0],[0,-1],[-1,0]],outer=[[1,1],[1,-1],[-1,-1],[-1,1]],p=([x,y])=>[163+x*129,152-129*y];
  const F=ring.map((r,i)=>meshMean([r,v,outer[i],ring[(i+1)%4]])),mids=ring.map(r=>meshMean([v,r])),R=meshMean(mids);
  const E=ring.map((r,i)=>meshMean([v,r,F[i],F[(i+3)%4]])),nv=meshMean([meshMean(F),R,R,v]);
  let g=meshLoop(outer.map(p),line,1.5)+ring.map(t=>seg(...p(t),...p(v),line,1.4)).join('')+[...ring,...outer].map(t=>dot(...p(t),4,line)).join('');
  if(k===4)g+=F.map((f,i)=>meshLoop([nv,E[i],f,E[(i+1)%4]].map(p),ink,2,i%2?'#a0c4ca42':'#c3d8c860')).join('');
  g+=F.map(f=>dot(...p(f),5.7,ink)).join('')+dot(...p(v),5,line);
  if(k===2||k===3)g+=mids.map(r=>dot(...p(r),7,'#fffbf4','stroke="'+gold+'" stroke-width="2.8"')).join('');
  if(k>=3)g+=E.map(e=>dot(...p(e),4.6,clay)).join('');
  if(k===4)g+=dot(...p(nv),6.7,'#faf7f0','stroke="'+ink+'" stroke-width="3.5"');
  [['旧顶点',line],['面点',ink],['原边中点',gold],['边点',clay],['新顶点',ink]].forEach(([l,h],i)=>{
   let on=i<=1||(i===2&&(k===2||k===3))||(i===3&&k>=3)||(i===4&&k===4);
   g+='<g opacity="'+(on?1:.35)+'">'+dot(325,73+39*i,5,i===2||i===4?'#fff':h,'stroke="'+h+'" stroke-width="2"')+text(340,78+39*i,l,'legend','start')+'</g>';
  });
  return [g,stats(['F 的 x',fmt(meshMean(F)[0],4)],['R 的 x',fmt(R[0],4)],['新顶点 x',fmt(nv[0],4),true]),k-1];
 },stages.map((s,j)=>[s,()=>[null,j+1]]));
};
experiments.uvSpring=c=>{
 diagram(c,'单位方形四角固定，改变右上弹簧刚度后，平衡点向该角偏移',315,[['右上系数 k',.2,9,3,.1],['整体倍数',1,5,1]],(k,m)=>{
  const corners=[[0,0],[1,0],[1,1],[0,1]],W=[m,m,k*m,m],pt=([x,y])=>[101+258*x,286-258*y],q=[0,1].map(j=>sum(corners.map((v,i)=>v[j]*W[i]))/sum(W)),r=pt(q);
  let g=grid(101,28,258,258,64.5,64.5)+meshLoop(corners.map(pt),ink,1.5);
  corners.forEach((a,i)=>{
   const b=pt(a),dx=r[0]-b[0],dy=r[1]-b[1],len=Math.hypot(dx,dy),z=Math.min(6,len*.055);
   g+=path(N(17,j=>{let t=j/16,h=j>1&&j<15?(j%2?1:-1)*z:0;return (j?'L':'M')+[b[0]+dx*t+dy/len*h,b[1]+dy*t-dx/len*h].join(' ')}).join(''),i===2?clay:line,1.8+Math.sqrt(W[i])*.45);
   g+=dot(...b,5,ink)+text(b[0]+(a[0]?29:-29),b[1]+5,fmt(W[i],1),'legend');
  });
  g+=seg(r[0],r[1],101,r[1],ink,1.5,'stroke-dasharray="4 5"')+seg(...r,r[0],286,ink,1.5,'stroke-dasharray="4 5"')+dot(...r,8,clay,'stroke="white" stroke-width="2"');
  return [g,stats(['右上权重',fmt(W[2]/sum(W),3)],['u',fmt(q[0],3),true],['v',fmt(q[1],3),true])];
 },[['均匀弹簧',()=>[1,1]],['加强右上角',()=>[6,1]]]);
};
experiments.faceGradient=c=>{
 diagram(c,'三角形顶点的线性插值等值线及垂直的最速上升方向',277,[['fⱼ',-4,4,3,.25],['fₖ',-4,4,-1,.25]],(x,y)=>{
  const points=[[56,225],[404,225],[56,51]],z=[0,x,y],dx=x/2,dy=y,len=Math.hypot(dx,dy);
  let g=meshLoop(points,ink,1.8,'#c3d8c84a');
  for(let level=-4;level<=4.001;level+=.25){
   const p=[];
   for(let i=0;i<3;i++){
    const j=(i+1)%3,a=z[i],b=z[j];
    if((a<=level&&b>level)||(b<=level&&a>level))p.push(lerpG(points[i],points[j],(level-a)/(b-a)));
   }
   if(p.length===2)g+=seg(...p[0],...p[1],level===0?ink:level>0?gold:line,Number.isInteger(level)?2.2:1.05);
  }
  points.forEach((p,i)=>{g+=dot(...p,5,ink)+text(p[0],p[1]+(i===2?-17:29),['i','j','k'][i]+'  '+fmt(z[i],2),'legend')});
  g+=dot(145,162,4,clay);
  if(len)g+=arrowG([145,162],[145+55*dx/len,162-55*dy/len],clay,3);
  g+=text(422,45,len?'箭头 · ∇f':'常数场','legend','end');
  return [g,stats(['∂f / ∂x',fmt(dx,3)],['∂f / ∂y',fmt(dy,3)],['‖∇f‖',fmt(len,3),true])];
 },[['水平梯度',()=>[4,0]],['常数场',()=>[0,0]],['斜向梯度',()=>[3,-1]]]);
};
experiments.cotEdge=c=>{
 diagram(c,'共边两侧的对角之和与离散余切权重的关系',330,[['上方对角 α',45,135,72,1,v=>v+'°'],['下方对角 β',45,135,88,1,v=>v+'°']],(a,b)=>{
  const rad=Math.PI/180,half=51,l=[230-half,165],r=[230+half,165],h=a=>half/Math.tan(rad*a/2),u=[230,165-h(a)],d=[230,165+h(b)];
  let w=(1/Math.tan(a*rad)+1/Math.tan(b*rad))/2; if(Math.abs(w)<1e-10)w=0;
  let g=meshLoop([u,r,d,l],ink,2,'#c3d8c844')+seg(...l,...r,w>0?ink:w<0?clay:gold,4.2);
  g+=curve(31,t=>[230+17*Math.sin((t-.5)*a*rad),u[1]+17*Math.cos((t-.5)*a*rad)],gold,2.5);
  g+=curve(31,t=>[230+17*Math.sin((t-.5)*b*rad),d[1]-17*Math.cos((t-.5)*b*rad)],gold,2.5);
  g+=text(230,u[1]-15,'α = '+a+'°')+text(230,d[1]+26,'β = '+b+'°')+text(157,170,'i')+text(303,170,'j');
  if(w<=0)g+=seg(...u,...d,clay,1.8,'stroke-dasharray="5 4"');
  g+=[u,r,d,l].map(v=>dot(...v,4.5,ink)).join('');
  return [g,stats(['对角和',(a+b)+'°'],['边权 w',fmt(w,4),true],['局部 Delaunay',w<0?'不满足':w===0?'共圆':'满足'])];
 },[['正权',()=>[60,80]],['共圆',()=>[75,105]],['负权',()=>[95,115]]]);
};
experiments.smoothLine=c=>{
 const init=N(25,i=>.53*Math.sin(Math.PI*i/12)+(i&&i<24?.22*(i%2?1:-1):0));
 diagram(c,'固定两端的网格剖面，比较显式 Euler 步长与高频扰动的衰减',263,[['τ',0,1.15,.5,.05],['迭代次数',0,18,3]],(t,n)=>{
  let y=init;
  for(let i=0;i<n;i++)y=y.map((v,j,a)=>!j||j===a.length-1?v:v+t*((a[j+1]+a[j-1])/2-v));
  const s=Math.max(1,...y.map(Math.abs)),X=i=>26+17*i,Y=v=>119-v*90/s,p=(v,i)=>[X(i),Y(v)].join(' ');
  let g=grid(26,29,408,180,34,45)+path('M'+init.map(p).join('L'),line,1.7,'stroke-dasharray="4 4"')+path('M'+y.map(p).join('L'),ink,2.5);
  g+=y.map((v,i)=>dot(X(i),Y(v),i===0||i===24?5:3.4,i===0||i===24?clay:ink)).join('')+text(29,245,'虚线 · 初始剖面','legend','start')+text(431,245,'纵轴 ±'+fmt(s,2),'legend','end');
  return [g,stats(['1 − 2τ',fmt(1-2*t,2)],['y₅',fmt(y[5],4)],['最大幅值',fmt(Math.max(...y.map(Math.abs)),4),true])];
 },[['初值',()=>[.5,0]],['一步平滑',()=>[.5,1]],['高频放大',()=>[1.15,12]]]);
};

experiments.transformOrder=c=>{
 diagram(c,'对同一点先平移后旋转或先旋转后平移，标出两次变换的中间位置与终点',309,[['旋转角',-180,180,90,5,v=>v+'°'],['横向平移',-1.3,1.3,1,.1]],(a,d)=>{
  const r=a*Math.PI/180,e=[Math.cos(r),Math.sin(r)],P=([x,y])=>[230+51*x,139-51*y],x=[1,0],y=[1+d,0],u=e.map(t=>t*(1+d)),v=[e[0]+d,e[1]];
  let g=grid(26,37,408,204,51,51)+seg(26,139,434,139)+seg(230,17,230,260);
  [[y,u,ink],[e,v,clay]].forEach(([q,last,h],i)=>{
   g+=i?curve(90,t=>P([Math.cos(t*r),Math.sin(t*r)]),h,2.3,'stroke-dasharray="5 4"'):seg(...P(x),...P(q),h,2.7,'stroke-dasharray="5 4"');
   g+=i?seg(...P(q),...P(last),h,2.7):curve(90,t=>P([(1+d)*Math.cos(t*r),(1+d)*Math.sin(t*r)]),h,2.6);
   g+=dot(...P(q),4,h)+dot(...P(last),i?5.2:8,h);
  });
  g+=dot(...P(x),4,gold)+dot(54,283,5,ink)+text(69,288,'先平移再旋转','legend','start')+dot(248,283,5,clay)+text(263,288,'先旋转再平移','legend','start');
  return [g,stats(['RT',u.map(x=>fmt(x,2)).join(' , ')],['TR',v.map(x=>fmt(x,2)).join(' , ')],['间距',fmt(Math.hypot(u[0]-v[0],u[1]-v[1]),3),true])];
 },[['90°',()=>[90,1]],['180°',()=>[180,1]],['无平移',()=>[90,0]]]);
};
experiments.elbowChain=c=>{
 diagram(c,'平面铰接模型，肩、肘与手腕按局部关节角逐级计算',324,[['肩角 θ',-60,150,22,1,v=>v+'°'],['肘角 φ',-130,130,64,1,v=>v+'°']],(a,b)=>{
  const R=a=>a*Math.PI/180,tip=(p,d,a)=>[p[0]+d*Math.cos(R(a)),p[1]+d*Math.sin(R(a))],S=[0,0],E=tip(S,2,a),W=tip(E,1.5,a+b),P=([x,y])=>[230+40*x,162-40*y];
  let g=grid(30,42,400,240,40,40)+seg(29,162,431,162,line)+seg(230,15,230,310,line);
  g+=dot(...P(S),140,'none','stroke="'+line+'" stroke-dasharray="5 6"')+dot(...P(E),60,'none','stroke="'+gold+'" stroke-dasharray="5 6"');
  g+=seg(...P(E),...P(tip(E,1.65,a)),line,1.8,'stroke-dasharray="5 5"')+seg(...P(S),...P(E),ink,11)+seg(...P(E),...P(W),clay,9);
  if(a)g+=curve(45,t=>P(tip(S,.6,a*t)),gold,2.6);
  if(b)g+=curve(45,t=>P(tip(E,.5,a+b*t)),gold,2.6);
  [S,E,W].forEach((p,i)=>{g+=dot(...P(p),6,'#fffaf4','stroke="'+(i===2?clay:ink)+'" stroke-width="3"')});
  g+=text(31,22,'肩 S','legend','start')+text(31,46,'肘 E','legend','start')+text(31,70,'腕 W','legend','start')+text(244,184,'S')+text(P(E)[0]+(E[0]>0?15:-15),P(E)[1]+19,'E')+text(P(W)[0]+(W[0]>0?18:-18),P(W)[1]-8,'W');
  return [g,stats(['腕 x',fmt(W[0],3)],['腕 y',fmt(W[1],3)],['肩腕距离',fmt(Math.hypot(...W),3),true])];
 },[['伸直',()=>[25,0]],['屈肘',()=>[25,90]],['肩部旋转',()=>[85,90]]]);
};
experiments.depthNdc=c=>{
 diagram(c,'透视和正交投影的深度分配。透视曲线在近裁剪平面处斜率更大',274,[['观察深度 z',1,10,3,.05]],z=>{
  const X=x=>49+42*(x-1),Y=y=>130-98*y,f=x=>11/9-20/(9*x),L=x=>(2*x-11)/9;
  let g=grid(49,32,378,196,42,49)+seg(49,32,49,228)+seg(49,228,427,228);
  g+=curve(151,t=>[X(1+9*t),Y(f(1+9*t))],ink,3)+seg(49,228,427,32,clay,2,'stroke-dasharray="6 4"');
  g+=seg(X(z),32,X(z),228,gold,1.8)+dot(X(z),Y(f(z)),5.3,ink)+dot(X(z),Y(L(z)),5.3,clay);
  g+=N(10,i=>text(X(i+1),251,i+1,'legend')).join('')+[-1,0,1].map(y=>text(37,Y(y)+5,y,'legend','end')).join('');
  g+=text(51,19,'NDC','legend','start')+text(260,207,'虚线 · 正交','legend')+text(169,55,'透视','legend')+text(441,251,'z','legend');
  return [g,stats(['透视 z',fmt(f(z),4),true],['正交 z',fmt(L(z),4)],['透视斜率',fmt(20/(9*z*z),4)])];
 },[['近面',()=>[1]],['中点',()=>[5.5]],['远面',()=>[10]]]);
};
const cloudG=()=>{
 const q=[[0,0],[.75,.2],[1,1.15],[1.37,.59],[2.2,.33],[2.65,1.05],[3.12,1.7],[3.38,.71],[3.27,-.45],[2.45,-.8],[1.84,-.7],[.84,-.46]];
 const center=meshMean(q);return q.map(p=>p.map((x,i)=>x-center[i]));
};
experiments.alignCloud=c=>{
 const target=cloudG(),rotate=([x,y],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)],dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
 const closest=p=>target.reduce((q,r)=>dist(p,r)<dist(p,q)?r:q);
 diagram(c,'点云刚性配准，圆点是固定点集，菱形是变换后的点，两点之间的线段表示最近邻',318,[['初始角',-150,150,25,1,v=>v+'°'],['迭代次数',0,12,0]],(a,n)=>{
  let p=target.map(x=>rotate(x,a*Math.PI/180)),q=p.map(closest);
  for(let k=0;k<n;k++){
   const u=meshMean(p),v=meshMean(q);
   let dx=0,dy=0;
   p.forEach(([x,y],i)=>{x-=u[0];y-=u[1];let X=q[i][0]-v[0],Y=q[i][1]-v[1];dx+=x*X+y*Y;dy+=x*Y-y*X});
   const angle=Math.atan2(dy,dx);
   p=p.map(([x,y])=>rotate([x-u[0],y-u[1]],angle).map((z,j)=>z+v[j]));q=p.map(closest);
  }
  const size=Math.max(2.1,...p.flatMap(([x,y])=>[Math.abs(y),Math.abs(x)*.62])),s=121/size,P=([x,y])=>[230+s*x,141-s*y];
  let g=grid(40,20,380,240,38,40);
  p.forEach((x,i)=>g+=seg(...P(x),...P(q[i]),line,1.8,'stroke-dasharray="4 3"'));
  target.forEach(x=>g+=dot(...P(x),5,ink));
  p.forEach(t=>{let [x,y]=P(t);g+=meshLoop([[x-8,y],[x,y+8],[x+8,y],[x,y-8]],clay,2)});
  g+=dot(88,290,5,ink)+text(103,295,'目标点','legend','start')+meshLoop([[230,290],[238,298],[246,290],[238,282]],clay,2)+text(256,295,'源点变换后','legend','start');
  return [g,stats(['匹配点对',p.length],['不同目标点',new Set(q).size],['RMSE',fmt(Math.sqrt(avg(p.map((v,i)=>dist(v,q[i])**2))),4),true])];
 },[['小角度',()=>[12,0]],['大角度',()=>[87,0]],['迭代一步',([a,n])=>[a,Math.min(12,n+1)]]]);
};
experiments.cubeIso=c=>{
 const pts=N(8,i=>[i&1,i>>1&1,i>>2&1]),edges=[[0,1],[2,3],[4,5],[6,7],[0,2],[4,6],[1,3],[5,7],[0,4],[1,5],[2,6],[3,7]];
 const P=([x,y,z])=>[167-91*x+214*y,215+71*x-179*z],values=pts.map(sum);
 diagram(c,'平面截过单位体素，根据顶点状态求交边，对每条交边线性插值后生成三角形',323,[['等值 v*',.05,2.95,1.35,.1]],t=>{
  const bits=values.map(x=>+(x>=t)),status=edges.map(([i,j])=>+(bits[i]===bits[j])),ps=[];
  let g='';
  edges.forEach(([i,j],k)=>{
   g+=seg(...P(pts[i]),...P(pts[j]),status[k]?line:ink,status[k]?1.55:2.6,i===0?'stroke-dasharray="6 4"':'');
   if(!status[k])ps.push(lerpG(pts[i],pts[j],(t-values[i])/(values[j]-values[i])));
  });
  const mid=meshMean(ps),angle=([x,y,z])=>Math.atan2((x+y-2*z)/Math.sqrt(3),x-y);
  ps.sort((a,b)=>angle(a.map((v,j)=>v-mid[j]))-angle(b.map((v,j)=>v-mid[j])));
  for(let i=1;i<ps.length-1;i++)g+=meshLoop([ps[0],ps[i],ps[i+1]].map(P),clay,1.6,i%2?'#f0ca92ab':'#efb198ab');
  ps.forEach(v=>g+=dot(...P(v),5,clay,'stroke="white" stroke-width="1.4"'));
  pts.forEach((p,i)=>{let [x,y]=P(p);g+=dot(x,y,5,bits[i]?ink:'#fff','stroke="'+ink+'" stroke-width="2"')+text(x+((i&2)?16:-16),y+(i&4?-8:19),'v'+i,'legend')});
  return [g,stats(['v₇ … v₀',[...bits].reverse().join('')],['e₁₁ … e₀',[...status].reverse().join('')],['交点',ps.length],['三角形',ps.length-2,true])];
 },[['下角',()=>[.45]],['中部',()=>[1.45]],['上角',()=>[2.55]]]);
};
experiments.planeConsensus=c=>{
 diagram(c,'不同内点比例对应抽到至少一个全内点样本的累计概率',265,[['内点占比 w',10,95,30,1,x=>x+'%'],['置信度 p',80,99.9,99,.1,x=>x+'%'],['样本点数 s',2,5,3]],(w,p,s)=>{
  const u=(w/100)**s,l=Math.log1p(-u),v=p/100,K=Math.ceil(Math.log1p(-v)/l),limit=Math.max(10,Math.ceil(K*1.4)),X=x=>44+384*x/limit,Y=y=>217-177*y;
  let g=grid(44,40,384,177,64,44.25)+curve(151,x=>[X(limit*x),Y(-Math.expm1(l*limit*x))],ink,2.8);
  g+=seg(44,Y(v),428,Y(v),gold,2,'stroke-dasharray="5 4"')+seg(X(K),Y(v),X(K),217,clay,1.5)+dot(X(K),Y(-Math.expm1(K*l)),5.5,clay);
  g+=text(43,24,'成功概率','legend','start')+text(427,24,'K = '+K,'legend','end')+text(33,45,'1','legend','end')+text(33,221,'0','legend','end')+text(44,242,'0','legend')+text(432,242,limit+' 次','legend','end');
  return [g,stats(['单次成功',fmt(100*u,4)+'%'],['最少次数',K,true],['累计成功',fmt(-Math.expm1(K*l)*100,3)+'%'])];
 },[['墙面 · 30%',()=>[30,99,3]],['40%',()=>[40,99,3]]]);
};

experiments.glossCompare=c=>{
 let equal=false;
 diagram(c,'高光随视线角度变化的 Phong 与 Blinn 曲线，光源和理想反射方向固定',287,[['视线角',-85,85,20,1,x=>x+'°'],['Phong 指数',1,80,12]],(v,p)=>{
  const r=Math.PI/180,b=equal?4*p:p,X=x=>29+(x+90)*402/180,Y=y=>251-130*y,f=x=>Math.max(0,Math.cos((x-35)*r))**p,h=x=>Math.cos((x-35)*r/2)**b;
  const ray=(a,d)=>[225+Math.sin(a*r)*d,101-Math.cos(a*r)*d];
  let g=seg(89,101,374,101,line,2)+seg(225,101,225,17,line,1.5,'stroke-dasharray="5 5"')+arrowG([225,101],ray(-35,88),gold)+arrowG([225,101],ray(35,88),ink)+arrowG([225,101],ray(v,78),clay);
  g+=text(154,24,'l')+text(295,24,'r')+text(323,44,'v = '+v+'°','legend','start');
  g+=grid(29,121,402,130,67,32.5)+curve(241,t=>[X(180*t-90),Y(f(180*t-90))],ink,2.7)+curve(241,t=>[X(180*t-90),Y(h(180*t-90))],clay,2.3,'stroke-dasharray="5 4"');
  g+=seg(X(v),117,X(v),254,line,1.8)+dot(X(v),Y(f(v)),5,ink)+dot(X(v),Y(h(v)),3.8,clay);
  g+=N(7,i=>text(29+67*i,274,(i*30-90)+'°','legend')).join('');
  g+=seg(48,140,73,140,ink,2.8)+text(83,145,'Phong','legend','start')+seg(48,165,73,165,clay,2.8,'stroke-dasharray="5 4"')+text(83,170,'Blinn','legend','start');
  return [g,stats(['Phong',fmt(f(v),4)],['Blinn',fmt(h(v),4),true],['Blinn 指数',b]),+equal];
 },[['同指数',()=>{equal=false}],['Blinn 取 4p',()=>{equal=true}],['镜面方向',()=>[35]]]);
};
experiments.correctedZ=c=>{
 diagram(c,'近面上的采样点反投影到原线段，与直接在线段上使用屏幕参数的结果比较',307,[['远端深度',2,9,8,.25],['屏幕参数 t',0,1,.5,.01,t=>fmt(t,2)]],(b,t)=>{
  const a=2,z=1/((1-t)/a+t/b),lin=(1-t)*a+t*b,s=t*z/b,O=[27,145],P=([z,x])=>[27+44*z,145-21*x],A=[a,a*.64],B=[b,-b*.64],q=[1,.64*(1-2*t)],ep=lerpG(A,B,s),naive=lerpG(A,B,t);
  let g=seg(...O,434,145,line,1.3,'stroke-dasharray="5 5"')+seg(...P([1,2.7]),...P([1,-2.7]),gold,2.6);
  for(let e of [A,B])g+=seg(...O,...P(e),line,1.6)+dot(...P(e),4.5,ink);
  g+=seg(...P(A),...P(B),ink,2.6)+seg(...O,...P(ep),clay,2.6)+dot(...O,5,ink)+dot(...P(q),4.4,clay)+dot(...P(naive),7.5,'#fff','stroke="'+ink+'" stroke-width="2.8"')+dot(...P(ep),5,clay);
  g+=text(71,72,'近面','legend')+text(27,176,'O')+text(112,97,'A')+text(P(B)[0]+17,P(B)[1]+4,'B')+dot(65,279,5,clay)+text(79,284,'实际交点','legend','start')+dot(226,279,6,'#fff','stroke="'+ink+'" stroke-width="2"')+text(240,284,'未经矫正','legend','start');
  return [g,stats(['空间权重 λᵦ',fmt(s,4)],['直接平均',fmt(lin,3)],['真实深度',fmt(z,3),true])];
 },[['中点',()=>[8,.5]],['同深度',()=>[2,.5]],['远端',()=>[8,1]]]);
};
experiments.shadeRate=c=>{
 diagram(c,'线性插值颜色的 Gouraud 曲线和先插值法向再计算的 Phong 曲线',283,[['端点角 θ',5,78,34,1,x=>x+'°'],['指数 p',1,64,15],['插值 t',0,1,.5,.01]],(a,p,t)=>{
  const r=a*Math.PI/180,y=Math.cos(r),x=Math.sin(r),X=t=>59+338*t,Y=x=>241-121*x,ph=t=>(y/Math.hypot(x*(2*t-1),y))**p,go=y**p;
  let g=seg(58,84,397,84,ink,1.5);
  for(let i=0;i<7;i++){const t=i/6,m=Math.hypot(x*(2*t-1),y);g+=arrowG([X(t),84],[X(t)+48*x*(2*t-1)/m,84-48*y/m],i===3?clay:ink,1.9)}
  g+=grid(59,120,338,121,84.5,60.5)+curve(220,v=>[X(v),Y(ph(v))],ink,2.7)+seg(X(0),Y(go),X(1),Y(go),clay,2.6,'stroke-dasharray="6 4"');
  g+=seg(X(t),107,X(t),241,line,1.5)+dot(X(t),Y(ph(t)),5.6,ink)+dot(X(t),Y(go),4.8,clay)+text(43,125,'1')+text(43,245,'0')+text(59,265,'0')+text(228,265,'t = 0.5','legend')+text(397,265,'1');
  return [g,stats(['Gouraud',fmt(go,4)],['Phong',fmt(ph(t),4),true],['高光差',fmt(ph(t)-go,4)])];
 },[['端点',()=>[null,null,0]],['中心',()=>[null,null,.5]],['窄高光',()=>[32,56,.5]]]);
};
experiments.deferredCost=c=>{
 const presets=[[1280,720],[1920,1080],[2560,1440],[3840,2160]];
 diagram(c,'全屏重叠层在前向和延迟渲染中的照明求值次数与缓冲开销',230,[['分辨率',0,3,1,1,i=>presets[i][1]+'p'],['重叠层 L',1,12,4],['每像素字节',8,32,16,4]],(a,L,B)=>{
  const [w,h]=presets[a],n=w*h;let g=text(230,27,w+' × '+h,'legend');
  [L,1].forEach((m,j)=>{
   g+=text(33,63+86*j,j?'Deferred':'Forward','legend','start')+text(426,63+86*j,fmt(m*n/1e6,3)+' M','legend','end');
   g+=rect(33,76+86*j,394,31,'#e9e8df')+N(m,i=>rect(33+i*394/L,76+86*j,394/L-2,31,j?ink:clay,2)).join('');
  });
  return [g,stats(['前向光照',n*L],['延迟光照',n],['缓冲 MiB',fmt(n*B/1048576,2),true])];
 });
};
experiments.texelMix=c=>{
 const colors=[[45,105,97],[231,185,125],[168,85,69],[151,171,203]],rgb=z=>'rgb('+z.join(',')+')';
 diagram(c,'四个像素的双线性插值，矩形面积对应对角方向顶点的权重',290,[['水平 s',0,1,.25,.01],['向下 t',0,1,.5,.01]],(s,t)=>{
  const X=45,Y=41,w=206,a=s*w,b=t*w,wt=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t],C=N(3,j=>Math.round(sum(colors.map((k,i)=>k[j]*wt[i]))));
  let g=rect(X,Y,a,b,rgb(colors[2]),0)+rect(X+a,Y,w-a,b,rgb(colors[3]),0)+rect(X+a,Y+b,w-a,w-b,rgb(colors[0]),0)+rect(X,Y+b,a,w-b,rgb(colors[1]),0);
  g+=seg(X+a,Y,X+a,Y+w,'#fff',1.8)+seg(X,Y+b,X+w,Y+b,'#fff',1.8);
  [[X,Y],[X+w,Y],[X+w,Y+w],[X,Y+w]].forEach(([x,y],j)=>{
   g+=dot(x,y,10,rgb(colors[j]),'stroke="white" stroke-width="2"')+text(x,y+(y===Y?-18:30),'c'+j);
  });
  g+=dot(X+a,Y+b,6,'#fff','stroke="'+ink+'" stroke-width="2"')+text(358,65,'混合结果','legend')+rect(296,86,124,110,rgb(C),6)+text(358,224,C.join(' · '),'legend');
  return [g,stats(...wt.map((v,i)=>['c'+i,fmt(v,4),i===wt.indexOf(Math.max(...wt))]))];
 },[['左上',()=>[0,0]],['中心',()=>[.5,.5]],['右上',()=>[1,0]],['右下',()=>[1,1]]]);
};
experiments.textureFoot=c=>{
 diagram(c,'倾斜椭圆的真实足迹与轴向矩形和外接正方形滤波范围对比',304,[['长轴长度',1,16,12,1],['旋转角',0,90,25,1,v=>v+'°']],(len,a)=>{
  const c=Math.cos(a*Math.PI/180),s=Math.sin(a*Math.PI/180),w=Math.hypot(len*c,s),h=Math.hypot(len*s,c),m=Math.max(w,h),u=14;
  let g=grid(17,19,238,266,14,14);
  g+=rect(136-m*u/2,152-m*u/2,m*u,m*u,'#ecc9a948',0,'stroke="'+clay+'" stroke-width="1.8" stroke-dasharray="5 4"');
  g+=rect(136-w*u/2,152-h*u/2,w*u,h*u,'#99bab942',0,'stroke="'+ink+'" stroke-width="1.6"');
  g+='<ellipse cx="136" cy="152" rx="'+len*u/2+'" ry="'+u/2+'" fill="'+gold+'" transform="rotate('+(-a)+' 136 152)"/>';
  [[clay,'正方形',m*m],[ink,'轴向矩形',w*h],[gold,'椭圆',Math.PI*len/4]].forEach(([col,k,area],j)=>{
   g+=rect(282,56+71*j,14,14,col)+text(307,69+71*j,k,'legend','start')+text(307,94+71*j,fmt(area,2)+' texel²','legend','start');
  });
  return [g,stats(['覆盖宽度',fmt(w,3)],['覆盖高度',fmt(h,3)],['矩形 / 椭圆',fmt(w*h*4/(Math.PI*len),3),true])];
 },[['水平',()=>[12,0]],['对角线',()=>[12,45]],['竖直',()=>[12,90]]]);
};

experiments.rayBall=c=>{
 diagram(c,'射线与球体的剖面，区分直线交点和非负参数的射线交点',292,[['起点 x₀',-4,4,-3,.1],['高度 h',-2.5,2.5,1,.1]],(x,h)=>{
  const X=x=>226+44*x,Y=y=>132-44*y,d=4-h*h,r=Math.sqrt(Math.max(0,d)),roots=d<0?[]:d===0?[-x]:[-x-r,-x+r],hit=roots.filter(t=>t>=-1e-10);
  let g=grid(50,22,352,220,44,22)+dot(226,132,88,'#9fbfba4f','stroke="'+ink+'" stroke-width="2.1"')+dot(226,132,3,ink);
  g+=seg(24,Y(h),X(x),Y(h),line,1.4,'stroke-dasharray="6 5"')+arrowG([X(x),Y(h)],[434,Y(h)],clay,2.5)+dot(X(x),Y(h),5,clay);
  roots.forEach(t=>g+=dot(X(x+t),Y(h),7,t>=-1e-10?ink:'#fff','stroke="'+ink+'" stroke-width="2.1"'));
  g+=text(230,274,hit.length?'最近交点 t = '+fmt(Math.max(0,hit[0]),3):'射线未命中','legend');
  return [g,stats(['Δ',fmt(4*d,2)],['直线交点',roots.length],['射线交点',hit.length,true])];
 },[['相割',()=>[-3,1]],['相切',()=>[-3,2]],['球内',()=>[0,1]],['背向',()=>[3,1]]]);
};
experiments.boxSlabs=c=>{
 diagram(c,'二维包围盒两轴对应的参数区间和交集，处理与边平行的射线',317,[['原点高度 y₀',0,4,.5,.1],['斜率 m',-.7,.7,.35,.05]],(a,b)=>{
  const X=t=>69+43*t,Y=y=>172-35*y,inv=b?[((1-a)/b),((3-a)/b)].sort((x,y)=>x-y):a>=1&&a<=3?[-Infinity,Infinity]:[Infinity,-Infinity];
  let l=Math.max(2,inv[0]),r=Math.min(6,inv[1]),hit=l<=r+1e-9;
  let g=grid(69,32,344,140,43,35)+rect(X(2),Y(3),4*43,70,'#c3d8c85e',0,'stroke="'+ink+'" stroke-width="2"');
  let stop=Math.min(8,b===0?8:((b>0?4.35:-.35)-a)/b);
  g+=arrowG([X(0),Y(a)],[X(stop),Y(a+stop*b)],clay)+dot(X(0),Y(a),4,clay);
  if(hit)g+=seg(X(l),Y(a+l*b),X(r),Y(a+r*b),ink,4)+dot(X(l),Y(a+l*b),5.5,ink)+dot(X(r),Y(a+r*b),5.5,ink);
  g+=N(9,i=>text(X(i),198,i,'legend')).join('');
  [[2,6],[...inv],[l,r]].forEach(([s,e],i)=>{
   let y=220+i*34;
   g+=text(50,y+5,['x','y','交集'][i],'legend','end')+seg(69,y,413,y,line);
   s=Math.max(0,s);e=Math.min(e,8);
   if(s<=e+1e-9)g+=seg(X(s),y,X(e),y,[line,gold,ink][i],7.8);
  });
  const f=x=>Number.isFinite(x)?fmt(x,3):x<0?'−∞':'∞';
  return [g,stats(['y 区间',inv[0]>inv[1]?'∅':f(inv[0])+' … '+f(inv[1])],['交集',hit?f(l)+' … '+f(r):'∅',true],['有效长度 Δt',fmt(Math.max(0,r-l),3)])];
 },[['横穿',()=>[.5,.35]],['平行且在内',()=>[2,0]],['平行且在外',()=>[.5,0]],['仅触边',()=>[2,.5]]]);
};
const sahShape=[[.41,1.27,.29,.31],[1.18,2.54,.31,.4],[1.64,.6,.3,.25],[2.21,1.58,.24,.43],[2.63,2.14,.38,.38],[3.62,1.47,.42,.59],[6.5,1.9,.41,.38],[7.51,.92,.39,.6]];
const sahBox=a=>{
 const x=Math.min(...a.map(r=>r[0]-r[2])),y=Math.min(...a.map(r=>r[1]-r[3])),w=Math.max(...a.map(r=>r[0]+r[2]))-x,h=Math.max(...a.map(r=>r[1]+r[3]))-y;
 return {x,y,w,h,s:2*(w*h+w+h),n:a.length};
};
experiments.bvhSah=c=>{
 const C=sahBox(sahShape),bins=N(7,i=>{const split=C.x+(i+1)*C.w/8,A=sahBox(sahShape.filter(r=>r[0]<split)),B=sahBox(sahShape.filter(r=>r[0]>=split));return {A,B,split,cost:.125+(A.n*A.s+B.n*B.s)/C.s}});
 const best=bins.reduce((u,v)=>u.cost<=v.cost?u:v);
 diagram(c,'八桶 SAH 包围盒划分，底部逐个比较七个桶边界的预计求交代价',318,[['分界位置',1,7,2]],j=>{
  const X=x=>28+51*x,Y=y=>174-47*y,{A,B,split,cost}=bins[j-1];let g='';
  [C,A,B].forEach(({x,y,w,h},i)=>{
   g+=rect(X(x),Y(y+h),51*w,47*h,['none','#8eaea836','#d693603b'][i],0,'stroke="'+[line,ink,clay][i]+'" stroke-width="'+(i?2:1)+'"');
  });
  for(let i=1;i<8;i++){const x=X(C.x+C.w*i/8);g+=seg(x,20,x,178,i===j?clay:line,i===j?2.5:1,'stroke-dasharray="5 5"')}
  sahShape.forEach(([x,y,w,h])=>{let c=x<split?ink:clay;g+=rect(X(x-w),Y(y+h),102*w,94*h,'none',1,'stroke="'+c+'" stroke-width="1.4"')+dot(X(x),Y(y),3.8,c)});
  bins.forEach((e,i)=>{const x=52+59*i,hh=11*e.cost;g+=rect(x-16,275-hh,32,hh,i+1===j?clay:e===best?ink:leaf)+text(x,298,i+1,'legend')+text(x,265-hh,fmt(e.cost,2),'legend')});
  return [g,stats(['左 · 右',A.n+' · '+B.n],['SAH',fmt(cost,4),true],['最优分界',bins.indexOf(best)+1])];
 },[['靠左划分',()=>[1]],['中点二分',()=>[4]],['最小代价',()=>[bins.indexOf(best)+1]]]);
};
experiments.fluxSphere=c=>{
 diagram(c,'点光源的同心球面、固定立体角和倾斜受光面的投影变化',284,[['通量 Φ / W',5,200,100,5],['距离 r / m',1,6,3,.25],['入射角 θ',0,90,30,1,v=>v+'°']],(f,r,a)=>{
  const s=17.5,R=r*s,rad=a*Math.PI/180,I=f/(4*Math.PI),E=I*Math.cos(rad)/r**2,at=(k,t)=>[136+k*Math.cos(t),140+k*Math.sin(t)];
  let g=dot(136,140,105,'none','stroke="'+line+'" stroke-dasharray="5 5"')+dot(136,140,R,'#ecd4a22b','stroke="'+ink+'" stroke-width="2"');
  for(let j=0;j<12;j++)g+=arrowG(at(13,j*Math.PI/6),at(105,j*Math.PI/6),gold,1.4);
  g+=meshLoop([[136,140],...N(16,j=>at(R,-.24+.48*j/15))],clay,1.6,'#eed2a1ab')+dot(136,140,8,gold)+dot(...at(R,0),4,clay);
  const t=[Math.sin(rad),Math.cos(rad)],n=[-Math.cos(rad),Math.sin(rad)],pt=(p,x)=>[359+p[0]*x,140+p[1]*x];
  for(let j=-2;j<=2;j++){let [x,y]=pt(t,j*24);g+=seg(276,y,x,y,gold,1.7)}
  g+=seg(...pt(t,-56),...pt(t,56),ink,4.8)+dot(359,140,4,ink)+arrowG([359,140],pt(n,48),clay);
  g+=text(136,269,'恒定立体角','legend')+text(356,269,'受光面元','legend');
  return [g,stats(['通量 W',f],['强度 W/sr',fmt(I,3)],['辐照度 W/m²',fmt(E,4),true])];
 },[['正入射',()=>[100,2,0]],['距离加倍',()=>[100,4,0]],['倾斜 60°',()=>[100,4,60]]]);
};

experiments.transportG=c=>{
 let visible=true;
 diagram(c,'两面元之间的可见性、投影余弦和距离平方共同确定几何项',244,[['距离 r',1,5,3,.1],['左倾角',0,90,30,1,x=>x+'°'],['右倾角',0,90,20,1,x=>x+'°']],(r,a,b)=>{
  const f=t=>t*Math.PI/180,l=230-r*30,u=230+r*30;
  let g=seg(l,121,u,121,visible?ink:clay,2,'stroke-dasharray="6 5"')+text(230,31,'r = '+fmt(r,1),'legend');
  [a,b].forEach((t,i)=>{
   const x=i?u:l,k=i?-1:1,c=Math.cos(f(t)),s=Math.sin(f(t)),m=24;
   g+=seg(x-m*s,121-k*m*c,x+m*s,121+k*m*c,ink,6);
   g+=arrowG([x,121],[x+k*25*c,121-25*s],clay)+dot(x,121,4.2,ink);
   g+=text(x,180,i?'p″':'p′','legend')+text(x,75,t+'°','legend');
  });
  if(!visible)g+=rect(224,65,12,115,clay);
  g+=text(230,223,visible?'V = 1 · 可见':'V = 0 · 被遮挡','legend');
  const v=Math.cos(f(a))*Math.cos(f(b));
  return [g,stats(['余弦乘积',fmt(v,4)],['1 / r²',fmt(1/(r*r),4)],['几何项',fmt(visible?v/(r*r):0,5),true]),visible?0:1];
 },[['连接可见',()=>{visible=true}],['加入遮挡',()=>{visible=false}]]);
};
experiments.sphKernels=c=>{
 const samples=[1,2.2,3.1,5.4,5.85,6.15,8,9.2];
 diagram(c,'三角核对邻近粒子的质量加权，由单粒子贡献得到总密度',312,[['查询位置 x',0,10,5.5,.05],['核宽 h',.4,3,1.4,.05]],(x,h)=>{
  const W=(t,p)=>Math.max(0,1-Math.abs(t-p)/h)/h,rho=t=>sum(samples.map(p=>W(t,p))),X=t=>27+t*40.6,vals=samples.map(p=>W(x,p)),peak=Math.max(...samples.map(rho)),Y=v=>268-89*v/peak;
  let g=text(230,21,'各粒子核函数 · 峰值 '+fmt(1/h,2),'legend')+seg(27,120,433,120);
  g+=rect(X(Math.max(0,x-h)),34,X(Math.min(10,x+h))-X(Math.max(0,x-h)),234,'#ecd6b13a',0);
  samples.forEach((p,i)=>g+=curve(201,t=>[X(t*10),120-77*h*W(t*10,p)],vals[i]>1e-10?clay:line,vals[i]>1e-10?2.6:1.6)+dot(X(p),120,4,ink));
  g+=text(230,159,'叠加密度 · 最大值 '+fmt(peak,2),'legend')+seg(27,268,433,268)+curve(401,t=>[X(t*10),Y(rho(t*10))],ink,2.5)+seg(X(x),35,X(x),268,clay,1.4,'stroke-dasharray="5 5"')+dot(X(x),Y(rho(x)),5.6,clay);
  g+=N(6,i=>text(X(i*2),294,i*2,'legend')).join('');
  return [g,stats(['参与粒子数',vals.filter(v=>v>1e-10).length],['核峰值',fmt(1/h,3)],['ρ(x)',fmt(sum(vals),4),true])];
 },[['粒子稀疏',()=>[4.25,.85]],['粒子密集',()=>[5.8,.85]],['扩大邻域',()=>[5.8,2.25]]]);
};
experiments.goochPair=c=>{
 const size=236,canvas=document.createElement('canvas');canvas.width=canvas.height=size;
 const ctx=canvas.getContext('2d'),cool=[75,121,142],warm=[240,183,123];
 diagram(c,'用连续的冷暖渐变和三段式冷暖色分别渲染同一球面',277,[['光线偏角',-90,90,58,1,v=>v+'°'],['两端阈值',.51,.95,.68,.01]],(a,t)=>{
  let g='',s=Math.sin(a*Math.PI/180),u=Math.cos(a*Math.PI/180),count=0,mid=0;
  for(let mode=0;mode<2;mode++){
   const img=ctx.createImageData(size,size),data=img.data;
   for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const x=(2*i+1)/size-1,y=1-(2*j+1)/size,d=x*x+y*y,o=4*(j*size+i);
    if(d>1)continue;
    let f=(1+x*s+Math.sqrt(1-d)*u)/2;
    if(mode){f=f>t?1:f<1-t?0:.5;count++;if(f===.5)mid++}
    for(let k=0;k<3;k++)data[o+k]=Math.round(cool[k]*f+warm[k]*(1-f));
    data[o+3]=255;
   }
   ctx.putImageData(img,0,0);
   let X=120+220*mode;
   g+='<image href="'+canvas.toDataURL()+'" width="194" height="194" x="'+(X-97)+'" y="30"/>'+dot(X,127,97,'none','stroke="'+ink+'" stroke-width="1.6"')+text(X,252,mode?'三段着色':'连续插值','legend');
  }
  return [g,stats(['冷色 q >',fmt(2*t-1,2)],['暖色 q <',fmt(1-2*t,2)],['中间色面积',fmt(mid/count*100,1)+'%',true])];
 },[['正入射',()=>[0,.68]],['侧光',()=>[90,.68]],['宽中间色',()=>[45,.85]]]);
};
experiments.hitTri=c=>{
 diagram(c,'射线投影与单位直角三角形，三个有符号重心分量判定交点是否有效',309,[['x',-.15,1.15,.25,.05],['y',-.15,1.15,.4,.05]],(x,y)=>{
  const X=x=>105+190*x,Y=y=>247-190*y,arr=[[X(0),Y(0)],[X(1),Y(0)],[X(0),Y(1)]],p=[X(x),Y(y)],z=[1-x-y,x,y],inside=z.every(v=>v>=-1e-10);
  let g=grid(67,19,266,266,38,38);
  arr.forEach((v,j)=>{g+=meshLoop([v,arr[(j+1)%3],p],line,1.3,[leaf,blush,sky][j],'opacity=".75"')});
  g+=meshLoop(arr,ink,2)+dot(...p,6.2,inside?ink:clay,'stroke="#fff" stroke-width="2"');
  arr.forEach(([x,y],j)=>{g+=dot(x,y,4,ink)+text(x+(j===1?15:-15),y+(j===2?-9:18),'V'+j)});
  g+=text(398,122,'t = 2','legend')+text(398,158,inside?'命中':'面外',inside?'legend':'accent');
  return [g,stats(['1 − u − v',fmt(z[0],2),!inside],['u',fmt(x)],['v',fmt(y)])];
 },[['面内',()=>[.25,.4]],['共边',()=>[.6,.4]],['面外',()=>[.7,.65]]]);
};
experiments.kdVisit=c=>{
 diagram(c,'向右的射线穿过 KD 节点后分别访问左右子区间，裁掉负参数',239,[['射线起点 x₀',0,8,2,.25],['分割面 s',2,6,4,.25]],(o,s)=>{
  const X=t=>27+49*t,lo=Math.max(0,1-o),hi=7-o,mid=s-o,h=lo<hi;
  let g=rect(X(1),37,X(s)-X(1),107,leaf,0)+rect(X(s),37,X(7)-X(s),107,blush,0)+seg(X(s),24,X(s),149,ink,2);
  g+=text((X(s)+X(1))/2,66,'L')+text((X(s)+X(7))/2,66,'R')+arrowG([X(o),104],[444,104],clay)+dot(X(o),104,5,clay);
  g+=N(9,i=>text(X(i),174,i,'legend')).join('');
  g+=text(230,217,h?(o<s?'L → R':'只访问 R'):'未穿过节点内部','legend');
  return [g,stats(['分割 t',fmt(mid)],['左侧长度',fmt(Math.max(0,mid-lo),2)],['右侧长度',fmt(Math.max(0,hi-Math.max(0,mid)),2),true])];
 },[['两侧',()=>[0,4]],['单侧',()=>[5,4]],['盒外',()=>[7.5,4]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
