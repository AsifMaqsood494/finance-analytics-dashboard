(function(){
"use strict";

/* ---------- Utilities ---------- */
function formatNumber(n){ return new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(n)); }
function formatPKR(amount){ return 'PKR ' + new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(amount)); }
function formatCompact(amount){
  var a = Math.abs(amount), s = amount < 0 ? '-' : '';
  if(a >= 1e9) return s + (a/1e9).toFixed(1) + 'B';
  if(a >= 1e6) return s + (a/1e6).toFixed(1) + 'M';
  if(a >= 1e3) return s + (a/1e3).toFixed(1) + 'K';
  return s + Math.round(a);
}
function formatPercent(v){ return (Math.round(v*10)/10).toFixed(1) + '%'; }
function getData(){ return JSON.parse(JSON.stringify(window.DASHBOARD_DATA)); }
function cssVar(name){ return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }

var RAW = getData();
var MONTHS = RAW.monthly_trend.map(function(m){return m.period;});
var state = { district:'All', from:MONTHS[0], to:MONTHS[MONTHS.length-1], mode:'All' };
var charts = {};
var current = null;

/* ---------- Filters (aggregate-level, proportional estimates) ---------- */
function monthsSelected(){
  var a = MONTHS.indexOf(state.from), b = MONTHS.indexOf(state.to);
  if(a < 0) a = 0; if(b < 0) b = MONTHS.length-1;
  if(a > b){ var t = a; a = b; b = t; }
  return MONTHS.slice(a, b+1);
}
function getFactor(){
  var f = 1;
  if(state.district !== 'All'){
    var d = RAW.district_summary.filter(function(x){return x.district === state.district;})[0];
    f *= d ? (d.amount / RAW.kpis.total_donations) : 0;
  }
  if(state.mode !== 'All'){
    var m = RAW.donation_mode_split.filter(function(x){return x.mode === state.mode;})[0];
    f *= m ? (m.amount / RAW.kpis.total_donations) : 0;
  }
  var ms = monthsSelected();
  var sum = 0, tot = 0;
  RAW.monthly_trend.forEach(function(x){ tot += x.amount; if(ms.indexOf(x.period) >= 0) sum += x.amount; });
  f *= tot ? (sum / tot) : 0;
  return f;
}
function applyFilters(data, filters){
  var f = getFactor();
  var ms = monthsSelected();
  var scaled = JSON.parse(JSON.stringify(RAW));
  function sc(v){ return v * f; }
  scaled.monthly_trend = RAW.monthly_trend
    .filter(function(x){ return ms.indexOf(x.period) >= 0; })
    .map(function(x){ return { period:x.period, amount:sc(x.amount), receipts:Math.round(x.receipts*f) }; });
  ['district_summary','town_summary','donation_type_summary','majlis_summary'].forEach(function(key){
    scaled[key] = scaled[key].map(function(r){
      var o = {}; for(var k in r) o[k] = r[k];
      if('amount' in o) o.amount = sc(o.amount);
      if('receipts' in o) o.receipts = Math.round(r.receipts*f);
      return o;
    });
  });
  scaled.top_collectors = scaled.top_collectors.map(function(r){
    return { rank:r.rank, emp_id:r.emp_id, name:r.name, amount:sc(r.amount), receipts:Math.round(r.receipts*f) };
  });
  scaled.top_unmatched_collectors = scaled.top_unmatched_collectors.map(function(r){
    return { login_id:r.login_id, amount:sc(r.amount), receipts:Math.round(r.receipts*f) };
  });
  scaled.donation_mode_split = scaled.donation_mode_split.map(function(r){
    return { mode:r.mode, amount:sc(r.amount), receipts:Math.round(r.receipts*f) };
  });
  var k = scaled.kpis;
  k.total_donations = sc(RAW.kpis.total_donations);
  k.total_receipts = Math.round(RAW.kpis.total_receipts*f);
  k.unique_donors = Math.round(RAW.kpis.unique_donors*f);
  k.unique_collectors = Math.round(RAW.kpis.unique_collectors*f);
  k.avg_donation = k.total_receipts ? k.total_donations / k.total_receipts : 0;
  var cash = scaled.donation_mode_split.filter(function(x){return x.mode==='Cash';})[0] || {amount:0};
  var bank = scaled.donation_mode_split.filter(function(x){return x.mode==='Bank';})[0] || {amount:0};
  k.cash_amount = cash.amount; k.bank_amount = bank.amount;
  var splitTot = cash.amount + bank.amount;
  k.cash_percent = splitTot ? cash.amount/splitTot*100 : 0;
  k.bank_percent = splitTot ? bank.amount/splitTot*100 : 0;
  var cs = scaled.collection_status;
  cs.matched.amount = sc(RAW.collection_status.matched.amount);
  cs.unmatched.amount = sc(RAW.collection_status.unmatched.amount);
  cs.matched.percent = RAW.collection_status.matched.percent;
  cs.unmatched.percent = RAW.collection_status.unmatched.percent;
  scaled._factor = f;
  scaled._empty = f === 0 || scaled.monthly_trend.length === 0;
  return scaled;
}

/* ---------- Chart.js global setup ---------- */
Chart.register(ChartDataLabels);
Chart.register(ChartZoom);
Chart.defaults.font.family = "'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif";
Chart.defaults.font.size = 13;
Chart.defaults.animation.duration = 800;
Chart.defaults.responsive = true;
Chart.defaults.maintainAspectRatio = false;
Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15,23,42,.95)';
Chart.defaults.plugins.tooltip.titleColor = '#fff';
Chart.defaults.plugins.tooltip.bodyColor = '#fff';
Chart.defaults.plugins.tooltip.cornerRadius = 8;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.legend.labels.usePointStyle = true;
Chart.defaults.plugins.legend.labels.boxWidth = 8;

var centerTextPlugin = {
  id: 'centerText',
  afterDraw: function(chart){
    if(chart.config.type !== 'doughnut' || !current) return;
    var ctx = chart.ctx, area = chart.chartArea;
    if(!area) return;
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = cssVar('--text-primary');
    ctx.font = '700 24px Inter, sans-serif';
    ctx.fillText(formatCompact(current.kpis.total_donations) + ' PKR', (area.left+area.right)/2, (area.top+area.bottom)/2 - 8);
    ctx.fillStyle = cssVar('--text-secondary');
    ctx.font = '500 13px Inter, sans-serif';
    ctx.fillText('Total', (area.left+area.right)/2, (area.top+area.bottom)/2 + 18);
    ctx.restore();
  }
};
Chart.register(centerTextPlugin);

function areaGradient(ctx, area, c1, c2){
  if(!area) return c1;
  var g = ctx.createLinearGradient(0, area.top, 0, area.bottom);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  return g;
}
function mixColor(i, n){
  var from = [59,130,246], to = [139,92,246];
  var t = n > 1 ? i/(n-1) : 0;
  var r = Math.round(from[0]+(to[0]-from[0])*t);
  var g = Math.round(from[1]+(to[1]-from[1])*t);
  var b = Math.round(from[2]+(to[2]-from[2])*t);
  return 'rgb('+r+','+g+','+b+')';
}
var TYPE_PALETTE = ['#3b82f6','#8b5cf6','#ec4899','#f59e0b','#10b981','#1F4E78'];
var MAJLIS_PALETTE = ['#1F4E78','#3b82f6','#8b5cf6','#ec4899','#10b981','#f59e0b'];

function tickCompact(v){ return formatCompact(v); }

function chart1Config(){
  return {
    type: 'line',
    data: {
      labels: current.monthly_trend.map(function(m){return m.period;}),
      datasets: [
        { label:'Amount (PKR)', data:current.monthly_trend.map(function(m){return m.amount;}),
          borderColor:cssVar('--color-secondary'), tension:0.4, fill:true, pointRadius:4, pointHoverRadius:6,
          pointBackgroundColor:cssVar('--color-secondary'), yAxisID:'y',
          backgroundColor:function(c){ var ch=c.chart; return areaGradient(ch.ctx, ch.chartArea, 'rgba(59,130,246,.35)','rgba(59,130,246,0)'); } },
        { label:'Receipts', data:current.monthly_trend.map(function(m){return m.receipts;}),
          borderColor:cssVar('--color-warning'), borderDash:[6,4], tension:0.4, fill:false,
          pointRadius:4, pointHoverRadius:6, pointBackgroundColor:cssVar('--color-warning'), yAxisID:'y1' }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      interaction:{mode:'index',intersect:false},
      plugins:{
        datalabels:{display:false},
        legend:{position:'top',align:'end'},
        tooltip:{ callbacks:{
          label:function(c){
            if(c.datasetIndex === 0) return ' ' + formatPKR(c.parsed.y);
            return ' ' + formatNumber(c.parsed.y) + ' receipts';
          }
        }}
      },
      scales:{
        x:{grid:{color:cssVar('--border')},ticks:{color:cssVar('--text-secondary')}},
        y:{position:'left',grid:{color:cssVar('--border')},ticks:{color:cssVar('--text-secondary'),callback:tickCompact},title:{display:true,text:'Amount (PKR)',color:cssVar('--text-secondary')}},
        y1:{position:'right',grid:{drawOnChartArea:false},ticks:{color:cssVar('--text-secondary'),callback:tickCompact},title:{display:true,text:'Receipts',color:cssVar('--text-secondary')}}
      }
    }
  };
}
function chart2Config(){
  var d = current.district_summary.slice().sort(function(a,b){return b.amount-a.amount;});
  return {
    type:'bar',
    data:{ labels:d.map(function(r){return r.district.replace(' District','');}),
      datasets:[{ label:'Amount (PKR)', data:d.map(function(r){return r.amount;}),
        backgroundColor:function(c){ var ch=c.chart; return areaGradient(ch.ctx, ch.chartArea, '#3b82f6','#8b5cf6'); },
        borderRadius:8, maxBarThickness:60 }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{
        datalabels:{anchor:'end',align:'top',color:cssVar('--text-secondary'),font:{weight:600,size:11},formatter:function(v){return formatCompact(v);}},
        legend:{display:false},
        tooltip:{callbacks:{
          title:function(items){ return d[items[0].dataIndex].district; },
          label:function(c){ var r=d[c.dataIndex];
            return [' Amount: '+formatPKR(r.amount),' Receipts: '+formatNumber(r.receipts),' Collectors: '+formatNumber(r.collectors)]; }
        }}
      },
      scales:{x:{grid:{display:false},ticks:{color:cssVar('--text-secondary')}},
        y:{grid:{color:cssVar('--border')},ticks:{color:cssVar('--text-secondary'),callback:tickCompact}}}
    }
  };
}
function chart3Config(){
  var d = current.donation_mode_split;
  return {
    type:'doughnut',
    data:{ labels:d.map(function(r){return r.mode;}),
      datasets:[{ data:d.map(function(r){return r.amount;}),
        backgroundColor:d.map(function(r){return r.mode==='Cash' ? '#10b981' : '#3b82f6';}),
        borderWidth:2, borderColor:cssVar('--bg-card'), hoverOffset:8 }]},
    options:{
      responsive:true, maintainAspectRatio:false, cutout:'70%',
      plugins:{
        datalabels:{display:false},
        legend:{position:'bottom',labels:{padding:16}},
        tooltip:{callbacks:{ label:function(c){ var r=d[c.dataIndex];
          return ' '+r.mode+': '+formatPKR(r.amount)+' ('+formatPercent(current.kpis.cash_percent !== undefined && r.mode==='Cash' ? current.kpis.cash_percent : current.kpis.bank_percent)+')'; } }}
      }
    }
  };
}
function chart4Config(){
  var d = current.donation_type_summary.slice().sort(function(a,b){return b.amount-a.amount;});
  var total = d.reduce(function(s,r){return s+r.amount;},0);
  return {
    type:'bar',
    data:{ labels:d.map(function(r){return r.type;}),
      datasets:[{ data:d.map(function(r){return r.amount;}),
        backgroundColor:d.map(function(_,i){return TYPE_PALETTE[i % TYPE_PALETTE.length];}),
        borderRadius:6, maxBarThickness:28 }]},
    options:{
      indexAxis:'y', responsive:true, maintainAspectRatio:false,
      plugins:{
        datalabels:{anchor:'end',align:'end',color:cssVar('--text-secondary'),font:{weight:600,size:11},
          formatter:function(v){ return formatCompact(v); }},
        legend:{display:false},
        tooltip:{callbacks:{ label:function(c){ var r=d[c.dataIndex];
          return ' '+formatPKR(r.amount)+' ('+formatPercent(total ? r.amount/total*100 : 0)+') · '+formatNumber(r.receipts)+' receipts'; } }}
      },
      scales:{x:{grid:{color:cssVar('--border')},ticks:{color:cssVar('--text-secondary'),callback:tickCompact}},
        y:{grid:{display:false},ticks:{color:cssVar('--text-secondary'),font:{size:11}}}}
    }
  };
}
function chart5Config(){
  var d = current.town_summary.slice().sort(function(a,b){return b.amount-a.amount;}).slice(0,10);
  return {
    type:'bar',
    data:{ labels:d.map(function(r){return r.town.replace(' Town','');}),
      datasets:[{ label:'Amount (PKR)', data:d.map(function(r){return r.amount;}),
        backgroundColor:function(c){ var ch=c.chart; return areaGradient(ch.ctx, ch.chartArea, 'rgba(31,78,120,.95)','rgba(59,130,246,.75)'); },
        borderRadius:8, maxBarThickness:44 }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{
        datalabels:{display:false},
        legend:{display:false},
        zoom:{ pan:{enabled:true,mode:'x'}, zoom:{wheel:{enabled:true},pinch:{enabled:true},mode:'x'}, limits:{x:{minRange:3}} },
        tooltip:{callbacks:{ label:function(c){ var r=d[c.dataIndex];
          return [' Amount: '+formatPKR(r.amount),' Receipts: '+formatNumber(r.receipts)]; } }}
      },
      scales:{x:{grid:{display:false},ticks:{color:cssVar('--text-secondary'),maxRotation:45,minRotation:30}},
        y:{grid:{color:cssVar('--border')},ticks:{color:cssVar('--text-secondary'),callback:tickCompact}}}
    }
  };
}
function chart6Config(){
  var d = current.majlis_summary.slice(0,6);
  var total = d.reduce(function(s,r){return s+r.amount;},0);
  return {
    type:'pie',
    data:{ labels:d.map(function(r){return r.majlis;}),
      datasets:[{ data:d.map(function(r){return r.amount;}),
        backgroundColor:d.map(function(_,i){return MAJLIS_PALETTE[i % MAJLIS_PALETTE.length];}),
        borderWidth:2, borderColor:cssVar('--bg-card'), hoverOffset:8 }]},
    options:{
      responsive:true, maintainAspectRatio:false,
      plugins:{
        datalabels:{anchor:'end',align:'end',offset:2,color:cssVar('--text-primary'),font:{weight:600,size:11},
          formatter:function(v){ return formatPercent(total ? v/total*100 : 0); }},
        legend:{position:'right',labels:{padding:12,font:{size:11}}},
        tooltip:{callbacks:{ label:function(c){ return ' '+formatPKR(d[c.dataIndex].amount)+' ('+formatPercent(total ? d[c.dataIndex].amount/total*100 : 0)+')'; } }}
      }
    }
  };
}

function buildCharts(){
  charts.c1 = new Chart(document.getElementById('chart1'), chart1Config());
  charts.c2 = new Chart(document.getElementById('chart2'), chart2Config());
  charts.c3 = new Chart(document.getElementById('chart3'), chart3Config());
  charts.c4 = new Chart(document.getElementById('chart4'), chart4Config());
  charts.c5 = new Chart(document.getElementById('chart5'), chart5Config());
  charts.c6 = new Chart(document.getElementById('chart6'), chart6Config());
}

function updateAllCharts(){
  charts.c1.data = chart1Config().data; charts.c1.options = chart1Config().options; charts.c1.update();
  charts.c2.data = chart2Config().data; charts.c2.options = chart2Config().options; charts.c2.update();
  charts.c3.data = chart3Config().data; charts.c3.options = chart3Config().options; charts.c3.update();
  charts.c4.data = chart4Config().data; charts.c4.options = chart4Config().options; charts.c4.update();
  charts.c5.data = chart5Config().data; charts.c5.options = chart5Config().options;
  if(charts.c5.resetZoom) charts.c5.resetZoom();
  charts.c5.update();
  charts.c6.data = chart6Config().data; charts.c6.options = chart6Config().options; charts.c6.update();
}

/* ---------- KPIs ---------- */
function updateKpis(){
  var k = current.kpis;
  document.getElementById('kpi1').textContent = 'PKR ' + formatCompact(k.total_donations);
  document.getElementById('kpi1s').textContent = formatPKR(k.total_donations);
  document.getElementById('kpi2').textContent = formatNumber(k.total_receipts);
  document.getElementById('kpi2s').textContent = 'Receipts issued';
  document.getElementById('kpi3').textContent = formatNumber(k.unique_donors);
  document.getElementById('kpi4').textContent = formatNumber(k.unique_collectors);
  document.getElementById('kpi5').textContent = 'PKR ' + formatNumber(k.avg_donation);
  document.getElementById('kpi6').textContent = 'PKR ' + formatCompact(k.cash_amount);
  document.getElementById('kpi6s').textContent = formatPercent(k.cash_percent) + ' of total';
  document.getElementById('kpi7').textContent = 'PKR ' + formatCompact(k.bank_amount);
  document.getElementById('kpi7s').textContent = formatPercent(k.bank_percent) + ' of total';
  document.getElementById('kpi8').innerHTML = '<span style="color:var(--color-success)">' + formatPercent(k.cash_percent !== undefined ? current.collection_status.matched.percent : 0) + '</span> <small>/</small> <span style="color:var(--color-danger)">' + formatPercent(current.collection_status.unmatched.percent) + '</span>';
  document.getElementById('kpi8s').textContent = formatPKR(current.collection_status.matched.amount) + ' matched · ' + formatPKR(current.collection_status.unmatched.amount) + ' unmatched';
}

/* ---------- Tables ---------- */
var tableSortState = { tblCollectors:{key:'rank',dir:1}, tblUnmatched:{key:'amount',dir:-1} };
function sortTable(tableId, key, type){
  var st = tableSortState[tableId];
  if(st.key === key){ st.dir = -st.dir; } else { st.key = key; st.dir = type === 'num' ? -1 : 1; }
  renderTable(tableId);
}
function renderTable(tableId){
  var st = tableSortState[tableId];
  var rows, tbody;
  if(tableId === 'tblCollectors'){
    rows = current.top_collectors.slice();
    tbody = document.getElementById('tbodyCollectors');
  } else {
    rows = current.top_unmatched_collectors.slice();
    tbody = document.getElementById('tbodyUnmatched');
  }
  rows.sort(function(a,b){
    var x = a[st.key], y = b[st.key];
    if(typeof x === 'number') return (x - y) * st.dir;
    return String(x).localeCompare(String(y)) * st.dir;
  });
  var html = '';
  if(tableId === 'tblCollectors'){
    rows.forEach(function(r,i){
      html += '<tr><td><span class="rank-badge">' + (i+1) + '</span></td><td>' + escapeHtml(r.name) + '</td><td class="num">' + formatNumber(r.receipts) + '</td><td class="num">' + formatPKR(r.amount) + '</td></tr>';
    });
  } else {
    rows.forEach(function(r){
      html += '<tr class="warn-row"><td>' + escapeHtml(r.login_id) + '</td><td class="num">' + formatNumber(r.receipts) + '</td><td class="num">' + formatPKR(r.amount) + '</td></tr>';
    });
  }
  tbody.innerHTML = html;
  document.querySelectorAll('#' + tableId + ' th').forEach(function(th){
    var arrow = th.querySelector('.arrow');
    if(arrow) arrow.textContent = th.dataset.key === st.key ? (st.dir === 1 ? '▲' : '▼') : '';
  });
}
function escapeHtml(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

/* ---------- Dark mode ---------- */
function applyTheme(theme){
  document.documentElement.setAttribute('data-theme', theme);
  var btn = document.getElementById('btnTheme');
  btn.textContent = theme === 'dark' ? '☀️ Light' : '🌙 Dark';
  btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
  Chart.defaults.color = cssVar('--text-secondary');
  Chart.defaults.borderColor = cssVar('--border');
  Object.keys(charts).forEach(function(k){ if(charts[k]) charts[k].update(); });
}
function toggleDarkMode(){
  var next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('dash-theme', next); } catch(e){}
  applyTheme(next);
}

/* ---------- Export ---------- */
function downloadAsPNG(){
  var bg = getComputedStyle(document.body).backgroundColor;
  html2canvas(document.body, {backgroundColor: bg, scale: 2, useCORS: true}).then(function(canvas){
    var a = document.createElement('a');
    a.download = 'finance-dashboard.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  });
}
function printDashboard(){ window.print(); }

/* ---------- Init ---------- */
function initControls(){
  var dSel = document.getElementById('fDistrict');
  RAW.district_summary.forEach(function(d){
    var o = document.createElement('option'); o.value = d.district; o.textContent = d.district; dSel.appendChild(o);
  });
  ['fFrom','fTo'].forEach(function(id){
    var sel = document.getElementById(id);
    MONTHS.forEach(function(p){
      var o = document.createElement('option'); o.value = p; o.textContent = p; sel.appendChild(o);
    });
  });
  document.getElementById('fFrom').value = state.from;
  document.getElementById('fTo').value = state.to;

  dSel.addEventListener('change', function(){ state.district = dSel.value; refresh(); });
  document.getElementById('fFrom').addEventListener('change', function(e){ state.from = e.target.value; refresh(); });
  document.getElementById('fTo').addEventListener('change', function(e){ state.to = e.target.value; refresh(); });
  document.getElementById('fMode').addEventListener('change', function(e){ state.mode = e.target.value; refresh(); });
  document.getElementById('btnReset').addEventListener('click', function(){
    state = { district:'All', from:MONTHS[0], to:MONTHS[MONTHS.length-1], mode:'All' };
    dSel.value = 'All'; document.getElementById('fFrom').value = state.from; document.getElementById('fTo').value = state.to;
    document.getElementById('fMode').value = 'All';
    refresh();
  });
  document.getElementById('btnTheme').addEventListener('click', toggleDarkMode);
  document.getElementById('btnExport').addEventListener('click', downloadAsPNG);
  document.getElementById('btnPrint').addEventListener('click', printDashboard);

  document.querySelectorAll('#tblCollectors th, #tblUnmatched th').forEach(function(th){
    th.addEventListener('click', function(){
      sortTable(th.closest('table').id, th.dataset.key, th.dataset.type);
    });
  });

  var saved = 'light';
  try { saved = localStorage.getItem('dash-theme') || 'light'; } catch(e){}
  applyTheme(saved);
}

function refresh(){
  current = applyFilters(RAW, state);
  var empty = current._empty;
  var est = state.district !== 'All' || state.mode !== 'All' || monthsSelected().length < MONTHS.length;
  document.getElementById('estimateNote').classList.toggle('visible', est && !empty);
  document.getElementById('emptyState').classList.toggle('visible', empty);
  document.getElementById('chartsGrid').classList.toggle('hidden-by-filter', empty);
  document.getElementById('tablesGrid').classList.toggle('hidden-by-filter', empty);
  if(empty) return;
  updateKpis();
  updateAllCharts();
  renderTable('tblCollectors');
  renderTable('tblUnmatched');
}

function init(){
  document.getElementById('dTitle').textContent = RAW.metadata.title;
  document.getElementById('dSubtitle').textContent = RAW.metadata.subtitle;
  document.getElementById('dPeriod').textContent = '📅 ' + RAW.metadata.period_start + ' → ' + RAW.metadata.period_end;
  document.getElementById('footerUpdated').textContent = 'Last updated: ' + RAW.metadata.generated;
  document.getElementById('printDate').textContent = new Date().toISOString().slice(0,10);
  current = applyFilters(RAW, state);
  initControls();
  buildCharts();
  refresh();
}

var wasDark = false;
window.addEventListener('beforeprint', function(){
  wasDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if(wasDark) applyTheme('light');
});
window.addEventListener('afterprint', function(){ if(wasDark) applyTheme('dark'); });

init();
})();
