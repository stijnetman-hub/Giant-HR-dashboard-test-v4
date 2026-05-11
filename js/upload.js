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
  document.getElementById('tab-content-template').style.display = tab === 'template' ? 'block' : 'none';
  ['file', 'text', 'template'].forEach(t => {
    const btn = document.getElementById('tab-' + t);
    if (!btn) return;
    btn.style.background = tab === t ? '#1a2340' : 'white';
    btn.style.color = tab === t ? 'white' : '#6b7280';
  });
  const footer = document.getElementById('process-btn');
  if (footer) footer.parentElement.parentElement.style.display = tab === 'template' ? 'none' : 'flex';
}

document.addEventListener('DOMContentLoaded', function () {
  const link = document.getElementById('template-dl-link');
  if (!link) return;
  const rows = [
    ['Label', 'Jouw waarde', 'Eenheid / toelichting'],
    ['--- VERZUIM ---', '', ''],
    ['Verzuim totaal', '', '% (bijv. 3.8)'],
    ['Kortdurend verzuim', '', '% (bijv. 1.9)'],
    ['Langdurend verzuim', '', '% (bijv. 1.9)'],
    ['Meldingsfrequentie', '', 'x per jaar (bijv. 1.4)'],
    ['--- SALARIS ---', '', ''],
    ['Salaris junior', '', 'euro bruto/maand (bijv. 2800)'],
    ['Salaris medior', '', 'euro bruto/maand (bijv. 3500)'],
    ['Salaris senior', '', 'euro bruto/maand (bijv. 4500)'],
    ['Salaris lead', '', 'euro bruto/maand (bijv. 5500)'],
    ['--- ARBEIDSVOORWAARDEN ---', '', ''],
    ['Vakantiedagen', '', 'dagen (bijv. 25)'],
    ['Thuiswerk', '', '% van werktijd (bijv. 40)'],
    ['Pensioen', '', '% werkgeversbijdrage (bijv. 8)'],
    ['Reiskosten', '', 'euro per km (bijv. 0.23)'],
    ['--- VERLOOP ---', '', ''],
    ['Vrijwillig verloop', '', '% (bijv. 12)'],
    ['Retentie jaar 1', '', '% na jaar 1 (bijv. 78)'],
    ['Gem. diensttijd', '', 'jaren (bijv. 4.5)'],
    ['Promotie', '', '% dat promoveerde (bijv. 15)'],
    ['--- LEEFTIJDSOPBOUW ---', '', ''],
    ['18-24', '', '% van totaal (bijv. 8)'],
    ['25-34', '', '% van totaal (bijv. 32)'],
    ['35-44', '', '% van totaal (bijv. 28)'],
    ['45-54', '', '% van totaal (bijv. 22)'],
    ['55+', '', '% van totaal (bijv. 10)'],
  ];
  const csv = '﻿' + rows.map(r => r.map(c => '"' + c + '"').join(';')).join('\n');
  link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
});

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
        const buf = await uploadFile.arrayBuffer();
        const workbook = XLSX.read(buf, { type: 'array' });
        const textParts = [];
        workbook.SheetNames.forEach(sheetName => {
          const sheet = workbook.Sheets[sheetName];
          const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: '' });
          rows.forEach(row => {
            const parts = row.map(c => String(c).trim()).filter(c => c !== '');
            if (parts.length >= 2) textParts.push(parts[0] + ': ' + parts[1]);
            else if (parts.length === 1) textParts.push(parts[0]);
          });
        });
        rawText = textParts.join('\n');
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