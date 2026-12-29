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
const stArrow=(x,y,u,v,col=ink,w=2.1,size=7)=>{
 const a=Math.atan2(v-y,u-x);
 return seg(x,y,u,v,col,w)+[-1,1].map(s=>seg(u,v,u-size*Math.cos(a+.53*s),v-size*Math.sin(a+.53*s),col,w)).join('');
};
const stLabel=(x,y,width,word,fill=leaf,border='',h=32)=>rect(x-width/2,y-h/2,width,h,fill,5,border?'stroke="'+border+'" stroke-width="2"':'')+text(x,y+5,word,'legend');
const stNext=(l=1,i=0)=>[['上一步',a=>a.map((v,j)=>i===j?Math.max(0,v-1):v)],['下一步',a=>a.map((v,j)=>i===j?Math.min(typeof l==='function'?l(a):l,v+1):v)]];
const stChars='ABCDEFGHIJKLMNOPQRSTUVWXYZ',stDash='stroke-dasharray="5 4"';
experiments.dsRelation=c=>{
 let labels=['线性表','有根树','有向图'];
 diagram(c,'同一组结点在三种关系中的前驱和后继',262,[['结构',0,2,1,1,i=>labels[i]],['选中结点',0,4,1,1,i=>stChars[i]]],(m,i)=>{
  const pts=m===0?N(5,j=>[48+91*j,126]):[[230,31],[113,128],[343,128],[57,222],[201,222]],edges=m===0?[[0,1],[1,2],[2,3],[3,4]]:[[0,1],[0,2],[1,3],[1,4],...(m===2?[[2,4],[2,1],[4,3]]:[])];
  let g='';
  for(const [u,v] of edges){
   const [x,y]=pts[u],[X,Y]=pts[v],a=Math.atan2(Y-y,X-x);
   g+=stArrow(x+21*Math.cos(a),y+21*Math.sin(a),X-22*Math.cos(a),Y-22*Math.sin(a),u===i?ink:v===i?clay:line,u===i||v===i?3:1.3,9);
  }
  pts.forEach(([x,y],j)=>g+=dot(x,y,19,i===j?blush:leaf)+text(x,y+5,stChars[j]));
  return [g,stats(['前驱数',edges.filter(e=>e[1]===i).length,true],['后继数',edges.filter(e=>e[0]===i).length],['关系对数',edges.length])];
 },labels.map((s,i)=>[s,a=>[i,a[1]]]));
};
experiments.dsBounds=c=>{
 diagram(c,'比较三角数除以 n 平方与渐近上界系数，标出满足条件的最小阈值',269,[['上界 c',.45,1.25,.6,.01],['规模 n',1,50,7]],(a,n)=>{
  let X=i=>49+8*(i-1),Y=s=>222-206*(s-.35),f=i=>.5+.5/i,N0=a>.5?Math.ceil(1/(2*a-1)-1e-9):0;
  let g=grid(49,Y(1.25),392,185.4,56,41.2);
  for(let i=1;i<=50;i++){
   if((i-1)%7===0)g+=text(X(i),245,i,'legend');
   g+=dot(X(i),Y(f(i)),n===i?5.7:2.3,f(i)>a+1e-10?clay:ink);
  }
  for(const v of [.4,.6,.8,1,1.2])g+=text(37,Y(v)+4,fmt(v,1),'legend','end');
  g+=seg(49,Y(.5),441,Y(.5),line,1.2,stDash)+seg(49,Y(a),441,Y(a),clay,1.7)+seg(X(n),Y(f(n)),X(n),222,ink,1,stDash);
  if(N0)g+=seg(X(N0),Y(1.25),X(N0),222,gold,1.8,stDash);
  return [g,stats(['f(n)',n*(n+1)/2],['f(n)/n²',fmt(f(n),4)],['最小 N',N0||'不存在',true])];
 },[['等于极限',()=>[.5,50]],['N = 5',()=>[.6,5]],['全程满足',()=>[1,1]]]);
};
experiments.dsMove=c=>{
 const base=[10,8,50,16,27];
 diagram(c,'顺序表的插入从后向前复制，删除从前向后复制',249,[['操作',0,1,0,1,v=>v?'删除':'插入'],['位置 p',0,5,2],['完成步数',0,6,2]],(m,p,t)=>{
  const a=[...base,''],len=5,valid=p<=len-m,M=valid?5-p-m:0,x=i=>51+72*i,h=Math.min(t,M+1);
  let g=text(20,22,'原表','legend','start');
  if(!valid)g+=text(230,145,'删除时 p 必须小于表长','legend');
  const moves=[];
  for(let i=0;i<M;i++)moves.push(m?[p+i+1,p+i]:[4-i,5-i]);
  for(const [s,d] of moves.slice(0,h))a[d]=a[s];
  if(valid&&h>M){if(m)a[5-1]='';else a[p]=99;}
  for(let j=0;j<6;j++){
   g+=text(x(j),47,j,'legend')+stLabel(x(j),75,61,base[j]??'',j===5?'#eee9dc':leaf,j===p?clay:'');
   if(valid)g+=stLabel(x(j),194,61,a[j],a[j]===''?'#eee9dc':m&&h>M&&j===4?'#eee9dc':a[j]===99?blush:leaf,h>0&&moves[h-1]?.[1]===j?clay:'');
  }
  if(valid){
   for(let j=0;j<Math.min(h,M);j++){
    const [s,d]=moves[j];g+=stArrow(x(s),99,x(d),171,j===h-1?clay:line,j===h-1?2.6:1.3);
   }
   g+=text(230,236,h===0?'准备':h>M?(m?'缩短表长':'写入 99'):'复制 '+moves[h-1][0]+' → '+moves[h-1][1],'legend');
  }
  return [g,stats(['总移动数',valid?M:'—'],['完成移动',valid?Math.min(h,M):'—'],['有效长度',valid&&h>M?(m?4:6):5,true])];
 },[['插入',()=>[0,2,0]],['删除',()=>[1,1,0]],...stNext(6,2),['完成',a=>[a[0],a[1],6]]]);
};
experiments.dsMagic=c=>{
 diagram(c,'五阶幻方，按右上、冲突时向下的规则逐格填数',340,[['写入数字',1,25,5]],v=>{
  let a=N(5,()=>N(5,()=>0)),x=2,y=0,t=0,s=0,hit=false,X=i=>102+i*57,Y=i=>39+56*i;
  for(let i=1;i<=v;i++){
   a[y][x]=i;t=(y+4)%5;s=(x+1)%5;hit=a[t][s]!==0;
   if(hit){t=(y+1)%5;s=x;}
   if(i<v){x=s;y=t;}
  }
  let g='';
  for(let i=0;i<5;i++){
   for(let j=0;j<5;j++){
    g+=stLabel(X(j),Y(i),51,a[i][j]||'',a[i][j]===v?blush:a[i][j]?leaf:'#ece6d9','',50);
   }
   g+=text(398,Y(i)+5,sum(a[i]),'legend')+text(X(i),316,sum(a.map(row=>row[i])),'legend');
  }
  if(v<25)g+=rect(X(s)-25,Y(t)-25,50,50,'none',5,'stroke="'+clay+'" stroke-width="2" '+stDash);
  return [g,stats(['当前行',y+1],['当前列',x+1],['下一步',v===25?'完成':hit?'下方':'右上',true],['主对角线和',sum(a.map((r,i)=>r[i]))])];
 },[...stNext(25),['冲突',()=>[5]],['填完',()=>[25]]]);
};

const stRow=(items,y,opts={})=>{
 const x=opts.x||20,z=opts.z||420/Math.max(1,items.length);
 return items.map((v,i)=>stLabel(x+(i+.5)*z,y,z-5,v,opts.color?.(i)??leaf,opts.at===i?clay:'',opts.h||34)).join('');
};
experiments.stOrder=c=>{
 let orders=['1234','1243','1324','1342','1423','1432','2134','2143','2314','2341','2431','3214','3241','3421','4321'];
 diagram(c,'输入固定为 1234，跟踪每一步栈内元素和输出序列，展示 1423 的阻塞位置',258,[['目标序列',0,orders.length-1,4,1,v=>orders[v]],['操作步',0,8,8]],(idx,j)=>{
  const target=orders[idx].split('').map(Number),s=[],ans=[];
  let n=1,g='',op='起始',cnt=0;
  for(;cnt<j;cnt++){
   const t=target[ans.length];
   if(s.at(-1)===t){ans.push(s.pop());op='POP '+t}
   else if(n<=4){s.push(n);op='PUSH '+n++}
   else {op='栈顶 '+s.at(-1)+'，无法弹出 '+t;break}
  }
  const blocked=n===5&&s.length&&s.at(-1)!==target[ans.length];
  g+=text(15,33,'目标','legend','start')+stRow(target,28,{x:90,z:85,color:i=>i<ans.length?leaf:'#e8e4d9',at:ans.length});
  g+=text(15,89,'待入栈','legend','start')+stRow(N(5-n,i=>i+n),84,{x:90,z:85,color:()=>sky});
  g+=text(15,144,'栈底 →','legend','start')+stRow(s,139,{x:90,z:85,at:s.length-1,color:i=>i===s.length-1?blush:leaf});
  g+=text(15,199,'已出栈','legend','start')+stRow(ans,194,{x:90,z:85})+text(230,244,blocked?'栈顶 3 阻挡 2':op,'legend');
  return [g,stats(['栈大小',s.length],['已输出',ans.length],['状态',blocked?'不可行':ans.length===4?'完成':'进行中',true])];
 },[['1342',()=>[3,0]],['1423',()=>[4,6]],...stNext(8,1),['末步',a=>[a[0],8]]]);
};
experiments.stCatalan=c=>{
 const cat=[1];
 for(let i=1;i<=9;i++)cat.push(sum(N(i,j=>cat[j]*cat[i-j-1])));
 diagram(c,'以最后出栈元素的输入位置分类，各类方案数构成 Catalan 递推',264,[['元素个数 N',1,9,4],['最后出栈下标',0,8,1]],(n,t)=>{
  const i=Math.min(n-1,t),a=N(n,p=>cat[p]*cat[n-p-1]),z=418/n,w=Math.min(54,z*.64);
  let g=stRow(N(n,j=>j+1),27,{color:j=>j<i?leaf:j>i?sky:blush,at:i})+text(230,74,cat[i]+' × '+cat[n-1-i]+' = '+a[i],'legend');
  a.forEach((v,j)=>{const x=21+z*(j+.5),h=108*v/Math.max(...a);g+=rect(x-w/2,222-h,w,h,j===i?clay:leaf)+text(x,214-h,v,'legend')+text(x,246,'i='+j,'legend')});
  return [g,stats(['实际下标',i],['本类',a[i]],['所有方案',cat[n],true])];
 },[['3 个元素',()=>[3,1]],['4 个元素',()=>[4,1]],['末项出栈',a=>[a[0],a[0]-1]]]);
 const [size,last]=c._graph.inputs,bound=()=>{last.max=+size.value-1;c._graph.redraw()};
 size.oninput=bound;for(let b of c.querySelectorAll('button'))b.addEventListener('click',bound);bound();
};
experiments.stCapacity=c=>{
 const ops=['空栈','push a','push b','push c','push d','push e','push f · 上溢','pop e'];
 diagram(c,'以相同的栈状态对照两个 top 定义，容量为 5',270,[['操作',0,7,5,1,i=>ops[i]]],i=>{
  let h=i===7?4:Math.min(i,5),g=text(111,22,'栈顶元素下标','legend')+text(346,22,'首个空位下标','legend');
  for(let j=0;j<=1;j++){
   const x=112+230*j,Y=k=>213-k*33,t=h-1+j;
   for(let k=0;k<5;k++)g+=stLabel(x,Y(k),92,k<h?'abcde'[k]:'',k<h?leaf:'#eee8db','',29)+text(x-63,Y(k)+5,k,'legend');
   g+=stArrow(x+93,Y(t),x+49,Y(t),clay,2.5)+text(x,Y(t)+5,t,'legend','middle',t<0||t===5?'':'opacity="0"');
  }
  return [g,stats(['栈顶',h-1],['首空',h],['元素数',h],['状态',i===6?'上溢':h===5?'满':h?'非空':'空',true])];
 },[...stNext(7),['上溢',()=>[6]]]);
};
experiments.stPostfix=c=>{
 const expr=['23','34','45','*','5','6','+','7','+','/','+'];
 diagram(c,'后缀表达式扫描过程，栈从左向右排列，赭色框表示栈顶',232,[['已读符号数',0,expr.length,9]],i=>{
  let s=[],op='开始';
  for(const e of expr.slice(0,i)){
   if(/^\d/.test(e)){s.push(+e);op='push '+e}
   else{const b=s.pop(),a=s.pop(),res=e==='+'?a+b:e==='*'?a*b:a/b;op=a+' '+e+' '+b+' = '+res;s.push(res)}
  }
  let g=stRow(expr,32,{color:j=>i===j+1?blush:j<i?leaf:'#e9e6dc'})+text(230,92,op)+text(18,146,'栈底','legend','start')+text(442,146,'栈顶','legend','end')+stArrow(66,141,390,141,line,1.2);
  g+=stRow(s,187,{z:82,at:s.length-1});
  return [g,stats(['栈深',s.length],['栈顶',s.at(-1)??'—',true])];
 },[...stNext(11),['除法',()=>[10]],['结束',()=>[11]]]);
};
experiments.stRing=c=>{
 const ops=[1,2,3,4,-1,-1,5,6,7,8,-1,-1,-1,-1,-1,-1];
 diagram(c,'循环队列头尾绕回、假溢出和预留空位',283,[['操作步',0,ops.length,8]],n=>{
  let a=N(6,()=>null),f=0,r=0,state='空队';
  for(const z of ops.slice(0,n)){
   if(z===-1){
    if(r===f){state='空队出队';continue;}
    state='出队 '+a[f];a[f]=null;f=(f+1)%6;
   }else{
    if((r+1)%6===f){state='队满，拒绝 '+z;continue}
    state='入队 '+z;a[r]=z;r=(r+1)%6;
   }
  }
  const P=(i,l)=>[222+l*Math.cos((i-1.5)*Math.PI/3),140+l*Math.sin((i-1.5)*Math.PI/3)];
  let g=dot(222,140,96,'none','stroke="#91ab99" stroke-width="2"')+text(222,145,state,'legend');
  for(let j=0;j<6;j++){
   const [x,y]=P(j,96),[u,v]=P(j,130);
   g+=stLabel(x,y,59,a[j]??'—',j===f&&f!==r?blush:j===r?sky:a[j]==null?'#e8e5dd':leaf)+text(u,v+5,j,'legend');
   if(j===f||j===r){
    const l=x<222;
    g+=text(l?12:448,y+4,j===f&&f===r?'front = rear':j===f?'front':'rear','legend',l?'start':'end');
   }
  }
  return [g,stats(['front',f],['rear',r],['长度',(r-f+6)%6,true])];
 },[...stNext(ops.length),['队满',()=>[9]],['空队',()=>[15]]]);
};
experiments.stWindow=c=>{
 const a=[1,3,-1,-3,5,3,6,7];
 diagram(c,'滑动窗口从左向右移动，两条单调队列只保留未过期且未被支配的候选项',264,[['窗口长度 k',1,8,3],['右端下标',0,7,3]],(k,r)=>{
  const queue=d=>{
   let q=[];
   for(let i=0;i<=r;i++){
    if(q[0]<=i-k)q.shift();
    while(q.length&&a[q.at(-1)]*d>=a[i]*d)q.pop();
    q.push(i);
   }
   return q;
  };
  const m=queue(1),M=queue(-1);
  let g=stRow(a,56,{at:r,color:j=>j>r-k&&j<=r?blush:'#ede8de'});
  for(let j=0;j<8;j++)g+=text(46.25+52.5*j,24,j,'legend');
  for(const [q,y,label] of [[m,137,'最小值队列'],[M,224,'最大值队列']]){
   g+=text(22,y-30,label+'  ·  下标 / 值','legend','start')+stRow(q.map(i=>i+' / '+a[i]),y,{z:74,at:0,color:()=>y===137?leaf:sky});
  }
  return [g,stats(['最小值',a[m[0]]],['最大值',a[M[0]],true],['窗口',r+1<k?'尚未填满':'完整'])];
 },[...stNext(7,1),['首个窗口',([k])=>[k,k-1]]]);
};

const stNextTable=s=>{
 let next=[-1],val=[-1];
 for(let i=1;i<s.length;i++){
  let k=next[i-1];while(k>=0&&s[k]!==s[i-1])k=next[k];
  next[i]=++k;val[i]=s[i]===s[k]?val[k]:k;
 }
 return [next,val];
};
experiments.stKmp=c=>{
 const s='abcdaabcab',[N0,O]=stNextTable(s);
 diagram(c,'已匹配前缀的首尾重合、普通 next 和优化回退值',302,[['失配位置 i',1,s.length-1,6],['优化',0,1,1,1,x=>x?'nextval':'next']],(i,u)=>{
  const k=N0[i],back=u?O[i]:k,step=i-back,X=j=>85+37*j;
  let g='';
  const row=(lab,arr,y,f,at=i)=>{
   g+=text(8,y+5,lab,'legend','start');
   arr.forEach((v,j)=>g+=stLabel(X(j),y,34,v,f(j),j===at?clay:'',29));
  };
  row('下标',N(10,j=>j),26,j=>j===i?blush:'#eee7da');
  row('前缀',[...s],69,j=>j<k?leaf:j<i?'#e4e5d8':'#f6f2e7');
  row('后缀',[...s],112,j=>j>=i-k&&j<i?leaf:j<i?'#e4e5d8':'#f6f2e7');
  const arc=(p,r,y,hue)=>{
   if(r<0)return '';
   const a=X(p),b=X(r);return path('M'+a+' '+y+'Q'+(a+b)/2+' '+(y+49)+' '+b+' '+y,hue,2)+stArrow(b+7,y+6,b,y,hue,2,5);
  };
  g+=arc(i,k,132,ink);
  if(u&&back!==k)g+=arc(k,back,132,clay);
  row('next',N0,189,j=>j===k?sky:'#eee7da',i);
  row('优化',O,232,j=>j===i?blush:'#eee7da',i);
  g+=text(230,282,back<0?'退至哨兵，文本指针前进一位':'P['+i+'] = '+s[i]+'   →   P['+back+'] = '+s[back],'legend');
  return [g,stats(['首尾重合',k],['回退到',back,true],['等效右移',step])];
 },[['手写例 · 原始',()=>[6,0]],['手写例 · 优化',()=>[6,1]],['三个字符重合',()=>[8,0]]]);
};

const stTreeXY=i=>{let z=Math.floor(Math.log2(i+1));return [460*(i+1.5-2**z)/(2**z),28+59*z]};
const stNode=(p,val,fill=leaf,border='',r=19)=>dot(...p,r,fill,border?'stroke="'+border+'" stroke-width="2.2"':'')+text(p[0],p[1]+5,val,'legend');
const stTreeEdge=(a,b,c=line,w=2)=>seg(...a,...b,c,w);
experiments.btIndices=c=>{
 const obj=diagram(c,'完全二叉树中的数组下标、父结点、子结点和兄弟结点',278,[['结点数 n',1,15,12],['下标 i',0,14,4]],(n,i)=>{
  i=Math.min(n-1,i);
  const h=Math.floor(Math.log2(n))+1,p=Math.floor((i-1)/2),sib=i?i%2?i+1:i-1:-1;
  let children=[2*i+1,2*i+2].filter(j=>j<n),g='';
  for(let j=1;j<n;j++){let selected=j===i||children.includes(j);g+=stTreeEdge(stTreeXY(Math.floor((j-1)/2)),stTreeXY(j),selected?clay:line,selected?3:1.5)}
  for(let j=0;j<n;j++)g+=stNode(stTreeXY(j),j,j===i?blush:j===p?sky:children.includes(j)?leaf:j===sib?'#eddaab':'#e4e9df',j===i?clay:'');
  g+=text(230,261,'下标 '+i+'    ·    第 '+Math.floor(Math.log2(i+1))+' 层    ·    树高 '+h,'legend');
  return [g,stats(['父结点',i?p:'无'],['兄弟',sib>=0&&sib<n?sib:'无'],['孩子',children.join('、')||'无',true])];
 });
 const bound=()=>{obj.inputs[1].max=obj.inputs[0].value-1;obj.redraw()};
 obj.inputs[0].oninput=bound;bound();
};
experiments.btWalk=c=>{
 const nodes=[0,1,2,3,4,6,9,13,14],names=['前序','中序','后序','层序'];
 const seqs=['ABDEGCFHI','DBGEACHFI','DGEBHIFCA','ABCDEFGHI'];
 diagram(c,'前、中、后序和层序周游同一棵树的访问顺序',297,[['遍历次序',0,3,1,1,i=>names[i]],['已访问',0,9,4]],(m,k)=>{
  const seq=seqs[m],current=seq[k-1],visited=seq.slice(0,k);
  let g=nodes.slice(1).map(n=>stTreeEdge(stTreeXY(n),stTreeXY(Math.floor((n-1)/2)))).join('');
  nodes.forEach((n,i)=>{
   let l=stChars[i],j=visited.indexOf(l),a=stTreeXY(n);
   g+=stNode(a,l,current===l?blush:j>=0?leaf:'#e7e9e4',current===l?clay:'');
   if(j>=0)g+=text(a[0]+(n===14?-1:1)*24,a[1]-15,j+1,'legend');
  });
  g+=N(9,j=>stLabel(38+48*j,266,39,visited[j]||'·',j===k-1?blush:j<k?leaf:'#eaece6')).join('');
  return [g,stats(['当前',current||'起点',true],['已输出',visited||'空'],['剩余',9-k])];
 },[...names.map((s,j)=>[s,a=>[j,a[1]]]),...stNext(9,1)]);
};
experiments.btSift=c=>{
 let a=[9,7,8,3,5,1,4],steps=[],swaps=0;
 const save=(i,j,action)=>steps.push([[...a],i,j,action,swaps]);
 for(let i=2;i>=0;--i){
  let j=i;
  save(i,-1,'从下标 '+i+' 开始下筛');
  while(j<3){
   let v=2*j+1;
   if(a[v+1]<a[v])v++;
   if(a[j]<=a[v])break;
   let tmp=a[j];
   a[j]=a[v];a[v]=tmp;swaps++;save(v,j,tmp+' 下移，'+a[j]+' 上移');j=v;
  }
 }
 save(-1,-1,'所有父结点都满足堆序');
 diagram(c,'从最后一个分支结点开始下筛，数组下标与树结点一一对应',293,[['建堆步骤',0,steps.length-1,2]],s=>{
  const [a,i,j,action,count]=steps[s],col=k=>k===i?blush:k===j?sky:leaf;
  let g=text(230,203,action,'legend');
  for(let k=1;k<7;k++)g+=stTreeEdge(stTreeXY(k),stTreeXY(Math.floor((k-1)/2)),k===i&&j!==-1?clay:line,k===i&&j!==-1?3.4:1.7);
  g+=a.map((v,k)=>stNode(stTreeXY(k),v,col(k),i===k?clay:'')+stLabel(47+61*k,240,55,v,col(k),i===k?clay:'')+text(47+61*k,278,k,'legend')).join('');
  return [g,stats(['根的值',a[0],true],['交换次数',count],['违反堆序的边',a.filter((x,k)=>k>0&&x<a[Math.floor((k-1)/2)]).length])];
 },[...stNext(steps.length-1),['重置',()=>[0]]]);
};
experiments.btHuffman=c=>{
 diagram(c,'Huffman 树的叶权、根叶码字与各轮合并代价',299,[['A 的频数',1,12,1],['B 的频数',1,12,1],['C 的频数',1,12,3],['D 的频数',1,12,5]],(...v)=>{
  const Q=v.map((w,i)=>({w,i,n:1})),cost=[],code=[],pts=[];
  while(Q.length>1){
   Q.sort((a,b)=>a.w-b.w||a.i-b.i);
   let l=Q.shift(),r=Q.shift(),w=l.w+r.w;
   cost.push(w);Q.push({l,r,w,i:cost.length+3,n:l.n+r.n});
  }
  let e='',g='';
  const walk=(t,x,y,bits)=>{
   let X=x+t.n*55,p=[X,y];
   g+=stNode(p,t.i<4?stChars[t.i]+'·'+t.w:t.w,t.i<4?leaf:blush,'',t.i<4?26:19);
   if(!t.l){code[t.i]=bits;g+=text(X,y+46,bits,'legend');return p}
   for(const [b,child,xx] of [[0,t.l,x],[1,t.r,x+110*t.l.n]]){
    let dest=walk(child,xx,y+66,bits+b);
    e+=stTreeEdge(p,dest)+text((X+dest[0])/2+(b?13:-13),y+34,b,'legend');
   }
   return p;
  };
  walk(Q[0],10,29,'');
  return [e+g,stats(['合并代价',cost.join(' + ')],['WPL',sum(cost),true],['平均码长',fmt(sum(cost)/sum(v),3)])];
 },[['讲义样例',()=>[1,1,3,5]],['等权',()=>[3,3,3,3]],['频数悬殊',()=>[1,2,3,12]]]);
};
const stForestData=(roots,desc)=>{
 let items={},children=[],sib=[],cut=[],first=[],pairs=(s)=>N(s.length-1,i=>s.slice(i,i+2));
 sib.push(...pairs(roots));
 for(const [p,s] of Object.entries(desc)){
  s.split('').forEach((x,i)=>{children.push(p+x);(i?cut:first).push(p+x)});
  sib.push(...pairs(s));
 }
 for(const l of [children,sib])for(const pair of l)for(const v of pair)items[v]=v;
 return {nodes:Object.keys(items),children,sib,cut,first,roots};
};
experiments.stForest=(c,[dir])=>{
 const f=dir==='forward',labels=f?['原森林','连线','切线','旋转']:['二叉树','旋转','补线','删线'];
 const tree=f?stForestData('AI',{A:'BC',B:'DE',C:'F',E:'GH',I:'J',J:'KLM'}):stForestData('AEG',{A:'BCD',E:'F',G:'HJ',H:'I'});
 const coords=f?[[108,38],[68,108],[184,108],[31,179],[103,179],[184,179],[66,249],[143,249],[336,38],[336,108],[253,179],[336,179],[419,179]]:[[90,40],[28,143],[90,143],[152,143],[230,40],[230,143],[365,40],[323,143],[323,240],[408,143]];
 const binary=f?[[247,25],[116,76],[175,127],[56,127],[101,178],[151,178],[56,229],[102,280],[375,76],[312,127],[268,178],[325,229],[383,280]]:[[188,30],[48,92],[103,154],[159,216],[276,92],[224,154],[364,154],[310,216],[255,278],[408,278]];
 diagram(c,f?'将两棵有序树连线、切线并转换为左孩子右兄弟二叉树':'由二叉树逐步还原以 A、E、G 为根的森林',330,[['转换',0,3,3,1,i=>labels[i]]],s=>{
  let a=f?s:3-s,pts=a===3?binary:coords,p=v=>pts[stChars.indexOf(v)];
  let g='',edge=(xy,col,w=2,more='')=>seg(...p(xy[0]),...p(xy[1]),col,w,more);
  for(let xy of tree.first)g+=edge(xy,ink,2.5);
  if(a<2)for(let xy of tree.cut)g+=edge(xy,a===1?clay:line,2,a===1&&f?stDash:'');
  if(a>0)for(let xy of tree.sib)g+=edge(xy,clay,2.4,a===1&&!f?stDash:'');
  for(let v of tree.nodes)g+=stNode(p(v),v,tree.roots.includes(v)?blush:leaf,'',16.3);
  g+=text(230,320,[
   '每一棵树保留原来的孩子次序',
   f?'横向连接兄弟，虚线为待切的父子边':'补足父子边，虚线为待删除的右链',
   f?'每个父结点仅保留通向首个孩子的边':'把每条右链拉成一行',
   '青色为左孩子，赭色为下一兄弟'
  ][a],'legend');
  return [g,stats(['结点数',tree.nodes.length],['原森林树数',tree.roots.length],['兄弟链边数',a===0?0:tree.sib.length,true]),s];
 },labels.map((t,i)=>[t,()=>[i]]));
};
experiments.stCompress=c=>{
 const names=['原图','原图改线','查找 9','再查 10','再查 6','再查 8'],ids=[9,10,6,8];
 diagram(c,'记录并查集路径压缩改变的父指针，对比原图的改线和完整查找',307,[['状态',0,5,1,1,i=>names[i]]],s=>{
  let f=[0,0,1,1,2,2,5,5,5,7,7],old=[...f],changed=[];
  if(s===1)f[5]=f[7]=1;
  else for(let j=0;j<s-1;j++){
   let v=ids[j];while(f[v]){let a=f[v];f[v]=1;v=a}
  }
  let pts={},x=0,step=420/7;
  function place(i,d){
   let children=N(10,j=>j+1).filter(j=>f[j]===i),xs=children.map(j=>place(j,d+1));
   let X=xs.length?(xs[0]+xs[xs.length-1])/2:(20+step*(x++));
   pts[i]=[X,32+d*53];return X
  }
  place(1,0);
  let xs=Object.values(pts).map(u=>u[0]),left=Math.min(...xs),right=Math.max(...xs);
  for(let i=1;i<=10;i++){pts[i][0]=27+(pts[i][0]-left)*406/(right-left)}
  let g='';
  for(let i=2;i<=10;i++){
   let [X,Y]=pts[i],[u,v]=pts[f[i]],a=Math.atan2(v-Y,u-X),ch=f[i]!==old[i];
   if(ch)changed.push(i);
   g+=stArrow(X+17*Math.cos(a),Y+17*Math.sin(a),u-17*Math.cos(a),v-17*Math.sin(a),ch?clay:line,ch?2.6:1.9,6);
  }
  for(let i=1;i<=10;i++)g+=stNode(pts[i],i,changed.includes(i)?blush:leaf,i===ids[s-2]?ink:'',16);
  g+=text(230,289,'parent[2…10]     '+f.slice(2).join('   '),'legend');
  return [g,stats(['树高（边）',Math.round((Math.max(...Object.values(pts).map(a=>a[1]))-32)/53)],['已改父指针',changed.length,true],['根的孩子数',f.filter(t=>t===1).length])];
 },[['原图',()=>[0]],['原图改线',()=>[1]],['完整压缩',()=>[5]],...stNext(5)]);
};
experiments.stTreeScan=(c,[type])=>{
 const pre=type==='pre',post=type==='post',level=type==='level';
 const seq=pre?'ABCEFDGHJI':post?'BEFCDAJHIG':'AGBCDHIEFJ';
 const l=pre?'0101110011':post?'0002030102':'0010101111';
 const r=pre?'0000111011':post?'':'0100101011';
 const coords=pre?[[223,111],[84,160],[137,209],[185,258],[82,258],[139,307],[354,160],[306,209],[362,258],[261,258]]:[[118,144],[42,216],[118,216],[217,216],[81,293],[155,293],[351,144],[312,216],[409,216],[312,293]];
 const pt=v=>coords[stChars.indexOf(v)];
 const descriptions=['先根双标记数组，逐项从栈中恢复右链','后根序列，按度数从栈中合并子树','层次双标记数组，沿队列次序确定最左孩子'];
 diagram(c,descriptions[pre?0:post?1:2],367,[['已读项数',0,10,post?6:pre?5:7]],n=>{
  let d=pre?'先根':post?'后根':'层次';
  let g=text(12,25,'info','legend','start')+text(12,50,post?'degree':'ltag','legend','start');
  if(!post)g+=text(12,75,'rtag','legend','start');
  const pending=[],edges=[];
  let msg='从 '+seq[0]+' 开始读入',link='',action='';
  for(let i=0;i<seq.length;i++){
   const x=97+37*i,v=seq[i],u=seq[i+1];
   g+=rect(x-16,6,32,post?53:77,i===n-1?blush:i<n?'#c8dfd2':'#e8eae4',5)+text(x,25,v)+text(x,50,l[i],'legend');
   if(!post)g+=text(x,75,r[i],'legend');
   if(i>=n)continue;
   if(pre){
    if(r[i]==='0')pending.push(v);
    if(!u){msg='最后一项 '+v+'，右链全部接好';continue}
    let isLeft=l[i]==='0',p=isLeft?v:pending.pop();
    edges.push([p,u,!isLeft]);
    msg=p+(isLeft?' 的最左孩子为 ':' 的右兄弟为 ')+u;
   }else if(post){
    let children=l[i]==='0'?[]:pending.splice(-Number(l[i]));
    for(let child of children)edges.push([v,child,false]);
    pending.push(v);
    msg=v+(children.length?' 合并 '+children.join('、'):' 作为叶结点入栈');
   }else{
    if(l[i]==='0')pending.push(v);
    if(!u){msg='最后一项 '+v+'，队列已空';continue}
    if(r[i]==='1'){
     let p=pending.shift();edges.push([p,u,false]);msg='取队首 '+p+'，接入第一个孩子 '+u;
    }else{
     let p=edges.find(e=>e[1]===v)?.[0];
     if(p)edges.push([p,u,false]);
     msg=u+' 是 '+v+' 的下一个兄弟';
    }
   }
  }
  for(const [p,q,b] of edges)g+=stTreeEdge(pt(p),pt(q),b?clay:ink,2.2);
  for(let k=0;k<10;k++){
   let v=seq[k];
   if(k<n||(!post&&n>0&&k===n))g+=stNode(pt(v),v,k===n-1?blush:k===n?'#e6e6da':pending.includes(v)?sky:leaf,'',16.5);
  }
  g+=text(230,352,msg,'legend');
  return [g,stats([[level?'队首 → 队尾':'栈底 → 栈顶'].join(''),pending.join(' ')||'空',true],['已接边数',edges.length],[d+'已读',n])];
 },[...stNext(10),['完整结构',()=>[10]],['重置',()=>[0]]]);
};
const stGraphEdge=(a,b,dir=false,col=line,w=2,r=17,shift=0)=>{
 let [x,y]=a,[X,Y]=b,an=Math.atan2(Y-y,X-x),i=Math.cos(an),j=Math.sin(an);
 return dir?stArrow(x+i*r-j*shift,y+j*r+i*shift,X-i*r-j*shift,Y-j*r+i*shift,col,w,7):seg(x,y,X,Y,col,w);
};
const stEdgeWeight=(a,b,v,dx=0,dy=0,c='#fcf9f0')=>{
 let x=(a[0]+b[0])/2+dx,y=(a[1]+b[1])/2+dy;
 return rect(x-12,y-11,24,22,c,6)+text(x,y+5,v,'legend')
};
const stG1=[[0,2],[0,3],[1,3],[1,4],[2,3],[2,4]], stG2=[[0,1],[0,2],[2,3],[3,0]],stG3=[[0,1,3],[1,2,4],[2,3,6],[0,3,15],[1,3,9]];
const stNetwork=(pts,edges,dir=false,focus=-1,weight=false,name=v=>v,chosen=()=>false,r=17)=>{
 let g='';
 for(const [u,v,w] of edges){
  let ok=chosen(u,v),involves=u===focus||v===focus;
  let col=ok?clay:involves?ink:line;
  g+=stGraphEdge(pts[u],pts[v],dir,col,ok?3.3:involves?2.8:1.8,r+1);
  if(weight)g+=stEdgeWeight(pts[u],pts[v],w,0,0,ok?blush:'#f8f6ee');
 }
 return g+pts.map((p,i)=>stNode(p,name(i),i===focus?blush:leaf,i===focus?clay:'',r)).join('');
};
experiments.stComplete=c=>{
 diagram(c,'三、四个顶点的无向完全图和有向完全图',249,[['顶点数 n',3,4,4]],n=>{
  let g=text(115,231,'无向完全图','legend')+text(345,231,'有向完全图','legend');
  for(let m=0;m<2;m++){
   let pts=(n===3?[[112,39],[38,168],[186,168]]:[[37,38],[188,38],[37,170],[188,170]]).map(([x,y])=>[x+m*230,y]);
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
    g+=stGraphEdge(pts[i],pts[j],m,ink,2,19,5);
    if(m)g+=stGraphEdge(pts[j],pts[i],1,clay,2,19,5);
   }
   g+=pts.map((p,i)=>stNode(p,stChars[i])).join('');
  }
  return [g,stats(['无向边数',n*(n-1)/2],['有向弧数',n*(n-1),true],['每点入度',n-1])];
 },[['三顶点',()=>[3]],['四顶点',()=>[4]]]);
};
experiments.stComponents=c=>{
 const start=[[130,28],[407,99],[38,157],[295,244],[31,252],[172,98],[268,117],[239,176],[105,179]],end=[[87,38],[195,83],[40,143],[150,222],[40,245],[322,78],[418,100],[380,211],[280,203]];
 const E=[[0,1],[0,2],[1,3],[2,3],[2,4],[5,6],[5,7],[5,8],[6,7]];
 diagram(c,'非连通无向图的两个连通分量，移动结点不增删原图的边',298,[['分离程度',0,100,100,1,v=>v+'%'],['跨分量边',0,1,0,1,v=>v?'2—8':'无']],(t,b)=>{
  let pts=start.map((p,i)=>p.map((x,j)=>x+(end[i][j]-x)*t/100));
  let u=Math.sin(Math.PI*t/100);pts[1][1]-=60*u;pts[5][1]+=25*u;pts[6][1]+=14*u;pts[3][1]+=14*u;
  let g=E.map(([i,j])=>stGraphEdge(pts[i],pts[j],false,i<5?ink:clay,2)).join('');
  if(b)g+=seg(...pts[2],...pts[8],gold,3.7,stDash);
  g+=pts.map((p,i)=>stNode(p,i,i<5?leaf:blush)).join('')+text(230,287,b?'增加边 2—8 后，两组连通':'原图的两组顶点之间没有边','legend');
  return [g,stats(['连通分量',2-b,true],['顶点数',9],['边数',9+b])];
 },[['原图',()=>[0,0]],['分离',()=>[100,0]],['加入一条边',()=>[100,1]]]);
};
experiments.stSpanning=c=>{
 diagram(c,'无向五顶点和有向四顶点网络中按手稿保留的生成树',248,[['保留',0,1,1,1,i=>i?'生成树':'原图']],s=>{
  const a=[[24,44],[201,44],[24,180],[113,106],[201,180]],b=[[272,44],[426,44],[272,180],[426,180]];
  let g=stNetwork(a,s?[[0,2],[0,3],[1,4],[2,4]]:stG1,false,-1,false,v=>v,()=>!!s);
  g+=stNetwork(b,s?[[2,3],[3,0],[0,1]]:stG2,true,s?2:-1,false,v=>v,()=>!!s);
  g+=text(115,231,'G₁ · 无向','legend')+text(345,231,'G₂ · 有向','legend');
  return [g,stats(['G₁ 的边数',s?4:6],['G₂ 的弧数',s?3:4],['有向树的根',s?2:'—',true])];
 },[['两幅原图',()=>[0]],['保留生成树',()=>[1]]]);
};
const stMat=(n,E,dir,weighted)=>{
 let A=N(n,i=>N(n,j=>i!==j&&weighted?Infinity:0));
 for(const [i,j,w=1] of E){A[i][j]=w;if(!dir)A[j][i]=w}
 return A;
};
const stCells=(A,x,y,u,v,spacing=37)=>{
 let g='';
 for(let i=0;i<A.length;i++){
  g+=text(x-spacing+i*0,y+i*spacing+5,i,'legend')+text(x+i*spacing,y-spacing+5,i,'legend');
  for(let j=0;j<A.length;j++){
   const p=x+j*spacing,q=y+i*spacing,a=A[i][j],fill=i===u&&j===v?blush:i===u?leaf:j===v?sky:'#e9ece5';
   g+=stLabel(p,q,spacing-2,isFinite(a)?a:'∞',fill,'',spacing-2);
  }
 }
 return g;
};
experiments.stWeight=c=>{
 const A=stMat(4,stG3,false,true),pts=[[47,36],[47,134],[47,232],[193,232]];
 diagram(c,'带权邻接矩阵中对角线、直接边和无边三种情形',280,[['行 i',0,3,1],['列 j',0,3,3]],(u,v)=>{
  let g=stNetwork(pts,stG3,false,u,true,i=>i,(a,b)=>a===u&&b===v||a===v&&b===u)+stCells(A,292,91,u,v,40);
  g+=text(326,258,'A['+u+', '+v+']','legend');
  const value=A[u][v];
  return [g,stats(['矩阵项',isFinite(value)?value:'∞',true],['含义',u===v?'原地停留':isFinite(value)?'直接边权':'无直接边'])];
 },[['直接边',()=>[1,3]],['无直接边',()=>[0,2]],['对角线',()=>[2,2]]]);
};
experiments.stMatrix=c=>{
 const titles=['无向图','有向图','带权图'];
 diagram(c,'选定顶点的矩阵行、列分别表示出边与入边，数出有效的邻接点',272,[['网络',0,2,1,1,i=>titles[i]],['顶点',0,4,0]],(m,i)=>{
  let n=m?4:5,k=Math.min(i,n-1),E=[stG1,stG2,stG3][m],dir=m===1;
  let pts=[[[25,46],[188,46],[25,208],[107,127],[188,208]],[[31,57],[191,57],[31,207],[191,207]],[[42,31],[42,132],[42,233],[197,233]]][m];
  let A=stMat(n,E,dir,m===2),count=a=>a.filter(x=>x>0&&isFinite(x)).length;
  let g=stNetwork(pts,E,dir,k,m===2,v=>v,(u,v)=>u===k||(!dir&&v===k))+stCells(A,279,m?90:70,k,k);
  g+=text(345,256,'行 '+k+'  ·  列 '+k,'legend');
  return [g,stats([dir?'出度':'行的边数',count(A[k]),true],[dir?'入度':'列的边数',count(A.map(row=>row[k]))],['边数',E.length])];
 },titles.map((s,i)=>[s,a=>[i,Math.min(a[1],i?3:4)]]));
 const [which,id]=c._graph.inputs,refresh=()=>{id.max=+which.value?3:4;c._graph.redraw()};
 which.oninput=refresh;
 for(let b of c.querySelectorAll('button'))b.addEventListener('click',refresh);
 refresh();
};
experiments.stTopo=c=>{
 const pts=[[31,70],[33,208],[154,70],[270,70],[270,208],[418,138]];
 diagram(c,'以队列逐步完成拓扑排序，比较有无回路时剩余的入度',301,[['出队次数',0,6,2],['加入 D → C',0,1,0,1,i=>i?'是':'否']],(k,cycle)=>{
  let E=[[0,2],[1,2],[1,4],[2,3],[3,5],[4,5],...(cycle?[[3,2]]:[])],r=N(6,i=>E.filter(e=>e[1]===i).length),o=[],q=[0,1];
  for(let j=0;j<k&&q.length;j++){
   let u=q.shift();o.push(u);
   for(let [a,b] of E)if(a===u&&--r[b]===0)q.push(b)
  }
  const blocked=!q.length&&o.length<6;
  let g=E.map(([u,v])=>stGraphEdge(pts[u],pts[v],true,o.includes(u)?'#d0dbd6':u===3&&v===2?clay:ink,2,20,cycle&&(u===2||v===2&&u===3)?6:0)).join('');
  g+=pts.map((p,i)=>stNode(p,stChars[i],o.includes(i)?leaf:q.includes(i)?blush:'#f0e9d7')+text(p[0],p[1]+(p[1]<138?-31:42),o.includes(i)?'已出队':'入度 '+r[i],'legend')).join('');
  g+=text(230,286,blocked?'队列为空，剩余顶点存在环':!q.length?'所有顶点已输出':'准备出队   '+q.map(i=>stChars[i]).join('  '),'legend');
  return [g,stats(['输出',o.map(i=>stChars[i]).join('')||'空'],['队列长度',q.length],['未输出',6-o.length,true])];
 },[...stNext(6),['完整拓扑序',()=>[6,0]],['检查环',()=>[6,1]]]);
};
const stWedges=[[1,2,2],[1,3,8],[1,4,1],[2,3,6],[3,4,7],[2,5,1],[3,5,5],[3,6,1],[3,7,2],[4,7,9],[5,6,3],[6,7,4],[5,8,2],[5,9,9],[6,9,6],[7,9,3],[7,10,1],[8,9,7],[9,10,1],[8,11,9],[9,11,2],[10,11,4]];
experiments.stDijkstra=c=>{
 const pts=[null,[22,133],[125,32],[125,133],[125,234],[230,32],[230,133],[230,234],[335,32],[335,133],[335,234],[438,133]];
 diagram(c,'逐步确定从 1 出发的最短距离，按当前前驱显示到所选终点的路径',354,[['已确定',1,11,10],['终点',1,11,11]],(k,t)=>{
  let d=N(12,()=>Infinity),pre=N(12,()=>0),S=[];d[1]=0;
  for(let z=0;z<k;z++){
   let v=0;
   for(let j=1;j<=11;j++)if(!S.includes(j)&&d[j]<d[v])v=j;
   S.push(v);
   for(let [a,b,w] of stWedges){
    if(v!==a&&v!==b)continue;
    let u=v===a?b:a;
    if(d[u]>d[v]+w){d[u]=d[v]+w;pre[u]=v}
   }
  }
  let route=[],g='';
  if(isFinite(d[t]))for(let u=t;u;u=pre[u])route.unshift(u);
  for(let [i,j,w] of stWedges){
   let sel=route.includes(i)&&route.includes(j)&&(pre[i]===j||pre[j]===i);
   g+=stTreeEdge(pts[i],pts[j],sel?clay:line,sel?3.7:1.4)+stEdgeWeight(pts[i],pts[j],w,0,0,sel?blush:'#faf6ef');
  }
  for(let i=1;i<=11;i++){
   g+=stNode(pts[i],i,i===t?blush:S.includes(i)?leaf:'#f3eedf',i===S.at(-1)?ink:'',16.5);
   let x=27+(i-1)*40.6;
   g+=text(x,292,i,'legend')+stLabel(x,321,36,isFinite(d[i])?d[i]:'∞',S.includes(i)?leaf:'#eee9dc',i===t?clay:'');
  }
  return [g,stats(['本轮选中',S.at(-1)],[S.includes(t)?'最短距离':'暂定距离',isFinite(d[t])?d[t]:'∞',true],['前驱链',route.join('→')||'未发现'])];
 },[...stNext(11),['首次到达 11',()=>[5,11]],['确定 11',()=>[11,11]]]);
};
experiments.stKruskal=c=>{
 const pts=[null,[38,42],[274,42],[420,136],[274,225],[38,225],[155,135]];
 diagram(c,'按权值顺序进行 Kruskal 筛选，展示等权边、环和连通分量',315,[['检查边数',0,7,3],['权为 6 的边',0,1,0,1,i=>i?'先 2—4':'先 3—4']],(n,t)=>{
  let tail=[[3,4,6],[2,4,6]];
  if(t)tail.reverse();
  let E=[[2,3,5],...tail,[1,2,10],[2,6,11],[4,6,14],[4,5,18],[1,5,19],[1,6,21],[5,6,33]];
  const par=[0,1,2,3,4,5,6],root=v=>v===par[v]?v:root(par[v]);
  let yes=[],g='',w=0,desc='初始时各顶点独立';
  for(let k=0;k<n;k++){
   let [i,j,a]=E[k],x=root(i),y=root(j);
   desc='检查 '+i+'—'+j+'    ·    '+(x===y?'已连通，舍弃':'连接不同分量，保留');
   if(x!==y){par[y]=x;yes.push(k);w+=a}
  }
  E.forEach(([u,v],i)=>g+=seg(...pts[u],...pts[v],i===n-1?clay:yes.includes(i)?ink:'#b1bab3',i===n-1||yes.includes(i)?3.6:1.5,i<n&&!yes.includes(i)?stDash:''));
  E.forEach(([u,v,x],i)=>g+=stEdgeWeight(pts[u],pts[v],x,0,0,i===n-1?blush:yes.includes(i)?leaf:'#faf5ee'));
  for(let i=1;i<=6;i++)g+=stNode(pts[i],i,leaf);
  g+=text(230,281,desc,'legend');
  return [g,stats(['选中边数',yes.length],['分量数',6-yes.length],['总权',w,true])];
 },[...stNext(7),['原图生成树',()=>[7,0]],['另一棵 MST',()=>[7,1]]]);
};
const stSortKey=v=>parseInt(v,10);
const stSortRow=(a,y,hole=-1,mark=-1)=>a.map((v,j)=>{
 let x=41+54*j,c=String(v).startsWith('34')?v==='34′'?sky:blush:leaf;
 return (j===hole?rect(x-24,y-19,48,38,'#f7eee1',5,'stroke="'+clay+'" stroke-width="2" '+stDash)+text(x,y+5,'空','legend'):stLabel(x,y,48,v,c,j===mark?clay:'',38))
}).join('');
experiments.stStability=c=>{
 let titles=['插入','选择','冒泡','Shell'],src=['45','34','78','12','34′','32','29','64'];
 let frames=titles.map((s,m)=>{
  let a=src.slice(),f=[[a.slice(),'原输入']],b=(i,j)=>stSortKey(a[i])<stSortKey(a[j]),swap=(i,j)=>{[a[i],a[j]]=[a[j],a[i]]};
  if(m===3){
   for(let gap=4;gap;gap=Math.floor(gap/2)){
    for(let i=gap;i<8;i++)for(let j=i;j>=gap&&b(j,j-gap);j-=gap)swap(j,j-gap);
    f.push([a.slice(),'间距 '+gap]);
   }
  }else for(let i=0;i<7;i++){
   if(m===0){
    for(let j=i+1;j>0&&b(j,j-1);j--)swap(j,j-1)
   }else if(m===1){
    let j=i;
    for(let u=i+1;u<8;u++)if(b(u,j))j=u;
    swap(i,j);
   }else for(let j=7;j>i;j--)if(b(j,j-1))swap(j,j-1);
   f.push([a.slice(),'第 '+(i+1)+' 趟']);
  }
  return f;
 });
 diagram(c,'观察排序过程里 34 和 34′ 两条记录的相对次序',220,[['方法',0,3,1,1,i=>titles[i]],['已完成趟数',0,7,2]],(m,n)=>{
  let idx=Math.min(frames[m].length-1,n),[a,s]=frames[m][idx],x=a.indexOf('34'),y=a.indexOf('34′'),g=stSortRow(src,42);
  for(let [i,j,col] of [[1,x,clay],[4,y,ink]])g+=stArrow(41+54*i,65,41+54*j,140,col,2);
  g+=stSortRow(a,165)+text(230,211,'当前    ·    '+s,'legend');
  let I=0;
  for(let j=0;j<8;j++)for(let i=0;i<j;i++)if(stSortKey(a[i])>stSortKey(a[j]))I++;
  return [g,stats(['34 的下标',x],['34′ 的下标',y],['逆序对数',I],['同码次序',x<y?'保持':'已改变',x>y])];
 },titles.map((s,j)=>[s,a=>[j,Math.min(a[1],j===3?3:7)]]));
 const [m,n]=c._graph.inputs,refresh=()=>{n.max=+m.value===3?3:7;c._graph.redraw()};
 m.oninput=refresh;for(let b of c.querySelectorAll('button'))b.addEventListener('click',refresh);refresh();
};
experiments.stPartition=c=>{
 let a=['25','34','45','32','34′','12','29','64'],src=a.slice(),steps=[];
 function snap(l,r,h,msg,from=-1,to=-1){steps.push([a.slice(),l,r,h,msg,from,to])}
 snap(0,7,-1,'取中间下标 3 的轴值 32');
 a[3]=a[7];snap(0,7,7,'把末尾的 64 移到原轴位置',7,3);
 snap(1,7,7,'25 不大于 32，左指针到达 34');
 a[7]=a[1];snap(1,6,1,'34 移到下标 7，左侧空出位置 1',1,7);
 a[1]=a[6];snap(2,6,6,'29 移到下标 1，右侧空出位置 6',6,1);
 a[6]=a[2];snap(2,5,2,'45 移到下标 6，左侧空出位置 2',2,6);
 a[2]=a[5];snap(3,5,5,'12 移到下标 2，右侧空出位置 5',5,2);
 a[5]=a[3];snap(3,3,3,'64 移到下标 5，右指针继续越过 34′',3,5);
 a[3]='32';snap(3,3,-1,'左右指针相遇，回填轴值 32');
 diagram(c,'用暂存轴值和空闲位置逐步完成快速排序的第一次划分',258,[['分割步骤',0,8,4]],s=>{
  let [row,l,r,h,msg,b,d]=steps[s],X=j=>41+54*j;
  let g=stSortRow(src,35,-1,3)+stSortRow(row,157,h,s===8?3:-1);
  if(b!==-1)g+=stArrow(X(b),62,X(d),131,clay,2.2,8);
  else g+=text(230,105,'Pivot = 32','legend');
  if(l===r)g+=text(X(l),205,'l = r','legend');
  else g+=text(X(l),205,'l')+text(X(r),205,'r');
  g+=text(230,242,msg,'legend');
  return [g,stats(['左指针 l',l],['右指针 r',r],['空位',h===-1?'无':h,true])];
 },[...stNext(8),['分割前',()=>[0]],['分割后',()=>[8]]]);
};
experiments.stRun=(c,[part])=>{
 const allSteps=[
 [[15,30,25,45,49,50,35],7,'60  16  27  1  …','15','堆顶 15 送入输出缓冲区',0],
 [[60,30,25,45,49,50,35],7,'16  27  1  …','15','60 进入根，比较 30 与 25',0],
 [[25,30,60,45,49,50,35],7,'16  27  1  …','15','与右孩子 25 交换',2],
 [[25,30,35,45,49,50,60],7,'16  27  1  …','15  25','与 35 交换，接着输出 25',6],
 [[60,30,35,45,49,50,16],6,'27  1  …','15  25','冻结 16，堆尾的 60 补到根',0],
 [[30,60,35,45,49,50,16],6,'27  1  …','15  25','与左孩子 30 交换',1],
 [[30,45,35,60,49,50,16],6,'27  1  …','15  25  30','再与 45 交换，接着输出 30',3],
 [[50,45,35,60,49,27,16],5,'1  …','15  25  30','冻结 27，用 50 补根',0],
 [[35,45,50,60,49,27,16],5,'1  …','15  25  30  35','与 35 交换，接着输出 35',2]
 ];
 const a=part==='accept'?allSteps.slice(0,4):allSteps.slice(3),end=a.length-1;
 diagram(c,'七槽位工作区的置换选择，下筛与冻结步骤',298,[['处理步骤',0,end,part==='accept'?1:3]],s=>{
  const [items,n,input,output,action,h]=a[s];
  let g='',xy=i=>[stTreeXY(i)[0],stTreeXY(i)[1]+52];
  for(let i=1;i<n;i++)g+=stTreeEdge(xy(Math.floor((i-1)/2)),xy(i),line,1.9);
  for(let i=0;i<7;i++)g+=stNode(xy(i),items[i],i>=n?sky:i===h?blush:leaf,h===i?clay:'');
  g+=text(16,26,'待读    '+input,'legend','start')+text(444,26,'已输出    '+output,'legend','end');
  g+=text(230,247,action,'legend')+text(230,279,'暖色为当前移动项    ·    蓝色为下一顺串','legend');
  return [g,stats(['有效槽数',n],['LAST',n-1],['冻结数',7-n,true])];
 },[...stNext(end),['开始',()=>[0]],['结果',()=>[end]]]);
};
experiments.stPasses=c=>{
 diagram(c,'比较归并路数对扫描趟数、页传输量和缓冲区大小的影响',257,[['初始顺串',2,64,10],['归并路数 k',2,12,2],['文件总页数',64,512,128,16]],(m,k,p)=>{
  let runs=[m];
  while(runs.at(-1)>1)runs.push(Math.ceil(runs.at(-1)/k));
  let g='',dx=421/runs.length;
  runs.forEach((x,i)=>{
   let u=20+dx*(i+.5),h=158*x/m;
   g+=rect(u-Math.min(dx*.35,32),197-h,Math.min(dx*.7,64),h,i===runs.length-1?blush:leaf,4)+text(u,184-h,x,'legend')+text(u,226,i?'第 '+i+' 趟':'初始','legend');
  });
  return [g,stats(['归并趟数',runs.length-1,true],['最少缓冲页',k+1],['页读写合计',2*p*(runs.length-1)])];
 },[['二路',a=>[a[0],2,a[2]]],['四路',a=>[a[0],4,a[2]]],['八路',a=>[a[0],8,a[2]]]]);
};
experiments.stTournament=c=>{
 const data=[[10,12,15],[9,20,22],[6,11,14,25],[20,24,26],[12,13,19],[8,17,23],[15,28,30],[16,18,21]];
 diagram(c,'八路选择树，上方内部结点存顺串编号，底行外部结点存实际关键码',420,[['第 3 路',0,1,0,1,i=>i?'11 已补入':'6 未输出'],['结点存储',0,1,1,1,i=>i?'败者':'赢者']],(replace,loser)=>{
  const d=data.map((a,i)=>i===2?a.slice(replace):a),B=[],win=[],coords={};
  for(let i=8;i<=15;i++){win[i]=i-8;coords[i]=[34+56*(i-8),249]}
  for(let i=7;i>=1;i--){
   let a=win[2*i],b=win[2*i+1],ok=d[a][0]<=d[b][0];
   win[i]=ok?a:b;B[i]=loser?(ok?b:a):win[i];
   coords[i]=[(coords[2*i][0]+coords[2*i+1][0])/2,coords[2*i][1]-61];
  }
  let g='',hi=[10,5,2,1];
  for(let i=2;i<16;i++)g+=stTreeEdge(coords[i],coords[Math.floor(i/2)],hi.includes(i)?clay:line,hi.includes(i)?2.6:1.8);
  g+=text(230,24,(loser?'B[0]':'B[1]')+' = '+(win[1]+1)+'      ·      最小记录 '+d[win[1]][0],'legend');
  for(let i=1;i<8;i++){
   const [x,y]=coords[i];g+=stNode(coords[i],B[i]+1,hi.includes(i)?blush:leaf,'',17)+text(x+21,y-11,'B'+i,'legend','start');
  }
  d.forEach((a,i)=>{
   const [x,y]=coords[i+8];
   g+=stLabel(x,y,47,a[0],i===2?blush:i===win[1]?sky:leaf,i===win[1]?ink:'');
   g+=text(x,y+39,'L'+(i+1),'legend');
   for(let j=1;j<=2;j++)g+=text(x,296+25*j,a[j],'legend');
   g+=text(x,368,'⋮','legend');
  });
  g+=text(230,404,'圆内为顺串下标    ·    方框为当前关键码','legend');
  return [g,stats(['冠军顺串',win[1]+1,true],['输出值',d[win[1]][0]],['B[1]',B[1]+1])];
 },[['原图 · 败者树',()=>[0,1]],['重构后 · 赢者树',()=>[1,0]]]);
};
experiments.stMedian=c=>{
 const a=[8,5,2,6,3,9,7,4,1];
 diagram(c,'双堆动态维护数据流中位数，左堆顶是下中位数，奇数项时输出',268,[['前缀长度',1,9,5]],k=>{
  let order=a.slice(0,k).sort((x,y)=>x-y),mid=Math.ceil(k/2),L=order.slice(0,mid).reverse(),R=order.slice(mid);
  let g=a.map((v,j)=>stLabel(38+j*48,27,39,v,j===k-1?blush:j<k?leaf:'#e6ebe5')).join('');
  g+=text(112,84,'最大堆 L','legend')+text(349,84,'最小堆 R','legend');
  [L,R].forEach((z,i)=>{
   let p=j=>{let [x,y]=stTreeXY(j);return [(x*.47)+i*230+5,98+y*.92]};
   for(let j=1;j<z.length;j++)g+=stTreeEdge(p(j),p(Math.floor((j-1)/2)));
   for(let j=0;j<z.length;j++)g+=stNode(p(j),z[j],j===0?(i?sky:blush):leaf);
   if(!z.length)g+=text(p(0)[0],p(0)[1],'空','legend')
  });
  return [g,stats(['左堆顶',L[0]],['右堆顶',R[0]??'空'],['中位数',k%2?L[0]:(L[0]+R[0])/2,true],['本轮输出',k%2?L[0]:'跳过'])];
 },[...stNext(9),['第一项',()=>[1]]]);
};
experiments.stExamKMP=c=>{
 const P='abcdaabcab',[n,o]=stNextTable(P),X=j=>85+37*j;
 diagram(c,'同一 border 在模式串两端的位置，以及逐级尝试更短前缀的顺序',313,[['下标 i',1,9,6]],i=>{
  const k=n[i];let trail=[k],r=k;
  while(r>=0&&P[r]!==P[i]){r=n[r];trail.push(r)}
  let g='';
  for(let j=0;j<P.length;j++){
   g+=text(X(j),23,j,'legend')+stLabel(X(j),51,34,P[j],j<k?leaf:j===k?blush:'#eae8df',j===k?clay:'',31);
   g+=stLabel(X(j),108,34,P[j],j>=i-k&&j<i?leaf:j===i?blush:'#eae8df',j===i?clay:'',31);
   g+=stLabel(X(j),227,34,n[j],j===i?blush:'#ede8de',j===i?clay:'',31)+stLabel(X(j),267,34,o[j],j===i?blush:'#ede8de',j===i?clay:'',31);
  }
  for(let j=0;j<=k;j++)g+=seg(X(j),69,X(j+i-k),90,j===k?clay:line,1.7);
  g+=text(6,56,'前缀','legend','start')+text(6,113,'后缀','legend','start')+text(6,232,'next','legend','start')+text(6,272,'next*','legend','start');
  g+=text(230,157,'k = '+trail.join('  →  ')+'  ， P[i] = '+P[i],'legend')+text(230,186,r<0?'无可延长的前后缀':'P['+r+'] = '+P[r]+'     匹配后延长到 '+(r+1),'legend');
  return [g,stats(['next[i]',k],['next*[i]',o[i],true],['next[i+1]',r+1])];
 },[['跳过同字符',()=>[6]],['递推回退',()=>[8]],['延长一位',()=>[9]]]);
};
experiments.stExamASL=c=>{
 const names=['成功','失败'],labs=['链地址','双散列','线性探查'],colors=[ink,gold,clay];
 const f=(a,u)=>u?[a+Math.exp(-a),1/(1-a),(1+(1-a)**-2)/2]:[1+a/2,-Math.log1p(-a)/a,(1+(1-a)**-1)/2];
 diagram(c,'同一装填因子下的三种平均检索长度。纵轴取对数刻度',305,[['装填因子 α',.02,.95,.7,.01],['检索结果',0,1,1,1,v=>names[v]]],(a,u)=>{
  const X=t=>52+t*394,Y=t=>245-Math.log(t)/Math.log(u?256:16)*204;
  let g=text(54,20,'ASL  ·  对数刻度','legend','start')+text(438,20,names[u]+'检索','legend','end');
  for(let t=1;t<=(u?256:16);t*=u?4:2)g+=seg(52,Y(t),428,Y(t),'#bbcabe')+text(42,Y(t)+5,t,'legend','end');
  for(const v of [.02,.25,.5,.75,.95])g+=text(X(v),267,v,'legend');
  g+=seg(X(a),36,X(a),245,ink,1.2,stDash);
  const val=f(a,u);
  for(let i=0;i<3;i++){
   const x=62+138*i;
   g+=curve(200,t=>[X(.02+.93*t),Y(f(.02+.93*t,u)[i])],colors[i],2.5)+dot(X(a),Y(val[i]),4,colors[i]);
   g+=seg(x,292,x+22,292,colors[i],3)+text(x+30,297,labs[i],'legend','start');
  }
  return [g,stats(...labs.map((t,i)=>[t,fmt(val[i],3),i===2]))];
 },[['低负载',([,u])=>[.25,u]],['高负载',([,u])=>[.9,u]],['切换结果',([a,u])=>[a,1-u]]]);
};
experiments.stTriAddr=c=>{
 diagram(c,'五阶矩阵下标与压缩数组的一维位置',306,[['行 i',0,4,1],['列 j',0,4,3],['矩阵',0,1,1,1,t=>t?'对称':'下三角']],(i,j,t)=>{
  const loc=(x,y)=>x>=y?x*(x+1)/2+y:t?loc(y,x):15,addr=loc(i,j),m=Math.max(i,j),n=Math.min(i,j);
  let g=text(132,22,'A  ·  压缩前','legend')+text(348,22,'list  ·  下标','legend');
  for(let z=0;z<5;z++){
   g+=text(55+38*z,50,z,'legend')+text(18,83+38*z,z,'legend');
   for(let l=0;l<5;l++){
    const a=loc(z,l),same=z===i&&l===j;
    g+=stLabel(55+l*38,78+z*38,35,a===15?'C':a,same?blush:a===addr?sky:l<=z?leaf:'#ede8de',same?clay:'',34);
   }
  }
  for(let l=0;l<16-t;l++)g+=stLabel(289+39*(l%4),81+46*Math.floor(l/4),36,l===15?'15 C':l,l===addr?blush:'#e5e5d6',l===addr?clay:'',36);
  g+=text(230,287,addr===15?'上三角  ·  常数 C 共用 list[15]':'A['+i+', '+j+']   →   '+m+' × '+(m+1)+' / 2 + '+n+'   →   list['+addr+']','legend');
  return [g,stats(['原数组',25],['压缩长度',16-t],['下标',addr,true])];
 },[['上三角',([,,t])=>[1,3,t]],['镜像',([i,j,t])=>[j,i,t]],['主对角线',([,,t])=>[4,4,t]]]);
};
experiments.stExamRotate=c=>{
 const names=['LL','RR','LR','RL'],alg=['AVL','红黑树','伸展树','半伸展'];
 diagram(c,'祖父、父与当前结点调整前后的位置及中序关系',284,[['路径',0,3,0,1,j=>names[j]],['规则',0,3,0,1,j=>alg[j]]],(j,t)=>{
  const straight=j<2,s=j%2?1:-1,zig=t===2&&straight,mid=straight?1:2,up=zig?2:mid;
  let letters=t>=2?'zyx':'abc';
  const a=[[109-50*s,65],[109+7*s,142],[109+(straight?61:-22)*s,219]];
  const b=zig?[[342-56*s,219],[342,142],[342+56*s,65]]:[[342-63*s,166],middle(),middle()];
  function middle(){return [342,65]}
  if(!zig)b[3-mid]=[342+63*s,166];
  let g=text(111,24,'调整前  ·  '+names[j],'legend')+text(344,24,alg[t]+'  ·  调整后','legend')+stArrow(206,131,250,131);
  g+=stTreeEdge(a[0],a[1])+stTreeEdge(a[1],a[2]);
  for(let i=0;i<3;i++)if(i!==up)g+=stTreeEdge(zig?b[i+1]:b[up],b[i]);
  for(const [points,root] of [[a,0],[b,up]])for(let i=0;i<3;i++){
   const p=points[i],l=letters[i];
   if(t===1)g+=dot(...p,21,i===root?'#354846':'#ac5947')+text(p[0],p[1]+5,l,'legend','middle','style="fill:white"');
   else g+=stNode(p,l,[sky,leaf,blush][i],i===2?clay:'',20);
  }
  const seq=[0,1,2].sort((k,l)=>a[k][0]-a[l][0]).map(v=>letters[v]);
  g+=text(230,270,'中序   '+seq.join('   ·   '),'legend');
  return [g,stats(['局部根',letters[up]],['旋转次数',straight&&!zig?1:2,true],['顺序',straight?zig?'y ↑  x ↑':letters[1]+' ↑':letters[2]+' ↑ ↑'])];
 },names.map((v,i)=>[v,([,t])=>[i,t]]));
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
