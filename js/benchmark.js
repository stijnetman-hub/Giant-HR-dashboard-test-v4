// ── SEGMENTATIE reactive market values ──
const marketData = {
  'Zorg & Welzijn': { verzuim: [4.1, 2.2, 6.3, 1.6], salaris: [2700, 3400, 4200], verloop: [18, 68, 3.8, 25] },
  'Financiële diensten': { verzuim: [2.8, 1.4, 4.2, 1.2], salaris: [3200, 4100, 5200], verloop: [10, 80, 5.2, 35] },
  'Kinderopvang': { verzuim: [3.5, 1.9, 5.4, 1.5], salaris: [2400, 3000, 3600], verloop: [22, 62, 3.1, 20] },
  'IT & Technologie': { verzuim: [1.8, 0.9, 2.7, 0.9], salaris: [3600, 4800, 6200], verloop: [14, 76, 4.0, 40] },
  'Productie & Industrie': { verzuim: [3.8, 2.1, 5.9, 1.7], salaris: [2600, 3300, 4000], verloop: [16, 72, 4.5, 28] },
  'Overheid': { verzuim: [4.5, 2.8, 7.3, 1.8], salaris: [2900, 3700, 4600], verloop: [8, 85, 6.1, 22] },
  'Retail': { verzuim: [3.2, 1.6, 4.8, 2.1], salaris: [2200, 2800, 3400], verloop: [24, 58, 2.8, 18] }
};

const regionMod = { 'Noord-Holland': 1.08, 'Zuid-Holland': 1.05, 'Gelderland': 0.96, 'Noord-Brabant': 0.98, 'Utrecht': 1.06, 'Overijssel': 0.94, 'Heel Nederland': 1.0 };
const sizeMod = { 'Alle groottes': 1.0, 'Klein (<100 mw)': 0.92, 'Middelgroot (100–500 mw)': 0.98, 'Groot (500–5.000 mw)': 1.04, 'Enterprise (>5.000 mw)': 1.10 };

const sectorVakgebieden = {
  'Zorg & Welzijn':        ['HR & People','Finance & Control','IT & Development','Operations & Logistiek','Zorg & Verpleging','Juridisch & Compliance','Facilitair & Vastgoed','Customer Service & Support','Pedagogiek & Onderwijs'],
  'Financiële diensten':   ['HR & People','Finance & Control','IT & Development','Marketing & Communicatie','Operations & Logistiek','Sales & Commercieel','Juridisch & Compliance','Facilitair & Vastgoed','Customer Service & Support','Inkoop & Procurement'],
  'Kinderopvang':          ['HR & People','Finance & Control','Operations & Logistiek','Zorg & Verpleging','Juridisch & Compliance','Customer Service & Support','Pedagogiek & Onderwijs'],
  'IT & Technologie':      ['HR & People','Finance & Control','IT & Development','Marketing & Communicatie','Operations & Logistiek','Sales & Commercieel','Juridisch & Compliance','R&D & Onderzoek','Customer Service & Support','Techniek & Engineering','Inkoop & Procurement'],
  'Productie & Industrie': ['HR & People','Finance & Control','IT & Development','Operations & Logistiek','Sales & Commercieel','Juridisch & Compliance','Techniek & Engineering','R&D & Onderzoek','Inkoop & Procurement','Facilitair & Vastgoed'],
  'Overheid':              ['HR & People','Finance & Control','IT & Development','Marketing & Communicatie','Operations & Logistiek','Zorg & Verpleging','Juridisch & Compliance','Facilitair & Vastgoed','Beleid & Strategie','Inkoop & Procurement','Pedagogiek & Onderwijs'],
  'Retail':                ['HR & People','Finance & Control','IT & Development','Marketing & Communicatie','Operations & Logistiek','Sales & Commercieel','Juridisch & Compliance','Customer Service & Support','Inkoop & Procurement','Facilitair & Vastgoed']
};

const allRegio      = ['Noord-Holland','Zuid-Holland','Gelderland','Noord-Brabant','Utrecht','Overijssel'];
const allGrootte    = ['Klein (<100 mw)','Middelgroot (100–500 mw)','Groot (500–5.000 mw)','Enterprise (>5.000 mw)'];
const allGroepering = ['Beursgenoteerd','Familie- / eigenaarsbedrijf','Non-profit / stichting','Overheid / publiek','Scale-up / startup','Multinationale organisatie','Coöperatie'];

function cascadeReset(fromId) {
  const chain = ['seg-vakgebied','seg-regio','seg-grootte','seg-groepering'];
  const start = chain.indexOf(fromId);
  if (start === -1) return;
  for (let i = start; i < chain.length; i++) {
    const el = document.getElementById(chain[i]);
    if (!el) continue;
    el.innerHTML = '<option>Algemeen</option>';
    el.disabled = true;
  }
}

function callCheckSegNudge() {
  if (typeof checkSegNudge === 'function') checkSegNudge();
}

function onSectorChange() {
  const sector = document.getElementById('seg-sector').value;
  cascadeReset('seg-vakgebied');
  if (sector !== 'Algemeen') {
    const vak = document.getElementById('seg-vakgebied');
    vak.innerHTML = '<option>Algemeen</option>' + (sectorVakgebieden[sector] || []).map(v => `<option>${v}</option>`).join('');
    vak.disabled = false;
  }
  updateMarketBars();
  callCheckSegNudge();
}

function onVakgebiedChange() {
  cascadeReset('seg-regio');
  if (document.getElementById('seg-vakgebied').value !== 'Algemeen') {
    const el = document.getElementById('seg-regio');
    el.innerHTML = '<option>Algemeen</option>' + allRegio.map(v => `<option>${v}</option>`).join('');
    el.disabled = false;
  }
  updateMarketBars();
  callCheckSegNudge();
}

function onRegioChange() {
  cascadeReset('seg-grootte');
  if (document.getElementById('seg-regio').value !== 'Algemeen') {
    const el = document.getElementById('seg-grootte');
    el.innerHTML = '<option>Algemeen</option>' + allGrootte.map(v => `<option>${v}</option>`).join('');
    el.disabled = false;
  }
  updateMarketBars();
  callCheckSegNudge();
}

function onGrootteChange() {
  cascadeReset('seg-groepering');
  if (document.getElementById('seg-grootte').value !== 'Algemeen') {
    const el = document.getElementById('seg-groepering');
    el.innerHTML = '<option>Algemeen</option>' + allGroepering.map(v => `<option>${v}</option>`).join('');
    el.disabled = false;
  }
  updateMarketBars();
  callCheckSegNudge();
}

function getSelects() {
  return {
    sector:  document.getElementById('seg-sector')?.value  || 'Algemeen',
    regio:   document.getElementById('seg-regio')?.value   || 'Algemeen',
    grootte: document.getElementById('seg-grootte')?.value || 'Algemeen'
  };
}

function updateMarketBars() {
  const { sector, regio, grootte } = getSelects();
  const d = marketData[sector] || marketData['Zorg & Welzijn'];
  const rm = regionMod[regio] || 1.0;
  const sm = sizeMod[grootte] || 1.0;

  // Update market bar widths & labels for verzuim
  const vMarkets = d.verzuim.map(v => +(v * (2 - rm * 0.5)).toFixed(1));
  const vBars = document.querySelectorAll('#chart-verzuim .bm-bar-fill.market');
  const vVals = document.querySelectorAll('#chart-verzuim .bm-bar-row:nth-child(2) .bm-bar-val');
  const vMax = 10;
  if (vBars.length >= 4) {
    [vBars[0].style.width, vBars[1].style.width, vBars[2].style.width, vBars[3].style.width] =
      vMarkets.map(v => Math.min(v/vMax*100,100)+'%');
    if (vVals.length >= 4) {
      vVals[0].textContent = vMarkets[0]+'%';
      vVals[1].textContent = vMarkets[1]+'%';
      vVals[2].textContent = vMarkets[2]+'%';
      vVals[3].textContent = vMarkets[3]+'x';
    }
  }

  // Salaris
  const sMarkets = d.salaris.map(v => Math.round(v * rm * sm));
  // Sync salary market reference when no function override is active
  if (typeof currentSalaryMarket !== 'undefined') {
    const fn = document.getElementById('sal-functie')?.value?.trim();
    if (!fn || typeof functionSalaryData === 'undefined' || !functionSalaryData[fn]) {
      currentSalaryMarket = [sMarkets[0], sMarkets[1], sMarkets[2]];
    }
  }
  const sBars = document.querySelectorAll('#chart-salaris .bm-bar-fill.market');
  const sVals = document.querySelectorAll('#chart-salaris .bm-bar-row:nth-child(2) .bm-bar-val');
  if (sBars.length >= 3) {
    sBars[0].style.width = Math.min(sMarkets[0]/6000*100,100)+'%';
    sBars[1].style.width = Math.min(sMarkets[1]/6000*100,100)+'%';
    sBars[2].style.width = Math.min(sMarkets[2]/6000*100,100)+'%';
    if (sVals.length >= 3) {
      sVals[0].textContent = '€'+sMarkets[0].toLocaleString('nl-NL');
      sVals[1].textContent = '€'+sMarkets[1].toLocaleString('nl-NL');
      sVals[2].textContent = '€'+sMarkets[2].toLocaleString('nl-NL');
    }
  }
  runBenchmark();
}

// ── DRAG AND DROP (mouse-based, robust) ──
function initDrag() {
  const container = document.getElementById('bm-blokken-container');
  if (!container) return;

  let dragging = null, ghost = null, startY = 0, origRect = null;

  container.addEventListener('mousedown', e => {
    const handle = e.target.closest('.drag-handle');
    if (!handle) return;
    e.preventDefault();
    dragging = handle.closest('.bm-blok');
    origRect = dragging.getBoundingClientRect();
    startY = e.clientY;

    // Create ghost
    ghost = dragging.cloneNode(true);
    ghost.style.cssText = 'position:fixed;z-index:9999;pointer-events:none;opacity:0.85;box-shadow:0 8px 32px rgba(0,0,0,0.18);border-radius:12px;width:'+origRect.width+'px;left:'+origRect.left+'px;top:'+origRect.top+'px;background:white;transition:none;border:2px solid #C8102E;';
    document.body.appendChild(ghost);
    dragging.classList.add('is-dragging');
  });

  document.addEventListener('mousemove', e => {
    if (!dragging || !ghost) return;
    const dy = e.clientY - startY;
    ghost.style.top = (origRect.top + dy) + 'px';

    // Find which blok we're hovering over
    const blokken = [...container.querySelectorAll('.bm-blok:not(.is-dragging)')];
    blokken.forEach(b => b.classList.remove('drag-placeholder'));

    const target = blokken.find(b => {
      const r = b.getBoundingClientRect();
      return e.clientY > r.top && e.clientY < r.bottom;
    });
    if (target) target.classList.add('drag-placeholder');
  });

  document.addEventListener('mouseup', e => {
    if (!dragging || !ghost) return;
    const blokken = [...container.querySelectorAll('.bm-blok:not(.is-dragging)')];
    const target = blokken.find(b => b.classList.contains('drag-placeholder'));

    if (target) {
      const allBloks = [...container.querySelectorAll('.bm-blok')];
      const srcIdx = allBloks.indexOf(dragging);
      const dstIdx = allBloks.indexOf(target);
      if (srcIdx < dstIdx) container.insertBefore(dragging, target.nextSibling);
      else container.insertBefore(dragging, target);
    }

    blokken.forEach(b => b.classList.remove('drag-placeholder'));
    dragging.classList.remove('is-dragging');
    ghost.remove();
    ghost = null;
    dragging = null;
  });
}

// ── PDF EXPORT ──
function exportPDF() {
  document.querySelectorAll('.bm-edit-form').forEach(f => f.style.display = 'none');
  window.print();
}

// Init drag after DOM ready
document.addEventListener('DOMContentLoaded', () => setTimeout(initDrag, 500));