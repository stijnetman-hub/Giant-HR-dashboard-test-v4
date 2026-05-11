function checkRole() {
  const v = document.getElementById('roleSelect').value;
  const btn = document.getElementById('enterBtn');
  btn.classList.toggle('off', !v);
}

function enterDashboard() {
  const role = document.getElementById('roleSelect').value;
  if (!role) return;
  const isHR = role === 'hr';

  // Role chip
  document.getElementById('role-chip').textContent = isHR ? 'HR Manager' : 'Recruiter';
  document.getElementById('ctx-label').textContent = isHR ? 'HR Dashboard' : 'Campagne Manager';

  // HR-only nav items
  document.getElementById('nav-retentie').style.display = isHR ? 'flex' : 'none';
  document.getElementById('nav-benchmark').style.display = isHR ? 'flex' : 'none';
  document.getElementById('nav-salaris').style.display = isHR ? 'flex' : 'none';

  // HR-only cards
  document.getElementById('card-salary').style.display = isHR ? 'block' : 'none';
  document.getElementById('kpi-verloop').style.display = isHR ? 'block' : 'none';

  document.getElementById('landing').style.display = 'none';
  document.getElementById('dashboard').style.display = 'block';
}

function setView(v) {
  const s = document.getElementById('view-simple');
  const d = document.getElementById('view-detailed');
  const btns = document.querySelectorAll('.vt-btn');
  if (v === 'simple') {
    s.style.display = 'block'; d.style.display = 'none';
    btns[0].classList.add('active'); btns[1].classList.remove('active');
  } else {
    s.style.display = 'none'; d.style.display = 'block';
    btns[0].classList.remove('active'); btns[1].classList.add('active');
  }
}

function showPage(page) {
  document.getElementById('page-samenvatting').style.display = page === 'samenvatting' ? 'block' : 'none';
  document.getElementById('page-benchmark').style.display = page === 'benchmark' ? 'block' : 'none';
  // Show/hide main toggle bar
  const mainToggle = document.getElementById('main-toggle-bar');
  if (mainToggle) mainToggle.style.display = page === 'samenvatting' ? 'flex' : 'none';
  if (page === 'benchmark') setTimeout(initDrag, 100);
  // update active nav
  document.querySelectorAll('.ni').forEach(el => el.classList.remove('active'));
  if (page === 'benchmark') document.getElementById('nav-benchmark').classList.add('active');
  else document.querySelectorAll('.ni')[0].classList.add('active');
}

function setBmView(mode) {
  const blokken = document.getElementById('bm-blokken-container');
  const simple = document.getElementById('bm-btn-simple');
  const detailed = document.getElementById('bm-btn-detailed');
  simple.classList.toggle('active', mode === 'simple');
  detailed.classList.toggle('active', mode === 'detailed');

  // In simple mode: show only charts, hide text tables; detailed: show text, hide charts
  document.querySelectorAll('.bm-chart-area').forEach(el => {
    el.style.display = mode === 'simple' ? 'block' : 'none';
  });
  document.querySelectorAll('.bm-detailed-table').forEach(el => {
    el.style.display = mode === 'detailed' ? 'block' : 'none';
  });
  // If no detailed tables yet, build them on first switch
  if (mode === 'detailed') buildDetailedTables();
}

function buildDetailedTables() {
  const blokken = document.querySelectorAll('.bm-blok');
  blokken.forEach(blok => {
    if (blok.querySelector('.bm-detailed-table')) return; // already built
    const chartArea = blok.querySelector('.bm-chart-area');
    if (!chartArea) return;
    const rows = chartArea.querySelectorAll('.bm-metric-row');
    let tableHTML = '<div class="bm-detailed-table"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th style="text-align:left;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #f0f0f0">Metric</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Jouw score</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Marktgemiddelde</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Status</th></tr></thead><tbody>';
    rows.forEach(row => {
      const label = row.querySelector('.bm-metric-label')?.textContent || '';
      const ownVal = row.querySelector('.bm-bar-row:first-child .bm-bar-val')?.textContent || '—';
      const mktVal = row.querySelector('.bm-bar-row:last-child .bm-bar-val')?.textContent || '—';
      const status = row.querySelector('.bm-status')?.innerHTML || '—';
      tableHTML += '<tr><td style="padding:10px 0;border-bottom:1px solid #f8f8f8;font-weight:500;color:#1a2340">'+label+'</td><td style="text-align:right;padding:10px 0;border-bottom:1px solid #f8f8f8;font-weight:700;color:#C8102E">'+ownVal+'</td><td style="text-align:right;padding:10px 0;border-bottom:1px solid #f8f8f8;color:#6b7280">'+mktVal+'</td><td style="text-align:right;padding:10px 0;border-bottom:1px solid #f8f8f8">'+status+'</td></tr>';
    });
    tableHTML += '</tbody></table></div>';
    blok.insertAdjacentHTML('beforeend', tableHTML);
  });
}

function toggleBlock(id) {
  const el = document.getElementById(id);
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function toggleEdit(key) {
  const el = document.getElementById('edit-' + key);
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function getStatus(own, market, higherIsBetter) {
  if (own === null || own === undefined || own === '') return '<span class="bm-pill neutral">—</span>';
  const ratio = own / market;
  if (higherIsBetter) {
    if (ratio >= 1.05) return '<span class="bm-pill good">↑ boven markt</span>';
    if (ratio >= 0.95) return '<span class="bm-pill neutral">≈ marktconform</span>';
    return '<span class="bm-pill bad">↓ onder markt</span>';
  } else {
    if (ratio <= 0.95) return '<span class="bm-pill good">✓ onder markt</span>';
    if (ratio <= 1.05) return '<span class="bm-pill neutral">≈ marktconform</span>';
    return '<span class="bm-pill warn">↑ boven markt</span>';
  }
}

function setBar(barId, valId, statusId, value, market, maxVal, higherIsBetter, prefix, suffix) {
  const bar = document.getElementById(barId);
  const val = document.getElementById(valId);
  const status = document.getElementById(statusId);
  if (!bar || value === '' || value === null) return;
  const pct = Math.min((parseFloat(value) / maxVal) * 100, 100);
  bar.style.width = pct + '%';
  val.textContent = prefix + parseFloat(value).toLocaleString('nl-NL') + suffix;
  if (status) status.innerHTML = getStatus(parseFloat(value), market, higherIsBetter);
}

function runBenchmark() {
  // Verzuim (lower is better, max scale 10%)
  const vk = document.getElementById('inp-verzuim-kort')?.value;
  const vl = document.getElementById('inp-verzuim-lang')?.value;
  const vt = document.getElementById('inp-verzuim-totaal')?.value;
  const vf = document.getElementById('inp-verzuim-freq')?.value;
  setBar('bar-verzuim-kort-own','val-verzuim-kort-own','status-verzuim-kort', vk, 3.2, 10, false, '', '%');
  setBar('bar-verzuim-lang-own','val-verzuim-lang-own','status-verzuim-lang', vl, 1.8, 10, false, '', '%');
  setBar('bar-verzuim-totaal-own','val-verzuim-totaal-own','status-verzuim-totaal', vt, 5.0, 10, false, '', '%');
  setBar('bar-verzuim-freq-own','val-verzuim-freq-own','status-verzuim-freq', vf, 1.4, 5, false, '', 'x');

  // Salaris (higher is better, max scale 6000)
  const sj = document.getElementById('inp-sal-junior')?.value;
  const sm = document.getElementById('inp-sal-medior')?.value;
  const ss = document.getElementById('inp-sal-senior')?.value;
  const sl = document.getElementById('inp-sal-lead')?.value;
  setBar('bar-sal-junior-own','val-sal-junior-own','status-sal-junior', sj, 2900, 6000, true, '€', '');
  setBar('bar-sal-medior-own','val-sal-medior-own','status-sal-medior', sm, 3650, 6000, true, '€', '');
  setBar('bar-sal-senior-own','val-sal-senior-own','status-sal-senior', ss, 4400, 6000, true, '€', '');
  setBar('bar-sal-lead-own','val-sal-lead-own','status-sal-lead', sl, 5200, 6000, true, '€', '');

  // Arbeidsvoorwaarden
  const av = document.getElementById('inp-arb-vakantie')?.value;
  const at = document.getElementById('inp-arb-thuis')?.value;
  const ap = document.getElementById('inp-arb-pensioen')?.value;
  const ar = document.getElementById('inp-arb-reis')?.value;
  setBar('bar-arb-vakantie-own','val-arb-vakantie-own','status-arb-vakantie', av, 25, 50, true, '', ' dgn');
  setBar('bar-arb-thuis-own','val-arb-thuis-own','status-arb-thuis', at, 2, 5, true, '', ' dgn/wk');
  setBar('bar-arb-pensioen-own','val-arb-pensioen-own','status-arb-pensioen', ap, 5, 15, true, '', '%');
  setBar('bar-arb-reis-own','val-arb-reis-own','status-arb-reis', ar, 0.23, 0.5, true, '€', '/km');

  // Verloop
  const vvv = document.getElementById('inp-vrl-vrijwillig')?.value;
  const vj1 = document.getElementById('inp-vrl-jaar1')?.value;
  const vd = document.getElementById('inp-vrl-dienst')?.value;
  const vp = document.getElementById('inp-vrl-promotie')?.value;
  setBar('bar-vrl-vrijwillig-own','val-vrl-vrijwillig-own','status-vrl-vrijwillig', vvv, 12, 30, false, '', '%');
  setBar('bar-vrl-jaar1-own','val-vrl-jaar1-own','status-vrl-jaar1', vj1, 74, 100, true, '', '%');
  setBar('bar-vrl-dienst-own','val-vrl-dienst-own','status-vrl-dienst', vd, 4.2, 15, true, '', ' jr');
  setBar('bar-vrl-promotie-own','val-vrl-promotie-own','status-vrl-promotie', vp, 30, 100, true, '', '%');

  // Leeftijd
  const l18 = document.getElementById('inp-lft-18')?.value;
  const l25 = document.getElementById('inp-lft-25')?.value;
  const l35 = document.getElementById('inp-lft-35')?.value;
  const l45 = document.getElementById('inp-lft-45')?.value;
  const l55 = document.getElementById('inp-lft-55')?.value;
  setBar('bar-lft-18-own','val-lft-18-own','status-lft-18', l18, 18, 100, null, '', '%');
  setBar('bar-lft-25-own','val-lft-25-own','status-lft-25', l25, 34, 100, null, '', '%');
  setBar('bar-lft-35-own','val-lft-35-own','status-lft-35', l35, 27, 100, null, '', '%');
  setBar('bar-lft-45-own','val-lft-45-own','status-lft-45', l45, 14, 100, null, '', '%');
  setBar('bar-lft-55-own','val-lft-55-own','status-lft-55', l55, 7, 100, null, '', '%');
}


// ── SEGMENTATIE reactive market values ──
const marketData = {
  'Zorg & Welzijn': { verzuim: [4.1, 2.2, 6.3, 1.6], salaris: [2700, 3400, 4200, 5000], verloop: [18, 68, 3.8, 25] },
  'Financiële diensten': { verzuim: [2.8, 1.4, 4.2, 1.2], salaris: [3200, 4100, 5200, 6400], verloop: [10, 80, 5.2, 35] },
  'Kinderopvang': { verzuim: [3.5, 1.9, 5.4, 1.5], salaris: [2400, 3000, 3600, 4200], verloop: [22, 62, 3.1, 20] },
  'IT & Technologie': { verzuim: [1.8, 0.9, 2.7, 0.9], salaris: [3600, 4800, 6200, 8000], verloop: [14, 76, 4.0, 40] },
  'Productie & Industrie': { verzuim: [3.8, 2.1, 5.9, 1.7], salaris: [2600, 3300, 4000, 4800], verloop: [16, 72, 4.5, 28] },
  'Overheid': { verzuim: [4.5, 2.8, 7.3, 1.8], salaris: [2900, 3700, 4600, 5500], verloop: [8, 85, 6.1, 22] },
  'Retail': { verzuim: [3.2, 1.6, 4.8, 2.1], salaris: [2200, 2800, 3400, 4000], verloop: [24, 58, 2.8, 18] }
};

const regionMod = { 'Noord-Holland': 1.08, 'Zuid-Holland': 1.05, 'Gelderland': 0.96, 'Noord-Brabant': 0.98, 'Utrecht': 1.06, 'Overijssel': 0.94, 'Heel Nederland': 1.0 };
const sizeMod = { 'Alle groottes': 1.0, 'Klein (<100 mw)': 0.92, 'Middelgroot (100–500 mw)': 0.98, 'Groot (500–5.000 mw)': 1.04, 'Enterprise (>5.000 mw)': 1.10 };

function getSelects() {
  return { sector: document.getElementById('seg-sector')?.value || 'Zorg & Welzijn', regio: document.getElementById('seg-regio')?.value || 'Heel Nederland', grootte: document.getElementById('seg-grootte')?.value || 'Alle groottes' };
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
  const sBars = document.querySelectorAll('#chart-salaris .bm-bar-fill.market');
  const sVals = document.querySelectorAll('#chart-salaris .bm-bar-row:nth-child(2) .bm-bar-val');
  if (sBars.length >= 4) {
    sBars[0].style.width = Math.min(sMarkets[0]/6000*100,100)+'%';
    sBars[1].style.width = Math.min(sMarkets[1]/6000*100,100)+'%';
    sBars[2].style.width = Math.min(sMarkets[2]/6000*100,100)+'%';
    sBars[3].style.width = Math.min(sMarkets[3]/6000*100,100)+'%';
    if (sVals.length >= 4) {
      sVals[0].textContent = '€'+sMarkets[0].toLocaleString('nl-NL');
      sVals[1].textContent = '€'+sMarkets[1].toLocaleString('nl-NL');
      sVals[2].textContent = '€'+sMarkets[2].toLocaleString('nl-NL');
      sVals[3].textContent = '€'+sMarkets[3].toLocaleString('nl-NL');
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


// ─── UPLOAD MODAL ───
let uploadFile = null;

function openUpload() {
  const ov = document.getElementById('upload-overlay');
  ov.style.cssText = ov.style.cssText.replace('display:none','display:flex');
  ov.style.display = 'flex';
}
function closeUpload() {
  document.getElementById('upload-overlay').style.display = 'none';
  clearFile();
  document.getElementById('text-input').value = '';
}
function closeUploadOutside(e) {
  if (e.target === document.getElementById('upload-overlay')) closeUpload();
}
function switchTab(tab) {
  document.getElementById('tab-content-file').style.display = tab === 'file' ? 'block' : 'none';
  document.getElementById('tab-content-text').style.display = tab === 'text' ? 'block' : 'none';
  document.getElementById('tab-file').style.background = tab === 'file' ? '#1a2340' : 'white';
  document.getElementById('tab-file').style.color = tab === 'file' ? 'white' : '#6b7280';
  document.getElementById('tab-text').style.background = tab === 'text' ? '#1a2340' : 'white';
  document.getElementById('tab-text').style.color = tab === 'text' ? 'white' : '#6b7280';
}

function dzOver(e) { e.preventDefault(); document.getElementById('drop-zone').style.borderColor = '#C8102E'; document.getElementById('drop-zone').style.background = '#fff5f5'; }
function dzLeave(e) { document.getElementById('drop-zone').style.borderColor = '#e0e0e0'; document.getElementById('drop-zone').style.background = '#fafafa'; }
function dzDrop(e) {
  e.preventDefault(); dzLeave(e);
  const file = e.dataTransfer.files[0];
  if (file) showFilePreview(file);
}
function handleFileSelect(e) { if (e.target.files[0]) showFilePreview(e.target.files[0]); }
function showFilePreview(file) {
  uploadFile = file;
  document.getElementById('drop-zone').style.display = 'none';
  const prev = document.getElementById('file-preview');
  prev.style.display = 'flex';
  document.getElementById('file-name').textContent = file.name;
  document.getElementById('file-size').textContent = (file.size / 1024).toFixed(1) + ' KB · ' + file.name.split('.').pop().toUpperCase();
}
function clearFile() {
  uploadFile = null;
  const dz = document.getElementById('drop-zone');
  if (dz) dz.style.display = 'block';
  const prev = document.getElementById('file-preview');
  if (prev) prev.style.display = 'none';
  const inp = document.getElementById('file-input');
  if (inp) inp.value = '';
}

// ── PARSE: extract HR data from raw text ──
function parseHRText(raw) {
  const text = raw.toLowerCase();
  const found = {};

  // Safe extractor using new RegExp() to avoid literal regex parsing issues
  function tryMatch(pattern, str) {
    try {
      const m = str.match(new RegExp(pattern, 'i'));
      if (m) return parseFloat(m[1].replace(',', '.'));
    } catch(e) {}
    return null;
  }

  function extract(patterns, key) {
    for (const p of patterns) {
      const v = tryMatch(p, text);
      if (v !== null && !isNaN(v)) { found[key] = v; return; }
    }
  }

  // Verzuim
  extract(['kortdurend verzuim[^0-9]*([0-9.,]+)', 'short.?term[^0-9]*([0-9.,]+)'], 'verzuim-kort');
  extract(['langdurend verzuim[^0-9]*([0-9.,]+)', 'long.?term[^0-9]*([0-9.,]+)'], 'verzuim-lang');
  extract(['totaal verzuim[^0-9]*([0-9.,]+)', 'verzuim totaal[^0-9]*([0-9.,]+)', 'totale verzuim[^0-9]*([0-9.,]+)'], 'verzuim-totaal');
  extract(['meldingsfrequentie[^0-9]*([0-9.,]+)', 'frequentie[^0-9]*([0-9.,]+)'], 'verzuim-freq');

  // Salaris — match "junior: 2800" or "salaris junior 2800" etc
  extract(['salaris junior[^0-9]*([0-9.,]+)', 'junior salaris[^0-9]*([0-9.,]+)', 'junior[^0-9]{1,10}([2-9][0-9]{3})'], 'sal-junior');
  extract(['salaris medior[^0-9]*([0-9.,]+)', 'medior salaris[^0-9]*([0-9.,]+)', 'medior[^0-9]{1,10}([2-9][0-9]{3})'], 'sal-medior');
  extract(['salaris senior[^0-9]*([0-9.,]+)', 'senior salaris[^0-9]*([0-9.,]+)', 'senior[^0-9]{1,10}([2-9][0-9]{3})'], 'sal-senior');
  extract(['salaris lead[^0-9]*([0-9.,]+)', 'lead salaris[^0-9]*([0-9.,]+)', 'lead[^0-9]{1,10}([2-9][0-9]{3})'], 'sal-lead');

  // Arbeidsvoorwaarden
  extract(['vakantiedagen[^0-9]*([0-9.,]+)', 'vacation days[^0-9]*([0-9.,]+)', 'leave days[^0-9]*([0-9.,]+)'], 'arb-vakantie');
  extract(['thuiswerk[^0-9]*([0-9.,]+)', 'remote[^0-9]*([0-9.,]+)', 'thuis werken[^0-9]*([0-9.,]+)'], 'arb-thuis');
  extract(['pensioen[^0-9]*([0-9.,]+)', 'pension[^0-9]*([0-9.,]+)'], 'arb-pensioen');
  extract(['reiskost[^0-9]*([0-9.,]+)', 'km vergoeding[^0-9]*([0-9.,]+)', 'kilometervergoeding[^0-9]*([0-9.,]+)'], 'arb-reis');

  // Verloop
  extract(['vrijwillig verloop[^0-9]*([0-9.,]+)', 'voluntary turnover[^0-9]*([0-9.,]+)', 'verloop vrijwillig[^0-9]*([0-9.,]+)'], 'vrl-vrijwillig');
  extract(['retentie jaar 1[^0-9]*([0-9.,]+)', 'first year retention[^0-9]*([0-9.,]+)', 'jaar 1 retentie[^0-9]*([0-9.,]+)', 'retentie[^0-9]*([0-9.,]+)'], 'vrl-jaar1');
  extract(['gem.{0,10}diensttijd[^0-9]*([0-9.,]+)', 'average tenure[^0-9]*([0-9.,]+)', 'diensttijd[^0-9]*([0-9.,]+)'], 'vrl-dienst');
  extract(['promotie[^0-9]*([0-9.,]+)', 'promotion[^0-9]*([0-9.,]+)'], 'vrl-promotie');

  // Leeftijd
  extract(['18.{0,3}24[^0-9]*([0-9.,]+)', '18-24[^:]*:[^0-9]*([0-9.,]+)'], 'lft-18');
  extract(['25.{0,3}34[^0-9]*([0-9.,]+)', '25-34[^:]*:[^0-9]*([0-9.,]+)'], 'lft-25');
  extract(['35.{0,3}44[^0-9]*([0-9.,]+)', '35-44[^:]*:[^0-9]*([0-9.,]+)'], 'lft-35');
  extract(['45.{0,3}54[^0-9]*([0-9.,]+)', '45-54[^:]*:[^0-9]*([0-9.,]+)'], 'lft-45');
  extract(['55[^0-9]{1,5}([0-9.,]+)', '55 jaar[^0-9]*([0-9.,]+)'], 'lft-55');

  return found;
}

// ── FILL FIELDS from parsed data ──
function fillFields(data) {
  const fieldMap = {
    'verzuim-kort': 'inp-verzuim-kort',
    'verzuim-lang': 'inp-verzuim-lang',
    'verzuim-totaal': 'inp-verzuim-totaal',
    'verzuim-freq': 'inp-verzuim-freq',
    'sal-junior': 'inp-sal-junior',
    'sal-medior': 'inp-sal-medior',
    'sal-senior': 'inp-sal-senior',
    'sal-lead': 'inp-sal-lead',
    'arb-vakantie': 'inp-arb-vakantie',
    'arb-thuis': 'inp-arb-thuis',
    'arb-pensioen': 'inp-arb-pensioen',
    'arb-reis': 'inp-arb-reis',
    'vrl-vrijwillig': 'inp-vrl-vrijwillig',
    'vrl-jaar1': 'inp-vrl-jaar1',
    'vrl-dienst': 'inp-vrl-dienst',
    'vrl-promotie': 'inp-vrl-promotie',
    'lft-18': 'inp-lft-18',
    'lft-25': 'inp-lft-25',
    'lft-35': 'inp-lft-35',
    'lft-45': 'inp-lft-45',
    'lft-55': 'inp-lft-55'
  };

  // Open edit forms for filled blocks
  const blockFills = { verzuim: 0, sal: 0, arb: 0, vrl: 0, lft: 0 };

  Object.entries(data).forEach(([key, val]) => {
    const inputId = fieldMap[key];
    if (inputId) {
      const el = document.getElementById(inputId);
      if (el) {
        el.value = val;
        el.style.background = '#ecfdf5';
        el.style.borderColor = '#10b981';
        setTimeout(() => { el.style.background = ''; el.style.borderColor = ''; }, 3000);
        const prefix = key.split('-')[0];
        if (prefix in blockFills) blockFills[prefix]++;
      }
    }
  });

  // Open edit forms for blocks with data
  if (blockFills.verzuim > 0) document.getElementById('edit-verzuim').style.display = 'block';
  if (blockFills.sal > 0) document.getElementById('edit-salaris').style.display = 'block';
  if (blockFills.arb > 0) document.getElementById('edit-arb').style.display = 'block';
  if (blockFills.vrl > 0) document.getElementById('edit-verloop').style.display = 'block';
  if (blockFills.lft > 0) document.getElementById('edit-leeftijd').style.display = 'block';

  runBenchmark();
  return Object.keys(data).length;
}

function showToast(type, title, body) {
  const toast = document.getElementById('toast');
  toast.style.display = 'flex';
  toast.style.background = type === 'success' ? '#f0fdf4' : type === 'warn' ? '#fefce8' : '#fff5f5';
  toast.style.border = '1.5px solid ' + (type === 'success' ? '#10b981' : type === 'warn' ? '#f59e0b' : '#C8102E');
  toast.style.color = '#1a2340';
  document.getElementById('toast-icon').textContent = type === 'success' ? '✅' : type === 'warn' ? '⚠️' : '❌';
  document.getElementById('toast-title').textContent = title;
  document.getElementById('toast-body').textContent = body;
  if (type === 'success') setTimeout(() => { toast.style.display = 'none'; }, 6000);
}

async function processUpload() {
  const btn = document.getElementById('process-btn');
  btn.textContent = 'Bezig...';
  btn.disabled = true;

  const activeTab = document.getElementById('tab-content-text').style.display === 'block' ? 'text' : 'file';
  let rawText = '';

  try {
    if (activeTab === 'text') {
      rawText = document.getElementById('text-input').value.trim();
      if (!rawText) { showToast('error', 'Geen data ingevoerd', 'Plak eerst tekst in het tekstveld.'); return; }

    } else {
      if (!uploadFile) { showToast('error', 'Geen bestand geselecteerd', 'Sleep een bestand in het upload-vak.'); return; }
      const ext = uploadFile.name.split('.').pop().toLowerCase();

      if (ext === 'txt' || ext === 'csv') {
        rawText = await uploadFile.text();
      } else if (ext === 'xlsx' || ext === 'xls') {
        // Read xlsx as binary and extract cell values as text
        const buf = await uploadFile.arrayBuffer();
        const bytes = new Uint8Array(buf);
        // Simple extraction: find strings in xlsx xml
        const decoder = new TextDecoder();
        const str = decoder.decode(bytes);
        // Extract readable content (xlsx is a zip, grab what we can)
        rawText = str.replace(/<[^>]+>/g, ' ').replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ');
      } else if (ext === 'docx') {
        const buf = await uploadFile.arrayBuffer();
        const bytes = new Uint8Array(buf);
        const decoder = new TextDecoder();
        const str = decoder.decode(bytes);
        rawText = str.replace(/<[^>]+>/g, ' ').replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ');
      } else {
        rawText = await uploadFile.text();
      }
    }

    const parsed = parseHRText(rawText);
    const count = Object.keys(parsed).length;

    if (count === 0) {
      const missing = ['verzuim', 'salaris', 'vakantiedagen', 'verloop', 'leeftijd'];
      showToast('error',
        'Data niet bruikbaar',
        'Geen herkenbare HR-velden gevonden. Zorg dat je data labels bevat zoals: "verzuim totaal", "salaris medior", "vakantiedagen", "retentie jaar 1", "25-34 jaar".'
      );
    } else if (count < 5) {
      const filled = fillFields(parsed);
      const fieldNames = Object.keys(parsed).join(', ');
      showToast('warn',
        'Gedeeltelijk ingevuld (' + count + ' velden)',
        'Ingevuld: ' + fieldNames + '. Niet alle blokken konden worden gevuld — voeg ontbrekende velden handmatig toe.'
      );
      closeUpload();
    } else {
      fillFields(parsed);
      showToast('success',
        'Data is ingevuld! (' + count + ' velden)',
        'Alle herkende waarden zijn automatisch verwerkt in de benchmark-blokken.'
      );
      closeUpload();
    }

  } catch(err) {
    showToast('error', 'Fout bij verwerken', 'Kon het bestand niet lezen: ' + err.message);
  } finally {
    btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg> Verwerken';
    btn.disabled = false;
  }
}


// ── EXCEL EXPORT ──
function exportExcel() {
  // Collect all visible benchmark data into rows
  const rows = [['Benchmark Export — Giant HR', '', '', '']];
  rows.push(['Gegenereerd op', new Date().toLocaleDateString('nl-NL'), '', '']);
  rows.push(['Sector', document.getElementById('seg-sector')?.value || '', 'Regio', document.getElementById('seg-regio')?.value || '']);
  rows.push(['Vakgebied', document.getElementById('seg-vakgebied')?.value || '', 'Bedrijfsgrootte', document.getElementById('seg-grootte')?.value || '']);
  rows.push(['Bedrijfsgroepering', document.getElementById('seg-groepering')?.value || '', '', '']);
  rows.push(['', '', '', '']);
  rows.push(['Metric', 'Jouw score', 'Marktgemiddelde', 'Status']);

  // Extract from all visible blok metric rows
  document.querySelectorAll('.bm-blok').forEach(blok => {
    if (blok.style.display === 'none') return;
    const title = blok.querySelector('.bm-blok-title')?.textContent?.trim() || '';
    rows.push(['', '', '', '']);
    rows.push(['-- ' + title + ' --', '', '', '']);
    blok.querySelectorAll('.bm-metric-row').forEach(row => {
      const label = row.querySelector('.bm-metric-label')?.textContent?.trim() || '';
      const ownVal = row.querySelector('.bm-bar-row:first-child .bm-bar-val')?.textContent?.trim() || '—';
      const mktVal = row.querySelector('.bm-bar-row:last-child .bm-bar-val')?.textContent?.trim() || '—';
      const status = row.querySelector('.bm-status')?.textContent?.trim() || '—';
      rows.push([label, ownVal, mktVal, status]);
    });
  });

  // Build CSV content (Excel-compatible with semicolons for NL locale)
  const csv = rows.map(r => r.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(';')).join('\n');
  const bom = '\uFEFF'; // UTF-8 BOM for Excel
  const blob = new Blob([bom + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Giant_Benchmark_' + new Date().toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}