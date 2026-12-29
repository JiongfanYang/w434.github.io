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
experiments.productTorch=c=>{
 let op=1;
 const modes=['逐元素相乘','矩阵相乘'];
 diagram(c,'左侧为四阶方阵 T，右侧为输出。高亮两行的对应元素，或只高亮一个位置，逐项展示选定输出的计算。',281,[['行索引 i',0,3,1],['列索引 j',0,3,2],['置零的列',0,3,1]],(i,j,k)=>{
  const x=[1,1,1,1];x[k]=0;
  let a=text(118,26,'T','legend')+text(342,26,op?'T @ T.T':'T * T','accent')+text(229,130,'→','secondary');
  for(let r=0;r<4;r++)for(let d=0;d<4;d++){
   const h=37+42*d,v=41+42*r,h2=h+224,focus=r===i&&j===d;
   let color=op?(r===i?leaf:r===j?blush:'#edede3'):(focus?leaf:'#edede3');
   a+=rect(h,v,38,38,color,4)+text(h+19,v+25,x[d],'legend')+rect(h2,v,38,38,focus?blush:'#e6eadf',4)+text(h2+19,v+25,op?3:x[d],focus?'accent':'legend');
   if(op&&i===j&&r===i)a+=rect(h,v,38,38,'none',4,'stroke="'+clay+'" stroke-width="1.3"')
  }
  const label=op?x.map(v=>v+'·'+v).join(' + '):x[j]+' × '+x[j];
  a+=text(230,245,'Y['+i+', '+j+']  =  '+label+'  =  '+(op?3:x[j]),'legend');
  return [a,stats(['运算',modes[op]],['相乘项数',op?4:1],['输出值',op?3:x[j],true]),op];
 },modes.map((m,i)=>[m,()=>{op=i}]));
};
experiments.tensorVJP=c=>{
 diagram(c,'对两个输出分别指定上游梯度，用链式法则逐项传回 a 和 b。图中每条支路只影响相同下标的输入。',276,[['上游 v₁',-2,2,1,.25],['上游 v₂',-2,2,1,.25]],(r,s)=>{
  let a=text(65,24,'上游 v','legend')+text(217,24,'局部偏导','secondary')+text(375,24,'输入梯度','accent');
  for(let i=0;i<2;i++){
   const t=i?s:r,y=82+116*i;
   a+=rect(18,y-20,95,40,leaf,5)+text(65,y+6,fmt(t),'legend');
   for(let j=0;j<2;j++){
    const z=y+(j?23:-23),k=j?[-12,-8][i]:[36,81][i];
    a+=seg(113,y,159,z,line,1.7)+seg(257,z,302,z,line,1.7)+rect(159,z-17,98,34,'#ebe9dc',5)+text(208,z+6,'× '+k,'legend')+rect(302,z-18,144,36,blush,5)+text(374,z+6,(j?'b':'a')+(i?'₂':'₁')+'  ·  '+fmt(k*t,2),'accent');
   }
  }
  return [a,stats(['L = vᵀQ',fmt(-12*r+65*s),true],['∇a',fmt(36*r,2)+' , '+fmt(81*s,2)],['∇b',fmt(-12*r,2)+' , '+fmt(-8*s,2)])];
 },[['求和',()=>[1,1]],['只取 Q₁',()=>[1,0]],['Q₂ − Q₁',()=>[-1,1]]]);
};
experiments.cifarProgress=c=>{
 const data=[2.144,1.835,1.677,1.573,1.526,1.447,1.405,1.363,1.341,1.340,1.315,1.281];
 const batch=i=>Math.floor(i/6)*12500+(i%6+1)*2000;
 diagram(c,'两个训练轮次中每两千个批次记录一次损失。曲线仅连接同一轮内的已记录数值，中间不插入推测值。',268,[['记录序号',1,12,6]],k=>{
  const X=x=>55+x*.0154,Y=y=>214-(y-1.2)*155;
  let a=text(150,22,'Epoch 1','legend')+text(339,22,'Epoch 2','accent')+seg(X(12500),33,X(12500),214,line,1.4,'stroke-dasharray="4 4"');
  for(let v of [1.2,1.5,1.8,2.1])a+=seg(X(0),Y(v),X(25000),Y(v),'#abbaae',.8)+text(32,Y(v)+6,v,'secondary');
  for(let v of [0,5000,10000,15000,20000,25000])a+=text(X(v),242,v?v/1000+'k':0,'secondary');
  data.forEach((z,i)=>{
   const x=X(batch(i)),y=Y(z),col=i<6?ink:clay;
   if(i%6)a+=seg(X(batch(i-1)),Y(data[i-1]),x,y,col,2.2);
   if(i===k-1)a+=seg(x,y,x,214,gold,2)+dot(x,y,10,'none','stroke="'+gold+'" stroke-width="2"');
   a+=dot(x,y,4.7,col)
  });
  return [a,stats(['轮次',k<=6?1:2],['累计批次',batch(k-1)],['窗口平均损失',data[k-1].toFixed(3),true])];
 },[['起始记录',()=>[1]],['第二轮开始后',()=>[7]],['末次记录',()=>[12]]]);
};
experiments.cubicFit=c=>{
 const X=N(2000,i=>(2*i/1999-1)*Math.PI),P=X.map(x=>[1,x,x*x,x*x*x]);
 const gram=N(4,k=>N(4,l=>sum(P.map(r=>r[k]*r[l])))),z=N(4,k=>sum(P.map((r,i)=>r[k]*Math.sin(X[i]))));
 const states=[[.32,-.18,-.12,.035]];
 for(let t=0;t<2000;t++){
  const w=states[t],grad=gram.map((r,i)=>2*(sum(r.map((v,j)=>v*w[j]))-z[i]));
  states.push(w.map((u,i)=>u-1e-6*grad[i]));
 }
 diagram(c,'固定初始参数，对两千个正弦样本逐步执行梯度下降，绿色为目标，橙色为当前拟合。',284,[['梯度步数',0,2000,350]],t=>{
  const [a,b,v,d]=states[t],f=x=>a+x*(b+x*(v+d*x)),scale=Math.max(1.08,...X.map(x=>Math.abs(f(x))))*1.04,hor=x=>230+60*x,vert=y=>139-95*y/scale;
  let g=text(110,23,'sin x','legend')+text(333,23,'三次多项式','accent')+seg(41,139,419,139)+seg(230,36,230,241);
  for(let i=-8;i<=8;i++){let x=i*Math.PI/8;g+=seg(hor(x),vert(f(x)),hor(x),vert(Math.sin(x)),gold,1.4)}
  g+=curve(301,t=>{let x=Math.PI*(2*t-1);return[hor(x),vert(Math.sin(x))]},ink,2.5)+curve(301,t=>{let x=Math.PI*(2*t-1);return[hor(x),vert(f(x))]},clay,2.4)+text(17,49,fmt(scale,1),'secondary');
  g+=text(40,260,'−π')+text(230,260,'0')+text(420,260,'π');
  return [g,stats(['平方和',fmt(sum(X.map(x=>(f(x)-Math.sin(x))**2)),3),true],['a, b',fmt(a,3)+', '+fmt(b,3)],['c, d',fmt(v,3)+', '+fmt(d,3)])];
 },[['初始',()=>[0]],['前十步',()=>[10]],['500 步',()=>[500]],['2000 步',()=>[2000]]])
};
experiments.legendreGrad=c=>{
 diagram(c,'在三阶勒让德多项式的一点画出切线，单独展示上游乘数如何影响反传梯度。',259,[['输入 u',-1,1,.4,.01],['上游梯度',-2,2,1,.1]],(u,g)=>{
  const f=x=>.5*(5*x*x*x-3*x),d=1.5*(5*u*u-1),X=x=>230+x*178,Y=y=>126-y*87;
  let a=grid(52,39,356,174,44.5,43.5)+seg(52,126,408,126)+seg(230,39,230,213)+text(106,24,'P₃(u)','legend')+text(358,24,'切线','accent');
  a+=curve(261,t=>{let x=t*2-1;return[X(x),Y(f(x))]},ink,2.6);
  const delta=.32/Math.max(1,Math.abs(d)),l=Math.max(-1,u-delta),r=Math.min(1,u+delta);
  a+=seg(X(l),Y(f(u)+d*(l-u)),X(r),Y(f(u)+d*(r-u)),clay,3)+dot(X(u),Y(f(u)),5.5,clay);
  for(let x of [-1,-.5,0,.5,1])a+=text(X(x),238,x,'secondary');
  return [a,stats(['前向',fmt(f(u),4)],['局部导数',fmt(d,4)],['传回梯度',fmt(g*d,4),true])];
 },[['原点',()=>[0,1]],['右端点',()=>[1,1]],['上游反号',([,v])=>[null,-v]]])
};
experiments.degreeShare=c=>{
 diagram(c,'共享参数 e 在四次和五次分支中的两条梯度路径。对最高次数为三的前向图，两条路径都不参与。',258,[['最高次数',3,5,5],['x',-1.5,1.5,-1,.05],['上游 g',-2,2,1,.25]],(n,x,g)=>{
  const vals=[g*x**4,g*x**5];
  let a=dot(61,127,31,leaf)+text(61,134,'e','legend')+dot(396,127,32,blush)+text(396,134,'ŷ','accent');
  for(let i=0;i<2;i++){
   const active=n>i+3,y=62+i*129,col=active?(i?clay:ink):line,sty=active?'':'stroke-dasharray="4 4"';
   a+=seg(89,127,155,y,col,1.8,sty)+seg(305,y,366,127,col,1.8,sty)+rect(155,y-21,150,42,active?(i?blush:leaf):'#e9e7dc',6)+text(230,y+6,i?'e × x⁵':'e × x⁴','legend')+text(230,y+46,active?'贡献 '+fmt(vals[i],4):'未执行',active&&i?'accent':'secondary');
  }
  return [a,stats(['range 的终点',n+1],['使用次数',n-3],['e.grad',n===3?'None':fmt(sum(vals.slice(0,n-3)),4),true])];
 },[['三次',()=>[3]],['四次',()=>[4]],['两项相消',()=>[5,-1,1]]]);
};
experiments.charOnehot=c=>{
 const vocab="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ .,;'_";
 const words=['Ahn','Albert','Slusarski'];let i=0;
 const model=diagram(c,'每行是姓名的一个字符，58 列中唯一的非零位置表示字符下标。下方在两排字符表中标出该字符。',310,[['时间步',1,9,1]],v=>{
  const w=words[i],k=Math.min(w.length,v)-1,x=vocab.indexOf(w[k]);
  let g=text(220,21,'字符下标   0 — 57','legend');
  for(let r=0;r<w.length;r++){
   const gap=Math.min(40,162/w.length);let y=32+(162-gap*w.length)/2+r*gap;g+=text(21,y+gap/2+5,w[r],k===r?'accent':'secondary');
   for(let t=0;t<58;t++)g+=rect(42+6.87*t,y,5.93,gap-4,t===vocab.indexOf(w[r])?clay:k===r?leaf:'#dfdfd6',1)
  }
  for(let j=0;j<58;j++){
   let xpos=27+14.5*(j%29),y=223+37*Math.floor(j/29);
   if(j===x)g+=rect(xpos-8,y-20,16,28,blush,3);
   g+=text(xpos,y,vocab[j]===' '?'␣':vocab[j],j===x?'accent':'secondary');
  }
  g+=text(230,295,w+'  ·  '+w[k]+'  →  '+x,'legend');
  const slider=c.querySelector('input');slider.max=w.length;slider.nextElementSibling.textContent=k+1;
  return [g,stats(['索引',x,true],['非零数',w.length],['形状','('+w.length+', 1, 58)']),i];
 },words.map((w,n)=>[w,()=>{i=n;return[1]}]));
};
experiments.charRec=c=>{
 const a=[[.8,-.2],[-.3,.7],[.1,.2]],word='Ahn';
 diagram(c,'字符 A、h、n 依次输入两维循环网络，显示每个时间步的两个隐状态以及当前计算过程。',297,[['时间步',1,3,2],['循环系数 ρ',0,1.5,.75,.05]],(n,r)=>{
  let h=[0,0],g=text(235,23,'Wₕₕ = ρ [[1, −0.5], [0.5, 1]]','legend'),sel;
  for(let i=0;i<3;i++){
   const x=85+145*i,m=[r*(h[0]-.5*h[1]),r*(.5*h[0]+h[1])],u=a[i].map((v,j)=>v+m[j]);h=u.map(Math.tanh);
   const col=i+1===n?blush:i+1<n?leaf:'#eeebdf';
   if(i)g+=seg(x-89,89,x-58,89,ink,1.6)+text(x-73,95,'›');
   g+=rect(x-57,52,114,78,col,6)+text(x,49,word[i],'legend')+text(x,82,fmt(h[0],3),'legend')+text(x,110,fmt(h[1],3),'legend');
   if(i+1===n)sel=[a[i],m,u,h]
  }
  const lab=['输入列','历史项','激活前','新状态'];
  sel.forEach(([v,w],j)=>{const y=169+j*33;g+=text(31,y,lab[j],j===3?'accent':'legend','start')+text(228,y,fmt(v,4),'legend')+text(367,y,fmt(w,4),'legend')});
  return [g,stats(['当前前缀',word.slice(0,n)],['当前字符',word[n-1]],['隐状态维数',2,true])];
 },[['下一步',([n])=>[n%3+1]],['移除递归项',()=>[3,0]],['保留递归项',()=>[3,.75]]]);
};

experiments.batchMean=c=>{
 diagram(c,'前两批各有 64 个样本，损失为 0.2 和 0.4。末批大小和平均损失可调。条长按样本数分配。',264,[['末批样本数',1,64,16],['末批平均损失',0,2,1.5,.05]],(n,v)=>{
  const m=(.2+.4+v)/3,w=(64*.6+n*v)/(128+n);
  let a=text(105,25,'直接平均','legend')+text(351,25,'按样本数加权','accent');
  for(let row of [0,1]){
   const y=row*81+48;
   let x=27;
   [.2,.4,v].forEach((z,i)=>{
    const width=row?406*(i===2?n:64)/(128+n):406/3;
    a+=rect(x,y,width,36,[leaf,sky,blush][i],2);
    if(width>=55)a+=text(x+width/2,y+24,fmt(z),'legend');
    x+=width
   });
   a+=text(230,y+60,'末批权重  '+fmt(100*(row?n/(128+n):1/3),2)+'%',row?'accent':'legend');
  }
  a+=text(230,234,'样本数    64  +  64  +  '+n+'  =  '+(128+n),'secondary');
  return [a,stats(['批平均',fmt(m,4)],['样本平均',fmt(w,4),true],['差值',fmt(m-w,4)])];
 },[['最后一批 16',()=>[16,1.5]],['每批等大',()=>[64,1.5]],['仅余一个样本',()=>[1,1.5]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
