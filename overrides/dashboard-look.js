(()=>{
const css=`
:root{color-scheme:dark}
/* List-only dashboard; full-screen chart remains available when a coin name is tapped. */
body #chart,body #chartContainer,body #mainChart,body #priceChart,body .chart-container,body .chart-wrapper,body .chart-card,body .tradingview-widget-container{display:none!important}
body canvas:not(.delta-fs-canvas){display:none!important}
body{background:#17191e!important;color:#e7e9ed!important;font-family:Arial,system-ui,sans-serif!important}
#deltaExchangeDash{padding:12px 14px 18px;background:#17191e;color:#e7e9ed}
#deltaExchangeDash .top{display:flex;align-items:center;gap:10px;margin-bottom:18px}
#deltaExchangeDash .round{width:38px;height:38px;border:1px solid #343841;border-radius:50%;display:grid;place-items:center;color:#aeb3bd;font-size:20px}
#deltaExchangeDash input{flex:1;min-width:0;background:#22252d;border:1px solid #353943;border-radius:12px;padding:13px 14px;color:white;font-size:16px;outline:none}
#deltaExchangeDash .stats{display:flex;justify-content:space-between;border-top:3px solid #12a879;padding-top:13px;margin:4px 0 22px;color:#9da2ad;font-size:14px}
#deltaExchangeDash .chips{display:flex;gap:8px;overflow:auto;margin-bottom:14px;scrollbar-width:none}
#deltaExchangeDash button{white-space:nowrap;background:#1a1d23;color:#aeb3bd;border:1px solid #353943;border-radius:10px;padding:10px 14px;font-size:14px}
#deltaExchangeDash button.active{background:#303541;color:#f3f4f6;border-color:#596170;font-weight:700}
#deltaExchangeDash button.primary{border-color:#b86a26;color:#ffad62}
#deltaExchangeDash .subtabs{display:flex;gap:8px;margin-bottom:18px;overflow:auto}
#deltaExchangeDash .subtabs button.active{background:#303541}
#deltaExchangeDash .columns{display:flex;justify-content:space-between;color:#858b96;font-size:13px;padding:0 5px 8px;border-bottom:1px solid #292d35}
#list{display:flex!important;flex-direction:column!important;gap:0!important}
#list>*{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;flex-wrap:nowrap!important;gap:10px!important;min-height:64px!important;background:#202630!important;border:1px solid #303a48!important;border-radius:12px!important;box-shadow:0 2px 8px #0003!important;padding:9px 11px!important;margin:0 0 8px!important;color:#e7e9ed!important;overflow:hidden!important}
#list>* > *{min-width:0!important;flex:0 1 auto!important;margin:0!important;padding:0!important}
#list .symbol{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:3px!important;min-width:104px!important;max-width:45%!important;white-space:normal!important;line-height:1.2!important;font-size:15px!important}
#list .day-change{display:block!important;white-space:normal!important;text-align:right!important;font-size:13px!important;line-height:1.25!important;color:#9ca8b8!important;flex:0 0 104px!important;max-width:104px!important;margin-left:auto!important}
#list>* button,#list>* .badge,#list>* .signal{font-size:11px!important;padding:4px 7px!important;white-space:nowrap!important}
#list>*:not(.symbol){font-size:12px!important;line-height:1.2!important}
#list .symbol{font-size:17px!important;font-weight:700!important;color:#f0f1f4!important}
#list .day-change{font-size:13px!important;font-weight:700!important;color:#20c997!important}
#deltaExchangeDash .foot{display:flex;justify-content:space-around;border-top:1px solid #30343d;margin-top:18px;padding:14px 0 4px;color:#969ba5;font-size:12px}
#deltaExchangeDash .foot span:first-child{color:#ff9b43}
`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const list=document.getElementById('list');if(!list||document.getElementById('deltaExchangeDash'))return;
document.querySelectorAll('#chart,#chartContainer,#mainChart,#priceChart,.chart-container,.chart-wrapper,.chart-card,.tradingview-widget-container').forEach(el=>{if(!el.closest('.delta-fs'))el.remove()});
document.querySelectorAll('canvas:not(.delta-fs-canvas)').forEach(el=>{if(!el.closest('.delta-fs'))el.remove()});
const dash=document.createElement('section');dash.id='deltaExchangeDash';
dash.innerHTML='<div class="top"><div class="round">◉</div><input id="deltaDashSearch" placeholder="⌕  Crypto खोजें (BTCUSD)"><div class="round">⛶</div><div class="round">▣</div><div class="round">♧</div></div><div class="stats"><span id="deltaDecliners">SELL: --</span><span id="deltaAdvancers">BUY: --</span></div><div class="chips"><button class="primary active">Futures</button><button disabled>Options</button><button disabled>RWA Tokens</button></div><div class="subtabs" id="deltaDashTabs"><button class="active" data-filter="all">All Signals</button><button data-filter="buy">BUY Signals</button><button data-filter="sell">SELL Signals</button></div><div class="columns"><span>Contract / Signal</span><span>Previous day %</span></div>';
list.parentNode.insertBefore(dash,list);
const foot=document.createElement('div');foot.className='foot';foot.innerHTML='<span>⌂ Home</span><span>◉ Markets</span><span>⇄ Trade</span><span>▥ Charts</span><span>▣ Portfolio</span>';list.parentNode.insertBefore(foot,list.nextSibling);
const children=()=>Array.from(list.children);
function rearrangeRows(){children().forEach(row=>{const chartControl=Array.from(row.querySelectorAll('button,a,[role=button]')).find(el=>/chart|चार्ट देखें/i.test((el.innerText||el.textContent||'').trim()));if(chartControl)chartControl.remove();const daily=row.querySelector('.day-change');if(daily&&daily.parentElement!==row)row.appendChild(daily);row.querySelectorAll('.day-change').forEach((el,i)=>{if(i>0)el.remove()});});}
function cleanTradeLevels(){}function refresh(){
 rearrangeRows();
 cleanTradeLevels();
 const rows=children();let buys=0,sells=0;
 rows.forEach(el=>{const t=(el.innerText||'').toUpperCase();if(/BUY/.test(t))buys++;if(/SELL/.test(t))sells++});
 document.getElementById('deltaAdvancers').textContent='Advancers: '+buys;
 document.getElementById('deltaDecliners').textContent='Decliners: '+sells;
}
document.getElementById('deltaDashSearch').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();children().forEach(el=>el.style.display=(el.innerText||'').toLowerCase().includes(q)?'':'none')});
document.getElementById('deltaDashTabs').addEventListener('click',e=>{const b=e.target.closest('button[data-filter]');if(!b)return;document.querySelectorAll('#deltaDashTabs button').forEach(x=>x.classList.toggle('active',x===b));const f=b.dataset.filter;children().forEach(el=>{const t=(el.innerText||'').toUpperCase();el.style.display=(f==='all'||(f==='buy'&&t.includes('BUY'))||(f==='sell'&&t.includes('SELL')))?'':'none'})});
refresh();new MutationObserver(()=>{rearrangeRows();cleanTradeLevels();refresh()}).observe(list,{childList:true,subtree:true});
})();
/* Dashboard card layout repair: preserve all target/price data and prevent narrow vertical columns. */
(function(){
 const s=document.createElement('style');
 s.textContent=`
 #deltaExchangeDash{max-width:100%;box-sizing:border-box}
 #list{display:flex!important;flex-direction:column!important;gap:10px!important;width:100%!important}
 #list>*{box-sizing:border-box!important;width:100%!important;min-width:0!important;min-height:76px!important;display:flex!important;flex-flow:row wrap!important;align-items:center!important;justify-content:space-between!important;gap:8px 12px!important;padding:12px 14px!important;margin:0!important;border:1px solid #343c49!important;border-radius:14px!important;background:linear-gradient(145deg,#242b36,#1c222c)!important;overflow:visible!important}
 #list>* *{box-sizing:border-box!important;min-width:0}
 #list>* .symbol{flex:1 1 42%!important;min-width:118px!important;max-width:none!important;font-size:16px!important;line-height:1.3!important;white-space:normal!important}
 #list>* .day-change{flex:0 0 auto!important;min-width:92px!important;max-width:none!important;margin-left:auto!important;text-align:right!important;white-space:nowrap!important;font-variant-numeric:tabular-nums}
 #list>* button,#list>* [class*=target],#list>* [class*=Target],#list>* [class*=price],#list>* [class*=Price],#list>* [class*=signal],#list>* [class*=Signal],#list>* [class*=badge]{flex:0 0 auto!important;width:auto!important;max-width:100%!important;min-width:max-content!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important;line-height:1.25!important}
 #list>* [class*=target],#list>* [class*=Target]{display:inline-flex!important;align-items:center!important;gap:4px!important;padding:5px 8px!important;border-radius:7px!important;background:#303b4a!important}
 #list>* span,#list>* div{word-break:normal!important;overflow-wrap:normal!important}
 #list>* [class*=symbol] + *{white-space:nowrap!important}
 @media(max-width:390px){#list>*{gap:7px 9px!important;padding:10px!important}#list>* .symbol{min-width:105px!important;font-size:15px!important}}
 `;
 document.head.appendChild(s);
})();

/* Final responsive dashboard repair: stable two-column card header, compact signal details. */
(()=>{const s=document.createElement('style');s.textContent=`
#deltaExchangeDash{padding:10px 12px 14px!important;overflow-x:hidden!important}
#deltaExchangeDash .top{gap:7px!important;margin-bottom:12px!important}#deltaExchangeDash .round{width:34px!important;height:34px!important;flex:0 0 34px!important}#deltaExchangeDash input{font-size:14px!important;padding:11px 10px!important;min-width:0!important}
#deltaExchangeDash .stats{margin:2px 0 14px!important;padding-top:9px!important;font-size:12px!important}
#deltaExchangeDash .chips,#deltaExchangeDash .subtabs{gap:6px!important;margin-bottom:10px!important}#deltaExchangeDash button{padding:8px 11px!important;font-size:12px!important}
#list{width:100%!important;gap:8px!important}
#list>*{width:100%!important;min-width:0!important;box-sizing:border-box!important;display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto auto!important;align-items:center!important;column-gap:10px!important;row-gap:7px!important;padding:11px 12px!important;margin:0!important;min-height:unset!important;border-radius:13px!important;overflow:hidden!important}
#list>* .symbol{grid-column:1!important;grid-row:1!important;min-width:0!important;max-width:none!important;font-size:16px!important;font-weight:750!important;line-height:1.25!important;display:flex!important;align-items:flex-start!important;white-space:normal!important}
#list>* .day-change{grid-column:2!important;grid-row:1!important;min-width:0!important;max-width:none!important;flex:none!important;margin:0!important;text-align:right!important;white-space:nowrap!important;font-size:12px!important;font-weight:750!important}
#list>*:not(.symbol):not(.day-change){grid-column:1/-1!important;min-width:0!important;width:auto!important;max-width:100%!important;display:inline-flex!important;flex-flow:row nowrap!important;align-items:center!important;justify-self:start!important;gap:5px!important;font-size:11px!important;line-height:1.25!important;white-space:nowrap!important;word-break:keep-all!important;overflow-wrap:normal!important}
#list>* button,#list>* [class*=target],#list>* [class*=Target],#list>* [class*=price],#list>* [class*=Price],#list>* [class*=signal],#list>* [class*=Signal],#list>* [class*=badge]{display:inline-flex!important;align-items:center!important;width:auto!important;min-width:0!important;max-width:100%!important;padding:4px 7px!important;white-space:nowrap!important;word-break:normal!important;overflow-wrap:normal!important}
#list>* span,#list>* div{word-break:normal!important;overflow-wrap:normal!important}
@media(max-width:380px){#list>*{padding:9px 10px!important;column-gap:7px!important}#list>* .symbol{font-size:14px!important}#list>* .day-change{font-size:11px!important}}
`;document.head.appendChild(s)})();
