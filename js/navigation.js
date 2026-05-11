function showPage(page) {
  document.getElementById('page-samenvatting').style.display = page === 'samenvatting' ? 'block' : 'none';
  document.getElementById('page-benchmark').style.display = page === 'benchmark' ? 'block' : 'none';
  document.getElementById('page-retentie').style.display = page === 'retentie' ? 'block' : 'none';
  // Show/hide main toggle bar
  const mainToggle = document.getElementById('main-toggle-bar');
  if (mainToggle) mainToggle.style.display = page === 'samenvatting' ? 'flex' : 'none';
  // Toggle bars
  const retentieToggle = document.getElementById('retentie-toggle-bar');
  if (retentieToggle) retentieToggle.style.display = page === 'retentie' ? 'flex' : 'none';
  if (page === 'benchmark') setTimeout(initDrag, 100);
  // update active nav
  document.querySelectorAll('.ni').forEach(el => el.classList.remove('active'));
  if (page === 'benchmark') document.getElementById('nav-benchmark').classList.add('active');
  else if (page === 'retentie') document.getElementById('nav-retentie').classList.add('active');
  else document.querySelectorAll('.ni')[0].classList.add('active');
  // Auto-start tour bij eerste bezoek aan de benchmark-pagina
  if (page === 'benchmark') {
    try {
      if (!localStorage.getItem('bm-tour-seen') && typeof startBenchmarkTour === 'function') {
        localStorage.setItem('bm-tour-seen', '1');
        setTimeout(startBenchmarkTour, 450);
      }
    } catch(e) { /* localStorage niet beschikbaar */ }
  }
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
  const isDetailed = document.getElementById('bm-btn-detailed')?.classList.contains('active');
  const blokken = document.querySelectorAll('.bm-blok');
  blokken.forEach(blok => {
    const existing = blok.querySelector('.bm-detailed-table');
    if (existing) existing.remove();
    const chartArea = blok.querySelector('.bm-chart-area');
    if (!chartArea) return;
    const rows = chartArea.querySelectorAll('.bm-metric-row');
    let tableHTML = '<div class="bm-detailed-table" style="display:' + (isDetailed ? 'block' : 'none') + '"><table style="width:100%;border-collapse:collapse;font-size:13px"><thead><tr><th style="text-align:left;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;letter-spacing:.5px;border-bottom:1px solid #f0f0f0">Metric</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Jouw score</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Marktgemiddelde</th><th style="text-align:right;padding:7px 0;color:#9ca3af;font-weight:500;font-size:11px;text-transform:uppercase;border-bottom:1px solid #f0f0f0">Status</th></tr></thead><tbody>';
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

  // Houd de "uitgeschreven" tabellen synchroon met de net bijgewerkte balken
  if (document.getElementById('bm-btn-detailed')?.classList.contains('active')) {
    buildDetailedTables();
  }
}