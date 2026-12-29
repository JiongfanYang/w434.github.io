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
experiments.lenetLayers=c=>{
 const layers=['输入','Conv 1','MaxPool 1','Conv 2','MaxPool 2','Linear 1','Linear 2','Logits'],dims=[[3,32],[6,28],[6,14],[16,10],[16,5],[120,1],[84,1],[10,1]],params=[0,456,0,2416,0,48120,10164,850];
 diagram(c,'LeNet 的层级、通道、单图激活数和参数量',233,[['当前层',0,7,4,1,x=>layers[x]]],i=>{
  let g='',x=18;
  dims.forEach(([ch,s],j)=>{
   const w=s>1?1.3*s:11,n=s>1?Math.min(6,ch):1,h=s>1?2.6*s:Math.min(134,ch*1.2+8);
   for(let k=n-1;k>=0;k--)g+=rect(x+k*2.6,103-h/2-k*3,w,h,i===j?blush:leaf,2,'stroke="'+(i===j?clay:ink)+'" stroke-width="1.1"');
   if(j<7)g+=seg(x+w+3*n,100,x+w+3*n+11,100,line);
   g+=text(x+w/2+n,178,['X','C₁','P₁','C₂','P₂','L₁','L₂','Y'][j],i===j?'accent':'legend');
   x+=w+3*n+20;
  });
  const [ch,s]=dims[i];
  g+=text(230,19,layers[i],'legend')+text(230,216,s>1?'B × '+ch+' × '+s+' × '+s:'B × '+ch,'accent');
  return [g,stats(['每幅图元素',ch*s*s],['本层参数',params[i],true],['累计参数',sum(params.slice(0,i+1))])];
 },[['上一层',([i])=>[Math.max(0,i-1)]],['下一层',([i])=>[Math.min(7,i+1)]]]);
};
experiments.tensorStep=c=>{
 let view=0;
 diagram(c,'矩阵 1 至 6 的行切片、列切片与 reshape 在同一段存储上的位置',252,[['元素索引',0,5,3]],i=>{
  const data=[[0,1,2,3,4,5],[3,4,5],[1,4],[0,1,2,3,4,5]][view],ncol=[3,3,1,2][view],shape=['(2, 3)','(3,)','(2,)','(3, 2)'][view],s=['(3, 1)','(1,)','(3,)','(2, 1)'][view],o=data[0];
  const slider=c.querySelector('input');slider.max=data.length-1;i=Math.min(i,data.length-1);slider.nextElementSibling.textContent=i;const focus=data[i];let g=text(230,18,['tensor','tensor[1, :]','tensor[:, 1]','tensor.reshape(3, 2)'][view],'legend');
  for(let j=0;j<6;j++){
   const x=52+j*60,on=data.includes(j);
   g+=rect(x,184,56,38,j===focus?blush:on?leaf:'#e7e4db',3)+text(x+28,209,j+1)+text(x+28,242,'+'+j,'legend');
  }
  data.forEach((j,k)=>{
   const x=230+(k%ncol-ncol/2)*60,y=31+Math.floor(k/ncol)*36;
   if(j===focus)g+=path('M'+(x+28)+' '+(y+33)+'C'+(x+28)+' 162 '+(80+j*60)+' 154 '+(80+j*60)+' 183',clay);
  });
  data.forEach((j,k)=>{const x=230+(k%ncol-ncol/2)*60,y=31+Math.floor(k/ncol)*36;g+=rect(x,y,56,33,j===focus?blush:leaf)+text(x+28,y+22,j+1)});
  return [g,stats(['size',shape],['stride',s],['offset',o],['存储位置',focus,true]),view];
 },['原矩阵','第 2 行','第 2 列','Reshape'].map((t,i)=>[t,()=>{view=i;return[0]}]));
};
experiments.coalesceLine=c=>{
 let mode=0;
 const order=[5,15,1,10,21,2,25,28];
 diagram(c,'八个线程的访存地址与对齐的三十二字节内存段，比较连续、跨步和散布访问',244,[['首地址偏移',0,3,0,1,x=>4*x+' B']],o=>{
  const ids=N(8,i=>o+(mode===0?i:mode===1?2*i:order[i])),blocks=new Set(ids.map(t=>Math.floor(t/8)));
  let g=text(230,21,'32 个 float · 每段 32 B','legend');
  for(let i=0;i<32;i++){
   const x=14+i*13.5;
   g+=rect(x,45,12,36,ids.includes(i)?blush:blocks.has(Math.floor(i/8))?leaf:'#dfdfd6',1);
   if(i%8===0)g+=text(x+51,37,i*4+' B','legend');
  }
  for(let i=0;i<8;i++){
   const x=40+i*54.4,z=20+ids[i]*13.5;
   g+=path('M'+x+' 176 C'+x+' 128 '+z+' 127 '+z+' 83',i%2?clay:ink,1.6)+dot(z,83,2.5,i%2?clay:ink)+rect(x-23,176,46,29,i%2?blush:leaf)+text(x,196,'T'+i)+text(x,227,ids[i],'legend');
  }
  return [g,stats(['涉及的段数',blocks.size,true],['有效字节',32+' B'],['段内利用率',fmt(100/blocks.size,1)+'%']),mode];
 },['连续','跨步 2','散布'].map((t,i)=>[t,()=>{mode=i}]));
};
experiments.strideLoop=c=>{
 diagram(c,'两级线程索引和跨越整个网格的下一次循环位置',235,[['Block 数',1,4,2],['每块线程',2,8,4],['全局线程编号',0,31,2]],(b,t,r)=>{
  const n=b*t,i=Math.min(r,n-1),slider=c.querySelectorAll('input')[2];slider.max=n-1;slider.nextElementSibling.textContent=i;const picked=N(32,x=>x).filter(x=>x%n===i),w=424/n;
  let g=text(230,16,b+' blocks × '+t+' threads  ·  逻辑编号取模 '+n,'legend');
  for(let x=0;x<n;x++)g+=rect(18+w*x,30,w-1,31,x===i?clay:Math.floor(x/t)%2===0?leaf:sky,1);
  for(let x=0;x<b;x++)g+=text(18+424*(x+.5)/b,82,'Block '+x,'legend');
  for(let j=0;j<32;j++){
   let x=16+j%8*54,y=98+Math.floor(j/8)*33;
   g+=rect(x,y,51,29,j%n===i?blush:'#e4e5db')+text(x+25,y+20,j);
  }
  return [g,stats(['blockIdx.x',Math.floor(i/t)],['threadIdx.x',i%t],['步长',n],['元素数',picked.length,true])];
 });
};
experiments.smMapper=c=>{
 const orders=[[0,1,2,3,4,5],[4,3,1,0,5,2]];
 let run=0;
 diagram(c,'六个线程块分两轮占用两个 SM 的一种调度示例，片上共享内存按块划分',280,[['调度轮次',1,2,1],['每块线程',32,128,64,32]],(r,t)=>{
  const order=orders[run],live=order.slice((r-1)*4,r*4);
  let g=text(230,18,'Grid · 6 blocks','legend');
  for(let b=0;b<6;b++) {
   const i=live.indexOf(b),x=10+74*b,done=order.indexOf(b)<4*(r-1);
   g+=rect(x,30,69,35,i<0?'#e7e5da':i%2?blush:leaf)+text(x+34,53,done?'已完成':'B'+b,i<0?'legend':'');
   if(i>=0)g+=path('M'+(x+34)+' 65 Q'+(i%2===0?105:355)+' 86 '+(64+(i%2)*225+Math.floor(i/2)*95)+' 114',i%2?clay:ink,1.5);
  }
  for(let i=0;i<2;i++){
   const x=8+225*i;
   g+=rect(x,109,214,158,'#f6f4ea',10,'stroke="'+line+'"')+text(x+107,131,'SM '+i,'legend');
   for(let j=0;j<2;j++){
    const b=live[i+2*j],u=x+10+99*j;
    g+=rect(u,142,94,65,b===undefined?'#efede5':i?blush:leaf,4)+text(u+47,164,b===undefined?'空闲':'Block '+b);
    if(b!==undefined)for(let w=0;w<t/32;w++)g+=rect(u+6+83*w*32/t,176,82*32/t-3,19,i?clay:ink,2);
   }
   g+=text(x+107,229,'Register file','legend')+text(x+107,250,'Shared memory','legend');
  }
  return [g,stats(['驻留块数',live.length],['每块 Warp',t/32],['本轮线程数',live.length*t,true]),run];
 },[['调度 A',()=>{run=0}],['调度 B',()=>{run=1}]]);
};
experiments.warpMask=(c,args)=>{
 const loop=args[0]==='loop';
 diagram(c,loop?'四条通道执行不同次数的循环，迭代越往后活跃的线程越少':'四条通道通过条件分支，分别显示 if 与 else 的活跃掩码',263,[loop?['循环轮次',0,3,1]:['if 分支线程数',0,4,2]],v=>{
  const rows=loop?['i = 0','i = 1','i = 2','i = 3']:['条件','if','else','汇合'],active=(i,j)=>loop?j<=i:j===0||j===3||((i<v)===(j===1));
  let g='',cnt=0;
  for(let j=0;j<4;j++){
   if(loop&&j===v)g+=rect(7,37+j*52,445,47,'#ffeccb',4);
   g+=text(52,65+j*52,rows[j],'legend');
   for(let i=0;i<4;i++){
    const x=106+84*i,y=43+j*52,yes=active(i,j);
    if(!j)g+=text(x+38,23,'T'+i);
    g+=rect(x,y,77,35,yes?(loop?leaf:j===1?blush:j===2?sky:leaf):'#e6e5dc',4)+text(x+38,y+23,yes?'执行':'—',yes?'':'legend');
    if(yes&&(!loop||j===v))cnt++;
   }
  }
  return [g,loop?stats(['当前活跃',cnt+'/4',true],['当前掩码',N(4,i=>+active(i,v)).join('')],['总有效槽位','10/16']):stats(['if 掩码',N(4,i=>+active(i,1)).join('')],['else 掩码',N(4,i=>+active(i,2)).join('')],['所需分支路径',v===0||v===4?1:2,true])];
 });
};
experiments.atomicTrace=c=>{
 let mode=0;
 const traces=[[[0,'读',0,0],[1,'读',0,0],[0,'写',1,1],[1,'写',1,1]],[[0,'读',0,0],[0,'写',1,1],[1,'读',1,1],[1,'写',2,2]],[[0,'原子加',1,1],[1,'原子加',2,2]]];
 diagram(c,'两个线程递增同一地址的时间线，分别演示丢失更新、串行执行和原子加',253,[['观察第几步',0,4,4]],s=>{
  const slider=c.querySelector('input');slider.max=mode===2?2:4;const a=traces[mode],k=Math.min(s,a.length);slider.nextElementSibling.textContent=k;const value=k?a[k-1][3]:0;
  let g=text(35,22,'步骤','legend')+text(140,22,'T₀')+text(278,22,'T₁')+text(399,22,'g[0]','legend')+seg(375,36,375,246);
  a.forEach(([i,type,n,val],j)=>{
   const y=42+j*52,x=140+i*138,on=j<k,color=on?i?blush:leaf:'#e4e5db';
   g+=text(34,y+23,j+1,'legend')+rect(x-62,y,124,35,color)+text(x,y+23,type+' '+n,on?'':'legend')+rect(382,y,48,35,on&&j===k-1?blush:'#e5e4da')+text(406,y+23,on?val:'·');
  });
  if(mode===2)g+=text(230,199,'一次操作完成读、加一、写回','legend');
  return [g,stats(['已经执行',k+'/'+a.length],['当前值',value,true],['完成后的值',a.at(-1)[3]],['目标',2]),mode];
 },['交错读写','先后执行','atomicAdd'].map((s,i)=>[s,()=>{mode=i;c.querySelector('input').max=mode===2?2:4;return[traces[i].length]}]));
};
experiments.arrayFlow=(c,args)=>{
 const mode=args[0],map=mode==='map',scatter=mode==='scatter';
 diagram(c,'一维数组 '+mode+' 的输入输出位置与激活线程',243,[['线程下标',0,9,4]],i=>{
  const ns=[i-1,i,i+1].filter(x=>x>=0&&x<10),src=map||scatter?[i]:ns,dst=map||!scatter?[i]:ns;
  const X=i=>32+i*44,A=j=>j*3-9,total=sum(src.map(A));
  let g=text(230,18,'Input','legend')+text(230,233,scatter?'贡献 · 累加到 Output':'Output','legend');
  for(let j=0;j<10;j++){
   let input=src.includes(j),out=dst.includes(j),x=X(j);
   g+=rect(x-20,32,40,36,input?leaf:'#e7e6dd')+text(x,56,A(j),input?'':'legend');
   g+=rect(x-20,167,40,36,out?blush:'#e7e6dd')+text(x,191,out?(map?Math.max(0,A(i)):total):'·');
   if(input)g+=seg(x,69,230,102,ink,1.8)+dot(x,69,3,ink);
   if(out)g+=seg(230,135,x,166,clay,1.8)+dot(x,166,3,clay);
  }
  g+=rect(145,100,170,36,'#f2e3c9')+text(230,124,'T'+i+' · '+(map?'ReLU':scatter?'Scatter':'Gather'));
  return [g,stats(['输入下标',src.join(', ')],['输出下标',dst.join(', '),true],['数值',map?Math.max(0,total):total])];
 });
};
experiments.crossFlow=(c,args)=>{
 const rev=args[0]==='back';
 diagram(c,rev?'上游梯度通过十字卷积反传到输入的五个邻居':'二维十字卷积从五个输入取得一个输出',274,[['行 y',0,4,2],['列 x',0,4,2]],(r,s)=>{
  let g=text(109,20,rev?'输入梯度贡献':'输入 X','legend')+text(350,20,rev?'上游梯度':'卷积输出 Y','legend');
  const X=x=>30+x*39,Y=y=>53+y*39,n=[];
  for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(Math.abs(x-s)+Math.abs(y-r)<=1)n.push([x,y]);
  const total=sum(n.map(([x,y])=>y*5+x+1));
  for(let y=0;y<5;y++)for(let x=0;x<5;x++){
   const yes=Math.abs(x-s)+Math.abs(y-r)<=1,center=x===s&&y===r,a=X(x),b=Y(y);
   g+=rect(a-18,b-18,36,36,yes?leaf:'#e4e4da')+text(a,b+6,rev?(yes?'1':'0'):y*5+x+1,yes?'':'legend');
   g+=rect(a+224,b-18,36,36,center?blush:'#e4e4da')+text(a+242,b+6,center?(rev?'1':total):rev?'0':'·',center?'':'legend');
  }
  g+=text(229,138,rev?'←':'→','accent')+text(230,255,rev?'∂L / ∂X   ←   ∂L / ∂Y':'权重全为 1  ·  Zero padding','legend');
  return [g,stats(['输出位置','('+r+', '+s+')'],['有效输入',n.length],rev?['梯度贡献之和',n.length,true]:['输出',total,true])];
 });
};
experiments.stencilView=c=>{
 let mode=1;
 diagram(c,'三点一维、五点和九点二维以及二十七点三维 stencil 的邻域与切片',236,[['中心权重',0,4,1]],v=>{
  let g=text(230,22,['1D · 3','2D · 5','2D · 9','3D · 27'][mode]+' points','legend');
  const n=mode===3?3:1;let count=0;
  for(let z=0;z<n;z++){
   const cx=230+(z-(n-1)/2)*145;
   for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){
    const center=!x&&!y&&z===(n-1)/2,yes=!mode?!y:mode===1?Math.abs(x)+Math.abs(y)<=1:true;
    const a=cx+x*42,b=116+y*42;
    if(yes)count++;
    if(mode||yes)g+=rect(a-19,b-19,38,38,center?blush:yes?leaf:'#dfdfd4')+text(a,b+6,center?v:yes?1:'·');
   }
   if(mode===3)g+=text(cx,211,'z = '+(z-1),'legend');
  }
  return [g,stats(['邻域大小',count],['非零权重',count-(v===0?1:0)],['全 1 输入的输出',count-1+v,true]),mode];
 },['一维','十字','方形','立方体'].map((s,i)=>[s,()=>{mode=i}]));
};
experiments.transposeFlow=c=>{
 diagram(c,'三行五列矩阵的转置以及转置前后的连续存放次序',324,[['原数组偏移',0,14,1]],i=>{
  const y=Math.floor(i/5),x=i%5,j=3*x+y;
  let g=text(127,21,'3 × 5','legend')+text(347,21,'5 × 3','legend')+text(250,123,'→','accent');
  for(let m=0;m<15;m++){
   const a=Math.floor(m/5),b=m%5,pos=b*3+a;
   for(let [u,v] of [[47+39*b,82+39*a],[310+39*a,44+39*b]]){
    g+=rect(u-18,v-18,36,35,m===i?blush:leaf)+text(u,v+6,m+1);
   }
   const q=24+29*m,w=24+29*pos;
   g+=rect(q-13,231,27,26,m===i?blush:'#d7e3dc')+text(q,250,m+1,'legend')+rect(w-13,294,27,26,m===i?blush:'#d7e3dc')+text(w,313,m+1,'legend');
   if(a===y&&m!==i)g+=seg(q,257,w,293,line,1);
  }
  g+=seg(24+29*i,257,24+29*j,293,clay,2.5);
  return [g,stats(['矩阵元素','A['+y+','+x+']'],['原偏移',i],['新偏移',j,true],['数值',i+1])];
 });
};
experiments.structFlow=c=>{
 let field=0;
 diagram(c,'六个结构体在 AoS 和 SoA 中的字段位置',234,[['元素编号',0,5,2]],i=>{
  let g=text(230,20,'Array of Structures','legend')+text(230,211,'Structure of Arrays','legend');
  for(let m=0;m<6;m++)for(let f=0;f<2;f++){
   const a=26+37*(2*m+f),b=21+36*m+237*f,s=(f?'i':'f')+m,pick=i===m&&field===f,fill=pick?blush:f===field?leaf:'#e6e6dc';
   g+=rect(a-17,37,34,37,fill)+text(a,61,s)+rect(b-17,143,34,37,fill)+text(b,167,s);
   if(field===f)g+=path('M'+a+' 74 C'+a+' 112 '+b+' 113 '+b+' 143',pick?clay:line,pick?2.5:1);
  }
  return [g,stats(['AoS 字节偏移',8*i+4*field],['SoA 数组内偏移',4*i,true],['SoA 步长','4 B']),field];
 },[['float f',()=>{field=0}],['int i',()=>{field=1}]]);
};

experiments.callExpr=c=>{
 diagram(c,'按照 Python 的操作数求值顺序对 max、min 与 pow 的四个调用逐一归约',248,[['已返回调用',0,4,1]],v=>{
  const nodes=[[230,30,'max',-2,4],[105,98,'min',-2,1],[333,98,'min',-4,3],[273,162,'pow',243,2],[45,162,'1'],[154,162,'−2'],[407,162,'−4'],[212,224,'3'],[319,224,'5']];
  let g='';
  [[1,2],[4,5],[3,6],[7,8]].forEach((arr,i)=>arr.forEach(j=>{
   const [x,y]=nodes[i],[u,w]=nodes[j];g+=seg(x,y+19,u,w-19,line);
  }));
  nodes.forEach(([x,y,t,n,k])=>{const hit=k===v,has=k<=v;g+=rect(x-37,y-18,74,36,hit?blush:has?leaf:k?sky:'#e8e5dc',6)+text(x,y+6,has?n:t)});
  return [g,stats(['最近一次返回',['—','min → −2','pow → 243','min → −4','max → −2'][v],true],['剩余调用',4-v])];
 },[['上一步',([v])=>[Math.max(0,v-1)]],['下一步',([v])=>[Math.min(4,v+1)]]]);
};
experiments.squareFrames=c=>{
 diagram(c,'sum_squares 与两次 square 调用建立不同局部帧，共享全局函数绑定',258,[['执行阶段',0,5,1,1,v=>v+1]],v=>{
  const info=['定义全局函数','调用 sum_squares(3, 4)','调用 square(3)','调用 square(4)','返回 add(9, 16)','回到全局环境'];
  let g=rect(12,12,436,61,leaf,7)+text(230,35,'Global frame','legend')+text(230,59,'sum_squares    ·    square    ·    add    ·    mul');
  if(v>=1&&v<=4){
   g+=seg(110,75,110,110)+rect(12,109,202,94,sky,6)+text(113,135,'sum_squares')+text(113,160,'x = 3     y = 4')+text(113,185,v===4?'add(9, 16)':v===3?'add(9, …)':'add(…, …)','legend');
   if(v===2||v===3)g+=seg(347,75,347,110)+rect(246,109,202,94,blush,6)+text(347,135,'square')+text(347,160,v===2?'x = 3':'x = 4')+text(347,185,v===2?'mul(3, 3)':'mul(4, 4)','legend');
  }else g+=text(230,153,v===0?'等待调用':'返回 25','accent');
  g+=text(230,237,info[v],'legend');
  return [g,stats(['活动的用户函数帧',v===0||v===5?0:v===2||v===3?2:1],['本步结果',['—','—',9,16,25,25][v],true])];
 },[['上一步',([i])=>[Math.max(0,i-1)]],['下一步',([i])=>[Math.min(5,i+1)]]]);
};
experiments.higherSum=c=>{
 let mode=2;
 diagram(c,'高阶函数 summation 的不同 term 以及前 n 项和',230,[['上限 n',1,100,10]],n=>{
  const data=N(n,i=>{const k=i+1;return [k,k*k*k,8/((4*k-3)*(4*k-1)),k*k][mode]}),hi=Math.max(...data),tot=sum(data),w=414/n;
  let g=text(230,18,['k','k³','8 / ((4k − 3)(4k − 1))','k²'][mode]+'  ·  term(k)','legend');
  data.forEach((y,j)=>{let h=150*y/hi;g+=rect(25+j*w,184-h,Math.max(1,w*.88),h,j===n-1?clay:leaf,1)});
  g+=seg(25,184,441,184)+text(230,216,'k = 1 … '+n,'legend');
  let f=v=>mode===2?v.toFixed(7):v;
  return [g,stats(['最后一项',f(data[n-1])],['total',f(tot),true],...(mode===2?[['π − total',fmt(Math.PI-tot,7)]]:[])),mode];
 },['自然数','立方','π 级数','平方'].map((s,i)=>[s,()=>{mode=i}]));
};
experiments.goldUpdate=c=>{
 diagram(c,'黄金比例的固定点迭代，查看每个近似值以及方程的残差',249,[['迭代次数',0,42,6],['初值',.5,3,1,.25]],(n,x0)=>{
  const phi=(1+Math.sqrt(5))/2,seq=[x0];for(let k=0;k<42;k++)seq.push(1+1/seq[k]);
  let g='',v=seq[n],top=Math.max(...seq,2),low=Math.min(...seq,.95),X=i=>24+i*9.8,Y=y=>210-163*(y-low)/(top-low);
  g+=text(230,20,'xₖ₊₁ = 1 + 1 / xₖ','legend')+seg(18,Y(phi),442,Y(phi),clay,1.4,'stroke-dasharray="4 4"')+text(443,Y(phi)-7,'φ','accent');
  for(let i=0;i<seq.length;i++){
   if(i)g+=seg(X(i-1),Y(seq[i-1]),X(i),Y(seq[i]),i<=n?ink:line,i<=n?2:1);
   g+=dot(X(i),Y(seq[i]),i===n?5.8:2,i===n?clay:i<n?ink:line);
  }
  g+=text(24,238,'0','legend')+text(X(21),238,'21','legend')+text(X(42),238,'42','legend');
  return [g,stats(['guess',v.toFixed(12)],['|x² − (x + 1)|',Math.abs(v*v-(v+1)).toExponential(2),true])];
 },[['前一步',([i])=>[Math.max(0,i-1)]],['后一步',([i])=>[Math.min(42,i+1)]],['初值 1',()=>[0,1]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
