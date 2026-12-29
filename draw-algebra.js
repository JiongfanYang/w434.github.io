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
function boundedIndex(c,j,v,m){
 const el=c.querySelectorAll('input')[j];
 el.max=m;const z=Math.min(m,v);el.value=z;el.nextElementSibling.textContent=z;return z;
}
const catN=[1,1,2,5,14,42,132,429,1430,4862,16796];
experiments.sevenRemainders=c=>{
 diagram(c,'由十进制数字 7 构造余数序列，着重显示首次重复时的两个下标',233,[['除数 N',1,26,12]],n=>{
  let arr=[0],r=0,i=0,j;
  do{i++;r=(10*r+7)%n;j=arr.indexOf(r);arr.push(r)}while(j===-1);
  const a='7'.repeat(i-j)+'0'.repeat(j),x=k=>27+407*k/Math.max(1,i),y=r=>166-105*r/Math.max(n-1,1);
  let g=text(230,21,'余数 rᵢ  ·  从 r₀ = 0 出发','legend')+seg(20,166,439,166,line);
  g+=seg(x(j),y(r),x(i),y(r),clay,1.5,'stroke-dasharray="4 4"');
  arr.forEach((t,k)=>{
   const on=k===i||k===j;
   if(k)g+=seg(x(k-1),y(arr[k-1]),x(k),y(t),line,1.5);
   g+=dot(x(k),y(t),on?6:4,on?clay:ink);
   if(on||i<14)g+=text(x(k),y(t)-11,t,on?'accent':'legend');
   if(on||i<14)g+=text(x(k),192,k,'legend');
  });
  g+=text(230,223,'N 的倍数  ·  '+a,'accent');
  return [g,stats(['首次下标 j',j],['重复下标 i',i],['相同余数',r,true],['末尾 0 个数',j])];
 });
};
experiments.multisetCoeff=c=>{
 diagram(c,'固定 c 的取数后，横纵坐标表示 a 和 b 的件数，沿反对角线查看组合',260,[['总件数 r',0,12,10],['c 件数',0,5,5]],(r,z)=>{
  const counts=N(6,k=>sum(N(4,x=>+(r-k-x>=0&&r-k-x<=4))));
  let g=text(117,18,'a + b = '+(r-z),'legend')+text(348,18,'固定 c 的贡献','legend');
  for(let a=0;a<=3;a++){
   g+=text(58+44*a,247,a,'legend');
   for(let b=0;b<=4;b++){
    let x=58+a*44,y=201-39*b,on=a+b===r-z;
    g+=rect(x-20,y-17,39,34,on?blush:leaf)+text(x,y+6,a+b,on?'accent':'legend');
    if(!a)g+=text(20,y+5,b,'legend');
   }
  }
  g+=text(218,247,'a')+text(20,20,'b');
  counts.forEach((v,k)=>{
   let y=43+k*36;
   g+=text(277,y+4,'c='+k,'legend')+rect(304,y-11,28*v,20,z===k?clay:sky)+text(435,y+4,v,z===k?'accent':'');
  });
  return [g,stats(['选中 c 的贡献',counts[z],true],['所有组合',sum(counts)],['可取的 c 值数',counts.filter(Boolean).length])];
 });
};
experiments.catalanQueue=c=>{
 const paths=[];
 function rec(s,a,b){if(s.length===16){paths.push(s);return}if(a<8)rec(s+'A',a+1,b);if(b<a)rec(s+'B',a,b+1)}
 rec('',0,0);
 const sets=N(8,k=>paths.filter(s=>{let a=0;return s.split('').findIndex(x=>(a+=x==='A'?1:-1)===0)===2*k+1}));
 diagram(c,'按第一次余额归零的时刻对十六人排队进行分类，再查看这一类中每条路径',276,[['内部配对数 k',0,7,3],['类内序号',1,429,1]],(k,i)=>{
  const set=sets[k],u=boundedIndex(c,1,i,set.length),s=set[u-1],end=2*k+2;
  let g=text(230,18,'结余的五元纸币数','legend')+grid(31,40,403,168,25.18,21),v=0;
  for(let j=0;j<=8;j+=2)g+=text(15,213-21*j,j,'legend');
  g+=seg(27,208,443,208,ink)+seg(30+25.2*end,39,30+25.2*end,214,clay,1.4,'stroke-dasharray="3 4"');
  s.split('').forEach((sy,j)=>{
   const next=v+(sy==='A'?1:-1),x=30+25.2*j,col=j<end?clay:ink;
   g+=seg(x,208-21*v,x+25.2,208-21*next,col,2.7)+dot(x+25.2,208-21*next,3,col)+text(x+16,236,sy,j<end?'accent':'legend');
   v=next;
  });
  g+=text(230,265,'第一次归零在第 '+end+' 位','legend');
  return [g,stats(['内侧',catN[k]],['后续',catN[7-k]],['本类序列',set.length,true],['总序列',paths.length])];
 });
};
experiments.circlePair=c=>{
 diagram(c,'由固定弦将圆上的点分为两组，查看两侧 Catalan 数的乘积',294,[['配对数 n',1,8,5],['端点参数 i',1,8,2]],(n,i)=>{
  i=boundedIndex(c,1,i,n);
  const pos=(k,r=110)=>[230+r*Math.sin(k*Math.PI/n),145-r*Math.cos(k*Math.PI/n)],u=2*i-1;
  let g=dot(230,145,110,'none','stroke="'+line+'" stroke-width="1.8"');
  g+=seg(...pos(0),...pos(u),clay,3.8);
  for(let j=1;j<2*n;j++){
   if(j===u)continue;
   const a=j<u?ink:gold;
   g+=seg(...pos(j),...pos(j+1),a,2.7);
   j++;
  }
  for(let j=0;j<2*n;j++){
   const focus=j===0||j===u;
   g+=dot(...pos(j),focus?6:4,focus?clay:j<u?ink:gold)+text(...pos(j,133).map((x,k)=>x+5*k),j+1,focus?'accent':'legend');
  }
  return [g,stats(['端点','1 ↔ '+(u+1)],['两侧方法数',catN[i-1]+' × '+catN[n-i]],['本项',catN[i-1]*catN[n-i],true],['合计',catN[n]])];
 });
};
experiments.stirlingTriangle=c=>{
 let mode=1;
 diagram(c,'两类 Stirling 数的递推三角表，高亮上一行参与递推的两个数',339,[['元素数 n',1,7,4],['组数 r',1,7,2]],(n,r)=>{
  r=boundedIndex(c,1,r,n);
  const t=N(8,()=>N(8,()=>0));t[0][0]=1;
  for(let i=1;i<8;i++)for(let j=1;j<=i;j++)t[i][j]=t[i-1][j-1]+(mode?j:i-1)*t[i-1][j];
  let g=text(230,18,(mode?'集合划分':'环排列')+'  ·  列 r，行 n','legend');
  for(let j=0;j<8;j++)g+=text(61+53*j,47,j,'legend');
  for(let i=0;i<8;i++){
   const y=68+35*i;
   g+=text(18,y+6,i,'legend');
   for(let j=0;j<=Math.max(i,i===n-1?r:0);j++){
    const x=61+53*j,on=i===n&&r===j,prev=i===n-1&&(j===r||j===r-1);
    g+=rect(x-24,y-14,49,30,on?blush:prev?sky:'#dce6da')+text(x,y+6,t[i][j],on?'accent':'legend');
   }
  }
  const m=mode?r:n-1;
  return [g,stats(['上一行',m+' × '+t[n-1][r]+' + '+t[n-1][r-1]],['结果',t[n][r],true]),mode];
 },[['第一类',()=>{mode=0}],['第二类',()=>{mode=1}]]);
};
experiments.inclPoints=c=>{
 diagram(c,'六十六种非负整数解经过减单集、加二重交、减三重交后的权重',310,[['容斥阶段',0,3,1,1,v=>['全集','减去单集','加回二重交','减去三重交'][v]]],s=>{
  let g=text(230,17,'a + b + c = 10','legend'),tot=0,n=0,bad=0;
  for(let j=0;j<=10;j++){
   const y=266-22*j;
   g+=text(29,y+5,j,'legend')+text(57+25*j,292,j,'legend');
   for(let i=0;i+j<=10;i++){
    const w=+(i>3)+ +(j>4)+ +(10-i-j>5),v=1-(s>=1?w:0)+(s>=2?w*(w-1)/2:0)-(s>=3&&w===3?1:0);
    tot+=v;if(v>0)n++;if(v<0)bad++;
    g+=dot(57+25*i,y,8,v>0?ink:v<0?clay:'#dadcd4');
   }
  }
  g+=text(26,31,'b')+text(334,292,'a');
  ['保留 +1','扣除后为 0','多扣 −1'].forEach((s,i)=>{g+=dot(295,69+35*i,6,[ink,'#dadcd4',clay][i])+text(312,75+35*i,s,'legend','start')});
  return [g,stats(['正权点',n],['负权点',bad],['权重之和',tot,true])];
 },[['前一项',([s])=>[Math.max(0,s-1)]],['后一项',([s])=>[Math.min(3,s+1)]]]);
};

experiments.forbiddenRooks=c=>{
 const cells=[[0,1],[1,1],[1,2],[2,2],[2,3],[3,3]],forbid=(r,x)=>cells.some(([a,b])=>a===r&&b===x);
 const sets=N(5,()=>[]),ok=[];
 function place(a,i){sets[a.length].push(a);for(let j=i;j<cells.length;j++){const [r,x]=cells[j];if(a.every(([u,v])=>u!==r&&v!==x))place([...a,[r,x]],j+1)}}
 function paint(a){let x=a.length;if(x===4){ok.push(a);return}for(let j=0;j<4;j++)if(!forbid(j,x)&&!a.includes(j))paint([...a,j])}
 place([],0);paint([]);
 let mode=0;
 diagram(c,'四乘四禁区棋盘中放置互不冲突的车，或逐一列举避开禁区的四个着色方案',273,[['禁区内车数',0,4,2],['方案编号',1,10,1]],(k,i)=>{
  const inputs=c.querySelectorAll('input');
  inputs[0].disabled=!!mode;
  const n=mode?ok.length:sets[k].length;
  i=boundedIndex(c,1,i,Math.max(1,n));inputs[1].disabled=n<=1;
  const a=mode?ok[i-1].map((r,x)=>[r,x]):sets[k][i-1]||[];
  let g='';
  const shades=['#c4625c','#598ab1','#488471','#d2a63c'];
  for(let x=0;x<4;x++){
   g+=text(96+x*53,28,'ABCD'[x],'legend')+text(40,72+x*53,'红蓝绿黄'[x]);
   for(let r=0;r<4;r++){
    const u=96+53*x,v=66+53*r,no=forbid(r,x);
    g+=rect(u-24,v-24,48,48,no?'#edd5be':'#e3e6d9',4);
    if(no)g+=seg(u-7,v-7,u+7,v+7,clay,1.4)+seg(u+7,v-7,u-7,v+7,clay,1.4);
    if(a.some(([y,z])=>y===r&&x===z))g+=dot(u,v,15,mode?shades[r]:ink)+dot(u,v,5,'#fff4da');
   }
  }
  sets.forEach((z,m)=>{g+=rect(310,29+42*m,135,36,m===k&&!mode?blush:leaf)+text(377,53+42*m,'r'+m+'  =  '+z.length)});
  g+=text(230,268,mode?'合法着色  ·  按列读取':'× 表示禁区，圆点表示车','legend');
  return [g,stats([mode?'合法方案':'本阶系数',n,true],[mode?'A B C D':'所选车数',mode?ok[i-1].map(z=>'红蓝绿黄'[z]).join(' '):k],['禁区格数',6]),mode];
 },[['禁区布车',()=>{mode=0;return[2,1]}],['合法着色',()=>{mode=1;return[2,1]}]]);
};
experiments.squareOrbit=c=>{
 const shapes=[0,15,2,1,4,8,12,10,3,5,6,9,14,11,7,13],rotate=x=>(x&1)*4+(x&2)/2+(x&4)*2+(x&8)/4;
 diagram(c,'十六种二色方格方案的旋转置换，橙色边框标记不动点',303,[['逆时针角度',0,3,1,1,v=>90*v+'°'],['方案编号',1,16,3]],(n,i)=>{
  let g='',fixed=0;
  const next=shapes.map((x,j)=>{let v=x;for(let k=0;k<n;k++)v=rotate(v);if(v===x)fixed++;return shapes.indexOf(v)});
  function board(x,y,b,w,on,pick){
   let h=rect(x-4,y-4,2*w+8,2*w+8,pick?blush:'none',5,'stroke="'+(on?clay:'none')+'" stroke-width="2.5"');
   for(let t=0;t<4;t++)h+=rect(x+t%2*w,y+Math.floor(t/2)*w,w-1,w-1,b&(1<<t)?ink:'#d7ded4',1);
   return h;
  }
  shapes.forEach((b,j)=>{
   const x=15+j%4*61,y=10+Math.floor(j/4)*74;
   g+=board(x,y,b,20,next[j]===j,i===j+1)+text(x+20,y+60,j+1,'legend');
  });
  g+=board(327,20,shapes[i-1],34,false,false)+text(361,119,'方案 '+i,'legend')+text(361,154,'↺ '+n*90+'°','accent')+board(327,180,shapes[next[i-1]],34,false,false)+text(361,280,'方案 '+(next[i-1]+1),'legend');
  return [g,stats(['置换',i+' → '+(next[i-1]+1)],['不动点数',fixed,true],['固定当前方案',next[i-1]===i-1?'是':'否'])];
 });
};
experiments.triangleGroup=c=>{
 const perms=[[0,1,2],[1,2,0],[2,0,1],[0,2,1],[2,1,0],[1,0,2]],xy=[[230,40],[121,228],[339,228]],labels=['恒等','转 120°','转 240°','过 1 翻转','过 2 翻转','过 3 翻转'];
 diagram(c,'等边三角形的六个对称变换，同一轮换中的顶点使用同一颜色',277,[['群元素',0,5,1,1,i=>labels[i]]],i=>{
  const colors=[],perm=perms[i];let num=0;
  for(let j=0;j<3;j++)if(colors[j]===undefined){
   let k=j;do{colors[k]=num;k=perm[k]}while(k!==j);num++;
  }
  let g='';
  xy.forEach(([x,y],j)=>g+=seg(x,y,...xy[(j+1)%3],ink,2.6));
  if(i>2){
   let [x,y]=xy[i-3];
   g+=seg(x,y,230-(x-230)*.8,165-(y-165)*.8,clay,2.4,'stroke-dasharray="7 6"');
  }
  if(i===1||i===2)g+=text(230,147,i===1?'↺ 120°':'↺ 240°','accent');
  xy.forEach(([x,y],j)=>{g+=dot(x,y,22,[leaf,blush,sky][colors[j]])+text(x,y+6,j+1)+text(j===0?x+65:x+(j===1?-67:67),y+6,(j+1)+' → '+(perm[j]+1),'legend')});
  return [g,stats(['轮换数',num,true],['固定着色数',3**num],['群的阶',6])];
 });
};
experiments.affineLatin=c=>{
 diagram(c,'三阶仿射平面两组非零斜率的平行线取交点，读取两张拉丁方中的符号',264,[['斜率 1 的截距',0,2,0],['斜率 −1 的截距',0,2,0]],(u,v)=>{
  let g='',xx,yy;
  for(let j=0;j<2;j++){
   const base=55+222*j,a=j?-1:1,b=j?v:u,p=y=>213-y*62,q=x=>base+x*62;
   g+=text(base+62,20,j?'y = −x + '+b:'y = x + '+b,'legend')+grid(base,89,124,124,62,62);
   for(let i=0;i<3;i++)g+=text(q(i),250,i,'legend')+text(base-34,p(i)+5,i,'legend');
   const Z=x=>(a*x+b+3)%3;
   for(let x=0;x<2;x++){
    const y=Z(x),z=Z(x+1);
    if(Math.abs(y-z)===1)g+=seg(q(x),p(y),q(x+1),p(z),clay,3);
    else g+=seg(q(x),p(y),q(x+.48),p(y+a*.48),clay,3)+seg(q(x+.52),p(z-a*.48),q(x+1),p(z),clay,3);
   }
   for(let x=0;x<3;x++)for(let y=0;y<3;y++){
    const b0=(y-a*x+3)%3,on=b0===b,hit=(y-x+3)%3===u&&(y+x)%3===v;
    if(hit){xx=x;yy=y}
    g+=dot(q(x),p(y),19,hit?blush:on?sky:leaf,hit?'stroke="'+clay+'" stroke-width="1.8"':'')+text(q(x),p(y)+6,(b0+1)%3);
   }
  }
  return [g,stats(['交点 (x, y)','('+xx+', '+yy+')'],['标签对','('+((u+1)%3)+', '+((v+1)%3)+')',true])];
 });
};
experiments.latinPairs=c=>{
 let mode=0;
 const L=[[4,3,2,1,3,4,1,2,2,1,4,3,1,2,3,4],[2,1,4,3,4,3,2,1,3,4,1,2,1,2,3,4],[3,4,1,2,2,1,4,3,4,3,2,1,1,2,3,4]];
 diagram(c,'四阶拉丁方的叠放，有序对逐格计数，比较手写原行与校正后的频数',265,[['选取方格',0,2,0,1,k=>['1 与 2','1 与 3','2 与 3'][k]],['已读格数',1,16,16]],(k,n)=>{
  const [a,b]=[[0,1],[0,2],[1,2]][k],S=L.map(r=>r.slice());if(mode)S[0].splice(4,4,3,2,1,4);
  const counts=N(16,()=>0),pairs=N(16,i=>[S[a][i],S[b][i]]);
  let g=text(110,23,'逐格叠放','legend')+text(347,23,'有序对出现次数','legend');
  for(let i=0;i<16;i++){
   const [u,v]=pairs[i],x=37+48*(i%4),y=73+48*Math.floor(i/4);
   g+=rect(x-22,y-21,44,42,i===n-1?blush:i<n?leaf:'#e8e6de')+text(x,y+6,u+','+v,i<n?'':'legend');
   if(i<n)counts[(u-1)*4+v-1]++;
  }
  for(let i=0;i<16;i++){
   const j=i%4,l=Math.floor(i/4),x=286+44*j,y=75+46*l,m=counts[i];
   g+=rect(x-20,y-20,41,41,m===0?'#e1ded6':m===1?leaf:blush)+text(x,y+6,m,m===2?'accent':'');
   if(!l)g+=text(x,46,j+1,'legend');
   if(!j)g+=text(248,y+6,l+1,'legend');
   if(pairs[n-1][0]===l+1&&pairs[n-1][1]===j+1)g+=rect(x-20,y-20,41,41,'none',3,'stroke="'+clay+'" stroke-width="2"');
  }
  return [g,stats(['已出现',counts.filter(Boolean).length,true],['重复对',counts.filter(z=>z>1).length],['尚未出现',counts.filter(z=>z===0).length]),mode];
 },[['校正后',()=>{mode=0}],['手稿原行',()=>{mode=1}],['前一格',([k,n])=>[k,Math.max(1,n-1)]],['后一格',([k,n])=>[k,Math.min(16,n+1)]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
