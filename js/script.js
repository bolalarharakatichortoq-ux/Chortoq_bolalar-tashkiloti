/* =========================================================
   BOLALAR HARAKATI — CHORTOQ | bosh sahifa logikasi
   localStorage kalitlari: bolalarHarakatiApplications,
   bolalarHarakatiTestResults, bolalarHarakatiUsers, bolalarHarakatiCurrentUser
   sessionStorage kaliti: preselectDir
========================================================= */

const DIRS = ["Jasorat","Ibrat farzandlari","Ustoz AI","Yashil makon","Mutolaa","Qizlar akademiyasi","Iqtidor","Matbuot va media","Bosh sardor"];
const DIR_EMOJI = {"Jasorat":"⚔️","Ibrat farzandlari":"🌍","Ustoz AI":"🤖","Yashil makon":"🌱","Mutolaa":"📚","Qizlar akademiyasi":"🎓","Iqtidor":"🎨","Matbuot va media":"📷","Bosh sardor":"👥"};
const DIR_GOAL = {"Jasorat":"Vatanparvarlik va liderlik","Ibrat farzandlari":"Xorijiy tillar va xalqaro bilim","Ustoz AI":"IT va sun'iy intellekt","Yashil makon":"Ekologiya va tabiat","Mutolaa":"Kitobxonlik","Qizlar akademiyasi":"Qizlar rivoji va liderlik","Iqtidor":"San'at va ijod","Matbuot va media":"Media va jurnalistika","Bosh sardor":"Barcha yo'nalishlarni boshqarish"};

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2600);
}
function scrollToId(id){ document.getElementById(id).scrollIntoView({behavior:'smooth'}); document.getElementById('nav-links').classList.remove('open'); }

function goToDirection(index){
  const card = document.getElementById('dir-card-' + index);
  if(!card) return;
  card.scrollIntoView({behavior:'smooth', block:'center'});
  document.querySelectorAll('.dir-card.highlight').forEach(el=> el.classList.remove('highlight'));
  requestAnimationFrame(()=>{
    card.classList.add('highlight');
    setTimeout(()=> card.classList.remove('highlight'), 1600);
  });
}

/* ---------- STATS COUNTER ---------- */
(function(){
  const nums = document.querySelectorAll('.stat-num');
  let done = false;
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting && !done){
        done = true;
        nums.forEach(n=>{
          const target = parseInt(n.dataset.target,10);
          let cur = 0;
          const step = Math.max(1, Math.round(target/60));
          const iv = setInterval(()=>{
            cur += step;
            if(cur >= target){ cur = target; clearInterval(iv); }
            n.textContent = cur.toLocaleString('en-US');
          }, 18);
        });
      }
    });
  },{threshold:.4});
  const statsSection = document.getElementById('stats');
  if(statsSection) obs.observe(statsSection);
})();

/* ---------- TEST LOGIC ---------- */
const QUESTIONS = [
  {q:"Bo'sh vaqtingizda nimani afzal ko'rasiz?", opts:["Jasorat va mardlik talab qiluvchi mashg'ulotlar","Xorijiy tilda kino ko'rish yoki suhbatlashish","Kompyuterda dasturlash yoki AI bilan ishlash","Tabiatga sayohat yoki ko'chat ekish","Kitob o'qish","Qizlar davrasida tashkiliy tadbirlar uyushtirish","Rasm chizish yoki musiqa bilan shug'ullanish","Video yoki blog tayyorlash","Do'stlarni yig'ib, umumiy ishni boshqarish"]},
  {q:"Sinfdoshlaringiz orasida ko'pincha qanday rol o'ynaysiz?", opts:["Qiyin vaziyatda birinchi qadam tashovchi","Xorijiy tillarni biladigan tarjimon","Texnik muammolarni hal qiluvchi","Sinf xonasini yashillashtiruvchi tashabbuskor","Eng ko'p kitob o'qigan bilimdon","Qizlar orasida murabbiy va yordamchi","Ijodiy g'oyalar beruvchi","Voqealarni yozib, e'lon qiluvchi","Butun jamoani boshqaruvchi rahbar"]},
  {q:"Qaysi tadbirda ishtirok etishni xohlardingiz?", opts:["Vatanparvarlik va jasorat musobaqasi","Xalqaro til olimpiadasi","IT-hakaton yoki robototexnika ko'rgazmasi","Ekologik aksiya yoki ko'chat ekish tadbiri","Kitobxonlar klubi uchrashuvi","Qizlar forumida liderlik trening","San'at ko'rik-tanlovi","Yosh jurnalistlar konferensiyasi","Sardorlar yig'ilishi va tashkilotchilik"]},
  {q:"Yangi narsani o'rganishda nimaga ko'proq qiziqasiz?", opts:["Jasorat va qat'iyat talab qiluvchi tarixiy voqealar","Xorijiy til va madaniyatlar","Sun'iy intellekt va zamonaviy texnologiyalar","Ekotizim va tabiatni asrash usullari","Yangi kitoblar va mualliflar","Ayollar tarixi va liderlik namunalari","Rang, shakl va musiqa nazariyasi","Jurnalistika va kontent yaratish qoidalari","Jamoani boshqarish va tashkilotchilik"]},
  {q:"Guruh loyihasida sizga qaysi vazifa yoqadi?", opts:["Qiyin vazifani o'z zimmasiga olish","Xorijiy hamkorlar bilan muloqot qilish","Dastur yoki sayt qurish","Ekologik tadqiqot olib borish","Ma'lumot to'plab, o'qib chiqish","Qizlar jamoasini muvofiqlashtirish","Dizayn va vizual taqdimot tayyorlash","Loyihani suratga olish va yoritish","Butun guruh ishini rejalashtirish"]},
  {q:"Qaysi kasb sizni ko'proq qiziqtiradi?", opts:["Harbiy, huquqshunos, davlat rahbari","Tarjimon, diplomat, xalqaro mutaxassis","Dasturchi, muhandis, AI mutaxassisi","Ekolog, agronom, biolog","Yozuvchi, muharrir, kutubxonachi","Ijtimoiy faol, murabbiy, psixolog","Rassom, dizayner, aktyor","Jurnalist, blogger, prodyuser","Menejer, tashkilotchi, yetakchi"]},
  {q:"Bayramlarda qaysi faoliyat sizga yoqadi?", opts:["Jasorat o'yinlari va estafeta","Xalqaro do'stlik kechasi","Texnik ko'rgazma va robotlar namoyishi","Ko'chat ekish va ekologik marafon","Kitob yarmarkasi","Qizlar bayrami tadbiri","Konsert va rasm ko'rgazmasi","Foto/video reportaj tayyorlash","Umumiy tadbirni tashkil etish va boshqarish"]},
  {q:"Stressni qanday yengillatasiz?", opts:["Jismoniy mashqlar va sport bilan","Xorijiy qo'shiq yoki film ko'rib","Kompyuter o'yini yoki loyiha bilan band bo'lib","Tabiatda sayr qilib","Kitob o'qib","Do'stlar bilan suhbatlashib","Rasm chizib yoki musiqa tinglab","Ijtimoiy tarmoqqa post yozib","Reja tuzib va vazifalarni taqsimlab"]},
  {q:"Kelajakda qanday natijaga erishishni xohlaysiz?", opts:["Vatan uchun jasorat ko'rsatib, tan olinish","Xalqaro miqyosda tanilish","O'z IT-loyiham yoki ilovamni yaratish","Tabiatni asrashga hissa qo'shish","Ko'p bilimli va boshqalarga o'rnak bo'lish","Qizlar orasida yetakchi bo'lish","Ijodiy asarlarim bilan tanilish","Mashhur jurnalist yoki blogger bo'lish","Katta jamoani boshqaruvchi rahbar bo'lish"]},
  {q:"Quyidagilardan qaysi biri sizni eng ko'p tasvirlaydi?", opts:["Jasur va qat'iyatli","Ochiq dunyoqarashli va bilimdon","Qiziquvchan va texnik fikrlovchi","Tabiatni sevuvchi va g'amxo'r","Kitobsevar va tafakkurli","Ilhomlantiruvchi va g'amxo'r","Ijodkor va hissiyotli","Kuzatuvchan va ifodali","Tashkilotchi va mas'uliyatli"]}
];

let currentQ = 0;
let scores = new Array(DIRS.length).fill(0);
let answers = new Array(QUESTIONS.length).fill(null);

function startTest(){
  currentQ = 0; scores = new Array(DIRS.length).fill(0); answers = new Array(QUESTIONS.length).fill(null);
  document.getElementById('test-start').style.display = 'none';
  document.getElementById('test-result').style.display = 'none';
  document.getElementById('test-question-screen').style.display = 'block';
  renderQuestion();
}

function renderQuestion(){
  const item = QUESTIONS[currentQ];
  document.getElementById('test-q-eyebrow').textContent = 'Savol ' + (currentQ+1);
  document.getElementById('test-question-text').textContent = item.q;
  document.getElementById('test-progress-label').textContent = (currentQ+1) + ' / ' + QUESTIONS.length;
  document.getElementById('test-progress-fill').style.width = ((currentQ)/QUESTIONS.length*100) + '%';
  document.getElementById('test-back-btn').disabled = currentQ === 0;

  const wrap = document.getElementById('test-options');
  wrap.innerHTML = '';
  item.opts.forEach((opt, idx)=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'test-opt' + (answers[currentQ]===idx ? ' selected' : '');
    btn.innerHTML = '<span class="dot"></span><span>'+opt+'</span>';
    btn.onclick = ()=> selectOption(idx);
    wrap.appendChild(btn);
  });
}

function selectOption(idx){
  answers[currentQ] = idx;
  renderQuestion();
  setTimeout(()=>{
    if(currentQ < QUESTIONS.length - 1){
      currentQ++;
      renderQuestion();
    } else {
      finishTest();
    }
  }, 260);
}

function testBack(){
  if(currentQ > 0){ currentQ--; renderQuestion(); }
}

function finishTest(){
  scores = new Array(DIRS.length).fill(0);
  answers.forEach(a=>{ if(a !== null) scores[a]++; });
  document.getElementById('test-progress-fill').style.width = '100%';

  let best = 0;
  for(let i=1;i<DIRS.length;i++){ if(scores[i] > scores[best]) best = i; }
  const bestPct = Math.round((scores[best] / QUESTIONS.length) * 100);

  const cu = getCurrentUserObj();
  const resultObj = {
    scores: scores.slice(),
    best: best,
    bestKey: DIRS[best],
    bestPct: bestPct,
    date: todayISO(),
    accountEmail: cu ? cu.email : null,
    accountName: cu ? cu.name : null
  };
  const all = readJSON('bolalarHarakatiTestResults', []);
  all.push(resultObj);
  writeJSON('bolalarHarakatiTestResults', all);

  document.getElementById('test-question-screen').style.display = 'none';
  document.getElementById('test-result').style.display = 'block';
  document.getElementById('result-emoji').textContent = DIR_EMOJI[DIRS[best]];
  document.getElementById('result-pct-text').textContent = DIRS[best] + ' — ' + bestPct + '% mos keldi';
  document.getElementById('result-name-text').textContent = scores[best] + '/' + QUESTIONS.length + ' ball to\'plandi';

  const barsWrap = document.getElementById('result-bars');
  barsWrap.innerHTML = '';
  const DIR_GRADIENTS = [
    'linear-gradient(90deg,var(--green-deep),var(--green))',
    'linear-gradient(90deg,var(--gold),#E0B85C)',
    'linear-gradient(90deg,var(--green),var(--green-bright))',
    'linear-gradient(90deg,#2FA864,#7FD9A6)',
    'linear-gradient(90deg,#8A641E,var(--gold))',
    'linear-gradient(90deg,#C99A3C,#F0D9A0)',
    'linear-gradient(90deg,var(--green-bright),var(--gold))',
    'linear-gradient(90deg,#143C2B,#2FA864)',
    'linear-gradient(90deg,#1F7A4D,#C99A3C)'
  ];
  const order = DIRS.map((d,i)=>i).sort((a,b)=> scores[b]-scores[a]);
  order.forEach(i=>{
    const d = DIRS[i];
    const pct = Math.round((scores[i]/QUESTIONS.length)*100);
    const row = document.createElement('div');
    row.className = 'result-bar-row';
    row.innerHTML = `<div class="result-bar-label">${DIR_EMOJI[d]} ${d}</div><div class="result-bar-track"><div class="result-bar-fill" style="width:0%;background:${DIR_GRADIENTS[i]}" data-w="${pct}"></div></div><div class="result-bar-pct">${pct}%</div>`;
    barsWrap.appendChild(row);
  });
  setTimeout(()=>{
    document.querySelectorAll('.result-bar-fill').forEach(el=>{ el.style.width = el.dataset.w + '%'; });
  }, 80);

  window._lastTestBest = DIRS[best];
}

function restartTest(){
  document.getElementById('test-result').style.display = 'none';
  document.getElementById('test-start').style.display = 'block';
}

function goToArizaFromTest(){
  if(window._lastTestBest){
    sessionStorage.setItem('preselectDir', window._lastTestBest);
  }
  scrollToId('ariza');
  applyPreselectDir();
}

/* ---------- ARIZA FORM ---------- */
let arizaStep = 1;
let selectedGender = null;
let selectedDir = null;

function selectGender(btn){
  document.querySelectorAll('.gender-opt').forEach(b=>b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedGender = btn.dataset.val;
}

document.addEventListener('click', function(e){
  const pick = e.target.closest('.dir-pick');
  if(pick){
    document.querySelectorAll('.dir-pick').forEach(p=>p.classList.remove('selected'));
    pick.classList.add('selected');
    selectedDir = pick.dataset.dir;
  }
});

function setStepUI(){
  for(let i=1;i<=3;i++){
    document.getElementById('step-'+i).classList.toggle('active', i===arizaStep);
    document.getElementById('pill-'+i).classList.toggle('active', i===arizaStep);
    document.getElementById('pill-'+i).classList.toggle('done', i<arizaStep);
    document.getElementById('lbl-'+i).classList.toggle('active', i===arizaStep);
  }
}

function nextStep(from){
  if(from === 1){
    const ism = document.getElementById('f-ism').value.trim();
    const familiya = document.getElementById('f-familiya').value.trim();
    const tugilgan = document.getElementById('f-tugilgan').value;
    if(!ism || !familiya || !tugilgan || !selectedGender){
      alert("Iltimos, ism, familiya, tug'ilgan sana va jinsni to'ldiring.");
      return;
    }
  }
  if(from === 2){
    const phone = document.getElementById('f-phone').value.trim();
    if(!phone || phone.replace(/\D/g,'').length < 7){
      alert("Iltimos, to'g'ri telefon raqamini kiriting.");
      return;
    }
  }
  arizaStep = from + 1;
  setStepUI();
}
function prevStep(from){
  arizaStep = from - 1;
  setStepUI();
}

function submitAriza(){
  if(!selectedDir){
    alert("Iltimos, yo'nalishni tanlang.");
    return;
  }
  const ism = document.getElementById('f-ism').value.trim();
  const familiya = document.getElementById('f-familiya').value.trim();
  const sharif = document.getElementById('f-sharif').value.trim();
  const phone = document.getElementById('f-phone').value.trim();
  const telegram = document.getElementById('f-telegram').value.trim();
  const email = document.getElementById('f-email').value.trim();

  const fullName = [familiya, ism, sharif].filter(Boolean).join(' ');
  const cu = getCurrentUserObj();

  const application = {
    name: fullName,
    phone: phone,
    telegram: telegram || '-',
    email: email || '-',
    direction: selectedDir,
    date: todayISO(),
    status: 'Kutilmoqda',
    accountEmail: cu ? cu.email : null
  };

  const all = readJSON('bolalarHarakatiApplications', []);
  all.push(application);
  writeJSON('bolalarHarakatiApplications', all);

  sendTelegramNotification(
    '📋 <b>Yangi ariza tushdi!</b>\n\n' +
    '👤 F.I.SH: ' + fullName + '\n' +
    '📞 Telefon: ' + phone + '\n' +
    '💬 Telegram: ' + (telegram || '-') + '\n' +
    '🎯 Yo\'nalish: ' + selectedDir + '\n' +
    '📅 Sana: ' + todayISO()
  );

  document.getElementById('ariza-form').style.display = 'none';
  document.getElementById('ariza-success').style.display = 'block';
  showToast('✅ Arizangiz muvaffaqiyatli yuborildi!');
}

function resetArizaForm(){
  arizaStep = 1; selectedGender = null; selectedDir = null;
  document.getElementById('f-ism').value = '';
  document.getElementById('f-familiya').value = '';
  document.getElementById('f-sharif').value = '';
  document.getElementById('f-tugilgan').value = '';
  document.getElementById('f-phone').value = '';
  document.getElementById('f-telegram').value = '';
  document.getElementById('f-email').value = '';
  document.querySelectorAll('.gender-opt').forEach(b=>b.classList.remove('selected'));
  document.querySelectorAll('.dir-pick').forEach(p=>p.classList.remove('selected'));
  document.getElementById('ariza-form').style.display = 'block';
  document.getElementById('ariza-success').style.display = 'none';
  setStepUI();
  prefillFromAccount();
}

function applyPreselectDir(){
  const dir = sessionStorage.getItem('preselectDir');
  if(dir){
    document.querySelectorAll('.dir-pick').forEach(p=>{
      p.classList.toggle('selected', p.dataset.dir === dir);
    });
    selectedDir = dir;
  }
}

/* ---------- ACCOUNT SYSTEM ---------- */
function readJSON(key, fallback){
  try{
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  }catch(e){ return fallback; }
}
function writeJSON(key, val){ localStorage.setItem(key, JSON.stringify(val)); }
function todayISO(){ return new Date().toISOString().slice(0,10); }

function getCurrentUserObj(){
  const email = localStorage.getItem('bolalarHarakatiCurrentUser');
  if(!email) return null;
  const users = readJSON('bolalarHarakatiUsers', {});
  if(!users[email]) return null;
  return { email: email, name: users[email].name };
}

function toggleAccountUI(){
  const cu = getCurrentUserObj();
  if(cu){
    document.getElementById('account-pop').classList.toggle('open');
  } else {
    openAccountModal();
  }
}
function openAccountModal(){
  backToAccStep1();
  document.getElementById('account-modal').classList.add('open');
}
function closeAccountModal(){ document.getElementById('account-modal').classList.remove('open'); }

function backToAccStep1(){
  document.getElementById('acc-step-1').style.display = 'block';
  document.getElementById('acc-step-2').style.display = 'none';
  document.getElementById('acc-code-err').style.display = 'none';
  document.getElementById('acc-code').value = '';
}

function isValidGmail(email){
  return /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email.trim().toLowerCase());
}

/* =========================================================
   TELEGRAM BOT SOZLAMALARI — yangi ariza kelganda avtomatik
   xabar yuborish uchun.
   =========================================================
   OGOHLANTIRISH: bu token sahifa manbasida ko'rinadi (View Source
   orqali har kim ko'ra oladi). Agar buni xohlamasangiz, backend
   orqali yashirish kerak bo'ladi. Hozircha statik sayt bo'lgani
   uchun shu yo'l tanlandi. */
const TELEGRAM_BOT_TOKEN = '8935258584:AAFOD1h6uk1c8TU05nvXHvjyRGH_T6lpWjM';
const TELEGRAM_CHAT_ID   = '8235586769';

function sendTelegramNotification(text){
  if(!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;
  fetch('https://api.telegram.org/bot' + TELEGRAM_BOT_TOKEN + '/sendMessage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: text,
      parse_mode: 'HTML'
    })
  }).catch(function(err){
    console.error('Telegram xabar yuborishda xato:', err);
  });
}

/* =========================================================
   EMAILJS SOZLAMALARI — haqiqiy Gmailga kod yuborish uchun
   =========================================================
   1) https://www.emailjs.com da bepul ro'yxatdan o'ting.
   2) "Email Services" bo'limida Gmail hisobingizni ulang → Service ID oling.
   3) "Email Templates" bo'limida yangi shablon yarating. Shablon matnida
      quyidagi o'zgaruvchilarni ishlating: {{to_email}}, {{to_name}}, {{code}}
      Masalan shablon matni: "Salom {{to_name}}, tasdiqlash kodingiz: {{code}}"
   4) "Account" bo'limidan Public Key oling.
   5) Quyidagi 3 ta qatorni o'z ma'lumotlaringiz bilan almashtiring: */
const EMAILJS_SERVICE_ID  = 'service_eo5wpck';
const EMAILJS_TEMPLATE_ID = 'template_xixccvl';
const EMAILJS_PUBLIC_KEY  = 'nvRPZZdDZCFZCs7Oj';

const EMAILJS_READY = (typeof emailjs !== 'undefined')
  && EMAILJS_SERVICE_ID.indexOf('YOUR_') !== 0
  && EMAILJS_TEMPLATE_ID.indexOf('YOUR_') !== 0
  && EMAILJS_PUBLIC_KEY.indexOf('YOUR_') !== 0;

if(EMAILJS_READY){ emailjs.init({ publicKey: EMAILJS_PUBLIC_KEY }); }

function sendAccCode(isResend){
  const name = document.getElementById('acc-name').value.trim();
  const emailRaw = document.getElementById('acc-email').value.trim().toLowerCase();

  if(!isResend){
    if(!name){ alert("Iltimos, ismingizni kiriting."); return; }
    if(!isValidGmail(emailRaw)){ alert("Iltimos, to'g'ri Gmail manzilini kiriting (masalan: ism@gmail.com)."); return; }
  }

  const email = isResend ? (window._pendingAccEmail || emailRaw) : emailRaw;
  const name2 = isResend ? (window._pendingAccName || name) : name;
  const code = String(Math.floor(100000 + Math.random()*900000));
  const payload = { code: code, name: name2, expires: Date.now() + 5*60*1000 };
  sessionStorage.setItem('bolalarHarakatiPendingCode:' + email, JSON.stringify(payload));
  window._pendingAccEmail = email;
  window._pendingAccName = name2;

  document.getElementById('acc-step-1').style.display = 'none';
  document.getElementById('acc-step-2').style.display = 'block';
  document.getElementById('acc-sent-email').textContent = email;
  document.getElementById('acc-code-err').style.display = 'none';
  document.getElementById('acc-code').value = '';
  document.getElementById('acc-code').focus();

  const sendBtn = document.querySelector('#acc-step-2 .btn-primary');

  if(EMAILJS_READY){
    if(sendBtn){ sendBtn.disabled = true; sendBtn.textContent = 'Yuborilmoqda...'; }
    emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: email,
      to_name: name2,
      code: code
    }).then(function(){
      if(sendBtn){ sendBtn.disabled = false; sendBtn.textContent = 'Tasdiqlash →'; }
      showToast('✉️ Tasdiqlash kodi ' + email + ' manziliga yuborildi.');
    }).catch(function(err){
      if(sendBtn){ sendBtn.disabled = false; sendBtn.textContent = 'Tasdiqlash →'; }
      console.error('EmailJS xatosi:', err);
      showToast('⚠️ Email yuborishda xato yuz berdi. Qayta urinib ko\'ring.');
    });
  } else {
    /* EmailJS hali sozlanmagan — sinov rejimida kod shu yerda ko'rsatiladi.
       Haqiqiy email yuborish uchun yuqoridagi EMAILJS_SERVICE_ID,
       EMAILJS_TEMPLATE_ID va EMAILJS_PUBLIC_KEY qiymatlarini kiriting. */
    showToast('✉️ (Sinov rejimi — EmailJS sozlanmagan) Kodingiz: ' + code);
  }
}

function verifyAccCode(){
  const email = window._pendingAccEmail;
  const entered = document.getElementById('acc-code').value.trim();
  const raw = sessionStorage.getItem('bolalarHarakatiPendingCode:' + email);
  const errBox = document.getElementById('acc-code-err');

  if(!raw){ errBox.textContent = "Kod muddati tugagan. Qayta yuboring."; errBox.style.display='block'; return; }
  const payload = JSON.parse(raw);
  if(Date.now() > payload.expires){ errBox.textContent = "Kod muddati tugagan. Qayta yuboring."; errBox.style.display='block'; return; }
  if(entered !== payload.code){ errBox.textContent = "Kod noto'g'ri. Qaytadan urinib ko'ring."; errBox.style.display='block'; return; }

  const users = readJSON('bolalarHarakatiUsers', {});
  if(!users[email]){
    users[email] = { name: payload.name };
    writeJSON('bolalarHarakatiUsers', users);
    showToast('🎉 Ro\'yxatdan o\'tdingiz, xush kelibsiz, ' + payload.name + '!');
  } else {
    showToast('👋 Xush kelibsiz, ' + users[email].name + '!');
  }
  localStorage.setItem('bolalarHarakatiCurrentUser', email);
  sessionStorage.removeItem('bolalarHarakatiPendingCode:' + email);
  closeAccountModal();
  refreshAccountUI();
  prefillFromAccount();
}

function logoutUser(){
  localStorage.removeItem('bolalarHarakatiCurrentUser');
  document.getElementById('account-pop').classList.remove('open');
  refreshAccountUI();
  showToast('Tizimdan chiqdingiz.');
}

function getInitials(name){
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if(parts.length === 0) return '?';
  if(parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function refreshAccountUI(){
  const cu = getCurrentUserObj();
  const btn = document.getElementById('account-btn');
  if(cu){
    btn.textContent = '👤 ' + cu.name.split(' ')[0];
    document.getElementById('pop-name').textContent = cu.name;
    document.getElementById('pop-email').textContent = cu.email;
    document.getElementById('pop-avatar').textContent = getInitials(cu.name);
  } else {
    btn.textContent = '👤 Kirish';
  }
}

function prefillFromAccount(){
  const cu = getCurrentUserObj();
  if(!cu) return;
  const parts = cu.name.trim().split(' ');
  if(parts.length > 1){
    document.getElementById('f-familiya').value = document.getElementById('f-familiya').value || parts[0];
    document.getElementById('f-ism').value = document.getElementById('f-ism').value || parts.slice(1).join(' ');
  } else {
    document.getElementById('f-ism').value = document.getElementById('f-ism').value || cu.name;
  }
  document.getElementById('f-email').value = document.getElementById('f-email').value || cu.email;
}

/* ============ MENING KABINETIM ============ */
function openCabinet(){
  const cu = getCurrentUserObj();
  if(!cu){ openAccountModal(); return; }
  document.getElementById('account-pop').classList.remove('open');
  toggleNameEdit(false);
  renderCabinet();
  document.getElementById('cabinet-modal').classList.add('open');
}
function closeCabinet(){ document.getElementById('cabinet-modal').classList.remove('open'); }

function toggleNameEdit(show){
  document.getElementById('cab-name-edit').style.display = show ? 'flex' : 'none';
  document.getElementById('cab-name-display').style.display = show ? 'none' : 'inline';
  document.querySelector('.cab-edit-btn').style.display = show ? 'none' : 'inline-flex';
  if(show){
    const cu = getCurrentUserObj();
    document.getElementById('cab-name-input').value = cu ? cu.name : '';
    document.getElementById('cab-name-input').focus();
  }
}

function saveProfileName(){
  const cu = getCurrentUserObj();
  if(!cu) return;
  const newName = document.getElementById('cab-name-input').value.trim();
  if(!newName){ alert("Ism bo'sh bo'lishi mumkin emas."); return; }
  const users = readJSON('bolalarHarakatiUsers', {});
  users[cu.email].name = newName;
  writeJSON('bolalarHarakatiUsers', users);
  toggleNameEdit(false);
  refreshAccountUI();
  renderCabinet();
  showToast('✅ Ism yangilandi.');
}

function cabTab(name, el){
  document.querySelectorAll('.cab-tab').forEach(t=> t.classList.remove('active'));
  document.querySelectorAll('.cab-panel').forEach(p=> p.classList.remove('active'));
  el.classList.add('active');
  document.getElementById('cab-panel-' + name).classList.add('active');
}

function renderCabinet(){
  const cu = getCurrentUserObj();
  if(!cu) return;

  document.getElementById('cab-avatar').textContent = getInitials(cu.name);
  document.getElementById('cab-name-display').textContent = cu.name;
  document.getElementById('cab-email').textContent = cu.email;

  const allApps = readJSON('bolalarHarakatiApplications', []);
  const myApps = allApps.filter(a=> a.accountEmail === cu.email);

  const allTests = readJSON('bolalarHarakatiTestResults', []);
  const myTests = allTests.filter(t=> t.accountEmail === cu.email);

  document.getElementById('cab-stat-apps').textContent = myApps.length;
  document.getElementById('cab-stat-tests').textContent = myTests.length;
  if(myTests.length){
    const latest = myTests[myTests.length - 1];
    document.getElementById('cab-stat-best').textContent = DIR_EMOJI[latest.bestKey] + ' ' + latest.bestKey;
  } else {
    document.getElementById('cab-stat-best').textContent = '—';
  }

  const appsPanel = document.getElementById('cab-panel-apps');
  if(myApps.length === 0){
    appsPanel.innerHTML = '<div class="cab-empty"><div class="ic">📋</div>Siz hali ariza topshirmagansiz.<br><a href="javascript:void(0)" onclick="closeCabinet();scrollToId(\'ariza\')" style="color:var(--green);font-weight:700;">Hozir ariza topshirish →</a></div>';
  } else {
    appsPanel.innerHTML = myApps.slice().reverse().map(a=>{
      const statusClass = a.status === 'Qabul qilindi' ? 'accepted' : 'pending';
      const emoji = DIR_EMOJI[a.direction] || '📌';
      return `<div class="cab-item">
        <div class="cab-item-main">
          <div class="cab-item-icon">${emoji}</div>
          <div>
            <div class="cab-item-title">${escapeHtml(a.direction)}</div>
            <div class="cab-item-sub">${escapeHtml(a.date)}</div>
          </div>
        </div>
        <div class="cab-badge ${statusClass}">${a.status === 'Qabul qilindi' ? '✅ Qabul qilindi' : '⏳ Kutilmoqda'}</div>
      </div>`;
    }).join('');
  }

  const testsPanel = document.getElementById('cab-panel-tests');
  if(myTests.length === 0){
    testsPanel.innerHTML = '<div class="cab-empty"><div class="ic">📊</div>Siz hali testdan o\'tmagansiz.<br><a href="javascript:void(0)" onclick="closeCabinet();scrollToId(\'test\')" style="color:var(--green);font-weight:700;">Hozir testdan o\'tish →</a></div>';
  } else {
    testsPanel.innerHTML = myTests.slice().reverse().map(t=>{
      const emoji = DIR_EMOJI[t.bestKey] || '📌';
      return `<div class="cab-item">
        <div class="cab-item-main">
          <div class="cab-item-icon">${emoji}</div>
          <div>
            <div class="cab-item-title">${escapeHtml(t.bestKey)}</div>
            <div class="cab-item-sub">${escapeHtml(t.date)}</div>
          </div>
        </div>
        <div class="cab-badge pct">${t.bestPct}% mos</div>
      </div>`;
    }).join('');
  }
}

function escapeHtml(s){
  const d = document.createElement('div');
  d.textContent = s || '';
  return d.innerHTML;
}

document.addEventListener('click', function(e){
  const pop = document.getElementById('account-pop');
  if(!e.target.closest('#account-pop') && !e.target.closest('#account-btn')){
    pop.classList.remove('open');
  }
});
document.getElementById('account-modal').addEventListener('click', function(e){
  if(e.target === this) closeAccountModal();
});

/* ---------- INIT ---------- */
window.addEventListener('storage', function(e){
  if(e.key === 'bolalarHarakatiCurrentUser' || e.key === 'bolalarHarakatiUsers'){
    refreshAccountUI();
  }
});

document.addEventListener('DOMContentLoaded', function(){
  refreshAccountUI();
  applyPreselectDir();
  initReveal();
});

function initReveal(){
  const els = document.querySelectorAll('.reveal:not(.in)');
  if(!('IntersectionObserver' in window)){
    els.forEach(el=> el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){ entry.target.classList.add('in'); io.unobserve(entry.target); }
    });
  }, { threshold: .12 });
  els.forEach(el=> io.observe(el));
}
