/* ═══════════════════════════════════════════════════════════
   Le Coût des Études · France 2027
   main.js · © SkipidiDev · Credit by Davith
═══════════════════════════════════════════════════════════ */

document.getElementById('copy-year').textContent = new Date().getFullYear();

// ── DATA ────────────────────────────────────────────────────
const CAT_COLORS = ['#0C2340','#C0102A','#B5872A','#4E8D61','#6B4E8D','#2E7D9E','#C06A10','#7A3535'];

const categories = [
  { name:'Tuition Fees', emoji:'📚', items:[
    { label:'Tuition fee', note:'Set by institution', values:[2770,3770,3770,15000] },
    { label:'CVEC student life contribution', note:'Mandatory', values:[103,103,103,103] },
    { label:'Administrative fees', note:'~€200–400/yr', values:[250,250,250,250] },
  ]},
  { name:'Housing', emoji:'🏠', items:[
    { label:'Rent', note:'CROUS or private flat', values:[5400,6600,9600,9600] },
    { label:'Utilities & internet', note:'Often included in CROUS', values:[0,720,840,840] },
    { label:'Rental deposit (amortized)', note:'1–2 months, one-off', values:[450,600,900,900] },
  ]},
  { name:'Food & Drink', emoji:'🥐', items:[
    { label:'CROUS canteen meals', note:'€3.30/meal — use it!', values:[1530,720,720,720] },
    { label:'Groceries & self-catering', note:'~€200/month', values:[0,1680,1680,1680] },
    { label:'Restaurants & cafés', note:'Occasional dining out', values:[600,900,900,1200] },
  ]},
  { name:'Health', emoji:'🏥', items:[
    { label:'French Social Security (Sécu)', note:'Free under 29 via CPAM', values:[0,0,0,0] },
    { label:'Complementary mutuelle', note:'Recommended top-up cover', values:[300,300,300,300] },
  ]},
  { name:'Transport', emoji:'🚇', items:[
    { label:'Public transit pass', note:'Navigo Paris / regional', values:[120,120,350,350] },
    { label:'Flights home (2× per year)', note:'Highly variable by origin', values:[800,800,800,800] },
    { label:'Bike hire / scooter', note:'Optional', values:[0,100,200,200] },
  ]},
  { name:'Books & Tech', emoji:'💻', items:[
    { label:'Textbooks & course materials', note:'~€300–600/yr', values:[400,400,400,500] },
    { label:'Laptop / tech (amortized)', note:'~€900 over 3 years', values:[250,250,300,300] },
  ]},
  { name:'Visa & Admin', emoji:'🛂', items:[
    { label:'Long-stay student visa (VLS-TS)', note:'Year 1 only', values:[99,99,99,99] },
    { label:'OFII validation tax', note:'One-time on arrival', values:[200,200,200,200] },
    { label:'CAF housing aid application', note:'Free — saves €80–250/mo!', values:[0,0,0,0] },
  ]},
  { name:'Personal & Life', emoji:'🎭', items:[
    { label:'Phone plan (SIM)', note:'~€15/month', values:[180,180,180,180] },
    { label:'Clothing & personal care', note:'~€50/month', values:[600,600,600,600] },
    { label:'Leisure, culture & sport', note:'Many venues free under 26', values:[600,720,900,1200] },
    { label:'Emergency reserve', note:'Highly recommended', values:[500,500,500,500] },
  ]},
];

const SCENARIOS = ['Budget Student','Mid-Range','Paris Life','Grande École'];
let scene = 0, view = 'annual', donut;

// ── HELPERS ─────────────────────────────────────────────────
const catTotal = (ci, si) => categories[ci].items.reduce((s,it)=>s+it.values[si],0);
const grandTotal = si => categories.reduce((s,_,ci)=>s+catTotal(ci,si),0);
const fmt = (v,m) => {
  if(v===0) return 'Free';
  const n = m ? Math.round(v/12) : v;
  return '€'+n.toLocaleString('fr-FR');
};
const flash = el => { el.classList.remove('animating'); void el.offsetWidth; el.classList.add('animating'); };

// ── RENDER TABLE ─────────────────────────────────────────────
function renderTable() {
  const si = scene, isM = view==='monthly';
  const div = document.getElementById('cost-table');
  div.innerHTML = '';

  categories.forEach((cat, ci) => {
    const total = catTotal(ci, si);
    const block = document.createElement('div');
    block.className = 'cat-block';

    const hdr = document.createElement('div');
    hdr.className = 'cat-header';
    hdr.innerHTML = `
      <span class="cat-color-bar" style="background:${CAT_COLORS[ci]}"></span>
      <span class="cat-emoji">${cat.emoji}</span>
      <span class="cat-name">${cat.name}</span>
      <span class="cat-total">${fmt(total, isM)}</span>
    `;
    block.appendChild(hdr);

    cat.items.forEach((item, rowIdx) => {
      const v = item.values[si];
      const row = document.createElement('div');
      row.className = 'cost-row' + (rowIdx % 2 === 1 ? ' cost-row-alt' : '');
      row.innerHTML = `
        <div class="cost-label">
          ${item.label}
          <span class="cost-note">${item.note}</span>
        </div>
        <div class="cost-amt ${v===0?'is-free':''}">${fmt(v,isM)}</div>
      `;
      block.appendChild(row);
    });

    div.appendChild(block);
  });
}

// ── RENDER TOTALS ─────────────────────────────────────────────
function renderTotals() {
  const gt = grandTotal(scene);
  const gtEl = document.getElementById('gt-annual');
  const gmEl = document.getElementById('gt-monthly');
  gtEl.textContent = '€'+gt.toLocaleString('fr-FR');
  gmEl.textContent = '≈ €'+Math.round(gt/12).toLocaleString('fr-FR')+' per month';
  document.getElementById('gt-name').textContent = SCENARIOS[scene];
  flash(gtEl);
  document.getElementById('donut-center').textContent = '€'+(gt/1000).toFixed(0)+'k';

  for(let i=0;i<4;i++){
    const t = grandTotal(i);
    const el = document.getElementById(`tt-${i}`);
    el.textContent = '€'+t.toLocaleString('fr-FR');
    flash(el);
  }
}

// ── BAR CHART ─────────────────────────────────────────────────
function renderBars() {
  const si = scene;
  const totals = categories.map((_,ci)=>catTotal(ci,si));
  const maxVal = Math.max(...totals);
  const gt = totals.reduce((a,b)=>a+b,0);
  const sorted = totals.map((v,i)=>({v,i})).sort((a,b)=>b.v-a.v);

  const div = document.getElementById('bar-chart');
  div.innerHTML = '';

  sorted.forEach(({v,i}, rowIdx)=>{
    if(v===0) return;
    const pct = Math.round(v/gt*100);
    const barW = Math.round(v/maxVal*100);
    const row = document.createElement('div');
    row.className = 'bar-row';
    row.innerHTML = `
      <div class="bar-meta">
        <span class="bar-cat-name">${categories[i].emoji} ${categories[i].name}</span>
        <span class="bar-val" style="color:${CAT_COLORS[i]}">€${v.toLocaleString('fr-FR')}</span>
      </div>
      <div class="bar-track">
        <div class="bar-fill" id="bfill-${i}" style="width:0%;background:${CAT_COLORS[i]}"></div>
      </div>
      <div class="bar-val-row">
        <span class="bar-pct-badge">${pct}% of total</span>
        <span style="font-family:'Spectral',serif;font-style:italic;font-size:0.68rem;color:var(--mist)">≈ €${Math.round(v/12).toLocaleString('fr-FR')}/mo</span>
      </div>
    `;
    div.appendChild(row);
    // Stagger animate each bar
    setTimeout(() => {
      const fill = document.getElementById(`bfill-${i}`);
      if(fill) fill.style.width = barW + '%';
    }, rowIdx * 60);
  });
}

// ── DONUT ─────────────────────────────────────────────────────
function renderDonut() {
  const si = scene;
  const data = categories.map((_,ci)=>catTotal(ci,si));
  const labels = categories.map(c=>c.name);
  const gt = data.reduce((a,b)=>a+b,0);

  if(donut){
    donut.data.datasets[0].data = data;
    donut.update('active');
  } else {
    const ctx = document.getElementById('donutChart').getContext('2d');
    donut = new Chart(ctx, {
      type:'doughnut',
      data:{ labels, datasets:[{ data, backgroundColor:CAT_COLORS, borderWidth:2, borderColor:'#F4EFE4', hoverOffset:6 }] },
      options:{
        cutout:'65%',
        plugins:{
          legend:{display:false},
          tooltip:{
            callbacks:{ label: c=>' '+c.label+': €'+c.raw.toLocaleString('fr-FR')+' ('+Math.round(c.raw/gt*100)+'%)' },
            bodyFont:{family:'Spectral',size:11},
            titleFont:{family:'Oswald',size:12}
          }
        },
        animation:{ animateRotate:true, duration:500 }
      }
    });
  }

  // Render percentage legend
  const legend = document.getElementById('donut-legend');
  legend.innerHTML = '';
  const sorted = data.map((v,i)=>({v,i})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v);
  sorted.forEach(({v,i}) => {
    const pct = Math.round(v/gt*100);
    const item = document.createElement('div');
    item.className = 'dl-item';
    item.innerHTML = `
      <span class="dl-swatch" style="background:${CAT_COLORS[i]}"></span>
      <span class="dl-name">${categories[i].name}</span>
      <span class="dl-amt">€${v.toLocaleString('fr-FR')}</span>
      <span class="dl-pct" style="color:${CAT_COLORS[i]}">${pct}%</span>
    `;
    legend.appendChild(item);
  });
}

// ── SCENARIO / VIEW SWITCHERS ──────────────────────────────────
function setScenario(i) {
  scene = i;
  document.querySelectorAll('.scenario-tab').forEach((t,j)=>t.classList.toggle('active',j===i));
  renderTable(); renderTotals(); renderBars(); renderDonut();
  // Re-render legend since donut already exists
  const data = categories.map((_,ci)=>catTotal(ci,i));
  const gt = data.reduce((a,b)=>a+b,0);
  const legend = document.getElementById('donut-legend');
  legend.innerHTML = '';
  data.map((v,idx)=>({v,idx})).filter(x=>x.v>0).sort((a,b)=>b.v-a.v).forEach(({v,idx})=>{
    const pct = Math.round(v/gt*100);
    const item = document.createElement('div');
    item.className = 'dl-item';
    item.innerHTML = `
      <span class="dl-swatch" style="background:${CAT_COLORS[idx]}"></span>
      <span class="dl-name">${categories[idx].name}</span>
      <span class="dl-amt">€${v.toLocaleString('fr-FR')}</span>
      <span class="dl-pct" style="color:${CAT_COLORS[idx]}">${pct}%</span>
    `;
    legend.appendChild(item);
  });
}

function setView(v) {
  view = v;
  document.getElementById('btn-annual').classList.toggle('active', v==='annual');
  document.getElementById('btn-monthly').classList.toggle('active', v==='monthly');
  renderTable();
}

// ── INIT ──────────────────────────────────────────────────────
window.onload = () => { renderTable(); renderTotals(); renderBars(); renderDonut(); };