"use strict";
const $=id=>document.getElementById(id);
const trigrams='地雷水澤山火風天', gua='坤震坎兌艮離巽乾';
const dataset=readings.map(([name,quote,pair,trend,title,plain,step,caution],i)=>{
 const [upper,lower]=[...pair].map(v=>trigrams.indexOf(v));
 const label=upper===lower?name+'為'+pair[0]:pair+name;
 return {name,label,quote,upper,lower,pair,trend,title,plain,step,caution,no:i+1,code:upper*8+lower}
});
const byCode=Object.fromEntries(dataset.map(r=>[r.code,r]));
const icon=id=>'<svg aria-hidden="true" class="icon"><use href="#'+id+'"/></svg>';
function buildDisk(){
 let rings='',ticks='',symbols='',dots='';
 const circle=(r,width=1,color='#a7874e')=>'<circle r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+width+'"/>';
 for(let i=0;i<120;i++){
  const length=i%15===0?12:i%5===0?8:3;
  ticks+='<path transform="rotate('+i*3+')" d="M0 -185v'+length+'" stroke="#9f7844" stroke-width="'+(i%5===0?1.45:.8)+'"/>';
 }
 [7,6,2,4,0,1,5,3].forEach((code,k)=>{
  let marks='';
  for(let j=0;j<3;j++){
   marks+='<path stroke-width="8.4" stroke="#25221e" d="M-27 '+(-137+j*14.5)+(code&(4>>j)?'h54':'h22m10 0h22')+'"/>';
  }
  symbols+='<g transform="rotate('+45*k+')">'+marks+
   '<text transform="translate(0 -158) rotate('+(-45*k)+')" text-anchor="middle" dy=".34em" fill="#79572e" font-size="20.5" font-weight="600" font-family="Noto Serif TC,Songti TC,serif">'+gua[code]+'</text>'+
   '<path d="M0 -92V-169" stroke="#ae905b" stroke-width=".8" opacity=".74" transform="rotate(22.5)"/>'+
   '<path d="M0 -183l4 -6 -4 -6 -4 6Z" fill="'+(k%2?'#aa8548':'#a33621')+'"/></g>';
  dots+='<g transform="rotate('+k*45+')"><circle cy="-87" r="2.2" fill="#9b733c"/></g>';
 });
 rings=circle(189,.9)+circle(172,.85)+circle(93,.9)+circle(80,.85);
 $('disk').innerHTML='<svg viewBox="-200 -200 400 400" xmlns="http://www.w3.org/2000/svg">'+
 '<defs><filter id="ink"><feTurbulence type="fractalNoise" baseFrequency=".48" numOctaves="3" seed="8" result="grain"/><feColorMatrix in="grain" type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in2="SourceGraphic" mode="multiply"/></filter>'+
 '<linearGradient id="soot" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#403d37"/><stop offset=".7" stop-color="#1c1a17"/><stop offset="1" stop-color="#393630"/></linearGradient></defs>'+
 '<g class="wheel">'+rings+ticks+symbols+dots+'</g>'+
 '<g class="heart"><circle r="72" fill="#f8f1df" stroke="#3e3526" stroke-width="1.3"/><g fill="url(#soot)" filter="url(#ink)"><path d="M0 -72A72 72 0 0 1 0 72A36 36 0 0 1 0 0A36 36 0 0 0 0 -72"/><circle cy="-36" r="10.5"/></g><circle cy="36" r="10.5" fill="#fff9ed"/></g></svg>';
}
function hex(code,changes=0){
 let bars='';
 for(let i=5;i>=0;i--)bars+='<b class="'+((code>>i)&1?'yang':'yin')+((changes>>i)&1?' change':'')+'"></b>';
 return '<div class="hex" aria-hidden="true">'+bars+'</div>';
}
function toss(){
 const coins=crypto.getRandomValues(new Uint8Array(18));
 return Array.from({length:6},(_,i)=>6+(coins[i*3]&1)+(coins[i*3+1]&1)+(coins[i*3+2]&1));
}
function readLines(lines){
 let code=0,changes=0;
 lines.forEach((n,i)=>{code|=(n&1)<<i;if(n===6||n===9)changes|=1<<i});
 return {code,changes,main:byCode[code],next:changes?byCode[code^changes]:null};
}
const info=r=>'第 '+r.no+' 卦　'+gua[r.upper]+'上'+gua[r.lower]+'下';
const item=(key,value)=>'<div class="lineitem"><h3>'+key+'</h3><p>'+value+'</p></div>';
function reading(r,changes=0){
 return '<div class="row">'+hex(r.code,changes)+'<div><div class="meta">'+info(r)+'</div><h2>'+r.label+'</h2></div></div>'+
 '<div class="choice"><strong>'+r.trend+'</strong><span>'+r.title+'</span></div>'+
 item('白話解卦',r.plain)+item('下一步',r.step)+item('要留意',r.caution)+
 '<div class="quote"><small>《易經・象傳》</small>'+r.quote+'</div>';
}
let current=null,busy=false,toastTimer;
const historyKey='yinian.entries.v1';
function loadHistory(){
 try{
  let data=JSON.parse(localStorage.getItem(historyKey)||'[]');
  if(!Array.isArray(data))return [];
  return data.filter(d=>d&&typeof d.q==='string'&&Number.isSafeInteger(d.id)&&Array.isArray(d.lines)&&d.lines.length===6&&d.lines.every(n=>[6,7,8,9].includes(n)));
 }catch{return []}
}
function storeHistory(entries){
 try{localStorage.setItem(historyKey,JSON.stringify(entries));return true}catch{return false}
}
function toast(msg){
 clearTimeout(toastTimer);$('toast').textContent=msg;toastTimer=setTimeout(()=>$('toast').textContent='',2800);
}
function home(){
 if(busy)return;
 $('result').hidden=true;$('home').hidden=false;current=null;
 window.scrollTo(0,0);
}
function showResult(entry,saved=false){
 current=entry;
 const {main,changes,next}=readLines(entry.lines);
 const changing=entry.lines.map((n,i)=>changes&(1<<i)?['初爻','二爻','三爻','四爻','五爻','上爻'][i]:'').filter(Boolean);
 const nextInfo=next?'<details><summary>變卦・'+next.label+'　｜　'+changing.length+' 個變爻</summary><div class="detail"><div class="row">'+hex(next.code)+'<b>'+next.trend+' · '+next.title+'</b></div><p>'+next.plain+'</p><p>若情況有變，'+next.step+'</p><p class="meta">紅點標出本卦的變爻（'+changing.join('、')+'）。變卦提供另一個思考角度，不代表必然的結果。</p></div></details>':'<p class="note">這次沒有變爻，以本卦的指引為主。</p>';
 $('home').hidden=true;
 $('result').innerHTML=(entry.q?'<p class="asked"></p>':'')+reading(main,changes)+nextInfo+
 '<div class="actions"><button id="again">再問一事</button><button class="primary" id="save" '+(saved?'disabled':'')+'>'+(saved?'已儲存':'儲存紀錄')+'</button></div>'+
 '<p class="note">卦象供自我反思，做決定時也請衡量實際情況。</p>';
 if(entry.q)$('result').querySelector('.asked').textContent='「'+entry.q+'」';
 $('save').onclick=()=>{
  const old=loadHistory();
  if(!storeHistory([entry,...old.filter(e=>e.id!==entry.id)]))return toast('瀏覽器無法寫入紀錄，請檢查儲存權限。');
  $('save').disabled=true;$('save').textContent='已儲存';toast('已存到這個瀏覽器');
 };
 $('again').onclick=()=>{$('question').value='';home()};
 $('result').hidden=false;
 const heading=$('result').querySelector('h2');floatText(heading,main.label);heading.tabIndex=-1;heading.focus({preventScroll:true});
 window.scrollTo(0,0);
}
$('brand').onclick=home;
$('ask').onsubmit=async ev=>{
 ev.preventDefault();if(busy)return;
 busy=true;
 const entry={id:Date.now(),q:$('question').value.trim(),lines:toss()};
 $('question').blur();
 try{await ritual(entry)}catch(err){console.warn('動畫略過',err)}
 finally{busy=false}
 showResult(entry);
};
const panel=$('panel'),content=$('content');
function showPanel(title,markup){
 $('panelTitle').textContent=title;content.innerHTML=markup;
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
}
$('dismiss').onclick=()=>panel.close();
panel.onclick=e=>{if(e.target===panel){const b=panel.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close()}};
$('guide').onclick=()=>showPanel('如何起卦','<div class="guide"><h3>一次想一個選擇</h3><p>把問題問得具體一些，例如「我這週適合主動約對方談談嗎？」如果有兩個選項，先挑一個來問。你可以寫下來，也可以只在心裡默念。</p><h3>按一次「起一卦」</h3><p>網頁會在裝置上模擬擲三枚銅錢，共擲六次，由下往上排成六爻。每枚隨機得 2 或 3，合計 7、9 畫實線，6、8 畫斷線。遇到 6 或 9，陰陽互換後得到變卦。</p><h3>先看當下能做什麼</h3><p>宜進是主動嘗試，宜守是維持現況，宜緩是等條件成熟，宜退是減少投入，宜變則提醒你換個做法。看看「下一步」能不能幫你做出選擇。</p><h3>關於解讀與隱私</h3><p>原文取自<a href="https://zh.wikisource.org/wiki/周易/大象" target="_blank" rel="noopener noreferrer">《周易・大象傳》</a>。白話與行動建議依各卦意象撰寫，供反思參考。問題不影響隨機結果，也不會上傳。按下儲存後，問題與卦象才會留在這個瀏覽器。</p></div>');
function catalog(query='',offset=0){
 showPanel('六十四卦','<label class="find">'+icon('search')+'<input type="search" placeholder="搜尋卦名、卦序或進退方向" aria-label="搜尋六十四卦" id="searchGua"></label><div class="grid"></div>');
 const search=$('searchGua'),grid=content.querySelector('.grid');
 function render(){
  const term=search.value.trim().replaceAll('恒','恆').replaceAll('无','無').replaceAll('遁','遯').replace(/[第卦\s]/g,'');
  grid.replaceChildren();
  for(const r of dataset){
   if(!(r.label+r.trend+gua[r.upper]+gua[r.lower]+r.title).includes(term)&&Number(term)!==r.no)continue;
   const b=document.createElement('button');b.className='cell';
   b.innerHTML=hex(r.code)+'<span>'+r.label+'</span><small>'+r.no+' · '+r.trend+'</small>';
   b.onclick=()=>{
    const top=panel.scrollTop;
    showPanel('卦象解讀',reading(r)+'<div class="actions"><button id="back">返回六十四卦</button></div>');
    $('back').onclick=()=>catalog(search.value,top);$('dismiss').focus({preventScroll:true});
   };
   grid.appendChild(b);
  }
  if(!grid.children.length)grid.innerHTML='<p class="empty" style="grid-column:1/-1">查無此卦，試試「乾」或「宜進」。</p>';
 }
 search.value=query;search.oninput=render;render();panel.scrollTop=offset;
}
$('catalog').onclick=()=>catalog();
function historyPanel(){
 let entries=loadHistory();
 showPanel('卜卦紀錄','<p class="meta">只顯示你在這個瀏覽器主動儲存的紀錄。</p>');
 if(!entries.length)content.insertAdjacentHTML('beforeend','<p class="empty">還沒有紀錄。<br>起卦後，按「儲存紀錄」就能回來查看。</p>');
 entries.forEach(e=>{
  const {main}=readLines(e.lines);
  const row=document.createElement('div');row.className='record';
  row.innerHTML='<button>'+hex(main.code)+'<span><strong></strong><small class="meta"></small></span></button><button class="bin" aria-label="刪除這筆紀錄">'+icon('bin')+'</button>';
  row.querySelector('strong').textContent=e.q||main.label+' · '+main.title;
  row.querySelector('small').textContent=new Date(e.id).toLocaleString('zh-TW',{month:'numeric',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})+'　'+main.label+' · '+main.trend;
  row.firstChild.onclick=()=>{panel.close();showResult(e,true)};
  row.lastChild.onclick=()=>{
   showPanel('刪除這筆紀錄？','<p>刪除後將無法復原。</p><div class="actions"><button id="cancel">取消</button><button id="remove" class="primary">確認刪除</button></div>');
   $('cancel').onclick=historyPanel;
   $('remove').onclick=()=>{
    if(!storeHistory(loadHistory().filter(d=>d.id!==e.id))){$('panelTitle').textContent='無法刪除，請檢查儲存權限';return}
    if(current?.id===e.id){$('save').disabled=false;$('save').textContent='儲存紀錄'}
    historyPanel()
   }
  };
  content.appendChild(row);
 });
}
$('history').onclick=historyPanel;
buildDisk();
launch();

