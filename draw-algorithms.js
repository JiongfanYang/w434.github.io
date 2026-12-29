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
const agCell=(x,y,w,h,s,fill=leaf,cls='legend')=>rect(x,y,w,h,fill,5)+text(x+w/2,y+h/2+5.5,s,cls);
const agDash='stroke-dasharray="4 5"',agPaper='#fcf7eb',agPale='#e2e8df',agArr=(x,y,u,v,c=ink,w=2)=>{
 const a=Math.atan2(v-y,u-x);
 return seg(x,y,u,v,c,w)+[-.55,.55].map(t=>seg(u,v,u-8*Math.cos(a+t),v-8*Math.sin(a+t),c,w)).join('');
};
const agNode=(x,y,s,fill=leaf,r=17)=>dot(x,y,r,fill,'stroke="'+ink+'" stroke-width="1.3"')+text(x,y+5,s,'legend');
const agBtns=(labels,k=0)=>labels.map((s,i)=>[s,v=>v.map((x,j)=>k===j?i:x)]);
const agList=(x,y,a,w=48,h=36,paint=()=>leaf,gap=4)=>a.map((v,i)=>agCell(x+i*(w+gap),y,w,h,v,paint(i,v))).join('');
const agKey=(x,y,s,col)=>dot(x,y-5,5,col)+text(x+11,y,s,'','start');
experiments.algRatio=c=>{
 const modes=['log₂ n','3n + 4','n log₂ n'],vals=[u=>u/2**u,u=>3+4/2**u,u=>u],limits=['0','3','+∞'];
 diagram(c,'以 n 为基准，比较对数、线性及线性对数三种增长率的比值',277,[['函数 f',0,2,1,1,i=>modes[i]],['log₂ n',1,16,6]],(k,m)=>{
  const v=vals[k],top=[.6,6,16][k],x=u=>49+25*(u-1),y=t=>223-169*t/top;
  let g=text(230,24,'f(n) / n    ·    f(n) = '+modes[k],'legend');
  for(let j=0;j<5;j++){
   const z=top*j/4;g+=seg(45,y(z),432,y(z),line,.9,agDash)+text(36,y(z)+5,Number(z.toFixed(2)),'','end');
  }
  for(let j of [1,4,8,12,16])g+=text(x(j),246,j);
  g+=curve(130,t=>[x(1+t*15),y(v(1+t*15))],ink,2.7)+seg(x(m),223,x(m),y(v(m)),clay,1.7)+dot(x(m),y(v(m)),6,clay)+text(235,271,'log₂ n','legend');
  if(k===1)g+=seg(45,y(3),432,y(3),gold,2,agDash);
  return [g,stats(['n',2**m],['比值',fmt(v(m),5),true],['极限',limits[k]]),k];
 },agBtns(modes));
};
experiments.algInsert=c=>{
 const seqs=[[6,3,8,2,5,1,7,4],[8,7,6,5,4,3,2,1],[1,2,3,4,5,6,7,8]],names=['一般输入','逆序','正序'];
 diagram(c,'插入排序每轮向右移动较大元素，显示关键字比较和移动次数',260,[['次序',0,2,0,1,i=>names[i]],['插入位置 j',2,8,5]],(k,j)=>{
  let a=seqs[k].slice(),tests=0,total=0,prior,slot;
  for(let r=1;r<j;r++){
   const v=a[r];let u=r;
   prior=a.slice();tests=0;
   while(u>0){
    tests++;
    if(a[u-1]<=v)break;
    a[u]=a[u-1];--u;
   }
   a[u]=v;slot=u;total+=tests;
  }
  const x=i=>44+53*i;
  let g=text(230,23,'暂存 x = '+prior[j-1]+'    ·    向左查找插入位置','legend');
  g+=agList(20,49,prior,48,41,i=>i<j-1?leaf:i===j-1?blush:agPale,5);
  for(let i=0;i<8;i++)if(i!==j-1)g+=agArr(x(i),97,x(i>=slot&&i<j-1?i+1:i),164,i>=slot&&i<j-1?ink:line,1.7);
  g+=agArr(x(j-1),97,x(slot),164,clay,2.5)+agList(20,171,a,48,41,i=>i===slot?blush:i<j?leaf:agPale,5)+text(230,245,'已排好前 '+j+' 项   ·   新位置 '+(slot+1),'legend');
  return [g,stats(['本轮比较',tests],['右移',j-1-slot],['累计比较',total,true]),k];
 },agBtns(names));
};
experiments.algMergeTree=c=>{
 diagram(c,'归并树按层展开，显示每层的子问题规模和最坏比较次数',326,[['数组长度 n',1,5,3,1,i=>2**i],['展开深度上限',0,5,3]],(k,depth)=>{
  const n=2**k,d=Math.min(k,depth),px=(j,i)=>8+(i+.5)*340/2**j,py=j=>53+46*j;
  let g=text(177,20,'结点内为子数组长度','legend')+text(401,20,'层代价','legend');
  for(let j=0;j<=d;j++){
   const r=2**j,m=n/r,y=py(j);
   if(j)for(let i=0;i<r;i++)g+=seg(px(j-1,i>>1),py(j-1),px(j,i),y,line,1.5);
  }
  for(let j=0;j<=d;j++){
   const r=2**j,m=n/r,y=py(j);
   for(let i=0;i<r;i++){
    const xx=px(j,i),col=j===d?blush:leaf;
    g+=r<=8?agNode(xx,y,m,col,16):dot(xx,y,r>16?4:7,col,'stroke="'+ink+'"');
   }
   g+=text(405,y+5,n-r,'legend');
  }
  g+=text(230,319,'第 '+d+' 层  ·  '+2**d+' × ('+n/2**d+' − 1) = '+(n-2**d),'legend');
  return [g,stats(['当前层',n-2**d],['已展开',n*(d+1)-2**(d+1)+1,true],['完整 W(n)',n*k-n+1])];
 },[['4 个元素',()=>[2,2]],['8 个元素',()=>[3,3]],['32 个元素',()=>[5,5]]]);
};
experiments.algSplitTree=c=>{
 diagram(c,'规模分别为三分之一和三分之二的递归树，查看各层规模和终止分支',317,[['初始规模',9,81,27,9],['深度 d',0,11,2]],(n,d)=>{
  let row=[n],allrows=[row],cost=n;
  for(let j=0;j<d;j++){
   row=row.flatMap(v=>v<=1+1e-9?[]:[2*v/3,v/3]);allrows.push(row);
   cost+=sum(row.filter(v=>v>1+1e-9));
  }
  const first=[[[219,45,n]],[[137,114,2*n/3],[330,114,n/3]],[[64,182,4*n/9],[187,182,2*n/9],[272,182,2*n/9],[395,182,n/9]]];
  let g='';
  for(let i=1;i<=2;i++)first[i].forEach(([x,y],j)=>{const p=first[i-1][j>>1];g+=seg(p[0],p[1],x,y,line,2)});
  first.forEach((r,i)=>r.forEach(([x,y,v])=>g+=agNode(x,y,v,d===i?blush:leaf,19)));
  g+=text(230,230,'第 '+d+' 层  ·  按各子问题的规模分段','legend');
  let p=17;
  for(let v of row){
   const w=425*v/n;g+=rect(p,247,Math.max(.4,w-1),25,v<=1+1e-9?gold:ink,1);p+=w;
  }
  if(!row.length)g+=text(230,266,'所有分支均已终止');
  g+=agKey(110,303,'仍在递归',ink)+agKey(273,303,'到达边界',gold);
  return [g,stats(['结点数',row.length],['本层代价',fmt(sum(row.filter(v=>v>1+1e-9)),2),true],['累计',fmt(cost,2)])];
 },[['第二层',([n])=>[n,2]],['最短分支终止',([n])=>[n,Math.ceil(Math.log(n)/Math.log(3)-1e-8)]],['最长分支终止',([n])=>[n,Math.ceil(Math.log(n)/Math.log(1.5)-1e-8)]]]);
};
experiments.algMaster=c=>{
 diagram(c,'主定理三种情况中同一层的非递归代价总和变化',260,[['子问题数 a',1,9,2],['缩小倍数 b',2,5,2],['幂次 q',0,3,1,.25],['树高 k',2,8,6]],(a,b,q,k)=>{
  const p=Math.log(a)/Math.log(b),r=a/b**q,n=b**k,u=N(k+1,i=>n**q*r**i),M=Math.max(...u),w=400/u.length;
  let g=text(230,23,Math.abs(r-1)<1e-8?'各层同阶  ·  相加产生对数因子':r>1?'逐层递增  ·  主要代价在叶子附近':'逐层递减  ·  主要代价在根附近','legend');
  for(let i=0;i<u.length;i++){
   const x=30+i*w,h=144*u[i]/M;
   g+=rect(x+w*.2,188-Math.max(h,1),w*.6,Math.max(h,1),u[i]===M?clay:ink,3)+text(x+w/2,213,i);
  }
  g+=seg(29,189,432,189,line,1.3)+text(230,248,'层号 j   ·   高度以最大层代价为 1','legend');
  return [g,stats(['n',n],['logᵦ a',fmt(p,3)],['相邻比',fmt(r,3),true])];
 },[['叶子主导',()=>[9,3,1,5]],['同阶',()=>[2,2,1,6]],['根主导',()=>[3,4,2,5]]]);
};

experiments.algBinary=c=>{
 const v=[2,4,5,8,10,13,16,19,21];
 diagram(c,'二分查找对已排序数组逐步收紧左右边界',295,[['目标 x',1,22,13],['步数上限',1,4,3]],(x,step)=>{
  let a=0,b=8,hit=0,round=0,g=text(230,23,'有序数组 T    ·    从下标 1 开始','legend');
  for(let i=0;i<9;i++)g+=text(38+i*48,51,i+1);
  while(a<=b&&round<step){
   const m=(a+b)>>1;
   g+=agList(16,62+47*round,v,44,37,i=>i===m?blush:i>=a&&i<=b?leaf:agPale,4);round++;
   if(v[m]===x){hit=m+1;break}
   if(v[m]<x)a=m+1;else b=m-1;
  }
  const result=hit?'命中 T['+hit+']':a>b?'区间已空，返回 0':'下一轮  ['+(a+1)+', '+(b+1)+']';
  g+=text(230,279,result,'legend');
  return [g,stats(['探查',round],['左界',a+1],['右界',b+1],['返回',hit?hit:a>b?0:'继续',true])];
 },[['首轮命中',()=>[10,4]],['右端',()=>[21,4]],['未命中',()=>[17,4]]]);
};
experiments.algChips=c=>{
 diagram(c,'好芯片严格占多数时，逐对保留一片或淘汰两片',282,[['好好对 u',1,5,3],['好坏对 v',0,3,2],['坏坏对上限',0,4,2],['坏片互认',0,1,1,1,i=>i?'是':'否']],(u,v,a,t)=>{
  const w=Math.min(u-1,a),k=u+v+w,h=t?w:0;
  let g=text(230,24,'u = '+u+'    ·    v = '+v+'    ·    w = '+w+' < u','legend');
  for(let i=0;i<k;i++){
   let x=13+(i+.5)*434/k,r=Math.min(16,180/k);
   for(let j=0;j<2;j++){
    const ok=i<u||i<u+v&&!j;
    g+=agNode(x,59+j*43,ok?'好':'坏',ok?leaf:blush,r);
   }
   const keep=i<u||i>=u+v&&t;
   if(keep)g+=agArr(x,126,x,167,ink,1.8)+agNode(x,191,i<u?'好':'坏',i<u?leaf:blush,r);
   else g+=seg(x-9,148,x+9,166,clay,2)+seg(x+9,148,x-9,166,clay,2);
  }
  g+=text(230,238,'坏坏对至多取 u − 1 对，以保证好片占多数')+text(230,269,'保留后    好 '+u+'    坏 '+h,'legend');
  return [g,stats(['原好片',2*u+v],['原坏片',v+2*w],['保留数量',u+h],['好片净余',u-h,true]),t];
 },agBtns(['坏片互斥','坏片互认'],3));
};
experiments.algPartition=c=>{
 const base=[5,8,1,7,2,6,3,4];
 diagram(c,'以首元素为基准，从右向左和从左向右扫描，交换后完成第一次划分',295,[['输入首项',1,8,5],['步骤上限',0,12,4]],(x,t)=>{
  const a=base.slice(),k=a.indexOf(x);[a[0],a[k]]=[a[k],a[0]];
  const frames=[];
  let i=1,j=a.length-1;
  function add(desc,final=false){frames.push({arr:a.slice(),i,j,desc,final})}
  add('以首项 '+x+' 为枢轴');
  for(;;){
   while(j>0&&a[j]>x)j--;
   add('右指针停在下标 '+(j+1));
   while(i<a.length&&a[i]<=x)i++;
   add(i===a.length?'左指针已移至数组末尾之后':'左指针停在下标 '+(i+1));
   if(i>=j)break;
   [a[i],a[j]]=[a[j],a[i]];i++;j--;add('交换错位的两个元素，继续向内扫描');
  }
  [a[0],a[j]]=[a[j],a[0]];add('交换首项与第 '+(j+1)+' 项，枢轴归位',true);
  let f=frames[Math.min(t,frames.length-1)];
  const pos=l=>31+49*l;
  let g=text(230,25,f.desc,'legend');
  for(let k=0;k<a.length;k++)g+=text(pos(k),64,k+1);
  g+=agList(9,125,f.arr,44,40,(l,v)=>v===x?blush:f.final?l<f.j?leaf:sky:l<f.i?leaf:l>f.j?sky:agPale,5);
  if(!f.final)g+=text(pos(f.i),90,'i','legend')+agArr(pos(f.i),96,pos(f.i),120,ink)+agArr(pos(f.j),199,pos(f.j),171,clay)+text(pos(f.j),219,'j','legend');
  else g+=text(pos(f.j),99,'q','legend')+agArr(pos(f.j),105,pos(f.j),120,clay);
  g+=agKey(29,272,'≤ 枢轴','#87ad90')+agKey(164,272,'枢轴 '+x,clay)+agKey(305,272,'> 枢轴','#59909b');
  return [g,stats(['枢轴',x],['当前步',Math.min(t,frames.length-1)],['q',f.final?f.j+1:'未定',true])];
 },[['开始',([x])=>[x,0]],['完成划分',([x])=>[x,12]],['最小值在首位',()=>[1,12]]]);
};
experiments.algRunnerUp=c=>{
 diagram(c,'平衡淘汰树上冠军与直接对手的路径，第二大只在这些对手中产生',321,[['冠军在第几项',1,8,3]],idx=>{
  const v=[5,2,8,4,1,7,3,6];[v[2],v[idx-1]]=[v[idx-1],v[2]];
  let row=v,rounds=[row],lose=[];
  for(let j=0;j<3;j++){
   const i=row.indexOf(8);lose.push(row[i^1]);
   row=N(row.length/2,l=>Math.max(row[2*l],row[2*l+1]));rounds.push(row);
  }
  const xx=(j,i)=>10+440/rounds[j].length*(i+.5),y=j=>253-j*70;
  let g='';
  for(let j=0;j<3;j++)rounds[j].forEach((x,i)=>{
   g+=seg(xx(j,i),y(j),xx(j+1,i>>1),y(j+1),x===8?clay:line,x===8?3:1.5);
  });
  rounds.forEach((r,j)=>r.forEach((x,i)=>g+=agNode(xx(j,i),y(j),x,x===8?blush:r[i^1]===8?sky:agPale)));
  g+=text(230,306,'蓝色结点直接负于冠军  ·  '+lose.join('，'),'legend');
  return [g,stats(['淘汰比较',7],['复查比较',lose.length-1],['第二大',Math.max(...lose),true])];
 });
};
experiments.algSelect=c=>{
 const data=[[31,17,24,55,4],[2,11,45,30,12],[19,28,27,41,51],[5,23,39,32,38],[34,36,59,49,47]].map(a=>a.sort((x,y)=>x-y));
 diagram(c,'二十五个数每五个一组，选出各组中位数并按中位数的中位数划分',351,[['第 k 小',1,25,17],['阶段',1,3,3]],(k,t)=>{
  const med=data.map(a=>a[2]),p=med.slice().sort((a,b)=>a-b)[2],all=data.flat(),left=all.filter(x=>x<p).length;
  let g=text(230,24,['','组内排序  ·  提取每行第三项','M 排序后取中间元素','按 m* 分成两侧'][t],'legend');
  data.forEach((a,i)=>{
   const y=46+i*44;
   g+=text(46,y+22,'组 '+(i+1))+agList(99,y,a,59,35,(j,v)=>t===1?j===2?blush:agPale:j===2&&v===p?blush:t===2?j===2?sky:agPale:v<p?leaf:sky,7);
  });
  g+=text(229,290,'M  ·  '+med.slice().sort((a,b)=>a-b).join('   '),'legend');
  g+=text(230,332,t===1?'每组中位数放入 M':t===2?'m* = '+p:k===left+1?'命中枢轴':k<=left?'进入 S₁，秩保持为 '+k:'进入 S₂，新的秩为 '+(k-left-1),'legend');
  return [g,stats(['m*',p],['左侧',left],['右侧',24-left],['目标值',all.sort((a,b)=>a-b)[k-1],true])];
 },[['取左侧',()=>[3,3]],['枢轴',()=>[1+data.flat().filter(v=>v<data.map(a=>a[2]).sort((a,b)=>a-b)[2]).length,3]],['取右侧',()=>[24,3]]]);
};
experiments.algChain=c=>{
 diagram(c,'三个矩阵两种加括号方式的中间形状和标量乘法次数',268,[['p₁',2,60,30],['p₂',2,60,5],['p₃',5,80,60,5]],(b,d,e)=>{
  const p=[10,b,d,e],cost=[10*b*d+10*d*e,b*d*e+10*b*e],M=Math.max(...cost);
  let g='';
  for(let j=0;j<3;j++){
   let w=p[j+1]*1.3,h=p[j]*1.3,x=76+154*j;
   g+=rect(x-w/2,51-h/2,w,h,[ink,clay,'#6098a0'][j],1);
   g+=text(x,118,['A₁','A₂','A₃'][j]+'  '+p[j]+' × '+p[j+1],'legend');
  }
  for(let j=0;j<2;j++){
   const y=143+j*60;
   g+=text(15,y+13,j?'A₁ (A₂ A₃)':'(A₁ A₂) A₃','legend','start')+rect(140,y,218*cost[j]/M,21,j?clay:ink,3)+text(443,y+16,cost[j],'legend','end');
   g+=text(15,y+42,'中间形状  '+(j?b+' × '+e:10+' × '+d),'','start');
  }
  return [g,stats(['切分 k',cost[0]===cost[1]?'1、2':cost[0]<cost[1]?2:1],['最少乘法',Math.min(...cost),true])];
 },[['原例',()=>[30,5,60]],['先算右段',()=>[3,55,10]],['两者等价',()=>[10,10,10]]]);
};
experiments.algInvest=c=>{
 const fs=[[0,1,5,8,9,11,13],[0,3,5,6,7,8,10],[0,2,3,5,6,9,12]];
 diagram(c,'三个项目的离散收益表和最后一项的不同投入选择，逐笔比较最优组合',338,[['金额 x',1,6,5],['项目数 k',2,3,3],['第 k 项投入上限',0,6,2]],(x,k,t)=>{
  t=Math.min(t,x);
  const dp=[fs[0]],marks=[N(7,i=>i)];
  for(let j=1;j<k;j++){
   const choice=[];
   const row=N(7,i=>{
    const v=N(i+1,u=>fs[j][u]+dp[j-1][i-u]),z=Math.max(...v);choice.push(v.indexOf(z));return z;
   });dp.push(row);marks.push(choice);
  }
  let rem=x,sol=[];
  for(let j=k-1;j>=0;j--){const a=marks[j][rem];sol.unshift(a);rem-=a}
  let g=text(30,23,'投入')+N(7,i=>text(91+55*i,23,i)).join('');
  fs.forEach((f,j)=>g+=text(29,58+34*j,['f₁','f₂','f₃'][j],'legend')+agList(65,37+34*j,f,51,30,i=>j>=k?agPale:j===k-1&&i===t?blush:leaf));
  g+=text(230,167,'前 '+(k-1)+' 项的最优值 + 当前项目收益','legend');
  const M=dp[k-1][x];
  for(let i=0;i<=x;i++){
   const a=dp[k-2][x-i],b=fs[k-1][i],u=39+i*62,y=278,H=80/M;
   if(t===i)g+=rect(u-26,174,52,133,'#e9c49150',5);
   g+=rect(u-16,y-H*a,32,H*a,ink,2)+rect(u-16,y-H*(a+b),32,H*b,clay,2)+text(u,y-H*(a+b)-7,a+b,'legend')+text(u,299,i);
  }
  g+=text(230,330,'第 '+k+' 项的投入 t    ·    当前取 '+t);
  return [g,stats(['当前收益',fs[k-1][t]+dp[k-2][x-t]],['最大收益',M,true],['分配',sol.join(' / ')])];
 },[['只用两项',([x,,t])=>[x,2,t]],['三项共选',([x,,t])=>[x,3,t]]]);
};
experiments.algKnapsack=c=>{
 const modes=['0–1 背包','完全背包'],w=[2,3,4],v=[3,5,6];
 diagram(c,'用同一组重量与价值比较 0–1 背包和完全背包的状态转移与回溯',305,[['版本',0,1,0,1,i=>modes[i]],['容量 y',0,8,6],['种类 k',1,3,3]],(m,y,k)=>{
  const table=[N(9,()=>0)],take=[[]];
  for(let i=1;i<=3;i++){
   table[i]=[];take[i]=[];
   for(let j=0;j<=8;j++){
    const a=table[i-1][j],b=j>=w[i-1]?table[m?i:i-1][j-w[i-1]]+v[i-1]:-Infinity;
    take[i][j]=b>=a;table[i][j]=Math.max(a,b);
   }
  }
  let sol=[0,0,0],q=y,f=k,trail=[];
  while(f>0){
   trail.push([f,q]);
   if(take[f][q]){sol[f-1]++;q-=w[f-1];if(!m)f--}else f--;
  }
  const a=table[k-1][y],b=y>=w[k-1]?table[m?k:k-1][y-w[k-1]]+v[k-1]:null;
  let g=text(230,22,'(重量，价值)    ① (2, 3)    ② (3, 5)    ③ (4, 6)','legend');
  g+=text(26,61,'k  /  y')+N(9,j=>text(76+44*j,61,j)).join('');
  table.forEach((r,i)=>{
   g+=text(29,94+41*i,i,'legend')+agList(56,72+41*i,r,40,36,j=>k===i&&y===j?blush:trail.some(([p,s])=>p===i&&s===j)?sky:i<=k&&j<=y?leaf:agPale);
  });
  g+=text(230,262,'不取 '+a+'  /  取一件 '+(b===null?'容量不足':b),'legend')+text(230,292,'橙色为当前状态，蓝色为回溯经过的状态');
  return [g,stats(['最大价值',table[k][y],true],['各取件数',sol.join(' / ')],['重量',y-q]),m];
 },agBtns(modes));
};
experiments.algLCS=c=>{
 const X='ABCBDAB',Y='BDCABA';
 diagram(c,'沿 LCS 长度表回溯，改变两个字符串前缀长度和同分时的方向',390,[['X 前缀 i',0,7,7],['Y 前缀 j',0,6,6],['同长选择',0,1,0,1,v=>v?'向左':'向上']],(i,j,t)=>{
  const C=N(8,()=>N(7,()=>0)),mark=N(8,()=>N(7,()=>0)),r=N(8,()=>N(7,()=>0));
  for(let a=1;a<=7;a++)for(let b=1;b<=6;b++){
   const u=C[a-1][b],l=C[a][b-1],diag=X[a-1]===Y[b-1];
   mark[a][b]=diag?1:u>l||u===l&&!t?2:3;C[a][b]=diag?1+C[a-1][b-1]:Math.max(u,l);
  }
  let a=i,b=j,s='';
  while(a&&b){
   const d=mark[a][b];r[a][b]=d;
   if(d===1)s=X[a-1]+s;
   if(d!==3)a--;if(d!==2)b--;
  }
  let g=text(230,20,'X = '+X+'     ·     Y = '+Y,'legend')+text(25,52,'X / Y');
  for(let u=0;u<=6;u++)g+=text(88+54*u,52,u?Y[u-1]:'∅','legend');
  for(let h=0;h<=7;h++){
   const y=62+36*h;
   g+=text(27,y+21,h?X[h-1]:'∅','legend');
   for(let u=0;u<=6;u++){
    const d=r[h][u];
    g+=agCell(63+54*u,y,50,32,C[h][u]+['',' ↖',' ↑',' ←'][d],d===1?blush:d?sky:h<=i&&u<=j?leaf:agPale,d?'legend':'');
   }
  }
  g+=text(230,377,'仅沿 ↖ 记录字符，再逆序排列','legend');
  return [g,stats(['长度',C[i][j],true],['LCS',s||'∅']),t];
 },agBtns(['同长向上','同长向左'],2));
};
experiments.algKadane=c=>{
 const v=[-2,1,-3,4,-1,2,1,-5,4];
 diagram(c,'逐步区分以当前位置结尾的最大子段和与整个前缀的最优值',259,[['结束位置 i',1,9,7],['第 5 项',-6,6,-1]],(i,x)=>{
  const a=v.slice();a[4]=x;
  let cur=0,best=0,beg=0,L=0,R=0;
  const rows=[[],[]];
  for(let j=0;j<i;j++){
   if(cur<=0)beg=j;
   cur=Math.max(0,cur)+a[j];
   if(cur>best){best=cur;L=beg+1;R=j+1}
   rows[0].push(cur);rows[1].push(best);
  }
  let g=text(230,23,'aᵢ    ·    橙色为当前前缀中的最优子段','legend')+agList(16,40,a,44,37,j=>j>=i?agPale:j+1>=L&&j+1<=R?blush:leaf,4);
  ['C[i]    ·    以 i 结束','best    ·    位置 1 到 i'].forEach((s,t)=>{
   const y=108+t*81;
   g+=text(230,y,s,'legend')+agList(16,y+11,rows[t],44,37,j=>j===i-1?sky:agPale,4);
  });
  return [g,stats(['C[i]',cur],['全局',best,true],['区间',R?L+'–'+R:'空'])];
 },[['全负前缀',()=>[1,-1]],['保留负项',()=>[7,-1]],['断开',()=>[9,-6]]]);
};
const agTree=(root,range,choices=[],top=30,gap=64)=>{
 let branches='',nodes='';
 const pos=(i,d)=>[21+418*i/(2*range),top+gap*d];
 function visit(tree,l,r,depth,parent){
  const gapNode=tree==null,idx=gapNode?2*l:tree.n*2+1,mark=choices.includes(idx),[x,y]=pos(idx,depth);
  if(parent)branches+=seg(...parent,x,y,mark?clay:line,mark?3:1.7);
  if(gapNode)nodes+=rect(x-10,y-10,20,20,mark?blush:agPaper,1,'stroke="'+(mark?clay:ink)+'" stroke-width="1.5"')+text(x,y+5,l);
  else{
   nodes+=agNode(x,y,tree.n+1,mark?blush:leaf);
   visit(tree.l,l,tree.n,depth+1,[x,y]);visit(tree.r,tree.n+1,r,depth+1,[x,y]);
  }
 }
 visit(root,0,range,0,null);
 return branches+nodes;
};
experiments.algBST=c=>{
 const tree={n:3,l:{n:1,l:{n:0},r:{n:2}},r:{n:5,l:{n:4}}};
 diagram(c,'沿手稿中的二叉检索树搜索键或空隙，失败不再与空隙比较',312,[['查找值',.5,6.5,1,.5]],x=>{
  let p=tree,seq=[],n=0;
  while(p){seq.push(p.n*2+1);n++;if(x===p.n+1)break;p=x<p.n+1?p.l:p.r}
  if(!p)seq.push(2*Math.floor(x));
  let g=agTree(tree,6,seq,35,64)+text(230,277,'圆形为键 xᵢ   ·   方形为间隙 lⱼ','legend')+text(230,304,'访问的键    '+seq.filter(v=>v%2).map(v=>(v+1)/2).join(' → '));
  return [g,stats(['结果',p?'成功':'空隙 '+Math.floor(x)],['终点深度',n-(p?1:0)],['比较次数',n,true])];
 },[['根结点',()=>[4]],['查找 1',()=>[1]],['落在左端',()=>[.5]]]);
};
experiments.algOptBST=c=>{
 diagram(c,'固定三个键和四个空隙的相对频数，枚举根结点，比较平均查找次数',317,[['键 1 频数',1,18,3],['键 2 频数',1,18,6],['键 3 频数',1,18,2],['空隙各占',0,5,1]],(a,b,d,gap)=>{
  const v=[a,b,d],tot=sum(v)+4*gap;
  function solve(l,r){
   if(l>=r)return {cost:0,t:null};
   const z=sum(v.slice(l,r))+(r-l+1)*gap;
   const opts=N(r-l,j=>{
    const k=l+j,L=solve(l,k),R=solve(k+1,r);
    return {cost:z+L.cost+R.cost,t:{n:k,l:L.t,r:R.t}};
   });
   return {...opts.reduce((x,y)=>x.cost<=y.cost?x:y),opts};
  }
  const o=solve(0,3);
  let g=agTree(o.t,3,[],24,53)+text(230,224,'按根结点比较平均次数','legend');
  for(let j=0;j<3;j++)g+=agCell(9+j*150,244,142,43,'根 '+(j+1)+' · '+fmt(o.opts[j].cost/tot,3),o.t.n===j?blush:leaf);
  return [g,stats(['总频数',tot],['最优根之一',o.t.n+1],['期望次数',fmt(o.cost/tot,4),true])];
 },[['左侧高频',()=>[17,1,2,1]],['均衡',()=>[5,5,5,1]],['右侧高频',()=>[1,3,17,1]]]);
};
experiments.algActivities=c=>{
 const s=[1,3,0,5,3,5,6,8,8,2,12],f=[4,5,6,7,9,9,10,11,12,14,16];
 diagram(c,'按结束时间递增扫描活动，从上一结束时间选出相容活动',368,[['扫描至 i',1,11,8]],t=>{
  const X=u=>53+24*u;
  let end=0,sel=[],g='';
  for(let i=0;i<=16;i+=2)g+=seg(X(i),37,X(i),328,line,.8,agDash)+text(X(i),24,i);
  for(let j=0;j<11;j++){
   const y=40+j*26,ok=j<t&&s[j]>=end;
   if(ok){end=f[j];sel.push(j+1)}
   g+=text(25,y+15,j+1)+rect(X(s[j]),y,X(f[j])-X(s[j]),18,ok?ink:j<t?blush:agPale,4);
  }
  g+=seg(X(end),35,X(end),327,clay,2)+agKey(76,354,'选入',ink)+agKey(193,354,'冲突',blush)+agKey(311,354,'待扫描',line);
  return [g,stats(['当前结束',end],['已选',sel.join('、')],['总数',sel.length,true])];
 },[['选第一项',()=>[1]],['允许首尾相接',()=>[8]],['完成',()=>[11]]]);
};
experiments.algDeadline=c=>{
 const d=[10,5,7,3],t=[3,4,2,2],nm='ABCD',rows=[[0,1,2,3]];
 for(;;){
  const a=rows[rows.length-1].slice(),i=a.findIndex((v,j)=>d[v]>d[a[j+1]]);
  if(i<0)break;
  [a[i],a[i+1]]=[a[i+1],a[i]];rows.push(a);
 }
 diagram(c,'逐次交换相邻逆序任务，使最大延迟不增加',278,[['交换次数',0,rows.length-1,2]],s=>{
  const a=rows[s],x=u=>36+35*u;
  let g=text(230,24,'截止时间   A = 10    B = 5    C = 7    D = 3','legend');
  for(let i=0;i<=11;i++)g+=text(x(i),264,i)+seg(x(i),39,x(i),242,line,.7,agDash);
  function bar(order,y,label){
   let pos=0,m=-Infinity;
   const inv=order.findIndex((v,j)=>d[v]>d[order[j+1]]);
   g+=text(14,y-15,label,'legend','start');
   order.forEach((v,j)=>{
    const u=x(pos);pos+=t[v];
    const lateness=pos-d[v];m=Math.max(m,lateness);
    g+=agCell(u+1,y,t[v]*35-2,36,nm[v]+'  '+(lateness>0?'+':'')+lateness,inv>=0&&(j===inv||j===inv+1)?blush:leaf);
   });
   g+=text(444,y-15,'最大延迟 '+m,'legend','end');
   return m;
  }
  const before=bar(a,74,'当前顺序'),after=bar(rows[Math.min(s+1,rows.length-1)],183,s===rows.length-1?'已无逆序':'交换橙色相邻对后');
  return [g,stats(['逆序数',rows.length-1-s],['交换前',before],['交换后',after,true])];
 },[['初始顺序',()=>[0]],['截止时间递增',()=>[rows.length-1]]]);
};
experiments.algMergeFiles=c=>{
 diagram(c,'四个文件逐轮合并，比较每次取最小两项和每次取最大两项的代价',287,[['第四个长度',2,24,13],['策略',0,1,0,1,i=>i?'选最大':'选最小']],(v,m)=>{
  let a=[2,3,7,v],g='',work=0;
  for(let i=0;i<3;i++){
   a.sort((x,y)=>m?y-x:x-y);
   const pair=a[0]+a[1],y=i*69+16;
   g+=agList(15,y,a,52,40,j=>j<2?blush:leaf,7)+agArr(259,y+20,300,y+20)+agCell(313,y,129,40,a[0]+' + '+a[1]+' = '+pair,sky);
   work+=pair;a.splice(0,2,pair);
  }
  g+=text(230,244,'合计长度 '+work+'    ·    二路归并 3 次','legend')+text(230,274,'最坏比较次数每次减 1');
  return [g,stats(['总处理长度',work],['比较次数',work-3,true]),m];
 },agBtns(['选最小','选最大'],1));
};
experiments.algGreedyGraph=c=>{
 const pts=[[36,140],[142,52],[150,229],[312,52],[418,176]],names='ABCDE',methods=['Prim','Kruskal','Dijkstra'];
 diagram(c,'在同一无向图上运行 Prim、Kruskal 和从 A 出发的 Dijkstra',342,[['方法',0,2,0,1,i=>methods[i]],['边 AC',1,10,4],['边 CD',1,9,3],['加入边数',0,4,4]],(m,x,y,t)=>{
  const edges=[[0,1,3],[0,2,x],[1,2,2],[1,3,6],[2,3,y],[2,4,7],[3,4,2]],ds=[0,Infinity,Infinity,Infinity,Infinity],chosen=[],comp=[0,1,2,3,4],seen=new Set([0]);
  for(let step=0;step<t;step++){
   let best=Infinity,edge=null;
   edges.forEach(([a,b,w],k)=>{
    if(m===1){
     if(comp[a]!==comp[b]&&w<best){best=w;edge=[a,b,k]}
    }else{
     if(seen.has(b))[a,b]=[b,a];
     if(!seen.has(a)||seen.has(b))return;
     const z=(m===2?ds[a]:0)+w;
     if(z<best){best=z;edge=[a,b,k]}
    }
   });
   const [a,b,k]=edge;
   if(m===1){
    const u=comp[b];for(let j=0;j<5;j++)if(comp[j]===u)comp[j]=comp[a];
   }else{seen.add(b);ds[b]=ds[a]+edges[k][2]}
   chosen.push(k);
  }
  let g=text(230,20,methods[m]+(m===2?'   ·   从 A 出发':'   ·   最小生成树'),'legend');
  for(let layer=0;layer<2;layer++)edges.forEach(([a,b,w],k)=>{
   const [u,v]=pts[a],[r,s]=pts[b],active=chosen.includes(k),last=chosen[t-1]===k;
   if(!layer)g+=seg(u,v,r,s,last?clay:active?ink:line,active?4:1.3,active?'':agDash);
   else g+=dot((u+r)/2,(v+s)/2,13,agPaper)+text((u+r)/2,(v+s)/2+5,w,'legend');
  });
  pts.forEach(([u,v],k)=>{
   const color=m===1?[leaf,sky,blush,'#e5cea1','#e5d4d8'][comp[k]]:seen.has(k)?leaf:agPale;
   g+=agNode(u,v,names[k],color,19);
  });
  const path=chosen.map(k=>names[edges[k][0]]+names[edges[k][1]]).join(' → '),W=sum(chosen.map(k=>edges[k][2]));
  g+=text(230,281,path||'未加入边','legend')+text(230,319,m===2?'已确定距离   '+ds.map((z,i)=>names[i]+' '+(isFinite(z)?z:'·')).join('    '):m===1?'同色顶点属于同一分量':'每轮选择跨越当前割的最轻边');
  return [g,stats(['已选边',t],['总边权',W,true],[m===2?'A 到 E':'连通分量',m===2?(isFinite(ds[4])?ds[4]:'未定'):5-t]),m];
 },agBtns(methods));
};

experiments.algBound=c=>{
 const w=[3,4,6,5],v=[18,20,18,10];
 diagram(c,'在背包解空间中用单位价值给前缀估算上界，对照已有可行值决定剪枝',282,[['容量 b',3,15,10],['前缀长 k',0,4,2],['四位选择',0,15,8,1,n=>n.toString(2).padStart(4,'0')]],(b,k,mask)=>{
  const bits=N(4,i=>(mask>>(3-i))&1);
  let weight=0,value=0,free=b,base=0;
  for(let i=0;i<4;i++){
   if(i<k&&bits[i]){weight+=w[i];value+=v[i]}
   if(w[i]<=free){free-=w[i];base+=v[i]}
  }
  const U=weight>b?null:k===4?value:value+(b-weight)*v[k]/w[k],why=U===null?'已超重':U<=base?'上界不足以改进':k===4?'更新已有可行值':'保留该分支';
  let g=text(230,20,'按单位价值降序   ·   1 选入，0 不选','legend');
  for(let i=0;i<4;i++){
   const x=17+i*108;
   g+=agCell(x,41,100,38,'物品 '+(i+1),i<k?bits[i]?leaf:blush:agPale)+text(x+50,105,'重量 '+w[i])+text(x+50,131,'价值 '+v[i])+agCell(x+17,146,66,33,i<k?bits[i]:'?',i===k?sky:agPale);
  }
  g+=text(230,219,weight>b?'超出容量 '+(weight-b):k===4?'完整解   ·   价值 '+value:'U = '+value+' + '+(b-weight)+' × '+v[k]/w[k]+' = '+U,'legend')+text(230,263,why,'legend');
  return [g,stats(['当前重量',weight],['可行基准',base],['上界',U===null?'不可行':U,true])];
 },[['继续搜索',()=>[10,1,8]],['不能改进',()=>[7,2,8]],['超重',()=>[6,2,12]],['改进',()=>[4,4,4]]]);
};
experiments.algCircles=c=>{
 const rad=[3,1,4,2];
 diagram(c,'固定前缀后，将剩余圆的半径都降到待选最小值，比较两种几何包络',303,[['前缀长 k',0,4,1],['第三圆半径',1,5,4,.5]],(k,r)=>{
  const a=rad.slice();a[2]=r;
  const low=a.map((v,i)=>i<k?v:Math.min(...a.slice(k)));
  function place(v){
   const x=[];
   v.forEach((r,i)=>x.push(Math.max(r,...x.map((s,j)=>s+2*Math.sqrt(r*v[j])))));
   return [x,Math.max(...x.map((t,i)=>t+v[i]))];
  }
  const [xx,W]=place(a),[ll,L]=place(low),scale=Math.min(10,325/W);
  let g='';
  for(let j=0;j<2;j++){
   const x=j?ll:xx,w=j?L:W,v=j?low:a,y=j?271:126;
   g+=text(12,y-102,j?'剩余圆统一缩小':'当前次序','legend','start')+text(447,y-102,'长度 '+fmt(w,3),'legend','end');
   g+=seg(98,y,98+w*scale,y,ink,1.8)+seg(98,y-85,98,y+4,line,1.1,agDash)+seg(98+w*scale,y-85,98+w*scale,y+4,line,1.1,agDash);
   v.forEach((z,i)=>{
    const u=98+x[i]*scale,s=z*scale,h=y-s;
    g+=dot(u,h,s,i<k?leaf:j?sky:blush,'stroke="'+ink+'" stroke-width="1.4"')+text(u,h+5,z);
   });
  }
  return [g,stats(['当前次序',fmt(W,3)],['下界',fmt(L,3),true])];
 },[['未选',()=>[0,4]],['固定两个',()=>[2,4]],['完整次序',()=>[4,4]]]);
};
experiments.algSimplex=c=>{
 const X=x=>49+x*1.49,Y=y=>273-y*.94;
 diagram(c,'增加 x₅ 沿第二条约束的边移动，直到 x₃ 等于零，在新顶点达到最优',341,[['入基量 x₅',0,20,10]],s=>{
  const a=200-4*s,b=100+4*s,f=12*a+15*b,vs=[[0,0],[200,0],[200,100],[120,180],[0,240]];
  let g=grid(X(0),Y(250),298,235,74.5,47)+path('M'+vs.map(([u,v])=>X(u)+' '+Y(v)).join('L')+'Z',ink,1.7,'style="fill:#aed1b977"')+agArr(28,Y(0),422,Y(0))+agArr(X(0),287,X(0),8);
  g+=text(429,296,'x₁','legend')+text(24,23,'x₂','legend');
  for(let i=1;i<=4;i++)g+=text(X(i*50),Y(0)+21,50*i);
  for(let i=1;i<=5;i++)g+=text(42,Y(i*50)+5,50*i,'','end');
  g+=seg(X(0),Y(240),X(240),Y(120),line,1.5,agDash)+seg(X(32),Y(268),X(225),Y(75),ink,1.8,agDash)+seg(X(200),Y(250),X(200),Y(0),line,1.4,agDash);
  g+=seg(X(12),Y((f-144)/15),X(240),Y((f-2880)/15),clay,2.3,agDash);
  g+=agArr(X(200),Y(100),X(120),Y(180),clay,3);
  vs.forEach(([u,v])=>g+=dot(X(u),Y(v),4,ink));
  g+=dot(X(a),Y(b),7,clay)+text(292,218,'(200, 100)','legend')+text(276,60,'(120, 180)','legend')+text(230,329,'橙色虚线  ·  当前目标等值线','legend');
  return [g,stats(['x₁',a],['x₂',b],['x₃',20-s],['z',-f,true])];
 },[['初始可行基',()=>[0]],['换基途中',()=>[10]],['最优顶点',()=>[20]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
