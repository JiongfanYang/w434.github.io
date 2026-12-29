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
// The controls below express percentages in percentage points. Rates in formulas are decimals.
const fnPaper='#fff9ef',fnFaint='#9aaca335',fnBlue='#467b91',fnMint='#80ad91',fnSand='#ead7ae',fnLilac='#baaac0',fnDash='stroke-dasharray="5 5"';
const fnN=(x,d=3)=>fmt(x,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
const fnP=(x,d=2)=>fnN(100*x,d)+'%',fnUnit=x=>fnN(x,3)+'%',fnHead=(s,y=21)=>text(230,y,s,'legend');
const fnKey=(x,y,s,c)=>dot(x,y-5,5,c)+text(x+11,y,s,'','start');
const fnRange=(name,a,b,v,t=1)=>[name,a,b,v,t,fnUnit];
const fnPreset=(name,a)=>[name,()=>a],fnBtn=(labels,k=0)=>labels.map((s,i)=>[s,v=>v.map((x,j)=>k===j?i:x)]);
const fnSelect=(name,names,v=0)=>[name,0,names.length-1,v,1,x=>names[x]];
const fnLink=(p,q,...args)=>seg(...p,...q,...args);
const fnDot=(p,c=clay,r=6)=>dot(...p,r,c,'stroke="'+fnPaper+'" stroke-width="1.8"');
const fnPoly=(a,c=ink,w=2.6,m='')=>path('M'+a.map(p=>p.join(',')).join('L'),c,w,m);
const fnBox=(x,y,w,h,s,b=leaf,cls='')=>rect(x,y,w,h,b,5)+text(x+w/2,y+h/2+5,s,cls);
const fnPOS=x=>Math.max(0,x);
const fnPct=(...a)=>a.map(x=>x/100);
function fnPlot(x0,x1,y0,y1,opt={}){
 const {left=53,right=434,top=47,bottom=233,n=4,m=4,lx=v=>fnN(v,1),ly=v=>fnN(v,1)}=opt;
 const X=x=>left+(x-x0)/(x1-x0)*(right-left),Y=y=>bottom-(y-y0)/(y1-y0)*(bottom-top),pt=(x,y)=>[X(x),Y(y)];
 let g=grid(left,top,right-left,bottom-top,(right-left)/n,(bottom-top)/m);
 for(let i=0;i<=m;i++){
  let v=y0+(y1-y0)*i/m;
  g+=text(left-10,Y(v)+5,ly(v),'','end')
 }
 for(let i=0;i<=n;i++){
  let v=x0+(x1-x0)*i/n;
  g+=text(X(v),bottom+22,lx(v))
 }
 if(y0<0&&y1>0)g+=seg(left,Y(0),right,Y(0),line,1.4);
 if(x0<0&&x1>0)g+=seg(X(0),top,X(0),bottom,line,1.4);
 const f=(func,c=ink,a=x0,b=x1,w=2.65,d='')=>{
  let z=[],parts=[];
  for(let j=0;j<=180;j++){
   const x=a+(b-a)*j/180,v=func(x);
   if(v>=y0-1e-9&&v<=y1+1e-9)z.push(pt(x,v));
   else if(z.length){parts.push(z);z=[]}
  }
  if(z.length)parts.push(z);
  return parts.map(q=>fnPoly(q,c,w,d)).join('')
 };
 const vline=(x,c=line)=>seg(X(x),top,X(x),bottom,c,1.5,fnDash);
 const guide=(x,y,c=clay)=>seg(X(x),bottom,...pt(x,y),c,1.3,fnDash)+seg(left,Y(y),...pt(x,y),c,1.3,fnDash);
 return {X,Y,pt,g,f,vline,guide}
}
function fnBars(entries,base=52,dy=46){
 let mx=Math.max(.0001,...entries.map(a=>Math.abs(a[1])));
 return entries.map(([name,v,c,label],i)=>{
  let y=base+i*dy;
  return text(104,y+19,name,'','end')+rect(115,y,221,27,fnFaint)+rect(115,y,221*Math.abs(v)/mx,27,c)+text(447,y+19,label??fnN(v),v<0?'accent':'','end')
 }).join('')
}
experiments.fnAnnuity=c=>{
 diagram(c,'每期末等额现金流在今天的折现值与在最后一期的终值',300,[['每期 C',50,500,100,10],fnRange('期利率 i',0,20,8,.5),['期数 t',1,14,8]],(a,j,n)=>{
  const r=j/100,v=N(n,i=>a/(1+r)**(i+1)),f=N(n,i=>a*(1+r)**(n-1-i)),w=401/n;
  let g=fnKey(14,21,'折现至 0',fnBlue)+fnKey(175,21,'每期付款',gold)+fnKey(329,21,'积累至 t',ink);
  let y=x=>237-184*x/f[0];
  for(let i=0;i<n;i++){
   let x=36+i*w+w/2,b=Math.min(24,w*.34);
   g+=rect(x-b-1,y(v[i]),b,237-y(v[i]),fnBlue,2)+rect(x+1,y(f[i]),b,237-y(f[i]),ink,2)+text(x,260,i+1)
  }
  g+=seg(24,y(a),445,y(a),gold,2.4,fnDash)+fnHead('付款时点    ·    第 1 期末至第 '+n+' 期末',291);
  return [g,stats(['PV₀',fnN(sum(v),2)],['FVₜ',fnN(sum(f),2),1],['永续年金 PV',j?fnN(a/r,2):'不收敛'])]
 },[fnPreset('等额年金',[100,8,8]),fnPreset('零利率',[100,0,8])]);
};
experiments.fnRates=c=>{
 const freqs=[1,2,4,12,52,365],names=['每年','半年','季度','每月','每周','每日'];
 diagram(c,'给定一年期名义报价后，复利次数和通货膨胀共同决定实际购买力',269,[fnRange('APR',0,20,12,.5),fnSelect('复利',names,3),fnRange('通胀 π',-3,15,4,.5)],(a,k,i)=>{
  const [r,u]=fnPct(a,i),m=freqs[k],eff=(1+r/m)**m-1,lim=Math.expm1(r),real=(1+eff)/(1+u)-1;
  let g=fnHead('同一 APR    ·    一年计息 '+m+' 次');
  g+=fnBars([['名义报价',r,sky,fnP(r)],['有效年率',eff,fnBlue,fnP(eff,4)],['连续复利',lim,fnMint,fnP(lim,4)],['实际收益',real,real<0?clay:ink,fnP(real,4)]]);
  g+=text(230,253,'色条表示幅度，数值保留收益方向');
  return [g,stats(['年内期数',m],['有效年率 %',fnN(100*eff,5)],['实际 %',fnN(real*100,5),1],['近似 %',fnN((eff-u)*100,5)])]
 });
};
experiments.fnBill=c=>{
 diagram(c,'购买同一张短期国债，以面值与买入价作分母分别年化的结果',273,[['价格 P',96,100,99,.05],['到期天数',28,182,91],['年基数',365,366,365]],(p,n,b)=>{
  const d=(100-p)*3.6/n,r=(100-p)*b/(p*n);
  let g=fnHead('T-Bill   ·   到期面值 100')+fnBox(12,51,127,47,'支付 '+fnN(p),leaf)+fnBox(318,51,128,47,'回收 100',blush)+seg(139,74,318,74,ink,1.8)+text(230,62,n+' 天')+text(230,113,'价差 '+fnN(100-p));
  g+=fnBars([['贴现收益率',d,fnBlue,fnP(d,4)],['投资收益率',r,clay,fnP(r,4)]],143,46)+text(230,256,'分母与计日口径分别为 100 / 360 和 P / '+b);
  return [g,stats(['价差',fnN(100-p)],['贴现率 %',fnN(100*d,5)],['投资收益率 %',fnN(100*r,5),1])]
 });
};
experiments.fnBond=c=>{
 diagram(c,'同一面值和期限下的付息债与零息债价格曲线，比较收益率对现金流折现的影响',304,[fnRange('票面利率',0,10,5,.5),fnRange('到期收益率',0,12,6,.1),['期限（年）',1,25,10],['年付息次数',1,2,2]],(j,y,n,m)=>{
  let cpn=j/m,t=n*m,r=x=>x/(100*m),principal=x=>100/(1+r(x))**t,coupon=x=>x?cpn*(1-principal(x)/100)/r(x):cpn*t,price=x=>coupon(x)+principal(x);
  let a=fnPlot(0,12,0,Math.ceil(price(0)/20)*20,{lx:fnUnit,ly:x=>fnN(x,0)}),g=fnKey(48,20,'付息债',ink)+fnKey(195,20,'零息债',fnBlue)+fnKey(331,20,'面值',clay)+a.g+a.f(price)+a.f(principal,fnBlue)+a.f(()=>100,clay,0,12,1.5,fnDash)+a.vline(y);
  g+=fnDot(a.pt(y,price(y)),clay)+fnDot(a.pt(y,principal(y)),fnBlue)+fnHead('到期收益率    ·    面值 100',291);
  return [g,stats(['本金现值',fnN(principal(y),4)],['票息现值',fnN(coupon(y),4)],['价格',fnN(price(y),4),1],['相对面值',y===j?'平价':y>j?'折价':'溢价'])]
 },[fnPreset('平价',[5,5,10,2]),fnPreset('折价',[5,8,10,2]),fnPreset('零票息',[0,5,10,2])]);
};
experiments.fnOrders=c=>{
 const a=['买入','卖出'],b=['市价','限价'];
 diagram(c,'三档买卖盘按价格优先撮合，限价阻止在不可接受的价格成交',281,[fnSelect('方向',a),fnSelect('订单',b,1),['数量',1,150,75],['限价',97,103,102]],(side,k,n,p)=>{
  const sells=[[101,30],[102,50],[103,40]],buys=[[99,40],[98,20],[97,50]];
  let rem=n,cost=0,g=fnHead('Best Bid 99    ·    Best Ask 101    ·    价差 2');
  [buys,sells].forEach((rows,j)=>{
   const x=8+231*j;
   g+=text(x+104,57,j?'卖盘   Ask':'买盘   Bid','legend');
   rows.forEach(([price,vol],i)=>{
    let y=69+i*50,active=side!==j&&(!k||(side?price>=p:price<=p)),q=active?Math.min(vol,rem):0;
    cost+=price*q;rem-=q;
    g+=rect(x,y,211,40,fnFaint)+rect(x,y,211*vol/50,40,j?blush:leaf)+rect(x,y+34,211*q/50,6,ink,1)+text(x+15,y+24,price,'legend','start')+text(x+194,y+24,'成交 '+q+' / '+vol,'','end')
   })
  });
  g+=ntOrderKey(k,side,n,p);
  const slider=c.querySelectorAll('input')[3];slider.disabled=!k;slider.closest('label').style.opacity=k?'1':'.5';
  return [g,stats(['成交股数',n-rem],['余量',rem],['总金额',cost],['均价',n===rem?'—':fnN(cost/(n-rem),4),1])]
 },[fnPreset('扫三档',[0,0,100,102]),fnPreset('限价买入',[0,1,80,101]),fnPreset('限价卖出',[1,1,65,98])]);
 function ntOrderKey(k,s,n,p){return fnKey(30,242,'实际成交',ink)+text(300,242,(k?'限价 '+p:'市价')+'  ·  '+a[s]+' '+n+' 股')+text(230,272,'示例委托簿    ·    从最优报价依次成交')}
};
experiments.fnMargin=c=>{
 const names=['融资买入','卖空'];
 diagram(c,'比较卖空和融资买入两种账户在价格改变时权益比率穿过维持门槛的相反方向',293,[fnSelect('头寸',names),['股价 P',50,155,80,.5],fnRange('维持比例',25,60,50,5)],(j,p,m)=>{
  let cap=j?16000:4000,assets=j?cap:100*p,debt=j?100*p:cap,h=x=>j?160/x-1:1-40/x,limit=j?160/(1+m/100):40/(1-m/100),v=h(p);
  const a=fnPlot(50,155,0,j?2.4:.8,{n:3,ly:z=>fnP(z,0),left:62});
  let g=fnHead(names[j]+'    ·    100 股')+a.g+a.f(h)+a.f(()=>m/100,clay,50,155,2,fnDash)+a.guide(p,v,fnBlue)+fnDot(a.pt(limit,m/100))+fnDot(a.pt(p,v),fnBlue)+fnKey(40,285,'临界点',clay)+fnKey(184,285,'当前比例',fnBlue)+text(395,285,'价格 P');
  return [g,stats(['权益',assets-debt],['比例 %',fnN(v*100,4)],['临界股价',fnN(limit,4),1],['状态',Math.abs(v-m/100)<1e-8?'恰在门槛':v<m/100?'低于要求':'高于门槛']),j]
 },[fnPreset('融资买入',[0,80,50]),fnPreset('卖空',[1,100,50])])
};

experiments.fnIndex=c=>{
 const opt=['原始股数','ABC 一拆二'];
 diagram(c,'同一组成分股的价格加权与市值加权指数，拆股时同步调整价格指数除数',310,[['ABC 末价',35,65,51],['XYZ 末价',24,53,35],fnSelect('拆股',opt)],(a,b,j)=>{
  const div=j?63/44:2,pa=a/(j+1),q=5*(j+1),p=(pa+b)/div,r=(p/44-1)*100,v=(5*a+.5*b)/2.69,s=v-100;
  let g=fnHead('基期 50 与 38    ·    末价按拆股前口径输入');
  [['股票','末价','十亿股','市值'],['ABC',pa,q,pa*q],['XYZ',b,.5,.5*b]].forEach((u,i)=>u.forEach((str,k)=>g+=fnBox(10+111*k,39+36*i,106,33,str,i===1?leaf:i===2?blush:fnFaint)));
  g+=seg(226,167,226,264,ink,1.4);
  [r,s].forEach((v,i)=>{
   let y=180+i*46,w=Math.abs(v)*3.45;
   g+=text(18,y+18,i?'VWI':'PWI','legend','start')+rect(v>=0?226:226-w,y,w,25,v>=0?fnMint:clay)+text(450,y+18,(v>0?'+':'')+fnN(v,2)+'%',v<0?'accent':'','end')
  });
  g+=fnHead('价格指数除数 '+fnN(div,4)+'    ·    市值指数除数 2.69',298);
  return [g,stats(['PWI',fnN(p,4)],['变动 %',fnN(r,4)],['VWI',fnN(v,4),1],['变动 %',fnN(s,4),1]),j]
 },[fnPreset('手稿数据',[51,35,0]),fnPreset('仅拆股',[50,38,1]),fnPreset('拆股后变化',[51,35,1])]);
};
experiments.fnNAV=c=>{
 diagram(c,'基金资产减去负债得到每份净值，市场价格相对净值有正负偏离',245,[['资产（万）',100,300,220,5],['负债（万）',0,50,20],['份额（万）',5,30,20],['交易价',1,30,9.5,.5]],(a,l,n,p)=>{
  let nav=(a-l)/n,x=(p-nav)/nav;
  let g=fnHead('净资产 '+(a-l)+' 万    ÷    '+n+' 万份');
  g+=fnBars([['每份资产',a/n,sky],['每份负债',l/n,blush],['NAV',nav,ink],['成交价',p,clay]],44,44);
  g+=text(230,239,'价差 '+fnN(p-nav)+'    ·    相对净值 '+fnP(x));
  return [g,stats(['NAV',fnN(nav,4)],['偏离 %',fnN(100*x,4),1],['类型',Math.abs(p-nav)<1e-10?'平价':p>nav?'溢价':'折价'])]
 },[fnPreset('溢价',[220,20,20,11]),fnPreset('平价',[220,20,20,10]),fnPreset('折价',[220,20,20,9])]);
};
experiments.fnCov=c=>{
 const a=[-3,1,2,-1,5],m=avg(a),p=a.map(x=>x-m),sd=Math.sqrt(sum(p.map(x=>x*x))/4);
 diagram(c,'五期配对样本的均值、离差乘积、样本协方差与相关系数',294,[['B 第 1 期',-8,8,-2],['B 第 5 期',-8,8,4]],(x,y)=>{
  let b=[x,1,2,-1,y],n=avg(b),q=b.map(v=>v-n),s=q.map((v,i)=>v*p[i]),v=sum(s)/4,t=Math.sqrt(sum(q.map(v=>v*v))/4),r=v/(sd*t);
  let g=fnHead('收益用百分点    ·    离差乘积用百分点²');
  [['期','A','B','A − 均值','B − 均值','乘积'],...a.map((u,i)=>[i+1,u,b[i],fnN(p[i]),fnN(q[i]),fnN(s[i])])].forEach((z,i)=>{
   z.forEach((v,j)=>{let edges=[6,42,96,150,256,363,455];g+=fnBox(edges[j],39+35*i,edges[j+1]-edges[j]-3,32,v,i?j===5?s[i-1]<0?blush:leaf:fnFaint:fnSand)})
  });
  g+=fnHead('离差乘积之和 '+fnN(sum(s))+'    ÷    4',281);
  return [g,stats(['均值 A',fnN(m)],['均值 B',fnN(n)],['协方差',fnN(v,5),1],['样本相关',fnN(r,5)])]
 },[fnPreset('完全同向',[-3,5]),fnPreset('方向改变',[7,-6]),fnPreset('初始样本',[-2,4])]);
};
function fnRisk(x=30,y=20,z=0){
 return fnPlot(0,x,z,y,{lx:fnUnit,ly:fnUnit,left:62,right:432})
}
experiments.fnUtility=c=>{
 diagram(c,'比较固定期末收入与两状态风险资产的均值方差效用，显示临界风险厌恶系数',303,[['风险厌恶 A',0,20,4,.25]],a=>{
  let v=.14-.5*a*.12**2,p=fnRisk(16,20),g=fnHead('期望收益 E(r)    ·    固定两个备选点')+p.g+p.f(s=>5+.005*a*s*s,fnBlue)+p.guide(12,14)+fnDot(p.pt(12,14),clay)+fnDot(p.pt(0,5),ink);
  g+=text(p.X(12)+18,p.Y(14)-6,'B','legend')+text(p.X(0)+15,p.Y(5)-10,'A','legend')+fnKey(43,291,'与 A 等效用的曲线',fnBlue)+text(422,291,'标准差 σ','','end');
  return [g,stats(['U(A)',.05],['U(B)',fnN(v,5)],['临界 A',12.5],['效用较高',a===12.5?'相同':a<12.5?'B':'A',1])]
 },[fnPreset('A = 4',[4]),fnPreset('无差异',[12.5]),fnPreset('更厌恶风险',[16])]);
};
experiments.fnIndiff=c=>{
 diagram(c,'相同风险厌恶系数下的三条无差异曲线，X 与 Y 的效用相同',298,[['风险厌恶 A',.5,6,3.5,.25],fnRange('效用 U',3,9,5,.5),fnRange('Y 波动率',10,22,17)],(a,u,t)=>{
  const f=x=>u+a*x*x/200,z=fnRisk(24,32);
  let g=fnHead('E(r)    ·    固定效用，改变风险')+z.g+z.f(x=>f(x)-3,line)+z.f(x=>f(x)+3,fnBlue)+z.f(f,ink);
  [6,t].forEach((x,i)=>g+=z.guide(x,f(x))+fnDot(z.pt(x,f(x)),clay)+text(z.X(x)+8,z.Y(f(x))-14,i?'Y':'X','legend'));
  g+=fnKey(30,290,'U − 3%',line)+fnKey(158,290,'U',ink)+fnKey(230,290,'U + 3%',fnBlue)+text(430,290,'标准差 σ','','end');
  return [g,stats(['E(X) %',fnN(f(6),4)],['E(Y) %',fnN(f(t),4)],['U(Y) %',fnN(u)],['Y 处斜率',fnN(a*t/100,4),1])]
 });
};
const fnCALBase=()=>fnRisk(32,20);
experiments.fnCAL=c=>{
 const opts=['P','Q'];
 diagram(c,'两条配置线的斜率与配置比例，无风险端点相同，P 的夏普比率高于 Q',306,[fnSelect('风险组合',opts),['权重 y',0,1.6,.5,.05]],(t,v)=>{
  const s=t?.3:.4,x=(t?10:20)*v,y=5+s*x,z=fnCALBase();
  let g=fnHead('E(r)    ·    rf = 5%')+z.g+z.f(x=>5+.4*x,ink,0,32,t?1.8:3)+z.f(x=>5+.3*x,fnBlue,0,32,t?3:1.8);
  for(let [j,p,q,c] of [['F',0,5,ink],['P',20,13,ink],['Q',10,8,fnBlue]])g+=fnDot(z.pt(p,q),c,5)+text(z.X(p)+4,z.Y(q)+(j==='Q'?24:-13),j,'legend');
  for(let k=1;k<=3;k++)g+=fnDot(z.pt((t?10:20)*k/4,5+(t?3:8)*k/4),gold,3.8);
  g+=z.guide(x,y)+fnDot(z.pt(x,y))+fnKey(43,289,'P   S = 0.4',ink)+fnKey(194,289,'Q   S = 0.3',fnBlue)+text(435,289,'标准差 σ','','end');
  return [g,stats(['风险权重',fnN(v)],['无风险权重',fnN(1-v)],['E(r) %',fnN(y),1],['σ %',fnN(x)]),t]
 },fnBtn(opts))
};
experiments.fnBest=c=>{
 diagram(c,'无差异曲线与 CAL 的切点决定最优风险权重，可以设置不可借款约束',303,[['风险厌恶 A',1.5,10,4,.25],fnSelect('借款',['允许','禁止'])],(a,k)=>{
  const w=2/a,v=k?Math.min(1,w):w,x=20*v,y=5+8*v,u=y-a*x*x/200,p=fnCALBase(),f=x=>5+.4*x;
  let g=fnHead('P    ·    期望 13%    标准差 20%')+p.g+p.f(f,ink,0,k?20:32)+p.f(x=>u+a*x*x/200,fnBlue)+p.guide(x,y)+fnDot(p.pt(20,13),ink,4.7)+fnDot(p.pt(x,y));
  g+=fnKey(19,291,'可行 CAL',ink)+fnKey(151,291,'最优效用',fnBlue)+fnKey(298,291,'最优点',clay)+text(444,291,'σ','','end');
  return [g,stats(['最优 y',fnN(v,5),1],['E(r) %',fnN(y,4)],['σ %',fnN(x,4)],['U',fnN(u/100,5)])]
 },[fnPreset('原例',[4,0]),fnPreset('可借款',[1.5,0]),fnPreset('不借款',[1.5,1])]);
};
experiments.fnKink=c=>{
 diagram(c,'固定 P 时，借款利率高于无风险出借利率，最优解可在两段或折点',304,[['风险厌恶 A',1,5,1.5,.1],fnRange('借款利率',5.5,12,9,.5)],(a,r)=>{
  let ya=2/a,yb=(13-r)/(4*a),v=Math.min(ya,Math.max(1,yb)),x=20*v,f=x=>5+.4*x,h=x=>r+(13-r)*x/20,y=(x<=20?f:h)(x),u=y-a*x*x/200;
  let p=fnRisk(40,24),g=fnHead('E(r)   ·   y = 1 处借贷方向改变')+p.g+p.f(f,ink,0,20)+p.f(h,fnBlue,20,40)+p.f(h,fnBlue,0,20,1.5,fnDash)+p.f(s=>u+a*s*s/200,gold)+p.guide(x,y)+fnDot(p.pt(20,13),ink,5)+fnDot(p.pt(x,y))+text(p.X(20)-14,p.Y(13)-15,'C','legend');
  g+=fnKey(50,293,'a 出借',ink)+fnKey(183,293,'b 借款',fnBlue)+fnKey(319,293,'最优点',clay);
  return [g,stats(['yₐ',fnN(ya,5)],['yᵦ',fnN(yb,5)],['最优 y',fnN(v,5),1],['位置',v<1?'a 段':v>1?'b 段':'C 点'])]
 },[fnPreset('出借',[4,9]),fnPreset('折点',[1.5,9]),fnPreset('借款',[1,7])])
};

// D and E have (mean, standard deviation) = (8,12) and (18,24), in percentage points.
const fnMu=x=>8+10*x,fnVar=(x,r)=>144*(1-x)**2+576*x*x+576*r*x*(1-x);
const fnRiskPt=(x,r)=>[Math.sqrt(Math.max(0,fnVar(x,r))),fnMu(x)];
const fnMin=r=>(144-288*r)/(720-576*r);
const fnTan=(rf,r)=>{
 const a=8-rf,b=18-rf,h=288*r;
 return (144*b-h*a)/(576*a+144*b-h*(a+b))
};
const fnArc=(z,r,c,a=0,b=1,w=2.6,s='')=>curve(201,t=>z.pt(...fnRiskPt(a+t*(b-a),r)),c,w,s);
const fnEnds=z=>fnDot(z.pt(12,8),ink,5)+fnDot(z.pt(24,18),ink,5)+text(z.X(12)-5,z.Y(8)+21,'D','legend')+text(z.X(24),z.Y(18)-12,'E','legend');
experiments.fnDiversify=c=>{
 diagram(c,'改变 D 与 E 的相关系数，组合可行集从直线逐步向左弯曲',303,[['相关 ρ',-1,1,.3,.05],['E 权重 x',0,60,30,1,v=>fnN(v/60,4)]],(r,count)=>{
  const x=count/60;
  let z=fnRisk(28,20),v=fnRiskPt(x,r),g=fnHead('E(r)    ·    D 与 E 的可行集')+z.g;
  for(let [j,col] of [[1,line],[.3,gold],[0,fnBlue],[-1,fnLilac]])g+=fnArc(z,j,col,0,1,1.8,fnDash);
  g+=fnArc(z,r,ink,0,1,3)+fnEnds(z)+z.guide(...v)+fnDot(z.pt(...v));
  g+=fnKey(14,291,'ρ = 1',line)+fnKey(112,291,'0.3',gold)+fnKey(192,291,'0',fnBlue)+fnKey(263,291,'−1',fnLilac)+fnKey(337,291,'当前曲线',ink);
  return [g,stats(['E(r) %',fnN(v[1],5)],['σ %',fnN(v[0],5),1],['降幅（百分点）',fnN(12+12*x-v[0],5)])]
 },[fnPreset('完全同向',[1,30]),fnPreset('不相关',[0,30]),fnPreset('完全抵消',[-1,20])]);
};
experiments.fnMVP=c=>{
 diagram(c,'计算最小方差点、有效前沿和最大效用点，比较无差异曲线切点与边界解',306,[['相关 ρ',-.8,.45,.1,.05],['风险厌恶 A',.5,12,4,.25]],(r,a)=>{
  let v=fnMin(r),w=clip(v+1000/(a*(720-576*r)),0,1),u=fnMu(w)-a*fnVar(w,r)/200,z=fnRisk(28,24);
  let g=fnHead('不允许卖空    ·    E(r) 对 σ')+z.g+fnArc(z,r,line,0,v,2,fnDash)+fnArc(z,r,ink,v,1,3.3)+z.f(x=>u+a*x*x/200,fnBlue)+fnEnds(z);
  g+=fnDot(z.pt(...fnRiskPt(v,r)),gold)+fnDot(z.pt(...fnRiskPt(w,r)),clay);
  g+=fnKey(16,293,'MVP',gold)+fnKey(104,293,'有效前沿',ink)+fnKey(233,293,'无差异曲线',fnBlue)+fnKey(374,293,'最优点',clay);
  return [g,stats(['MVP 权重',fnN(v,5)],['最优 E 权重',fnN(w,5),1],['最优 U',fnN(u/100,5)],['最小 σ %',fnN(fnRiskPt(v,r)[0],5)])]
 },[fnPreset('内部相切',[.1,4]),fnPreset('边界解',[.1,.5]),fnPreset('提高风险厌恶',[.1,10])])
};
experiments.fnTangent=c=>{
 diagram(c,'对不同 E 权重计算配置线斜率，最大夏普比率时直线与前沿相切',305,[fnRange('无风险 r',1,5,3,.25),['相关 ρ',-.4,.35,.1,.05],['E 权重 x',0,1,.25,.000001]],(f,r,x)=>{
  const v=fnTan(f,r),m=u=>(fnMu(u)-f)/fnRiskPt(u,r)[0],z=fnRisk(32,32);
  let g=fnHead('从 F 到风险组合    ·    配置线斜率')+z.g+fnArc(z,r,line,0,1,2.6)+z.f(s=>f+m(x)*s,fnBlue,0,32,2,fnDash)+z.f(s=>f+m(v)*s,ink)+fnEnds(z);
  g+=fnDot(z.pt(0,f),ink)+fnDot(z.pt(...fnRiskPt(v,r)),clay,6.5)+fnDot(z.pt(...fnRiskPt(x,r)),fnBlue,4.6);
  g+=fnKey(23,291,'最大斜率 CAL',ink)+fnKey(196,291,'切点 T',clay)+fnKey(324,291,'所选组合',fnBlue);
  return [g,stats(['切点 E 权重',fnN(v,6)],['最大 S',fnN(m(v),6),1],['当前 S',fnN(m(x),6)])]
 },[['移到切点',([f,r])=>[f,r,fnTan(f,r)]],fnPreset('仅持有 D',[3,.1,0]),fnPreset('仅持有 E',[3,.1,1])])
};
experiments.fnFrontier=c=>{
 const opts=['同一利率','禁止借款','借款更贵'];
 diagram(c,'有效边界在同一利率、无法借款和借款利率较高时分别由一、二和三段构成',310,[fnSelect('条件',opts,2),fnRange('出借利率',1,3.5,2,.5),fnRange('借款利率',4,7,6,.25)],(p,f,b)=>{
  let r=.1,v=fnTan(f,r),w=fnTan(b,r),z=fnRisk(32,24),a=fnRiskPt(v,r),d=fnRiskPt(w,r);
  const loan=c.querySelectorAll('input')[2];loan.disabled=p!==2;loan.closest('label').style.opacity=p===2?'1':'.5';
  let g=fnHead('有效边界   ·   '+opts[p])+z.g+fnArc(z,r,line,0,1,1.8,fnDash);
  g+=z.f(s=>f+(a[1]-f)*s/a[0],ink,0,p?a[0]:32,3.6);
  if(p)g+=fnArc(z,r,clay,v,p===1?1:w,4);
  if(p===2)g+=z.f(s=>b+(d[1]-b)*s/d[0],fnBlue,d[0],32,3.5)+fnDot(z.pt(...d),fnBlue)+text(z.X(d[0])-9,z.Y(d[1])-16,'Q','legend');
  g+=fnDot(z.pt(...a),ink)+text(z.X(a[0])+13,z.Y(a[1])+16,'P','legend')+fnDot(z.pt(0,f),ink)+fnKey(21,295,p?'出借':'借贷',ink);
  if(p)g+=fnKey(149,295,'风险资产前沿',clay);
  if(p===2)g+=fnKey(335,295,'借入',fnBlue);
  return [g,stats(['边界段数',p+1],['P 的 E 权重',fnN(v,5)],['Q 的 E 权重',p===2?fnN(w,5):'—',1]),p]
 },fnBtn(opts))
};
experiments.fnOLS=c=>{
 diagram(c,'八期市场与股票超额收益，选择一个观测，观察最小二乘残差和方差估计',304,[['第 8 期收益',-4,14,8,.5],['选择观测',1,8,8]],(h,j)=>{
  let x=[-5,-3,-2,0,1,3,4,6],y=[-6,-1,-3,2,3,4,7,h],m=avg(x),u=avg(y);
  let b=sum(x.map((v,i)=>(v-m)*(y[i]-u)))/sum(x.map(v=>(v-m)**2)),a=u-b*m,F=t=>a+b*t,rs=y.map((v,i)=>v-F(x[i])),q=sum(rs.map(v=>v*v))/6,z=fnPlot(-6,8,-8,16,{lx:fnUnit,ly:fnUnit,n:7});
  let g=fnHead('证券超额收益    ·    市场超额收益')+z.g+z.f(F);
  x.forEach((v,i)=>{
   g+=fnLink(z.pt(v,F(v)),z.pt(v,y[i]),j===i+1?clay:line,j===i+1?3:1.6,fnDash)+fnDot(z.pt(v,y[i]),j===i+1?clay:fnBlue,j===i+1?7:5)
  });
  g+=text(230,291,'观测 '+j+'    ·    ('+x[j-1]+'%, '+y[j-1]+'%)    ·    残差以百分点计');
  return [g,stats(['截距 %',fnN(a,5)],['斜率 β',fnN(b,5)],['残差',fnN(rs[j-1],5),1],['s²（百分点²）',fnN(q,5)])]
 });
};
experiments.fnFirm=c=>{
 diagram(c,'等权分散时残差方差随资产数下降，组合波动率逐渐接近系统性波动',295,[['资产数 n',1,100,12],['市场 β',-1,2,1,.1],fnRange('市场 σ',5,25,15),fnRange('个体 σ',5,45,30)],(n,b,s,e)=>{
  const a=Math.abs(b)*s,h=x=>Math.hypot(a,e/Math.sqrt(x)),z=fnPlot(1,100,0,Math.ceil(h(1)/4)*4,{n:3,ly:fnUnit});
  let g=fnHead('等权组合标准差    ·    资产数 n')+z.g+z.f(h)+z.f(()=>a,clay,1,100,2,fnDash)+z.f(x=>e/Math.sqrt(x),fnBlue)+z.vline(n)+fnDot(z.pt(n,h(n)));
  g+=fnKey(39,287,'总波动',ink)+fnKey(177,287,'市场部分',clay)+fnKey(323,287,'特有部分',fnBlue);
  return [g,stats(['市场 σ %',fnN(a)],['特有 σ %',fnN(e/Math.sqrt(n),5)],['组合 σ %',fnN(h(n),5),1])]
 },[fnPreset('单项资产',[1,1,15,30]),fnPreset('充分分散',[100,1,15,30]),fnPreset('抵消 Beta',[25,0,15,30])])
};
experiments.fnSML=c=>{
 diagram(c,'证券市场线上给定 Beta 的必要收益率和预测收益率的竖向差额为 Alpha',305,[['β',-1,2,1.25,.05],fnRange('无风险利率',1,5,4,.5),fnRange('市场回报',6,15,12,.5),fnRange('预测回报',-8,24,16.5,.5)],(b,f,m,q)=>{
  const r=x=>f+(m-f)*x,z=fnPlot(-1,2,-16,32,{n:6,ly:fnUnit}),t=r(b),v=q-t;
  let g=fnHead('Security Market Line    ·    E(r) 对 β')+z.g+z.f(r,ink)+z.guide(b,t,fnBlue)+fnDot(z.pt(1,m),gold)+text(z.X(1)-10,z.Y(m)-13,'M','legend')+fnLink(z.pt(b,q),z.pt(b,t),clay,2.6,fnDash)+fnDot(z.pt(b,t),fnBlue,6)+fnDot(z.pt(b,q),clay,5);
  g+=fnKey(22,293,'SML',ink)+fnKey(127,293,'市场',gold)+fnKey(227,293,'要求',fnBlue)+fnKey(333,293,'预测',clay);
  return [g,stats(['市场溢价 %',fnN(m-f)],['要求 %',fnN(t,5)],['α（百分点）',fnN(v,5),1])]
 },[fnPreset('线上',[1.25,4,12,14]),fnPreset('正 α',[1.25,4,12,16.5]),fnPreset('负 β',[-.5,4,12,-2])]);
};
experiments.fnAPT=c=>{
 diagram(c,'以无风险资产调节 P 的权重，令 S 和 Q 对共同因子的暴露完全相同',306,[['β 值 P',.6,1.8,1.2,.1],['β 值 Q',.4,1.5,.8,.1],fnRange('Q 预期收益',4,18,8,.5),fnRange('因子 F',-8,8,2,.5)],(a,b,q,u)=>{
  const w=b/a,s=3+9*w,rs=x=>s+b*x,rq=x=>q+b*x,z=fnPlot(-8,8,-12,40,{ly:fnUnit,lx:fnUnit});
  let g=fnHead('P 预期 12%    ·    无风险利率 3%')+z.g+z.f(rs,ink)+z.f(rq,fnBlue,-8,8,2.2,fnDash)+z.vline(u)+fnDot(z.pt(u,rs(u)),ink)+fnDot(z.pt(u,rq(u)),fnBlue)+fnKey(36,293,'组合 S',ink)+fnKey(178,293,'组合 Q',fnBlue)+text(428,293,'因子 F','','end');
  return [g,stats(['P 权重',fnN(w,5)],['S 收益 %',fnN(rs(u),5)],['Q 收益 %',fnN(rq(u),5)],['差（百分点）',fnN(s-q,5),1])]
 },[fnPreset('暴露相同',[1.2,.8,8,2]),fnPreset('同一价格线',[1.2,.8,9,2])])
};

experiments.fnDirty=c=>{
 diagram(c,'按离下次付息的剩余天数折现 24 笔现金流，比较净价、全价及一个基点的价格变化',305,[['距付息（天）',1,180,20],fnRange('年收益率',.1,9,3.03,.01),['上调 bp',1,100,1]],(d,t,k)=>{
  let r=t/100,v=d/180,P=y=>sum(N(24,i=>(2.25+(i===23?100:0))/(1+y/2)**(i+v))),a=P(r),b=P(r+k/10000),ai=2.25*(1-v),dv=a-P(r+.0001);
  let g=fnHead('结算日与下一次付息    ·    每半年 180 天')+rect(32,51,396,24,sky)+rect(32,51,396*(1-v),24,blush)+fnDot([32+396*(1-v),63],clay)+text(32,98,'已过 '+(180-d)+' 天','','start')+text(429,98,'剩余 '+d+' 天','','end');
  g+=fnBars([['全价',a,ink,fnN(a,6)],['净价',a-ai,fnBlue,fnN(a-ai,6)],['上调后全价',b,clay,fnN(b,6)]],121,43);
  g+=fnHead('实际下降 '+fnN(a-b,6)+'    ·    线性估计 '+fnN(dv*k,6),291);
  return [g,stats(['AI',fnN(ai,5)],['净价',fnN(a-ai,6)],['全价',fnN(a,6)],['DV01',fnN(dv,6),1])]
 },[fnPreset('原题 1 bp',[20,3.03,1]),fnPreset('上调 100 bp',[20,3.03,100]),fnPreset('刚付息',[180,3.03,1])])
};
experiments.fnYield=c=>{
 diagram(c,'直接持有两年与连续投资两期的增长因子相同，由此反推第二年远期利率',287,[fnRange('首年 r₁',0,8,3,.25),fnRange('两年 y₂',0,8,5,.25)],(a,b)=>{
  const f=(1+b/100)**2,u=f/(1+a/100)-1;
  let g=fnHead('确定性下的两条路径    ·    初始本金 1');
  for(let j of [0,1]){
   let y=108+j*119;
   g+=text(12,y-43,j?'B':'A','legend','start')+seg(39,y,416,y,line,1.5);
   if(!j)g+=path('M39 '+y+' Q228 '+(y-113)+' 416 '+y,ink,2.8)+text(230,y-66,'y₂ = '+fnUnit(b),'legend');
   else for(let k of [0,1])g+=path('M'+(39+188*k)+' '+y+' q94 -87 188 0',fnBlue,2.7)+text(133+k*188,y-51,k?'f₂ = '+fnP(u,3):'r₁ = '+fnUnit(a),'legend');
   for(let k of [0,1,2])g+=fnDot([39+k*188,y],k===1&&!j?line:ink,k===1&&!j?3:5)+text(39+k*188,y+23,k+' 年')
  }
  g+=text(230,281,'(1 + y₂)² = (1 + r₁)(1 + f₂)');
  return [g,stats(['f₂ %',fnN(u*100,5),1],['A 终值',fnN(f,6)],['B 终值',fnN((1+a/100)*(1+u),6)])]
 },[fnPreset('上升',[3,5]),fnPreset('平坦',[4,4]),fnPreset('倒挂',[6,4])]);
};
experiments.fnTerm=c=>{
 diagram(c,'对比三年债持有到期和四年债在第三年出售，区分远期及预期短率',283,[fnRange('三年 y₃',1,7,3,.25),fnRange('四年 y₄',1,7,3.5,.25),fnRange('预期 r₄',0,12,4,.25)],(a,b,j)=>{
  const v=(1+b/100)**4,r=(1+a/100)**3,u=v/r-1,h=100/(1+j/100),ret=(v/(1+j/100))**(1/3)-1;
  let g=fnHead('四年期债券    ·    第 3 年卖出');
  for(let i of [0,1]){
   let y=93+i*105;
   g+=text(19,y-32,i?'B    直接到期':'A    卖出时剩一年','legend','start')+seg(32,y,326,y,ink,3.1);
   if(!i)g+=seg(326,y,424,y,clay,2.5,fnDash);
   for(let j=0;j<(i?4:5);j++)g+=fnDot([32+j*98,y],j===3?clay:ink)+text(32+j*98,y+24,j);
   g+=text(325,y-18,i?'到期收 100':'代入估价 '+fnN(h,3),'accent')
  }
  g+=text(230,266,'远期 f₄ 与预期 r₄ 相差 '+fnN(100*u-j,3)+' 个百分点');
  return [g,stats(['A 初价',fnN(100/v,5)],['B 初价',fnN(100/r,5)],['f₄ %',fnN(u*100,5)],['A 年化估计 %',fnN(ret*100,5),1])]
 },[fnPreset('同一利率',[3,3,3]),fnPreset('正溢价',[3,3.5,4])]);
};
experiments.fnDDM=c=>{
 diagram(c,'逐项累加前 n 期股利现值，比较部分和与稳定增长模型的极限',304,[['首笔股利',1,5,2,.25],fnRange('要求 k',5,20,15,.5),fnRange('增长 g',-3,16,10,.5),['期数 n',1,60,20]],(d,k,g,t)=>{
  const r=(100+g)/(100+k),ok=r<1,X=n=>d/(1+k/100)*(r===1?n:(1-r**n)/(1-r)),v=ok?d*100/(k-g):0,top=ok?v:X(60),z=fnPlot(0,60,0,Math.ceil(top/4)*4,{ly:v=>fnN(v,0),left:67});
  let h=fnHead(ok?'股利现值    ·    D₁ / (k − g) = '+fnN(v,2):'k ≤ g    ·    级数没有有限极限')+z.g+z.f(X,ink)+z.guide(t,X(t))+fnDot(z.pt(t,X(t)));
  if(ok)h+=z.f(()=>v,clay,0,60,2,fnDash);
  h+=fnKey(34,289,'前 n 期现值',ink)+(ok?fnKey(209,289,'无穷和',clay):'')+text(430,289,'期数 n','','end');
  return [h,stats(['公比',fnN(r,5)],['前 n 期',fnN(X(t),5)],['V₀',ok?fnN(v,5):'不收敛',1],['V₁',ok?fnN(v*(1+g/100),5):'—'])]
 },[fnPreset('原题',[2,15,10,20]),fnPreset('零增长',[2,15,0,20]),fnPreset('边界 k = g',[2,10,10,20])])
};
experiments.fnPE=c=>{
 diagram(c,'留存率改变股利与增长率，比较增长机会价值在再投资回报低于或高于要求回报时的变化',288,[fnRange('留存率 b',0,80,40,5),fnRange('回报率 R',4,18,15,.5),fnRange('要求 k',8,18,12,.5),['盈利 E₁',1,8,4,.5]],(j,r,k,e)=>{
  let b=j/100,g=b*r,a=e*100/k,ok=k>g+1e-9,v=ok?e*(1-b)*100/(k-g):0;
  let h=fnHead(ok?'P/E = (1 − b) / (k − g)':'g ≥ k    ·    恒定增长条件不成立')+fnBox(12,51,197,44,'每股留存 '+fnN(e*b),leaf)+fnBox(244,51,203,44,'每股股利 '+fnN(e*(1-b)),blush);
  if(ok)h+=fnBars([['无增长价值',a,fnBlue],['增长后价值',v,ink],['PVGO',v-a,v<a?clay:fnMint]],119,43)+text(230,272,'色条表示幅度    ·    符号表示增减');
  else h+=fnHead('只显示下一期可计算的留存与股利',176)+text(230,210,'提高 k 或降低留存率，重新满足收敛条件');
  return [h,stats(['g %',fnN(g)],['P/E',ok?fnN(v/e,5):'—'],['价格',ok?fnN(v,5):'—'],['PVGO',ok?fnN(v-a,5):'—',1])]
 },[fnPreset('R 大于 k',[40,15,12,4]),fnPreset('R 等于 k',[40,12,12,4]),fnPreset('R 小于 k',[40,8,12,4])]);
};
function fnPayoff(cap,points,functions,spot,knots,maxY=100,minY=-20){
 const z=fnPlot(0,100,minY,maxY,{left:51,top:49,bottom:234,m:maxY===30||maxY===80?5:4}),xs=[0,...knots,100];
 let g=fnHead(cap)+z.g+knots.map(x=>z.vline(x)).join('');
 functions.forEach(([f,str,c,w,s],i)=>{
  g+=fnPoly(xs.map(x=>z.pt(x,f(x))),c,w||2.7,s||'')+fnDot(z.pt(spot,f(spot)),c,i?4.9:6.8)+fnKey(20+Math.floor(438/functions.length)*i,295,str,c)
 });
 g+=text(437,273,'到期价','','end')+text(34,273,points,'secondary','start');
 return g
}
function fnOption(c,call){
 diagram(c,call?'看涨期权到期支付与扣除权利金后的净损益':'看跌期权到期支付与扣除权利金后的净损益',308,[['到期价',0,100,call?62:38],['执行价',25,75,50],['权利金',1,15,6]],(s,x,v)=>{
  let f=t=>fnPOS((call?1:-1)*(t-x)),b=x+(call?1:-1)*v,g=fnPayoff(call?'Long Call':'Long Put','盈亏平衡 '+b,[[f,'Payoff',ink],[t=>f(t)-v,'Profit',clay]],s,[x],80);
  return [g,stats(['支付',f(s)],['利润',f(s)-v,1],['状态',s===x?'平值':f(s)?'实值':'虚值'],['平衡价格',b])]
 },[fnPreset('虚值',[call?34:66,50,6]),fnPreset('平值',[50,50,6]),fnPreset('实值',[call?62:38,50,6])])
}
experiments.fnCall=c=>fnOption(c,true);
experiments.fnPut=c=>fnOption(c,false);
experiments.fnCovered=c=>{
 const a=['备兑看涨','保护性看跌'];
 diagram(c,'按各头寸的到期支付相加，观察备兑看涨的上限和保护性看跌的下限',308,[fnSelect('策略',a),['到期价',0,100,65],['执行价',25,75,50]],(m,s,x)=>{
  let h=t=>m?fnPOS(x-t):-fnPOS(t-x),f=t=>t+h(t),g=fnPayoff(a[m]+'    ·    X = '+x,'仅计算支付',[[t=>t,'股票',line,1.9,fnDash],[h,'期权头寸',clay,2.3],[f,'合计支付',ink,3.4]],s,[x],100,-100);
  return [g,stats(['股票',s],['期权支付',h(s)],['总支付',f(s),1],[m?'下限':'上限',x]),m]
 },fnBtn(a))
};
experiments.fnSpread=c=>{
 const a=['跨式','牛市价差'];
 diagram(c,'同一执行价的跨式和两个执行价的牛市看涨价差，比较支付形状和建仓净支出',308,[fnSelect('策略',a),['到期价',0,100,65],['净支出',1,18,8]],(m,s,v)=>{
  let f=t=>m?clip(t-40,0,20):Math.abs(t-50),g=fnPayoff(a[m],m?'执行价 40、60':'执行价 50',[[f,'总支付',ink],[t=>f(t)-v,'净利润',clay]],s,m?[40,60]:[50],m?30:60,-20);
  return [g,stats(['到期支付',f(s)],['净利润',f(s)-v,1],['平衡价格',m?String(40+v):(50-v)+' / '+(50+v)]),m]
 },fnBtn(a))
};

experiments.fnHedge=c=>{
 const names=['Call','Put'];
 diagram(c,'计算对冲比率，两种状态下持有股票并卖出期权后的价值相同',289,[fnSelect('期权',names),['执行价 X',50,200,125],fnRange('无风险利率',0,20,8,.5)],(j,x,r)=>{
  let f=s=>fnPOS(j?x-s:s-x),h=(f(200)-f(50))/150,b=h*50-f(50),a=h*100-b/(1+r/100);
  let g=fnHead('一股现价 100    ·    '+names[j]+'  执行价 '+x);
  [['状态','S','期权','H × S','净值'],['上行',200,f(200),fnN(h*200,3),fnN(b,3)],['下行',50,f(50),fnN(h*50,3),fnN(b,3)]].forEach((row,i)=>{
   row.forEach((v,k)=>g+=fnBox(10+89*k,45+47*i,85,43,v,!i?fnFaint:k===4?blush:leaf))
  });
  g+=text(230,215,'H = '+fnN(h,5)+'    ·    H 股股票减一份期权')+fnBox(40,235,380,41,'期初成本 '+fnN(b/(1+r/100),5)+'    →    期末 '+fnN(b,4),fnSand,'legend');
  return [g,stats(['H',fnN(h,6)],['上行净值',fnN(h*200-f(200),5)],['下行净值',fnN(b,5)],['期权价格',fnN(a,6),1]),j]
 },fnBtn(names))
};
experiments.fnTree=c=>{
 const modes=['到期支付','半年节点','回到期初'];
 diagram(c,'两期二叉树按到期支付向前回溯，切换每一层可核对该层的期权价格',327,[fnSelect('倒推',modes,2),['执行价',90,125,110],fnRange('年利率',0,19,10,.5)],(k,x,r)=>{
  const R=Math.sqrt(1+r/100),pay=s=>fnPOS(s-x),vs=[121,104.5,90.25].map(pay),q=(R-.95)/.15,prev=(a,b)=>(q*a+(1-q)*b)/R,u=prev(vs[0],vs[1]),d=prev(vs[1],vs[2]),v=prev(u,d);
  let g='',pt=(i,j)=>[71+i*158,172+(j*2-i)*48];
  for(let i=0;i<2;i++)for(let j=0;j<=i;j++)for(let h=0;h<2;h++)g+=fnLink(pt(i,j),pt(i+1,j+h),i>=2-k?ink:line,i>=2-k?2.3:1.4);
  [[v],[u,d],vs].forEach((a,i)=>{
   g+=text(pt(i,0)[0],24,['今天','半年','一年'][i],'legend');
   a.forEach((value,j)=>{
    let [x,y]=pt(i,j),p=[[100],[110,95],[121,104.5,90.25]][i][j],show=i>=2-k;
    g+=rect(x-61,y-29,122,58,show?i===2-k?blush:leaf:'#e9e5d8',6)+text(x,y-5,'S = '+p)+text(x,y+17,show?'C = '+fnN(value,4):'待倒推',show?'legend':'secondary')
   })
  });
  g+=text(227,321,'每半年无风险增长因子 '+fnN(R,6));
  return [g,stats(['C⁺',k?fnN(u,6):'—'],['C⁻',k?fnN(d,6):'—'],['H₀',k===2?fnN((u-d)/15,6):'—'],['C₀',k===2?fnN(v,6):'—',1]),k]
 },fnBtn(modes))
};
experiments.fnFutures=c=>{
 diagram(c,'同一份期货多空两方的每日盯市差额、中间结算价与累计盈亏',310,[['期初 F₀',85,115,100],['首日 F₁',85,115,105],['次日 F₂',85,115,94],['到期现价',85,115,110]],(a,b,h,s)=>{
  let v=[a,b,h,s],g=fnHead('逐日结算    ·    每单位标的');
  let p=fnPlot(0,3,84,116,{top:50,bottom:161,n:3,lx:i=>['开仓','第一日','第二日','到期'][i]});
  g+=p.g+fnPoly(v.map((x,i)=>p.pt(i,x)),ink,2.8);
  for(let i=0;i<=3;i++){
   g+=fnDot(p.pt(i,v[i]),i===3?clay:ink);
   if(!i)continue;
   let q=v[i]-v[i-1];[q,-q].forEach((x,j)=>g+=fnBox(p.X(i)-42,210+j*44,74,35,x>0?'+'+x:x,x>0?leaf:x<0?blush:fnFaint))
  }
  g+=text(19,233,'多头差额','legend','start')+text(19,277,'空头差额','legend','start');
  return [g,stats(['多头合计',s-a,1],['空头合计',a-s],['双方之和',0])]
 },[fnPreset('先跌后涨',[100,89,94,110]),fnPreset('先涨后跌',[100,112,107,92]),fnPreset('回到起点',[100,94,108,100])])
};
experiments.fnCarry=c=>{
 diagram(c,'在题设年净持有成本模型下，比较指数期货报价和模型价并反算隐含利率',302,[['期货报价',1820,1950,1870],fnRange('无风险利率',0,7,3,.1),fnRange('股息率 d',0,5,2,.1),['期限（天）',30,365,200,5]],(q,r,j,n)=>{
  const t=n/365,F=x=>1880*(1+(x-j)/100)**t,u=100*((q/1880)**(1/t)-1)+j,lo=Math.floor(Math.min(q,F(0))/10)*10-5,hi=Math.ceil(Math.max(q,F(7))/10)*10+5;
  let z=fnPlot(0,7,lo,hi,{lx:fnUnit,ly:x=>fnN(x,1),n:7,left:69}),g=fnHead('现货 1880    ·    期限 '+n+' 天')+z.g+z.f(F)+z.f(()=>q,clay,0,7,2,fnDash)+z.vline(r)+fnDot(z.pt(r,F(r)),ink)+fnDot(z.pt(r,q),clay);
  g+=fnKey(34,291,'模型价',ink)+fnKey(166,291,'期货报价',clay)+text(439,291,'无风险利率','','end');
  return [g,stats(['隐含利率 %',fnN(u,5)],['模型价',fnN(F(r),5)],['模型价 − 报价',fnN(F(r)-q,5),1])]
 },[fnPreset('原题',[1870,3,2,200]),fnPreset('整数近似',[1870,1,2,200])]);
};
experiments.fnCIP=c=>{
 diagram(c,'从一美元出发，本币投资与换欧元投资并锁定远期汇率的两条路径',310,[['即期 USD/EUR',1,1.5,1.26,.01],['远期 USD/EUR',1,1.5,1.3,.001],fnRange('美元利率',0,10,5,.25),fnRange('欧元利率',0,10,2,.25)],(s,f,a,b)=>{
  let x=1+a/100,y=1+b/100,z=y*f/s,par=s*x/y;
  let g=fnHead('覆盖利率平价    ·    初始资金 1 美元');
  g+=fnBox(147,37,166,42,'USD 1',fnSand,'legend')+fnLink([178,79],[110,124],ink,2)+fnLink([282,79],[349,124],fnBlue,2);
  g+=fnBox(9,123,201,42,'美元利率 '+fnUnit(a),leaf)+fnBox(246,123,205,42,'EUR '+fnN(1/s,5),sky)+seg(109,165,109,238,ink,2)+seg(348,165,348,238,fnBlue,2);
  g+=fnBox(240,178,216,44,'投资后 EUR '+fnN(y/s,5),sky)+fnBox(9,239,201,43,'USD '+fnN(x,6),leaf,'legend')+fnBox(246,239,205,43,'USD '+fnN(z,6),sky,'legend');
  g+=text(230,305,'到期美元差额 '+fnN(z-x,6));
  return [g,stats(['美元终值',fnN(x,6)],['覆盖终值',fnN(z,6)],['平价远期',fnN(par,6),1])]
 },[fnPreset('原报价 1.3',[1.26,1.3,5,2]),fnPreset('恰好平价',[1.25,1.3,4,0])])
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
