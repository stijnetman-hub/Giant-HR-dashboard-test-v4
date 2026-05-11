function setRetentieView(v) {
  document.getElementById('retentie-view-simple').style.display = v === 'simple' ? 'block' : 'none';
  document.getElementById('retentie-view-detailed').style.display = v === 'detailed' ? 'block' : 'none';
  document.getElementById('ret-btn-simple').classList.toggle('active', v === 'simple');
  document.getElementById('ret-btn-detailed').classList.toggle('active', v === 'detailed');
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