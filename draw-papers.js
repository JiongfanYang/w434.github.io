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
experiments.llavaMask=c=>{
 const t=['图','Q1','A11','A12','Q2','A21','A22'],loss=[2,3,5,6],x=i=>75+56*i;
 diagram(c,'两轮对话的自回归目标。每行代表一个待预测的回答 token，绿色位置用作上下文，橙色是当前目标，空白是未来 token。',286,[['预测位置',1,4,3,1,v=>t[loss[v-1]]]],v=>{
  const k=loss[v-1];
  let g=text(26,29,'目标','secondary')+t.map((a,i)=>text(x(i),29,a,i===k?'accent':'legend')).join('');
  loss.forEach((n,j)=>{
   const y=60+j*43;
   if(n===k)g+=rect(3,y-19,450,38,'#ede7dc',10);
   g+=text(26,y+6,t[n],n===k?'accent':'secondary');
   g+=t.map((a,i)=>rect(x(i)-23,y-14,46,28,i<n?(k===n?ink:leaf):i===n?(k===n?clay:blush):'#fffcf6',5)+(i===n?text(x(i),y+5,'●','','middle','style="fill:#fff"'):'')).join('');
  });
  g+=seg(5,124,449,124,line,1,'stroke-dasharray="4 5"')+rect(60,229,21,15,ink)+text(122,242,'上下文')+rect(186,229,21,15,clay)+text(250,242,'监督目标')+rect(310,229,21,15,'#fffcf6',3,'stroke="#c4c4b4"')+text(373,242,'不可见');
  g+=text(229,276,'p( '+t[k]+'  |  '+t.slice(0,k).join(' , ')+' )','legend');
  return [g,stats(['轮次',k<4?'1':'2'],['已知位置',String(k)],['当前标签',t[k],true])];
 },[['首轮开头',()=>[1]],['第二轮开头',()=>[3]],['最后一个词',()=>[4]]])
};

experiments.guidanceLogits=c=>{
 diagram(c,'固定四个候选视觉编码的条件和无条件分数，左侧为引导后的 logits，右侧为温度一时对应的 softmax 概率。',244,[['引导强度 s',0,9,5,.1]],s=>{
  const u=[.75,.4,.1,-.45],cond=[.61,.71,.22,-.6],logit=u.map((n,i)=>n+s*(cond[i]-n)),z=logit.map(l=>Math.exp(l)),p=z.map(t=>t/sum(z)),H=-sum(p.map(t=>t*Math.log(t)));
  let g=text(26,26,'ID','legend')+text(139,26,'引导分数','legend')+text(350,26,'采样概率','accent')+seg(123,42,123,228)+seg(276,42,276,228);
  logit.forEach((d,i)=>{
   const y=62+46*i,k=d*25;
   g+=text(26,y+5,'ABCD'[i])+rect(123+Math.min(0,k),y-11,Math.abs(k),22,d<0?sky:leaf)+text(123+k+(d<0?-5:5),y+5,fmt(d),'secondary',d<0?'end':'start');
   g+=rect(276,y-11,112*p[i],22,p[i]===Math.max(...p)?clay:blush)+text(445,y+5,fmt(100*p[i],1)+'%','accent','end');
  });
  return [g,stats(['最高概率','ABCD'[p.indexOf(Math.max(...p))]],['B 与 A 的分差',fmt(logit[1]-logit[0],3)],['熵 / nat',fmt(H,3),true])];
 },[['无条件',()=>[0]],['条件分布',()=>[1]],['论文默认值',()=>[5]]])
};

experiments.vpitGrid=c=>{
 const count=['0.2M','0.5M','1M','2M','3M','4M'],qa=['1M','4M','7M'];
 const a=[
  [[46.4,28.3,15.2],[48.2,28.1,15.9],[49.1,27.3,16.5],[49.9,23.1,17.8],[51.1,21.1,21.1],[51.4,18.4,22.3]],
  [[53.8,21.4,20.5],[53.3,16.0,24.8],[54.2,16.0,24.8],[53.8,15.6,24.7],[54.3,16.1,24.8],[54.4,15.3,25.5]],
  [[55.8,18.2,22.3],[55.6,15.2,25.5],[55.8,14.5,26.6],[55.4,14.8,27.1],[55.6,14.2,27.5],[56.2,14.9,26.3]]
 ];
 let m=0;
 diagram(c,'MetaMorph 论文表 6。横向增加 VQA，纵向增加生成样本。色块越深，当前指标越好。红框标出当前组合。',321,[['VQA 规模',1,3,3,1,v=>qa[v-1]],['生成规模',1,6,1,1,v=>count[v-1]]],(i,j)=>{
  const vs=a.flat().map(b=>b[m]),lo=Math.min(...vs),hi=Math.max(...vs);
  let g=text(253,24,'VQA 数据量','legend')+text(45,58,'生成量','secondary');
  a.forEach((col,x)=>{
   const X=88+x*118;
   g+=text(X+53,58,qa[x],'legend');
   col.forEach((r,y)=>{
    const Y=71+y*40,s=r[m],t=(s-lo)/(hi-lo),p=m===1?1-t:t;
    if(!x)g+=text(44,Y+21,count[y],'secondary');
    g+=rect(X,Y,106,31,ink,5,'fill-opacity="'+(.07+p*.87)+'"')+text(X+53,Y+21,fmt(s,1),'','middle','style="fill:'+(p>.59?'white':'#172e2b')+'"');
    if(i===x+1&&j===y+1)g+=rect(X-3,Y-3,112,37,'none',7,'stroke="'+clay+'" stroke-width="2.5"');
   });
  });
  const cur=a[i-1][j-1];
  return [g,stats(['VQA ↑',fmt(cur[0],1),!m],['FID ↓',fmt(cur[1],1),m===1],['CLIP ↑',fmt(cur[2],1),m===2]),m];
 },['VQA ↑','FID ↓','CLIP ↑'].map((l,i)=>[l,()=>{m=i}]));
};

experiments.idBalance=c=>{
 const sets=[[0,1],[.734,.903],[.949,.898],[.851,.998]],labels=['原始 LLaVA','短描述','Yo’LLaVA','五图 GPT-4V'];
 let k=2;
 diagram(c,'给定固定正例和负例识别率，对比正例在测试集中占比变化时的普通准确率、平衡准确率。',274,[['正例占比',.5,99.5,2.5,.5,t=>fmt(t,1)+'%']],t=>{
  const [a,b]=sets[k],f=x=>a*x+b*(1-x),p=t/100,bal=(a+b)*.5,X=x=>49+382*x,Y=y=>224-172*y;
  let g=text(128,26,'普通准确率','legend')+text(331,26,'平衡准确率','accent')+grid(49,52,382,172,95.5,43);
  for(let x of [0,.25,.5,.75,1])g+=text(X(x),247,100*x+'%','secondary');
  for(let y of [0,.5,1])g+=text(42,Y(y)+5,100*y+'%','secondary','end');
  g+=seg(X(0),Y(bal),X(1),Y(bal),clay,2.4,'stroke-dasharray="5 4"')+seg(X(0),Y(b),X(1),Y(a),ink,2.6)+seg(X(p),Y(0),X(p),Y(1),line,1.5)+dot(X(p),Y(bal),6,clay)+dot(X(p),Y(f(p)),5,ink)+text(237,267,'测试集正例占比','secondary');
  return [g,stats(['TPR',fmt(a,3)],['TNR',fmt(b,3)],['普通',fmt(f(p),4)],['平衡',fmt(bal,4),true]),k];
 },labels.map((l,n)=>[l,()=>{k=n}]));
};

experiments.conceptWeight=c=>{
 const q=[[1.5,.3,.1,.6,.75],[.15,1.35,.4,.45,.4],[.25,.2,1.7,.1,-.16]],labels=['主体','场景','动作','背景','概念'];
 diagram(c,'四个图像位置和一个新增概念位置。调节概念键的相对范数，观察三个查询的 softmax 注意力以及概念列的平方和。',250,[['概念键相对范数',.25,8,4,.25]],s=>{
  const a=q.map(row=>{const z=row.map((x,i)=>Math.exp(x*(i===4?s:1)));return z.map(t=>t/sum(z))});
  let g=labels.map((t,i)=>text(95+78*i,26,t,i===4?'accent':'legend')).join('');
  a.forEach((row,i)=>{
   const y=44+63*i;
   g+=text(30,y+30,'Q'+(i+1),'legend');
   row.forEach((v,j)=>{const x=95+78*j;
    g+=rect(x-35,y,70,51,j===4?clay:ink,6,'fill-opacity="'+(.08+.92*v)+'"')+text(x,y+30,fmt(v,3),'','middle','style="fill:'+(v>.6?'white':'#1d3434')+'"');
   });
  });
  return [g,stats(['概念列均值',fmt(avg(a.map(r=>r[4])),3)],['平方和',fmt(sum(a.map(r=>r[4]**2)),4),true])];
 },[['匹配平均范数',()=>[1]],['放大四倍',()=>[4]],['放大八倍',()=>[8]]]);
};

experiments.rsEnvelope=c=>{
 let seed=197;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const pts=N(600,()=>[rand(),rand()]);
 diagram(c,'在均匀提议密度的矩形包络中，比较落在目标密度曲线以下的样本占比',247,[['包络常数 M',2,5,2.5,.1],['提议样本',40,600,200,20]],(m,n)=>{
  const X=x=>40+387*x,Y=y=>213-37*y;
  let a=0,g=rect(40,Y(m),387,37*m,'#e8e0cf',0)+path('M40 213L427 139V213Z',ink,0,'style="fill:#c3d8c8"')+grid(40,28,387,185,96.75,37)+seg(40,213,427,213,ink)+seg(40,213,40,24,ink);
  for(const [x,u] of pts.slice(0,n)){
   const ok=m*u<=2*x;if(ok)a++;
   g+=dot(X(x),Y(m*u),2.15,ok?ink:clay,'opacity=".7"');
  }
  g+=seg(40,Y(m),427,Y(m),clay,2)+seg(40,Y(0),427,Y(2),ink,2.2)+text(40,235,'0')+text(234,235,'0.5')+text(427,235,'1')+text(27,144,'2')+text(27,33,'5')+seg(57,10,74,10,clay)+text(82,14,'M q(x)','legend','start')+rect(304,3,13,12,leaf)+seg(304,14,317,4,ink,1.8)+text(326,14,'p(x) = 2x','legend','start');
  return [g,stats(['接受',a+' / '+n,true],['经验比率',fmt(100*a/n,1)+'%'],['理论 1/M',fmt(100/m,1)+'%'])];
 });
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
