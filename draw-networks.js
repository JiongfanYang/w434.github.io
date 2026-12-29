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
// Network diagrams. Each control updates the same protocol trace and its measurements.
const ntBg='#fff9ee',ntBlue='#4b8191',ntPale='#a4b5ae50',ntRose='#e9b5aa',ntDark='#923f2e',ntCream='#f6e2b6',ntDash='stroke-dasharray="5 5"';
const ntF=(x,d=3)=>fmt(x,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
const ntTop=(s,y=20)=>text(230,y,s,'legend');
const ntKey=(x,y,s,c)=>dot(x,y-5,5.8,c)+text(x+12,y,s,'','start');
const ntLink=(a,b,...s)=>seg(...a,...b,...s);
const ntArrow=(a,b,c=clay,w=2.2,style='')=>{
 let u=Math.atan2(b[1]-a[1],b[0]-a[0]),h=Math.min(9,.44*Math.hypot(b[1]-a[1],b[0]-a[0]));
 return ntLink(a,b,c,w,style)+[-.53,.53].map(t=>seg(...b,b[0]-h*Math.cos(u+t),b[1]-h*Math.sin(u+t),c,w)).join('');
};
const ntDot=(p,c=ink,r=5.4)=>dot(...p,r,c,'stroke="'+ntBg+'" stroke-width="1.4"');
const ntRing=(cx,cy,r,n,i)=>[cx+r*Math.sin(2*Math.PI*i/n),cy-r*Math.cos(2*Math.PI*i/n)];
const ntBox=(x,y,w,h,s,fill=leaf,cl='')=>rect(x,y,w,h,fill,5)+text(x+w/2,y+h/2+5,s,cl);
const ntBtn=(items,i=0)=>items.map((label,j)=>[label,v=>v.map((a,k)=>i===k?j:a)]);
const ntSel=(label,opts,x=0)=>[label,0,opts.length-1,x,1,v=>opts[v]];
const ntOne=(label,v)=>[label,()=>v];
function ntLimit(c,index,limit){
 const el=c.querySelectorAll('input')[index],previous=+el.max,atEnd=+el.value===previous;
 if(previous===limit)return;
 el.max=limit;
 if(atEnd&&el.getAttribute('aria-label')!=='丢包位置'&&el.getAttribute('aria-label')!=='发送窗 N')el.value=limit;
 el.nextElementSibling.textContent=el.value
}
const ntPalette=[leaf,sky,blush,ntCream,ntRose,'#cec5d3','#aecbaf','#92bec2'];
const ntStroke=(p,c=ink,w=2.5,style='')=>p.length?path('M'+p.map(q=>q.join(' ')).join('L'),c,w,style):'';
function ntTime(c,i=0,period=5400){
 const z=c._graph,input=z.inputs[i],b=document.createElement('button'),box=c.querySelector('.buttons')||c.querySelector('.controls').appendChild(document.createElement('div'));
 box.className='buttons';b.type='button';b.textContent='播放';b.setAttribute('aria-label','播放或暂停过程');box.appendChild(b);
 let id=0;
 function stop(){cancelAnimationFrame(id);id=0;b.textContent='播放';c.querySelector('.results').setAttribute('aria-live','polite')}
 c.addEventListener('input',stop);
 c.addEventListener('click',e=>{if(e.target!==b)stop()});
 b.onclick=()=>{
  if(id){stop();return}
  const lo=+input.min,hi=+input.max,start=+input.value>=hi?lo:+input.value,epoch=performance.now()-period*(start-lo)/(hi-lo);
  b.textContent='暂停';c.querySelector('.results').setAttribute('aria-live','off');
  function frame(now){
   if(!c.isConnected||document.hidden||!c.getClientRects().length){stop();return}
   const t=clip((now-epoch)/period,0,1),v=lo+Math.floor((hi-lo)*t+.00001);
   if(+input.value!==v){input.value=v;z.redraw()}
   if(t===1)stop();else id=requestAnimationFrame(frame)
  }
  id=requestAnimationFrame(frame)
 };
}
experiments.netISP=c=>{
 diagram(c,'两两互联与两个相连的上级 ISP，比较每增加一个接入网的链路开销',256,[['接入 ISP',4,16,10]],n=>{
  let g=text(112,22,'两两直连','legend')+text(345,22,'分级接入','legend')+seg(230,40,230,222,ntPale);
  let a=N(n,i=>ntRing(112,136,86,n,i)),b=N(n,i=>ntRing(345,136,86,n,i+.5));
  const mid=[[376,136],[314,136]];
  for(let i=0;i<n;i++){
   for(let j=0;j<i;j++)g+=ntLink(a[i],a[j],j===0?clay:'#82999a99',j===0?1.9:1.1);
   g+=ntLink(b[i],mid[i<n/2?0:1],i===0?clay:ntBlue,i===0?2.7:1.7)
  }
  g+=ntLink(...mid,ink,3.5)+mid.map(pt=>ntDot(pt,ink,10)).join('');
  g+=[a,b].map(z=>z.map((pt,i)=>ntDot(pt,i?ntBlue:clay,i?6:9)).join('')).join('');
  g+=text(112,250,'新增 '+(n-1)+' 条链路','accent')+text(345,250,'新增 1 条链路','accent');
  return [g,stats(['直连链路',n*(n-1)/2],['分级链路',n+1,1],['上级 ISP',2])]
 });
};
experiments.netStore=c=>{
 diagram(c,'每个分组完整到达后再进入下一跳，不同分组并行占用多条链路',278,[['链路 H',1,5,3],['分组 P',1,8,5],['包长（kbit）',1,16,8],['速率（Mbit/s）',1,16,4]],(h,p,l,r)=>{
  const t=h+p-1,w=361/t;let g=ntTop('Store-and-Forward   ·   每格 '+ntF(l/r)+' ms');
  for(let j=0;j<h;j++){
   const y=44+j*39;
   g+=text(8,y+20,'链路 '+(j+1),'','start')+rect(75,y,361,30,ntPale);
   for(let i=0;i<p;i++)g+=ntBox(75+(j+i)*w+1,y,w-2,30,i+1,ntPalette[i])
  }
  const stop=44+(h-1)*39+32;
  g+=ntArrow([74,stop+6],[445,stop+6],ink,1.5)+text(75,stop+27,'0')+text(435,stop+27,ntF(t*l/r)+' ms','accent','end');
  if(h<5)g+=ntTop('共 '+p+' 个包    ·    '+t+' 个发送时隙',268);
  return [g,stats(['首包到达 ms',ntF(h*l/r)],['流水线 ms',ntF(t*l/r),1],['逐包串行 ms',ntF(h*p*l/r)])]
 });
};
const ntArrivals=a=>[1,2,1,a,a,1,0,1,3,2,a,2,1,0,0,0];
experiments.netQueue=c=>{
 diagram(c,'十六个时隙中的到达量、服务后积压和队满时的丢包数',281,[['突发包数',1,12,9],['每格服务 s',1,6,3],['容量 B',2,16,8]],(a,s,b)=>{
  let arr=ntArrivals(a),q=0,lost=0,g=ntKey(36,22,'到达',ntBlue)+ntKey(161,22,'积压',ink)+ntKey(302,22,'丢弃',clay);
  g+=grid(38,44,400,184,25,46);
  for(let i=0;i<=4;i++)g+=text(27,233-46*i,4*i,'','end');
  g+=seg(38,228-11.5*b,438,228-11.5*b,clay,1.8,ntDash);
  arr.forEach((v,i)=>{
   let x=40+25*i,d=Math.max(0,q+v-b);lost+=d;q=Math.max(0,Math.min(q+v,b)-s);
   for(let [j,h,color] of [[0,v,ntBlue],[1,q,ink],[2,d,clay]])g+=rect(x+j*7,228-h*11.5,6,h*11.5,color,1);
   if(i%2)g+=text(x+9,249,i+1)
  });
  g+=text(235,274,'时隙    ·    虚线为队列容量 B');
  return [g,stats(['到达',sum(arr)],['已发',sum(arr)-q-lost],['末尾积压',q],['丢弃',lost,1])]
 },[ntOne('短时突发',[9,3,8]),ntOne('放大缓存',[9,3,16]),ntOne('持续积压',[10,1,14])]);
};
experiments.netWeb=c=>{
 diagram(c,'HTTP 非持久连接、持久连接串行与流水线所需的请求往返时间，忽略对象发送时长',271,[['附加对象 m',1,8,2],['RTT（ms）',10,180,60,5]],(m,t)=>{
  let g=ntKey(31,20,'握手',sky)+ntKey(152,20,'HTML',blush)+ntKey(277,20,'附加对象',leaf);
  const total=2*(m+1),w=402/total,steps=[N(total,j=>j%2?j===1?'H':String((j+1)/2-1):'S'),['S','H',...N(m,j=>String(j+1))],['S','H','×'+m]];
  steps.forEach((a,i)=>{
   const y=60+i*72;
   g+=text(29,y-7,['HTTP/1.0    非持久','HTTP/1.1    持久串行','HTTP/1.1    流水线'][i],'legend','start')+text(430,y-7,a.length+' RTT','accent','end')+rect(29,y,402,34,ntPale);
   a.forEach((s,k)=>g+=ntBox(30+k*w,y,w-2,34,s,s==='H'?blush:s==='S'?sky:leaf));
  });
  g+=text(230,263,'每一格为 1 RTT    ·    忽略 DNS、TLS 与正文传输');
  return [g,stats(['非持久 ms',total*t],['持久串行 ms',(m+2)*t],['流水线 ms',3*t,1])]
 });
};
experiments.netStreams=c=>{
 const names=['A₁','B₁','A₂','B₂','A₃','B₃'];
 diagram(c,'同样顺序的一次丢失，比较单条 TCP 字节流和两个独立 QUIC 流能交付的数据',268,[['抵达时刻',0,7,6,1,v=>v===7?'补齐':v],ntSel('迟到的块',names,2)],(t,j)=>{
  const arrived=N(6,i=>t===7||i<t&&i!==j),tcp=arrived.map((v,i)=>+arrived.slice(0,i+1).every(Boolean)),quic=arrived.map((v,i)=>+arrived.slice(0,i+1).every((x,n)=>n%2!==i%2||x));
  let g=ntKey(12,20,'可交付',leaf)+ntKey(134,20,'等缺口',blush)+ntKey(264,20,'未到达',ntPale)+ntKey(373,20,'丢失',ntRose);
  const box=(x,y,i,ok)=>ntBox(x,y,48,38,names[i],arrived[i]?(ok?leaf:blush):i===j&&t>j?ntRose:ntPale);
  for(let i=0;i<6;i++)g+=box(119+55*i,62,i,tcp[i])+box(119+109*Math.floor(i/2),134+51*(i%2),i,quic[i]);
  g+=text(9,86,'HTTP/2','legend','start')+text(9,158,'HTTP/3  A','legend','start')+text(9,210,'HTTP/3  B','legend','start')+seg(10,116,447,116,line)+ntTop(t===7?names[j]+' 已补齐':t===0?'等待发送':t-1===j?names[j]+' 丢失':names[t-1]+' 已到达',257);
  return [g,stats(['已抵达',sum(arrived.map(Number))],['TCP 交付',sum(tcp)],['QUIC 交付',sum(quic),1])]
 },[['丢失后',v=>[6,v[1]]],['补齐',v=>[7,v[1]]],['重置',v=>[0,v[1]]]]);
 ntTime(c,0,5350)
};
experiments.netDNS=c=>{
 const opts=['无缓存','已知 TLD','已知权威','答案有效'];
 diagram(c,'主机只向本地递归解析器请求一次，解析器依据已有缓存向根、顶级域和权威服务器迭代查询',352,[ntSel('缓存',opts),['进度',0,8,8]],(skip,k)=>{
  let x=[34,136,239,330,426],g='',a=[[0,1,'递归请求']];
  for(let j=2+skip;j<5;j++)a.push([1,j,'查询'],[j,1,['','','顶级域','权威','地址记录'][j]]);
  a.push([1,0,'最终回答']);ntLimit(c,1,a.length);k=+c.querySelectorAll('input')[1].value;
  x.forEach((v,i)=>{g+=text(v,24,['主机','本地 DNS','根','顶级域','权威'][i],'legend')+seg(v,38,v,316,line,1,ntDash)});
  a.forEach(([u,v,s],i)=>{
   let y=53+35*i;
   g+='<g opacity="'+(i<k?1:.25)+'">'+ntArrow([x[u],y],[x[v],y+12],v>u?ntBlue:clay,2.5)+text((x[u]+x[v])/2,y-3,s)+'</g>'
  });
  g+=ntTop(k?a[k-1][2]+'   ·   已完成 '+k+' / '+a.length+' 条消息':'开始解析',342);
  return [g,stats(['主机查询',1],['迭代次数',3-skip],['报文总数',a.length,1],['已处理',k])]
 },ntBtn(opts));
 ntTime(c,1)
};

experiments.netP2P=c=>{
 diagram(c,'文件分发的三个上传下载约束，比较服务器分发和对等分发的时间下界',270,[['接收者 N',1,80,24],['源上行',10,100,40,5],['最慢下行',2,50,10],['各端上行',0,20,4]],(n,u,d,v)=>{
  const f=800,cs=x=>Math.max(x*f/u,f/d),p=x=>Math.max(f/u,f/d,x*f/(u+x*v)),mx=cs(80)*1.04,X=x=>48+382*(x-1)/79,Y=y=>226-178*y/mx;
  let g=ntTop('文件 800 Mbit   ·   速率 Mbit/s')+grid(48,48,382,178,95.5,44.5);
  for(let [c,fn] of [[clay,cs],[ink,p]])g+=curve(80,t=>[X(1+t*79),Y(fn(1+t*79))],c,3);
  g+=seg(X(n),44,X(n),228,line,1.6,ntDash)+ntDot([X(n),Y(cs(n))],clay,7)+ntDot([X(n),Y(p(n))],ink,5);
  for(let i of [1,20,40,60,80])g+=text(X(i),247,i);
  g+=text(42,51,Math.round(mx),'','end')+text(42,231,'0','','end')+text(11,31,'秒','','start')+ntKey(188,265,'C/S',clay)+ntKey(302,265,'P2P',ink)+text(433,265,'N');
  return [g,stats(['C/S 下界 s',ntF(cs(n))],['P2P 下界 s',ntF(p(n)),1],['总上传约束 s',ntF(n*f/(u+n*v))],['最慢客户 s',ntF(f/d)])]
 },[ntOne('原始设置',[24,40,10,4]),ntOne('上传为零',[24,40,10,0]),ntOne('下行受限',[12,80,2,10])]);
};
experiments.netDHT=c=>{
 const a=['加入前','加入 7'];
 diagram(c,'顺时针选择第一个负责该 key 的节点，并观察新节点 7 接管的区间',309,[['Key',0,15,6],ntSel('拓扑',a,1)],(k,t)=>{
  let ids=t?[1,4,7,10,14]:[1,4,10,14],v=ids.find(x=>x>=k)??1,prev=ids[(ids.indexOf(v)+ids.length-1)%ids.length],at=(i,r=107)=>ntRing(230,150,r,16,i);
  let g=curve(121,x=>at(x*16),line,2)+curve(51,x=>at(4+x*3,92),gold,5,ntDash)+curve(51,x=>at(k+x*((v-k+16)%16)),clay,5);
  for(let i=0;i<16;i++){
   const yes=ids.includes(i);
   g+=ntDot(at(i),i===k?clay:i===v?gold:yes?ink:'#a0b5aa',yes?10:4)+text(...at(i,129).map((x,j)=>x+5*j),i,yes?'legend':'secondary')
  }
  g+=ntArrow(at(k,70),at(k,95),clay,3)+ntTop('key '+k+' → 节点 '+v,148)+text(230,173,'负责 ('+prev+', '+v+']')+ntKey(44,302,'Peer',ink)+ntKey(163,302,'查询',clay)+ntKey(270,302,'(4, 7] 迁移区间',gold);
  return [g,stats(['负责节点',v],['前驱',prev],['负责 key 数',(v-prev+16)%16],['本次转移',t&&k>4&&k<=7?'是':'否',1]),t]
 },ntBtn(a,1));
};
const ntHex=x=>x.toString(16).padStart(4,'0').toUpperCase();
experiments.netSum=c=>{
 diagram(c,'16 位反码运算，溢出位回到低位，最后逐位取反',296,[['字 a',0,65535,65534,1,ntHex],['字 b',0,65535,5,1,ntHex]],(a,b)=>{
  let s=a+b,cy=s>>16,lo=s&65535,q=lo+cy,h=65535-q,g=ntTop('One’s Complement    ·    高位 → 低位');
  [a,b,lo,q,h].forEach((v,i)=>{
   const y=42+i*46;
   g+=text(7,y+20,['a','+ b','低位','回卷','取反'][i],'legend','start');
   for(let j=0;j<16;j++){
    const x=v>>(15-j)&1;
    g+=ntBox(60+j*24,y,22,30,x,i===2&&j===15&&cy?ntRose:x?i===4?blush:leaf:ntPale)
   }
  });
  g+=seg(55,126,445,126,ink,1.6)+text(230,284,cy?'第 17 位为 1    ·    回到最低位加 1':'没有溢出    ·    无需额外加 1');
  return [g,stats(['普通和',ntHex(s)],['进位',cy],['反码和',ntHex(q)],['校验和',ntHex(h),1])]
 },[ntOne('原例',[65534,5]),ntOne('无进位',[128,7]),ntOne('全 1',[65535,65535])])
};
// A trace contains (direction, message, lost, optional receiver state).
function ntTrace(steps,k,l='发送端',r='接收端',y=42,h=39){
 let end=y+steps.length*h,g=text(47,21,l,'legend')+text(412,21,r,'legend')+seg(47,30,47,end,line,1.3)+seg(412,30,412,end,line,1.3);
 steps.forEach(([d,s,loss,meta],i)=>{
  let x=d>0?47:412,v=loss?288:459-x,t=y+h*i,c=d>0?ntBlue:clay;
  g+='<g opacity="'+(i<k?1:.17)+'">';
  if(!d)g+=ntBox(77,t-6,305,27,s,ntCream);
  else{
   g+=ntArrow([x,t+5],[v,t+16],c,i===k-1?3.4:2.2,loss?ntDash:'')+text(230,t+2,s,i===k-1?'legend':'');
   if(loss)g+=seg(v-5,t+11,v+5,t+21,clay,3)+seg(v+5,t+11,v-5,t+21,clay,3);
  }
  if(meta)g+=text(d===1?434:23,t+23,meta,'accent');
  g+='</g>'
 });
 return g
}
experiments.netRDT=c=>{
 let opts=['ACK 丢失','数据丢失','正常'];
 diagram(c,'停等协议 rdt 3.0 在数据丢失和 ACK 丢失时如何重新计时、判重与交付',363,[['步骤',0,7,7],ntSel('情形',opts)],(k,j)=>{
  let list=[[1,'数据 0',j===1],...(!j?[[-1,'ACK 0 丢失',1]]:[]),...(j===2?[]:[[0,'超时，重启计时器'],[1,j?'重传 0，首次交付':'重传 0，重复包']]),[-1,'ACK 0'],[1,'数据 1'],[-1,'ACK 1']];
  ntLimit(c,0,list.length);k=+c.querySelector('input').value;
  let z=list.slice(0,k),sent=z.filter(x=>x[0]===1),ack=z.filter(x=>x[0]===-1&&!x[2]).length,got=+(k>=(j===1?3:1)) + +(k>=list.length-1);
  let g=ntTrace(list,k)+ntTop('接收方等待 '+(got%2)+'    ·    上层交付 '+got+' 次',346);
  return [g,stats(['发包',sent.length],['有效 ACK',ack],['重复包',sent.filter(x=>!x[2]).length-got,1],['交付',got]),j]
 },ntBtn(opts,1));
 ntTime(c)
};
experiments.netPipe=c=>{
 diagram(c,'数据发送时间与首包确认的等待时间，比较停等和窗口传输的利用率',253,[['窗口 k',1,32,6],['分组 kbit',1,20,10],['速率 Mbit/s',1,12,5],['RTT ms',1,80,20]],(k,f,r,t)=>{
  const dt=f/r,cycle=dt+t,full=Math.ceil(1+r*t/f),u=dt/cycle,w=394*u;let g=ntTop('第一份 ACK 到达前    ·    '+ntF(cycle)+' ms');
  [1,k].forEach((n,i)=>{
   const y=59+80*i;g+=text(33,y-9,i?'流水线  k = '+k:'停等','legend','start')+rect(33,y,394,33,ntPale);
   for(let j=0;j<Math.min(full,n);j++)g+=rect(33+j*w,y,Math.min(w,394-j*w),33,j%2?ntBlue:ink,1);
   g+=text(420,y-8,ntF(100*Math.min(1,n*u),2)+'%','accent','end')
  });
  g+=ntArrow([33,193],[433,193],ink,1.8)+text(33,213,'0')+text(420,213,'ACK','','end')+ntKey(75,242,'发送数据',ink)+ntKey(278,242,'空闲等待',ntPale);
  return [g,stats(['停等 U',ntF(u,4)],['流水线 U',ntF(Math.min(1,k*u),4),1],['最小满载窗口',full],['发送 ms',ntF(dt)])]
 },[ntOne('停等',[1,10,5,20]),ntOne('约半满',[6,10,5,20]),ntOne('满载',[11,10,5,20])]);
};
experiments.netRepeat=c=>{
 const names=['首轮发送','超时重传','连续交付'];
 diagram(c,'一个窗口中丢失一包时，GBN 与 SR 接收端的缓存、确认和重传范围',324,[['窗口 N',3,10,7],['丢包位置',1,10,3],ntSel('阶段',names,1)],(n,p,t)=>{
  ntLimit(c,1,n);let j=Math.min(p,n)-1,w=395/n,g=ntTop('窗口内的第 '+(j+1)+' 个分组丢失   ·   序号从 0 开始');
  for(let r=0;r<2;r++){
   let y=61+r*120;g+=text(10,y+21,r?'SR':'GBN','legend','start')+text(56,y-9,'收到第一轮数据后','','start');
   for(let i=0;i<n;i++){
    let col=i<j?leaf:i===j?ntRose:r?sky:ntPale;
    g+=ntBox(55+i*w,y,w-3,32,i,col);
    if(t===1&&(i===j||!r&&i>j))g+=ntArrow([54+(i+.5)*w,y+36],[54+(i+.5)*w,y+56],clay,2.3);
    if(t>0)g+=ntBox(55+i*w,y+59,w-3,31,i,t===2?leaf:i===j||!r&&i>j?blush:ntPale)
   }
   g+=text(8,y+80,t===2?'交付':t?'重传':'','accent','start')
  }
  g+=ntKey(13,311,'丢失',ntRose)+ntKey(118,311,'乱序缓存',sky)+ntKey(264,311,'重传',blush)+ntKey(365,311,'交付',leaf);
  return [g,stats(['实际丢包位置',j+1],['GBN 重传',n-j],['SR 重传',1],['SR 乱序缓存',n-j-1,1]),t]
 },ntBtn(names,2));
};
experiments.netSpace=c=>{
 const names=['GBN','SR'];
 diagram(c,'确认全部丢失时，已经发出的旧窗口与接收端新窗口在取模序号空间中的交集',294,[['序号数 M',4,16,8],['发送窗 N',1,8,5],ntSel('协议',names,1)],(m,k,t)=>{
  ntLimit(c,1,Math.min(8,m));let n=Math.min(m,k),r=t?n:1,g='',at=(i,d)=>ntRing(230,142,d,m,i);
  g+=curve(120,u=>at(m*u,90),line,2);
  for(let i=0;i<m;i++){
   let old=i<n,nw=(i-n+m)%m<r;
   if(old)g+=curve(19,u=>at(i+.9*(u-.5),107),ink,5);
   if(nw)g+=curve(19,u=>at(i+.9*(u-.5),74),ntBlue,5);
   g+=ntDot(at(i,90),old&&nw?clay:old?leaf:nw?sky:ntPale,9)+text(...at(i,124).map((x,j)=>x+j*5),i)
  }
  let same=Math.max(0,n+r-m);
  g+=ntTop(same?'重叠 '+same+' 个':'无重叠',138)+text(230,162,n+' + '+r+(same?' > ':' ≤ ')+m)+ntKey(19,287,'旧发送窗',ink)+ntKey(186,287,'新接收窗',ntBlue)+ntKey(361,287,'歧义',clay);
  return [g,stats(['实际 N',n],['接收窗',r],['最小 M',n+r],['重叠',same,1]),t]
 },ntBtn(names,2));
};
experiments.netSeq=c=>{
 diagram(c,'双向确认中每个方向只为发送的字节推进本方向的序列号',230,[['A 发送字节',1,100,1],['B 发送字节',1,100,1]],(a,b)=>{
  let g=ntTrace([[1,'Seq 42     ACK 79     Len '+a],[-1,'Seq 79     ACK '+(42+a)+'     Len '+b],[1,'Seq '+(42+a)+'     ACK '+(79+b)+'     Len 0']],3,'A','B',57,54);
  return [g,stats(['A 下一序号',42+a],['B 下一序号',79+b],['纯 ACK 消耗',0,1])]
 },[ntOne('手稿原例',[1,1]),ntOne('连续字节',[24,12])])
};

experiments.netRTT=c=>{
 diagram(c,'由两个连续的 RTT 样本按旧均值计算偏差，区分估计值、下限和指数回退',284,[['首样本 ms',20,800,100,10],['次样本 ms',20,900,140,10],['连续超时',0,4,1]],(a,b,k)=>{
  const v=a*.375+Math.abs(a-b)*.25,s=a*.875+b*.125,rto=s+Math.max(1,4*v),base=Math.max(1000,rto),mx=base*1.02;
  let g=ntTop('往返时间平滑    ·    单位 ms');
  [[a,'S₁'],[b,'r₂'],[s,'S₂'],[rto,'S₂ + 4V₂'],[base,'RTO']].forEach(([v,name],i)=>{
   let w=v*276/mx,y=40+40*i;
   g+=text(78,y+18,name,'','end')+rect(87,y,276,25,ntPale)+rect(87,y,w,25,[sky,blush,ink,ntBlue,clay][i])+text(449,y+18,ntF(v),'','end')
  });
  g+=ntTop('超时 '+k+' 次   ·   '+ntF(base)+' × '+2**k+' = '+ntF(base*2**k)+' ms',267);
  return [g,stats(['S₂',ntF(s)],['V₂',ntF(v)],['公式值',ntF(rto)],['回退后',ntF(base*2**k),1])]
 },[ntOne('手稿公式',[100,140,0]),ntOne('RTT 突增',[100,870,1]),ntOne('两次超时',[140,140,2])]);
};
experiments.netFast=c=>{
 diagram(c,'快速重传与累计 ACK，三次重复 ACK 对应后续三个不同的乱序段',407,[['时序',0,10,10]],t=>{
  let steps=[[-1,'ACK 101    初始确认'],[1,'Seq 101    缺失',1]];
  for(let j=1;j<=3;j++)steps.push([1,'Seq '+(101+100*j)+'    乱序到达'],[-1,'ACK 101    重复 '+j]);
  steps.push([1,'Seq 101    快速重传'],[-1,'ACK 501    缺口已补齐']);
  let num=t<3?0:Math.min(3,Math.floor((t-2)/2));
  let g=ntTrace(steps,t,'发送端','接收端',41,35)+ntTop(['累计确认','等待数据','首次发送丢失','缓存 201–300','第 1 个重复 ACK','再缓存 301–400','第 2 个重复 ACK','再缓存 401–500','触发快速重传','一次交付 400 字节','累计确认至 500'][t],399);
  return [g,stats(['重复 ACK',num],['乱序缓存 B',t>=9?0:Math.max(0,Math.floor((t-1)/2)*100)],['接收端期待',t>=9?501:101,1])]
 },[ntOne('首个缺口',[2]),ntOne('三次重复',[8]),ntOne('补齐',[10])]);
 ntTime(c,0,7800)
};
experiments.netOpen=c=>{
 const opts=['建立','关闭'];
 diagram(c,'建立连接的三次握手和主动关闭的四次挥手，区分纯确认与 SYN、FIN 的序号消耗',323,[ntSel('过程',opts,1),['序号 x',1,998,42],['序号 y',1,998,79],['步骤',0,4,4]],(p,x,y,k)=>{
  const a=p?[[1,'FIN    Seq '+x],[-1,'ACK    Ack '+(x+1)],[-1,'FIN    Seq '+y],[1,'ACK    Ack '+(y+1)]]:[[1,'SYN    Seq '+x],[-1,'SYN + ACK    Seq '+y+'    Ack '+(x+1)],[1,'ACK    Seq '+(x+1)+'    Ack '+(y+1)]];
  ntLimit(c,3,a.length);k=+c.querySelectorAll('input')[3].value;
  let left=(p?['ESTABLISHED','FIN-WAIT-1','FIN-WAIT-2','FIN-WAIT-2','TIME-WAIT']:['CLOSED','SYN-SENT','ESTABLISHED','ESTABLISHED'])[k],right=(p?['ESTABLISHED','CLOSE-WAIT','CLOSE-WAIT','LAST-ACK','CLOSED']:['LISTEN','SYN-RECEIVED','SYN-RECEIVED','ESTABLISHED'])[k];
  let g=ntTrace(a,k,'A','B',50,48)+ntBox(7,260,204,40,left,leaf)+ntBox(250,260,204,40,right,blush);
  g+=text(230,319,'每步按该段到达并处理后的状态表示');
  return [g,stats(['已处理',k],['A 下一序号',x+(k>=1)],['B 下一序号',y+(k>=(p?3:2)),1]),p]
 },ntBtn(opts));
 ntTime(c,3);
};
experiments.netSWS=c=>{
 diagram(c,'从零窗口开始逐次读取接收缓存，比较每次通告和 Clark 门限通告的更新次数',276,[['每次取出 B',10,200,50,10],['读取次数',1,10,8],['MSS（B）',100,1000,400,50]],(b,n,m)=>{
  const step=Math.min(m,1000),dt=Math.ceil(step/b);
  let g=ntTop('接收缓存 2000 B   ·   从满缓存开始')+text(20,55,'应用每次取出 '+b+' 字节','','start');
  for(let i=1;i<=10;i++){
   let x=29+(i-1)*41.6,t=i<=n;
   g+=rect(x,74,38,27,t?sky:ntPale)+text(x+19,93,i);
   if(t)g+=ntArrow([x+19,106],[x+19,134],ntBlue,2);
   if(t&&i%dt===0)g+=ntArrow([x+19,177],[x+19,209],clay,2.5)
  }
  g+=text(28,157,'每次通告    ·    '+n+' 次更新','','start')+seg(25,167,438,167,line,1)+text(28,232,'Clark    ·    自上次更新至少腾出 '+step+' B','','start')+text(230,267,'接收方暂未收到新的数据');
  return [g,stats(['已腾出 B',n*b],['门限 B',step],['Clark 更新',Math.floor(n/dt),1],['通告窗口 B',Math.floor(n/dt)*dt*b])]
 },[ntOne('小步读取',[50,8,400]),ntOne('多次更新',[200,10,600])])
};
experiments.netReno=c=>{
 const kinds=['Reno · 重复 ACK','Tahoe · 重复 ACK','超时'];
 diagram(c,'丢包窗口和随后的拥塞避免、慢启动，区分 Reno 的临时窗口膨胀和确认后的回落',307,[ntSel('事件',kinds),['丢包窗口',8,32,20,2],['额外重复 ACK',0,4,1]],(mode,w,d)=>{
  const qq=c.querySelectorAll("input")[2];qq.disabled=!!mode;qq.closest("label").style.opacity=mode?".54":"1";const s=w/2,v=mode?1:s+3+d,a=[w,v,mode?2:s];
  for(let j=0;j<8;j++)a.push(a.at(-1)<s?Math.min(s,2*a.at(-1)):a.at(-1)+1);
  const m=Math.max(...a)+2,x=i=>44+38*i,y=t=>242-t*188/m;
  let g=ntTop(kinds[mode]+'    ·    cwnd / MSS')+grid(44,54,380,188,38,47)+seg(41,y(s),429,y(s),clay,1.6,ntDash)+ntStroke(a.map((v,i)=>[x(i),y(v)]),ink,2.8);
  a.forEach((v,i)=>g+=ntDot([x(i),y(v)],i===1?clay:ink,5)+text(x(i),y(v)-11,v,i===1?'accent':''));
  g+=text(43,267,'丢包')+text(102,267,'反应')+text(218,267,'→ 后续确认与 RTT →','','start')+ntKey(60,298,'cwnd',ink)+ntKey(214,298,'ssthresh = '+s,clay);
  return [g,stats(['阈值',s],['反应窗口',v,1],['新确认后',a[2]],['末轮窗口',a.at(-1)]),mode]
 },ntBtn(kinds));
};
experiments.netFair=c=>{
 diagram(c,'共享容量为 100 的两条连接，AIMD 轨迹在效率线和公平线之间逐渐收敛',346,[['初始 x₁',5,95,15],['回退次数',0,9,4],['保留系数 b',.25,.85,.5,.05]],(a,k,b)=>{
  const pos=(x,y)=>[72+x*2.78,303-2.65*y];let u=a,v=100-a;
  let g=grid(72,38,278,265,55.6,53)+ntArrow([72,303],[369,303],ink,1.7)+ntArrow([72,303],[72,24],ink,1.7)+text(380,309,'x₁','legend')+text(57,23,'x₂','legend')+ntLink(pos(0,100),pos(100,0),ntBlue,2.25)+ntLink(pos(0,0),pos(100,100),ink,2.3,ntDash)+text(359,35,'x₁ = x₂','legend','start')+text(211,23,'x₁ + x₂ = 100','legend');
  for(let t of [0,25,50,75,100])g+=text(pos(t,0)[0],323,t)+text(62,pos(0,t)[1]+5,t,'','end');
  g+=ntDot(pos(u,v),gold,6);
  for(let i=0;i<k;i++){
   let old=pos(u,v);u*=b;v*=b;let low=pos(u,v),d=(100-u-v)/2;u+=d;v+=d;
   g+=ntArrow(old,low,clay,2)+ntArrow(low,pos(u,v),ink,2)+ntDot(low,clay,3.4);
  }
  g+=ntDot(pos(u,v),ntBlue,6.7)+ntKey(374,122,'乘性减',clay)+ntKey(374,153,'加性增',ink)+ntKey(374,184,'终点',ntBlue);
  return [g,stats(['x₁',ntF(u)],['x₂',ntF(v)],['绝对差',ntF(Math.abs(v-u)),1])]
 },[ntOne('初态',[15,0,.5]),ntOne('一次回退',[15,1,.5]),ntOne('趋近公平',[15,7,.5])]);
 ntTime(c,1)
};
experiments.netCubic=c=>{
 diagram(c,'CUBIC 窗口从旧峰值的七成附近恢复，在 K 处斜率为零然后继续向上试探',291,[['峰值 W',20,160,80,5],['保留率 β',.5,.9,.7,.05],['时间（s）',0,9,4,.1]],(w,b,t)=>{
  const k=Math.cbrt(w*(1-b)/.4),f=v=>w+.4*(v-k)**3,X=v=>51+384*v/9,Y=v=>231-(v-b*w)*176/(f(9)-b*w);
  let g=ntTop('W(t) = 0.4 (t − K)³ + Wₘₐₓ')+grid(51,55,384,176,64,44)+seg(52,Y(w),435,Y(w),clay,1.8,ntDash)+seg(X(k),55,X(k),233,line,1.6,ntDash)+curve(160,u=>[X(9*u),Y(f(9*u))],ink,3.4)+ntDot([X(k),Y(w)],clay,6)+ntDot([X(t),Y(f(t))],ntBlue,7)+text(44,Math.min(Y(w)+5,213),w,'accent','end')+text(44,237,ntF(b*w,1),'','end');
  if(Y(w)>208)g+=seg(46,211,51,Y(w),clay,1);
  for(let i=0;i<=9;i+=3)g+=text(X(i),254,i);
  g+=ntKey(58,284,'旧峰值 t = K',clay)+ntKey(268,284,'当前窗口',ntBlue);
  return [g,stats(['K 秒',ntF(k)],['当前段数',ntF(f(t)),1],['斜率',ntF(1.2*(t-k)**2)])]
 },[['丢包后',v=>[v[0],v[1],0]],['峰值附近',v=>[v[0],v[1],Math.cbrt(v[0]*(1-v[1])/.4)]],['继续探测',v=>[v[0],v[1],8]]]);
};
experiments.netECN=c=>{
 diagram(c,'DCTCP 按标记的字节比例估计拥塞程度，减少窗口的幅度随标记比例改变',266,[['标记段数',0,20,6],['上次 α',0,1,.25,.05],['增益 g',.05,1,.25,.05]],(v,a,g)=>{
  const f=v/20,alpha=(1-g)*a+g*f,w=v?100*(1-alpha/2):100;
  let p=ntTop('20 个等长段   ·   拥塞标记与窗口调整');
  for(let i=0;i<20;i++)p+=rect(35+i*19.7,46,17,33,i<v?clay:sky);
  p+=ntKey(48,106,'CE 标记',clay)+ntKey(243,106,'未标记',sky);
  [100,w].forEach((x,i)=>p+=text(29,158+i*49,i?'调整后':'原窗口','','start')+rect(100,138+i*49,327,27,ntPale)+rect(100,138+i*49,x*3.27,27,i?ink:ntBlue));
  p+=text(230,253,v?'收到标记，按 α′ / 2 减少':'本轮无标记，不触发拥塞缩减');
  return [p,stats(['F',ntF(f)],['α′',ntF(alpha,4)],['调整后 MSS',ntF(w),1])]
 });
};
experiments.netBDP=c=>{
 diagram(c,'固定往返传播时间时，在途量超过带宽时延积以后的排队和有效吞吐量',275,[['带宽 Mbps',10,100,60,10],['最小 RTT ms',10,100,40,5],['在途量 kbit',0,12000,3800,100]],(r,t,a)=>{
  let cap=r*t,q=Math.max(0,a-cap),rate=Math.min(a/t,r),m=Math.max(1,cap,a),w=408/m;
  let g=ntTop('带宽时延积与瓶颈排队')+text(26,56,'在途数据    ·    '+a+' kbit','','start')+rect(26,68,408,44,ntPale)+rect(26,68,w*Math.min(a,cap),44,sky)+rect(26+w*cap,68,q*w,44,blush)+seg(26+w*cap,60,26+w*cap,119,ink,2.3,ntDash)+ntKey(35,143,'传播与发送',sky)+ntKey(232,143,'积压',blush)+text(26,185,'吞吐量    ·    '+ntF(rate)+' / '+r+' Mbps','','start')+rect(26,197,408,32,ntPale)+rect(26,197,408*rate/r,32,ink)+ntTop(q?'额外在途量形成队列':a===cap?'管道刚好充满':'仍有可用容量',259);
  return [g,stats(['BDP kbit',cap],['积压 kbit',q],['排队 ms',ntF(q/r),1],['吞吐 Mbps',ntF(rate)])]
 },[['不足',v=>[60,40,1400]],['充满',()=>[60,40,2400]],['积压',()=>[60,40,3800]]]);
};

experiments.netFrag=c=>{
 diagram(c,'IPv4 分片表，各片长度、偏移和 MF，假设首部固定二十字节',351,[['数据报总长',400,4800,4000,10],['MTU',620,1800,1500,10]],(n,m)=>{
  const f=n-20,block=8*Math.floor((m-20)/8),s=n<=m?f:block,count=1+Math.max(0,Math.ceil((n-m)/s));
  let g=ntTop('Identification 相同    ·    偏移单位为 8 字节'),x=25;
  for(let i=0;i<count;i++){
   let l=i===count-1?f-i*s:s,y=111+25*i,w=410*l/f;
   g+=rect(x,42,Math.max(.7,w-.7),30,ntPalette[i]);
   if(w>=20)g+=text(x+w/2,62,i+1);
   x+=w;
   [i+1,l,l+20,i*s/8,i<count-1?1:0].forEach((v,k)=>g+=text([43,121,213,316,411][k],y+12,v,k===3?'accent':''))
  }
  [43,121,213,316,411].forEach((x,i)=>g+=text(x,99,['分片','数据 B','总长 B','Offset','MF'][i],'legend'));
  if(count<=5){
   g+=ntBox(27,256,406,43,'原始载荷 '+f+' B    +    '+count+' × 20 B    =    '+(f+count*20)+' B',leaf);
  }
  g+=seg(12,106,448,106,line)+text(230,342,count>1?'以数据起点计偏移    ·    每片另加 20 字节':'未超过 MTU，无需分片');
  return [g,stats(['片数',count],['非末片载荷',count===1?'—':s],['末片偏移',(count-1)*s/8],['额外首部 B',20*(count-1),1])]
 },[ntOne('4000 字节',[4000,1500]),ntOne('恰好通过',[1500,1500]),ntOne('8 字节对齐',[4000,1490])])
};
const ntBits=v=>v.toString(2).padStart(8,'0');
experiments.netCIDR=c=>{
 diagram(c,'把 IPv4 最后一个八位组与子网掩码按位与，用颜色分开网络位和主机位',290,[['地址末段',0,255,1],['前缀长度',24,30,24]],(j,p)=>{
  let size=2**(32-p),mask=256-size,start=mask&j,g=ntTop('223.1.1.'+j+' / '+p+'    ·    最后 8 位');
  [j,mask,start].forEach((v,i)=>{
   let y=43+i*47;g+=text(10,y+22,['地址','掩码','网络'][i],'legend','start');
   for(let a=0;a<8;a++)g+=ntBox(70+a*40,y,36,34,ntBits(v)[a],a<p-24?leaf:blush);
   g+=text(444,y+23,v,'legend','end')
  });
  g+=ntKey(82,201,'网络位',leaf)+ntKey(261,201,'主机位',blush);
  g+=rect(28,222,404,19,ntPale)+rect(28+404*start/256,222,404*size/256,19,ink)+ntDot([28+404*(j+.5)/256,231.5],clay,6)+text(27,267,'0')+text(430,267,'255')+ntTop('子网末段   '+start+' – '+(start+size-1),267);
  return [g,stats(['掩码末段',mask],['网络末段',start,1],['广播末段',start+size-1],['普通主机数',size-2])]
 },[ntOne('原例',[1,24]),ntOne('借 2 位',[149,26]),ntOne('/30 子网',[221,30])])
};
experiments.netPrefix=c=>{
 const names=['223.1.1','223.1.0','192.0.2'];
 diagram(c,'多项匹配时选择最长匹配前缀；跨子网和默认路由',289,[ntSel('前三段',names),['地址末段',0,255,169]],(q,k)=>{
  const options=['0.0.0.0/0','223.1.0.0/23','223.1.1.0/24','223.1.1.128/25','223.1.1.160/27'],z=[true,q!==2,!q,!q&&k>=128,!q&&k>=160&&k<192],v=z.lastIndexOf(true);
  let g=ntTop('Destination    '+names[q]+'.'+k)+text(32,57,'转发表前缀','legend','start')+text(278,57,'命中')+text(388,57,'下一跳');
  options.forEach((s,i)=>{
   let y=71+38*i;
   g+=rect(20,y,420,33,i===v?blush:z[i]?leaf:ntPale)+text(34,y+22,s,'','start')+text(277,y+22,z[i]?'✓':'—')+text(388,y+22,'R'+i,i===v?'accent':'');
  });
  g+=text(230,282,'橘色行是实际采用的路由');
  return [g,stats(['命中条数',sum(z.map(Number))],['最长前缀',[0,23,24,25,27][v]],['下一跳','R'+v,1])]
 },[ntOne('聚合路由',[1,10]),ntOne('最长匹配',[0,173]),ntOne('默认路由',[2,8])]);
};
experiments.netNAT=c=>{
 const a=['A','B'],b=['出站','返回'];
 diagram(c,'两台内网主机使用同一个本地端口时，通过不同外部端口将回包分用到正确的主机',304,[ntSel('主机',a),ntSel('方向',b),['私有源端口',2000,9000,5000,100]],(j,d,p)=>{
  const inside='10.0.0.'+(j+2)+':'+p,out='203.0.113.7:'+(41001+j),server='192.0.2.8:443';
  let g=ntTop('NAPT    ·    TCP')+text(111,51,'内网端点')+text(350,51,'公网映射');
  for(let i=0;i<2;i++){
   const y=64+47*i,h=j===i;
   g+=ntBox(7,y,202,37,a[i]+'    10.0.0.'+(i+2)+':'+p,h?leaf:ntPale)+ntBox(249,y,204,37,'203.0.113.7:'+(41001+i),h?blush:ntPale);
   if(h)g+=ntArrow([d?246:212,y+18],[d?212:246,y+18],clay,2.4)
  }
  g+=seg(26,170,432,170,line)+ntTop(b[d]+'    ·    '+(d?'目的':'源')+'端点变化',196);
  for(let i of [0,1]){
   const local=i===d?inside:out,y=226+49*i;
   g+=text(19,y,i?'转换后':'转换前','secondary','start')+text(261,y,d?server+'   →   '+local:local+'   →   '+server,i?'accent':'')
  }
  return [g,stats(['本地端口',p],['外部端口',41001+j,1],['服务器端口',443]),d]
 },ntBtn(b,1))
};
const ntEdges=[[0,1,2],[0,2,6],[1,2,1],[1,3,4],[2,3,2],[2,4,6],[3,4,1]],ntLabels='ABCDE';
experiments.netPath=c=>{
 const a=['Dijkstra','Bellman–Ford'];
 diagram(c,'同一张非负权图上的 Dijkstra 与同步 Bellman–Ford 逐轮距离表',340,[ntSel('算法',a),['轮次',0,5,5],['B–C 代价',1,9,1],['D–E 代价',1,10,1]],(mode,k,b,e)=>{
  let edges=ntEdges.map(([u,v,w],i)=>[u,v,i===2?b:i===6?e:w]),d=[0,999,999,999,999],prev=N(5,()=>-1),vis=new Set();
  for(let r=0;r<k;r++){
   let z=d.slice(),t=-1;
   if(!mode){
    for(let i=0;i<5;i++)if(!vis.has(i)&&(t<0||d[i]<d[t]))t=i;
    vis.add(t);
   }
   for(let [u,v,w] of edges)for(let [i,j] of [[u,v],[v,u]])if((mode||t===i)&&z[i]+w<d[j]){prev[j]=i;d[j]=z[i]+w}
  }
  const pts=[[37,119],[163,53],[163,185],[303,53],[420,185]],p=new Set();let v=4;
  while(prev[v]>=0){p.add(prev[v]*10+v);v=prev[v]}
  let g=ntTop(a[mode]+'   ·   第 '+k+' 轮');
  for(let [u,v,w] of edges){
   let [x,y]=pts[u],[h,l]=pts[v],good=p.has(10*u+v)||p.has(10*v+u);
   g+=ntLink(pts[u],pts[v],good?clay:line,good?3.7:1.9)+dot((x+h)/2,(y+l)/2,12,ntBg)+text((x+h)/2,(y+l)/2+5,w)
  }
  pts.forEach(([x,y],i)=>{
   g+=dot(x,y,17,vis.has(i)||mode&&d[i]<999?leaf:ntPale)+text(x,y+5,ntLabels[i],'legend');
   g+=text(48+90*i,239,ntLabels[i],'legend')+ntBox(10+90*i,249,77,37,d[i]===999?'∞':d[i],vis.has(i)||mode&&d[i]<999?leaf:ntPale)
  });
  g+=ntKey(33,319,'到 E 的当前路径',clay)+ntKey(257,319,mode?'已有估计':'已确定',leaf);
  return [g,stats(...d.slice(1).map((w,i)=>['到 '+ntLabels[i+1],w===999?'∞':w,i===3])),mode]
 },ntBtn(a));
 ntTime(c,1)
};
experiments.netBGP=c=>{
 diagram(c,'同一目标前缀的两个 BGP 候选项，按先后顺序比较策略偏好、路径长度和内部代价',262,[['A 本地偏好',80,120,100,5],['A 路径长度',1,5,3],['A 域内代价',1,9,3]],(p,h,d)=>{
  let v=[p,h,d],base=[100,3,5],r=v.findIndex((x,i)=>x!==base[i]),out=r<0||(!r?p>100:v[r]<base[r])?'A':'B',g=ntTop('同一前缀    ·    两个出口');
  g+=text(249,53,'经 A','legend')+text(376,53,'经 B','legend');
  for(let i=0;i<3;i++){
   let y=68+i*47;
   g+=text(17,y+23,['LOCAL_PREF  ↑','AS_PATH 长度  ↓','出口代价  ↓'][i],'','start')+ntBox(193,y,112,34,v[i],i===r?out==='A'?leaf:blush:ntPale)+ntBox(320,y,112,34,base[i],i===r?out==='B'?leaf:blush:ntPale)
  }
  g+=ntTop(['本地偏好较高','AS 路径更短','域内代价更低','同分，按编号'][r<0?3:r]+'   →   '+out,247);
  return [g,stats(['比较到第',r<0?4:r+1],['选中出口',out,1])]
 },[ntOne('策略优先',[110,5,9]),ntOne('路径优先',[100,2,9]),ntOne('邻近出口',[100,3,3])])
};

experiments.netBucket=c=>{
 diagram(c,'同一段突发流量下，漏桶以恒定上限排出，令牌桶允许消耗积存令牌并立即放行',339,[['每格速率',1,5,2],['桶容量',2,12,9],['突发包数',3,12,8]],(r,b,v)=>{
  let a=[0,1,0,v,4,2,0,0,1,v,0,1,0,0,0,0],q=0,token=b,drop=0,admit=0;
  let g=ntTop('相同输入   ·   等长分组')+grid(48,43,390,240,390/16,80);
  ['入流','漏桶','令牌'].forEach((x,i)=>g+=text(6,91+80*i,x,'legend','start'));
  a.forEach((x,i)=>{
   q+=x;
   drop+=Math.max(0,q-b);q=Math.min(q,b);let y=Math.min(r,q);q-=y;
   token=Math.min(b,token+r);let z=Math.min(x,token);token-=z;admit+=z;
   [x,y,z].forEach((u,j)=>{let p=60+(390/16)*i,t=123+j*80;g+=rect(p-7,t-u*5.6,14,u*5.6,[ntBlue,ink,clay][j],2);if(u)g+=text(p,t-u*5.6-2,u)});
   if(i%2)g+=text(60+(390/16)*i,304,i+1)
  });
  g+=text(230,332,'时隙    ·    后两行均为实际发送量');
  return [g,stats(['漏桶丢包',drop],['剩余队长',q],['令牌不足丢包',sum(a)-admit,1],['剩余令牌',token])]
 },[ntOne('允许突发',[2,9,8]),ntOne('小桶',[2,3,8]),ntOne('加快速率',[4,9,8])]);
};
experiments.netAccess=c=>{
 const a=['全部发送','B 空闲','仅 A 发送'];
 diagram(c,'TDMA 和 FDMA 为三个站预留相同份额，未用的时隙和频率不能自动转让',284,[ntSel('活跃站点',a,1)],t=>{
  let g=ntTop('三个站点    ·    六个时隙');
  for(let j=0;j<2;j++){
   let y=42+120*j;g+=text(4,y+45,j?'FDMA':'TDMA','legend','start');
   for(let i=0;i<6;i++){
    let x=74+62*i;
    for(let z=0;z<(j?3:1);z++){
     let p=j?z:i%3,h=j?27:81,yes=p===0||!t||t===1&&p===2;
     g+=ntBox(x,y+h*z,59,h-2,yes?'ABC'[p]:'—',yes?[sky,blush,leaf][p]:ntPale)
    }
    g+=text(x+29.5,y+101,i+1)
   }
  }
  g+=text(230,282,'横向为时间    ·    纵向为频率');
  return [g,stats(['发送站数',3-t],['使用份额',ntF((3-t)/3)],['空闲份额',ntF(t/3),1]),t]
 },ntBtn(a));
};
experiments.netAloha=c=>{
 diagram(c,'纯 ALOHA 和时隙 ALOHA 的归一化吞吐量随尝试负载变化，标出各自最优点',299,[['尝试负载 G',0,4,1,.01]],t=>{
  let X=x=>62+x*93,Y=y=>234-y*460,g=ntKey(64,23,'纯 ALOHA',clay)+ntKey(240,23,'时隙 ALOHA',ink)+grid(62,50,372,184,46.5,46);
  g+=seg(X(t),50,X(t),234,line,1.7,ntDash);
  for(let i=0;i<=4;i++)g+=text(X(i),256,i)+text(49,Y(i/10)+5,ntF(i/10),'','end');
  for(const k of [2,1]){
   const f=x=>x*Math.exp(-k*x),c=k===2?clay:ink;
   g+=curve(201,h=>[X(h*4),Y(f(h*4))],c,3)+dot(X(1/k),Y(f(1/k)),8,'none','stroke="'+c+'" stroke-width="1.6"')+ntDot([X(t),Y(f(t))],c,5.7)
  }
  g+=ntTop('尝试负载 G    ·    空心圆标出峰值',289);
  return [g,stats(['纯 ALOHA',ntF(t*Math.exp(-2*t),5)],['时隙 ALOHA',ntF(t*Math.exp(-t),5),1])]
 },[ntOne('纯 ALOHA 峰值',[.5]),ntOne('时隙峰值',[1]),ntOne('过载',[3.5])])
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
