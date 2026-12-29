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
const ecDash='stroke-dasharray="5 5"',ecRose='#d69272',ecLite='#fbf6e9',ecWater='#578d9a',ecTan='#ead69b',ecGreen='#9fc5ac';
const ecNum=(x,d=2)=>fmt(+x,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
const ecPiece=(x,y,w,h,label,cl=leaf)=>rect(x,y,w,h,cl,4)+text(x+w/2,y+h/2+5.5,label,'legend');
const ecHead=(s,y=22)=>text(230,y,s,'legend');
const ecKey=(x,y,s,c=ink)=>dot(x,y-5,5,c)+text(x+11,y,s,'','start');
const ecBtns=(names,i=0)=>names.map((s,j)=>[s,v=>v.map((a,k)=>k===i?j:a)]);
const ecArrow=(x,y,X,Y,c=clay,w=2.5)=>{
 const a=Math.atan2(Y-y,X-x);
 return seg(x,y,X,Y,c,w)+[-.5,.5].map(b=>seg(X,Y,X-9*Math.cos(a+b),Y-9*Math.sin(a+b),c,w)).join('');
};
function ecPlane(m=100,n=20,left=47,top=49,w=368,h=193){
 const x=q=>left+q*w/m,y=p=>top+h*(1-p/n),X=x(m),Y=y(0);
 const lineAt=(q,p,Q,P,c=ink,d=2.6,a='')=>seg(x(q),y(p),x(Q),y(P),c,d,a);
 const guide=(q,p,Q,P,c=line)=>lineAt(q,p,Q,P,c,1.55,ecDash);
 const trace=(q,p,c=line)=>guide(q,0,q,p,c)+guide(0,p,q,p,c);
 const point=(q,p,c=clay,r=5)=>dot(x(q),y(p),r,c,'stroke="#fffcf3" stroke-width="1.5"');
 const area=(arr,c=leaf,opacity=.74)=>'<polygon fill="'+c+'" opacity="'+opacity+'" points="'+arr.map(([q,p])=>x(q)+','+y(p)).join(' ')+'"></polygon>';
 const label=(q,p,s,t='legend',a='middle')=>text(x(q),y(p)+5,s,t,a);
 const axis=(qx='Q',py='P',a=[m/2,m],b=[n/2,n])=>seg(left,top-4,left,Y+4,ink,1.5)+seg(left,Y,X+6,Y,ink,1.5)+text(left-7,Y+20,'0','','end')+text(X+15,Y+5,qx,'legend','start')+text(left,top-13,py,'legend')+a.map(u=>seg(x(u),Y,x(u),Y+4,ink)+text(x(u),Y+21,ecNum(u))).join('')+b.map(v=>seg(left-4,y(v),left,y(v),ink)+text(left-8,y(v)+5,ecNum(v),'','end')).join('');
 const fn=(f,c=ink,l=0,r=m,d=2.6,a='')=>curve(101,t=>{let q=l+(r-l)*t;return [x(q),y(f(q))]},c,d,a);
 const straight=(b,k,c=ink,d=2.6,a='')=>{
  let l=0,r=m;
  if(k){const u=-b/k,v=(n-b)/k;l=Math.max(0,Math.min(u,v));r=Math.min(m,Math.max(u,v))}
  else if(b<0||b>n)return '';
  if(r<=l)return '';
  return lineAt(l,b+k*l,r,b+k*r,c,d,a);
 };
 const market=(d=0,s=0,a=false)=>straight(20+d/5,-.2,a?line:ink,a?1.8:2.65,a?ecDash:'')+straight(-s/5,.2,a?line:ecWater,a?1.8:2.65,a?ecDash:'');
 return {x,y,lineAt,guide,trace,point,area,label,axis,fn,straight,market}
}
const ecMarketKeys=(y=286)=>ecKey(100,y,'需求 D',ink)+ecKey(280,y,'供给 S',ecWater);
experiments.ecPPF=c=>{
 const a=ecPlane(1000,3000,69,51,327,187);
 diagram(c,'生产可能性边界及等量增加 B 所放弃的 A',295,[['起始 B',0,900,500,50]],q=>{
  const f=t=>3000-.003*t*t,r=q+100;
  let g=ecHead('生产可能性边界  ·  PPF')+a.area([[0,0],...N(61,i=>[i*1000/60,f(i*1000/60)])],leaf,.48)+a.area([[q,f(q)],[r,f(r)],[q,f(r)]],ecRose,.8)+a.axis('B','A',[250,500,750,1000],[1000,2000,3000])+a.fn(f)+a.trace(q,f(q))+a.trace(r,f(r))+a.lineAt(q,f(q),q,f(r),clay,2.7)+a.lineAt(q,f(r),r,f(r),clay,2.7)+a.point(q,f(q))+a.point(r,f(r))+ecKey(94,286,'可生产的组合',ecGreen)+ecKey(263,286,'B 增加 100',clay);
  return [g,stats(['原有 A',ecNum(f(q))],['放弃 A',ecNum(f(q)-f(r)),1],['每单位 B',ecNum((f(q)-f(r))/100)])]
 },[['200 → 300',()=>[200]],['800 → 900',()=>[800]]]);
};
experiments.ecTrade=c=>{
 diagram(c,'两条生产边界，专业化以后交换鱼与柴得到的消费组合',284,[['每斤鱼换柴',2,11,5,.5],['交换鱼量',1,4,3]],(r,q)=>{
  let g='';
  for(let i=0;i<2;i++){
   const a=ecPlane(10,50,40+224*i,49,147,166),f=i?q:10-q,w=i?50-r*q:r*q;
   g+=text(116+i*224,21,(i?'B  ·  砍柴':'A  ·  捕鱼'),'legend')+a.axis('鱼','柴',[5,10],[25,50])+a.area([[0,0],[0,i?50:25],[i?5:10,0]],leaf,.65)+a.straight(i?50:25,i?-10:-2.5)+a.lineAt(i?0:10,i?50:0,f,w,clay,2.4,ecDash)+a.point(i?0:10,i?50:0,ink)+a.point(f,w)+text(119+i*224,258,'消费  ('+f+', '+ecNum(w)+')','legend');
  }
  g+=ecKey(73,283,'生产边界',ink)+ecKey(249,283,'消费点',clay);
  return [g,stats(['A 多得柴',ecNum(q*(r-2.5))],['B 多得柴',ecNum(q*(10-r))],['合计增量',ecNum(q*7.5),1])]
 },[['A 的成本',v=>[2.5,v[1]]],['互利交换',()=>[5,3]],['B 的成本',v=>[10,v[1]]]]);
};
experiments.ecSameCost=c=>{
 diagram(c,'两组直线生产边界的斜率和分工带来的净变化',280,[['第二组 A 截距',.5,3,1.5,.25]],p=>{
  let g='';
  for(let i=0;i<2;i++){
   const a=ecPlane(2,3,41+221*i,53,156,166),v=i?p:3,q=i?1:2;
   g+=text(118+i*221,23,'生产者 '+(i?'Ⅱ':'Ⅰ'),'legend')+a.axis('B','A',[1,2],[1.5,3])+a.area([[0,0],[0,v],[q,0]],i?blush:leaf)+a.straight(v,-v/q,i?clay:ink)+a.point(1,v-v/q,i?clay:ink)+text(118+i*221,270,'1 B  =  '+ecNum(v/q)+' A','legend');
  }
  return [g,stats(['Ⅰ 机会成本',1.5],['Ⅱ 机会成本',ecNum(p)],['每调配 1 B 可增产 A',ecNum(Math.abs(1.5-p)),1])]
 },[['斜率相同',()=>[1.5]],['Ⅰ 生产 B',()=>[2.5]],['Ⅱ 生产 B',()=>[.75]]]);
};
function ecMove(c,demand){
 const name=demand?'需求':'供给',key=demand?'D':'S',a=ecPlane();
 diagram(c,name+'量沿曲线移动与整条曲线水平移动',300,[['商品价格',5,15,10],[name+'右移量',-20,20,20,5]],(p,s)=>{
  const f=v=>(demand?100-5*v:5*v),q=f(p),b=demand?20:0,k=demand?-.2:.2;
  let g=ecHead(key+' → '+key+'′    ·    '+name+'曲线')+a.axis()+a.straight(b,k,line,2,ecDash)+a.straight(b-k*s,k,ink)+a.guide(0,p,Math.max(q,q+s),p)+a.guide(q+s,0,q+s,p,clay)+a.point(50,10,ecWater);
  if(p!==10)g+=ecArrow(a.x(50),a.y(10),a.x(q),a.y(p),ecWater);
  if(s)g+=ecArrow(a.x(q),a.y(p),a.x(q+s),a.y(p),clay);
  g+=a.point(q,p,ecWater)+a.point(q+s,p)+ecKey(63,289,'沿 '+key+' 的变动',ecWater)+ecKey(248,289,'曲线平移',clay);
  return [g,stats(['初始数量',50],['原曲线上',q],['新曲线上',q+s,1])]
 },[['价格变化',()=>[14,0]],['曲线右移',()=>[10,20]],['曲线左移',()=>[10,-20]]]);
}
experiments.ecDemand=c=>ecMove(c,true);
experiments.ecSupply=c=>ecMove(c,false);
experiments.ecClearing=c=>{
 const a=ecPlane();
 diagram(c,'价格偏离均衡时的需求量、供给量与数量缺口',300,[['价格',2,18,7,.5]],p=>{
  const d=100-5*p,s=5*p;
  let g=ecHead(s>d?'超额供给  ·  价格趋降':s<d?'超额需求  ·  价格趋升':'供求相等  ·  市场出清')+a.axis()+a.market()+a.guide(0,p,100,p)+a.guide(d,0,d,p)+a.guide(s,0,s,p)+a.lineAt(s,p,d,p,clay,5)+a.point(50,10,ink)+a.point(s,p,ecWater)+a.point(d,p,ink)+ecMarketKeys();
  return [g,stats(['需求量',d],['供给量',s],[d<s?'过剩量':d>s?'短缺量':'缺口',Math.abs(s-d),1])]
 },[['短缺',()=>[7]],['出清',()=>[10]],['过剩',()=>[13]]]);
};
experiments.ecStatics=c=>{
 const a=ecPlane();
 diagram(c,'原均衡与需求、供给移位后的新均衡',300,[['需求右移 d',-30,30,20,5],['供给右移 s',-30,30,0,5]],(d,s)=>{
  const p=10+(d-s)/10,q=50+(d+s)/2;
  let g=ecHead('比较静态    ·    (50, 10)  →  ('+q+', '+p+')')+a.axis()+a.market(0,0,true)+a.market(d,s)+a.trace(q,p,clay)+a.point(50,10,line)+a.point(q,p)+ecMarketKeys();
  return [g,stats(['均衡价格',p],['均衡数量',q],['价格变动',ecNum(p-10),1],['数量变动',ecNum(q-50),1])]
 },[['天气炎热',()=>[20,0]],['供给增加',()=>[0,20]],['同时右移',()=>[20,20]]]);
};

experiments.ecMidpoint=c=>{
 const a=ecPlane();
 diagram(c,'交换两个端点，比较起点百分比法与中点法的需求弹性',298,[['A 点价格',1,19,8],['B 点价格',1,19,12]],(p,r)=>{
  const q=100-5*p,s=100-5*r,l=p===r;
  let g=ecHead('同一条需求曲线  ·  A 与 B')+a.axis()+a.straight(20,-.2)+a.trace(q,p)+a.trace(s,r)+a.lineAt(q,p,s,r,clay,4)+a.point(q,p,ink)+a.point(s,r)+a.point((q+s)/2,(p+r)/2,gold,4)+ecKey(50,288,'A  ('+q+', '+p+')',ink)+ecKey(204,288,'中点',gold)+ecKey(307,288,'B  ('+s+', '+r+')',clay);
  return [g,stats(['A → B',l?'—':ecNum(5*p/q,3)],['B → A',l?'—':ecNum(5*r/s,3)],[l?'重合时点弹性':'中点法',ecNum(5*(p+r)/(q+s),3),1])]
 },[['交换 A、B',v=>v.slice().reverse()],['原例',()=>[8,12]]]);
};
experiments.ecElastic=c=>{
 const a=ecPlane(),names=['完全无弹性','缺乏弹性','单位弹性','富有弹性','完全弹性'];
 diagram(c,'同一点的不同斜率及完全弹性与完全无弹性两个极端',292,[['需求形态',0,4,2,1,i=>names[i]]],i=>{
  const b=[Infinity,.4,.2,.1,0][i];
  let g=ecHead('在 (50, 10) 处比较点弹性')+a.axis()+a.guide(50,0,50,20)+a.guide(0,10,100,10);
  for(let t of [.4,.2,.1])g+=a.straight(10+50*t,-t,line,1.3,ecDash);
  g+=(i?a.straight(10+50*b,-b,ink,3.6):a.lineAt(50,0,50,20,ink,3.6))+a.point(50,10)+ecHead(names[i],287);
  return [g,stats(['斜率 k',i?ecNum(-b):'竖直'],['需求弹性',i===4?'∞':ecNum(.2/b),1])]
 },ecBtns(['竖直','较陡','单位','较平','水平']));
};
experiments.ecRevenue=c=>{
 const a=ecPlane(100,20,46,47,161,187),t=ecPlane(20,500,267,47,156,187);
 diagram(c,'需求图中价格乘数量的面积与收益曲线上的高度',294,[['单价 P',1,19,8,.5]],p=>{
  const q=100-5*p;
  let g=text(126,22,'交易矩形','legend')+text(344,22,'收益曲线','legend')+a.area([[0,0],[q,0],[q,p],[0,p]],blush)+a.axis()+a.straight(20,-.2)+a.trace(q,p,clay)+a.point(q,p)+t.axis('P','TR',[10,20],[250,500])+t.fn(x=>(100-5*x)*x)+t.trace(p,p*q)+t.point(p,p*q)+ecHead((p<10?'提价增加收益':p===10?'收益最大':'提价减少收益')+'   ·   P × Q = '+ecNum(p*q),285);
  return [g,stats(['需求量',q],['总收益',ecNum(p*q),1],['点弹性',ecNum(5*p/q,3)],['dTR / dP',100-10*p])]
 },[['缺乏弹性',()=>[8]],['单位弹性',()=>[10]],['富有弹性',()=>[12]]]);
};
experiments.ecPriceControl=c=>{
 const a=ecPlane(),labels=['上限','下限'];
 diagram(c,'价格上下限的约束条件、实际价格和数量缺口',300,[['管制方式',0,1,0,1,i=>labels[i]],['限定价格',2,18,7]],(k,v)=>{
  const p=k?Math.max(v,10):Math.min(v,10),d=100-5*p,s=5*p;
  let g=ecHead('价格'+labels[k]+'    ·    '+(p===10?'原均衡可实现':k?'供给过剩':'需求短缺'))+a.area([[0,v],[100,v],[100,k?0:20],[0,k?0:20]],blush,.38)+a.axis()+a.market()+a.point(50,10,ink)+a.lineAt(0,v,100,v,clay,1.85,ecDash)+a.guide(s,0,s,p)+a.guide(d,0,d,p)+a.lineAt(s,p,d,p,clay,5)+a.point(d,p,ink)+a.point(s,p,ecWater)+ecMarketKeys();
  return [g,stats(['实际价格',p],['需求量',d],['供给量',s],['数量差',Math.abs(s-d),1])]
 },[['上限 7',()=>[0,7]],['下限 13',()=>[1,13]],['上限 13',()=>[0,13]]]);
};
experiments.ecIncidence=c=>{
 const a=ecPlane(80,24),names=['买者','卖者'];
 diagram(c,'两种征税方式的需求或供给移动与买卖双方的实际税负',324,[['向谁征收',0,1,0,1,i=>names[i]],['单位税 t',0,10,5,.5],['需求斜率绝对值',.1,.4,.2,.05],['供给斜率',.1,.4,.2,.05]],(k,t,b,s)=>{
  const h=10+50*b,l=10-50*s,loss=t/(b+s),q=50-loss,p=10+b*loss,r=10-s*loss;
  let g=ecHead(k?'向卖者征税  ·  S 上移':'向买者征税  ·  D 下移')+a.axis('Q','P',[20,40,60,80],[5,10,15,20])+a.straight(h,-b)+a.straight(l,s,ecWater)+a.straight(k?l+t:h-t,k?s:-b,clay,2.5,ecDash)+a.guide(q,0,q,p)+a.guide(0,r,q,r)+a.guide(0,p,q,p)+a.point(50,10,line)+a.lineAt(q,p,q,r,clay,4)+a.point(q,p,ink)+a.point(q,r,ecWater)+ecMarketKeys(285)+ecKey(122,315,k?'税后 S + t':'税后 D − t',clay)+text(296,315,'税楔 = '+ecNum(t),'legend');
  return [g,stats(['成交量',ecNum(q,3)],['买者支付',ecNum(p,3)],['卖者到手',ecNum(r,3)],['买者负担',ecNum(p-10,3),1],['卖者负担',ecNum(10-r,3),1])]
 },[...ecBtns(['向买者征收','向卖者征收']),['需求较陡',v=>[v[0],5,.4,.1]],['供给较陡',v=>[v[0],5,.1,.4]]]);
};
experiments.ecWTP=c=>{
 const a=ecPlane(3,20,55,48,345,187),wtp=[18,14,6];
 diagram(c,'三位买者的支付意愿阶梯和按市场价成交后的消费者剩余',297,[['价格 P',1,20,9]],p=>{
  let g=ecHead('买者的最高支付意愿')+a.axis('Q','P',[1,2,3],[6,14,18]),cs=0,n=0;
  wtp.forEach((u,i)=>{
   if(p<=u){g+=a.area([[i,p],[i+1,p],[i+1,u],[i,u]],ecGreen);cs+=u-p;n++}
   g+=a.lineAt(i,u,i+1,u)+a.lineAt(i+1,u,i+1,wtp[i+1]||0)+a.point(i+1,u,ink,3.5);
  });
  g+=a.lineAt(0,p,3,p,clay,2.5)+ecKey(65,283,'价格 '+p,clay)+ecKey(217,283,'消费者剩余',ecGreen);
  return [g,stats(['成交人数',n],['总支付',n*p],['消费者剩余',cs,1])]
 },[['一人购买',()=>[17]],['两人购买',()=>[10]],['三人购买',()=>[5]]]);
};
experiments.ecSurplus=c=>{
 const a=ecPlane();
 diagram(c,'把交易按估值和成本排序，在均衡价上分解买卖双方的剩余',302,[['成交量',0,50,50,2]],q=>{
  const v=q*(10-.1*q);
  let g=ecHead('P = 10   ·   最高估值与最低成本先成交')+a.area([[0,10],[q,10],[q,20-.2*q],[0,20]],ecGreen)+a.area([[0,10],[q,10],[q,.2*q],[0,0]],blush)+a.axis()+a.market()+a.lineAt(0,10,50,10,line,1.8,ecDash)+a.lineAt(q,20-.2*q,q,.2*q,clay,2.6)+a.point(q,.2*q,ecWater)+a.point(q,20-.2*q,ink)+(q>9?a.label(5,15,'A')+a.label(5,5,'B'):'')+ecKey(50,288,'A  消费者剩余',ecGreen)+ecKey(252,288,'B  生产者剩余',ecRose);
  return [g,stats(['CS',ecNum(v)],['PS',ecNum(v)],['总剩余',ecNum(2*v),1],['边际净收益',ecNum(20-.4*q)])]
 },[['限量 30',()=>[30]],['均衡 50',()=>[50]]]);
};

experiments.ecTaxAreas=c=>{
 const a=ecPlane(70,20,50,50,370,236);
 diagram(c,'税前价格线与税后数量线划分 A 至 F 的剩余、收入和无谓损失',368,[['每单位税额',5,12,8,.5],['征收对象',0,1,0,1,i=>i?'卖者':'买者']],(t,k)=>{
  const q=50-2.5*t,p=10+t/2,s=10-t/2,cf=q*q*.1,loss=1.25*t*t;
  let g=ecHead(k?'向卖者收税   ·   S + t':'向买者收税   ·   D − t')+a.area([[0,20],[0,p],[q,p]],ecGreen)+a.area([[0,0],[0,s],[q,s]],blush)+a.area([[0,p],[q,p],[q,s],[0,s]],ecTan)+a.area([[q,p],[50,10],[q,s]],ecRose)+a.axis('Q','P',[50],[10,20])+a.market()+a.straight(k?t:20-t,k?.2:-.2,clay,2.1,ecDash)+a.lineAt(0,p,q,p,line,1.6)+a.lineAt(0,s,q,s,line,1.6)+a.guide(0,10,50,10,ink)+a.guide(q,0,q,p,ink)+a.point(q,p,ink)+a.point(q,s,ecWater)+a.point(50,10,ink)+text(a.x(q),306,'Q₁','legend')+'<text class="legend" x="36" y="'+(a.y(p)+4)+'" text-anchor="end">P<tspan dy="5" font-size="13">b</tspan></text><text class="legend" x="36" y="'+(a.y(s)+4)+'" text-anchor="end">P<tspan dy="5" font-size="13">s</tspan></text>';
  g+=a.label(.23*q,p+(20-p)*.36,'A')+a.label(.25*q,s*.63,'F')+a.label(q*.45,10+t/4,'B')+a.label(q*.45,10-t/4,'D')+a.label(q+(50-q)*.25,10+.187*t,'C')+a.label(q+(50-q)*.25,10-.187*t,'E');
  g+=ecKey(38,335,'A、F  私人剩余',ecGreen)+ecKey(255,335,'B、D  政府收入',gold)+ecKey(130,361,'C、E  无谓损失',clay);
  return [g,stats(['税后数量',q],['A = F',ecNum(cf,3)],['B + D',ecNum(t*q,3)],['C + E',ecNum(loss,3),1])]
 },ecBtns(['向买者征税','向卖者征税'],1));
};
experiments.ecLaffer=c=>{
 const a=ecPlane(30,400,57,47,355,187);
 diagram(c,'拉弗曲线和税收规模对数量与无谓损失的影响',300,[['单位税 t',0,30,10,.5],['斜率之和',.2,.6,.4,.05]],(t,s)=>{
  const amount=z=>Math.max(0,50-z/s),q=amount(t),peak=25*s,h=50*s;
  let g=ecHead('税收收入   ·   拉弗曲线')+a.axis('t','T',[5,10,15,20,25,30],[100,200,300,400])+a.fn(v=>v*amount(v),ink,0,h)+a.lineAt(h,0,30,0,ink)+a.trace(peak,peak*25)+a.point(peak,peak*25,gold,6)+a.guide(t,0,t,q*t,clay)+a.point(t,q*t)+ecKey(46,284,'最大收入点',gold)+ecKey(264,284,'当前税额',clay);
  return [g,stats(['交易量',ecNum(q,3)],['税收收入',ecNum(t*q,3)],['无谓损失',ecNum(.5*Math.min(t,h)*(50-q),3),1],['峰值税额',ecNum(peak)])]
 },[['税收增加段',()=>[5,.4]],['顶点',()=>[10,.4]],['税收减少段',()=>[17,.4]],['交易消失',()=>[20,.4]]]);
};
experiments.ecWorld=c=>{
 const a=ecPlane(100,20,47,50,370,217);
 diagram(c,'国内价格与世界价格、净出口或净进口及福利区域 A 至 D',332,[['世界价格',3,17,14,.5]],p=>{
  const d=100-5*p,s=5*p,j=p>10,x=Math.min(d,s),z=100-x,b=Math.min(10,p),h=Math.max(10,p);
  let g=ecHead(j?'出口国':p===10?'无价差':'进口国');
  g+=a.area([[0,20],[0,h],[100-5*h,h]],leaf)+a.area([[0,0],[0,b],[5*b,b]],blush)+a.area(j?[[0,10],[50,10],[d,p],[0,p]]:[[0,10],[50,10],[s,p],[0,p]],ecTan)+a.area([[x,p],[z,p],[50,10]],sky,.95)+a.axis()+a.market()+a.guide(0,10,50,10,ink)+a.lineAt(0,p,100,p,clay,1.6)+a.lineAt(x,p,z,p,clay,4.6)+a.point(d,p,ink)+a.point(s,p,ecWater)+a.point(50,10,ink);
  g+=a.label(x*.25,h+(20-h)*.33,'A')+a.label(x*.25,b*.66,'C');
  if(Math.abs(p-10)>=2.5)g+=a.label(10,(p+10)/2,'B')+a.label(50,10+(p-10)*.6,'D');
  g+=ecKey(39,318,'世界价格 '+p,clay)+ecKey(243,318,'D  贸易收益',ecWater);
  return [g,stats(['国内需求',d],['国内供给',s],[j?'出口量':'进口量',Math.abs(s-d),1],['净收益',ecNum(5*(p-10)**2)])]
 },[['出口',()=>[14]],['进口',()=>[6]],['封闭均衡',()=>[10]]]);
};
function ecImports(c,quota){
 const a=ecPlane(100,20,52,47,359,244);
 diagram(c,quota?'进口限额与 E、E′ 两块许可证租金':'小国征收进口关税后的 A 至 G 七个区域',368,quota?[['进口配额',0,60,20,5]]:[['每单位关税',0,6,4,.5]],v=>{
  const t=quota?(60-v)/10:v,p=4+t,s=5*p,d=100-s,m=d-s;
  const g0=a.area([[0,20],[0,p],[d,p]],leaf)+a.area([[0,0],[0,4],[20,4]],blush)+a.area([[0,4],[20,4],[s,p],[0,p]],ecTan)+a.area([[20,4],[s,4],[s,p]],ecRose)+a.area([[d,4],[80,4],[d,p]],ecRose)+a.area([[s,4],[d,4],[d,p],[s,p]],sky);
  let g=ecHead(quota?'配额与许可证租金':'关税与政府收入')+g0+a.axis('Q','P',[20,50,80],[4,10,20])+a.market()+a.lineAt(0,4,100,4,line,1.8)+a.lineAt(0,p,100,p,clay,2.4)+a.guide(s,0,s,p)+a.guide(d,0,d,p)+a.guide(0,10,50,10,ink)+a.lineAt(50,10,d,p,line,1.3,ecDash);
  if(quota)g+=a.lineAt(0,4,20+m,4,ecWater,2.8,ecDash)+a.lineAt(20+m,4,100,(100-m)/5,ecWater,2.8,ecDash);
  g+=a.point(s,p,ecWater)+a.point(d,p,ink)+a.label(12,14,'A')+a.label(5,2.61,'G');
  if(t>=2)g+=a.label(10,4+t/2,'C');
  if(t>=3)g+=a.label(20+3.75*t,4+.35*t,'D')+a.label(80-3.75*t,4+.35*t,'F');
  if(m>=20)g+=a.label(18,(p+10)/2,'B');
  if(m>=10&&t>=1.5&&(!quota||m>=20)){
   if(quota&&v===20)g+=a.label(s+.2*m,4+.69*t,'E')+a.label(s+.8*m,4+.32*t,'E′');
   else if(quota)g+=a.label(50,(p+4)/2,'E + E′');
   else g+=a.label(50,4+t/2,'E');
  }
  g+=ecKey(40,337,'国内价 '+ecNum(p),clay)+ecKey(242,337,'世界价 4',line)+ecKey(40,363,quota?'配额租金':'政府收入',ecWater)+ecKey(242,363,'D + F  损失',ecRose);
  return [g,stats(['国内价格',ecNum(p)],['进口量',m],[quota?'配额租金':'政府收入',ecNum(t*m)],['无谓损失',ecNum(5*t*t),1])]
 },[['自由贸易',()=>[quota?60:0]],['进口 20',()=>[quota?20:4]],['无进口',()=>[quota?0:6]]]);
}
experiments.ecTariff=c=>ecImports(c,false);
experiments.ecQuota=c=>ecImports(c,true);

experiments.ecExternal=c=>{
 const a=ecPlane(100,28);
 diagram(c,'负外部性提高边际社会成本，正外部性提高边际社会收益',320,[['外部影响',0,1,0,1,i=>i?'正':'负'],['单位影响 e',0,8,5,.5]],(k,e)=>{
  const q=50+(k?1:-1)*2.5*e,p=10+e/2;
  let g=ecHead(k?'技术外溢    ·    MSB = MPB + e':'排污    ·    MSC = MPC + e')+a.axis('Q','P',[25,50,75,100],[5,10,15,20,25])+a.area([[50,10],[q,p],[50,10+e]],blush)+a.market()+a.straight(k?20+e:e,k?-.2:.2,clay,2.6)+a.trace(q,p,clay)+a.guide(50,0,50,10)+a.point(50,10,ink)+a.point(q,p)+ecMarketKeys(283)+ecKey(84,313,k?'社会收益 MSB':'社会成本 MSC',clay)+ecKey(291,313,'福利损失',ecRose);
  if(e)g+=ecArrow(a.x(k?20:80),a.y(16),a.x(k?20:80),a.y(16+e),clay);
  return [g,stats(['私人均衡',50],['社会最优',q,1],[k?'应增产':'应减产',ecNum(Math.abs(q-50))],['原损失',ecNum(1.25*e*e,3)])]
 },ecBtns(['负外部性','正外部性']));
};
experiments.ecCoase=c=>{
 const n=['A 有权播放','B 有权安静'];
 diagram(c,'两种初始产权下补偿流向、交易成本和协商后净收益',281,[['初始权利',0,1,0,1,i=>i?'B':'A'],['B 的损害',20,70,50,5],['协商成本',0,20,0]],(k,h,t)=>{
  const gain=(k?40-h:h-40),deal=gain>t,play=deal?!!k:!k;
  const fee=deal?((40+h-t)/2):0;
  const u=play*40+fee*(k?-1:1)-(deal&&k?t:0),v=-play*h+fee*(k?1:-1)-(deal&&!k?t:0);
  let g=ecHead(n[k]) + ecPiece(27,43,130,43,'A  ·  '+(k?'0':'+40'),leaf)+ecPiece(303,43,130,43,'B  ·  '+(k?'0':'−'+h),blush)+text(230,70,k?'安静':'播放','legend');
  g+=seg(32,135,427,135,line,1.3,ecDash)+rect(119,112,222,43,ecLite,7)+text(230,139,deal?(k?'A → B':'B → A')+'   补偿 '+ecNum(fee):'不足以使双方都改善','legend');
  g+=ecPiece(27,184,130,43,'A  ·  '+ecNum(u),leaf)+ecPiece(303,184,130,43,'B  ·  '+ecNum(v),blush)+text(230,211,play?'播放':'安静','legend')+ecHead(deal?'付款方另承担协商成本 '+t:'维持原有安排',269);
  return [g,stats(['A 净收益',ecNum(u)],['B 净收益',ecNum(v)],['总收益',ecNum(u+v),1],['补偿额',ecNum(fee)])]
 },[['A 有权',()=>[0,50,0]],['B 有权',()=>[1,50,0]],['协商成本高',()=>[0,50,15]]]);
};
experiments.ecTaxRate=c=>{
 const a=ecPlane(400,35,55,49,352,189);
 const tax=y=>Math.max(0,y-100)*.1+Math.max(0,y-200)*.2;
 diagram(c,'假设税表中的边际税率阶梯和平均税率曲线',302,[['收入 Y',10,400,250,5]],v=>{
  const m=Math.round(100*(tax(v+1)-tax(v))),r=100*tax(v)/v;
  let g=ecHead('平均与边际税率    ·    假设税表')+a.axis('Y','%',[100,200,300,400],[10,20,30])+a.lineAt(0,0,100,0,clay)+a.lineAt(100,10,200,10,clay)+a.lineAt(200,30,400,30,clay)+a.guide(100,0,100,10)+a.guide(200,10,200,30)+a.fn(y=>100*tax(y)/y,ink,1)+a.guide(v,0,v,m)+a.point(v,r,ink)+a.point(v,m)+ecKey(70,287,'平均税率',ink)+ecKey(260,287,'边际税率',clay);
  return [g,stats(['应纳税额',ecNum(tax(v))],['税后收入',ecNum(v-tax(v))],['平均税率 %',ecNum(r,3),1],['边际税率 %',m])]
 },[['免税段',()=>[80]],['第二档',()=>[150]],['第三档',()=>[250]]]);
};
experiments.ecProduct=c=>{
 const a=ecPlane(9,81,41,54,153,175),b=ecPlane(81,110,272,54,148,175);
 diagram(c,'新增同一名工人在劳动产出与产量成本两条曲线上的对应区间',291,[['工人数 L',1,9,6]],l=>{
  const f=i=>18*i-i*i,u=f(l-1),v=f(l),c=20+10*l;
  let g=text(115,21,'劳动与产出','legend')+text(345,21,'产出与总成本','legend')+a.axis('L','Q',[3,6,9],[40,81])+a.fn(f)+b.axis('Q','TC',[40,81],[20,60,110])+curve(90,t=>[b.x(f(9*t)),b.y(20+90*t)],ink,2.6);
  g+=a.lineAt(l-1,u,l,v,clay,4)+b.lineAt(u,c-10,v,c,clay,4)+a.trace(l,v)+b.trace(v,c)+a.point(l-1,u,clay,4)+a.point(l,v)+b.point(u,c-10,clay,4)+b.point(v,c)+ecHead('第 '+l+' 名工人    ·    ΔL = 1，ΔTC = 10',283);
  return [g,stats(['产出',v],['新增产出',v-u,1],['总成本',c],['每单位增量成本',ecNum(10/(v-u),3)])]
 });
};
const ecVC=q=>12-2*q+q*q/6,ecTC=q=>81/q+ecVC(q),ecMC=q=>12-4*q+.5*q*q;
function ecCostBase(a){
 const end=4+Math.sqrt(70);
 return a.axis('Q','成本',[3,6,9,12],[6,16.5,30])+a.fn(ecMC,ink,0,end)+a.fn(ecTC,clay,2.65,12.35)+a.fn(ecVC,ecWater,0,12.35);
}
const ecCostKeys=()=>ecKey(55,289,'MC',ink)+ecKey(194,289,'ATC',clay)+ecKey(328,289,'AVC',ecWater);
experiments.ecCosts=c=>{
 const a=ecPlane(12.5,39);
 diagram(c,'MC 穿过 AVC 与 ATC 的最低点及平均固定成本下降',303,[['产量 Q',3,12,9,.25]],q=>{
  let g=ecHead('平均与边际成本')+ecCostBase(a)+a.fn(u=>81/u,line,2.1,12.35,1.7,ecDash)+a.guide(q,0,q,Math.max(ecTC(q),ecMC(q)))+a.point(q,ecTC(q))+a.point(q,ecVC(q),ecWater)+a.point(q,ecMC(q),ink)+ecCostKeys();
  return [g,stats(['MC',ecNum(ecMC(q),3)],['ATC',ecNum(ecTC(q),3)],['AVC',ecNum(ecVC(q),3)],['AFC · 虚线',ecNum(81/q,3)])]
 },[['AVC 最低',()=>[6]],['ATC 最低',()=>[9]],['MC > ATC',()=>[11]]]);
};
experiments.ecLongCost=c=>{
 const a=ecPlane(12,27);
 const base=q=>8+Math.max(0,4-q)**2*.6+Math.max(0,q-8)**2*.6,short=(q,k)=>base(q)+.28*(q-k)**2;
 diagram(c,'企业固定在给定厂房规模时的短期成本与可连续调整的长期下包络',300,[['产量 Q',1,11,4,.5],['厂房规模',1,11,6,.5]],(q,k)=>{
  let g=ecHead(q<4?'规模经济':q<=8?'平均成本不变':'规模不经济')+a.axis('Q','ATC',[2,4,6,8,10,12],[8,16,24]);
  for(let v of [2,4,6,8,10,k]){
   const pts=N(181,i=>i/15).filter(x=>short(x,v)<=27);
   g+=a.fn(z=>short(z,v),v===k?clay:line,pts[0],pts.at(-1),v===k?2.7:1.35,v===k?'':ecDash);
  }
  g+=a.fn(base,ink,0,12,3)+a.lineAt(q,base(q),q,short(q,k),gold,2)+a.point(q,base(q),ink)+a.point(q,short(q,k))+ecKey(56,287,'长期单位成本',ink)+ecKey(245,287,'固定厂房规模',clay);
  return [g,stats(['短期 ATC',ecNum(short(q,k))],['长期 ATC',ecNum(base(q))],['差额',ecNum(.28*(q-k)**2),1])]
 },[['小规模',()=>[3,3]],['中等规模',()=>[6,6]],['大规模',()=>[9,9]]]);
};

experiments.ecShutdown=c=>{
 const a=ecPlane(12.5,39);
 diagram(c,'竞争企业的短期供给及利润或亏损矩形',313,[['市场价格 P',1,32,12,.5]],p=>{
  const q=p>=6?4+Math.sqrt(2*(p-4)):0,atc=q?ecTC(q):0,profit=q*(p-ecVC(q))-81;
  let g=ecHead(p<6?'短期停业':p===6?'停业与生产等价':p<16.5?'继续生产  ·  亏损':p===16.5?'经济利润为零':'继续生产  ·  盈利');
  if(q)g+=a.area([[0,p],[q,p],[q,atc],[0,atc]],profit<0?blush:leaf);
  g+=ecCostBase(a)+a.fn(ecMC,ink,6,12.35,4.5)+a.lineAt(0,p,12.5,p,gold,2.4)+a.guide(q,0,q,Math.max(p,atc))+a.point(q,p,ink)+(q?a.point(q,atc):'')+ecCostKeys();
  return [g,stats(['最优产量',ecNum(q,3)],['经济利润',ecNum(profit,3),1],['停业利润',-81],['相对停业增益',ecNum(profit+81,3)])]
 },[['停业',()=>[4]],['亏损生产',()=>[12]],['盈亏平衡',()=>[16.5]],['盈利',()=>[23]]]);
};
experiments.ecEntry=c=>{
 const a=ecPlane(180,31);
 diagram(c,'由行业需求增加到企业进入和长期零利润，短期与长期市场供给',332,[['需求增量',0,72,36,9],['阶段',0,2,1,1,i=>['初始','短期','长期'][i]]],(d,k)=>{
  const n=10+(k===2?d/9:0),dm=k?d:0,dem=p=>90+dm+6*(16.5-p),sup=p=>n*(4+Math.sqrt(2*p-8));
  let l=16.5,r=31;
  for(let i=0;i<60;i++){const p=(l+r)/2;if(sup(p)>dem(p))r=p;else l=p}
  const p=(l+r)/2,q=sup(p),u=q/n;
  let g=ecHead(['初始均衡','短期  ·  企业数固定','长期  ·  进入使利润归零'][k])+a.axis('Q','P',[45,90,135,180],[6,16.5,30])+a.straight(31.5,-1/6,line,1.5,ecDash)+a.straight(31.5+dm/6,-1/6,ink)+a.lineAt(0,16.5,180,16.5,clay,2.5)+a.fn(v=>ecMC(v/n),ecWater,6*n,Math.min(180,(4+Math.sqrt(54))*n))+a.guide(q,0,q,p)+a.point(90,16.5,line)+a.point(q,p,ink)+ecKey(44,287,'市场需求',ink)+ecKey(191,287,'短期市场供给',ecWater)+ecKey(106,315,'长期市场供给  ·  P = 16.5',clay);
  return [g,stats(['企业数',n],['市场价格',ecNum(p,3)],['市场产量',ecNum(q,3)],['单家利润',ecNum((p-ecTC(u))*u,3),1])]
 },ecBtns(['初始','需求增加','长期调整'],1));
};
experiments.ecMonopoly=c=>{
 const a=ecPlane(20,28);
 diagram(c,'上升的 MC 与 MR 或需求相交分别确定垄断产量和有效率的产量',331,[['MC 截距',0,14,4,.5]],m=>{
  const q=(24-m)/3,h=(24-m)/2,p=24-q;
  let g=ecHead('MR = MC    ·    从需求读取价格')+a.area([[q,p],[h,24-h],[q,m+q]],blush)+a.axis('Q','P',[5,10,15,20],[8,16,24])+a.straight(24,-1)+a.straight(24,-2,ecWater)+a.straight(m,1,clay)+a.trace(q,p,ink)+a.guide(h,0,h,24-h)+a.point(q,m+q,clay)+a.point(q,p,ink)+a.point(h,24-h,gold)+ecKey(50,287,'需求 D',ink)+ecKey(193,287,'MR',ecWater)+ecKey(341,287,'MC',clay)+ecKey(60,318,'有效率产量',gold)+ecKey(257,318,'无谓损失',ecRose);
  return [g,stats(['垄断产量',ecNum(q,3)],['垄断价格',ecNum(p,3)],['有效率产量',ecNum(h,3)],['DWL',ecNum(.5*(h-q)*(p-m-q),3),1])]
 },[['原例',()=>[4]],['成本提高',()=>[10]]]);
};
experiments.ecDiscrimination=c=>{
 const a=ecPlane(24,24);
 diagram(c,'统一价格的利润矩形和完全价格歧视的利润三角形',306,[['定价方式',0,1,0,1,i=>i?'完全歧视':'统一'],['固定边际成本',0,16,4]],(k,m)=>{
  const h=24-m,q=k?h:h/2,p=24-q;
  let g=ecHead(k?'逐单位按支付意愿收费':'所有买者支付同一价格');
  if(k)g+=a.area([[0,m],[0,24],[q,m]],ecGreen);
  else g+=a.area([[0,m],[q,m],[q,p],[0,p]],ecGreen)+a.area([[q,m],[q,p],[h,m]],ecRose)+a.area([[0,p],[0,24],[q,p]],sky);
  g+=a.axis('Q','P',[6,12,18,24],[4,14,24])+a.straight(24,-1)+a.straight(m,0,clay)+a.guide(q,0,q,p)+(k?'':a.straight(24,-2,ecWater,1.65,ecDash)+a.guide(0,p,q,p,ink))+a.point(q,p,ink)+a.point(q,m,clay)+ecKey(44,292,'利润',ink)+ecKey(155,292,'消费者剩余',ecWater)+ecKey(322,292,'损失',clay);
  return [g,stats(['销量',q],['利润',ecNum(h*h/(k?2:4)),1],['CS',ecNum(k?0:h*h/8,3)],['DWL',ecNum(k?0:h*h/8,3)])]
 },ecBtns(['统一价格','完全价格歧视']));
};
const ecDifATC=q=>36/q+4+q;
function ecDifference(a,v){
 return a.axis('Q','P',[2,4,6,8,10],[8,16,24,32])+a.straight(v,-1.25)+a.straight(v,-2.5,ecWater)+a.straight(4,2,clay)+a.fn(ecDifATC,gold,1.29,10,2.9)
}
const ecDifKeys=()=>ecKey(50,289,'D',ink)+ecKey(147,289,'MR',ecWater)+ecKey(249,289,'MC',clay)+ecKey(340,289,'ATC',gold);
experiments.ecDifferentiation=c=>{
 const a=ecPlane(10,34);
 diagram(c,'企业进入降低单家企业的需求，直至需求与平均成本相切',303,[['需求截距 a',17.5,31,31,.5]],v=>{
  const q=(v-4)/4.5,p=v-1.25*q,b=ecDifATC(q);
  let g=ecHead(v===22?'长期相切  ·  零利润':v>22?'正利润吸引进入':'亏损引起退出')+a.area([[0,p],[q,p],[q,b],[0,b]],v<22?blush:leaf)+a.straight(31,-1.25,line,1.6,ecDash)+ecDifference(a,v)+a.trace(q,p)+a.guide(0,b,q,b)+a.point(q,4+2*q,ecWater)+a.point(q,b,gold)+a.point(q,p,ink)+ecDifKeys();
  return [g,stats(['销量',ecNum(q,3)],['价格',ecNum(p,3)],['ATC',ecNum(b,3)],['经济利润',ecNum((p-b)*q,3),1])]
 },[['短期盈利',()=>[31]],['长期相切',()=>[22]],['短期亏损',()=>[17.5]]]);
};
experiments.ecCapacity=c=>{
 const a=ecPlane(10,34);
 diagram(c,'零利润下的剩余产能、边际成本加成和局部无谓损失',339,[['对照点',0,2,0,1,i=>['均衡','P = MC','最低 ATC'][i]]],k=>{
  const r=18/3.25,q=[4,r,6][k],p=22-1.25*q,b=4+2*q;
  let g=ecHead(['长期均衡    ·    产量 4','支付意愿等于边际成本','最低平均成本    ·    产量 6'][k])+a.area([[4,17],[4,12],[r,4+2*r]],ecRose)+ecDifference(a,22)+a.guide(4,0,4,17)+a.guide(6,0,6,16)+a.lineAt(4,2,6,2,ink,4)+a.point(6,16,gold)+a.lineAt(q,p,q,b,clay,3)+a.point(q,p,ink)+a.point(q,b,clay)+ecDifKeys()+ecKey(48,325,'产能差额  6 − 4',ink)+ecKey(263,325,'均衡时的 DWL',ecRose);
  return [g,stats(['数量',ecNum(q,3)],['支付意愿',ecNum(p,3)],['MC',ecNum(b,3)],['P − MC',ecNum(p-b,3),1])]
 },ecBtns(['长期均衡','局部有效数量','有效率规模']));
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
