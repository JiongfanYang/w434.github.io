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
const cpDash='stroke-dasharray="5 5"',cpCard=(x,y,w,h,s,fill=leaf,cls='legend')=>rect(x,y,w,h,fill,6)+text(x+w/2,y+h/2+5.7,s,cls);
const cpArrow=(x,y,u,v,c=ink,dash=false)=>{
 const a=Math.atan2(v-y,u-x);
 return seg(x,y,u,v,c,2,dash?cpDash:'')+[-.55,.55].map(t=>seg(u,v,u-8*Math.cos(a+t),v-8*Math.sin(a+t),c,2)).join('');
};
const cpOpts=a=>[0,a.length-1,0,1,i=>a[i]],cpTab=(a,k=0)=>a.map((s,i)=>[s,v=>v.map((t,j)=>j===k?i:t)]);
experiments.cppSwap=c=>{
 const types=['按值传递','按引用传递'],steps=['绑定形参','temp = a','a = b','b = temp','退出函数'];
 diagram(c,'同一组实参经传值或传引用后，在四个赋值阶段的状态',248,[['形参',...cpOpts(types)],['初值',...cpOpts(['4 与 5','100 与 50'])],['步骤',0,4,3,1,i=>i]],(m,p,t)=>{
  const [a,b]=p?[100,50]:[4,5],x=t>=2?b:a,y=t>=3?a:b,main=[m?x:a,m?y:b];
  let g=text(230,24,steps[t],'legend')+text(20,74,'main','legend','start')+text(20,178,'Swap','legend','start');
  for(let i=0;i<2;i++){
   const u=104+136*i;
   g+=cpCard(u,46,111,43,(p?'n'+(i+1):'ab'[i])+' = '+main[i]);
   if(t<4){
    g+=m?cpArrow(u+55,147,u+55,95,clay):cpArrow(u+55,95,u+55,147,line,true);
    g+=cpCard(u,153,111,43,'ab'[i]+' = '+[x,y][i],m?leaf:sky);
   }
  }
  if(t<4)g+=cpCard(367,153,82,43,t?'t = '+a:'t 未赋值',blush)+text(230,231,m?'形参是实参的别名    ·    t 表示 temp':'形参各自持有副本    ·    t 表示 temp');
  else g+=seg(103,149,352,149,line,1,cpDash)+text(229,178,'局部对象的生存期结束');
  return [g,stats(['main 第一个值',main[0]],['第二个值',main[1],true]),m];
 },cpTab(types));
};
experiments.cppApple=c=>{
 const types=['题设的计数','复制时也计数'],names=['创建数组','绑定引用并打印','复制返回值','销毁返回对象','构造 p1、p2 并打印','释放数组并打印','退出 main'];
 diagram(c,'Apple 的存活对象与静态计数随构造和析构分别变化',280,[['计数方式',...cpOpts(types)],['执行到',0,6,4,1,i=>i+1]],(m,t)=>{
  const actual=[4,4,5,4,6,2,0],count=m?actual:[4,4,4,3,5,1,-1];
  let g=text(230,22,names[t],'legend')+rect(30+t*59,49,48,171,'#e1c68b2e',7);
  for(let j=-1;j<=6;j++)g+=seg(28,182-21*j,440,182-21*j,line,j===0?1.4:.5, j===0?'':cpDash)+text(15,187-21*j,j);
  for(let i=0;i<7;i++){
   const x=54+i*59;
   for(let q=0;q<2;q++){
    const a=[actual,count][q][i],v=21*a;
    g+=rect(x-17+18*q,182-Math.max(0,v),15,Math.abs(v),[ink,clay][q],2,'opacity="'+(i<=t?1:.16)+'"');
   }
   g+=text(x,232,i+1,i===t?'legend':'');
  }
  g+=rect(85,252,14,14,ink)+text(107,265,'存活数量','','start')+rect(249,252,14,14,clay)+text(271,265,'静态计数','','start');
  return [g,stats(['存活',actual[t]],['count',count[t],true],['三次输出',m?'4 · 6 · 2':'4 · 5 · 1']),m];
 },cpTab(types));
};
experiments.cppCopy=c=>{
 const mode=['浅拷贝','深拷贝'],step=['复制完成','把副本首字母改为 Y','销毁副本'];
 diagram(c,'两个字符串的指针和字符数组在复制、修改和析构后的所有权',246,[['复制语义',...cpOpts(mode)],['操作',0,2,1,1,i=>i+1]],(m,t)=>{
  const value=t?'Yello':'Hello',s1=m?'Hello':value,dangling=!m&&t===2;
  let g=text(230,23,step[t],'legend')+text(78,57,'对象的指针')+text(324,57,'动态字符数组');
  const buf=(y,s,free)=>N(6,i=>cpCard(210+i*39,y,36,42,i===5?'\\0':s[i],free?'#e1e0dc':i===0&&s[i]==='Y'?blush:leaf)).join('');
  g+=cpCard(11,78,128,42,'s1.data',sky)+cpArrow(142,99,204,99,dangling?clay:ink,dangling);
  if(dangling)g+=cpCard(210,78,231,42,'已释放 · 指针悬空','#ead4cc');
  else g+=buf(78,s1);
  if(t!==2){
   g+=cpCard(11,172,128,42,'s2.data',sky)+cpArrow(142,193,204,m?193:111,clay);
   if(m)g+=buf(172,value);
   else g+=text(325,195,'共用同一段存储','legend');
  }else g+=text(78,197,'s2 已销毁')+text(327,195,m?'释放第二段存储':'s1 不能再次释放此地址','legend');
  return [g,stats(['分配次数',1+m],['s1',dangling?'不可解引用':s1,dangling],['s2',t===2?'已析构':value]),m];
 },cpTab(mode));
};
experiments.cppCarry=c=>{
 diagram(c,'十进制竖式逐位相加，查看每列的输入进位、和及下一列进位',262,[['整数 a',0,9999,9998],['整数 b',0,999,17],['当前位 i',0,4,1]],(a,b,i)=>{
  let carry=0,g=text(230,22,'从个位开始  ·  低位在右侧','legend'),output=0,next=0,total=0,ins=0;
  g+=rect(373-i*64,31,58,195,'#dbba7940',6);
  for(let j=0;j<=4;j++){
   const x=402-j*64,u=Math.floor(a/10**j)%10,v=Math.floor(b/10**j)%10,s=u+v+carry;
   if(i===j){ins=carry;next=Math.floor(s/10);total=s}
   g+=text(x,50,'i = '+j)+text(x,84,j<=i?carry:'·','legend')+text(x,129,u,'legend')+text(x,166,v,'legend')+text(x,211,j<=i?s%10:'·','legend');
   if(j<=i)output+=s%10*10**j;
   carry=Math.floor(s/10);
  }
  ['进位','a','+  b','和'].forEach((s,j)=>{g+=text(55,[84,129,166,211][j],s,'legend')});
  g+=seg(15,181,441,181,ink,2)+text(230,251,'当前列总和 '+total+'    ·    向高一位传递 '+next,'legend');
  return [g,stats(['输入进位',ins],['当前位',total%10,true],['下一进位',next],['已写入',String(output).padStart(i+1,'0')])];
 },[['连续进位',()=>[9999,1,3]],['无进位',()=>[1234,205,2]],['最高位',([a,b])=>[a,b,4]]]);
};
experiments.cppAccess=c=>{
 const modes=['public','protected','private'],member=['public','protected','private'];
 diagram(c,'基类成员经三种继承后在派生类中和类外的可见性',237,[['继承方式',...cpOpts(modes)],['基类成员',...cpOpts(member)]],(m,t)=>{
  const eff=t===2?'不可直接访问':modes[Math.max(t,m)],access=t!==2,external=t===0&&m===0;
  let g=text(230,23,'class D : '+modes[m]+' Base','legend')+text(74,62,'Base 中')+text(230,62,'D 中')+text(387,62,'类外经 D 对象');
  for(let i=0;i<3;i++){
   const y=75+54*i;
   if(i===t)g+=rect(1,y-4,458,47,'#dfb3722e',9);
   g+=cpCard(8,y,131,39,member[i],sky)+cpCard(157,y,146,39,i===2?'不可直接访问':modes[Math.max(i,m)],i===2?'#e4ddd4':leaf)+cpCard(321,y,131,39,i===0&&m===0?'可访问':'不可访问',i===0&&m===0?leaf:'#e4ddd4');
  }
  return [g,stats(['派生后',eff,true],['D 成员',access?'可访问':'不可访问'],['类外',external?'可访问':'不可访问']),m];
 },cpTab(modes));
};
experiments.cppDispatch=c=>{
 const kinds=['A* p','A& r','A r'],obj=['A a','B b'];
 diagram(c,'虚调用随传参方式与对象类型分派，按值接收时只复制基类部分',257,[['形参',0,2,1,1,i=>kinds[i]],['实参',0,1,1,1,i=>obj[i]],['Print',0,1,1,1,i=>i?'virtual':'非虚']],(k,o,v)=>{
  const t=k===2?0:o,f=t&&v?'B':'A';
  let g=text(76,30,'调用方','legend')+text(230,30,'函数内','legend')+text(383,30,'实际调用','legend');
  g+=cpCard(12,56,130,45,'A 部分',leaf)+cpCard(165,56,130,45,kinds[k],sky);
  if(o)g+=cpCard(12,108,130,45,'B 新增部分',k===2?'#ece5da':blush);
  g+=cpArrow(143,79,161,79,ink)+text(229,135,k===2?'复制 A 部分':'指向原对象');
  g+=cpCard(316,56,134,45,'A::Print',f==='A'?blush:'#e4e6dd')+cpCard(316,140,134,45,'B::Print',f==='B'?blush:'#e4e6dd')+cpArrow(296,79,314,f==='A'?79:161,clay);
  g+=text(230,227,k===2&&o?'Object Slicing  ·  派生部分未被复制':v?'virtual  ·  按对象的动态类型调用':'非虚函数  ·  按静态类型调用','legend');
  return [g,stats(['静态类型','A'],['动态类型',t?'B':'A'],['调用',f+'::Print',true]),k];
 },cpTab(kinds));
};
experiments.cppOverload=c=>{
 const names=['double, double','int, int','double, int'];
 diagram(c,'对三次 Max 调用逐一比较普通函数与两个模板的参数转换和匹配结果',240,[['调用',0,2,2,1,k=>k+1]],k=>{
  const labels=['普通函数','模板 1','模板 2'],args=['(double, double)','(T, T)','(T, T2)'],cases=[['精确匹配','精确匹配','精确匹配'],['两次转换','精确匹配','精确匹配'],['一次转换','推导冲突','精确匹配']];
  let g=text(230,24,['Max(1.2, 3.4)','Max(4, 5)','Max(1.2, 3)'][k],'legend');
  for(let i=0;i<3;i++){
   const y=45+48*i;
   g+=rect(9,y,442,42,k===i?leaf:cases[k][i]==='推导冲突'?'#efd9cd':'#e4e7e1',6)+text(63,y+27,labels[i],'legend')+text(207,y+27,args[i])+text(376,y+27,cases[k][i]);
  }
  g+=text(230,221,['同为精确匹配时，普通函数优先','同为精确匹配的模板中，T 与 T 更特化','两个类型独立推导，无需转换'][k],'legend');
  return [g,stats(['选中',labels[k],true],['返回类型',k===1?'int':'double']),k];
 },cpTab(names));
};
experiments.cppFind=c=>{
 diagram(c,'半开区间内顺序查找，未命中返回本次给定的右边界',241,[['起点 first',0,4,1],['截取长度上限',0,4,2],['目标值',1,9,4]],(a,n,v)=>{
  const b=Math.min(4,a+n),hit=a<=v-1&&v-1<b,i=hit?v-1:b,px=j=>52+j*89;
  let g=text(230,23,'find  ·  搜索下标 ['+a+', '+b+')','legend');
  for(let j=0;j<5;j++){
   g+=text(px(j),65,j===4?'end()':'下标 '+j)+cpCard(px(j)-36,83,72,56,j===4?'尾后':j+1,j===i&&hit?blush:a<=j&&j<b?leaf:'#e7e5df');
  }
  if(a!==b)g+=path('M'+(px(a)-37)+' 147v9 H'+(px(b-1)+37)+'v-9',ink,2);
  g+=cpArrow(px(i),191,px(i),165,clay)+text(230,221,hit?'首次命中目标元素':b===4?'未命中，返回 end()，不可解引用':'未命中，返回 last，它仍在原数组内','legend');
  return [g,stats(['last',b],['返回下标',i,true],['命中',hit?'是':'否'])];
 },[['只查中间',()=>[1,2,4]],['整个容器',()=>[0,4,4]],['目标缺失',()=>[0,4,9]],['空区间',()=>[1,0,2]]]);
};
experiments.cppBounds=c=>{
 const nums=[4,8,19,22,33,33,40];
 diagram(c,'用 lower_bound 和 upper_bound 定位所有等于目标的元素，再删除整个区间',249,[['目标值',0,45,33]],x=>{
  let l=nums.filter(v=>v<x).length,r=nums.filter(v=>v<=x).length;
  const px=j=>31+j*57;
  let g=text(230,23,'lower_bound('+x+')  ·  下标 '+l,'legend')+cpArrow(px(l),32,px(l),54,ink);
  for(let j=0;j<8;j++){
   g+=cpCard(px(j)-25,60,50,44,nums[j]??'end',j>=l&&j<r?blush:'#dbe7de');
   g+=text(px(j),126,j);
  }
  g+=cpArrow(px(r),159,px(r),134,clay)+text(230,181,'upper_bound('+x+')  ·  下标 '+r,'legend');
  g+=text(7,227,'删除后','','start');
  nums.filter(v=>v!==x).forEach((v,i)=>g+=cpCard(70+55*i,202,49,37,v,i===l?sky:'#e3e6df'));
  return [g,stats(['下界',l],['上界',r],['重数',r-l,true],['后继',String(nums[r]??'end')])];
 },[['一个 22',()=>[22]],['两个 33',()=>[33]],['空区间',()=>[25]],['最后一项',()=>[40]]]);
};
experiments.cppAdapters=c=>{
 const seq=[3,8,1,5,4];
 diagram(c,'相同输入分别进入栈、队列和最大优先队列，比较访问元素与移除次序',237,[['push 数',1,5,3],['pop 上限',0,5,0]],(n,num)=>{
  const a=seq.slice(0,n),orders=[a.slice().reverse(),a.slice(),a.slice().sort((x,y)=>y-x)],k=Math.min(n,num);
  let g=text(230,24,'依次插入  '+a.join('   →   '),'legend')+text(268,54,'从左至右为弹出次序');
  for(let i=0;i<3;i++){
   const y=69+55*i;
   g+=text(9,y+26,['stack','queue','priority_queue'][i],'legend','start');
   for(let j=0;j<n;j++){
    const x=162+58*j;
    g+=cpCard(x,y,50,41,orders[i][j],j===k?blush:j<k?'#e6e3dc':leaf);
    if(j<k)g+=seg(x+4,y+36,x+46,y+5,line,2);
   }
  }
  return [g,stats(...orders.map((r,i)=>[['栈顶','队头','最高优先级'][i],String(r[k]??'空'),i===2]))];
 },[['前三个',()=>[3,0]],['弹出一个',([n])=>[n,1]],['全部弹出',([n])=>[n,n]]]);
};
experiments.cppArray=c=>{
 const names=['依次赋值','改写第 1 层','清零第 1 层第 1 行'];
 diagram(c,'三维数组逐层索引行列，比较连续填充、按层改写和单行置零',300,[['层号 i',0,2,1],['行号 j',0,3,1],['列号 k',0,4,2],['写入阶段',0,2,2,1,t=>t+1]],(i,j,k,t)=>{
  const at=(y,z)=>t>0&&i===1?t===2&&y===1?0:-1:i*20+y*5+z;
  let g=text(230,23,names[t],'legend')+text(71,62,'层 i')+text(321,62,'列 k');
  for(let l=0;l<3;l++)g+=cpCard(9,83+56*l,122,45,'a['+l+']',l===i?sky:'#e5e6dd');
  for(let y=0;y<4;y++){
   const v=82+y*45;
   g+=text(176,v+24,'j = '+y,y===j?'legend':'');
   for(let z=0;z<5;z++){
    const u=207+49*z;
    g+=cpCard(u,v,44,38,at(y,z),j===y&&k===z?blush:y===j?leaf:'#e5e6dd');
   }
  }
  g+=text(230,287,'a['+i+']['+j+']['+k+']    ·    层内偏移  '+j+' × 5 + '+k,'legend');
  return [g,stats(['层内偏移',5*j+k],['初值',20*i+5*j+k],['当前值',at(j,k),true]),t];
 },[['初始值',()=>[0,1,2,0]],['整层覆盖',()=>[1,1,2,1]],['单行清零',()=>[1,1,2,2]]]);
};
experiments.cppArena=c=>{
 const rules=['E · 实力较低','F · 编号较小'],fighters=[[1,6],[3,3],[7,2],[9,8]];
 diagram(c,'新会员选择最近对手，等距时比较较低实力与较小编号两条规则',261,[['新会员实力',0,10,5],['等距优先',...cpOpts(rules)]],(x,r)=>{
  const dist=a=>Math.abs(a[0]-x),arr=fighters.filter(a=>r||a[0]!==x),neigh=arr.filter(a=>a[0]<x).slice(-1).concat(arr.filter(a=>a[0]>=x).slice(0,1));
  const best=neigh.slice().sort((a,b)=>dist(a)-dist(b)||a[r]-b[r])[0],px=a=>30+a*40;
  let g=text(230,23,'新会员  ·  实力 '+x,'legend')+seg(20,147,440,147,ink,2);
  for(let j=0;j<11;j++)g+=seg(px(j),147,px(j),153,ink,1.5)+text(px(j),172,j);
  for(const a of arr){
   const u=px(a[0]);
   g+=cpCard(u-35,47,70,36,'id '+a[1],a===best?blush:neigh.includes(a)?leaf:'#e6e6df')+seg(u,86,u,142,line,1.2,cpDash)+dot(u,147,a===best?7:4,a===best?clay:ink);
   if(neigh.includes(a))g+=seg(u,111,px(x),111,a===best?clay:ink,a===best?3:1.5);
  }
  g+=cpArrow(px(x),203,px(x),180,clay)+seg(px(x),99,px(x),139,clay,1.8)+text(230,242,!r&&arr.length<4?'E 保证实力互异，当前刻度不放老会员':'有序表中只比较紧邻的候选','legend');
  return [g,stats(['实力差',dist(best)],['对手实力',best[0]],['对手 id',best[1],true]),r];
 },cpTab(rules,1));
};
experiments.cppPrime=c=>{
 const seq=[10,7,66,4,5,30,91,100,8,9],factors=a=>N(a-2,j=>j+2).filter(j=>a%j===0&&N(Math.floor(Math.sqrt(j))-1,i=>i+2).every(k=>j%k));
 const data=seq.map(a=>[a,factors(a)]);
 diagram(c,'优先级先比较不同质因数个数，再比较数值，质数自身不计入',250,[['已读入',2,10,10],['查看第几项',1,10,3]],(n,i)=>{
  const sorted=data.slice(0,n).sort(([a,p],[b,q])=>p.length-q.length||a-b),lo=sorted[0],hi=sorted[n-1],d=data[i-1];
  let g=text(230,23,'不同质因数个数  ·  不含自身','legend')+seg(12,162,448,162,line);
  for(let j=0;j<10;j++){
   const p=data[j],x=36+j*43,y=p[1].length*34;
   g+=rect(x-14,162-y,28,y,p===hi?clay:p===lo?sky:ink,3,'opacity="'+(j<n?1:.15)+'"')+text(x,151-y,p[1].length);
   if(p===lo)g+=dot(x,162,5,sky);
   if(p===d)g+=rect(x-21,173,42,28,'#efd6ac',5);
   g+=text(x,193,p[0],j<n?'legend':'');
  }
  g+=text(230,235,d[0]+'   ·   '+(d[1].length?'计入 '+d[1].join('、'):'质数本身不计')+(i>n?'  （尚未入队）':''),'legend');
  return [g,stats(['所选因数个数',d[1].length],['最高',hi[0],true],['最低',lo[0]])];
 },[['质数',()=>[10,5]],['重复幂',()=>[10,8]],['三种质因数',()=>[10,3]]]);
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
