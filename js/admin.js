/* =========================================================
   ADMIN PANEL — Bolalar Harakati Chortoq
   localStorage kalitlari (boshqa sahifalar bilan mos):
     bolalarHarakatiAdminCreds, bolalarHarakatiApplications,
     bolalarHarakatiTestResults
   sessionStorage: bolalarHarakatiAdminSession
========================================================= */
const CREDS_KEY = "bolalarHarakatiAdminCreds";
const DEFAULT_ADMIN_USER = "admin";
const DEFAULT_ADMIN_CODE = "nima gap";
const DIRS = ["Ilm-fan va Sardorlik","Sport va Ekologiya","San'at va Madaniyat","IT va Media"];
const DIR_EMOJI = {"Ilm-fan va Sardorlik":"📚","Sport va Ekologiya":"🏃","San'at va Madaniyat":"🎨","IT va Media":"💻"};
const DIR_COLORS = ["#1F7A4D","#C99A3C","#143C2B","#2FA864"];

function readJSON(key, fallback){
  try{ const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
  catch(e){ return fallback; }
}
function writeJSON(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
function escapeHtml(s){ const d=document.createElement('div'); d.textContent = s||''; return d.innerHTML; }

function showToast(msg, isErr){
  const stack = document.getElementById('toast-stack');
  const t = document.createElement('div');
  t.className = 'toast' + (isErr ? ' err' : '');
  t.textContent = msg;
  stack.appendChild(t);
  requestAnimationFrame(()=> t.classList.add('show'));
  setTimeout(()=>{ t.classList.remove('show'); setTimeout(()=> t.remove(), 300); }, 2600);
}

/* ---------- GENERIC MODAL ---------- */
function openModal({icon='⚠️', title, desc, confirmLabel='Tasdiqlash', danger=true, onConfirm}){
  document.getElementById('modal-ic').textContent = icon;
  document.getElementById('modal-ic').className = 'modal-ic' + (danger ? '' : ' info');
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-desc').textContent = desc;
  const btn = document.getElementById('modal-confirm-btn');
  btn.textContent = confirmLabel;
  btn.className = 'btn btn-sm ' + (danger ? 'btn-danger' : 'btn-primary');
  btn.onclick = function(){ onConfirm(); closeModal(); };
  document.getElementById('modal-overlay').classList.add('show');
}
function closeModal(){ document.getElementById('modal-overlay').classList.remove('show'); }
document.getElementById('modal-overlay').addEventListener('click', function(e){ if(e.target === this) closeModal(); });
document.addEventListener('keydown', function(e){ if(e.key === 'Escape') closeModal(); });

/* ---------- PASSWORD SHOW/HIDE ---------- */
function togglePw(id, btn){
  const el = document.getElementById(id);
  const show = el.type === 'password';
  el.type = show ? 'text' : 'password';
  btn.textContent = show ? '🙈' : '👁️';
}

/* ---------- ADMIN HISOB MA'LUMOTLARI ---------- */
function readCreds(){
  return readJSON(CREDS_KEY, { user: DEFAULT_ADMIN_USER, code: DEFAULT_ADMIN_CODE });
}
function writeCreds(creds){ writeJSON(CREDS_KEY, creds); }

/* ---------- KIRISH ---------- */
function doLogin(){
  const errBox = document.getElementById('login-error');
  const user = document.getElementById('login-user').value.trim();
  const code = document.getElementById('login-code').value;

  const creds = readCreds();
  if(user !== creds.user || code !== creds.code){ errBox.style.display = 'flex'; return; }

  errBox.style.display = 'none';
  document.getElementById('login-code').value = '';
  sessionStorage.setItem('bolalarHarakatiAdminSession', JSON.stringify({user}));
  enterDashboard(user);
}

function doLogout(){
  sessionStorage.removeItem('bolalarHarakatiAdminSession');
  document.getElementById('app').classList.remove('show');
  document.getElementById('login-screen').style.display = 'flex';
  document.getElementById('login-error').style.display = 'none';
  document.getElementById('login-user').value = '';
  document.getElementById('login-code').value = '';
}

function initials(name){
  return (name||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]?.toUpperCase()||'').join('') || '?';
}

function enterDashboard(user){
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').classList.add('show');
  document.getElementById('sb-username').textContent = user;
  document.getElementById('sb-avatar').textContent = initials(user);
  renderAll();
  startPulseAnimation();
}

/* ---------- SIDEBAR / PANELS ---------- */
const PANEL_TITLES = {dashboard:"Boshqaruv taxtasi", arizalar:"Arizalar", natijalar:"Test natijalari", sozlamalar:"Sozlamalar"};
function switchPanel(name){
  document.querySelectorAll('.sb-link').forEach(l=> l.classList.toggle('active', l.dataset.panel === name));
  document.querySelectorAll('.panel').forEach(p=> p.classList.remove('active'));
  document.getElementById('panel-' + name).classList.add('active');
  document.getElementById('tb-title').textContent = PANEL_TITLES[name] || '';
  closeSidebar();
}
function openSidebar(){ document.getElementById('sidebar').classList.add('open'); document.getElementById('sidebar-scrim').classList.add('show'); }
function closeSidebar(){ document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-scrim').classList.remove('show'); }

function startPulseAnimation(){
  const line = document.getElementById('pulse-line');
  if(!line) return;
  setInterval(()=>{
    const pts = [];
    for(let x=0; x<=220; x+=20){
      const spike = Math.random() > 0.82;
      const y = spike ? (6 + Math.random()*10) : (16 + Math.random()*6);
      pts.push(x+','+y.toFixed(1));
    }
    line.setAttribute('points', pts.join(' '));
  }, 2200);
}

/* ---------- APPLICATIONS ---------- */
let appSort = { field:'date', dir:'desc' };
let selectedApps = new Set();

function populateDirFilter(){
  const sel = document.getElementById('app-filter-dir');
  if(sel.options.length > 1) return;
  DIRS.forEach(d=>{
    const opt = document.createElement('option');
    opt.value = d; opt.textContent = DIR_EMOJI[d] + ' ' + d;
    sel.appendChild(opt);
  });
}

function getFilteredApps(){
  const q = (document.getElementById('app-search')?.value || '').toLowerCase();
  const statusF = document.getElementById('app-filter-status')?.value || '';
  const dirF = document.getElementById('app-filter-dir')?.value || '';
  let apps = readJSON('bolalarHarakatiApplications', []).map((a, i)=> ({...a, __idx:i}));

  if(q){
    apps = apps.filter(a => (a.name||'').toLowerCase().includes(q) || (a.phone||'').toLowerCase().includes(q) || (a.telegram||'').toLowerCase().includes(q));
  }
  if(statusF) apps = apps.filter(a => a.status === statusF);
  if(dirF) apps = apps.filter(a => a.direction === dirF);

  apps.sort((a,b)=>{
    let av = a[appSort.field] || '', bv = b[appSort.field] || '';
    if(appSort.field === 'date'){ av = new Date(av); bv = new Date(bv); }
    if(av < bv) return appSort.dir === 'asc' ? -1 : 1;
    if(av > bv) return appSort.dir === 'asc' ? 1 : -1;
    return 0;
  });
  return apps;
}

function setAppSort(field){
  if(appSort.field === field){ appSort.dir = appSort.dir === 'asc' ? 'desc' : 'asc'; }
  else { appSort.field = field; appSort.dir = 'asc'; }
  document.querySelectorAll('th.sortable').forEach(th=>{
    th.classList.toggle('sorted', th.dataset.sort === field);
    const arrow = th.querySelector('.arrow');
    if(th.dataset.sort === field) arrow.textContent = appSort.dir === 'asc' ? '↑' : '↓';
    else arrow.textContent = '↕';
  });
  renderApplications();
}

function toggleSelectAll(cb){
  const rows = getFilteredApps();
  if(cb.checked){ rows.forEach(r=> selectedApps.add(r.__idx)); }
  else { selectedApps.clear(); }
  renderApplications();
}
function toggleSelectRow(idx, checked){
  if(checked) selectedApps.add(idx); else selectedApps.delete(idx);
  updateBulkBar();
  document.querySelectorAll('#app-table-body tr').forEach(tr=>{});
}
function updateBulkBar(){
  const bar = document.getElementById('bulk-bar');
  const count = selectedApps.size;
  bar.classList.toggle('show', count > 0);
  document.getElementById('bulk-count').textContent = count + " ta tanlandi";
}
function bulkAccept(){
  const apps = readJSON('bolalarHarakatiApplications', []);
  selectedApps.forEach(idx=>{ if(apps[idx]) apps[idx].status = 'Qabul qilindi'; });
  writeJSON('bolalarHarakatiApplications', apps);
  selectedApps.clear();
  renderApplications(); renderKpis(); renderDashboard();
  showToast('✅ Tanlangan arizalar qabul qilindi.');
}
function bulkDelete(){
  openModal({
    icon:'🗑️', title:"Tanlangan arizalarni o'chirish", desc:`${selectedApps.size} ta arizani butunlay o'chirishni xohlaysizmi?`,
    confirmLabel:"Ha, o'chirish", danger:true,
    onConfirm(){
      let apps = readJSON('bolalarHarakatiApplications', []);
      apps = apps.filter((a,i)=> !selectedApps.has(i));
      writeJSON('bolalarHarakatiApplications', apps);
      selectedApps.clear();
      renderApplications(); renderKpis(); renderDashboard();
      showToast("🗑️ Tanlangan arizalar o'chirildi.");
    }
  });
}

function renderApplications(){
  populateDirFilter();
  const allApps = readJSON('bolalarHarakatiApplications', []);
  const accepted = allApps.filter(a=>a.status === 'Qabul qilindi').length;
  const pending = allApps.filter(a=>a.status === 'Kutilmoqda').length;
  document.getElementById('app-total').textContent = allApps.length;
  document.getElementById('app-accepted').textContent = accepted;
  document.getElementById('app-pending').textContent = pending;

  const apps = getFilteredApps();
  const body = document.getElementById('app-table-body');
  body.innerHTML = '';
  if(apps.length === 0){
    body.innerHTML = '<tr><td colspan="8" class="empty-row"><div class="ic">📭</div><h4>Arizalar topilmadi</h4>Filtr yoki qidiruvni tozalab ko\'ring.</td></tr>';
    updateBulkBar();
    return;
  }
  apps.forEach((a)=>{
    const idx = a.__idx;
    const tr = document.createElement('tr');
    const badgeClass = a.status === 'Qabul qilindi' ? 'accepted' : 'pending';
    const phoneCell = a.phone ? `<a href="tel:${escapeHtml(a.phone)}" style="color:var(--green-deep);font-weight:600;">${escapeHtml(a.phone)}</a>` : '-';
    const tgHandle = (a.telegram || '').trim();
    const tgCell = (tgHandle && tgHandle !== '-')
      ? `<a href="https://t.me/${escapeHtml(tgHandle.replace(/^@/,''))}" target="_blank" rel="noopener" style="color:var(--green-deep);font-weight:600;">${escapeHtml(tgHandle)}</a>`
      : '-';
    tr.innerHTML = `
      <td><input type="checkbox" class="chk" ${selectedApps.has(idx)?'checked':''} onchange="toggleSelectRow(${idx}, this.checked)"></td>
      <td>${escapeHtml(a.name)}</td>
      <td>${phoneCell}</td>
      <td>${tgCell}</td>
      <td>${DIR_EMOJI[a.direction] || ''} ${escapeHtml(a.direction)}</td>
      <td>${a.date}</td>
      <td><span class="badge ${badgeClass}">${a.status}</span></td>
      <td class="row-actions">
        ${a.status !== 'Qabul qilindi' ? `<button class="btn btn-primary btn-sm" onclick="acceptApplication(${idx})">Qabul</button>` : ''}
        <button class="btn btn-danger btn-sm" onclick="deleteApplication(${idx})">O'chirish</button>
      </td>`;
    body.appendChild(tr);
  });
  updateBulkBar();

  const bell = document.getElementById('tb-bell');
  const sbBadge = document.getElementById('sb-app-badge');
  if(pending > 0){ bell.classList.add('has-alert'); sbBadge.style.display='inline-flex'; sbBadge.textContent = pending; }
  else { bell.classList.remove('has-alert'); sbBadge.style.display='none'; }
}
function acceptApplication(idx){
  const apps = readJSON('bolalarHarakatiApplications', []);
  if(apps[idx]){ apps[idx].status = 'Qabul qilindi'; writeJSON('bolalarHarakatiApplications', apps); }
  renderApplications(); renderKpis(); renderDashboard();
  showToast('✅ Ariza qabul qilindi.');
}
function deleteApplication(idx){
  openModal({
    icon:'🗑️', title:"Arizani o'chirish", desc:"Bu arizani butunlay o'chirishni xohlaysizmi?",
    confirmLabel:"Ha, o'chirish", danger:true,
    onConfirm(){
      const apps = readJSON('bolalarHarakatiApplications', []);
      apps.splice(idx, 1);
      writeJSON('bolalarHarakatiApplications', apps);
      selectedApps.clear();
      renderApplications(); renderKpis(); renderDashboard();
      showToast("🗑️ Ariza o'chirildi.");
    }
  });
}
function exportApplicationsCSV(){
  const apps = readJSON('bolalarHarakatiApplications', []);
  if(apps.length === 0){ showToast("Eksport qilish uchun arizalar yo'q.", true); return; }
  const header = ['F.I.SH','Telefon','Telegram','Yonalish','Sana','Status'];
  const rows = apps.map(a => [a.name, a.phone, a.telegram||'', a.direction, a.date, a.status]);
  const csv = [header, ...rows].map(r => r.map(v => `"${String(v||'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const blob = new Blob(["\uFEFF" + csv], {type:'text/csv;charset=utf-8;'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = 'arizalar_' + new Date().toISOString().slice(0,10) + '.csv';
  document.body.appendChild(a); a.click(); document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('⬇️ CSV fayl yuklab olindi.');
}

/* ---------- TEST NATIJALARI ---------- */
function buildDonutHTML(counts, total, containerLegendId){
  let acc = 0;
  const stops = counts.map((c,i)=>{
    const pct = total ? (c/total)*100 : 0;
    const start = acc; acc += pct;
    return `${DIR_COLORS[i]} ${start}% ${acc}%`;
  }).join(', ');
  const gradient = total ? `conic-gradient(${stops})` : 'var(--sage-line)';
  return `
    <div class="donut" style="background:${gradient}">
      <div class="donut-center"><b>${total}</b><span>ishtirokchi</span></div>
    </div>`;
}
function buildLegendHTML(counts, total){
  return DIRS.map((d,i)=>{
    const pct = total ? Math.round((counts[i]/total)*100) : 0;
    return `<div class="legend-row"><span class="legend-sw" style="background:${DIR_COLORS[i]}"></span>${DIR_EMOJI[d]} ${d} <b>${pct}%</b></div>`;
  }).join('');
}

function renderTestResults(){
  const results = readJSON('bolalarHarakatiTestResults', []);
  document.getElementById('test-total').textContent = results.length;

  const counts = [0,0,0,0];
  let pctSum = 0;
  results.forEach(r=>{
    if(typeof r.best === 'number' && r.best >= 0 && r.best < 4){ counts[r.best]++; }
    pctSum += (r.bestPct || 0);
  });
  const avgPct = results.length ? Math.round(pctSum / results.length) : 0;
  document.getElementById('test-avg').textContent = avgPct + '%';

  let topIdx = 0;
  for(let i=1;i<4;i++){ if(counts[i] > counts[topIdx]) topIdx = i; }
  document.getElementById('test-top').textContent = results.length ? (DIR_EMOJI[DIRS[topIdx]] + ' ' + DIRS[topIdx]) : '—';

  const wrap = document.getElementById('natijalar-donut');
  if(results.length === 0){
    wrap.innerHTML = '<div class="empty-row" style="width:100%;"><div class="ic">🧭</div><h4>Hali natija yo\'q</h4>Hozircha hech kim testdan o\'tmagan.</div>';
  } else {
    wrap.innerHTML = buildDonutHTML(counts, results.length) + `<div class="legend">${buildLegendHTML(counts, results.length)}</div>`;
  }
}

/* ---------- DASHBOARD ---------- */
function renderDashboard(){
  const apps = readJSON('bolalarHarakatiApplications', []);
  const pending = apps.filter(a=>a.status==='Kutilmoqda').length;
  document.getElementById('kpi-pending').textContent = pending;

  const recentApps = apps.slice().reverse().slice(0,5);
  const feed = document.getElementById('dash-recent-apps');
  feed.innerHTML = recentApps.length ? recentApps.map(a=>`
    <div class="act-row">
      <div class="act-dot">${a.status === 'Qabul qilindi' ? '✅' : '⏳'}</div>
      <div class="act-body"><b>${escapeHtml(a.name)}</b><span>${DIR_EMOJI[a.direction]||''} ${escapeHtml(a.direction)} · ${a.date}</span></div>
    </div>`).join('') : '<div class="empty-row"><div class="ic">📭</div>Hozircha arizalar yo\'q.</div>';

  const results = readJSON('bolalarHarakatiTestResults', []);
  const counts = [0,0,0,0];
  results.forEach(r=>{ if(typeof r.best === 'number' && r.best>=0 && r.best<4) counts[r.best]++; });
  const donutBox = document.getElementById('dash-donut');
  if(results.length === 0){
    donutBox.innerHTML = '<div class="empty-row"><div class="ic">🧭</div>Hali test natijalari yo\'q.</div>';
  } else {
    donutBox.innerHTML = `<div class="donut-wrap">${buildDonutHTML(counts, results.length)}<div class="legend">${buildLegendHTML(counts, results.length)}</div></div>`;
  }
}

/* ---------- KPIs ---------- */
function renderKpis(){
  document.getElementById('kpi-applications').textContent = readJSON('bolalarHarakatiApplications', []).length;
  document.getElementById('kpi-tests').textContent = readJSON('bolalarHarakatiTestResults', []).length;
}

/* ---------- SETTINGS ---------- */
function changePassword(){
  const creds = readCreds();
  const oldCode = document.getElementById('cp-old').value;
  const newUser = document.getElementById('cp-new-user').value.trim();
  const newCode = document.getElementById('cp-new').value;
  const newCode2 = document.getElementById('cp-new2').value;

  if(oldCode !== creds.code){ showToast("Joriy admin kodi noto'g'ri.", true); return; }
  if(!newUser){ showToast("Yangi foydalanuvchi nomini kiriting.", true); return; }
  if(newCode.length < 6){ showToast("Yangi kod kamida 6 belgi bo'lsin.", true); return; }
  if(newCode !== newCode2){ showToast("Yangi kodlar bir xil emas.", true); return; }

  writeCreds({ user: newUser, code: newCode });
  document.getElementById('cp-old').value = '';
  document.getElementById('cp-new-user').value = '';
  document.getElementById('cp-new').value = '';
  document.getElementById('cp-new2').value = '';
  document.getElementById('sb-username').textContent = newUser;
  showToast('🔑 Admin ma\'lumotlari muvaffaqiyatli yangilandi.');
}

function confirmClearAllData(){
  openModal({
    icon:'⚠️', title:"Barchasini tozalash", desc:"Barcha arizalar va test natijalari o'chiriladi. Admin ma'lumotlari saqlanib qoladi. Davom etasizmi?",
    confirmLabel:"Ha, tozalash", danger:true,
    onConfirm(){
      writeJSON('bolalarHarakatiApplications', []);
      writeJSON('bolalarHarakatiTestResults', []);
      renderAll();
      showToast("🧹 Barcha ma'lumotlar tozalandi.");
    }
  });
}

function renderAll(){
  renderKpis();
  renderApplications();
  renderTestResults();
  renderDashboard();
}

/* ---------- LIVE UPDATES (cross-tab) ---------- */
window.addEventListener('storage', function(e){
  if(['bolalarHarakatiApplications','bolalarHarakatiTestResults'].includes(e.key)){
    renderAll();
  }
});

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', function(){
  const sessionRaw = sessionStorage.getItem('bolalarHarakatiAdminSession');
  if(sessionRaw){
    try{
      const s = JSON.parse(sessionRaw);
      enterDashboard(s.user);
    }catch(e){ sessionStorage.removeItem('bolalarHarakatiAdminSession'); }
  }

  document.getElementById('login-code').addEventListener('keydown', function(e){
    if(e.key === 'Enter') doLogin();
  });
});
