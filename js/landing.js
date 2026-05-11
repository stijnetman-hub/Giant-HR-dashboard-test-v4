function goToLanding() {
  document.getElementById('dashboard').style.display = 'none';
  document.getElementById('landing').style.display = 'flex';
  document.getElementById('roleSelect').value = '';
  document.getElementById('enterBtn').classList.add('off');
}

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