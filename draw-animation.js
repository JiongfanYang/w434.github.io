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
const anDeg=Math.PI/180,anDash='stroke-dasharray="5 5"',anSlate='#578795',anSand='#efd5a6',anBg='#fff9e9',anFaint='#8fa19160',anGuide='#78938b';
const anFmt=(v,d=3)=>fmt(v,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
const anAng=v=>anFmt(v,1)+'°',anRad=v=>v*anDeg;
const anPlus=(a,b)=>a.map((x,i)=>x+b[i]),anSub=(a,b)=>a.map((x,i)=>x-b[i]),anScale=(a,b)=>a.map(x=>b*x);
const anVec=(r,d)=>[r*Math.cos(anRad(d)),r*Math.sin(anRad(d))],anPolar=(p,r,d)=>anPlus(p,anVec(r,d));
const anSeg=(u,v,...s)=>seg(...u,...v,...s);
const anArrow=(u,v,c=clay,w=2.6)=>{
 const a=Math.atan2(v[1]-u[1],v[0]-u[0]),l=Math.min(9,Math.hypot(...anSub(u,v))*.4);
 return anSeg(u,v,c,w)+[-.47,.47].map(b=>seg(v[0],v[1],v[0]-l*Math.cos(a+b),v[1]-l*Math.sin(a+b),c,w)).join('');
};
const anDot=(p,c=clay,r=5)=>dot(...p,r,c,'stroke="'+anBg+'" stroke-width="1.6"');
const anBone=(u,v,c=ink,w=10)=>anSeg(u,v,c,w)+anSeg(u,v,anBg,w*.36,'opacity=".49"');
const anTitle=(s,y=22)=>text(230,y,s,'legend');
const anKey=(x,y,s,c)=>dot(x,y-5,5,c)+text(x+11,y,s,'','start');
const anBtn=(a,i=0)=>a.map((s,j)=>[s,v=>v.map((x,k)=>i===k?j:x)]);
const anPoly=(ps,c,alpha=.7)=>'<polygon points="'+ps.map(v=>v.join(',')).join(' ')+'" fill="'+c+'" opacity="'+alpha+'"/>';
const anArc=(u,r,d,t,c,w=2)=>(curve(61,k=>anPolar(u,r,d+(t-d)*k),c,w));
function anAnimate(c,index=0,duration=5000){
 const z=c._graph,range=z.inputs[index],b=document.createElement('button'),box=$('.buttons',c)||c.querySelector('.controls').appendChild(document.createElement('div'));
 box.className='buttons';b.type='button';b.textContent='播放';b.setAttribute('aria-label','播放或暂停参数变化');box.appendChild(b);
 let id=0;
 const stop=()=>{cancelAnimationFrame(id);id=0;b.textContent='播放';c.querySelector('.results').setAttribute('aria-live','polite')};
 c.addEventListener('input',stop);
 c.addEventListener('click',e=>{if(e.target!==b)stop()});
 b.onclick=()=>{
  if(id){stop();return}
  const l=+range.min,h=+range.max,first=+range.value>=h?l:+range.value;
  const start=performance.now()-(first-l)*duration/(h-l);b.textContent='暂停';c.querySelector('.results').setAttribute('aria-live','off');
  const tick=now=>{
   if(!c.isConnected||document.hidden||!c.getClientRects().length){stop();return}
   const t=clip((now-start)/duration,0,1);
   range.value=l+(h-l)*t;z.redraw();
   if(t>=1)stop();else id=requestAnimationFrame(tick)
  };
  id=requestAnimationFrame(tick)
 };
}
experiments.anFK=c=>{
 diagram(c,'连乘局部旋转，递推五个关节的位置和工具点的局部坐标',319,[['R₀',-50,80,45,1,anAng],['R₁',-135,80,-85,1,anAng],['R₃',-90,90,35,1,anAng],['R₄',-150,150,-50,1,anAng]],(a,b,d,e)=>{
  let r=0,qs=[],vs=[[0,0]];
  [a,b,50,d,e].forEach((t,i)=>{r+=t;qs.push(r);vs.push(anPolar(vs[i],i===4?.4:1,r))});
  const xs=vs.map(v=>v[0]),ys=vs.map(v=>v[1]),l=Math.min(...xs),w=Math.max(...xs)-l,h=Math.max(...ys)-Math.min(...ys),m=Math.min(94,336/(w||1),169/(h||1)),pt=vs.map(([x,y])=>[230+(x-l-w/2)*m,147-(y-Math.min(...ys)-h/2)*m]);
  let g=anTitle('Forward Kinematics    ·    R₂ = 50°')+grid(35,44,390,206,39,41);
  for(let i=0;i<4;i++)g+=anBone(pt[i],pt[i+1],i===3?anSlate:ink,10);
  g+=anSeg(pt[4],pt[5],clay,3,anDash);
  for(let i=0;i<5;i++){
   const u=pt[i];
   g+=anDot(u,ink,5.5)+anArrow(u,anPolar(u,21,-qs[i]-90),anSlate,1.8)+anArrow(u,anPolar(u,20,-qs[i]),clay,1.8);
  }
  g+=anDot(pt[5],clay,6)+anKey(44,281,'局部 x 轴',clay)+anKey(195,281,'局部 y 轴',anSlate)+anKey(337,281,'关节',ink)+anTitle('Q₁ → Q₄  相对转角    '+anAng(qs[4]-qs[1]),310);
  return [g,stats(['末端 x',anFmt(vs[5][0])],['末端 y',anFmt(vs[5][1])],['局部 x',anFmt(1+.4*Math.cos(anRad(e))),1],['局部 y',anFmt(.4*Math.sin(anRad(e))),1])]
 },[['初始角度',()=>[45,-85,35,-50]],['只转工具',()=>[45,-85,35,90]],['只转上游',()=>[15,-40,-55,-50]]]);
};
experiments.anRodrigues=c=>{
 diagram(c,'三维单位向量绕倾斜轴转动，轴方向的投影恒定',292,[['转角 θ',0,360,65,1,anAng],['轴偏离 z',0,90,28,1,anAng]],(r,h)=>{
  const d=anRad(h),u=[Math.sin(d),0,Math.cos(d)],o=[0,0,0],v=[1,0,0],center=anScale(u,u[0]);
  const project=([x,y,z])=>[215+109*(.84*x-.54*y),146+109*(.22*x+.34*y-.91*z)];
  const f=t=>anPlus(center,anPlus(anScale(anSub(v,center),Math.cos(anRad(t))),[0,u[2]*Math.sin(anRad(t)),0]));
  let g=anTitle('Rodrigues    ·    v = (1, 0, 0)')+anArrow(project(anScale(u,-.88)),project(anScale(u,1.04)),ink,2.6)+curve(130,t=>project(f(t*360)),line,1.8,anDash)+curve(95,t=>project(f(t*r)),clay,3.3)+anArrow(project(o),project(v),anSlate)+anArrow(project(o),project(f(r)),clay)+anSeg(project(center),project(f(r)),line,1.8,anDash)+anDot(project(center),ink,4)+anDot(project(f(r)),clay,5)+anKey(48,284,'旋转轴 u',ink)+anKey(193,284,'初始 v',anSlate)+anKey(332,284,'Rv',clay);
  const v1=f(r);
  return [g,stats(['x',anFmt(v1[0])],['y',anFmt(v1[1])],['z',anFmt(v1[2])],['轴向投影',anFmt(sum(v1.map((x,i)=>x*u[i]))),1])]
 },[['绕 z 转 90°',()=>[90,0]],['倾斜转轴',()=>[65,28]]]);
 anAnimate(c,0,7200)
};
experiments.anRetarget=c=>{
 diagram(c,'源骨架、目标参考偏移与重定向后的骨骼方向对照',272,[['局部转角 αᵢ',-90,90,50,1,anAng],['父偏移 cⱼ',-60,60,15,1,anAng],['子偏移 cᵢ',-60,60,-35,1,anAng]],(v,a,b)=>{
  const u=v+a-b;
  let g=anTitle('参考方向校正  ·  同一目标姿态');
  for(let i=0;i<3;i++){
   const mid=[78+i*151,130],j=i===1?a:0,child=i===1?b:i===2?b-a+u:v;
   const p=anPolar(mid,59,180-j),q=anPolar(mid,59,-child);
   g+=anSeg([mid[0]-65,130],[mid[0]+65,130],line,1.4,anDash)+anBone(p,mid,ink)+anBone(mid,q,i===1?anSlate:clay)+anDot(p,ink)+anDot(q,i===1?anSlate:clay)+anDot(mid,ink,6)+text(mid[0],219,['A 已旋转','B 参考方向','B 校正后'][i],'legend')+text(mid[0],246,[anAng(v),'偏移 '+anAng(b),anAng(child)][i]);
  }
  return [g,stats(['父校正角',anAng(-a)],['子校正角',anAng(u),1],['合成方向',anAng(-a+u+b)])]
 },[['同一参考',()=>[50,0,0]],['不同参考',()=>[50,15,-35]]]);
};
experiments.anIK=c=>{
 const branch=['负角支','正角支'];
 diagram(c,'两段平面连杆的两个逆解与可达环域',322,[['目标半径',0,5,2.5,.05],['方位',-180,180,30,1,anAng],['弯曲方向',0,1,1,1,i=>branch[i]]],(r,d,k)=>{
  const l=clip(r,.5,3.5),v=(l*l-6.25)/6,phi=Math.acos(clip(v,-1,1))*(k?1:-1),a=d*anDeg-Math.atan2(1.5*Math.sin(phi),2+1.5*Math.cos(phi));
  const o=[230,161],s=24.5,e=anPolar(o,2*s,-a/anDeg),h=anPolar(e,1.5*s,-(a+phi)/anDeg),t=anPolar(o,s*r,-d);
  let g=anTitle('Inverse Kinematics   ·   a = 2，b = 1.5')+dot(...o,3.5*s,leaf,'opacity=".65"')+dot(...o,.5*s,anBg)+[.5,3.5].map(u=>anArc(o,s*u,0,360,line,1.4)).join('')+seg(80,o[1],379,o[1],line,1,anDash)+anSeg(o,t,clay,1.7,anDash)+anBone(o,e,ink,9)+anBone(e,h,anSlate,9)+anDot(o,ink)+anDot(e,ink)+anDot(h,anSlate)+anArc(t,8,0,360,clay,2.3)+anKey(54,309,'可达环带',line)+anKey(208,309,'目标',clay)+anKey(336,309,'末端',anSlate);
  return [g,stats(['θ₁',anFmt(a/anDeg)],['θ₂',anFmt(phi/anDeg)],['残差',anFmt(Math.hypot(...anSub(t,h))/s),1])]
 },[['两支切换',v=>[v[0],v[1],1-v[2]]],['完全伸展',()=>[3.5,0,1]],['超出范围',()=>[4.8,30,1]]]);
};

const anHerm=(t,v,w,s,u)=>v+(s+((3*(w-v)-2*s-u)+(2*(v-w)+s+u)*t)*t)*t;
const anPrime=(t,v,w,s,u)=>s+(2*(3*(w-v)-2*s-u)+3*(2*(v-w)+s+u)*t)*t;
function anChart(lo,hi,mi,ma,x0=46,w=375,y0=53,h=169){
 const x=t=>x0+w*(t-lo)/(hi-lo),y=z=>y0+h*(ma-z)/(ma-mi),p=(t,z)=>[x(t),y(z)];
 const axes=(xt,yt)=>xt.map(t=>seg(x(t),y0,x(t),y0+h,anFaint,1)+text(x(t),y0+h+21,anFmt(t,2))).join('')+yt.map(z=>seg(x0,y(z),x0+w,y(z),z===0?line:anFaint,z===0?1.6:1)+text(x0-10,y(z)+5,anFmt(z,2),'','end')).join('')+seg(x0,y0,x0,y0+h,line,1.5);
 const fn=(f,c=ink,a=lo,b=hi,r=2.6,d='')=>curve(161,u=>{const t=a+(b-a)*u;return p(t,f(t))},c,r,d);
 const here=(t,z,c=clay)=>seg(x(t),y0,x(t),y0+h,c,1.6,anDash)+anDot(p(t,z),c,5);
 return {p,x,y,axes,fn,here}
}
experiments.anKeyframes=c=>{
 const modes=['阶梯','线性','三次'],v=[28,-34,50,45,20,-15],a=anChart(0,5,-60,75,43,244,61,174);
 diagram(c,'一个铰链的六个关键角，比较保持、线性与端点零速度插值',302,[['时刻',0,5,1.6,.01],['插值',0,2,1,1,i=>modes[i]]],(t,k)=>{
  const value=z=>{
   const i=Math.min(4,Math.floor(z)),u=z-i;
   return z===5?v[5]:k===2?anHerm(u,v[i],v[i+1],0,0):k===1?v[i]*(1-u)+v[i+1]*u:v[i]
  };
  const i=Math.min(4,Math.floor(t)),f=t-i,r=value(t),m=k===2?anPrime(f,v[i],v[i+1],0,0):k===1?v[i+1]-v[i]:0;
  let g=anTitle('关节角度随时间的变化')+a.axes([0,1,2,3,4,5],[-45,0,45]);
  for(let j=0;j<5;j++)g+=k?a.fn(value,ink,j,j+1):anSeg(a.p(j,v[j]),a.p(j+1,v[j]),ink,2.6)+anSeg(a.p(j+1,v[j]),a.p(j+1,v[j+1]),line,1.6,anDash);
  g+=v.map((s,j)=>anDot(a.p(j,s),ink)).join('')+a.here(t,r);
  const o=[340,154],u=anPolar(o,87,-r);
  g+=anArc(o,87,-50,34,line,1.5)+anSeg(o,[430,154],line,1.2,anDash)+anBone(o,u,ink,12)+anDot(o,ink,6)+anDot(u,clay,6)+text(381,253,anAng(r),'legend')+anKey(75,291,'关键帧',ink)+anKey(260,291,'当前姿态',clay);
  const knot=t===Math.floor(t)&&t!==0&&t!==5;
  return [g,stats(['当前角度 °',anFmt(r)],['角速度 °/s',knot&&k!==2?'不连续':anFmt(m),1])]
 },anBtn(modes,1));
 anAnimate(c,0,5000)
};
experiments.anRunge=c=>{
 const real=x=>1/(1+25*x*x);
 diagram(c,'区间边界上等距节点与 Chebyshev 节点的高次插值振荡',309,[['节点数',6,18,16,2],['节点',0,1,0,1,i=>i?'非等距':'等距']],(n,z)=>{
  const v=N(n,i=>z?-Math.cos(Math.PI*(2*i+1)/(2*n)):-1+2*i/(n-1)),values=v.map(real);
  const weights=v.map((x,i)=>v.reduce((s,y,j)=>i===j?s:s/(x-y),1));
  const f=x=>{
   let a=0,b=0;
   for(let i=0;i<n;i++){
    if(Math.abs(x-v[i])<1e-10)return values[i];
    const w=weights[i]/(x-v[i]);a+=w*values[i];b+=w;
   }
   return a/b
  };
  const ts=N(601,i=>-1+2*i/600),vals=ts.map(f),err=Math.max(...ts.map((x,i)=>Math.abs(vals[i]-real(x))));
  const top=Math.max(1.1,Math.max(...vals)*1.05),bot=Math.min(-.08,Math.min(...vals)*1.08),a=anChart(-1,1,bot,top,55,357,47,196);
  let g=anTitle((n-1)+' 次以内    ·    '+(z?'Chebyshev 节点':'等距节点'))+a.axes([-1,-.5,0,.5,1],[0,1,...(top>2.15?[2]:[]),...(bot<-1?[-1]:[])])+a.fn(real,ink,-1,1,2.7)+curve(601,x=>a.p(2*x-1,vals[Math.round(x*600)]),clay,2.1)+v.map((x,i)=>anDot(a.p(x,values[i]),anSlate,4)).join('')+anKey(39,298,'原函数',ink)+anKey(186,298,'插值',clay)+anKey(319,298,'节点',anSlate);
  return [g,stats(['601 点最大误差',anFmt(err,4),1],['f(0.95)',anFmt(f(.95),4)],['原值',anFmt(real(.95),4)])]
 },anBtn(['等距取点','Chebyshev 取点'],1));
};
experiments.anHermite=c=>{
 const a=anChart(0,1,-.55,1.55);
 diagram(c,'Hermite 三次曲线的两个端点导数及途中的值和斜率',290,[['起点切线 u₁',-3,4,0,.25],['终点切线 u₂',-3,4,0,.25],['参数 t',0,1,.35,.01]],(m,n,t)=>{
  const f=v=>anHerm(v,0,1,m,n),r=anPrime(t,0,1,m,n);
  let g=anTitle('Cubic Hermite   ·   S(0) = 0，S(1) = 1')+a.axes([0,.25,.5,.75,1],[-.5,0,.5,1,1.5])+a.fn(f)+a.here(t,f(t));
  for(let i of [0,1]){
   const b=i?n:m,u=i?-1:1,z=i+u*Math.min(.22,.45/(Math.abs(b)||1));
   g+=anArrow(a.p(i,i),a.p(z,i+b*(z-i)),anSlate,2.3)+anDot(a.p(i,i),ink);
  }
  g+=anKey(76,280,'端点切线',anSlate)+anKey(257,280,'当前插值',clay);
  return [g,stats(['S(t)',anFmt(f(t),4)],['dS / dt',anFmt(r,4),1],['H₂(t)',anFmt(t*(1-t)**2,4)],['H₃(t)',anFmt(t*t*(t-1),4)])]
 },[['零起止速度',()=>[0,0,.35]],['匀速',()=>[1,1,.35]],['过冲',()=>[2,-2,.72]]]);
 anAnimate(c,2,4000)
};
experiments.anCatmull=c=>{
 const a=anChart(0,3,-2.5,3);
 diagram(c,'Catmull–Rom 曲段的切线尺度与相邻点的影响',295,[['切线倍率 λ',0,2,.5,.05],['前一点 p₀',-2,2,-1,.25],['后一点 p₃',-2,2,2,.25]],(k,r,z)=>{
  const v=[r,1,0,z],m=-k*r/2,n=k*(z-1)/2;
  const f=t=>anHerm(t-1,1,0,m,n);
  let g=anTitle('p₁ → p₂   ·   等间距控制点')+a.axes([0,1,2,3],[-2,-1,0,1,2,3])+a.fn(t=>anHerm(t,r,1,1-r,m),line,0,1,2,anDash)+a.fn(f,ink,1,2,3.7)+a.fn(t=>anHerm(t-2,0,z,n,z),line,2,3,2,anDash);
  g+=anSeg(a.p(.66,1-.34*m),a.p(1.34,1+.34*m),clay,2.4)+anSeg(a.p(1.66,-.34*n),a.p(2.34,.34*n),clay,2.4)+v.map((p,i)=>anDot(a.p(i,p),i===0||i===3?anSlate:ink,6)).join('')+anKey(46,283,'邻点',anSlate)+anKey(176,283,'端点切线',clay)+anKey(327,283,'曲段',ink);
  return [g,stats(['m₁',anFmt(m)],['m₂',anFmt(n)],['中点值',anFmt(f(1.5),4),1])]
 },[['原图系数',v=>[.5,v[1],v[2]]],['均匀 Catmull–Rom',v=>[1,v[1],v[2]]]]);
};
experiments.anSlerp=c=>{
 diagram(c,'等时间采样的 SLERP 和归一化线性四元数插值转角',305,[['时间 t',0,1,.25,.005],['刚体总转角',0,180,160,1,anAng]],(t,d)=>{
  const half=d*anDeg/2,f=u=>Math.atan2(u*Math.sin(half),1-u+u*Math.cos(half))*2/anDeg;
  let g=anTitle('等时间间隔下的刚体朝向');
  for(let i of [0,1]){
   const o=[116+i*228,175],r=u=>i?f(u):u*d;
   g+=anArc(o,88,0,-d,line,1.7)+anSeg(o,[o[0]+88,o[1]],line,1.4,anDash);
   g+=N(9,j=>anDot(anPolar(o,88,-r(j/8)),i?anSlate:ink,4.3)).join('');
   g+=anArrow(o,anPolar(o,80,-r(t)),clay,3.5)+anDot(o,ink)+text(o[0],219,i?'NLERP':'SLERP','legend')+text(o[0],249,anAng(r(t)),'legend');
  }
  g+=anKey(58,294,'每隔 1/8 时间',ink)+anKey(282,294,'当前方向',clay);
  return [g,stats(['SLERP °',anFmt(d*t)],['NLERP °',anFmt(f(t))],['转角差 °',anFmt(f(t)-d*t),1])]
 },[['四分之一',v=>[.25,v[1]]],['中点',v=>[.5,v[1]]],['四分之三',v=>[.75,v[1]]]]);
 anAnimate(c,0,4800)
};

const anSwatch=[[62,112,119],[224,168,126],[153,180,140],[122,105,145]];
const anColor=w=>'rgb('+N(3,j=>Math.round(sum(w.map((u,i)=>anSwatch[i][j]*u)))).join(',')+')';
experiments.anBilinear=c=>{
 const wt=(s,t)=>[(1-s)*(1-t),t*(1-s),s*(1-t),s*t];
 let bg='';
 for(let y=0;y<19;y++)for(let x=0;x<25;x++)bg+=rect(46+10*x,53+10*y,10.35,10.35,anColor(wt(y/18,x/24)),0);
 diagram(c,'矩形四角的颜色按横纵方向的双线性权重组成新颜色',295,[['纵向 s',0,1,.3,.01],['横向 t',0,1,.6,.01]],(s,t)=>{
  const w=wt(s,t),u=46+250*t,v=53+190*s;
  let g=anTitle('Bilinear Interpolation')+bg+seg(u,53,u,243,anBg,1.65,anDash)+seg(46,v,296,v,anBg,2.3)+anDot([u,v],anColor(w),9);
  ['p11','p12','p21','p22'].forEach((z,i)=>{
   const x=i%2?296:46,y=i<2?53:243;
   g+=anDot([x,y],anColor(w.map((t,k)=>i===k?1:0)),6)+text(x+(i%2?11:-11),y+5,z,'legend',i%2?'start':'end');
  });
  g+=rect(345,107,88,83,anColor(w),6)+text(389,218,'插值色','legend')+text(172,282,'纵向 s ↓    横向 t →','legend');
  return [g,stats(...w.map((x,i)=>[['w₁₁','w₁₂','w₂₁','w₂₂'][i],anFmt(x,4)]))]
 },[['中心',()=>[.5,.5]],['左边',()=>[.3,0]],['右下角',()=>[1,1]]]);
};
experiments.anBlend=c=>{
 diagram(c,'重心坐标把三种步幅控制量按面积权重混合',315,[['高度比例',0,1,.45,.01],['左右比例',0,1,.33,.01]],(u,v)=>{
  const w=[u,(1-u)*(1-v),(1-u)*v],dist=[.6,1.2,2.4],p=[[147,56],[42,244],[257,244]],pos=N(2,i=>sum(w.map((z,j)=>p[j][i]*z)));
  let g=anTitle('Blend Space   ·   三个步幅样本');
  const colors=[leaf,blush,sky];
  for(let j=0;j<3;j++)g+=anPoly([pos,p[(j+1)%3],p[(j+2)%3]],colors[j],.95);
  for(let j=0;j<3;j++)g+=anSeg(p[j],p[(j+1)%3],ink,1.7)+anSeg(pos,p[j],ink,1.2)+anDot(p[j],ink);
  g+=anDot(pos,clay,6)+text(148,45,'A  ·  0.6','legend')+text(51,271,'B  ·  1.2','legend')+text(239,271,'C  ·  2.4','legend');
  w.forEach((v,i)=>{g+=text(292,90+i*61,['A','B','C'][i],'legend','end')+rect(307,75+i*61,129,16,anFaint)+rect(307,75+i*61,v*129,16,colors[i])+text(307,111+i*61,anFmt(v,4),'','start')});
  g+=anTitle('步幅 = 0.6 wA + 1.2 wB + 2.4 wC',306);
  return [g,stats(['wA',anFmt(w[0],4)],['wB',anFmt(w[1],4)],['wC',anFmt(w[2],4)],['混合步幅',anFmt(sum(w.map((x,i)=>x*dist[i])),4),1])]
 },[['顶点 A',()=>[1,0]],['边 BC',()=>[0,.5]],['内部点',()=>[.45,.33]]]);
};
function anSolve(A){
 const rows=A.map(r=>r.slice()),n=rows.length;
 for(let i=0;i<n;i++){
  let pick=i;
  for(let j=i+1;j<n;j++)if(Math.abs(rows[j][i])>Math.abs(rows[pick][i]))pick=j;
  [rows[i],rows[pick]]=[rows[pick],rows[i]];
  const d=rows[i][i];
  for(let j=i;j<=n;j++)rows[i][j]/=d;
  for(let j=0;j<n;j++)if(j!==i){const v=rows[j][i];for(let k=i;k<=n;k++)rows[j][k]-=v*rows[i][k]}
 }
 return rows.map(r=>r[n])
}
experiments.anRBF=c=>{
 const pts=[[.1,.3],[.22,.85],[.53,.48],[.71,.12],[.9,.75]],y=[.8,.45,1,.6,.2];
 let cache;
 diagram(c,'改变高斯径向基函数宽度，重算线性系统并观察插值曲面',311,[['尺度 c',.08,1,.35,.01],['查询 x',0,1,.48,.01],['查询 y',0,1,.28,.01]],(h,x,z)=>{
  const phi=(a,b)=>Math.exp(-(((a[0]-b[0])**2+(a[1]-b[1])**2)/(h*h)));
  if(!cache||cache.h!==h){
   const w=anSolve(pts.map((p,i)=>[...pts.map(q=>phi(p,q)),y[i]])),f=p=>sum(w.map((v,i)=>v*phi(p,pts[i])));
   const proj=(x,y,z)=>[230+(x-y)*185,163+91*(x+y)-107*z];
   let g='';
   for(let j=0;j<=20;j++)for(let i=0;i<=20;i++){
    const vs=[[i,j],[i+1,j],[i+1,j+1],[i,j+1]].map(([a,b])=>{const u=a/21,v=b/21,t=f([u,v]);return [proj(u,v,t),t]});
    const t=clip(avg(vs.map(v=>v[1])),0,1);
    g+=anPoly(vs.map(v=>v[0]),anColor([t,1-t]),.57)
   }
   for(let i=0;i<=14;i++){
    g+=curve(41,u=>proj(u,i/14,f([u,i/14])),ink,.8,'opacity=".65"')+curve(41,v=>proj(i/14,v,f([i/14,v])),ink,.8,'opacity=".65"');
   }
   pts.forEach((p,i)=>{g+=anDot(proj(...p,y[i]),ink,4.8)});
   cache={h,f,proj,g,res:Math.max(...pts.map((p,i)=>Math.abs(f(p)-y[i])))};
  }
  const {f,proj,g,res}=cache,t=f([x,z]);
  let art=anTitle('Gaussian RBF   ·   五个观测点')+'<g transform="translate(0 -13) scale(1 .855)">'+g+anDot(proj(x,z,t),clay,7)+'</g>'+anKey(69,299,'给定样本',ink)+anKey(248,299,'查询结果',clay);
  return [art,stats(['插值值',anFmt(t,4),1],['样本最大残差',res<1e-10?'< 10⁻¹⁰':anFmt(res,9)])]
 },[['窄核',v=>[.12,v[1],v[2]]],['宽核',v=>[.8,v[1],v[2]]],['样本 3',v=>[v[0],.53,.48]]]);
};

experiments.anInertial=c=>{
 const a=anChart(0,10,0,5);
 diagram(c,'恒定加速度偏差在静止状态下积成位置漂移',300,[['偏差 b · m/s²',0,.1,.03,.005],['时间 T · s',0,10,6,.05]],(b,t)=>{
  const err=v=>b*v*v/2;
  let g=anTitle('位置误差 (m)    ·    时间 (s)')+a.axes([0,2,4,6,8,10],[0,1,2,3,4,5])+a.fn(err)+a.here(t,err(t))+a.fn(v=>err(t)+b*t*(v-t),anSlate,Math.max(t/2,t-1.5),Math.min(10,t+1.5),2.3)+anKey(41,285,'位置漂移',ink)+anKey(228,285,'切线斜率 = 速度误差',anSlate);
  return [g,stats(['速度误差 m/s',anFmt(t*b,4)],['位置误差 m',anFmt(err(t),4),1])]
 },[['5 秒',v=>[v[0],5]],['10 秒',v=>[v[0],10]]]);
 anAnimate(c,1,5500)
};
experiments.anStereo=c=>{
 diagram(c,'双目三角测量的真实射线交点和一个像素的视差误差',296,[['基线 B · m',.1,1,.45,.05],['距离 Z · m',1,10,4,.1]],(b,z)=>{
  const d=800*b/z,u=800*b/(d+1);
  const p=[230,225-z*17],l=[230-148*b,225],r=[230+148*b,225];
  let g=anTitle('平行双目  ·  焦距 800 px')+grid(56,51,348,174,58,34)+seg(52,225,408,225,line,1.3)+seg(230,225,230,p[1],line,1.8,anDash);
  for(let x of [l,r]){
   g+=anSeg(x,p,ink,2.4)+seg(x[0]-(x===l?12:124*b),212,x[0]+(x===l?124*b:12),212,anSlate,2.6)+anDot(x,ink)+anDot([x[0]+(230-x[0])*13/(z*17),212],clay,4)
  }
  g+=anDot(p,clay,6.5)+text(l[0]-17,246,'L','legend')+text(r[0]+17,246,'R','legend')+text(230,249,'B','legend')+anTitle('水平与纵深按不同尺度绘制',287);
  return [g,stats(['视差 px',anFmt(d)],['多 1 px 时深度 m',anFmt(u)],['深度偏差 cm',anFmt(100*(u-z)),1])]
 },[['近处',v=>[v[0],2]],['远处',v=>[v[0],8]]]);
};
experiments.anEdit=c=>{
 const a=anChart(0,8,-2.4,2.4);
 diagram(c,'在给定时刻替换一帧位置，连续修正曲线仅影响局部窗口',299,[['编辑时刻',2,6,4,.1],['半宽 h',.3,2,1.6,.1],['位移 Δ',-1.5,1.5,1,.1]],(t,h,b)=>{
  const source=u=>.6*Math.cos(u*2)+.25*Math.sin(u*3),delta=u=>anHerm(clip(Math.abs(u-t)/h,0,1),b,0,0,0),dest=u=>source(u)+delta(u);
  let g=anTitle('Motion Displacement Mapping')+rect(a.x(t-h),53,a.x(t+h)-a.x(t-h),169,'#ddd8bc70',0)+a.axes([0,2,4,6,8],[-2,-1,0,1,2])+a.fn(source,line,0,8,2,anDash)+a.fn(delta,anSlate,t-h,t+h,2)+a.fn(dest)+anArrow(a.p(t,source(t)),a.p(t,dest(t)),clay,2.3)+anDot(a.p(t,dest(t)),clay)+anKey(48,285,'原运动',line)+anKey(184,285,'位移',anSlate)+anKey(317,285,'新运动',ink);
  return [g,stats(['原值',anFmt(source(t))],['编辑后',anFmt(dest(t)),1],['半窗处修正',anFmt(delta(t+h/2))])]
 },[['缩窄窗口',v=>[v[0],.7,v[2]]],['扩大窗口',v=>[v[0],2,v[2]]]]);
};
experiments.anFacing=c=>{
 const rotate=([x,y],r)=>[x*Math.cos(anRad(r))-y*Math.sin(anRad(r)),x*Math.sin(anRad(r))+y*Math.cos(anRad(r))];
 diagram(c,'用两个水平朝向与平移将新动作对齐到旧动作的终点',305,[['当前航向',-70,70,15,1,anAng],['新片段航向',-160,160,105,1,anAng],['前进时间',0,1,.65,.01]],(a,b,t)=>{
  const start=[136,156],end=[321,156],raw=u=>[u*86,29*u*u],dir=(z,v)=>anPlus(z,rotate(raw(t),-v));
  const from=dir(start,b),to=anPlus(end,rotate(anSub(from,start),b-a));
  let g=anTitle('新片段原坐标    →    对齐后的世界坐标')+grid(30,47,400,202,40,40)+curve(50,u=>anPlus(start,rotate(raw(u),-b)),line,2.4,anDash)+curve(50,u=>anPlus(end,rotate(raw(u),-a)),ink,3)+curve(50,u=>anPlus(end,rotate([-u*86,0],-a)),anSlate,3);
  g+=anArrow(start,anPolar(start,43,-b),clay)+anArrow(end,anPolar(end,43,-a),clay)+anDot(start,ink)+anDot(end,ink)+anDot(from,clay)+anDot(to,clay)+anKey(28,289,'原轨迹',line)+anKey(178,289,'旧动作',anSlate)+anKey(315,289,'新动作',ink);
  return [g,stats(['校正角 °',a-b],['原位移',anFmt(Math.hypot(...anSub(from,start)))],['对齐后位移',anFmt(Math.hypot(...anSub(to,end))),1])]
 },[['同一方向',v=>[v[0],v[0],v[2]]],['方向相反',()=>[20,-160,.85]]]);
 anAnimate(c,2,4200)
};
experiments.anMatch=c=>{
 const v=[[.13,-.6,1,-.8],[.24,.27,1.2,.25],[.44,.78,.9,.85],[.5,-.05,1.6,.1],[.72,-.65,.65,-.9],[.8,.46,.95,.75],[.95,-.1,1.2,-.2]];
 const a=anChart(0,1,-1,1,51,226,59,178);
 diagram(c,'在二维特征中检索最近帧，比较一个样本与三个邻居的混合位移',308,[['步态特征',0,1,.59,.01],['目标转向',-1,1,.46,.01],['转向权重',.1,4,1,.1]],(x,y,k)=>{
  const p=a.p(x,y),cand=v.map(([u,z],j)=>[Math.hypot(x-u,Math.sqrt(k)*(y-z)),j]).sort(([s],[t])=>s-t).slice(0,3);
  const w=cand.map(([r])=>1/(r+.05)),i=cand[0][1],dp=[2,3].map(h=>sum(cand.map(([,j],m)=>v[j][h]*w[m]))/sum(w));
  let g=anTitle('特征检索   ·   下一步位移')+a.axes([0,.5,1],[-1,0,1]);
  cand.forEach(([,j],m)=>{g+=anSeg(p,a.p(v[j][0],v[j][1]),m?line:clay,1.7,anDash)});
  v.forEach(([u,z,dx,dy],j)=>{
   const o=a.p(u,z);
   g+=anArrow(o,anPlus(o,[15*dx,-15*dy]),j===i?clay:anSlate,2)+anDot(o,j===i?clay:ink,5.3)+text(o[0]-9,o[1]-9,String(j+1),'legend');
  });
  g+=anDot(p,anBg,5)+anArc(p,8,0,360,clay,2.2);
  for(let n=0;n<2;n++){
   const o=[347,114+114*n],d=n?dp:v[i].slice(2);
   g+=seg(319,o[1],437,o[1],line,1,anDash)+anArrow(o,anPlus(o,[47*d[0],-47*d[1]]),n?anSlate:clay,3.1)+anDot(o,ink,4)+text(378,n?173:54,n?'三邻居混合':'单帧 '+(i+1),'legend');
  }
  g+=anKey(45,296,'当前查询',clay)+anKey(232,296,'数据库样本',ink);
  return [g,stats(['帧编号',i+1,1],['最近距离',anFmt(cand[0][0])],['混合 Δx',anFmt(dp[0])],['混合 Δy',anFmt(dp[1])])]
 },[['偏向步态',v=>[v[0],v[1],.2]],['偏向轨迹',v=>[v[0],v[1],3.5]]]);
};
experiments.anTransition=c=>{
 const a=anChart(-.4,1.6,-2.5,2.5);
 diagram(c,'用 Hermite 曲段使动作切换的位置和速度残差同时归零',296,[['初始位置差',-1.6,1.6,1.2,.1],['初始速度差',-2,2,.8,.1],['时长 T',.2,1.6,1,.1],['进度',0,1,.4,.01]],(x,v,h,u)=>{
  const b=t=>.5*Math.sin(t*3),old=t=>b(t)+x+v*t,r=t=>anHerm(t,x,0,h*v,0),z=t=>b(t)+r(clip(t/h,0,1));
  let g=anTitle('切换时刻 t = 0   ·   平滑衰减')+rect(a.x(0),53,a.x(h)-a.x(0),169,'#e7d4ae66',1)+a.axes([-.4,0,.4,.8,1.2,1.6],[-2,-1,0,1,2])+a.fn(b,line,0,1.6,2.4,anDash)+a.fn(old,anSlate,-.4,0)+a.fn(z,ink,0,1.6)+anDot(a.p(0,old(0)),anSlate)+anDot(a.p(h,b(h)),ink)+a.here(h*u,z(h*u))+anKey(29,280,'切换前',anSlate)+anKey(163,280,'新片段',line)+anKey(305,280,'修正后',ink);
  return [g,stats(['时间',anFmt(h*u)],['位置残差',anFmt(r(u)),1],['速度残差',anFmt(anPrime(u,x,0,h*v,0)/h)])]
 },[['开始',v=>[...v.slice(0,3),0]],['窗口末尾',v=>[...v.slice(0,3),1]]]);
 anAnimate(c,3,4200)
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
