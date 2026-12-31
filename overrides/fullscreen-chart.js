(()=>{
 const style=document.createElement('style');
 style.textContent='.delta-fs{position:fixed;inset:0;z-index:100000;background:#08111f;color:#f4f7fb;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 12px env(safe-area-inset-bottom);font-family:system-ui,sans-serif}.delta-fs[hidden]{display:none}.delta-fs-head{display:flex;align-items:center;justify-content:space-between;padding:12px 2px;gap:10px}.delta-fs-title{font-size:18px;font-weight:850}.delta-fs-close{border:1px solid #34465f;background:#17263b;color:white;border-radius:9px;padding:9px 13px}.delta-fs-tfs{display:flex;gap:7px;flex-wrap:wrap;padding:8px 0 12px}.delta-fs-tfs button{border:1px solid #24334a;background:#142238;color:#91a3bb;border-radius:7px;padding:9px 12px}.delta-fs-tfs button.active{background:#203d62;border-color:#69a7ff;color:white}.delta-fs-status{font-size:12px;color:#91a3bb;padding:3px 2px 8px}.delta-fs-wrap{flex:1;min-height:0;border:1px solid #24334a;border-radius:12px;background:#091321;padding:8px}.delta-fs-canvas{width:100%;height:100%;display:block}.delta-fs-nav{display:flex;gap:6px;padding:8px 0 2px}.delta-fs-nav button{flex:1;min-width:0;border:1px solid #34465f;background:#17263b;color:white;border-radius:8px;padding:8px 10px;font-size:13px}.delta-fs-note{font-size:11px;color:#91a3bb;padding:6px 2px}';
 document.head.appendChild(style);
 const panel=document.createElement('div');panel.className='delta-fs';panel.hidden=true;
 panel.innerHTML='<div class="delta-fs-head"><div><div class="delta-fs-title" id="deltaFsTitle"></div><div style="font-size:12px;color:#91a3bb">फुल स्क्रीन • केवल कैंडलस्टिक</div></div><button class="delta-fs-close" id="deltaFsClose">बंद करें ✕</button></div><div class="delta-fs-tfs" id="deltaFsTfs"><button class="active" data-tf="5m">5 मिनट</button><button data-tf="10m">10 मिनट</button><button data-tf="30m">30 मिनट</button><button data-tf="1h">1 घंटा</button><button data-tf="1d">1 दिन</button></div><div class="delta-fs-status" id="deltaFsStatus">डेटा लोड हो रहा है…</div><div class="delta-fs-wrap"><canvas class="delta-fs-canvas" id="deltaFsCanvas"></canvas></div><div class="delta-fs-nav"><button id="deltaFsPrev">← Previous</button><button id="deltaFsNext">Next →</button></div><div class="delta-fs-note">कोई इंडिकेटर नहीं—सिर्फ OHLC कैंडल्स।</div>';
 document.body.appendChild(panel);
 const $=id=>document.getElementById(id);
 let symbol='',tf='5m',request=0,current=[],symbolList=[],symbolIndex=-1,zoom=1,pan=0,pricePan=0;
 function close(){panel.hidden=true;document.body.style.overflow='';request++}
 $('deltaFsClose').onclick=close;
 function moveSymbol(step){
  if(!symbolList.length)return;
  symbolIndex=(symbolIndex+step+symbolList.length)%symbolList.length;
  symbol=symbolList[symbolIndex].symbol;
  $('deltaFsTitle').textContent=symbol+' • Candlestick';
  load();
 }
 $('deltaFsPrev').onclick=()=>moveSymbol(-1);
 $('deltaFsNext').onclick=()=>moveSymbol(1);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
 function draw(c){
  if(c)current=c;const cv=$('deltaFsCanvas'),w=Math.max(280,cv.clientWidth||320),h=Math.max(300,cv.clientHeight||500),dpr=devicePixelRatio||1;
  cv.width=w*dpr;cv.height=h*dpr;const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,h);
  if(!current.length){x.fillStyle='#91a3bb';x.font='14px system-ui';x.fillText('कैंडल डेटा उपलब्ध नहीं है।',14,28);return}
  const visible=Math.max(12,Math.min(current.length,Math.floor(120*zoom))),end=Math.max(1,current.length-Math.max(0,pan)),start=Math.max(0,end-visible),a=current.slice(start,end);
  const p={l:12,r:66,t:16,b:25},pw=w-p.l-p.r,ph=h-p.t-p.b,lo=Math.min(...a.map(v=>v.low)),hi=Math.max(...a.map(v=>v.high)),range=hi-lo||1,shift=pricePan*range*.75,y=v=>p.t+(hi+shift-v)/range*ph;
  x.strokeStyle='#1b2b40';x.lineWidth=1;x.font='10px system-ui';x.fillStyle='#91a3bb';
  for(let k=0;k<=5;k++){const val=hi+shift-k*range/5,yy=p.t+k*ph/5;x.beginPath();x.moveTo(p.l,yy);x.lineTo(w-p.r,yy);x.stroke();x.textAlign='left';x.fillText(fmt(val),w-p.r+7,yy+3)}
  const step=pw/a.length,cw=Math.max(2,Math.min(18,step*.64));
  a.forEach((v,i)=>{const prev=a[i-1];let engulf=false;if(prev){const prevBear=prev.close<prev.open,prevBull=prev.close>prev.open,curBull=v.close>v.open,curBear=v.close<v.open;engulf=(prevBear&&curBull&&v.open<=prev.close&&v.close>=prev.open)||(prevBull&&curBear&&v.open>=prev.close&&v.close<=prev.open)}const xx=p.l+i*step+step/2,col=engulf?'#ffd43b':(v.close>=v.open?'#20c997':'#ff647c');x.strokeStyle=col;x.fillStyle=col;x.lineWidth=1.5;x.beginPath();x.moveTo(xx,y(v.high));x.lineTo(xx,y(v.low));x.stroke();const top=y(Math.max(v.open,v.close)),bottom=y(Math.min(v.open,v.close));x.fillRect(xx-cw/2,top,cw,Math.max(1.5,bottom-top))});
  x.fillStyle='#91a3bb';x.textAlign='left';x.fillText(new Date(a[0].time*1000).toLocaleString('en-IN'),p.l,h-7);x.textAlign='right';x.fillText(new Date(a.at(-1).time*1000).toLocaleString('en-IN'),w-p.r,h-7)
 }
 // Touch gestures: pinch = zoom, one-finger drag = horizontal history + vertical price pan.
 const canvas=$('deltaFsCanvas');canvas.style.touchAction='none';let pts=new Map(),lastPinch=0,lastX=0,lastY=0;
 function pinchDistance(){const p=[...pts.values()];return p.length>=2?Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y):0}
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size===1){lastX=e.clientX;lastY=e.clientY}else if(pts.size===2)lastPinch=pinchDistance()});
 canvas.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pts.size>=2){const d=pinchDistance();if(lastPinch>0&&d>0){zoom=Math.max(.25,Math.min(8,zoom*lastPinch/d));draw()}lastPinch=d}else{const dx=e.clientX-lastX,dy=e.clientY-lastY;const rect=canvas.getBoundingClientRect();pan=Math.max(0,Math.min(Math.max(0,current.length-12),pan+Math.round(dx/Math.max(1,rect.width)*Math.max(12,Math.floor(120*zoom)))));pricePan+=dy/Math.max(1,rect.height)*1.8;draw();lastX=e.clientX;lastY=e.clientY}});
 canvas.addEventListener('pointerup',e=>{pts.delete(e.pointerId);lastPinch=pts.size===2?pinchDistance():0});canvas.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);lastPinch=0});canvas.addEventListener('lostpointercapture',e=>{pts.delete(e.pointerId);lastPinch=0});
 async function load(){
  const id=++request,s=symbol,t=tf,sec=({'5m':300,'10m':600,'30m':1800,'1h':3600,'1d':86400})[t],base=t==='10m'?'5m':t,end=Math.floor(Date.now()/1000),start=end-sec*150;
  $('deltaFsStatus').textContent='डेटा लोड हो रहा है…';
  $('deltaFsTfs').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.tf===t));
  try{
   let raw=await get(API+'/history/candles?resolution='+base+'&symbol='+encodeURIComponent(s)+'&start='+start+'&end='+end);
   if(id!==request)return;
   let c=(raw||[]).map(v=>({time:+v.time,open:+v.open,high:+v.high,low:+v.low,close:+v.close,volume:+v.volume})).filter(v=>Number.isFinite(v.close)&&Number.isFinite(v.high)&&Number.isFinite(v.low)).sort((a,b)=>a.time-b.time);
   if(t==='10m')c=aggregateTenMinute(c);if(c.length&&end-c.at(-1).time<sec)c.pop();
   draw(c);$('deltaFsStatus').textContent=c.length?s+' • '+t+' • '+c.length+' कैंडल्स':'इस टाइमफ्रेम का डेटा उपलब्ध नहीं है।';
  }catch(e){if(id===request){draw([]);$('deltaFsStatus').textContent='चार्ट लोड नहीं हुआ: '+e.message}}
 }
 $('deltaFsTfs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tf=b.dataset.tf;load()});
 document.getElementById('list').addEventListener('click',e=>{
  const name=e.target.closest('.symbol');if(!name)return;
  symbolList=[...document.querySelectorAll('#list .card')].map(c=>({symbol:c.querySelector('.symbol')?.dataset.symbol||c.querySelector('.symbol')?.firstChild?.textContent.trim(),side:c.querySelector('.side')})).filter(x=>x.symbol&&x.side&&(x.side.classList.contains('buy')||x.side.classList.contains('sell')));
  symbol=name.dataset.symbol||name.firstChild?.textContent.trim();symbolIndex=symbolList.findIndex(x=>x.symbol===symbol);tf='5m';zoom=1;pan=0;pricePan=0;$('deltaFsTitle').textContent=symbol+' • Candlestick';panel.hidden=false;document.body.style.overflow='hidden';load();
 });
 addEventListener('resize',()=>{if(!panel.hidden&&current.length)draw(current)});
})();