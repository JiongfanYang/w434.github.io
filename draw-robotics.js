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
const rbRad=a=>a*Math.PI/180,rbDeg=a=>a*180/Math.PI,rbDash='stroke-dasharray="5 5"';
const rbMark=(x,y,x2,y2,color=ink,w=2.5,len=8)=>{
 const a=Math.atan2(y2-y,x2-x);
 return seg(x,y,x2,y2,color,w)+[-.5,.5].map(t=>seg(x2,y2,x2-len*Math.cos(a+t),y2-len*Math.sin(a+t),color,w)).join('');
};
const rbLabel=(x,y,col,s)=>seg(x,y,x+23,y,col,3)+text(x+30,y+5,s,'legend','start');
const rbAngle=(x,y,r,a,b,color=clay)=>curve(60,t=>[x+r*Math.cos(a+(b-a)*t),y-r*Math.sin(a+(b-a)*t)],color,2);
const rbPlot=(points,[l,t,r,b]=[40,52,415,249])=>{
 const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]),x=Math.max(...xs),X=Math.min(...xs),y=Math.max(...ys),Y=Math.min(...ys);
 const k=Math.min((r-l)/Math.max(.01,x-X),(b-t)/Math.max(.01,y-Y));
 return ([u,v])=>[(l+r)/2+k*(u-(x+X)/2),(t+b)/2-k*(v-(y+Y)/2)];
};
const rbBody=([x,y],a,color=ink,r=13)=>dot(x,y,r,'#fff9ec','stroke="'+color+'" stroke-width="2.4"')+rbMark(x,y,x+1.9*r*Math.cos(a),y-1.9*r*Math.sin(a),color,2.7,7);
experiments.rbRay=c=>{
 diagram(c,'同一条视线的不同三维点投影到同一像素，测距仪可区分深度',305,[['斜距 r / m',1.5,5,3,.1],['视线角 β',-25,25,15,1,i=>i+'°']],(r,d)=>{
  const a=rbRad(d),u=320+500*Math.tan(a),X=r*Math.sin(a),Z=r*Math.cos(a),P=[43+Z*60,149-X*60],Q=[120,149-77*Math.tan(a)];
  let g=grid(43,29,360,240,60,60)+rbMark(23,149,438,149,line,1.5)+text(441,173,'Z','legend')+text(43,22,'X','legend')+rbMark(43,270,43,35,line,1.5);
  g+=seg(120,89,120,209,ink,3)+text(120,235,'像平面','legend');
  g+=seg(43,149,43+300*Math.cos(a),149-300*Math.sin(a),clay,1.6,rbDash)+seg(43,149,...P,clay,2.5)+dot(43,149,5,ink)+dot(...Q,6,ink)+dot(...P,7,clay);
  g+=seg(...P,P[0],149,gold,1.4,rbDash)+text(230,297,'fₓ = 500 px     ·     cₓ = 320 px','legend');
  return [g,stats(['像素 u',fmt(u,1)],['X / m',fmt(X,2)],['Z / m',fmt(Z,2),true])];
 },[['近点',([,d])=>[1.5,d]],['远点',([,d])=>[5,d]],['光轴',([r])=>[r,0]]]);
};
experiments.rbCount=c=>{
 diagram(c,'轮端计数器在三万与一之间回卷时的真实增量',263,[['初值相对 30000',-6,6,-2],['净增量',-6,6,3],['时间差 / ms',5,50,10,5]],(o,k,t)=>{
  const wrap=i=>(i+29999)%30000+1,end=o+k,D=k*.003846154;
  let g='';
  const A=e=>Math.PI/2-.162*e,P=(e,r=133)=>[230+r*Math.cos(A(e)),162-r*Math.sin(A(e))];
  for(let i=-13;i<=13;i++)g+=seg(...P(i,123),...P(i,i===0||i===1?149:137),i===0||i===1?clay:line,2);
  g+=rbAngle(230,162,109,A(o),A(end),gold)+seg(230,162,...P(o,117),ink,2.6)+dot(...P(o,128),5,ink)+seg(230,162,...P(end,117),clay,2.6)+dot(...P(end,128),6,clay)+dot(230,162,6,ink);
  g+=text(214,17,'30000','legend','end')+text(252,19,'1','legend','start');
  g+=text(230,198,wrap(o)+'  →  '+wrap(end),'legend')+rbLabel(120,245,ink,'前一帧')+rbLabel(254,245,clay,'后一帧');
  return [g,stats(['直接差值',wrap(end)-wrap(o)],['行程 / mm',fmt(D*1000,2)],['速度 / (m/s)',fmt(1000*D/t,3),true])];
 },[['原始记录',()=>[-2,3,10]],['反向回卷',()=>[1,-3,10]],['静止',()=>[-2,0,10]]]);
};
experiments.rbDiff=c=>{
 diagram(c,'差速底盘左右两轮路径、中点真实圆弧与中点航向近似的终点',324,[['左轮 Δsₗ / m',-.5,1.5,.2,.05],['右轮 Δsᵣ / m',-.5,1.5,1.2,.05],['轮距 b / m',.4,1.2,.6,.05]],(l,r,b)=>{
  const s=(l+r)/2,a=(r-l)/b,pt=(t,j=0)=>{
   let h=t*a/2,u=t*s*(Math.abs(h)<1e-8?1:Math.sin(h)/h);
   return [u*Math.cos(h)-j*b/2*Math.sin(2*h),u*Math.sin(h)+j*b/2*Math.cos(2*h)];
  };
  const mid=[s*Math.cos(a/2),s*Math.sin(a/2)],end=pt(1);
  const P=rbPlot([mid,...[-1,0,1].flatMap(j=>N(99,i=>pt(i/98,j)))],[42,57,417,267]);
  let g=rbLabel(24,18,ink,'轮轴中点')+rbLabel(175,18,clay,'近似终点')+rbLabel(320,18,line,'两轮轨迹');
  g+=seg(...P(pt(0,-1)),...P(pt(0,1)),line,2,rbDash)+seg(...P(pt(1,-1)),...P(pt(1,1)),line,2.5);
  for(const j of [-1,1]){
   g+=curve(130,t=>P(pt(t,j)),line,1.8,rbDash)+dot(...P(pt(0,j)),4,line)+dot(...P(pt(1,j)),5,ink);
  }
  g+=curve(150,t=>P(pt(t)),ink,3)+seg(...P([0,0]),...P(mid),clay,1.5,rbDash)+dot(...P([0,0]),5,ink)+rbBody(P(end),a,ink,9)+dot(...P(mid),4.5,clay);
  g+=text(230,310,'圆弧终点  ('+fmt(end[0],3)+', '+fmt(end[1],3)+') m','legend');
  return [g,stats(['Δs / m',fmt(s,3)],['Δθ / rad',fmt(a,3)],['偏差 / mm',fmt(1000*Math.hypot(end[0]-mid[0],end[1]-mid[1]),2),true])];
 },[['直行',()=>[1,1,.6]],['原地旋转',()=>[-.4,.4,.6]],['左转',()=>[.2,1.2,.6]],['右转',()=>[1.2,.2,.6]]]);
};
experiments.rbSplit=c=>{
 diagram(c,'相同转角和平移长度，第一次旋转分配不同使终点位置发生改变',297,[['总转角',-90,90,64,1,v=>v+'°'],['首次占比 λ',0,1,.5,.05],['平移 / m',.5,2,1.5,.1]],(d,h,s)=>{
  let a=rbRad(d),ang=a*h,r=51*s,base=[128,143],x=s*Math.cos(ang),y=s*Math.sin(ang);
  const pt=j=>[base[0]+r*Math.cos(a*j),base[1]-r*Math.sin(a*j)];
  let g=seg(...base,260,143,line,1.6,rbDash)+rbAngle(...base,r,0,a,line)+rbAngle(...base,45,0,ang,gold)+seg(...base,...pt(h),clay,2.8)+rbBody(base,0,ink)+rbBody(pt(h),a,clay);
  g+=text(356,102,'首次旋转','legend')+text(356,130,fmt(h*d,1)+'°')+text(356,181,'末次旋转','legend')+text(356,209,fmt((1-h)*d,1)+'°');
  g+=text(230,284,'起始位姿 (0, 0, 0)  ·  圆弧半径 '+fmt(s,1)+' m','legend');
  return [g,stats(['x′ / m',fmt(x,3)],['y′ / m',fmt(y,3),true],['末朝向',d+'°'])];
 },[['先平移',([d,,s])=>[d,0,s]],['等分',([d,,s])=>[d,.5,s]],['先旋转',([d,,s])=>[d,1,s]]]);
};
experiments.rbMotion=c=>{
 let seed=7,U=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const noise=N(240,()=>{let r=Math.sqrt(-2*Math.log(U())),a=2*Math.PI*U();return [r*Math.cos(a),r*Math.sin(a)]});
 diagram(c,'中点航位推算在高斯扰动下的二百四十个终点样本',320,[['转角',-135,135,70,1,d=>d+'°'],['行程 / m',0,5,2,.1],['噪声倍数',0,3,1,.1]],(d,s,k)=>{
  const a=rbRad(d),sa=k*(.05*Math.abs(a)+.02*s),ss=k*(.04*s+.01*Math.abs(a)),P=(u,v)=>[(s+v*ss)*Math.cos((a+u*sa)/2),(s+v*ss)*Math.sin((a+u*sa)/2)],Q=P(0,0);
  let g=grid(14,45,180,216,36,36)+seg(50,153,50+Q[0]*18,153-Q[1]*18,ink,2.5)+dot(50,153,5,ink);
  const err=noise.map(pair=>P(...pair).map((v,i)=>v-Q[i]));
  const radius=Math.max(...err.flat().map(Math.abs));
  const step=[.005,.01,.02,.05,.1,.2,.5,1,2,4,8].find(v=>v*2.9>=radius)||16;
  g+=grid(223,45,216,216,36,36)+seg(223,153,439,153,line)+seg(331,45,331,261,line);
  for(const [x,y] of err)g+=dot(331+36*x/step,153-36*y/step,2.6,clay,'opacity=".49"');
  g+=rbBody([50+Q[0]*18,153-Q[1]*18],a,ink,8)+text(104,288,'每格 2 m','legend')+text(331,288,'每格 '+step+' m','legend');
  g+=text(104,23,'无噪声运动','legend')+text(331,23,'终点偏差  ·  240 次','legend');
  return [g,stats(['σᵣ / rad',fmt(sa,4)],['σₛ / m',fmt(ss,4)],['理想位移 / m',fmt(s,1),true])];
 },[['无噪声',([d,s])=>[d,s,0]],['长直线',()=>[0,5,1]],['转弯',()=>[90,3,1.5]]]);
};
experiments.rbDrift=c=>{
 diagram(c,'静止载体的倾角误差、加速度零偏及位置误差二次累积',299,[['倾角误差 / °',-.5,.5,.1,.01],['零偏 / (m/s²)',-.05,.05,0,.001],['时长 / s',0,120,60]],(d,b,t)=>{
  const q=9.80665*Math.sin(rbRad(d)),a=q+b,X=t=>64+t*3.05,Y=v=>143-v/(Math.max(.006,Math.abs(a),Math.abs(q))*7200)*95;
  let g=rbLabel(53,18,ink,'仅倾斜')+rbLabel(225,18,clay,'合并零偏')+grid(64,48,366,190,91.5,47.5)+seg(64,143,430,143,line);
  for(let v of [-1,0,1])g+=text(57,148-v*95,Math.round(v*Math.max(.006,Math.abs(a),Math.abs(q))*7200),'legend','end');
  for(let i=0;i<=120;i+=30)g+=text(X(i),258,i,'legend');
  for(const [v,col] of [[q,ink],[a,clay]]){
   g+=curve(100,u=>[X(u*120),Y(.5*v*(u*120)**2)],col,2.4,v===a&&col===clay?rbDash:'')+dot(X(t),Y(.5*v*t*t),5,col);
  }
  g+=seg(X(t),48,X(t),238,line,1.1,rbDash)+text(230,288,'时间 / s   ·   纵轴为位置误差 / m','legend');
  return [g,stats(['水平残差 / (m/s²)',fmt(a,4)],['速度误差 / (m/s)',fmt(t*a,3)],['位置误差 / m',fmt(.5*t*t*a,2),true])];
 },[['仅倾角',()=>[.1,0,60]],['仅零偏',()=>[0,.01,60]],['方向相反',()=>[.1,-.01,60]]]);
};
experiments.rbDCM=c=>{
 diagram(c,'机体前向与左向基向量在导航坐标系下的正交投影',321,[['航向角 ψ',-180,180,45,1,v=>v+'°'],['前向分量',-2,2,1.5,.1],['左向分量',-2,2,.4,.1]],(d,f,l)=>{
  const a=rbRad(d),u=Math.cos(a),v=Math.sin(a),x=u*f-v*l,y=v*f+u*l;
  const P=(x,y)=>[230+x*42,159-y*42],O=P(0,0);
  let g=grid(62,33,336,252,42,42)+rbMark(34,159,424,159,line,1.5)+rbMark(230,297,230,20,line,1.5)+rbMark(...O,...P(u*2.2,v*2.2),gold)+rbMark(...O,...P(-v*2.2,u*2.2),ink);
  g+=seg(...P(x,0),...P(x,y),clay,1.6,rbDash)+seg(...P(0,y),...P(x,y),clay,1.6,rbDash);
  if(x||y)g+=rbMark(...O,...P(x,y),clay,3.3);
  g+=dot(...O,4,ink)+rbLabel(59,309,gold,'前向')+rbLabel(188,309,ink,'左向')+rbLabel(313,309,clay,'比力');
  return [g,stats(['导航轴 1',fmt(x,3)],['导航轴 2',fmt(y,3)],['模长',fmt(Math.hypot(x,y),3),true])];
 },[['同向',([,f,l])=>[0,f,l]],['左转 90°',([,f,l])=>[90,f,l]],['掉头',([,f,l])=>[180,f,l]]]);
};
experiments.rbFlight=c=>{
 diagram(c,'激光脉冲沿去程和回程传播，测量发射与接收间隔',271,[['目标距离 / m',1,60,15],['计时进度',0,100,64,1,t=>t+'%']],(d,t)=>{
  const q=t/100,u=70+5.85*d,v=70+(u-70)*(1-Math.abs(2*q-1)),T=2*d/.299792458;
  let g=rect(9,40,58,94,leaf,4)+text(38,68,'发射','legend')+text(38,118,'接收','legend')+rect(u,23,12,124,'#947861',2);
  g+=seg(67,63,u,63,clay,2.6)+seg(u,63,u,113,line)+seg(u,113,67,113,ink,2.6)+dot(v,q<.5?63:113,7,q<.5?clay:ink);
  g+=text(230,181,'往返时间  '+fmt(T,2)+' ns','legend')+rect(40,208,380,10,'#ede4d6')+rect(40,208,380*Math.min(q,.5),10,clay);
  if(q>.5)g+=rect(230,208,380*(q-.5),10,ink);
  for(const [x,s] of [[40,'发射'],[230,'反射'],[420,'收到']])g+=seg(x,200,x,224,line)+text(x,251,s,'legend');
  return [g,stats(['已用 / ns',fmt(T*q,2)],['已走光程 / m',fmt(d*2*q,2)],['距仪器 / m',fmt(2*d*Math.min(q,1-q),2),true])];
 },[['发射',([d])=>[d,0]],['到达目标',([d])=>[d,50]],['接收',([d])=>[d,100]]]);
};
experiments.rbLiDAR=c=>{
 diagram(c,'垂直视场内均匀排布的光束及固定斜距处的弦长',286,[['通道数 N',2,64,16],['垂直视场 / °',5,60,30],['斜距 d / m',5,50,30]],(n,f,d)=>{
  const a=rbRad(f),step=a/(n-1),r=7.3*d;
  const P=j=>[39+r*Math.cos(-a/2+j*step),142-r*.65*Math.sin(-a/2+j*step)];
  let g=grid(39,22,365,240,73,60),m=Math.floor((n-2)/2);
  for(let i=0;i<n;i++){
   let on=i===m||i===m+1;g+=seg(39,142,...P(i),on?clay:line,on?2:.85)+dot(...P(i),on?3.4:n>25?1.4:2.2,on?clay:ink);
  }
  g+=dot(39,142,8,ink)+seg(...P(m),...P(m+1),clay,3);
  for(let i=0;i<=5;i++)g+=text(39+73*i,279,i*10+' m','legend');
  g+=text(230,15,'垂直截面  ·  纵向按 0.65 倍绘制','legend');
  return [g,stats(['夹角 / °',fmt(f/(n-1),3)],['弦长 / m',fmt(2*d*Math.sin(step/2),3),true],['小角近似 / m',fmt(d*step,3)])];
 },[['稀疏',()=>[8,30,30]],['加密',()=>[32,30,30]],['远处',([n,f])=>[n,f,50]]]);
};
const rbLegend=(x,y,rows)=>rows.map(([hue,word],i)=>rbLabel(x+135*i,y,hue,word)).join('');
experiments.rbPID=c=>{
 const solve=(kp,ki,kd)=>{
  let p=0,v=0,I=0,H=0,rows=[p];
  for(let i=1;i<=3000;i++){
   const e=50-p;I+=.01*e;
   let u=kp*e+ki*I-kd*v;
   v+=.01*(.1*(u-100)-v);
   p+=.01*v;H=Math.max(H,p);
   if(i%10===0)rows.push(p);
  }
  return {rows,H,p};
 };
 diagram(c,'恒定平衡负载下的高度响应，比较三种反馈控制器的稳态偏差与超调',302,[['Kₚ',2,18,10,.5],['Kᵢ',0,3,2,.1],['Kᴅ',0,20,6,.5]],(kp,ki,kd)=>{
  const seq=[solve(kp,0,0),solve(kp,ki,0),solve(kp,ki,kd)],A=seq.flatMap(q=>q.rows),min=Math.floor(Math.min(...A,0)/25)*25,max=Math.ceil(Math.max(...A,70)/25)*25;
  const X=t=>52+12.8*t,Y=s=>248-195*(s-min)/(max-min);
  let g=grid(52,53,384,195,64,48.75)+rbLegend(62,21,[[gold,'P'],[clay,'PI'],[ink,'PID']]);
  g+=seg(52,Y(50),436,Y(50),ink,1.4,rbDash);
  for(let i=0;i<=30;i+=5)g+=text(X(i),269,i,'legend');
  for(let e of [...new Set([min,0,50,max])])g+=text(45,Y(e)+4,e,'legend','end');
  for(let j=0;j<3;j++){
   const color=[gold,clay,ink][j],v=seq[j];
   g+=path(v.rows.map((y,i)=>(i?'L':'M')+X(i/10)+' '+Y(y)).join(''),color,2.4)+dot(X(30),Y(v.p),4,color);
  }
  g+=text(230,296,'时间 / s  ·  目标高度 50 m','legend');
  return [g,stats(['P 稳态 / m',fmt(50-100/kp,2)],['PID 峰值 / m',fmt(seq[2].H,2)],['30 s 高度 / m',fmt(seq[2].p,2),true])];
 },[['仅比例',()=>[10,0,0]],['加入积分',()=>[10,2,0]],['加入微分',()=>[10,2,6]],['调节阻尼',()=>[18,2,12]]]);
};
experiments.rbAck=c=>{
 diagram(c,'车轮法线在同一瞬心相交，内轮、等效轮和外轮转角不同',306,[['转弯半径 R / m',3,9,5,.1],['轴距 L / m',2,3.6,2.8,.1],['轮距 B / m',1.2,2,1.6,.1]],(R,L,B)=>{
  const s=Math.min(364/(R+B/2),175/L),x=45+R*s,y=247,h=y-s*L,p=s*B/2,turn=b=>Math.atan2(L,R+b),u=turn(-B/2),v=turn(0),w=turn(B/2);
  let g=seg(24,y,x+p+22,y,line,1.4,rbDash)+seg(x-p,h,x+p,h,ink,3)+seg(x,h,x,y,ink,3)+seg(x-p,y,x+p,y,ink,3);
  g+=rect(x-p,h,2*p,y-h,'#b0d2bd46')+seg(45,y,x,h,gold,1.7,rbDash);
  for(let z of [-1,1]){
   let a=z<0?u:w,X=x+p*z,color=z<0?clay:ink;
   g+=seg(45,y,X,h,color,2)+seg(X-16*Math.sin(a),h-16*Math.cos(a),X+16*Math.sin(a),h+16*Math.cos(a),color,8)+seg(X,y-15,X,y+15,color,8);
   g+=seg(X,h-34,X,h,line,1.3,rbDash)+rbAngle(X,h,28,Math.PI/2,Math.PI/2+a,color);
  }
  g+=dot(45,y,5,clay)+text(45,y-19,'ICR','legend')+seg(45,y+33,x,y+33,line)+text((x+45)/2,y+27,'R = '+fmt(R,1)+' m','legend');
  g+=rbLegend(38,19,[[clay,'内轮'],[gold,'等效轮'],[ink,'外轮']]);
  return [g,stats(['φᵢₙ / °',fmt(rbDeg(u),2),true],['φ / °',fmt(rbDeg(v),2)],['φₒᵤₜ / °',fmt(rbDeg(w),2)])];
 },[['小半径',([,l,b])=>[3,l,b]],['大半径',([,l,b])=>[9,l,b]]]);
};
experiments.rbPrimitives=c=>{
 const sim=(v,T,w)=>{
  let x=0,y=0,a=0,rows=[[0,0]],h=T/200;
  for(let i=0;i<200;i++){
   const phi=rbRad(clip((i+.5)*h*w,-30,30)),u=h*v*Math.tan(phi)/2.8;
   x+=h*v*Math.cos(a+u/2);y+=h*v*Math.sin(a+u/2);a+=u;rows.push([x,y]);
  }
  return {rows,a};
 };
 diagram(c,'同一初态与时长下按转向角速度采样得到的轨迹集合',321,[['车速 / (m/s)',1,4,2.5,.1],['时间窗 / s',.5,3,2.5,.1],['转角速率 / (°/s)',-30,30,10,5]],(v,T,w)=>{
  const a=N(13,i=>sim(v,T,5*i-30)),sel=(w+30)/5,P=rbPlot(a.flatMap(d=>d.rows),[49,44,403,274]);
  let g=text(230,19,'L = 2.8 m   ·   |φ| ≤ 30°   ·   13 条轨迹','legend');
  for(const {rows} of a)g+=path(rows.map((u,j)=>(j?'L':'M')+P(u).join(' ')).join(''),line,1.45);
  const q=a[sel],last=q.rows.at(-1);
  g+=path(q.rows.map((u,j)=>(j?'L':'M')+P(u).join(' ')).join(''),clay,3.4)+rbBody(P([0,0]),0,ink,8)+rbBody(P(last),q.a,clay,10);
  g+=text(230,313,'本段行程 '+fmt(v*T,2)+' m','legend');
  return [g,stats(['x / m',fmt(last[0],3)],['y / m',fmt(last[1],3)],['θ / °',fmt(rbDeg(q.a),2),true])];
 },[['直行',([v,t])=>[v,t,0]],['左转',([v,t])=>[v,t,25]],['右转',([v,t])=>[v,t,-25]]]);
};
experiments.rbPursuit=c=>{
 diagram(c,'前瞻点的横向偏移、通过该点的跟踪圆弧和自行车模型转向角',294,[['前瞻距离 d / m',4,14,7,.1],['横向偏移 e / m',-3.5,3.5,2,.1],['轴距 L / m',2,3.5,2.8,.1]],(d,e,L)=>{
  const s=Math.sqrt(d*d-e*e),alpha=Math.asin(e/d),k=2*e/d**2,delta=Math.atan(k*L),phi=2*alpha;
  const scale=Math.min(355/d,100/Math.max(.01,Math.abs(e))),X=x=>43+x*scale,Y=y=>147-y*scale;
  const R=f=>Math.abs(k)<1e-7?[X(s*f),Y(0)]:[X(Math.sin(f*phi)/k),Y((1-Math.cos(f*phi))/k)];
  let g=seg(19,147,426,147,line,1.7,rbDash)+seg(X(0),147,X(s),Y(e),gold,2.3)+seg(X(s),Y(e),X(s),147,line,1.8,rbDash);
  g+=curve(120,R,ink,3.2)+dot(X(s),Y(e),6,clay)+text(X(s)+14,Y(e/2)+4,'e','legend','start');
  g+=seg(X(0),147,X(L),147,ink,3)+seg(X(0)-12,147,X(0)+12,147,ink,8);
  g+=seg(X(L)-15*Math.cos(delta),147+15*Math.sin(delta),X(L)+15*Math.cos(delta),147-15*Math.sin(delta),clay,8)+rbAngle(X(L),147,32,0,delta,clay);
  g+=rbLegend(35,19,[[ink,'跟踪圆弧'],[gold,'弦长 d'],[clay,'前轮方向']]);
  g+=text(230,285,'κ = '+fmt(k,4)+' m⁻¹','legend');
  return [g,stats(['α / °',fmt(rbDeg(alpha),2)],['δ / °',fmt(rbDeg(delta),2),true],['线性近似 / °',fmt(rbDeg(k*L),2)])];
 },[['同一直线',()=>[7,0,2.8]],['短前瞻',()=>[4,2,2.8]],['长前瞻',()=>[10,2,2.8]]]);
};
experiments.rbMPC=c=>{
 const ref=i=>i<3?0:3;
 diagram(c,'在预测时域枚举所有离散控制序列，选取代价最小的一条并标出首项',332,[['预测步数 T',1,7,7],['幅度权重 w₂',0,5,.4,.1]],(T,w)=>{
  const seq=[null,null,null];let best=null;
  function run(i,u,p,E,S){
   if(i>T){
    const J=E+w*S,j=u[0]*2+1,win=z=>!z||z.J>J+1e-8||Math.abs(z.J-J)<1e-8&&z.S>S;
    const q={p,u,E,S,J};if(win(seq[j]))seq[j]=q;if(win(best))best=q;
    return;
   }
   for(let a of [0,.5,-.5]){
    const next=p.at(-1)+a;
    run(i+1,u.concat(a),p.concat(next),E+Math.abs(next-ref(i)),S+Math.abs(a));
   }
  }
  run(1,[],[0],0,0);
  const X=i=>56+53*i,Y=v=>169-36*v;
  let g=rect(X(0),42,X(T)-X(0),161,'#c3d8c86e')+grid(X(0),61,371,144,53,36)+seg(X(0),Y(0),X(7),Y(0),line,1);
  g+=rbLabel(54,17,gold,'参考量')+rbLabel(224,17,ink,'预测状态');
  g+=path('M56 169H'+X(3)+'V61H'+X(7),gold,2.2,rbDash);
  for(let i=0;i<=7;i++)g+=dot(X(i),Y(ref(i)),2.9,gold)+text(X(i),226,i,'legend');
  for(let n=-1;n<=3;n++)g+=text(41,Y(n)+5,n,'legend','end');
  g+=path(best.p.map((a,i)=>(i?'L':'M')+X(i)+' '+Y(a)).join(''),ink,2.4)+best.p.map((a,i)=>dot(X(i),Y(a),i===1?6:4,i===1?clay:ink)).join('');
  for(let j=0;j<3;j++){
   let x=81+j*149;
   g+=rect(x-65,246,130,61,best===seq[j]?blush:'#e6e9df')+text(x,267,'u₁ = '+fmt((j-1)/2,1),'legend')+text(x,293,'J = '+fmt(seq[j].J,2),'legend');
  }
  g+=text(230,327,'按首条命令分组的最低代价','legend');
  return [g,stats(['误差合计',fmt(best.E,1)],['幅度合计',fmt(best.S,1)],['最小 J',fmt(best.J,2),true],['首个 u',fmt(best.u[0],1)])];
 },[['短窗口',()=>[2,.4]],['长窗口',()=>[7,.4]],['增大控制代价',()=>[7,3.5]]]);
};
experiments.rbCIL=c=>{
 diagram(c,'相同观测下两种指令的动作分布及平方损失的均值解',292,[['左转样本占比',.05,.95,.5,.05,a=>Math.round(a*100)+'%'],['输入指令',0,2,0,1,v=>['无','左转','右转'][v]]],(p,m)=>{
  const q=m===0?p:m===1?1:0,a=24*(2*q-1),j=q*(a-24)**2+(1-q)*(a+24)**2;
  let g=text(120,24,'专家转角分布','legend')+text(349,24,'模型预测','legend');
  for(let [x,f,t,z] of [[71,q,'+24°',ink],[169,1-q,'−24°',clay]]){
   g+=rect(x-22,212-135*f,44,135*f,z)+text(x,201-135*f,Math.round(100*f)+'%','legend')+text(x,239,t,'legend');
  }
  g+=seg(28,212,210,212,line);
  const ray=(b,hue,w)=>rbMark(348,211,348-Math.sin(rbRad(b))*157,211-Math.cos(rbRad(b))*157,hue,w);
  g+=ray(24,leaf,2)+ray(-24,blush,2)+ray(a,ink,3.3)+dot(348,211,6,ink);
  g+=text(230,278,'横向角度  ·  左正右负','legend');
  return [g,stats(['左转概率',fmt(q,2)],['预测 / °',fmt(a,2),true],['MSE / °²',fmt(j,2)])];
 },[['混合',([p])=>[p,0]],['左转指令',([p])=>[p,1]],['右转指令',([p])=>[p,2]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
