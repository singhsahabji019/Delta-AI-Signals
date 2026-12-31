(()=>{
 const style=document.createElement('style');
 style.textContent='.delta-fs{position:fixed;inset:0;z-index:100000;background:#08111f;color:#f4f7fb;display:flex;flex-direction:column;padding:env(safe-area-inset-top) 7px env(safe-area-inset-bottom);font-family:system-ui,sans-serif;box-sizing:border-box}.delta-fs[hidden]{display:none}.delta-fs-head{display:flex;align-items:center;justify-content:space-between;padding:6px 2px;gap:8px;flex:0 0 auto}.delta-fs-title{font-size:18px;font-weight:850}.delta-fs-close{border:1px solid #34465f;background:#17263b;color:white;border-radius:9px;padding:9px 13px}.delta-fs-tfs{display:flex;align-items:center;gap:9px;padding:4px 2px 7px;flex:0 0 auto}.delta-fs-tfs label{font-size:12px;color:#91a3bb}.delta-fs-tfs select{flex:1;max-width:150px;border:1px solid #34465f;background:#142238;color:#fff;border-radius:8px;padding:9px 12px;font-size:14px}.delta-fs-status{font-size:11px;color:#91a3bb;padding:2px 2px 5px;flex:0 0 auto}.delta-fs-wrap{flex:1 1 auto;min-height:0;min-width:0;border:1px solid #24334a;border-radius:9px;background:#091321;padding:3px;overflow:hidden}.delta-fs-canvas{width:100%;height:100%;display:block}.delta-fs-nav{display:flex;gap:6px;padding:6px 0 2px;flex:0 0 auto}.delta-fs-nav button{flex:1;min-width:0;border:1px solid #34465f;background:#17263b;color:white;border-radius:8px;padding:10px 8px;font-size:13px}.delta-fs-nav #deltaFsPlayPause{background:#174b3d;border-color:#27866d;font-weight:800}.delta-fs-note{display:none}';
 style.textContent += '.delta-fs{width:100vw!important;height:100dvh!important;min-height:100dvh!important;inset:0!important;padding:env(safe-area-inset-top) 4px env(safe-area-inset-bottom)!important;border:0!important;border-radius:0!important}.delta-fs-head{position:absolute!important;z-index:3;top:env(safe-area-inset-top)!important;left:6px!important;right:6px!important;padding:4px 6px!important;background:#08111fcc!important;border-radius:0 0 10px 10px!important}.delta-fs-title{font-size:14px!important}.delta-fs-close{padding:6px 9px!important;font-size:12px!important}.delta-fs-tfs{position:absolute!important;z-index:3;top:calc(env(safe-area-inset-top) + 38px)!important;left:8px!important;right:8px!important;width:max-content!important;max-width:calc(100vw - 16px)!important;padding:3px 6px!important;background:#08111fcc!important;border:1px solid #34465f!important;border-radius:9px!important;gap:5px!important}.delta-fs-tfs label{font-size:10px!important}.delta-fs-tfs select{padding:5px 8px!important;font-size:12px!important}.delta-fs-status{position:absolute!important;z-index:3;left:10px!important;bottom:calc(env(safe-area-inset-bottom) + 43px)!important;padding:3px 6px!important;background:#08111fcc!important;border-radius:6px!important;font-size:10px!important;pointer-events:none}.delta-fs-wrap{position:absolute!important;inset:0!important;width:100vw!important;height:100dvh!important;min-height:100dvh!important;border:0!important;border-radius:0!important;padding:0!important;overflow:hidden!important}.delta-fs-canvas{width:100%!important;height:100%!important}.delta-fs-nav{position:absolute!important;z-index:3;left:6px!important;right:6px!important;bottom:env(safe-area-inset-bottom)!important;padding:4px!important;background:#08111fcc!important;border-radius:10px 10px 0 0!important;gap:5px!important}.delta-fs-nav button{padding:7px 5px!important;font-size:11px!important}.delta-fs-note{display:none!important}';
document.head.appendChild(style);
 const panel=document.createElement('div');panel.className='delta-fs';panel.hidden=true;
 panel.innerHTML='<div class="delta-fs-head"><div><div class="delta-fs-title" id="deltaFsTitle"></div><div style="font-size:12px;color:#91a3bb">फुल स्क्रीन • केवल कैंडलस्टिक</div></div><button class="delta-fs-close" id="deltaFsClose">बंद करें ✕</button></div><div class="delta-fs-tfs" id="deltaFsTfs"><label for="deltaFsTimeframe">Timeframe</label><select id="deltaFsTimeframe"><option value="5m">5 मिनट</option><option value="10m" selected>10 मिनट</option><option value="30m">30 मिनट</option><option value="1h">1 घंटा</option><option value="1d">1 दिन</option></select></div><div class="delta-fs-status" id="deltaFsStatus">डेटा लोड हो रहा है…</div><div class="delta-fs-wrap"><canvas class="delta-fs-canvas" id="deltaFsCanvas"></canvas></div><div class="delta-fs-nav"><button id="deltaFsPrev">← Previous</button><button id="deltaFsPlayPause" aria-pressed="true">⏸ पॉज</button><button id="deltaFsNext">Next →</button></div><div class="delta-fs-note">कोई इंडिकेटर नहीं—सिर्फ OHLC कैंडल्स।</div>';
 document.body.appendChild(panel);
 const $=id=>document.getElementById(id);
 let symbol='',tf='10m',request=0,current=[],symbolList=[],symbolIndex=-1,zoom=1,pan=0,pricePan=0,priceZoom=1,autoTimer=null,isPlaying=true,tradeLevels={entry:null,sl:null,tp:null};
 function stopAuto(){if(autoTimer){clearInterval(autoTimer);autoTimer=null}}
 function startAuto(){stopAuto();isPlaying=true;$('deltaFsPlayPause').textContent='⏸ पॉज';$('deltaFsPlayPause').setAttribute('aria-pressed','true');if(symbolList.length>1)autoTimer=setInterval(()=>{if(!panel.hidden&&isPlaying)moveSymbol(1)},12000)}
 function close(){stopAuto();panel.hidden=true;document.body.style.overflow='';request++}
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
 $('deltaFsPlayPause').onclick=()=>{if(isPlaying){isPlaying=false;stopAuto();$('deltaFsPlayPause').textContent='▶ प्ले';$('deltaFsPlayPause').setAttribute('aria-pressed','false')}else{startAuto()}};
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)close()});
 function draw(c){
  if(c)current=c;
  const cv=$('deltaFsCanvas'),w=Math.max(280,cv.clientWidth||320),h=Math.max(180,cv.clientHeight||500),dpr=devicePixelRatio||1;
  cv.width=w*dpr;cv.height=h*dpr;
  const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);
  x.fillStyle='#0b0e11';x.fillRect(0,0,w,h);
  if(!current.length){x.fillStyle='#9aa4ad';x.font='13px system-ui';x.fillText('कैंडल डेटा उपलब्ध नहीं है।',14,28);return}
  const visible=Math.max(12,Math.min(current.length,Math.floor(110*zoom))),end=Math.max(1,current.length-Math.max(0,pan)),start=Math.max(0,end-visible),a=current.slice(start,end);
  const p={l:10,r:76,t:28,b:54},volH=Math.max(36,Math.min(68,h*.14)),priceBottom=h-p.b-volH,priceH=priceBottom-p.t,pw=w-p.l-p.r;
  const lo=Math.min(...a.map(v=>v.low)),hi=Math.max(...a.map(v=>v.high)),range=(hi-lo)||Math.max(1,hi*.002),pad=range*.08,baseLow=lo-pad,baseHigh=hi+pad,mid=(baseLow+baseHigh)/2,span=(baseHigh-baseLow)/priceZoom,low=mid-span/2,high=mid+span/2,shift=pricePan*span*.75;
  const y=v=>p.t+(high+shift-v)/span*priceH;
  const maxVol=Math.max(1,...a.map(v=>v.volume||0));
  x.font='10px system-ui';x.lineWidth=1;
  // TradingView-style chart grid and right price scale.
  for(let k=0;k<=6;k++){
   const val=high+shift-k*span/6,yy=p.t+k*priceH/6;
   x.strokeStyle='#20262d';x.beginPath();x.moveTo(p.l,yy);x.lineTo(w-p.r,yy);x.stroke();
   x.fillStyle='#9aa4ad';x.textAlign='left';x.fillText(fmt(val),w-p.r+7,yy+3);
  }
  const step=pw/a.length,cw=Math.max(1,Math.min(16,step*.68));
  // 3+ consecutive candles closing beyond an opposite-colour anchor candle.
  const multiBreakoutColors=new Map();
  for(let anchor=0;anchor<a.length-3;anchor++){
   const base=a[anchor],baseRed=base.close<base.open,baseGreen=base.close>base.open;
   if(!baseRed&&!baseGreen)continue;
   let j=anchor+1,run=[];
   while(j<a.length){
    const v=a[j],green=v.close>v.open,red=v.close<v.open;
    const confirms=baseRed?green&&v.close>base.high:baseGreen?red&&v.close<base.low:false;
    if(!confirms)break;
    run.push(j);j++;
   }
   if(run.length>=3){
    let extreme=run[0];
    for(const idx of run){if(baseRed?a[idx].low<a[extreme].low:a[idx].high>a[extreme].high)extreme=idx}
    multiBreakoutColors.set(extreme,baseRed?'bullish':'bearish');
   }
  }
  // Vertical time grid.
  for(let k=0;k<=5;k++){const xx=p.l+k*pw/5;x.strokeStyle='#171d24';x.beginPath();x.moveTo(xx,p.t);x.lineTo(xx,h-p.b);x.stroke()}
  // Volume histogram in a separate lower pane.
  x.fillStyle='#8b949e';x.textAlign='left';x.fillText('VOL',p.l+3,h-p.b+12);
  a.forEach((v,i)=>{
   const xx=p.l+i*step+step/2,up=v.close>=v.open,col=up?'#26a69a':'#ef5350';
   const vh=Math.max(1,(v.volume||0)/maxVol*(volH-17));
   x.globalAlpha=.55;x.fillStyle=col;x.fillRect(xx-cw/2,h-p.b+volH-vh,cw,vh);x.globalAlpha=1;
   let engulf=false,engulfType='';const prev=a[i-1];
   if(prev){const pb=prev.close<prev.open,pu=prev.close>prev.open,cb=v.close>v.open,cs=v.close<v.open;const bullish=pb&&cb&&v.open<=prev.close&&v.close>=prev.open;const bearish=pu&&cs&&v.open>=prev.close&&v.close<=prev.open;engulf=bullish||bearish;engulfType=bullish?'bullish':bearish?'bearish':''}
   const patternType=multiBreakoutColors.get(i)||engulfType;
   const color=patternType==='bullish'?'#2196f3':patternType==='bearish'?'#f5c542':col;
   x.strokeStyle=color;x.fillStyle=color;x.lineWidth=1.2;
   x.beginPath();x.moveTo(xx,y(v.high));x.lineTo(xx,y(v.low));x.stroke();
   const top=y(Math.max(v.open,v.close)),bottom=y(Math.min(v.open,v.close));
   x.fillRect(xx-cw/2,top,cw,Math.max(1,bottom-top));
   if(engulf||multiBreakoutColors.has(i)){x.strokeStyle=patternType==='bullish'?'#90caf9':'#fff0a6';x.strokeRect(xx-cw/2-.8,top-.8,cw+1.6,Math.max(2,bottom-top)+1.6)}
  });
  // Trade plan levels: entry, stop loss and target.
  [{key:'entry',label:'ENTRY',color:'#f5c542'},{key:'sl',label:'STOP LOSS',color:'#ef5350'},{key:'tp',label:'TARGET',color:'#26a69a'}].forEach(q=>{const v=tradeLevels[q.key];if(v==null||!Number.isFinite(v))return;const yy=y(v);if(yy<p.t||yy>priceBottom)return;x.save();x.setLineDash([6,4]);x.strokeStyle=q.color;x.lineWidth=1.5;x.beginPath();x.moveTo(p.l,yy);x.lineTo(w-p.r,yy);x.stroke();x.restore();x.fillStyle=q.color;x.fillRect(w-p.r+2,yy-9,p.r-4,18);x.fillStyle='#fff';x.font='bold 9px system-ui';x.textAlign='center';x.fillText(q.label+' '+fmt(v),w-p.r/2,yy+3)});
  // Last traded price guide and highlighted price label.
  const last=a[a.length-1],lastY=y(last.close);
  if(lastY>=p.t&&lastY<=priceBottom){
   x.save();x.setLineDash([4,4]);x.strokeStyle='#26a69a';x.beginPath();x.moveTo(p.l,lastY);x.lineTo(w-p.r,lastY);x.stroke();x.restore();
   x.fillStyle=last.close>=last.open?'#26a69a':'#ef5350';x.fillRect(w-p.r+2,lastY-9,p.r-4,18);
   x.fillStyle='#fff';x.textAlign='center';x.font='bold 10px system-ui';x.fillText(fmt(last.close),w-p.r/2,lastY+3);
  }
  // Time axis labels.
  x.strokeStyle='#303841';x.beginPath();x.moveTo(p.l,h-p.b);x.lineTo(w-p.r,h-p.b);x.stroke();
  x.fillStyle='#9aa4ad';x.font='10px system-ui';
  for(let k=0;k<=4;k++){const idx=Math.min(a.length-1,Math.floor(k*(a.length-1)/4)),v=a[idx];if(!v)continue;const xx=p.l+idx*step+step/2;x.textAlign=k===0?'left':k===4?'right':'center';const dt=new Date(v.time*1000);x.fillText(tf==='1d'?dt.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}):dt.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'}),xx,h-13)}
  // OHLC strip, similar to TradingView's chart legend.
  x.font='bold 11px system-ui';x.textAlign='left';x.fillStyle='#d1d4dc';
  x.fillText('O '+fmt(last.open)+'   H '+fmt(last.high)+'   L '+fmt(last.low)+'   C '+fmt(last.close),p.l,p.t-10);
  if(crosshairIndex!==null&&crosshairIndex>=0&&crosshairIndex<a.length){
   const v=a[crosshairIndex],xx=p.l+crosshairIndex*step+step/2,yy=y(v.close);
   x.save();x.setLineDash([3,3]);x.strokeStyle='#d1d4dc';x.lineWidth=1;x.beginPath();x.moveTo(xx,p.t);x.lineTo(xx,h-p.b);x.stroke();if(yy>=p.t&&yy<=priceBottom){x.beginPath();x.moveTo(p.l,yy);x.lineTo(w-p.r,yy);x.stroke()}x.restore();
   x.fillStyle='#273449';x.fillRect(Math.max(p.l,Math.min(w-p.r-88,xx-44)),h-p.b+2,88,15);x.fillStyle='#fff';x.font='9px system-ui';x.textAlign='center';x.fillText(new Date(v.time*1000).toLocaleString('en-IN',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}),Math.max(p.l+44,Math.min(w-p.r-44,xx)),h-p.b+13);
   x.fillStyle='#d1d4dc';x.font='bold 10px system-ui';x.textAlign='left';x.fillText('O '+fmt(v.open)+' H '+fmt(v.high)+' L '+fmt(v.low)+' C '+fmt(v.close)+' V '+fmt(v.volume||0),p.l,p.t+13);
  }
 } // Touch gestures: one finger pans, axis drags scale, two fingers zoom both axes. pinch = zoom, one-finger drag = horizontal history + vertical price pan.
 const canvas=$('deltaFsCanvas');canvas.style.touchAction='none';let pts=new Map(),lastPinch=0,lastX=0,lastY=0,priceAxisDrag=false,timeAxisDrag=false,gestureMoved=false,longPressTimer=null,crosshairIndex=null,lastTap=0;
 function pinchMetrics(){const p=[...pts.values()];if(p.length<2)return null;return{distance:Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y),centerY:(p[0].y+p[1].y)/2}}
 function clearLongPress(){if(longPressTimer){clearTimeout(longPressTimer);longPressTimer=null}}
 function resetChartView(){zoom=1;pan=0;pricePan=0;priceZoom=1;crosshairIndex=null;draw()}
 function pickCrosshair(clientX){const r=canvas.getBoundingClientRect(),w=r.width,visible=Math.max(12,Math.min(current.length,Math.floor(110*zoom))),end=Math.max(1,current.length-Math.max(0,pan)),start=Math.max(0,end-visible),a=current.slice(start,end),left=10,right=76,pw=w-left-right,step=pw/Math.max(1,a.length),idx=Math.max(0,Math.min(a.length-1,Math.floor((clientX-r.left-left)/step)));crosshairIndex=idx;draw()}
 canvas.addEventListener('pointerdown',e=>{
  canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size===1){lastX=e.clientX;lastY=e.clientY;gestureMoved=false;const r=canvas.getBoundingClientRect(),localX=e.clientX-r.left,localY=e.clientY-r.top;priceAxisDrag=localX>r.width-82;timeAxisDrag=localY>r.height-48&&!priceAxisDrag;clearLongPress();longPressTimer=setTimeout(()=>{if(pts.size===1&&!gestureMoved){pickCrosshair(e.clientX);$('deltaFsStatus').textContent='कैंडल विवरण • '+symbol+' • '+tf}},550)}
  else if(pts.size===2){clearLongPress();priceAxisDrag=false;timeAxisDrag=false;const m=pinchMetrics();lastPinch=m?m.distance:0;lastY=m?m.centerY:0;gestureMoved=true}
 });
 canvas.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId))return;
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size>=2){clearLongPress();const m=pinchMetrics();if(m){if(lastPinch>0&&m.distance>0)zoom=Math.max(.25,Math.min(8,zoom*lastPinch/m.distance));const dy=m.centerY-lastY;priceZoom=Math.max(.3,Math.min(8,priceZoom*Math.exp(-dy*.012)));lastPinch=m.distance;lastY=m.centerY;draw()}return}
  const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>4){gestureMoved=true;clearLongPress();crosshairIndex=null}
  const rect=canvas.getBoundingClientRect();
  if(timeAxisDrag){zoom=Math.max(.25,Math.min(8,zoom*Math.exp(-dx*.012)))}
  else if(priceAxisDrag){priceZoom=Math.max(.3,Math.min(8,priceZoom*Math.exp(-dy*.012)))}
  else if(gestureMoved){pan=Math.max(0,Math.min(Math.max(0,current.length-12),pan+Math.round(dx/Math.max(1,rect.width)*Math.max(12,Math.floor(120*zoom)))));pricePan+=dy/Math.max(1,rect.height)*1.8}
  draw();lastX=e.clientX;lastY=e.clientY
 });
 canvas.addEventListener('pointerup',e=>{
  clearLongPress();const wasTap=pts.size===1&&!gestureMoved;pts.delete(e.pointerId);const m=pinchMetrics();lastPinch=m?m.distance:0;
  if(wasTap){const now=Date.now();if(now-lastTap<350){resetChartView();lastTap=0}else{pickCrosshair(e.clientX);lastTap=now}}
  if(!pts.size){priceAxisDrag=false;timeAxisDrag=false;gestureMoved=false}
 });
 canvas.addEventListener('pointercancel',e=>{clearLongPress();pts.delete(e.pointerId);lastPinch=0;priceAxisDrag=false;timeAxisDrag=false});
 canvas.addEventListener('lostpointercapture',e=>{clearLongPress();pts.delete(e.pointerId);lastPinch=0;priceAxisDrag=false;timeAxisDrag=false});
 canvas.addEventListener('wheel',e=>{const r=canvas.getBoundingClientRect();if(e.clientX-r.left>r.width-82){e.preventDefault();priceZoom=Math.max(.3,Math.min(8,priceZoom*Math.exp(-e.deltaY*.002)));draw()}},{passive:false});
 async function load(){
  const id=++request,s=symbol,t=tf,sec=({'5m':300,'10m':600,'30m':1800,'1h':3600,'1d':86400})[t],base=t==='10m'?'5m':t,end=Math.floor(Date.now()/1000),start=end-sec*150;
  $('deltaFsStatus').textContent='डेटा लोड हो रहा है…';
  $('deltaFsTimeframe').value=t;
  try{
   let raw=await get(API+'/history/candles?resolution='+base+'&symbol='+encodeURIComponent(s)+'&start='+start+'&end='+end);
   if(id!==request)return;
   let c=(raw||[]).map(v=>({time:+v.time,open:+v.open,high:+v.high,low:+v.low,close:+v.close,volume:+v.volume})).filter(v=>Number.isFinite(v.close)&&Number.isFinite(v.high)&&Number.isFinite(v.low)).sort((a,b)=>a.time-b.time);
   if(t==='10m')c=aggregateTenMinute(c);if(c.length&&end-c.at(-1).time<sec)c.pop();
   draw(c);$('deltaFsStatus').textContent=c.length?s+' • '+t+' • '+c.length+' कैंडल्स':'इस टाइमफ्रेम का डेटा उपलब्ध नहीं है।';
  }catch(e){if(id===request){draw([]);$('deltaFsStatus').textContent='चार्ट लोड नहीं हुआ: '+e.message}}
 }
 $('deltaFsTimeframe').onchange=e=>{tf=e.target.value;load()};
 document.getElementById('list').addEventListener('click',e=>{
  const name=e.target.closest('.symbol');if(!name)return;
  symbolList=[...document.querySelectorAll('#list .card')].map(c=>({symbol:c.querySelector('.symbol')?.dataset.symbol||c.querySelector('.symbol')?.firstChild?.textContent.trim(),side:c.querySelector('.side')})).filter(x=>x.symbol&&x.side&&(x.side.classList.contains('buy')||x.side.classList.contains('sell')));
  symbol=name.dataset.symbol||name.firstChild?.textContent.trim();const card=name.closest('.card');const rowText=card?.innerText||'';const readLevel=(patterns)=>{for(const re of patterns){const m=rowText.match(re);if(m){const n=Number(String(m[1]).replace(/,/g,''));if(Number.isFinite(n)&&n>0)return n}}return null};tradeLevels={entry:readLevel([/(?:ENTRY|Entry Price)\s*[:@-]?\s*([0-9,.]+)/]),sl:readLevel([/(?:STOP\s*LOSS|STOPLOSS|\bSL\b)\s*[:@-]?\s*([0-9,.]+)/i]),tp:readLevel([/(?:TARGET|\bTP\b)\s*[:@-]?\s*([0-9,.]+)/i])};symbolIndex=symbolList.findIndex(x=>x.symbol===symbol);if(symbolIndex<0){symbolList.push({symbol});symbolIndex=symbolList.length-1}tf='10m';zoom=1;pan=0;pricePan=0;priceZoom=1;$('deltaFsTitle').textContent=symbol+' • Candlestick';panel.hidden=false;document.body.style.overflow='hidden';startAuto();load();
 });
 addEventListener('resize',()=>{if(!panel.hidden&&current.length)draw(current)});
})();