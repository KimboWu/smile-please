"use strict";
function floatText(node,word){
 node.replaceChildren();
 [...word].forEach((letter,i)=>{
  const part=document.createElement('span');
  part.textContent=letter;part.style.setProperty('--i',i);node.appendChild(part)
 });
}
function drawArray(){
 const ring=(r,marks='')=>'<circle r="'+r+'" '+marks+'/>';
 const layer=paths=>'<svg viewBox="-200 -200 400 400">'+paths+'</svg>';
 const repeat=(n,p)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+360*i/n+')">'+p+'</g>').join('');
 $('rings').innerHTML=layer(ring(195)+ring(188)+ring(176)+repeat(96,'<path d="M0-188v7"/>')+repeat(8,'<path d="M-6-195L0-204L6-195L0-186Z" fill="#ffe09e"/><path d="M0-205v-12"/>'))+
 layer(ring(120)+ring(114,'stroke-dasharray="4 6"')+repeat(8,'<path d="M0-171Q9-132 88-88Q37-96 0-171ZM0-171Q-9-132-88-88Q-37-96 0-171Z" opacity=".56"/><circle cy="-171" r="3"/>'))+
 layer(ring(101)+ring(92)+repeat(12,'<path d="M0-106L6-97 0-88 -6-97Z"/><circle cy="-97" r="2" fill="#fff6c1"/>'));
 $('sigils').innerHTML=[...'乾巽坎艮坤震離兌'].map((s,i)=>{
  const angle=i*Math.PI/4;
  return '<i style="--i:'+i+';--x:calc(var(--size) * '+(.353*Math.sin(angle)).toFixed(4)+');--y:calc(var(--size) * '+(-.353*Math.cos(angle)).toFixed(4)+')"><span>'+s+'</span></i>'
 }).join('');
}
function particles(canvas,active){
 const ctx=canvas.getContext('2d');if(!ctx)return ()=>{};
 const tau=Math.PI*2,rand=Math.random;
 let w=0,h=0,cx,cy,r,frame,last=0,stopped=false;
 function size(){
  const scale=Math.min(2,devicePixelRatio||1);
  w=canvas.clientWidth;h=canvas.clientHeight;
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  if(active){const b=$('altar').getBoundingClientRect();r=$('altar').offsetWidth/2;cx=w/2;cy=h*.47+($('stageWords').offsetHeight-$('stageText').offsetHeight)/2}
 }
 const lights=Array.from({length:active?124:34},()=>[rand(),rand(),rand()*tau,.45+rand()*1.2]);
 const gold=active?'#ffdb86':'#cf8d2f',jade=active?'#97fff3':'#fff9c9';
 function dot(x,y,z,b,col){
  ctx.globalAlpha=Math.max(0,Math.min(1,b));ctx.fillStyle=col;
  ctx.beginPath();ctx.arc(x,y,z,0,tau);ctx.fill();
 }
 function draw(now){
  if(stopped)return;
  frame=requestAnimationFrame(draw);
  if(now-last<(active?14:40))return;
  last=now;
  ctx.clearRect(0,0,w,h);
  if(!active&&($('home').hidden||!$('rite').hidden||$('panel').open))return;
  const t=now/1000;
  for(const [a,b,phase,z] of lights){
   const u=(b+t*z*(active?.063:.019))%1,x=w*a+Math.sin(phase+t*.95)*17,y=h*(1-u),alpha=(.55+.4*Math.sin(phase+t*2))*Math.sin(u*Math.PI);
   const color=phase<4.5?gold:jade;
   dot(x,y,z*3,alpha*.14,color);dot(x,y,z,alpha,color);
  }
  if(!active)return;
  ctx.globalCompositeOperation='lighter';
  for(let k=0;k<4;k++){
   const start=t*(k%2?-1.45:1.18)+k*1.65;
   for(let j=0;j<65;j++){
    const f=j/65,a=start+(k%2?1:-1)*f*1.75;
    const radius=r*(1.1+.08*Math.cos(3*a+t*.6)+.21*f);
    const x=cx+Math.cos(a)*radius,y=cy+Math.sin(a)*radius*(k%2?.89:1.02);
    dot(x,y,1.8-f,1-f,k%2?jade:gold);
    if(!j){dot(x,y,9,.12,gold);dot(x,y,3,.95,'#fff7d4')}
   }
  }
  for(let i=0;i<50;i++){
   const u=(t*.56+i*.137)%1,a=i*2.4+u*3;
   const d=r*(1.45-1.14*u);
   dot(cx+Math.cos(a)*d,cy+Math.sin(a)*d,1.6-u,.72*Math.sin(u*Math.PI),i%2?gold:jade);
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
 }
 size();window.addEventListener('resize',size);frame=requestAnimationFrame(draw);
 return ()=>{stopped=true;cancelAnimationFrame(frame);window.removeEventListener('resize',size)}
}
async function ritual(entry){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const {code,changes,main}=readLines(entry.lines);
 const root=$('rite'),words=$('stageWords'),caption=$('stageText'),skip=$('skip');
 let stop=()=>{},cancelled=false,finish=()=>{};
 function wait(ms){return new Promise(resolve=>{const id=setTimeout(resolve,ms);finish=()=>{clearTimeout(id);resolve()}})}
 function end(){cancelled=true;finish()}
 const escape=e=>{if(e.key==='Escape')end()};
 try{
  root.hidden=false;drawArray();
  document.querySelector('main').inert=true;document.querySelector('header').inert=true;
  skip.onclick=end;skip.focus({preventScroll:true});document.addEventListener('keydown',escape);
  floatText(words,'一念起卦');caption.textContent='凝神靜心';
  $('answerLines').innerHTML=hex(code,changes);
  const bars=$('answerLines').querySelectorAll('b');
  stop=particles($('stars'),true);
  await wait(1030);
  for(let i=0;i<6&&!cancelled;i++){
   bars[5-i].classList.add('risen');
   caption.textContent=['初爻','二爻','三爻','四爻','五爻','上爻'][i]+'　·　'+['老陰','少陽','少陰','老陽'][entry.lines[i]-6];
   await wait(490)
  }
  if(cancelled)return;
  root.classList.add('seal');floatText(words,main.label);
  caption.innerHTML='<strong>'+main.trend+'</strong>　'+main.title;
  await wait(1350);
 }finally{
  stop();root.hidden=true;root.classList.remove('seal');skip.onclick=null;
  document.removeEventListener('keydown',escape);
  document.querySelector('main').inert=false;document.querySelector('header').inert=false
 }
}
function launch(){
 floatText($('home').querySelector('h1'),'心有一問');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let stop=()=>{};
 function ambient(){stop();if(!reduced.matches)stop=particles($('motes'),false)}
 ambient();reduced.addEventListener?.('change',ambient);
 if(location.protocol!=='https:'&&location.hostname!=='127.0.0.1'&&location.hostname!=='localhost')return;
 const standalone=navigator.standalone||matchMedia('(display-mode: standalone)').matches;
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 $('install').hidden=!!standalone||!ios;
 let offline=false;
 $('install').onclick=()=>showPanel('加入 iPhone 主畫面','<div class="guide"><h3>用 Safari 開啟一念</h3><p>點選「分享」，往下滑找到「加入主畫面」。若找不到，請到「編輯動作」加入這個選項。</p><h3>打開為網頁 App</h3><p>如果有這個開關，請開啟後點「加入」。回到主畫面點「一念卜卦」，首次請連網開啟。</p><p class="note">'+(offline?'目前瀏覽器已備妥離線檔案。':'離線檔案尚未確認，請保持連線。')+'</p></div>');
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(()=>{offline=true}).catch(()=>{});
}

