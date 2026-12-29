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
// Frequency ratios, pitch classes and rhythmic positions use independent units.
const muPaper='#fff9ed',muSand='#eed9ac',muSlate='#507d93',muFaint='#92aaa034',muRose='#dec7be',muLake='#c6d8de',muDash='stroke-dasharray="5 5"';
const muPi=Math.PI,muWave=muPi*2;
const muNum=(x,d=3)=>fmt(x,d).replace(/(\.\d*?)0+$/,'$1').replace(/\.$/,'');
const muP=(s,v)=>[s,()=>v],muSelect=(s,a,n=0)=>[s,0,a.length-1,n,1,i=>a[i]],muBtns=(a,k=0)=>a.map((s,j)=>[s,v=>v.map((x,i)=>k===i?j:x)]);
const muTop=(s,y=22)=>text(230,y,s,'legend');
const muDisc=([x,y],r=5,c=clay,b=muPaper,w=1.6)=>dot(x,y,r,c,'stroke="'+b+'" stroke-width="'+w+'"');
const muSeg=(a,b,...s)=>seg(...a,...b,...s);
const muKey=(x,y,s,c)=>dot(x,y-5,5,c)+text(x+11,y,s,'','start');
const muCell=(x,y,w,h,s,c=leaf,k='',r=4)=>rect(x,y,w,h,c,r)+text(x+w/2,y+h/2+5,s,k);
const muPoly=(ps,c=ink,w=2,m='',end=false)=>path('M'+ps.map(a=>a.join(',')).join('L')+(end?'Z':''),c,w,m);
const muGcd=(u,v)=>v===0?Math.abs(u):muGcd(v,u%v);
const muFrac=(x,y)=>{let h=muGcd(x,y);return x/h+(y/h===1?'':'/'+(y/h))};
const muMod=(x,n=12)=>(x%n+n)%n,muCents=r=>1200*Math.log2(r);
const muNotes='C C♯ D E♭ E F F♯ G A♭ A B♭ B'.split(' '),muNat=[0,2,4,5,7,9,11],muLetters='CDEFGAB';
const muN=x=>muNotes[muMod(x)],muName=x=>muN(x)+Math.floor(x/12);
const muSum=(v,x)=>v.map(y=>muMod(y+x));
const muCircle=(cx,cy,r,n=12,offset=0)=>(i,t=r)=>[cx+t*Math.sin(muWave*(i+offset)/n),cy-t*Math.cos(muWave*(i+offset)/n)];
function muKeys(x,y,w,h,groups=[],count=8,names=muLetters+'C'){
 let d=w/count,g='',border='stroke="'+line+'" stroke-width="1.2"';
 let col=(k,c)=>groups.find(([n])=>n===k)?.[1]||c;
 for(let i=0;i<count;i++){
  let k=muNat[i%7]+Math.floor(i/7)*12;
  g+=rect(x+i*d,y,d,h,col(k,muPaper),3,border)+text(x+(i+.5)*d,y+h-13,names[i]||'','legend');
 }
 for(let i=0;i<count-1;i++){
  let k=i%7;
  if(k===2||k===6)continue;
  g+=rect(x+(i+.7)*d,y,d*.60,h*.59,col(1+muNat[k]+Math.floor(i/7)*12,'#344c4c'),2,'stroke="'+ink+'" stroke-width="1.1"')
 }
 return g
}
function muPlay(c,index,duration=6200){
 const graph=c._graph,el=graph.inputs[index],b=document.createElement('button');
 let box=c.querySelector('.buttons')||c.querySelector('.controls').appendChild(document.createElement('div'));
 box.className='buttons';b.type='button';b.textContent='播放';b.setAttribute('aria-label','播放或暂停示意图');box.appendChild(b);
 let id=0;
 function stop(){cancelAnimationFrame(id);id=0;b.textContent='播放';c.querySelector('.results').setAttribute('aria-live','polite')}
 c.addEventListener('input',stop);
 c.addEventListener('click',e=>{if(e.target!==b)stop()});
 b.onclick=()=>{
  if(id){stop();return}
  b.textContent='暂停';c.querySelector('.results').setAttribute('aria-live','off');
  const a=+el.min,h=+el.max,start=performance.now()-duration*(+el.value===h?0:(+el.value-a)/(h-a));
  const draw=t=>{
   if(document.hidden||!c.isConnected||!c.getClientRects().length){stop();return}
   const p=clip((t-start)/duration,0,1);
   el.value=a+p*(h-a);graph.redraw();if(p<1)id=requestAnimationFrame(draw);else stop()
  };
  id=requestAnimationFrame(draw)
 }
}
experiments.muSound=c=>{
 diagram(c,'十毫秒内声压随时间变化。正弦波峰值是有效声压的根号二倍。',290,[['频率 Hz',110,990,440,10],['有效声压 μPa',20,800,400,10]],(f,p)=>{
  let X=t=>54+38*t,Y=q=>143-87*q/1200,d=1000/f;
  let g=muTop('正弦声压    ·    纵轴 μPa')+grid(54,56,380,174,38,43.5)+seg(54,143,434,143,line,1.3);
  for(let y of [-1200,-600,0,600,1200])g+=text(48,Y(y)+5,y,'','end');
  for(let t=0;t<=10;t+=2)g+=text(X(t),250,t);
  g+=text(433,278,'时间 ms','','end')+curve(550,q=>[X(10*q),Y(Math.SQRT2*p*Math.sin(muWave*10*q/d))],ink,2.65);
  for(let s of [-1,1])g+=seg(54,Y(s*p),434,Y(s*p),muSlate,1.4,muDash);
  g+=seg(54,42,X(d),42,clay,2.2)+[0,d].map(v=>seg(X(v),37,X(v),48,clay,2.1)).join('')+muKey(53,278,'一周期',clay)+muKey(191,278,'± RMS',muSlate);
  return [g,stats(['T · ms',muNum(d,5)],['峰值 μPa',muNum(p*Math.SQRT2,4)],['声压级 dB',muNum(20*Math.log10(p/20),5),1])]
 },[muP('A₃',[220,400]),muP('A₄',[440,400]),muP('A₅',[880,400]),muP('参考声压',[440,20])])
};
experiments.muKeys=c=>{
 const a=['C','C♯ / D♭','D','D♯ / E♭','E','F','F♯ / G♭','G','G♯ / A♭','A','A♯ / B♭','B','C′'];
 diagram(c,'从中央 C 开始以半音移动，黑键白键按实际音高排序，下方标记基本音级间的半音数',293,[['距中央 C',0,12,9]],j=>{
  let v=440*2**((j-9)/12),g=muTop('十二平均律    ·    '+a[j]+'    ·    '+muNum(v,3)+' Hz');
  const x=i=>25+51*i;
  g+=muKeys(25,64,408,142,[[j,blush],[0,leaf]]);
  for(let i=0;i<7;i++){
   let half=[2,6].includes(i);
   g+=seg(x(i+.5),222,x(i+1.5),222,half?clay:ink,2.1)+dot(x(i+.5),222,3,ink)+text(x(i+1),246,half?'1':'2',half?'accent':'');
   if(!half)g+=text(x(i+1),53,['C♯','D♯','','F♯','G♯','A♯'][i]);
  }
  g+=dot(x(7.5),222,3,ink)+muKey(70,281,'全音 · 2 个半音',ink)+muKey(273,281,'半音',clay);
  return [g,stats(['音名',a[j]],['频率 Hz',muNum(v,5),1],['相对 C₄',muNum(2**(j/12),6)])]
 },[muP('中央 C',[0]),muP('E',[4]),muP('F',[5]),muP('标准 A',[9]),muP('高八度',[12])])
};
function muClef(i,x,y){
 let s='';
 if(i===0){
  s=path('M-5 6 C19 6 19 -20 1 -20 C-13 -20 -14 -4 -6 -4 M-6 -4 C-15 -12 -1 -23 8 -13 C23 7 -13 15 -19 -4 C-26 -23 14 -43 6 -66 C2 -80 -7 -55 -5 -42 L6 13 Q8 30 -7 26 Q-15 24 -12 18',ink,3.6)+dot(-10,21,4.6,ink)
 }else if(i===1){
  s=path('M-15 3 C-16 -13 8 -19 10 -2 Q14 16 -18 30 Q6 16 4 -2 Q2 -16 -13 -5',ink,2.2)+dot(-11,0,5.4,ink)+dot(19,-7,2.4,ink)+dot(19,7,2.4,ink)
 }else{
  s=seg(-16,-28,-16,28,ink,6)+seg(-9,-28,-9,28,ink,2)+[-1,1].map(j=>path('M-7 0 Q-2 '+(5*j)+' 1 '+(12*j)+' C5 '+(1*j)+' 16 '+(2*j)+' 15 '+(17*j)+' C14 '+(34*j)+' -3 '+(28*j)+' -1 '+(20*j),ink,3.2)+dot(0,20*j,3.5,ink)).join('')
 }
 return '<g transform="translate('+x+' '+y+')">'+s+'</g>'
}
experiments.muClefs=c=>{
 let a=['高音','低音','中音'];
 diagram(c,'从下往上数谱线，依据各谱号定位 G4、F3 或 C4，比较中央 C 的位置。',279,[muSelect('谱表',a),['距第一线',-2,10,2]],(k,v)=>{
  let base=[30,18,24][k],p=[2,6,4][k],Y=i=>159-i*7,z=28-base;
  let letter=i=>muLetters[muMod(i,7)]+Math.floor(i/7);
  let g=muTop(a[k]+'谱表    ·    '+['G','F','C'][k]+' 谱号');
  for(let i=0;i<5;i++)g+=seg(39,Y(i*2),438,Y(i*2),p===2*i?clay:line,p===i*2?2:1.3)+text(24,Y(i*2)+5,i+1);
  g+=muClef(k,72,Y(p));
  [[154,p,ink],[264,v,clay],[375,z,muSlate]].forEach(([x,i,c],j)=>{
   if(i<=-2||i>=10)g+=seg(x-18,Y(i),x+18,Y(i),c,1.9);
   g+='<ellipse cx="'+x+'" cy="'+Y(i)+'" rx="10" ry="6.4" transform="rotate(-20 '+x+' '+Y(i)+')" fill="'+c+'"/>'+text(x,212,letter(base+i),'legend')+text(x,241,['定位音','选中音','中央 C'][j]);
  });
  g+=text(230,272,'每跨过相邻的一线或一间，音名递进一级');
  return [g,stats(['定位线',p/2+1],['选中音',letter(base+v),1],['基本音级差',base+v-28]),k]
 },muBtns(a))
};
experiments.muInterval=c=>{
 let a=['C','D♭','D','E♭','E','F','F♯','G♭','G','A♭','A','B♭','B','C′'],names=['纯一度','小二度','大二度','小三度','大三度','纯四度','增四度','减五度','纯五度','小六度','大六度','小七度','大七度','纯八度'];
 diagram(c,'从 C 计数音级与半音，比较同为六个半音的增四度和减五度',260,[muSelect('上方音',a,8)],k=>{
  let d=[1,2,2,3,3,4,4,5,5,6,6,7,7,8][k],s=k-(k>6),g=muTop('C 到 '+a[k]+'    ·    '+names[k]);
  g+=text(12,59,'音级','','start')+text(12,148,'半音','','start');
  for(let i=0;i<8;i++)g+=muCell(15+54*i,70,49,39,i===d-1?a[k]:muLetters[i%7]+(i===7?'′':''),i<d?(i===d-1?blush:leaf):muFaint);
  for(let j=0;j<=12;j++){
   let x=25+34*j;
   if(j<s)g+=seg(x,179,x+34,179,muSlate,3.1);
   g+=muDisc([x,179],j===s?9:5.3,j===s?clay:j<s?muSlate:line)+text(x,212,j);
  }
  g+=text(230,250,'音名首尾都计入度数，半音计算间隔数');
  return [g,stats(['度数',d],['半音',s],['性质',names[k],1])]
 },[muP('增四度',[6]),muP('减五度',[7]),muP('纯五度',[8])])
};

experiments.muString=c=>{
 diagram(c,'两端固定的弦，振动模态、波节和波腹随阶数变化。横轴按弦长归一，播放演示一个周期。',287,[['弦长 cm',25,100,65],['张力 N',20,240,60,5],['线密度 g/m',.5,8,1,.1],['模态 n',1,8,3],['相位 °',0,360,0]],(l,t,r,n,p)=>{
  let v=Math.sqrt(t*1000/r),f=50*v/l,X=u=>27+406*u,Y=(u,a)=>137-75*a*Math.sin(n*muPi*u),amp=Math.cos(muPi*p/180);
  let g=muTop('第 '+n+' 阶    ·    弦长 L 内有 '+n+' 个半波')+seg(26,137,433,137,line,1.3);
  for(let j of [-1,1])g+=curve(241,u=>[X(u),Y(u,j)],line,1.5,muDash);
  for(let j=0;j<n;j++){
   let x=X((j+.5)/n);
   g+=seg(x,60,x,213,muSlate,1.2,muDash)+muDisc([x,Y((j+.5)/n,amp)],5,clay);
  }
  g+=curve(241,u=>[X(u),Y(u,amp)],ink,3);
  for(let j=0;j<=n;j++)g+=muDisc([X(j/n),137],5.1,muSlate);
  g+=text(26,239,'0')+text(434,239,'L')+text(230,239,'相邻波节相距 '+muNum(l/n,2)+' cm')+muKey(44,276,'波节',muSlate)+muKey(176,276,'波腹',clay)+muKey(317,276,'瞬时位移',ink);
  return [g,stats(['波速 m/s',muNum(v,4)],['基频 Hz',muNum(f,4)],['本阶 Hz',muNum(f*n,4),1],['波节数',n+1])]
 },[muP('基音',[65,60,1,1,0]),muP('第一泛音',[65,60,1,2,0]),muP('240 N',[65,240,1,3,0]),muP('60 N',[65,60,1,3,0])]);
 muPlay(c,4,4800)
};
experiments.muPluck=c=>{
 let names=['1/6','1/5','1/4','1/3','2/5','1/2','3/5','2/3','3/4','4/5','5/6'];
 diagram(c,'三角形初位移的正弦展开。下方 12 个系数按振幅排列，改变拨弦位置时某些阶数消失。',318,[muSelect('拨弦点 a',names,5),['叠加项数',1,12,6]],(i,m)=>{
  let [t,b]=names[i].split('/').map(Number),a=t/b,X=x=>27+406*x,Y=y=>139-90*y,F=n=>2*Math.sin(n*muPi*a)/(muPi**2*n*n*a*(1-a)),v=N(12,k=>F(k+1));
  let g=muTop('三角形初位移    ·    h = 1')+seg(27,139,433,139,line,1.2)+muPoly([[27,Y(0)],[X(a),Y(1)],[433,Y(0)]],clay,2.4,muDash);
  g+=curve(240,u=>[X(u),Y(sum(v.slice(0,m).map((w,j)=>w*Math.sin(muPi*(j+1)*u))))],ink,2.5)+muDisc([X(a),Y(1)],5,clay);
  g+=muKey(73,166,'拨弦形状',clay)+muKey(253,166,'前 '+m+' 项',ink)+text(15,193,'振幅 |Aₙ|','','start')+seg(21,281,438,281,line,1.2);
  v.forEach((x,j)=>{
   let h=93*Math.abs(x),X=36+j*35;
   g+=(h>1e-8?rect(X-9,281-h,18,h,j<m?ink:sky):dot(X,281,3,clay))+text(X,306,j+1)
  });
  return [g,stats(['A₁',muNum(v[0],6)],['A₂',muNum(v[1],6)],['A₃',muNum(v[2],6)],['首个零系数阶',b,1])]
 },[muP('中点',[5,12]),muP('三分之一',[3,12]),muP('四分之一',[2,12])])
};
experiments.muPipe=c=>{
 let names=['两端开口','左端封闭'];
 diagram(c,'开管与一端闭管的空气位移和声压振幅分布，开口处位移最大而声压为零。',306,[muSelect('边界',names),['有效长 cm',20,120,65],['共振序号',1,5,1]],(m,l,j)=>{
  let n=m?2*j-1:j,a=m?n/2:n,v=343,f=v*100/l/(m?4:2),g=muTop('声速 343 m/s    ·    第 '+j+' 个共振');
  for(let i=0;i<=1;i++){
   let y=89+129*i,c=i?muSlate:ink,F=t=>Math.abs(Math.cos(muPi*(a*t+(m+i)/2)));
   g+=text(16,y-43,i?'声压幅度':'位移幅度','legend','start')+seg(29,y-32,430,y-32,line,2.2)+seg(29,y+32,430,y+32,line,2.2);
   if(m)g+=seg(29,y-33,29,y+33,line,5);
   for(let s of [-1,1])g+=curve(240,u=>[29+401*u,y+30*s*F(u)],c,2.7);
   g+=text(25,y+54,(m?'闭口':'开口')+' · '+(F(0)>.5?'波腹':'波节'),'','start')+text(435,y+54,'开口 · '+(F(1)>.5?'波腹':'波节'),'','end');
  }
  g+=text(230,301,'包络线分别表示振幅，两图纵轴单位不同');
  return [g,stats(['谐波次数',n],['波长 m',muNum(v/(n*f),5)],['基频 Hz',muNum(f,4)],['共振 Hz',muNum(n*f,4),1]),m]
 },muBtns(names))
};
experiments.muThirds=c=>{
 let a=['宫','徵','商','羽','角','变宫','变徵'];
 diagram(c,'从 81 开始交替使用三分益一和三分损一，并对照倒数关系得到相对频率。',317,[muSelect('生律次序',a,4)],k=>{
  let g=muTop(k?a[k-1]+(k%2?' × 4/3    →    ':' × 2/3    →    ')+a[k]:'宫    ·    长度基准 81');
  let v=[[81,1],[108,1],[72,1],[96,1],[64,1],[256,3],[512,9]];
  v.forEach(([x,y],i)=>{
   let cy=58+i*36,w=2.52*x/y;
   g+=text(17,cy+5,a[i],i===k?'accent':'','start')+rect(71,cy-8,w,16,i===k?blush:i<k?leaf:muFaint,3)+seg(71,cy,71+w,cy,i===k?clay:line,1.7)+muDisc([71+w,cy],5,i===k?clay:ink)+text(440,cy+5,muFrac(x,y),i===k?'legend':'','end');
  });
  g+=text(230,308,'弦长减为原来的 2/3，频率乘 3/2');
  let [x,y]=v[k],z=81*y;
  return [g,stats(['长度',muFrac(x,y)],['原频率比',muFrac(z,x)],['宫以上一八度内',muFrac(z*(z<x?2:1),x),1])]
 },[muP('宫',[0]),muP('角',[4]),muP('变宫',[5]),muP('变徵',[6])]);
 muPlay(c,0)
};
experiments.muFifths=c=>{
 let a='C G D A E B F♯ C♯ G♯ D♯ A♯ E♯ B♯'.split(' ');
 diagram(c,'沿纯五度生律并折回同一八度。上图是相对频率，下方按音分放大纯五度链相对于平均律五度的累计偏差。',323,[['五度次数 k',0,12,4]],k=>{
  let v=N(13,i=>{let r=1.5**i,q=Math.floor(Math.log2(r));return [r/(2**q),q]});
  let X=i=>46+32*i,Y=x=>163-(x-1)*112;
  let [r,q]=v[k],err=(muCents(1.5)-700)*k;
  let g=muTop('纯五度链    ·    当前音 '+a[k]);
  for(let h of [1,1.5,2])g+=text(35,Y(h)+5,h,'','end')+seg(46,Y(h),430,Y(h),line,1,muDash);
  let ps=v.map(([x],i)=>[X(i),Y(x)]);
  g+=muPoly(ps,line,1.3)+muPoly(ps.slice(0,k+1),ink,2.8);
  ps.forEach((p,i)=>g+=muDisc(p,k===i?7:4.8,k===i?clay:i<k?ink:line)+text(p[0],189,a[i],k===i?'accent':''));
  g+=text(15,229,'相对平均律的累积偏差（音分）','legend','start')+seg(34,264,426,264,line,2.2);
  for(let j=0;j<=24;j+=6)g+=seg(34+392*j/24,259,34+392*j/24,270,line,2)+text(34+392*j/24,297,j);
  g+=seg(34,264,34+392*err/24,264,clay,3.1)+muDisc([34+392*err/24,264],7,clay);
  return [g,stats(['降低八度数',q],['频率比',muNum(r,6)],['相差音分',muNum(err,5),1])]
 },[muP('纯五度',[1]),muP('大三度',[4]),muP('十二次',[12])]);
 muPlay(c,0,7800)
};
const muJustVals=[1,9/8,5/4,4/3,3/2,5/3,15/8,2];
experiments.muJust=c=>{
 const sets=['C–E–G','F–A–C′','G–B–D′','D–A','C–D / D–E'];
 diagram(c,'以 C 大调纯律比较三个大三和弦、D 到 A 的五度和两种全音。',308,[muSelect('比较',sets)],k=>{
  let g=muTop('纯律    ·    '+sets[k]),ns=[[0,2,4],[3,5,7],[4,6,8],[1,5],[0,1,2]][k],vs=ns.map(i=>i===8?9/4:muJustVals[i]),r=vs.at(-1)/vs[0];
  let a=['C','D','E','F','G','A','B','C′','D′'],b=['1','9/8','5/4','4/3','3/2','5/3','15/8','2','9/4'];
  for(let j=0;j<=8;j++)g+=muCell(7+50*j,49,46,40,a[j],ns.includes(j)?blush:muFaint,'legend')+text(30+50*j,113,b[j]);
  vs.forEach((v,i)=>{
   let y=153+44*i;
   g+=text(16,y+5,a[ns[i]],'legend','start')+rect(57,y-10,188*v/vs[0],20,i?sky:leaf)+text(438,y+5,muNum(4*v/vs[0],5),'','end')
  });
  g+=text(230,296,k<3?'以根音为 4，三音为 5，五音为 6':k===3?'以 D 为 4，理想五度的上方音应为 6':'以 C 为 4，D 为 4.5，E 为 5');
  return [g,stats(['首尾比值',muNum(r,6)],['音分',muNum(muCents(r),4)],['关系',k<3?'4 : 5 : 6':k===3?'40/27':'9/8 与 10/9',1]),k]
 },muBtns(sets))
};
experiments.muTemper=c=>{
 const a=['C','D','E','F','G','A','B','C′'];
 diagram(c,'四种调律下同一基本音级的音分与相对十二平均律的偏差，向右表示偏高。',323,[muSelect('从 C 到',a,4)],i=>{
  let q=5**.25,st=[...muNat,12][i],ref=st*100;
  let u=[[1,9/8,81/64,4/3,3/2,27/16,243/128,2],muJustVals,[1,q*q/2,5/4,2/q,q,q**3/2,q**5/4,2],N(8,k=>2**(([...muNat,12][k])/12))].map(v=>muCents(v[i]));
  let g=muTop('相对平均律的音分差    ·    C → '+a[i]);
  const X=x=>222+5.7*x;
  for(let j of [-18,-9,0,9,18])g+=seg(X(j),47,X(j),242,line,j===0?1.8:1,j?muDash:'')+text(X(j),266,j);
  u.forEach((v,k)=>{
   let y=70+k*49,h=X(v-ref),c=k===3?line:v<ref?muSlate:clay;
   g+=text(8,y+5,['五度相生','纯律','中庸全音','平均律'][k],'','start')+seg(X(0),y,h,y,c,4.8)+muDisc([h,y],6.8,c)+text(451,y+5,muNum(v,3),'','end');
  });
  g+=muKey(39,307,'偏低',muSlate)+muKey(164,307,'偏高',clay)+text(447,307,'右列为实际音分','','end');
  return [g,stats(['纯律差',muNum(u[1]-ref,5),1],['中庸律差',muNum(u[2]-ref,5)],['平均律 Hz',muNum(440*2**((st-9)/12),5)])]
 },[muP('大三度',[2]),muP('纯五度',[4]),muP('纯八度',[7])])
};
experiments.muFraction=c=>{
 const x=Math.log2(1.5);
 let a=[],v=x,p=0,z=1,q=1,w=0;
 for(let j=0;j<=8;j++){
  let k=Math.floor(v);v=1/(v-k);
  [p,z]=[z,k*z+p];[q,w]=[w,k*w+q];a.push([k,z,w,1200*(x*w-z)])
 }
 diagram(c,'连分数的渐近分数 p/q，将 q 个纯五度和 p 个八度比较',322,[['截断 N',0,8,4]],k=>{
  let [b,u,h,d]=a[k],g=muTop('log₂(3/2)    ·    连分数系数');
  for(let i=0;i<a.length;i++)g+=muCell(11+i*49,41,46,38,a[i][0],i===k?blush:i<k?leaf:muFaint,'legend');
  g+=text(23,120,'q 个纯五度    ·    '+muNum(x*h,6)+' 个八度','','start')+text(23,204,'p 个纯八度    ·    '+u+' 个八度','','start');
  for(let j of [0,1])g+=rect(24,135+84*j,412,16,muFaint)+rect(24,135+84*j,412*(j?u:x*h)/Math.max(x*h,u),16,j?muSlate:ink);
  g+=text(230,272,'每一个五度分摊的误差（纯五度减近似值）')+muTop(muNum(d/h,6)+' 音分',304);
  return [g,stats(['p/q',u+'/'+h],['近似值',muNum(u/h,7)],['累积音分',muNum(d,5),1])]
 },[muP('7 / 12',[4]),muP('24 / 41',[5]),muP('31 / 53',[6])])
};

experiments.muDice=c=>{
 diagram(c,'两枚骰子的 36 种有序点数组合。高亮当前和，右侧柱长与对应组合数成比例。',317,[['点数和',2,12,7]],s=>{
  let g=muTop('骰子 A × 骰子 B    ·    36 个等可能结果');
  for(let i=1;i<=6;i++){
   g+=text(24,51+i*35,i,'legend')+text(19+i*35,53,i,'legend');
   for(let j=1;j<=6;j++)g+=muCell(3+35*j,30+35*i,32,32,i+j,i+j===s?blush:muFaint,i+j===s?'accent':'')
  }
  for(let n=2;n<=12;n++){
   let y=54+(n-2)*22;
   g+=text(298,y+6,n,'','end')+rect(310,y-8,(6-Math.abs(7-n))*22,16,n===s?clay:leaf);
  }
  let q=6-Math.abs(s-7);
  g+=text(139,309,'格内为点数和')+text(373,309,'组合数');
  return [g,stats(['组合数',q],['概率',muFrac(q,36),1],['概率 %',muNum(q*100/36,5)])]
 },[muP('和为 2',[2]),muP('和为 7',[7]),muP('和为 11',[11])])
};
function muCDF(v,u,y,names){
 let g='',z=0,h=sum(v),sel=v.length-1;
 for(let j=v.length-1;j>=0;j--)if(u*h<sum(v.slice(0,j+1)))sel=j;
 for(let i=0;i<v.length;i++){
  let x=20+420*z/h,w=420*v[i]/h;
  g+=muCell(x+1,y,w-2,42,names[i],i===sel?blush:i%2?muLake:leaf,'legend');
  z+=v[i]
 }
 let x=20+420*u;
 g+=seg(x,y-9,x,y+49,clay,2.2)+dot(x,y-10,4.3,clay)+text(20,y+66,'0')+text(440,y+66,'1');
 return [g,sel]
}
experiments.muMarkov=c=>{
 const a=['甲','乙','丙'],M=[[5,3,2],[2,1,7],[4,4,2]];
 diagram(c,'切换转移矩阵行，在累计分布中抽取下一状态，并核对从起点两步返回的概率',317,[muSelect('当前状态',a),['随机数 u',0,99,56,1,t=>fmt(t/100,2)]],(k,r)=>{
  let [bar,v]=muCDF(M[k],r/100,236,a),R=sum(M[k].map((x,i)=>x*M[i][k]))/100;
  let g=muTop('转移概率矩阵    ·    行为起点，列为终点')+bar;
  for(let i=0;i<3;i++){
   g+=text(63,91+41*i,a[i],i===k?'accent':'legend')+text(151+113*i,55,a[i],i===v?'accent':'legend');
   for(let j=0;j<3;j++)g+=muCell(97+j*113,67+i*41,108,37,muNum(M[i][j]/10,1),i===k?j===v?blush:leaf:muFaint);
  }
  g+=text(230,214,'第 '+(k+1)+' 行    ·    u = '+fmt(r/100,2));
  return [g,stats(['下一状态',a[v],1],['一步概率',muNum(M[k][v]/10)],['两步返回',muNum(R)]),k]
 },muBtns(a))
};
experiments.muRoulette=c=>{
 let names=['A','B','C','D'];
 diagram(c,'适应度决定扇区的角度，指针位置对应一个均匀随机数。',303,[['A 的适应度',1,12,4],['随机数 u',0,99,32,1,v=>fmt(v/100,2)]],(w,u)=>{
  let a=[w,3,2,1],s=sum(a),point=muCircle(129,161,96,s),j=0,id=0;
  let g=muTop('轮盘赌选择    ·    从正上方顺时针计');
  for(let i=0;i<a.length;i++){
   let n=a[i],t=j+n,from=point(j),to=point(t),col=[leaf,muLake,blush,muSand][i];
   if(u*s>=j*100&&u*s<t*100)id=i;
   g+='<path d="M129 161 L'+from.join(' ')+' A96 96 0 '+(n>s/2?1:0)+' 1 '+to.join(' ')+' Z" fill="'+col+'" stroke="'+muPaper+'" stroke-width="2"/>'+text(...point((j+t)/2,74),names[i],'legend');
   j=t;
  }
  let tip=point(u*s/100,108);g+=muSeg([129,161],tip,clay,3.1)+muDisc(tip,5.6,clay)+muDisc([129,161],7,ink);
  a.forEach((n,i)=>g+=muCell(267,64+53*i,175,44,names[i]+'    '+n+' / '+s+'    '+muNum(100*n/s,2)+'%',i===id?blush:muFaint));
  g+=text(225,295,'适应度总和 '+s+'    ·    u = '+fmt(u/100,2));
  return [g,stats(['选中',names[id],1],['A 的概率',muNum(w/s,6)],['选中项概率',muNum(a[id]/s,6)])]
 },[muP('4 : 3 : 2 : 1',[4,32]),muP('A 权重加倍',[8,32])])
};
experiments.muSample=c=>{
 diagram(c,'固定一毫秒时间窗口，原余弦波与折回奈奎斯特频带的余弦通过同一组采样点',294,[['信号 kHz',1,12,7,.5],['采样率 kHz',4,30,10]],(f,s)=>{
  const a=Math.abs(f-Math.round(f/s)*s),P=(t,w)=>[27+405*t,132-77*Math.cos(muWave*t*w)];
  let h=f*2<s?'高于两倍频率':f*2===s?'临界采样':'发生混叠';
  let g=muTop(h+'    ·    Nyquist 频率 '+muNum(s/2)+' kHz')+grid(27,55,405,154,81,38.5)+seg(27,132,432,132,line,1.4);
  g+=curve(640,t=>P(t,f),ink,2.5);
  if(a!==f)g+=curve(480,t=>P(t,a),clay,2.8,muDash);
  for(let i=0;i<=s;i++)g+=muDisc(P(i/s,f),4.7,muSlate);
  for(let i=0;i<=5;i++)g+=text(27+81*i,234,muNum(i/5));
  g+=text(430,255,'时间 ms','','end')+muKey(30,282,'原信号',ink)+muKey(167,282,'采样点',muSlate)+(a!==f?muKey(302,282,'混叠频率',clay):'');
  return [g,stats(['折回 kHz',muNum(a),1],['间隔 μs',muNum(1000/s,4)],['窗内样本含两端',s+1])]
 },[muP('充分采样',[7,24]),muP('两倍频率',[7,14]),muP('混叠',[7,10])])
};
experiments.muNoise=c=>{
 const a=['白噪声','粉噪声','棕噪声'];
 diagram(c,'双对数功率谱密度及同一起点的连续两个八度内包含的功率',320,[muSelect('谱型',a,1),['起始频率',0,4,1,1,t=>2**t+' Hz']],(k,b)=>{
  const X=j=>59+62*j,Y=j=>42-12*j,z=2**b,p=k===1?Math.log(2):k===2?.5/z:z;
  let g=muTop('S(f) ∝ 1/f'+['⁰','¹','²'][k]+'    ·    S(1) = 1')+rect(X(b),42,62,144,muSand)+rect(X(b+1),42,62,144,muLake)+grid(59,42,372,144,62,36);
  for(let i=0;i<7;i++)g+=text(X(i),210,2**i);
  for(let i=0;i<=12;i+=3)g+=text(47,Y(-i)+5,i?'2^−'+i:'1','','end');
  for(let j of [0,1,2])g+=seg(X(0),Y(0),X(6),Y(-6*j),j===k?ink:line,j===k?3.1:1.5,j===k?'':muDash);
  g+=muDisc([X(b),Y(-b*k)],5,clay)+muDisc([X(b+1),Y(-(b+1)*k)],5,clay)+text(434,237,'频率 Hz','','end');
  g+=muCell(17,259,207,43,z+' – '+z*2+' Hz    '+muNum(p,4),muSand)+muCell(235,259,207,43,z*2+' – '+z*4+' Hz    '+muNum(p*2**(1-k),4),muLake);
  return [g,stats(['谱斜率',-k],['前一带功率',muNum(p,6)],['后一带 / 前一带',muNum(2**(1-k)),1]),k]
 },muBtns(a))
};
const muTonics='C♭ G♭ D♭ A♭ E♭ B♭ F C G D A E B F♯ C♯'.split(' ');
const muMajor=n=>{
 let letter='FCGDAEB'.slice(0,Math.abs(n));
 if(n<0)letter='BEADGCF'.slice(0,-n);
 let tonic=muTonics[n+7],idx=muLetters.indexOf(tonic[0]);
 return N(7,j=>{let s=muLetters[(j+idx)%7];return s+(letter.includes(s)?(n<0?'♭':'♯'):'')})
};
experiments.muSig=c=>{
 diagram(c,'按纯五度更换主音。上行增加升号，下行增加降号，音阶仍保持全全半全全全半。',292,[['五度步数',-7,7,5,1,s=>s>0?'+'+s:s]],s=>{
  let a=muMajor(s),sign=s>0?'♯':'♭',q=Math.abs(s),add=(s>0?'FCGDAEB':'BEADGCF').slice(0,q).split('').map(t=>t+sign);
  let g=muTop(a[0]+' 大调    ·    '+(q?q+' 个'+(s>0?'升':'降')+'号':'无升降号'));
  for(let j=0;j<15;j++)g+=muCell(6+30*j,48,28,38,muTonics[j],j===7+s?blush:j===7?leaf:muFaint);
  g+=text(230,117,'调号顺序');
  for(let j=0;j<7;j++)g+=muCell(14+62*j,132,58,36,add[j]||'·',j<q?muLake:muFaint);
  g+=text(230,200,'自然大调音阶');
  [...a,a[0]].forEach((o,i)=>{
   let x=34+56*i;
   g+=muCell(x-22,215,44,36,o,o.length>1?blush:leaf,'legend');
   if(i<7)g+=text(x+28,278,[2,6].includes(i)?'半':'全',[2,6].includes(i)?'accent':'')
  });
  return [g,stats(['主音',a[0],1],['变音数',q],['最后增加',add.at(-1)||'无'])]
 },[muP('C',[0]),muP('B',[5]),muP('C♭',[-7]),muP('F♯',[6]),muP('G♭',[-6])])
};
experiments.muMinor=c=>{
 let names=['自然','和声','旋律上行','旋律下行'];
 diagram(c,'以 A 为主音，自然小调、和声小调和古典旋律小调上行下行的不同音级变化',286,[muSelect('小调',names,1)],k=>{
  let a=[0,2,3,5,7,k===2?9:8,k===1||k===2?11:10,12],x=i=>31+57*i,y=v=>222-12.5*v;
  let b=['A','B','C','D','E','F','G','A′'].map((n,i)=>n+(i===5&&a[i]===9||i===6&&a[i]===11?'♯':''));
  if(k===3){b.reverse();a.reverse()}
  let g=muTop('A 小调    ·    '+names[k]+(k<2?'小调':''))+grid(31,72,399,150,57,25);
  let ps=a.map((v,i)=>[x(i),y(v)]);
  g+=muPoly(ps,ink,2.6);
  ps.forEach(([u,v],j)=>{
   let sharp=b[j].includes('♯');
   g+=muDisc([u,v],7.5,sharp?clay:ink)+text(u,v-18,b[j],sharp?'accent':'legend');
   if(j<7)g+=text(u+28,252,Math.abs(a[j+1]-a[j]));
  });
  g+=text(230,282,'相邻间隔    ·    半音');
  return [g,stats(['第 VI 级',b[k===3?2:5]],['第 VII 级',b[k===3?1:6],1],['最大间隔',Math.max(...a.slice(1).map((v,i)=>Math.abs(a[i]-v))) ]),k]
 },muBtns(names))
};
experiments.muTriad=c=>{
 let names=['大三和弦','小三和弦','增三和弦','减三和弦'];
 diagram(c,'固定根音 C，在键盘和半音轴上对照三音、五音与两段三度',292,[muSelect('类型',names)],k=>{
  let u=[4,3,4,3][k],v=[3,4,4,3][k],z=u+v,a=['C',u===3?'E♭':'E',['G','G','G♯','G♭'][k]];
  let g=muTop(names[k]+'    ·    '+a.join(' – '))+muKeys(22,42,416,113,[[0,sky],[u,blush],[z,leaf]]);
  let X=i=>37+47*i;
  for(let i=0;i<=8;i++)g+=text(X(i),218,i)+dot(X(i),190,3,line);
  g+=seg(X(0),190,X(u),190,clay,2.8)+seg(X(u),190,X(z),190,ink,2.8);
  [0,u,z].forEach((x,i)=>g+=muDisc([X(x),190],7,[sky,clay,ink][i]));
  g+=text(X(u/2),253,u===4?'大三度':'小三度','accent')+text(X(u+v/2),253,v===4?'大三度':'小三度')+text(230,285,'根音到五音共 '+z+' 个半音');
  return [g,stats(['三音',a[1]],['五音',a[2],1],['外框半音',z]),k]
 },muBtns(names))
};
experiments.muSeventh=c=>{
 let names=['减七','半减七','小七','小大七','大小七','大七','增大七'],allv=['333','334','343','344','433','434','443'];
 diagram(c,'每行从根音 0 开始沿半音网格叠三次三度，观察三音、五音、七音及相邻音程',326,[muSelect('类型',names,4)],k=>{
  let g=muTop('半音数    ·    根音 0'),X=i=>101+30*i,a;
  for(let j=0;j<12;j++)g+=text(X(j),53,j)+seg(X(j),64,X(j),317,line,1,muDash);
  allv.forEach((v,i)=>{
   let s=[0],y=81+36*i;for(let h of v)s.push(s.at(-1)+Number(h));if(i===k)a=s;
   if(i===k)g+=rect(4,y-16,451,32,'#e8cba980',5);
   g+=text(10,y+5,names[i],k===i?'accent':'','start');
   for(let j=0;j<3;j++)g+=seg(X(s[j]),y,X(s[j+1]),y,v[j]==='3'?muSlate:ink,k===i?3.3:1.5);
   s.forEach((t,n)=>g+=muDisc([X(t),y],k===i?7:4.8,k===i?clay:ink))
  });
  return [g,stats(['叠置',allv[k].split('').join(' + ')],['五音半音数',a[2]],['七音半音数',a[3],1]),k]
 },muBtns(names))
};
experiments.muInvert=c=>{
 let names=['大三和弦','属七和弦'];
 diagram(c,'转位时把当前最低音提升一个八度。观察根音不变而最低音改变。',298,[muSelect('和弦',names),['上移次数',0,3,1]],(k,m)=>{
  let a=k?['G','B','D','F']:['C','E','G'],n=a.length,b=k?[0,4,7,10]:[0,4,7],kind=[['原位','六和弦','四六和弦'],['原位','五六和弦','三四和弦','二和弦']][k];
  let g=muTop(names[k]+'    ·    '+a.join(' – ')),cnt=k?4:3;
  for(let j=0;j<4;j++){
   let x=17+109*j;
   g+=rect(x,42,99,206,j===m?'#e5cbb188':muFaint);
   for(let i=j;i<j+n;i++){
    let r=i%n,t=b[r]+(i>=n?12:0),y=228-7.8*t;
    g+=muCell(x+12,y-11,75,22,a[r]+(i>=n?'′':''),i===j?blush:r===0?muLake:leaf);
   }
   g+=text(x+49,275,j===3&&!k?'高八度原位':kind[j],j===m?'accent':'');
  }
  return [g,stats(['根音',a[0]],['低音',a[m%cnt],1],['转位',kind[m%cnt]]),k]
 },muBtns(names))
};
experiments.muResolve=c=>{
 diagram(c,'只保留属七和弦中的导音与七音，向主和弦解决，减五度收缩为大三度',279,[['解决进度',0,100,100,1,x=>x+'%']],p=>{
  let g=muTop('G⁷ → C    ·    两个声部'),u=p/100,y=x=>215-22*(x+1);
  for(let j=0;j<=6;j++)g+=seg(56,215-22*j,407,215-22*j,line,1,muDash);
  [[-1,0,'B','C',ink],[5,4,'F','E',clay]].forEach(([a,b,s,t,c])=>{
   g+=seg(86,y(a),375,y(b),c,2.6)+muDisc([86+289*u,y(a+(b-a)*u)],7,c)+text(46,y(a)+5,s,'legend')+text(416,y(b)+5,t,'legend');
  });
  g+=text(85,58,'减五度')+text(370,58,'大三度')+text(222,260,'B 升半音    ·    F 降半音');
  return [g,stats(['起始半音数',6],['解决后',4,1],['合计移动',2])]
 },[muP('属七',[0]),muP('主和弦',[100])]);muPlay(c,0,2600)
};

experiments.muTranspose=c=>{
 const names=['原位','严格移调','调性移调'];
 diagram(c,'以 C、E、G 为例，对比固定四个半音的平移和 C 大调内两个音级的上移',300,[muSelect('方式',names,1)],k=>{
  const a=[[0,4,7],[4,8,11],[4,7,11]][k],b=a.map(x=>x===8?'G♯':muN(x)),g0=muTop(names[k]+'    ·    '+b.join(' – '));
  let g=g0+muKeys(22,49,416,125,a.map((x,j)=>[x,[leaf,blush,sky][j]]));
  [0,4,7].forEach((v,j)=>{
   g+=muCell(15+146*j,209,139,43,muN(v)+'  →  '+b[j],[leaf,blush,sky][j],'legend')+text(84+146*j,284,'+'+(a[j]-v)+' 半音')
  });
  return [g,stats(['相邻半音数',(a[1]-a[0])+' + '+(a[2]-a[1])],['本调之外',k===1?'G♯':'无',1]),k]
 },muBtns(names))
};
experiments.muKlein=c=>{
 let names=['e','I','R','RI'],sequence=[0,4,7];
 diagram(c,'以原题的三个音比较倒影、逆行、复合变换。左为变换图，右为四元素群乘法表。',309,[muSelect('先施加',names,1),muSelect('再施加',names,2),['倒影轴',2,5,4]],(i,j,h)=>{
  function trans(t,x){let a=t&1?x.map(y=>2*h-y):x.slice();if(t&2)a.reverse();return a}
  let v=trans(i,sequence),b=trans(j,v),k=i^j;
  let g=muTop(names[j]+' ∗ '+names[i]+' = '+names[k]+'    ·    先列后行');
  let X=x=>41+74*x,Y=y=>229-12*y;
  for(let y=-2;y<=10;y+=2)g+=text(24,Y(y)+5,y,'','end')+seg(36,Y(y),198,Y(y),line,1,muDash);
  g+=seg(35,Y(h),202,Y(h),muSlate,1.7,muDash);
  [sequence,b].forEach((a,p)=>{
   let ps=a.map((x,i)=>[X(i),Y(x)]);
   g+=muPoly(ps,p?ink:clay,2.6,p?'':muDash)+ps.map(v=>muDisc(v,p?5:7,p?ink:blush)).join('')
  });
  for(let u=0;u<=3;u++){
   g+=text(282+46*u,81,names[u],u===i?'accent':'legend')+text(236,111+44*u,names[u],u===j?'accent':'legend');
   for(let v=0;v<=3;v++)g+=muCell(260+46*v,86+44*u,43,39,names[u^v],u===j&&v===i?blush:u===j||v===i?leaf:muFaint)
  }
  g+=muKey(37,293,'变换前',clay)+muKey(180,293,'变换后',ink)+muKey(319,293,'倒影轴',muSlate);
  return [g,stats(['复合',names[k],1],['变换后半音位置',b.join(' · ')])]
 },[muP('I 再 R',[1,2,4]),muP('R 再 I',[2,1,4]),muP('两次倒影',[1,1,4])])
};
function muWheel(o,r,ns,active=[],fill=leaf,skip=false){
 let g=muDisc(o(0,0),r,'none',line,1.25);
 for(let j=0;j<12;j++){
  let h=o(j,r),l=o(j,r+20),a=active.includes(j);
  g+=muDisc(h,a?7.2:4.6,a?fill:ink);
  if(!skip)g+=text(l[0],l[1]+5,ns[j],a?'accent':'')
 }
 return g
}
experiments.muClass=c=>{
 diagram(c,'音类圆周上的移调，整圈的十二步不改变终点。初始例题为降 E 升高十四个半音',315,[muSelect('起点',muNotes,3),['半音数 n',-24,24,14]],(x,n)=>{
  let p=muCircle(149,161,112),v=muMod(n),s=muMod(x+n),r=n%12,b=n<0?-1:1;
  let g=muWheel(p,112,muNotes,[x,s],clay);
  if(r)g+=curve(130,t=>p(x+r*t,94),muSlate,3)+muSeg(p(s-.3*b,88),p(s,94),muSlate,2.8)+muSeg(p(s-.3*b,100),p(s,94),muSlate,2.8);
  for(let j=0;j<=11;j++){
   let [u,w]=p(j,70);
   g+=text(u,w+5,j,[x,s].includes(j)?'accent':'');
  }
  g+=muDisc(p(x),7.5,ink)+muDisc(p(s),x===s?4:7.5,clay)+text(148,166,'mod 12','legend');
  g+=muCell(303,53,147,47,muN(x)+'  ·  '+x,leaf,'legend')+text(377,135,(n>0?'+':'')+n+' 半音')+text(377,164,'≡  +'+v)+muCell(303,195,147,47,muN(s)+'  ·  '+s,blush,'legend')+text(377,278,'顺时针上行');
  return [g,stats(['起点',x],['n mod 12',v],['终点',s],['音名',muN(s),1])]
 },[muP('原题',[3,14]),muP('降八度',[3,-12]),muP('升五度',[3,7])])
};
experiments.muDihedral=c=>{
 diagram(c,'固定音类 x，比较先倒影再移调及先移调再倒影。反射轴由 k 的一半确定。',301,[['音类 x',0,11,4],['移调 k',0,11,3]],(x,k)=>{
  let g=muTop('Tᵏ ∗ I    与    I ∗ Tᵏ');
  for(let h=0;h<=1;h++){
   let cx=116+228*h,o=muCircle(cx,149,85),a=h?-k:k,b=muMod(a-x);
   g+=muSeg(o(a/2,93),o(a/2+6,93),muSlate,2,muDash)+muSeg(o(x),o(b),clay,2.6);
   g+=muWheel(o,85,N(12,i=>i),[x,b],clay)+muDisc(o(x),x===b?4:7,ink);
   g+=muCell(cx-38,134,76,30,h?'−k − x':'k − x',muPaper,'legend')+text(cx,287,x+' → '+b+'  '+muN(b),'legend');
  }
  let a=muMod(k-x),b=muMod(-x-k);
  return [g,stats(['Tᵏ ∗ I',a],['I ∗ Tᵏ',b],['可交换',a===b?'是':'否',1])]
 },[muP('差异',[4,3]),muP('k = 0',[4,0]),muP('k = 6',[4,6])])
};
// Pitch-class data in the twelve-tone exercise use the manuscript's E-flat origin.
const muRow=[0,7,11,2,1,9,3,5,10,6,8,4];
const muRowForm=(t,n)=>{
 let a=muRow.map(x=>muMod(n+(t%2?-x:x)));
 return t>=2?a.reverse():a
};
experiments.muMatrix=c=>{
 const names=['P','I','R','RI'],forms=new Set(N(48,i=>muRowForm(Math.floor(i/12),i%12).join('.')));
 diagram(c,'音列矩阵。原形从左到右，倒影从上到下，逆行与逆行倒影沿相反方向。突出所选位置与整行或整列。',489,[muSelect('形式',names,1),['下标 n',0,11,2],['读取位置',1,12,1]],(t,n,k)=>{
  let arr=muRowForm(t,n),row=t%2===0,h=muRow.indexOf(row?muMod(-n):n),p=t>=2?12-k:k-1;
  let g=muTop(names[t]+n+'    ·    '+['从左到右 →','从上到下 ↓','从右到左 ←','从下到上 ↑'][t]);
  let X=j=>54+j*32,Y=i=>53+i*31;
  for(let i=0;i<12;i++)for(let j=0;j<12;j++){
   let v=muMod(muRow[j]-muRow[i]),active=(row?i:j)===h,here=active&&(row?j:i)===p;
   g+=muCell(X(j)-15,Y(i)-14,30,29,v,here?blush:active?leaf:j===i?muLake:muFaint,here?'accent':'',2)
  }
  const sx=row?X(p):X(h),sy=row?Y(h):Y(p);
  g+=text(18,sy+5,'→','accent')+text(sx,431,'↑','accent')+text(230,454,'读取顺序    ·    以 E♭ 为原点');
  arr.forEach((v,i)=>g+=muCell(20+i*35,461,32,26,v,i===k-1?blush:leaf,i===k-1?'accent':'',2));
  return [g,stats([row?'所在行':'所在列',h+1],['相对编号',arr[k-1],1],['实际音类',muN(arr[k-1]+3)],['不同音列',forms.size]),t]
 },muBtns(names))
};

const muPCnames=['E 减七','C 大三','c 小三','自然小调','五声音阶','全音音阶','半音音阶'];
const muSets=[[1,4,7,10],[0,4,7],[0,3,7],muNat,[0,2,4,7,9],[0,2,4,6,8,10],N(12,i=>i)];
const muSetLabels=i=>i===0?muNotes.map((n,j)=>j===1?'D♭':n):muNotes;
const muPCinter=(x,y)=>x.filter(v=>y.includes(v)),muPCdiff=(x,y)=>x.filter(v=>!y.includes(v));
const muD=(x,y)=>Math.min(muMod(x-y),muMod(y-x));
const muPairs=a=>a.flatMap((x,i)=>a.slice(i+1).map(y=>[x,y,muD(x,y)]));
const muIC=a=>{let q=muPairs(a);return N(6,j=>q.filter(v=>v[2]===j+1).length)};
const muFill=(ps,c=leaf,w=.45)=>'<polygon points="'+ps.map(u=>u.join(',')).join(' ')+'" fill="'+c+'" opacity="'+w+'"/>';
function muPcCircle(x,y,r,vs,labels=muNotes,c=clay){
 let P=muCircle(x,y,r),qs=vs.slice().sort((a,b)=>a-b).map(k=>P(k));
 return muFill(qs,c,.12)+muPoly(qs,c,2.6,'',true)+muWheel(P,r,labels,vs,c)
}
const muNumbers=N(12,i=>i);
experiments.muNormal=c=>{
 let a=['E 减七','C 大三','c 小三','自然小调'];
 diagram(c,'从不同起点展开同一音类集合，比较首尾跨度。标准序从所需圆弧较短的候选中取。',330,[muSelect('音类集合',a),['起始编号',0,11,1]],(i,v)=>{
  let s=muSets[i],k=s.findIndex(x=>x>=v);if(k<0)k=0;
  let u=s[k],r=s.map(x=>x<u?x+12:x).sort((a,b)=>a-b),n=r.at(-1)-u;
  let span=t=>Math.max(...s.map(x=>muMod(x-t))),m=Math.min(...s.map(span));
  let p=muCircle(133,153,94),g=muTop('音类按顺时针展开    ·    '+a[i]);
  g+=muPcCircle(133,153,94,s,muSetLabels(i),muSlate)+curve(140,t=>p(u+n*t,80),clay,3.1)+muDisc(p(u),8,clay);
  g+=muCell(275,59,166,48,'首音 '+muSetLabels(i)[u]+'    '+u,blush,'legend')+text(358,141,'当前跨度 '+n)+text(358,173,'最小跨度 '+m)+text(358,208,'达到最小的起点数')+muTopRight(s.filter(x=>span(x)===m).length+' 个',239);
  let w=414/r.length;
  r.forEach((x,j)=>g+=muCell(24+j*w,276,w-3,39,muSetLabels(i)[muMod(x)]+' '+x,j===0?blush:leaf));
  return [g,stats(['实际起点',u],['当前跨度',n],['最小跨度',m],['达到最小',m===n?'是':'否',1]),i]
 },muBtns(a))
};
function muTopRight(s,y){return text(358,y,s,'legend')}
experiments.muReflectSet=c=>{
 let a=['移调','倒影后移调'];
 diagram(c,'C 大三和弦在音类圆周上移调和反射。翻转前后根音由三音与五音的相对位置决定。',310,[muSelect('运算',a,1),['移调量 i',0,11,7]],(m,i)=>{
  let s=[0,4,7],r=s.map(x=>muMod(i+(m?-x:x))),root=m?r[2]:r[0];
  let g=muTop('C 大三和弦    →    '+muN(root)+(m?' 小三和弦':' 大三和弦'));
  g+=muPcCircle(116,153,85,s,muNotes,muSlate)+muPcCircle(344,153,85,r);
  g+=text(116,298,'{0, 4, 7}','legend')+text(344,298,'{'+r.join(', ')+'}','legend');
  return [g,stats(['根音',muN(root)],['三音',muN(r[1])],['五音',muN(m?r[0]:r[2])],['三度半音',m?3:4,1]),m]
 },muBtns(a))
};
experiments.muVector=c=>{
 diagram(c,'音类集合的全部无序音对，突出给定最短距离的边和对角线，计算六个距离的计数。',316,[muSelect('集合',muPCnames),['选取距离',1,6,3]],(i,d)=>{
  let a=muSets[i],pairs=muPairs(a),h=muIC(a),p=muCircle(133,162,101),g=muTop('距离向量    ·    '+muPCnames[i]);
  for(let k=0;k<2;k++)for(let [x,y,z] of pairs)if((z===d)===!!k)g+=muSeg(p(x),p(y),k?clay:line,k?3.1:1,k?'':'opacity=".45"');
  g+=muWheel(p,101,muSetLabels(i),a,clay);
  h.forEach((x,j)=>{
   let y=56+40*j;
   g+=text(284,y+5,'d'+(j+1),'','start')+rect(313,y-8,104*x/Math.max(...h),16,j===d-1?clay:leaf)+text(446,y+5,x,'','end')
  });
  g+=text(227,311,'δ = ('+h.join(', ')+')','legend');
  return [g,stats(['音类数',a.length],['总对数',pairs.length],['距离为 '+d,h[d-1],1])]
 },[muP('四条边',[0,3]),muP('两条对角线',[0,6]),muP('自然小调',[3,1])])
};
experiments.muCommon=c=>{
 diagram(c,'两行音类按相同位置对齐，逐项标出移调前后的共同音，和距离向量的结论互相校验',307,[muSelect('集合',muPCnames),['半音 k',-6,6,3]],(i,k)=>{
  let a=muSets[i],b=muSum(a,k),v=muPCinter(a,b),h=muIC(a),q=Math.abs(k),m=k?h[q-1]*(q===6?2:1):a.length;
  let g=muTop('移调前与移调后    ·    '+muPCnames[i]);
  [a,b,v].forEach((s,j)=>{
   let y=51+78*j;
   g+=text(16,y,['原集合','T 的 '+k+' 次幂','交集'][j],'','start');
   for(let r=0;r<=11;r++){
    let on=s.includes(r);
    g+=muCell(10+37*r,y+11,34,40,on?muSetLabels(i)[r]:'·',on?v.includes(r)?blush:j===0?leaf:muLake:muFaint,on?'legend':'')
   }
  });
  g+=text(230,297,'δ = ('+h.join(', ')+')');
  return [g,stats(['直接计数',v.length,1],['定理预测',m],['计数倍数',k===0?'—':q===6?2:1])]
 },[muP('减七移三度',[0,3]),muP('三全音',[0,6]),muP('五度关系',[3,-5])])
};
const mu5names='C G D A E B F♯ D♭ A♭ E♭ B♭ F'.split(' ');
const muScale=t=>muSum(muNat,t);
experiments.muFifthCircle=c=>{
 let a=muTonics.slice(1,13);
 diagram(c,'在五度圆周上取一段包含两端的半圆。第二个顶点是主音，按音阶级数重新排列。',347,[muSelect('大调主音',a,11)],k=>{
  let s=k-6,r=muMod(7*s),p=muCircle(147,162,108),abc=muMajor(s),ns=mu5names.slice(),order=[3,0,4,1,5,2,6];
  let g=muTop(abc[0]+' 大调    ·    顺时针第二点为主音');
  order.forEach((v,j)=>ns[muMod(s+j-1)]=abc[v]);
  let b=N(7,j=>muMod(s+j-1));
  g+=muFill(b.map(j=>p(j)),leaf,.62)+muSeg(p(s-1),p(s+5),line,1.6,muDash)+curve(100,h=>p(s-1+6*h),ink,3.2)+muWheel(p,108,ns,b,muSlate)+muDisc(p(s),8,clay);
  g+=text(372,57,'五度圆周顺序','legend');
  order.forEach((v,j)=>g+=muCell(301,71+31*j,142,28,(j+1)+'    '+abc[v],v===0?blush:leaf));
  abc.forEach((n,i)=>g+=muCell(14+62*i,301,59,37,n,i===0?blush:muLake,'legend'));
  return [g,stats(['主音编号',r],['首点',abc[3]],['末点',abc[6]],['变音数',Math.abs(s),1])]
 },[muP('B 大调',[11]),muP('C 大调',[6]),muP('F 大调',[5])])
};
experiments.muRelatives=c=>{
 let a=muTonics.slice(1,13);
 diagram(c,'比较两条大调音阶的共同音类与补集。两行都按半音编号对齐，末行显示第一条音阶的补集。',314,[muSelect('大调 A',a,6),muSelect('大调 B',a,7)],(i,j)=>{
  let x=muScale((i-6)*7),y=muScale((j-6)*7),h=muPCinter(x,y),z=muPCdiff(muNumbers,x),g=muTop(a[i]+' 大调 ∩ '+a[j]+' 大调    ·    '+h.length+' 个共同音');
  [x,y,z].forEach((s,k)=>{
   let y=56+k*80;
   g+=text(15,y,[a[i]+' 大调',a[j]+' 大调',a[i]+' 大调的补集'][k],'','start');
   for(let q=0;q<12;q++)g+=muCell(10+37*q,y+10,34,41,s.includes(q)?muN(q):'·',s.includes(q)?k===2?muLake:h.includes(q)?blush:leaf:muFaint)
  });
  g+=text(230,303,'按音类对齐，同键可有不同的等音拼写');
  return [g,stats(['共同音',h.length,1],['各自独有',x.length-h.length],['补集大小',z.length])]
 },[muP('C 与 G',[6,7]),muP('A 与 B♭',[9,4]),muP('C 与 F♯',[6,0])])
};
const muChord=([x,m])=>muSum(m?[0,3,7]:[0,4,7],x);
const muChordName=([x,m])=>m?muN(x).toLowerCase():muN(x);
const muPRL=([x,m],k)=>[muMod(x+(1-2*m)*[0,-3,4][k]),1-m];
const muApply=(a,seq)=>seq.split('').reduce((v,b)=>muPRL(v,'PRL'.indexOf(b)),a);
const muPrim=['P','R','L'],muQuality=['大三','小三'];
function muSpell(a,i){
 const off=a.baseLetter??muLetters.indexOf(muN(a[0])[0]),h=(off+2*i)%7,v=muMod(a[i]-muNat[h]+6)-6;
 return muLetters[h]+(v<0?'♭':'♯').repeat(Math.abs(v))
}
function muAlign(a,b){
 const common=muPCinter(a,b)[0];
 b.baseLetter=muMod(muLetters.indexOf(muN(a[0])[0])+2*(a.indexOf(common)-b.indexOf(common)),7);
 return b
}
const muSpelledName=(a,m)=>m?muSpell(a,0).toLowerCase():muSpell(a,0);
function muChordMap(g,a,b){
 let w=muPCinter(a,b);
 for(let j=0;j<3;j++){
  let x=80+150*j;
  g+=muCell(x-54,64,108,48,muSpell(a,j),w.includes(a[j])?leaf:blush,'legend');
  g+=muCell(x-54,204,108,48,muSpell(b,j),w.includes(b[j])?leaf:blush,'legend');
 }
 let missing=b.map((v,j)=>w.includes(v)?-1:j).filter(j=>j>=0);
 a.forEach((v,i)=>{
  let old=w.includes(v),j=old?b.indexOf(v):missing.shift();
  let x=80+150*i,y=80+150*j;
  g+=seg(x,112,y,204,old?ink:clay,old?2.5:3,old?muDash:'');
 });
 return g+muKey(62,291,'保留的音类',ink)+muKey(270,291,'改变的音类',clay)
}
experiments.muPRL=c=>{
 diagram(c,'P、R、L 各改变一个和弦音，按转化后根音、三音、五音的次序重新排列',309,[muSelect('操作',muPrim,2),muSelect('根音',muNotes),muSelect('性质',muQuality)],(k,x,m)=>{
  let v=[x,m],t=muPRL(v,k),a=muChord(v),b=muAlign(a,muChord(t)),u=muPCdiff(a,b)[0],h=muPCdiff(b,a)[0];
  let g=muTop(muPrim[k]+'    ·    '+muChordName(v)+' → '+muSpelledName(b,t[1]));
  for(let i=0;i<3;i++)g+=text(80+150*i,51,['根音','三音','五音'][i]);
  g=muChordMap(g,a,b);
  return [g,stats(['共同音',muPCinter(a,b).map(x=>muSpell(a,a.indexOf(x))).join(' · ')],['移动',muSpell(a,a.indexOf(u))+' → '+muSpell(b,b.indexOf(h)),1],['半音',muD(u,h)],['所得和弦',muSpelledName(b,t[1])]),k]
 },muBtns(muPrim))
};
const muHexPath=x=>{
 let v=[[x,0]];for(let k of [0,1,2,0,1,2])v.push(muPRL(v.at(-1),k));
 return v
};
experiments.muHex=c=>{
 diagram(c,'六边形的每个顶点是一个和弦，沿 P、R、L 交替前进六步。中心表示始终保留的音类。',353,[muSelect('起始根音',muNotes),['步骤',0,6,2]],(x,k)=>{
  let a=muHexPath(x),p=muCircle(164,191,128,6),ch=a[k],common=a.map(muChord).reduce(muPCinter);
  let g=muTop('P → R → L    ·    沿六边形顺时针前进')+muFill(a.slice(0,6).map((_,j)=>p(j)),leaf,.55);
  for(let j=0;j<6;j++){
   g+=muSeg(p(j),p(j+1),j<k?ink:line,j<k?3.2:1.5)+muDisc(p(j+.5,109),14,muPaper,muPaper)+text(...p(j+.5,109),muPrim[j%3],'legend','middle','dy="5"')
  }
  for(let j=0;j<6;j++){
   let [u,v]=p(j);
   g+=muDisc([u,v],22,j===k%6?blush:muLake,ink,1.3)+text(u,v+5,muChordName(a[j]),'legend')
  }
  g+=muDisc(p(0,0),35,muPaper,leaf,3)+text(164,194,muN(common[0]),'legend')+text(379,94,'当前三和弦','legend');
  muChord(ch).forEach((v,i)=>g+=muCell(321,121+i*55,120,44,muSpell(muChord(ch),i),v===common[0]?blush:leaf,'legend'));
  g+=text(381,312,'中心为共同音');
  return [g,stats(['和弦',muChordName(ch)],['共同音',muN(common[0]),1],['下一步',k===6?'完成':muPrim[k%3]])]
 },[muP('起始',[0,0]),muP('半周',[0,3]),muP('闭合',[0,6])]);muPlay(c,1,6600)
};
experiments.muTorus=c=>{
 diagram(c,'以大三度和小三度为两个周期方向，将音网沿边界接合。相邻格点包含斜向的纯五度邻居。',337,[muSelect('中心音类',muNotes,7)],x=>{
  let p=(i,j)=>[72+i*106+j*29,252-57*j],h=(i,j)=>muMod(4*i+3*j),g=muTop('周期基本区域    ·    横向 +4，斜向 +3');
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   let u=h(i,j);
   for(let [a,b] of [[1,0],[0,1],[1,1]]){
    if(i+a>=3||j+b>=4)continue;
    let v=h(i+a,j+b),on=u===x||v===x;
    g+=muSeg(p(i,j),p(i+a,j+b),on?clay:line,on?2.5:1.3)
   }
  }
  for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   let [a,b]=p(i,j),h0=h(i,j),d=muD(h0,x);
   g+=muDisc([a,b],22,h0===x?blush:d>=3&&d<=5?leaf:muPaper,h0===x?clay:d>=3&&d<=5?ink:line,1.6)+text(a,b+5,muN(h0),'legend')
  }
  g+=muKey(47,303,'选中音类',clay)+muKey(265,303,'六个相邻音类',ink)+text(230,332,'边界外的邻居按周期重回另一侧');
  return [g,stats(['±3',muN(x-3)+' · '+muN(x+3)],['±4',muN(x-4)+' · '+muN(x+4)],['±5',muN(x-5)+' · '+muN(x+5),1])]
 },[muP('C',[0]),muP('G',[7]),muP('B♭',[10])])
};

experiments.muGroup=c=>{
 let mode=['Uʲ','R ∗ Uʲ'];
 diagram(c,'幂 U 等于先 R 后 L。沿大和弦和小和弦两个方向遍历十二个根音，再选择是否追加 R。',327,[muSelect('变换',mode,1),['幂 j',0,11,3],muSelect('根音',muNotes),muSelect('性质',muQuality)],(k,j,x,m)=>{
  let start=[x,m],u=N(12,i=>muApply(start,'RL'.repeat(i))),a=k?u.map(t=>muPRL(t,1)):u;
  let g=muTop('U = L ∗ R    ·    从 '+muChordName(start)+' 出发');
  for(let i=0;i<12;i++){
   let r=13+73*(i%6),y=47+118*Math.floor(i/6);
   g+=text(r+33,y+5,'j = '+i,i===j?'accent':'')+muCell(r,y+15,66,39,muChordName(u[i]),i===j?blush:muLake,'legend')+muCell(r,y+58,66,39,muChordName(a[i]),i===j?blush:leaf,'legend');
  }
  g+=text(230,295,'上排取 Uʲ，下排取所选变换')+text(230,321,'j = 3 时，R ∗ U³ 与 P 相同');
  return [g,stats(['中间和弦',muChordName(u[j])],['最终和弦',muChordName(a[j]),1],['不同根音',new Set(a.map(z=>z[0])).size]),k]
 },[muP('U³',[0,3,0,0]),muP('P 的分解',[1,3,0,0])])
};
experiments.muWord=c=>{
 let a=['L ∗ R ∗ P','P ∗ R ∗ L','R ∗ P ∗ R ∗ L ∗ R'];
 diagram(c,'从右到左作用，沿每一条和弦路径依次列出结果。前两条路径的终点一致。',317,[muSelect('根音',muNotes,2),muSelect('性质',muQuality,1),muSelect('选取字',['第一条','第二条','第三条'])],(x,m,k)=>{
  let g=muTop('从 '+muChordName([x,m])+' 出发    ·    依次执行'),ends=[];
  ['PRL','LRP','RLRPR'].forEach((w,i)=>{
   let y=66+90*i,v=[x,m],l=391/w.length;
   g+=text(12,y-19,a[i],i===k?'accent':'','start');
   for(let j=0;j<=w.length;j++){
    if(j){v=muApply(v,w[j-1]);g+=text(34+(j-.5)*l,y+11,w[j-1],i===k?'accent':'')}
    g+=muCell(8+j*l,y-11,52,40,muChordName(v),j===w.length?blush:i===k?leaf:muFaint,'legend')
   }
   ends.push(muChordName(v))
  });
  g+=text(230,307,'字的乘法    ·    最右侧操作最先执行');
  return [g,stats(['选中终点',ends[k],1],['前两条终点',ends[0]===ends[1]?'相同':'不同'])]
 },[muP('从 d 出发',[2,1,0]),muP('从 C 出发',[0,0,1])])
};
experiments.muComplement=c=>{
 let a=['P′','R′','L′'];
 diagram(c,'原黎曼变换移动一个音。补变换固定这个音，对其余两个音同时作相同的移调。',309,[muSelect('操作',a),muSelect('根音',muNotes),muSelect('性质',muQuality)],(k,x,m)=>{
  let s=[x,m],v=muChord(s),u=muPRL(s,k),d=[1,-2,1][k]*(1-2*m),r=[muMod(u[0]+d),u[1]],b=muAlign(v,muChord(r));
  let g=muTop(a[k]+'    ·    '+muChordName(s)+' → '+muSpelledName(b,r[1]));
  g+=text(230,50,'橙色两音同向移动 '+(d>0?'+':'')+d+' 半音');
  g=muChordMap(g,v,b);
  return [g,stats(['保留',muSpell(v,v.indexOf(muPCinter(v,b)[0])),1],['变动半音',d],['所得和弦',muSpelledName(b,r[1])]),k]
 },muBtns(a))
};
experiments.muMeter=c=>{
 const a=['2/4','3/4','4/4','6/8'];
 diagram(c,'同一小节内的时值单位、强弱与分组。六八拍由两组三个八分音符构成。',284,[muSelect('拍号',a,3)],k=>{
  let n=[2,3,4,6][k],size=n>=4?n/2:n,dx=420/n;
  let g=muTop(a[k]+'    ·    '+n+' 个'+(k===3?'八':'四')+'分音符单位');
  for(let j=0;j<n;j++){
   let strong=j===0,second=j===size,x=20+dx*(j+.5),v=strong?107:second?76:43;
   g+=rect(x-19,167-v,38,v,strong?clay:second?ink:sky,4)+text(x,192,j+1,'legend')+text(x,221,strong?'强':second?'次强':'弱',strong?'accent':'')
  }
  for(let i=0;i<n/size;i++)g+=path('M'+(24+i*size*dx)+' 236 v9 h'+(dx*size-8)+' v-9',ink,1.8);
  g+=text(230,278,k===3?'两个大拍，每个大拍含三个八分音符':k===2?'强弱、次强弱    ·    两个二拍组':'一个强拍起始的单拍组');
  return [g,stats(['单位数',n],['分母',k===3?8:4],['分组',N(n/size,()=>size).join(' + '),1]),k]
 },muBtns(a))
};
function muOnsets(g){
 let result=[],n=0;
 for(let i of g){result.push(n);n+=i}
 return result
}
function muGaps(a,n){return a.map((v,j)=>(j+1===a.length?a[0]+n:a[j+1])-v)}
function muRhythm(cx,cy,r,n,a,opts={}){
 let p=muCircle(cx,cy,r,n),g=muDisc([cx,cy],r,'none',line,1.6),l=opts.label!==false;
 const old=opts.on||ink;
 if(opts.fill!==false&&a.length>1){
  g+=muFill(a.map(i=>p(i)),opts.fill||leaf,.45)+muPoly(a.map(i=>p(i)),old,1.8,'',true)
 }
 for(let i=0;i<n;i++){
  let hit=a.includes(i),[x,y]=p(i,r+(opts.gap||19));
  g+=muDisc(p(i),hit?6.5:4.2,hit?old:muPaper,hit?old:line,1.4);
  if(l)g+=text(x,y+5,i,hit?'accent':'')
 }
 return g
}
experiments.muEven=c=>{
 diagram(c,'手稿的八点节奏与极大均衡构造。把起拍和相邻间隔分别表示在圆周和下方数列中。',347,[['脉冲 N',6,16,8],['起拍 m',2,6,4]],(n,m)=>{
  let b=N(m,j=>Math.floor(j*n/m)),p=muGaps(b,n);
  let g=muTop('手稿中的 8 点圆周    ·    均衡分配')+muRhythm(113,150,84,8,[0,3,4,6])+muRhythm(346,150,84,n,b,{on:clay,fill:muRose});
  g+=text(113,155,'N = 8','legend')+text(346,155,'N = '+n,'legend');
  g+=text(113,287,'手稿间隔 3 · 1 · 2 · 2')+text(346,287,'均衡间隔');
  p.forEach((v,i)=>g+=muCell(239+i*214/m,299,214/m-3,35,v,blush,'legend'));
  return [g,stats(['均衡起拍',b.join(' · ')],['最小间隔',Math.min(...p)],['最大间隔',Math.max(...p),1])]
 },[muP('8 取 4',[8,4]),muP('13 取 5',[13,5]),muP('16 取 5',[16,5])])
};
experiments.muOdd=c=>{
 const names=['8 点原图','16 点原题','均匀分布'];
 diagram(c,'连起起拍与对径点。两端都为起拍的直径用红色标出，单端起拍的直径用虚线表示。',311,[muSelect('节奏型',names,1),['循环平移',0,15,0]],(k,j)=>{
  let a=[[0,3,4,6],[0,4,6,10,13],[0,4,8,12]][k],n=k?16:8,b=a.map(x=>muMod(x+j,n)),p=muCircle(141,154,111,n),q=0,g='';
  g+=muRhythm(141,154,111,n,b,{fill:false});
  for(let i=0;i<n/2;i++){
   let l=b.includes(i),r=b.includes(i+n/2);
   if(l&&r)q++;
   if(l||r)g+=muSeg(p(i),p(i+n/2),l&&r?clay:line,l&&r?3.4:1.45,l&&r?'':muDash)
  }
  for(let i of b)g+=muDisc(p(i),7,b.includes(muMod(i+n/2,n))?clay:ink);
  g+=muCell(288,59,166,54,q?'存在对径起拍':'没有对径起拍',q?blush:leaf,'legend')+text(371,146,'周期 '+n)+text(371,181,'对径步长 '+n/2)+muKey(306,226,'两端都起拍',clay)+muKey(306,260,'单端起拍',line);
  return [g,stats(['对径点对数',q],['交集大小',q*2],['节奏奇性',q?'无':'有',1]),k]
 },muBtns(names))
};
const muContour=g=>g.map((x,i)=>{let h=g[(i+1)%g.length];return h<x?'−':h>x?'+':'0'});
const muRotate=(a,n)=>[...a.slice(n),...a.slice(0,n)];
const muRhythms=[[3,3,4,2,4],[4,2,4,3,3],[3,1,2,2]];
experiments.muContour=c=>{
 diagram(c,'按循环顺序比较相邻两段长度。末项与首项也相邻，改变起点只会使轮廓做循环移位。',305,[['起点移位',0,4,0],['比较第几段',1,5,5]],(k,v)=>{
  let a=muRotate(muRhythms[0],k),s=muContour(a),i=v-1,j=v%5,g=muTop('相邻间隔    ·    每一列与下一列比较');
  a.forEach((x,u)=>{
   let cx=60+85*u;
   g+=rect(cx-24,174-x*28,48,x*28,u===i?clay:u===j?muSlate:leaf)+text(cx,162-x*28,x,'legend');
   g+=muCell(cx-23,190,46,36,s[u],u===i?blush:muFaint,'legend');
  });
  g+=muKey(34,257,'当前间隔',clay)+muKey(289,257,'下一间隔',muSlate)+text(230,294,a[i]+' → '+a[j]+'    ·    '+s[i]+(i===4?'    末项回到首项':''));
  return [g,stats(['轮廓',s.join(' ')],['变化量',a[j]-a[i],1],['总长度',sum(a)])]
 },[muP('首项',[0,1]),muP('回到起点',[0,5]),muP('换起点',[2,1])])
};
experiments.muShadow=c=>{
 const names=['原题','另一例','8 点原图'];
 diagram(c,'一圈实心点为原起拍，另一圈实心点为相邻起拍的中点。下方通过循环移位比较两组轮廓。',380,[muSelect('节奏型',names),['原轮廓左移',0,4,3]],(k,z)=>{
  let d=muRhythms[[1,0,2][k]],a=muOnsets(d),h=a.map((x,j)=>x+d[j]/2),n=sum(d),w=muGaps(h,n),q=muContour(d),r=muContour(w),v=muRotate(q,z%d.length);
  let shift=q.findIndex((_,j)=>muRotate(q,j).join('')===r.join(''));
  let g=muTop('原节奏    ·    影子节奏'),p=muCircle(115,130,83,n),u=muCircle(345,130,83,n);
  g+=muRhythm(115,130,83,n,a,{label:false})+muRhythm(345,130,83,n,[],{label:false,fill:false});
  g+=muPoly(h.map(i=>u(i)),clay,2.1,'',true);
  for(let j=0;j<a.length;j++){
   g+=muDisc(p(h[j]),4.5,clay)+muDisc(u(h[j]),6.8,clay);
   let l=p(a[j],100),r=u(h[j],100);
   g+=text(l[0],l[1]+5,a[j])+text(r[0],r[1]+5,h[j])
  }
  g+=text(115,260,d.join(' · '))+text(345,260,w.join(' · '));
  [v,r].forEach((s,i)=>{
   let y=280+46*i;
   g+=text(12,y+24,i?'影子轮廓':'原轮廓平移','','start');
   s.forEach((x,t)=>g+=muCell(119+329*t/s.length,y,329/s.length-4,38,x,r[t]===v[t]?leaf:blush,'legend'))
  });
  return [g,stats(['当前对齐',v.join('')===r.join('')?'是':'否',1],['同构',shift<0?'否':'是'],['最少左移',shift<0?'—':shift])]
 },[muP('移位前',[0,0]),muP('对齐',[0,3]),muP('另一例',[1,0]),muP('8 点图',[2,0])])
};
experiments.muCoexist=c=>{
 diagram(c,'枚举同主音的大、小三和弦，核对每个音类是否都在所选自然大调及其关系小调内。',306,[muSelect('大调',muNotes),muSelect('和弦根音',muNotes)],(t,r)=>{
  let a=muScale(t),M=muChord([r,0]),m=muChord([r,1]),g=muTop(muN(t)+' 大调    ·    关系小调 '+muN(t-3));
  [a,M,m].forEach((u,i)=>{
   let y=57+77*i;
   g+=text(15,y,['音阶音类','大三和弦','小三和弦'][i],'','start');
   muNotes.forEach((v,j)=>g+=muCell(10+37*j,y+12,34,38,u.includes(j)?v:'·',u.includes(j)?a.includes(j)?leaf:blush:muFaint))
  });
  let v=muPCdiff(M,a),w=muPCdiff(m,a);
  g+=muKey(62,295,'在音阶内',ink)+muKey(249,295,'音阶外的音类',clay);
  return [g,stats(['大三缺少',v.map(muN).join(' · ')||'无'],['小三缺少',w.map(muN).join(' · ')||'无'],['同时包含',!v.length&&!w.length?'是':'否',1])]
 },[muP('C 大调',[0,0]),muP('同根 D',[0,2]),muP('同根 F♯',[0,6])])
};
for (const el of all("[data-panel]")) { const draw=experiments[el.dataset.panel]; if(draw)draw(el,el.dataset.args.split("|")); }
})();
