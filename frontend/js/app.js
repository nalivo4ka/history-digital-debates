'use strict';

/* ─── Constants ──────────────────────────────────────────── */
const API     = 'https://backend-production-b45f6.up.railway.app/api/v1';
const LS_AUTH = 'hd_auth_v2';
const LS_THEME= 'hd_theme';

/* ─── Extended character data (merged with API responses) ── */
const CHARS_EXT = {
  'Владимир Ленин': {
    role: 'Лидер большевиков', color: '#C0392B',
    quote: 'Нельзя жить в обществе и быть свободным от общества.',
    values: ['Социалистическая революция','Власть Советов','Немедленный выход из войны','Отмена частной собственности'],
    criticizes: ['Политика Временного правительства','Либеральные партии и «оборончество»','Сохранение капиталистических основ'],
    sources: [
      { title: 'Апрельские тезисы', url: 'https://www.marxists.org/russkij/lenin/works/april-theses.htm' },
      { title: 'Государство и революция', url: 'https://www.marxists.org/russkij/lenin/works/state-revolution.htm' },
    ],
  },
  'Александр Керенский': {
    role: 'Председатель Временного правительства', color: '#1565C0',
    quote: 'Россия будет управляться волей всего народа, а не отдельных партий.',
    values: ['Демократические свободы','Верность союзникам','Учредительное собрание','Законность и порядок'],
    criticizes: ['Методы радикальных движений','Попытки единоличной диктатуры','Угроза социальной дестабилизации'],
    sources: [
      { title: 'Россия на историческом повороте (мемуары)', url: 'https://litresp.ru/chitat/ru/К/kerenskij-aleksandr-fedorovich/rossiya-na-istoricheskom-povorote-memuari' },
    ],
  },
  'Антон Деникин': {
    role: 'Генерал, лидер белого движения', color: '#2E7D32',
    quote: 'Армия без дисциплины — это толпа с оружием.',
    values: ['Сохранение государственности','Воинская дисциплина','Победа в войне','Неприятие революционного хаоса'],
    criticizes: ['Развал военного командования','Солдатские комитеты','Нерешительность Временного правительства'],
    sources: [
      { title: 'Очерки русской смуты', url: 'https://ru.wikisource.org/wiki/Очерки_русской_смуты_(Деникин)' },
    ],
  },
  'Василий Шульгин': {
    role: 'Депутат Думы, консервативный публицист', color: '#6A1B9A',
    quote: 'Улица управляет нами, а не мы улицей — вот в чём трагедия.',
    values: ['Сильная государственная власть','Законность и порядок','Русская государственность','Консерватизм'],
    criticizes: ['Революционные процессы','Нерешительность властей','Социалистические движения'],
    sources: [
      { title: 'Дни (мемуары)', url: 'http://az.lib.ru/s/shulxgin_w_w/text_1922_dni.shtml' },
    ],
  },
  'Зинаида Гиппиус': {
    role: 'Поэтесса, голос интеллигенции', color: '#E65100',
    quote: 'Революция — это не праздник, это страшная болезнь.',
    values: ['Культурные и духовные ценности','Свобода личности','Гуманизм','Неприятие тотального контроля'],
    criticizes: ['Кризис культуры','Насилие и самосуды','Моральный облик политических лидеров'],
    sources: [
      { title: 'Дневники 1917 года', url: 'https://ru.wikisource.org/wiki/Дневники_(Гиппиус)#1917' },
    ],
  },
  'Александр Блок': {
    role: 'Поэт-символист', color: '#00838F',
    quote: 'Слушайте, слушайте музыку революции!',
    values: ['Преодоление хаоса через форму','Духовное обновление','Революция как очищение'],
    criticizes: ['Безвластие и организационный хаос','Ура-патриотизм','Либеральная интеллигенция, читающая стихи во время войны'],
    sources: [
      { title: 'Биография Блока (Culture.ru)', url: 'https://www.culture.ru/persons/8190/aleksandr-blok' },
    ],
  },
  'Владимир Маяковский': {
    role: 'Поэт-футурист, революционный агитатор', color: '#F57F17',
    quote: 'Я хочу, чтоб к штыку приравняли перо!',
    values: ['Революционное искусство для народа','Борьба со «старьём»','Социализм и новая эстетика'],
    criticizes: ['Буржуазию и бюрократию','Классическое «старьё» в искусстве'],
    sources: [
      { title: 'Биография Маяковского', url: 'https://www.culture.ru/persons/8266/vladimir-mayakovskii' },
    ],
  },
  'Максим Горький': {
    role: 'Писатель, общественный деятель', color: '#37474F',
    quote: 'Жестокость — удел людей, которые сами боятся.',
    values: ['Свобода и гуманизм','Революция без насилия','Достоинство человека'],
    criticizes: ['Царский режим','Большевистский террор','Любую диктатуру'],
    sources: [
      { title: 'Биография Горького', url: 'https://www.culture.ru/persons/10003/maksim-gorkii' },
    ],
  },
  'Лев Троцкий': {
    role: 'Лидер Октября, создатель Красной армии', color: '#B71C1C',
    quote: 'Революция не делается в белых перчатках.',
    values: ['Мировая революция','Интернационализм','Перманентная революция'],
    criticizes: ['Бюрократию','Сталинизм','Национализм'],
    sources: [
      { title: 'История МИД (биография)', url: 'https://www.mid.ru/ru/about/professional_holiday/history/1713943/' },
    ],
  },
  'Митрополит Тихон': {
    role: 'Патриарх Московский', color: '#4A148C',
    quote: 'Мы осуждаем эти злодеяния и не можем одобрить убийства.',
    values: ['Христианская любовь','Неприкосновенность церкви','Мир и милосердие'],
    criticizes: ['Атеизм большевиков','Расстрел духовенства','Разрушение духовных основ общества'],
    sources: [
      { title: 'Биография (Patriarchia.ru)', url: 'https://www.patriarchia.ru/person/479' },
    ],
  },
};

/* ─── State ──────────────────────────────────────────────── */
const S = {
  token: null, username: null, theme: 'light',
  page: null,
  characters: null,
  slot1: null, slot2: null,         // char objects for home slots
  topic: '',
  sessionId: null,
  debateC1: null, debateC2: null, debateTopic: '',
  debateReadOnly: false,
  messages: [],
  isPlaying: false,
  pickingSlot: null,                // 1 or 2 — which slot is being picked
  historyLimit: 50, historySearch: '', historyCharFilter: '',
  historyCache: null,
};
let autoTimer = null;

/* ─── Utilities ──────────────────────────────────────────── */
function esc(s) {
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}
function fmtTime(iso) {
  if (!iso) return '';
  try {
    const s = String(iso);
    return new Date(/[Z+]/.test(s) ? s : s + 'Z').toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  } catch { return ''; }
}
function fmtDatetime(iso) {
  if (!iso) return '—';
  try {
    const s = String(iso);
    // Append Z if no timezone info so JS treats it as UTC
    const d = new Date(/[Z+]/.test(s) ? s : s + 'Z');
    return d.toLocaleString('ru', {day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
  } catch { return iso; }
}
function charColor(char) {
  const ext = char ? CHARS_EXT[char.full_name] : null;
  return ext ? ext.color : '#5B4FCF';
}
function charRole(char) {
  const ext = char ? CHARS_EXT[char.full_name] : null;
  return ext ? ext.role : (char?.era || '');
}
const PALETTE = ['#C0392B','#1565C0','#2E7D32','#6A1B9A','#E65100','#00838F','#F57F17','#37474F','#B71C1C','#4A148C'];
function avatarColor(name) {
  let h = 0; for (const c of String(name||'')) h = (h*31+c.charCodeAt(0))|0;
  return PALETTE[Math.abs(h)%PALETTE.length];
}
function initials(name) {
  return String(name||'').trim().split(/\s+/).map(w=>w[0]||'').join('').toUpperCase().slice(0,2)||'?';
}
function charByName(name) {
  return (S.characters || []).find(c => c.full_name === name) || null;
}
function avatarEl(name, size, color) {
  const bg = color || avatarColor(name);
  const fs = Math.round(size*.38);
  const d  = document.createElement('div');
  d.className = 'avatar';
  d.style.cssText = `width:${size}px;height:${size}px;font-size:${fs}px;background:${bg};`;
  d.textContent = initials(name);
  return d;
}
function avatarHtml(name, size, color, portraitUrl) {
  const bg = color || avatarColor(name);
  const fs = Math.round(size*.38);
  if (portraitUrl) {
    return `<div class="avatar avatar-photo" style="width:${size}px;height:${size}px;background:${bg};"><img src="${portraitUrl}" alt="${esc(name)}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;"></div>`;
  }
  return `<div class="avatar" style="width:${size}px;height:${size}px;font-size:${fs}px;background:${bg};">${esc(initials(name))}</div>`;
}

/* ─── Toast ──────────────────────────────────────────────── */
function toast(msg, type='') {
  const el = document.createElement('div');
  el.className = 'toast'+(type?' '+type:'');
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(()=>el.remove(), 5000);
}
function showMsg(id, type, text) {
  const el = document.getElementById(id); if(!el) return;
  el.className = 'form-msg '+type; el.textContent = text;
  el.classList.remove('hidden');
}
function hideMsg(id) { document.getElementById(id)?.classList.add('hidden'); }

/* ─── Auth Persistence ───────────────────────────────────── */
function saveAuth(t,u) { try { localStorage.setItem(LS_AUTH,JSON.stringify({token:t,username:u})); } catch {} }
function loadAuth()    { try { const r=localStorage.getItem(LS_AUTH); return r?JSON.parse(r):null; } catch { return null; } }
function clearAuth()   { try { localStorage.removeItem(LS_AUTH); } catch {} }

/* ─── API ────────────────────────────────────────────────── */
async function apiFetch(path, opts={}) {
  const headers = {'Content-Type':'application/json'};
  if (S.token) headers['Authorization'] = `Bearer ${S.token}`;
  Object.assign(headers, opts.headers||{});
  try {
    const r = await fetch(API+path, {...opts, headers});
    if (r.status===401 && S.token) doLogout();
    return r;
  } catch(e) { throw e; }
}
const api = {
  login:       (u,p) => fetch(API+'/auth/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:u,password:p})}),
  register:    (u,p,e) => { const b={username:u,password:p}; if(e)b.email=e; return fetch(API+'/auth/register',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}); },
  characters:  ()  => apiFetch('/characters'),
  createDebate:(c1,c2,topic) => apiFetch('/debates/create',{method:'POST',body:JSON.stringify({char1_id:c1,char2_id:c2,initial_topic:topic})}),
  messages:    (sid)=> apiFetch(`/debates/${sid}/messages`),
  nextTurn:    (sid)=> apiFetch(`/debates/${sid}/next-turn`,{method:'POST'}),
  userMessage: (sid,c)=> apiFetch(`/debates/${sid}/user-message`,{method:'POST',body:JSON.stringify({content:c})}),
  history:     ()  => apiFetch('/debates/history'),
  renameDebate:(sid,title)=> apiFetch(`/debates/${sid}`,{method:'PATCH',body:JSON.stringify({title})}),
  deleteDebate:(sid)=> apiFetch(`/debates/${sid}`,{method:'DELETE'}),
  fetchMe:     ()  => apiFetch('/auth/me'),
  updateMe:    (d) => apiFetch('/auth/me',{method:'PATCH',body:JSON.stringify(d)}),
};

/* ─── Theme ──────────────────────────────────────────────── */
function applyTheme(t) {
  S.theme = t;
  document.documentElement.setAttribute('data-theme', t);
  const ico = t==='dark' ? '☀️' : '🌙';
  document.querySelectorAll('.theme-btn, #theme-btn-login, #theme-btn-reg').forEach(b => { if(b) b.textContent = ico; });
  try { localStorage.setItem(LS_THEME, t); } catch {}
}
function toggleTheme() { applyTheme(S.theme==='light'?'dark':'light'); }

/* ─── Router ─────────────────────────────────────────────── */
const PAGES = ['home','debate','history','catalog','profile'];

function navigate(page) {
  stopAutoPlay();
  // hide all
  PAGES.forEach(p => {
    const el = document.getElementById('page-'+p);
    if (el) { el.classList.remove('active'); el.classList.add('hidden'); }
  });
  // activate
  const el = document.getElementById('page-'+page);
  if (el) { el.classList.add('active'); el.classList.remove('hidden'); }
  // nav highlight
  document.querySelectorAll('.nb-link').forEach(b => b.classList.toggle('active', b.dataset.page===page));
  S.page = page;
  // render
  const renders = {home:renderHome, debate:renderDebate, history:renderHistory, catalog:renderCatalog, profile:renderProfile};
  renders[page]?.();
}

function showMainApp() {
  document.querySelectorAll('.auth-page').forEach(p=>p.classList.add('hidden'));
  document.getElementById('main-app').classList.remove('hidden');
  updateNavAuth();
}
function showAuthPage(which) {
  document.getElementById('main-app').classList.add('hidden');
  document.querySelectorAll('.auth-page').forEach(p=>p.classList.add('hidden'));
  document.getElementById('page-'+which).classList.remove('hidden');
}
function updateNavAuth() {
  const loggedIn = !!S.token;
  document.getElementById('nb-auth-btns').classList.toggle('hidden', loggedIn);
  document.getElementById('nb-user-info').classList.toggle('hidden', !loggedIn);
  if (loggedIn) document.getElementById('nb-username').textContent = S.username || '';
}
function doLogout() {
  stopAutoPlay(); S.token=null; S.username=null; S.sessionId=null; S.messages=[];
  clearAuth(); updateNavAuth(); navigate('home');
}

/* ═══════════════════════════════════════════════════════════
   AUTH FORMS
   ═══════════════════════════════════════════════════════════ */
function setupAuth() {
  document.getElementById('go-register')?.addEventListener('click', ()=>showAuthPage('register'));
  document.getElementById('go-login')?.addEventListener('click',    ()=>showAuthPage('login'));
  document.getElementById('nb-login-btn')?.addEventListener('click',    ()=>showAuthPage('login'));
  document.getElementById('nb-register-btn')?.addEventListener('click', ()=>showAuthPage('register'));

  document.getElementById('form-login').addEventListener('submit', async e=>{
    e.preventDefault(); hideMsg('login-msg');
    const f=e.target, u=f.username.value.trim(), p=f.password.value;
    if(!u||!p) return showMsg('login-msg','error','Заполните все поля.');
    const btn=f.querySelector('button[type=submit]'); btn.disabled=true; btn.textContent='Входим…';
    try {
      const r=await api.login(u,p);
      if(r.ok){ const d=await r.json(); S.token=d.access_token; S.username=u; saveAuth(S.token,u); showMainApp(); navigate('home'); }
      else if(r.status===401) showMsg('login-msg','error','Неверное имя или пароль.');
      else showMsg('login-msg','error',`Ошибка сервера: ${r.status}`);
    } catch { showMsg('login-msg','error','Сервер недоступен.'); }
    finally { btn.disabled=false; btn.textContent='Войти →'; }
  });

  document.getElementById('form-register').addEventListener('submit', async e=>{
    e.preventDefault(); hideMsg('reg-msg');
    const f=e.target, u=f.username.value.trim(), em=f.email.value.trim(), p=f.password.value, p2=f.password2.value;
    if(!u||!p) return showMsg('reg-msg','error','Заполните обязательные поля.');
    if(u.length<3) return showMsg('reg-msg','error','Имя — минимум 3 символа.');
    if(p.length<8) return showMsg('reg-msg','error','Пароль — минимум 8 символов.');
    if(p!==p2)     return showMsg('reg-msg','error','Пароли не совпадают.');
    const btn=f.querySelector('button[type=submit]'); btn.disabled=true; btn.textContent='Создаём…';
    try {
      const r=await api.register(u,p,em||undefined);
      if(r.status===201){ showMsg('reg-msg','success','Аккаунт создан! Теперь войдите.'); f.reset(); }
      else if(r.status===409){ const d=await r.json().catch(()=>({})); showMsg('reg-msg','error', String(d.detail||'').toLowerCase().includes('username')?'Имя уже занято.':'Email уже зарегистрирован.'); }
      else showMsg('reg-msg','error',`Ошибка: ${r.status}`);
    } catch { showMsg('reg-msg','error','Сервер недоступен.'); }
    finally { btn.disabled=false; btn.textContent='Создать аккаунт →'; }
  });
}

/* ═══════════════════════════════════════════════════════════
   HOME PAGE
   ═══════════════════════════════════════════════════════════ */
function renderHome() {
  renderSlot(1, S.slot1);
  renderSlot(2, S.slot2);
  updateStartBtn();
  document.getElementById('home-topic').value = S.topic;
}

function renderSlot(n, char) {
  const el = document.getElementById('slot'+n);
  if (!el) return;
  el.innerHTML = '';
  el.onclick = null;
  if (!char) {
    el.classList.remove('filled');
    const empty = document.createElement('div');
    empty.className = 'slot-empty-state';
    empty.innerHTML = `<svg class="slot-person-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg><span>Нажмите, чтобы<br>выбрать персонажа</span>`;
    el.appendChild(empty);
    el.onclick = () => openPickModal(n);
  } else {
    el.classList.add('filled');
    const color = charColor(char);
    const role  = charRole(char);
    const wrap  = document.createElement('div');
    wrap.className = 'slot-filled-content';
    wrap.innerHTML = `
      ${avatarHtml(char.full_name, 56, color, char.portrait_url)}
      <div class="slot-info">
        <div class="slot-name">${esc(char.full_name)}</div>
        <div class="slot-role">${esc(role)}</div>
      </div>
      <div class="slot-actions">
        <button class="btn btn-secondary btn-sm" data-action="change">Изменить</button>
        <button class="btn-icon" data-action="info" title="Подробнее">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
        </button>
      </div>`;
    el.appendChild(wrap);
    el.querySelector('[data-action=change]').addEventListener('click', ev => { ev.stopPropagation(); openPickModal(n); });
    el.querySelector('[data-action=info]').addEventListener('click', ev => { ev.stopPropagation(); openInfoModal(char); });
  }
}

function updateStartBtn() {
  const btn = document.getElementById('btn-start');
  if (btn) btn.disabled = !(S.slot1 && S.slot2);
}

function setupHome() {
  document.getElementById('btn-edit-title').addEventListener('click', () => {
    const t = document.getElementById('home-dialog-title');
    if (t.contentEditable === 'false') {
      t.contentEditable = 'true'; t.focus();
      const range = document.createRange(); range.selectNodeContents(t);
      const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
    } else {
      t.contentEditable = 'false'; t.blur();
    }
  });
  document.getElementById('home-dialog-title').addEventListener('blur', e => {
    e.target.contentEditable = 'false';
  });
  document.getElementById('home-dialog-title').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); e.target.contentEditable='false'; e.target.blur(); }
  });

  document.getElementById('home-topic').addEventListener('input', e => { S.topic = e.target.value; });
  document.querySelectorAll('.topic-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const ta = document.getElementById('home-topic');
      ta.value = btn.dataset.topic;
      S.topic = btn.dataset.topic;
      ta.dispatchEvent(new Event('input'));
    });
  });;

  document.getElementById('btn-settings-toggle').addEventListener('click', () => {
    document.getElementById('settings-panel').classList.toggle('hidden');
  });

  ['temp1','temp2'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', e => {
      const v = parseFloat(e.target.value);
      const lbl = v <= 0.3 ? 'сдержанно' : v >= 1.7 ? 'несдержанно' : 'умеренно';
      document.getElementById(id+'-val').textContent = lbl;
    });
  });

  document.getElementById('btn-save-session').addEventListener('click', () => {
    toast('Диалог сохранён', 'success');
  });

  document.getElementById('btn-start').addEventListener('click', startDebate);
}

async function startDebate() {
  if (!S.token) { showAuthPage('login'); return; }
  if (!S.slot1||!S.slot2) return;
  const topic = document.getElementById('home-topic').value.trim();
  if (!topic) { showMsg('home-err','error','Введите тему диалога.'); return; }
  hideMsg('home-err');

  const btn = document.getElementById('btn-start');
  btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Создаём…';
  try {
    const r = await api.createDebate(S.slot1.id, S.slot2.id, topic);
    if (!r.ok) { const d=await r.json().catch(()=>({})); showMsg('home-err','error',`Ошибка ${r.status}: ${d.detail||''}`); return; }
    const data = await r.json();
    S.sessionId = data.session_id;
    S.debateC1  = S.slot1; S.debateC2 = S.slot2; S.debateTopic = topic;
    S.messages  = []; S.debateReadOnly = false;
    navigate('debate');
  } catch { showMsg('home-err','error','Сервер недоступен.'); }
  finally { btn.disabled=false; btn.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg> Начать диалог'; updateStartBtn(); }
}

/* ═══════════════════════════════════════════════════════════
   PICK MODAL
   ═══════════════════════════════════════════════════════════ */
function openPickModal(slotNum) {
  S.pickingSlot = slotNum;
  document.getElementById('modal-pick').classList.remove('hidden');
  document.getElementById('modal-pick-search').value = '';
  renderPickGrid('');
  setTimeout(()=>document.getElementById('modal-pick-search').focus(), 50);
}
function closePickModal() {
  document.getElementById('modal-pick').classList.add('hidden');
  S.pickingSlot = null;
}

function renderPickGrid(q) {
  const chars = S.characters || [];
  const filtered = q ? chars.filter(c=>(c.full_name||'').toLowerCase().includes(q.toLowerCase())) : chars;
  const grid = document.getElementById('modal-pick-grid');
  if (!grid) return;
  if (!filtered.length) { grid.innerHTML = '<p style="color:var(--txt-xdim);padding:.5rem;grid-column:1/-1">Ничего не найдено.</p>'; return; }

  // which ids already selected
  const sel1 = S.slot1?.id, sel2 = S.slot2?.id;

  grid.innerHTML = filtered.map(c => {
    const color = charColor(c);
    const role  = charRole(c);
    const isOtherSlot = (S.pickingSlot===1 && c.id===sel2) || (S.pickingSlot===2 && c.id===sel1);
    return `<div class="pick-card${isOtherSlot?' selected':''}" data-id="${c.id}" style="${isOtherSlot?'opacity:.5;cursor:not-allowed':''}">
      ${avatarHtml(c.full_name, 44, color, c.portrait_url)}
      <div class="pick-name">${esc(c.full_name)}</div>
      <div class="pick-role">${esc(role)}</div>
    </div>`;
  }).join('');

  grid.querySelectorAll('.pick-card').forEach(card => {
    const id = parseInt(card.dataset.id);
    const char = chars.find(c=>c.id===id);
    if (!char) return;
    const isOtherSlot = (S.pickingSlot===1 && char.id===sel2) || (S.pickingSlot===2 && char.id===sel1);
    if (isOtherSlot) return;
    card.addEventListener('click', () => {
      if (S.pickingSlot===1) S.slot1 = char;
      else S.slot2 = char;
      closePickModal();
      renderSlot(1, S.slot1);
      renderSlot(2, S.slot2);
      updateStartBtn();
    });
  });
}

/* ═══════════════════════════════════════════════════════════
   INFO MODAL
   ═══════════════════════════════════════════════════════════ */
function openInfoModal(char) {
  const ext = CHARS_EXT[char.full_name] || {};
  const color = charColor(char);
  const role  = charRole(char);
  document.getElementById('modal-info-title').textContent = char.full_name;

  const body = document.getElementById('modal-info-body');
  const valuesHtml = (ext.values||[]).map(v=>`<li>${esc(v)}</li>`).join('');
  const critHtml   = (ext.criticizes||[]).map(v=>`<li>${esc(v)}</li>`).join('');
  const srcHtml    = (ext.sources||[]).map(s=>`<a class="info-source" href="${esc(s.url)}" target="_blank" rel="noopener">↗ ${esc(s.title)}</a>`).join('');

  body.innerHTML = `
    <div class="info-head">
      ${avatarHtml(char.full_name, 64, color, char.portrait_url)}
      <div class="info-head-text">
        <div class="info-fullname">${esc(char.full_name)}</div>
        <div class="info-sphere">${esc(role)}</div>
      </div>
    </div>
    ${ext.quote?`<div class="info-quote">«${esc(ext.quote)}»</div>`:''}
    ${char.bio_short?`<div class="info-section"><div class="info-section-title">О личности</div><p>${esc(char.bio_short)}</p></div>`:''}
    ${valuesHtml?`<div class="info-section"><div class="info-section-title">Ценности</div><ul class="info-list">${valuesHtml}</ul></div>`:''}
    ${critHtml?`<div class="info-section"><div class="info-section-title">Критикует</div><ul class="info-list">${critHtml}</ul></div>`:''}
    ${srcHtml?`<div class="info-section"><div class="info-section-title">Источники</div><div class="info-sources">${srcHtml}</div></div>`:''}
    <div class="info-footer">
      <button class="btn btn-primary btn-sm" id="info-pick-btn">Выбрать для диалога</button>
    </div>`;

  document.getElementById('info-pick-btn').addEventListener('click', () => {
    closeInfoModal();
    openPickModal(S.slot1 ? 2 : 1);
    // pre-select this char
    if (!S.slot1) S.slot1 = char;
    else if (!S.slot2 && char.id !== S.slot1.id) S.slot2 = char;
    else { S.slot1 = char; S.slot2 = null; }
    renderSlot(1, S.slot1); renderSlot(2, S.slot2); updateStartBtn();
    closePickModal();
  });

  document.getElementById('modal-info').classList.remove('hidden');
}
function closeInfoModal() {
  document.getElementById('modal-info').classList.add('hidden');
}

/* ═══════════════════════════════════════════════════════════
   DEBATE PAGE
   ═══════════════════════════════════════════════════════════ */
function renderDebate() {
  if (!S.sessionId) { navigate('home'); return; }
  const c1 = S.debateC1 || {}, c2 = S.debateC2 || {};
  const col1 = charColor(c1), col2 = charColor(c2);

  // set css vars for bubble colours
  document.documentElement.style.setProperty('--c1-color', col1);
  document.documentElement.style.setProperty('--c2-color', col2);

  // char header
  const av1 = document.getElementById('dchar1-av');
  const av2 = document.getElementById('dchar2-av');
  if (av1) {
    if (c1.portrait_url) {
      av1.className = 'avatar avatar-photo';
      av1.style.cssText = `width:42px;height:42px;background:${col1};`;
      av1.innerHTML = `<img src="${esc(c1.portrait_url)}" alt="${esc(c1.full_name||'')}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;">`;
    } else {
      av1.className = 'avatar';
      av1.style.cssText = `width:42px;height:42px;font-size:15px;background:${col1};`;
      av1.textContent = initials(c1.full_name||'?');
    }
  }
  if (av2) {
    if (c2.portrait_url) {
      av2.className = 'avatar avatar-photo';
      av2.style.cssText = `width:42px;height:42px;background:${col2};`;
      av2.innerHTML = `<img src="${esc(c2.portrait_url)}" alt="${esc(c2.full_name||'')}" style="width:100%;height:100%;object-fit:cover;border-radius:inherit;display:block;">`;
    } else {
      av2.className = 'avatar';
      av2.style.cssText = `width:42px;height:42px;font-size:15px;background:${col2};`;
      av2.textContent = initials(c2.full_name||'?');
    }
  }
  document.getElementById('dchar1-name').textContent = c1.full_name || '';
  document.getElementById('dchar1-role').textContent = charRole(c1);
  document.getElementById('dchar2-name').textContent = c2.full_name || '';
  document.getElementById('dchar2-role').textContent = charRole(c2);

  // title / topic
  document.getElementById('debate-title-text').textContent = document.getElementById('home-dialog-title')?.textContent || 'Диалог';
  const tl = document.getElementById('debate-topic-label');
  if (tl) tl.textContent = S.debateTopic ? `Тема: ${S.debateTopic}` : '';

  const chip = document.getElementById('debate-status-chip');
  if (chip) chip.classList.toggle('hidden', !S.debateReadOnly);

  const activeBar = document.getElementById('debate-active-bar');
  if (activeBar) activeBar.classList.toggle('hidden', S.debateReadOnly);

  setupDebateControls();
  renderChatMessages();

  if (!S.messages.length) {
    api.messages(S.sessionId).then(async r => {
      if (r.ok) { S.messages = await r.json(); renderChatMessages(); }
    }).catch(()=>{});
  }
}

function setupDebateControls() {
  bindOnce('btn-edit-debate-title', 'click', () => {
    const t = document.getElementById('debate-title-text');
    if (t.contentEditable==='false') { t.contentEditable='true'; t.focus(); }
    else { t.contentEditable='false'; t.blur(); }
  });
  document.getElementById('debate-title-text').addEventListener('keydown', e => {
    if (e.key==='Enter') { e.preventDefault(); e.target.contentEditable='false'; e.target.blur(); }
  });
  bindOnce('btn-save-debate', 'click', () => toast('Диалог сохранён', 'success'));
  bindOnce('btn-to-history', 'click', () => navigate('history'));
  bindOnce('btn-new-dialog', 'click', () => { S.sessionId=null; S.messages=[]; navigate('home'); });
  bindOnce('btn-step', 'click', async ()=>{
    const b=document.getElementById('btn-step'); if(b)b.disabled=true;
    await doNextTurn();
    if(b)b.disabled=false;
  });
  bindOnce('btn-play', 'click', ()=> S.isPlaying ? stopAutoPlay() : startAutoPlay());
  bindOnce('btn-send-mod', 'click', async ()=>{
    const inp=document.getElementById('mod-input'), txt=inp.value.trim();
    if(!txt) return; inp.value='';
    await sendModMsg(txt, false);
  });
  bindOnce('btn-send-mod-next', 'click', async ()=>{
    const inp=document.getElementById('mod-input'), txt=inp.value.trim();
    if(!txt) return; inp.value='';
    await sendModMsg(txt, true);
  });
}

function bindOnce(id, evt, fn) {
  const el = document.getElementById(id); if(!el) return;
  const clone = el.cloneNode(true); el.parentNode.replaceChild(clone, el);
  clone.addEventListener(evt, fn);
}

function renderChatMessages() {
  const chat = document.getElementById('debate-chat'); if (!chat) return;
  if (!S.messages.length) {
    chat.innerHTML = `<div class="chat-empty"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M3 3l18 18"/></svg><p>Дебаты ещё не начались.<br>Нажмите «Следующая реплика» или «Автоплей».</p></div>`;
    return;
  }
  chat.innerHTML = S.messages.map(m => msgHtml(m)).join('');
  chat.scrollTop = chat.scrollHeight;
}

function appendMsg(msg) {
  const chat = document.getElementById('debate-chat'); if (!chat) return;
  chat.querySelector('.chat-empty')?.remove();
  const div = document.createElement('div');
  div.innerHTML = msgHtml(msg);
  chat.appendChild(div.firstElementChild || div);
  chat.scrollTop = chat.scrollHeight;
}

function msgHtml(msg) {
  const role    = msg.role || 'user';
  const content = esc(msg.content||'');
  const sender  = esc(msg.sender_name||'Модератор');
  const ts      = fmtTime(msg.timestamp);
  const arb     = msg.arbitration||{};
  const arbHtml = arb.is_error && arb.comment ? `<div class="arb-note">⚠ ${esc(arb.comment)}</div>` : '';
  const color1  = charColor(S.debateC1); const color2 = charColor(S.debateC2);
  if (role==='char1') return `<div class="msg-wrap c1"><div class="msg-bubble c1"><div class="msg-sender">${sender}</div><div>${content}</div>${arbHtml}<div class="msg-time">${ts}</div></div></div>`;
  if (role==='char2') return `<div class="msg-wrap c2"><div class="msg-bubble c2"><div class="msg-sender">${sender}</div><div>${content}</div>${arbHtml}<div class="msg-time">${ts}</div></div></div>`;
  return `<div class="msg-wrap mod"><div class="msg-bubble mod"><div class="msg-sender">✦ Модератор</div><div>${content}</div><div class="msg-time">${ts}</div></div></div>`;
}

async function doNextTurn() {
  if (!S.sessionId) return false;
  try {
    const r = await api.nextTurn(S.sessionId);
    if (r.status===429) { toast('⏳ Лимит запросов. Подождите немного.','warn'); stopAutoPlay(); return false; }
    if (!r.ok) { toast(`Ошибка: ${r.status}`,'err'); stopAutoPlay(); return false; }
    const msg = await r.json();
    S.messages.push(msg); appendMsg(msg);
    if (msg.arbitration?.is_error && msg.arbitration?.comment) toast('⚠ '+msg.arbitration.comment,'warn');
    return true;
  } catch { toast('Сервер недоступен.','err'); stopAutoPlay(); return false; }
}
function startAutoPlay() {
  if (autoTimer) return; S.isPlaying=true; updatePlayBtn(); scheduleNext();
}
function scheduleNext() {
  autoTimer = setTimeout(async()=>{
    autoTimer=null;
    if (!S.isPlaying||S.page!=='debate') return;
    const ok=await doNextTurn();
    if (ok&&S.isPlaying&&S.page==='debate') scheduleNext();
    else { S.isPlaying=false; updatePlayBtn(); }
  }, 2000);
}
function stopAutoPlay() {
  S.isPlaying=false;
  if (autoTimer) { clearTimeout(autoTimer); autoTimer=null; }
  updatePlayBtn();
}
function updatePlayBtn() {
  const btn=document.getElementById('btn-play'); if(!btn) return;
  btn.textContent = S.isPlaying ? '⏸ Пауза' : '▶ Автоплей';
  btn.className   = S.isPlaying ? 'btn btn-secondary btn-sm' : 'btn btn-primary btn-sm';
}
async function sendModMsg(content, autoNext) {
  try {
    const r=await api.userMessage(S.sessionId,content);
    if(!r.ok){toast(`Ошибка: ${r.status}`,'err');return;}
    const msg=await r.json(); S.messages.push(msg); appendMsg(msg);
    if (autoNext) await doNextTurn();
  } catch { toast('Сервер недоступен.','err'); }
}

/* ═══════════════════════════════════════════════════════════
   HISTORY PAGE
   ═══════════════════════════════════════════════════════════ */
async function renderHistory() {
  if (!S.token) { showLoginPrompt('history-list'); return; }
  const list = document.getElementById('history-list');
  list.innerHTML = '<div class="loading-state"><span class="spinner"></span> Загружаем историю…</div>';
  try {
    const r = await api.history();
    if (!r.ok) { list.innerHTML = `<p style="color:var(--error);padding:1rem">Ошибка: ${r.status}</p>`; return; }
    S.historyCache = await r.json();
    populateHistoryCharFilter();
    buildHistoryList();
  } catch { list.innerHTML = '<p style="color:var(--error);padding:1rem">Сервер недоступен.</p>'; }
}

function populateHistoryCharFilter() {
  const sel = document.getElementById('history-char-filter'); if (!sel) return;
  const names = new Set();
  // collect from history
  (S.historyCache || []).forEach(h => {
    if (h.char1_name) names.add(h.char1_name);
    if (h.char2_name) names.add(h.char2_name);
  });
  // also collect from characters catalog if loaded
  (S.characters || []).forEach(c => { if (c.full_name) names.add(c.full_name); });
  const current = sel.value;
  sel.innerHTML = '<option value="">Все герои</option>' +
    [...names].sort().map(n => `<option value="${esc(n)}"${n===current?' selected':''}>${esc(n)}</option>`).join('');
  // char filter now matches exact name
  sel.value = names.has(current) ? current : '';
}

function buildHistoryList() {
  const list = document.getElementById('history-list'); if (!list) return;
  let data = S.historyCache || [];

  // name filter
  const q = S.historySearch.trim().toLowerCase();
  if (q) data = data.filter(h => (h.title||'').toLowerCase().includes(q));

  // character filter (exact name match from select)
  const cf = S.historyCharFilter.trim();
  if (cf) data = data.filter(h => h.char1_name === cf || h.char2_name === cf);

  data = data.slice(0, S.historyLimit);

  if (!data.length) {
    list.innerHTML = '<div class="hi-empty"><p>Диалогов не найдено. Начните первый!</p><br><button class="btn btn-primary" onclick="navigate(\'home\')">+ Новый диалог</button></div>';
    return;
  }

  list.innerHTML = data.map(h => {
    const sid   = h.session_id || '';
    const c1n   = h.char1_name || '?';
    const c2n   = h.char2_name || '?';
    const title = h.title || 'Без названия';
    const topic = h.topic || '';
    const date  = fmtDatetime(h.last_message_date);
    const ch1   = charByName(c1n), ch2 = charByName(c2n);
    const col1  = CHARS_EXT[c1n]?.color || avatarColor(c1n);
    const col2  = CHARS_EXT[c2n]?.color || avatarColor(c2n);
    return `<div class="hi-item" data-sid="${esc(sid)}" data-c1="${esc(c1n)}" data-c2="${esc(c2n)}" data-title="${esc(title)}">
      <div class="hi-top-row">
        <div class="hi-title">${esc(title)}</div>
        <div class="hi-right">
          <span class="hi-date">${esc(date)}</span>
          <div class="hi-dots-wrap">
            <button class="hi-dots-btn" data-sid="${esc(sid)}" title="Действия">⋯</button>
            <div class="hi-dropdown hidden" id="hidrop-${esc(sid)}">
              <button class="hi-drop-item" data-action="rename" data-sid="${esc(sid)}" data-title="${esc(title)}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                Переименовать
              </button>
              <button class="hi-drop-item hi-drop-delete" data-action="delete" data-sid="${esc(sid)}">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                Удалить
              </button>
            </div>
          </div>
        </div>
      </div>
      <div class="hi-bottom-row">
        <div class="hi-avatars">${avatarHtml(c1n,30,col1,ch1?.portrait_url)}${avatarHtml(c2n,30,col2,ch2?.portrait_url)}</div>
        <div class="hi-heroes">${esc(c1n)} <span class="hi-vs">vs</span> ${esc(c2n)}</div>
        ${topic ? `<div class="hi-topic"><span class="hi-topic-label">Тема:</span> ${esc(topic)}</div>` : ''}
      </div>
    </div>`;
  }).join('');

  // click item → open debate (except dots button)
  list.querySelectorAll('.hi-item').forEach(item => {
    item.addEventListener('click', e => {
      if (e.target.closest('.hi-dots-wrap')) return;
      openDebateFromHistory(item.dataset.sid, item.dataset.c1, item.dataset.c2, item.dataset.title);
    });
  });

  // dots button
  list.querySelectorAll('.hi-dots-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      closeAllDropdowns();
      const drop = document.getElementById('hidrop-' + btn.dataset.sid);
      drop?.classList.toggle('hidden');
    });
  });

  // dropdown actions
  list.querySelectorAll('.hi-drop-item').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      closeAllDropdowns();
      if (btn.dataset.action === 'rename') startRename(btn.dataset.sid, btn.dataset.title);
      else if (btn.dataset.action === 'delete') confirmDelete(btn.dataset.sid);
    });
  });
}

function closeAllDropdowns() {
  document.querySelectorAll('.hi-dropdown').forEach(d => d.classList.add('hidden'));
}

function startRename(sid, currentTitle) {
  const item = document.querySelector(`.hi-item[data-sid="${sid}"]`);
  if (!item) return;
  const titleEl = item.querySelector('.hi-title');
  if (!titleEl) return;
  const input = document.createElement('input');
  input.type = 'text'; input.value = currentTitle;
  input.className = 'hi-rename-input';
  titleEl.replaceWith(input);
  input.focus(); input.select();
  const save = async () => {
    const newTitle = input.value.trim();
    if (!newTitle || newTitle === currentTitle) { input.replaceWith(titleEl); return; }
    try {
      const r = await api.renameDebate(sid, newTitle);
      if (r.ok) {
        titleEl.textContent = newTitle;
        item.dataset.title = newTitle;
        // update cache
        const cached = S.historyCache?.find(h => h.session_id === sid);
        if (cached) cached.title = newTitle;
        toast('Переименовано');
      } else { toast('Ошибка при переименовании', 'err'); }
    } catch { toast('Сервер недоступен', 'err'); }
    input.replaceWith(titleEl);
  };
  input.addEventListener('blur', save);
  input.addEventListener('keydown', e => { if (e.key==='Enter') { e.preventDefault(); input.blur(); } if (e.key==='Escape') { input.replaceWith(titleEl); } });
}

async function confirmDelete(sid) {
  if (!confirm('Удалить этот диалог? Это действие нельзя отменить.')) return;
  try {
    const r = await api.deleteDebate(sid);
    if (r.ok || r.status === 204) {
      S.historyCache = S.historyCache?.filter(h => h.session_id !== sid) || [];
      buildHistoryList();
      toast('Диалог удалён');
    } else { toast('Ошибка при удалении', 'err'); }
  } catch { toast('Сервер недоступен', 'err'); }
}

async function toggleHistoryItem(sid, btn, data) {
  const prev = document.getElementById('hiprev-'+sid); if (!prev) return;
  if (!prev.classList.contains('hidden')) {
    prev.classList.add('hidden'); btn.textContent='Открыть →'; return;
  }
  prev.classList.remove('hidden'); btn.textContent='Скрыть ▲';
  prev.innerHTML = '<div class="loading-state"><span class="spinner"></span></div>';
  try {
    const r=await api.messages(sid);
    if (!r.ok) { prev.innerHTML=`<p style="color:var(--error)">Ошибка (${r.status})</p>`; return; }
    const msgs = await r.json();
    const item = data.find(h=>h.session_id===sid)||{};
    const c1n=item.char1_name||'?', c2n=item.char2_name||'?';
    const msgsHtml = msgs.length ? msgs.map(m=>hiMsgHtml(m,c1n,c2n)).join('') : '<p style="color:var(--txt-xdim);text-align:center;padding:.5rem">Сообщений нет.</p>';
    prev.innerHTML = `<div class="hi-preview-top">
      <button class="btn btn-primary btn-sm" onclick="openDebateFromHistory('${esc(sid)}','${esc(c1n)}','${esc(c2n)}')">▶ Возобновить</button>
      <button class="btn btn-ghost btn-sm" onclick="document.getElementById('hiprev-${esc(sid)}').classList.add('hidden');document.querySelector('[data-sid=\\'${esc(sid)}\\']').textContent='Открыть →'">✕ Закрыть</button>
    </div>${msgsHtml}`;
  } catch { prev.innerHTML='<p style="color:var(--error)">Сервер недоступен.</p>'; }
}

function openDebateFromHistory(sid, c1n, c2n, topicLabel) {
  S.sessionId = sid; S.messages = [];
  S.debateC1 = charByName(c1n) || { full_name: c1n, id: null };
  S.debateC2 = charByName(c2n) || { full_name: c2n, id: null };
  S.debateReadOnly = false; S.debateTopic = topicLabel || '';
  navigate('debate');
}

function hiMsgHtml(msg, c1n, c2n) {
  const role=msg.role||'user', content=esc(msg.content||''), sender=esc(msg.sender_name||'Модератор'), ts=fmtTime(msg.timestamp);
  const avName = role==='char1'?c1n:role==='char2'?c2n:'';
  const color  = avName ? (CHARS_EXT[avName]?.color || avatarColor(avName)) : '';
  const cls    = role==='char1'?'c1':role==='char2'?'c2':'mod';
  const av     = avName ? avatarHtml(avName, 28, color) : '';
  return `<div class="msg-wrap ${cls}" style="${role==='mod'?'max-width:60%;':'max-width:70%;'}">
    ${role!=='char2'?av:''}<div class="msg-bubble ${cls}"><div class="msg-sender">${sender}</div><div style="font-size:.86rem">${content}</div><div class="msg-time">${ts}</div></div>${role==='char2'?av:''}
  </div>`;
}

function setupHistoryPage() {
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      S.historyLimit = parseInt(btn.dataset.limit);
      buildHistoryList();
    });
  });
  document.getElementById('history-search')?.addEventListener('input', e => {
    S.historySearch = e.target.value;
    buildHistoryList();
  });
  document.getElementById('history-char-filter')?.addEventListener('change', e => {
    S.historyCharFilter = e.target.value;
    buildHistoryList();
  });
  // close dropdowns on outside click
  document.addEventListener('click', e => {
    if (!e.target.closest('.hi-dots-wrap')) closeAllDropdowns();
  });
}

function showLoginPrompt(containerId) {
  const el = document.getElementById(containerId); if (!el) return;
  el.innerHTML = `<div class="hi-empty"><p>Войдите, чтобы увидеть историю диалогов.</p><br><button class="btn btn-primary" onclick="showAuthPage('login')">Войти</button></div>`;
}

/* ═══════════════════════════════════════════════════════════
   CATALOG PAGE
   ═══════════════════════════════════════════════════════════ */
async function renderCatalog(q='') {
  if (!S.characters) {
    const grid=document.getElementById('catalog-grid');
    grid.innerHTML='<div class="loading-state"><span class="spinner"></span> Загружаем…</div>';
    try {
      const r=await api.characters();
      if(!r.ok){grid.innerHTML=`<p style="color:var(--error)">Ошибка: ${r.status}</p>`;return;}
      S.characters=await r.json();
    } catch {grid.innerHTML='<p style="color:var(--error)">Сервер недоступен.</p>';return;}
  }
  buildCatalogGrid(q);
}

function buildCatalogGrid(q='') {
  const chars=S.characters||[];
  const filtered=q?chars.filter(c=>(c.full_name||'').toLowerCase().includes(q.toLowerCase())||(c.bio_short||'').toLowerCase().includes(q.toLowerCase())):chars;
  const grid=document.getElementById('catalog-grid'); if(!grid) return;
  grid.innerHTML=filtered.map(c=>{
    const color=charColor(c), role=charRole(c);
    return `<div class="cat-card">
      <div class="cat-card-top">${avatarHtml(c.full_name,64,color,c.portrait_url)}</div>
      <div class="cat-name">${esc(c.full_name)}</div>
      <div class="cat-role">${esc(role)}</div>
      <span class="cat-sphere">${esc(c.era||'')}</span>
      <div class="cat-bio">${esc(c.bio_short||'')}</div>
      <div class="cat-btns">
        <button class="btn btn-secondary" data-cid="${c.id}" data-action="info">Подробнее</button>
        <button class="btn btn-primary" data-cid="${c.id}" data-action="pick">В диалог</button>
      </div>
    </div>`;
  }).join('');

  grid.querySelectorAll('[data-action=info]').forEach(btn=>{
    const c=chars.find(x=>x.id===parseInt(btn.dataset.cid));
    if(c) btn.addEventListener('click', ()=>openInfoModal(c));
  });
  grid.querySelectorAll('[data-action=pick]').forEach(btn=>{
    const c=chars.find(x=>x.id===parseInt(btn.dataset.cid));
    if(c) btn.addEventListener('click', ()=>{
      if(!S.slot1) S.slot1=c; else if(!S.slot2&&c.id!==S.slot1.id) S.slot2=c; else {S.slot1=c;S.slot2=null;}
      navigate('home');
    });
  });
}

function setupCatalog() {
  document.getElementById('catalog-search')?.addEventListener('input', e=>buildCatalogGrid(e.target.value));
}

/* ═══════════════════════════════════════════════════════════
   PROFILE PAGE
   ═══════════════════════════════════════════════════════════ */
async function renderProfile() {
  const container = document.getElementById('profile-content'); if (!container) return;
  if (!S.token) { showLoginPrompt('profile-content'); return; }

  // fetch fresh user data
  let email = '';
  try {
    const r = await api.fetchMe();
    if (r.ok) { const d = await r.json(); email = d.email || ''; }
  } catch {}

  const count = S.historyCache?.length ?? '—';
  container.innerHTML = `
    <div class="profile-wrapper">
      <div class="profile-top">
        <div class="profile-card profile-info-card">
          <div class="profile-avatar-row">
            ${avatarHtml(S.username||'?', 56)}
            <div>
              <div class="profile-uname">${esc(S.username||'Пользователь')}</div>
              <div class="profile-email">${esc(email) || 'Email не указан'}</div>
            </div>
          </div>
          <div class="profile-stats">
            <div class="profile-stat"><div class="profile-stat-val">${count}</div><div class="profile-stat-lbl">диалогов</div></div>
          </div>
        </div>

        <div class="profile-card profile-edit-card">
          <h3 class="profile-section-title">Изменить данные</h3>
          <form id="profile-edit-form" novalidate>
            <div class="field">
              <label>Имя пользователя</label>
              <input type="text" name="username" placeholder="${esc(S.username||'')}" autocomplete="off">
            </div>
            <div class="field">
              <label>Email</label>
              <input type="email" name="email" value="${esc(email)}" autocomplete="email">
            </div>
            <div id="profile-edit-msg" class="form-msg hidden"></div>
            <button type="submit" class="btn btn-primary">Сохранить</button>
          </form>
        </div>

        <div class="profile-card profile-edit-card">
          <h3 class="profile-section-title">Изменить пароль</h3>
          <form id="profile-pw-form" novalidate>
            <div class="field">
              <label>Текущий пароль</label>
              <input type="password" name="current_password" placeholder="••••••••" autocomplete="current-password">
            </div>
            <div class="field">
              <label>Новый пароль <span class="opt">(мин. 8 символов)</span></label>
              <input type="password" name="new_password" placeholder="••••••••" autocomplete="new-password">
            </div>
            <div class="field">
              <label>Повторите пароль</label>
              <input type="password" name="new_password2" placeholder="••••••••" autocomplete="new-password">
            </div>
            <div id="profile-pw-msg" class="form-msg hidden"></div>
            <button type="submit" class="btn btn-primary">Сменить пароль</button>
          </form>
        </div>
      </div>

      <div class="profile-logout-row">
        <button class="btn btn-danger" id="profile-logout-btn">Выйти из аккаунта</button>
      </div>
    </div>`;

  document.getElementById('profile-logout-btn').addEventListener('click', doLogout);

  document.getElementById('profile-edit-form').addEventListener('submit', async e => {
    e.preventDefault(); hideMsg('profile-edit-msg');
    const f = e.target;
    const username = f.username.value.trim();
    const email    = f.email.value.trim();
    if (!username && !email) return showMsg('profile-edit-msg','error','Заполните хотя бы одно поле.');
    const body = {};
    if (username) body.username = username;
    if (email !== undefined) body.email = email;
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const r = await api.updateMe(body);
      if (r.ok) {
        const d = await r.json();
        if (d.username) { S.username = d.username; saveAuth(S.token, S.username); updateNavAuth(); }
        showMsg('profile-edit-msg','success','Данные обновлены.');
        renderProfile();
      } else {
        const d = await r.json().catch(()=>({}));
        showMsg('profile-edit-msg','error', d.detail || `Ошибка ${r.status}`);
      }
    } catch { showMsg('profile-edit-msg','error','Сервер недоступен.'); }
    finally { btn.disabled = false; }
  });

  document.getElementById('profile-pw-form').addEventListener('submit', async e => {
    e.preventDefault(); hideMsg('profile-pw-msg');
    const f = e.target;
    const current = f.current_password.value;
    const np      = f.new_password.value;
    const np2     = f.new_password2.value;
    if (!current || !np) return showMsg('profile-pw-msg','error','Заполните все поля.');
    if (np.length < 8)   return showMsg('profile-pw-msg','error','Минимум 8 символов.');
    if (np !== np2)      return showMsg('profile-pw-msg','error','Пароли не совпадают.');
    const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
    try {
      const r = await api.updateMe({ current_password: current, password: np });
      if (r.ok) { showMsg('profile-pw-msg','success','Пароль изменён.'); f.reset(); }
      else {
        const d = await r.json().catch(()=>({}));
        showMsg('profile-pw-msg','error', d.detail || `Ошибка ${r.status}`);
      }
    } catch { showMsg('profile-pw-msg','error','Сервер недоступен.'); }
    finally { btn.disabled = false; }
  });
}

/* ═══════════════════════════════════════════════════════════
   MODAL SETUP
   ═══════════════════════════════════════════════════════════ */
function setupModals() {
  // close on backdrop click — only for the exact overlay element
  document.getElementById('modal-pick').addEventListener('click', e=>{
    if (e.target === e.currentTarget) closePickModal();
  });
  document.getElementById('modal-info').addEventListener('click', e=>{
    if (e.target === e.currentTarget) closeInfoModal();
  });

  // close buttons
  document.querySelectorAll('.modal-close').forEach(btn=>{
    btn.addEventListener('click', ()=>{
      const which=btn.dataset.close;
      if (which==='pick') closePickModal();
      else if (which==='info') closeInfoModal();
    });
  });

  // pick search
  document.getElementById('modal-pick-search')?.addEventListener('input', e=>{
    renderPickGrid(e.target.value);
  });
}

/* ═══════════════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════════════ */
async function init() {
  // theme
  try { applyTheme(localStorage.getItem(LS_THEME)||'light'); } catch { applyTheme('light'); }

  // theme toggles
  document.getElementById('theme-toggle')?.addEventListener('click', toggleTheme);
  document.getElementById('theme-btn-login')?.addEventListener('click', toggleTheme);
  document.getElementById('theme-btn-reg')?.addEventListener('click', toggleTheme);

  // nav links
  document.querySelectorAll('.nb-link').forEach(btn=>{
    btn.addEventListener('click', ()=> navigate(btn.dataset.page));
  });

  setupAuth();
  setupModals();
  setupHome();
  setupHistoryPage();
  setupCatalog();

  // restore auth
  const stored = loadAuth();
  if (stored?.token && stored?.username) {
    S.token=stored.token; S.username=stored.username;
    showMainApp(); navigate('home');
  } else {
    showMainApp(); navigate('home');
  }

  // preload characters
  try {
    const r=await api.characters();
    if(r.ok) S.characters=await r.json();
  } catch {}
}

// expose for inline onclick
window.navigate = navigate;
window.showAuthPage = showAuthPage;
window.openDebateFromHistory = openDebateFromHistory;

document.addEventListener('DOMContentLoaded', init);
