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
function cleanTradeLevels(){children().forEach(row=>{Array.from(row.querySelectorAll('*')).reverse().forEach(el=>{const t=(el.innerText||el.textContent||'').trim();if(t.length<90&&/(stop\s*loss|stoploss|target\s*[:@]|\bSL\s*[:@]|\bTP\s*[:@])/i.test(t)&&el.children.length<=2){const parent=el.parentElement;if(parent&&parent!==row&&(parent.innerText||'').trim().length<100)parent.remove();else el.remove()}})})}
function refresh(){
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