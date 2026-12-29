// AI 딸기 동작 (H1에서 index.html에서 떼어 냄). 고치면 index.html의 app.js?v= 숫자도 올려요
// ───────── 도구 ─────────
const $ = (s, el = document) => el.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const Q = new URLSearchParams(location.search);
const DEMO = Q.get('demo') === 'all';
const SB_URL = 'https://aaiplfmwljguzsvgdxit.supabase.co';
const SB_KEY = 'sb_publishable_CJMXrbPYqKs8a1cxvYyQbw_iJtzslLD'; // 공개용 키(안전). AI 비서와 같은 서버예요.
let sb = null, user = null;
try { if (window.supabase) sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { storageKey: 'ai.auth', persistSession: true, autoRefreshToken: true } }); } catch (e) { sb = null; }
// 진동 (23단계): 톡 · 꾹 · 성공(짧게-길게) · 실패(세 번 묵직) · 기다림(아주 살짝 두 번) · 허락 필요(세 번) · 레벨 업
const HAPTIC = { tap: 12, hold: 18, ok: [12, 40, 28], fail: [45, 60, 45, 60, 45], wait: [6, 140, 6], need: [22, 70, 22, 70, 22], levelup: [10, 50, 10, 50, 40] };
const buzz = (p = 'tap') => { try { const v = typeof p === 'string' ? HAPTIC[p] : p; if (v && navigator.vibrate && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate(v); } catch (e) {} }; // 25단계: 한 번도 안 눌렀으면 브라우저가 막으니 안 울려요
if (['dark', 'light'].includes(Q.get('theme'))) document.documentElement.dataset.theme = Q.get('theme');
if (DEMO) document.body.classList.add('demo');

const ICONS = {
  menu: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
  up: '<path d="M12 19V5M5 12l7-7 7 7"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  box: '<path d="M3 7.5l9-4.5 9 4.5v9l-9 4.5-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  today: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 15l2.2 2.2L15.5 13"/>',
  school: '<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.5v4.3c0 1.6 2.5 3.2 5.5 3.2s5.5-1.6 5.5-3.2v-4.3M21.5 9.5v5"/>',
};
const ic = (n, s = 22, w = 2) =>
  `<svg class="ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

// ───────── 딸기 로봇 (art/ddalgi.svg 와 같은 모양) ─────────
let RID = 0;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// 이름 뒤에 붙는 말: 딸기예요 / 딸콩이에요
const iyeyo = n => { const c = n.charCodeAt(n.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '이에요' : '예요'; };

// 내 딸기 모습 (8단계 꾸미기) — 이 기기에 저장해요
const LOOK0 = { tone: 50, white: false, face: 'smile', prop: 'none', mat: 'base', name: '딸기', voice: '' };
let LOOK = { ...LOOK0 };
try { Object.assign(LOOK, JSON.parse(localStorage.getItem('ddalgi.look') || '{}')); } catch (e) {}
const hasLook = () => { try { return !!localStorage.getItem('ddalgi.look'); } catch (e) { return false; } };
const saveLook = () => { try { localStorage.setItem('ddalgi.look', JSON.stringify(LOOK)); } catch (e) {} };

// 색: 분홍(0) ↔ 딸기색(50) ↔ 진한 빨강(100), 또는 하얀 딸기
const PINK = { c1: '#ffc2cf', c2: '#ff7d96' }, BERRY = { c1: '#ff5a6e', c2: '#e0263f' }, DEEP = { c1: '#d61f3c', c2: '#8f0b22' };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
function colorOf(L) {
  if (L.white) return { c1: '#fffaf5', c2: '#f2d6cc', seed: '#ff6f8a' };
  const t = Math.max(0, Math.min(100, +L.tone || 0)) / 50, [a, b, k] = t <= 1 ? [PINK, BERRY, t] : [BERRY, DEEP, t - 1];
  return { c1: mix(a.c1, b.c1, k), c2: mix(a.c2, b.c2, k), seed: '#ffe08a' };
}
const EYE = '#7cf5ff', DOTS = `<circle cx="218" cy="262" r="17" fill="${EYE}"/><circle cx="294" cy="262" r="17" fill="${EYE}"/>`;
const FACES = {
  smile: { eyes: DOTS + `<circle cx="223" cy="256" r="6" fill="#fff"/><circle cx="299" cy="256" r="6" fill="#fff"/>`,
    mouth: `<path class="b-mouth" d="M232 298 q24 18 48 0" fill="none" stroke="${EYE}" stroke-width="8" stroke-linecap="round"/>` },
  wink: { eyes: `<circle cx="218" cy="262" r="17" fill="${EYE}"/><circle cx="223" cy="256" r="6" fill="#fff"/><path d="M278 266 q16 -18 32 0" fill="none" stroke="${EYE}" stroke-width="9" stroke-linecap="round"/>`,
    mouth: `<path class="b-mouth" d="M230 294 q28 24 54 -4" fill="none" stroke="${EYE}" stroke-width="8" stroke-linecap="round"/>` },
  pout: { eyes: DOTS + `<rect x="196" y="240" width="44" height="16" fill="#2b2547"/><rect x="272" y="240" width="44" height="16" fill="#2b2547"/><path d="M200 256 h36 M276 256 h36" stroke="${EYE}" stroke-width="4" stroke-linecap="round"/>`,
    mouth: `<path class="b-mouth" d="M244 306 q12 -9 24 0" fill="none" stroke="${EYE}" stroke-width="7" stroke-linecap="round"/>` },
  sleepy: { eyes: `<path d="M202 264 q16 10 32 0 M278 264 q16 10 32 0" fill="none" stroke="${EYE}" stroke-width="8" stroke-linecap="round"/>`,
    mouth: `<ellipse class="b-mouth" cx="256" cy="306" rx="8" ry="6" fill="${EYE}"/>`,
    extra: `<text class="b-zz" x="352" y="200" font-size="40" font-weight="800" font-family="inherit" fill="#7950f2">z</text>` },
};
// 소품: back = 몸 바로 위(잎 아래), front = 얼굴 위
const PROPS = {
  none: {},
  ribbon: { front: `<g transform="translate(332 172) rotate(16)"><path d="M0 0 L-36 -22 Q-44 0 -36 22 Z M0 0 L36 -22 Q44 0 36 22 Z" fill="#b197fc" stroke="#5b4fd6" stroke-width="5" stroke-linejoin="round"/><circle r="10" fill="#9775fa" stroke="#5b4fd6" stroke-width="5"/></g>` },
  glasses: { front: `<g fill="rgba(255,255,255,.1)" stroke="#ffd43b" stroke-width="6"><circle cx="218" cy="262" r="30"/><circle cx="294" cy="262" r="30"/></g><path d="M248 256 q8 -7 16 0" fill="none" stroke="#ffd43b" stroke-width="6"/>` },
  hat: { front: `<g stroke-linejoin="round"><path d="M148 180 L232 156 L172 82 Z" fill="#ffd43b" stroke="#e8590c" stroke-width="5"/><path d="M160 150 L210 136 M168 118 L196 110" stroke="#ff5a6e" stroke-width="7" stroke-linecap="round"/><circle cx="172" cy="80" r="13" fill="#7cf5ff" stroke="#5b4fd6" stroke-width="4"/></g>` },
  headset: { back: `<path d="M126 248 C118 118 394 118 386 248" fill="none" stroke="#2b2547" stroke-width="14" stroke-linecap="round"/><rect x="100" y="224" width="38" height="68" rx="17" fill="#2b2547"/><rect x="374" y="224" width="38" height="68" rx="17" fill="#2b2547"/><path d="M118 290 q6 58 68 60" fill="none" stroke="#2b2547" stroke-width="8" stroke-linecap="round"/><circle cx="190" cy="350" r="10" fill="${EYE}"/>` },
};
// 재질: 젤리(살짝 비침) · 반짝(빛 반사)
const MATS = {
  base: {},
  jelly: { body: ` fill-opacity=".74" stroke="#fff" stroke-opacity=".55" stroke-width="6"`, shine: `<ellipse cx="186" cy="204" rx="42" ry="18" fill="#fff" opacity=".4" transform="rotate(-32 186 204)"/>` },
  shine: { shine: `<path d="M146 246 q8 -54 64 -72" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".75"/><circle cx="226" cy="168" r="6" fill="#fff" opacity=".8"/><path class="b-spark" d="M372 180 l7 17 17 7 -17 7 -7 17 -7 -17 -17 -7 17 -7z" fill="#fff"/>` },
};
function bot({ size = 44, id = '', look = LOOK } = {}) {
  const g = 'g' + (++RID), color = colorOf(look);
  const face = FACES[look.face] || FACES.smile, prop = PROPS[look.prop] || {}, mat = MATS[look.mat] || {};
  const d = (Math.random() * 3).toFixed(2); // 딸기마다 깜빡이는 때를 다르게
  return `<svg class="rb" ${id ? `id="${id}"` : ''} viewBox="60 66 392 376" width="${size}" height="${size}" aria-hidden="true">
  <defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${color.c1}"/><stop offset="1" stop-color="${color.c2}"/></linearGradient></defs>
  <g class="b-all">
    <g><line x1="256" y1="96" x2="256" y2="132" stroke="#5b4fd6" stroke-width="10" stroke-linecap="round"/>
      <circle class="b-ball" cx="256" cy="88" r="15" fill="#ffd43b" stroke="#5b4fd6" stroke-width="6"/></g>
    <g class="b-arm-l"><path d="M120 300 q-38 10 -40 52" fill="none" stroke="#9aa3b5" stroke-width="16" stroke-linecap="round"/><circle cx="80" cy="358" r="16" fill="#c7cdd9"/></g>
    <g class="b-arm-r"><path d="M392 300 q38 10 40 52" fill="none" stroke="#9aa3b5" stroke-width="16" stroke-linecap="round"/><circle cx="432" cy="358" r="16" fill="#c7cdd9"/></g>
    <path d="M256 430 C175 420 112 352 112 262 C112 190 172 150 256 150 C340 150 400 190 400 262 C400 352 337 420 256 430 Z" fill="url(#${g})"${mat.body || ''}/>
    ${mat.shine || ''}${prop.back || ''}
    <g class="b-leaf"><path d="M256 168 L214 128 L240 150 L222 112 L256 146 L290 112 L272 150 L298 128 Z" fill="#2f9e44"/>
      <path d="M180 160 q76 -34 152 0 q-30 22 -76 22 q-46 0 -76 -22 Z" fill="#40c057"/></g>
    <g fill="${color.seed}"><ellipse cx="160" cy="250" rx="6" ry="9"/><ellipse cx="352" cy="250" rx="6" ry="9"/><ellipse cx="150" cy="320" rx="6" ry="9"/><ellipse cx="362" cy="320" rx="6" ry="9"/><ellipse cx="200" cy="380" rx="6" ry="9"/><ellipse cx="312" cy="380" rx="6" ry="9"/><ellipse cx="256" cy="404" rx="6" ry="9"/></g>
    <rect x="166" y="212" width="180" height="120" rx="34" fill="#2b2547"/>
    <g class="b-eyes">
      <g class="b-open" style="animation-delay:-${d}s">${face.eyes}</g>
      <g class="b-happy" fill="none" stroke="${EYE}" stroke-width="9" stroke-linecap="round"><path d="M202 268 q16 -20 32 0"/><path d="M278 268 q16 -20 32 0"/></g>
    </g>
    ${face.mouth}
    <ellipse class="b-talk" cx="256" cy="304" rx="14" ry="9" fill="${EYE}"/>
    <g fill="#ff8fa3" opacity=".8"><circle cx="186" cy="304" r="10"/><circle cx="326" cy="304" r="10"/></g>
    ${face.extra || ''}${prop.front || ''}
  </g></svg>`;
}
// 딸기 목소리 (휴대폰·브라우저에 들어 있는 무료 읽어 주기)
// 🎚️ 목소리 모양 (v0.28.3): 폰에 목소리가 하나뿐이어도 딸기 안에서 높낮이·빠르기로 다르게 들려요
const VSTYLE = [
  { k: 'base', n: '🍓 딸기', d: '밝고 또렷하게', pitch: 1.25, rate: 1.02 },
  { k: 'bright', n: '✨ 또랑또랑', d: '더 높고 신나게', pitch: 1.55, rate: 1.1 },
  { k: 'calm', n: '🍵 차분하게', d: '낮고 천천히', pitch: 0.95, rate: 0.9 },
  { k: 'baby', n: '🐣 아기 딸기', d: '아주 높게', pitch: 1.9, rate: 1.0 },
  { k: 'robot', n: '🤖 로봇', d: '낮고 또박또박', pitch: 0.55, rate: 0.85 },
  { k: 'fast', n: '⚡ 빠르게', d: '바쁠 때 빨리', pitch: 1.2, rate: 1.35 },
];
const vstyle = (look = LOOK) => VSTYLE.find(x => x.k === look.vstyle) || VSTYLE[0];
// 안드로이드 크롬은 목소리 목록을 늦게 줘요(처음엔 빈 목록). 올 때까지 잠깐 기다려요.
function voicesReady(ms = 2000) {
  if (!('speechSynthesis' in window)) return Promise.resolve([]);
  const now = speechSynthesis.getVoices(); if (now.length) return Promise.resolve(now);
  return new Promise(res => {
    const done = () => { clearTimeout(t); speechSynthesis.removeEventListener?.('voiceschanged', done); res(speechSynthesis.getVoices()); };
    const t = setTimeout(done, ms); speechSynthesis.addEventListener?.('voiceschanged', done);
  });
}
function sayAloud(text, look = LOOK, el, opt = {}) {
  if (!('speechSynthesis' in window)) return false;
  speechSynthesis.cancel();
  const st = vstyle(look);
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.pitch = st.pitch; u.rate = st.rate;
  const v = speechSynthesis.getVoices().find(x => x.name === look.voice); if (v) { u.voice = v; u.lang = v.lang; }
  if (opt.volume != null) u.volume = opt.volume;
  u.onstart = () => setState('talk', el); u.onend = u.onerror = () => { setState('', el); opt.done?.(); };
  speechSynthesis.speak(u); return true;
}
const STATES = ['think', 'work', 'talk', 'happy', 'wave', 'listen'];
function setState(s, el = $('#headBot')) {
  if (!el) return;
  STATES.forEach(x => el.classList.remove('is-' + x));
  if (s) { void el.getBoundingClientRect(); el.classList.add('is-' + s); if (s === 'work' && el.id === 'headBot') buzz('wait'); }
}

// ───────── 화면 틀 ─────────
const phone = $('#phone');
let dropTo = null; // 끌어다 놓은 파일을 받을 곳 (대화 화면이 그려질 때 정해요)
let token = 0, tokMax = 0, timers = [];
const newTok = () => (token = ++tokMax); // 새 차례 번호 — 두고 온 대화(CHATS)의 번호와 절대 겹치지 않게 늘 새 숫자
const every = (fn, ms) => timers.push(setInterval(fn, ms));
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function clearTimers() { timers.forEach(t => { clearInterval(t); clearTimeout(t); }); timers = []; }

function statusBar() {
  const d = new Date(), t = d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0');
  return `<div class="status"><span>${t}</span><span class="r"><span class="sig"><i style="height:4px"></i><i style="height:6px"></i><i style="height:8px"></i><i style="height:11px"></i></span><span class="bat"><i></i></span></span></div>`;
}
const headChat = () => `<header class="head"><button class="round" data-act="menu" aria-label="지난 대화">${ic('menu')}</button>
  <div class="who"><div class="av" data-act="look" title="딸기 꾸미기">${bot({ size: 44, id: 'headBot' })}</div><div class="pill-name">${esc(LOOK.name || '딸기')}</div></div><span class="round ghost"></span></header>`;
// H4: 아래 탭 5칸 — 0 대화 · 1 오늘(today.js 9) · 2 학교(10) · 3 보관함 · 4 나. 🧭 둘러보기는 대화 화면 위 한 줄 카드(#sugbar)로
// H5: 가운데 칸은 🏫 학교 모드면 「학교」, 🏠 일상 모드면 「🧭 둘러보기」(사용자 요청 2026-12-16) — 번호(on)는 그대로 0~4
const lifeTab = () => !!window.DGMode && !DGMode.isSchool();
const tabs = on => `<nav class="tabs">${[['chat', '대화', 1], ['today', '오늘', 9], lifeTab() ? ['compass', '둘러보기', 5] : ['school', '학교', 10], ['box', '보관함', 7], ['user', '나', 8]]
  .map(([i, l, s], k) => `<button class="tab ${on === k ? 'on' : ''}" data-go="${s}">${ic(i, 21)}${l}</button>`).join('')}</nav>`;
const inputBar = () => `<div class="reply-bar" id="replyBar"><span></span><button id="replyX" aria-label="답장 그만두기">✕</button></div>
  <div class="pm" id="pm">${[['🖼️', '사진', 'photo'], ['📄', '파일', 'file'], ['📸', '카메라', 'camera'], ['📍', '위치', 'where']].map(([e, l, k]) => `<button data-pm="${k}"><span>${e}</span>${l}</button>`).join('')}</div>
  <input type="file" id="fPhoto" accept="image/*" hidden><input type="file" id="fFile" multiple hidden><input type="file" id="fCam" accept="image/*" capture="environment" hidden>
  <div class="inp"><button class="plus" aria-label="더하기">${ic('plus')}</button>
  <textarea id="msg" rows="1" placeholder="딸기에게 부탁하기" autocomplete="off"></textarea><button class="go" id="go" aria-label="말하기">${ic('mic', 20)}</button></div>`;
const drawer = () => `<div class="scrim" data-act="close"></div><aside class="drawer"><h3>🍓 지난 대화</h3>
  <div class="past press newchat" data-act="tomain">💬 메인 대화<small>늘 이어지는 대화예요</small></div>
  <div class="past press newchat" data-act="newchat">✨ 새 대화 시작하기<small>잠깐 따로 이야기하고 메인 대화로 돌아와요</small></div>
  <div id="pastList">${[['오늘', '아침 브리핑'], ['오늘', '겨울방학 준비물 주문'], ['어제', '운동화 가격 지켜보기'], ['12월 6일', '동학년 회식 약속'], ['12월 5일', '결석 서류 챙기기']]
    .map(([d, t]) => `<div class="past press" data-act="close">${t}<small>${d}</small></div>`).join('')}</div><div class="past press pastall" data-go="7">📦 보관함에서 모두 보기</div><div class="acct" id="acct"></div></aside><div class="toast" id="toast"></div>`;

function frame({ head, foot = '', between = '', rec = true }) {
  phone.className = 'phone' + (phone.classList.contains('scr-back') ? ' scr-in scr-back' : phone.classList.contains('scr-in') ? ' scr-in' : ''); // 23단계 전환은 남겨요
  phone.innerHTML = statusBar() + head + between + `<div class="body"><div class="main" id="main"></div><button class="newmsg" id="newmsg">새 메시지 ↓</button></div>` + foot + drawer();
  wireInput(); renderAcct(); wireScroll(); idleBot(); fillPast();
  if (rec) startConvo(curScreen); // 💬 이 화면 대화를 보관함에 (16단계)
}
// 위로 올려 보는 중엔 끌어내리지 않고 「새 메시지 ↓」만 보여 줘요
let awayFromEnd = false, userScrollAt = 0;
function wireScroll() {
  const m = main(), nb = $('#newmsg'); awayFromEnd = false;
  const touch = () => userScrollAt = Date.now();
  ['wheel', 'touchmove', 'pointerdown', 'keydown'].forEach(ev => m.addEventListener(ev, touch, { passive: true }));
  m.addEventListener('scroll', () => {
    const gap = m.scrollHeight - m.scrollTop - m.clientHeight;
    if (gap < 40) { awayFromEnd = false; nb.classList.remove('show'); }
    else if (Date.now() - userScrollAt < 1200) awayFromEnd = gap > 120;
  }, { passive: true });
  nb.onclick = () => { awayFromEnd = false; nb.classList.remove('show'); m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' }); };
}
// 딸기가 가만히 있을 때: 가끔 옆을 보거나 갸웃
function idleBot() {
  const tick = () => {
    const el = $('#headBot');
    if (el && !STATES.some(s => el.classList.contains('is-' + s)) && document.activeElement?.id !== 'msg') {
      const c = ['look-l', 'look-r', 'nod'][Math.floor(Math.random() * 3)];
      el.classList.add(c); setTimeout(() => el.classList.remove(c), 1200);
    }
    later(tick, 5000 + Math.random() * 5000);
  };
  later(tick, 4000);
}
function renderAcct() {
  fillPast(); // 25단계: 로그인 확인이 늦게 끝나도 ☰ 목록이 예시로 남지 않게
  const el = $('#acct'); if (!el) return;
  el.innerHTML = user ? `<b>${user.email}</b><button id="logout">로그아웃</button>` : `<b>로그인 안 함 (둘러보기)</b><button id="loginGo">로그인하기</button>`;
  if ($('#logout')) $('#logout').onclick = async () => { try { await sb.auth.signOut(); } catch (e) {} user = null; phone.classList.remove('open'); show(0); };
  if ($('#loginGo')) $('#loginGo').onclick = () => { phone.classList.remove('open'); show(0, { skipSplash: true }); };
}
const main = () => $('#main');
function toast(t) { if (/^(⚠️|😢|❌)/u.test(t)) buzz('fail'); const el = $('#toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 1800); }
function scrollDown(isNew = true) {
  const m = main(); if (!m) return;
  if (awayFromEnd) { if (isNew) $('#newmsg')?.classList.add('show'); return; }
  m.scrollTo({ top: m.scrollHeight, behavior: 'smooth' });
}

// 말풍선 넣기
let lastWho = '';
function add(who, html, { avatar = '', raw = false } = {}) {
  const ds = main().querySelectorAll('.day'), dl = `<div class="day">${md()}</div>`; // 날짜 줄 — 메인 대화는 며칠씩 이어지니 날이 바뀌면 한 줄 더
  if (!ds.length) main().insertAdjacentHTML('afterbegin', dl); else if (ds[ds.length - 1].textContent !== md()) main().insertAdjacentHTML('beforeend', dl);
  const row = document.createElement('div');
  row.className = `row ${who === 'me' ? 'me' : 'bot'} pop ${lastWho === who ? 'tight' : ''}`;
  row.innerHTML = (who !== 'me' && avatar ? `<span class="mini-av">${avatar}</span>` : '') +
    (raw ? html : `<div class="bubble">${html}</div>`) +
    (who === 'me' && avatar ? `<span class="mini-av">${avatar}</span>` : '');
  main().appendChild(row); lastWho = who; scrollDown();
  if (who === 'me') { keepConvo(); saveSoon(150); } // 내가 말하면 이 대화는 보관해요
  return row;
}
function addCard(html) {
  const wrap = document.createElement('div');
  wrap.innerHTML = html; const c = wrap.firstElementChild; c.classList.add('card-in');
  main().appendChild(c); lastWho = 'card'; scrollDown(); return c;
}
function addEl(html) { const w = document.createElement('div'); w.innerHTML = html; const c = w.firstElementChild; main().appendChild(c); lastWho = ''; scrollDown(); return c; }
async function botSays(tok, html, { think = 900, state = 'talk', avatar = '', who = 'bot', botEl } = {}) {
  setState('think', botEl);
  const t = add(who, `<div class="bubble typing"><i></i><i></i><i></i></div>`, { raw: true, avatar });
  await sleep(think); if (tok !== token) { t.remove(); return false; } // 다른 탭으로 가면 점점점은 치워요
  t.remove(); lastWho = t.classList.contains('tight') ? who : '';
  const row = add(who, html, { avatar }); setState(state, botEl);
  if (!await flow(row.querySelector('.bubble'), tok)) return false;
  later(() => setState('', botEl), 900);
  return true;
}
// 긴 답은 몇 글자씩 흘러나오듯 (글자 사이 꾸밈 태그는 그대로 둬요)
async function flow(b, tok) {
  if (!b) return true;
  const nodes = [], walk = document.createTreeWalker(b, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) nodes.push([walk.currentNode, Array.from(walk.currentNode.nodeValue)]);
  const total = nodes.reduce((s, [, a]) => s + a.length, 0);
  if (total < 12) return true;
  b.style.width = b.offsetWidth + 'px'; b.style.minHeight = b.offsetHeight + 'px'; // 자리를 먼저 잡아 줄이 들썩이지 않게
  nodes.forEach(([n]) => n.nodeValue = '');
  const step = Math.max(1, Math.ceil(total / 45)); // 길어도 1.4초쯤이면 다 나와요
  for (const [n, a] of nodes) for (let i = 0; i < a.length; i += step) {
    n.nodeValue = a.slice(0, i + step).join('');
    await sleep(30); if (tok !== token) { nodes.forEach(([x, all]) => x.nodeValue = all.join('')); b.style.minHeight = b.style.width = ''; return false; } // 멈추면 글은 끝까지 채워 둬요(돌아왔을 때 반쪽 글 안 남게)
  }
  b.style.minHeight = b.style.width = ''; return true;
}
async function meSays(tok, html, wait = 600, avatar = '') { await sleep(wait); if (tok !== token) return false; add('me', html, { avatar }); return true; }
function chips(list) {
  const c = addEl(`<div class="chips pop">${list.map(t => `<button class="chip">${t}</button>`).join('')}</div>`);
  c.querySelectorAll('.chip').forEach(b => b.onclick = async () => {
    const tok = token; c.remove(); add('me', b.textContent);
    await botSays(tok, '알겠어요! 지금은 미리 보기라서 여기까지만 보여 드려요 🍓');
  });
}
// 눌러 주기를 기다리기 (자동 재생일 땐 저절로 눌러요)
function waitPress(el, tok, ms = 1600) {
  el.classList.add('hint');
  return new Promise(res => {
    const done = () => { el.classList.remove('hint'); res(tok === token); };
    el.addEventListener('click', done, { once: true });
    if (DEMO) setTimeout(() => { el.classList.add('pressing'); setTimeout(() => { el.classList.remove('pressing'); el.click(); }, 160); }, ms);
  });
}

// 대화창으로 간 말 처리: 살 것은 카드로, 나머지는 AI 답 (예약 기능은 뺐어요 — 사용자 결정 2026-12-14)
const replyQuote = q => q.replace(/<[^>]+>/g, '').replace(/^↩\s*/, '').trim().slice(0, 200);
async function chatRoute(v, tok, q = '') {
  const cmd = await doCmd(v.replace(/\s*\n\s*/g, ' ')); if (cmd) { if (tok === token) await cmdReply(tok, cmd); return; } // ⏰ 말해줘 · 🧠 기억해줘
  if (SHOPWORD.test(v) && parseList(v).length) { await shopFlow(tok, { from: '💬 내 말', text: v, items: parseList(v) }); return; } // 🛒 11단계
  await (window.agentReply || aiReply)(tok, q ? `(이 말에 대한 답장: "${replyQuote(q)}")\n${v}` : v); // H3: 말로 일 시키기(agent.js), 없으면 21단계 수다
}
// ───────── 말로 이야기하기 화면 (18단계) ─────────
// 말 알아듣기·읽어 주기는 브라우저에 들어 있는 무료 기능만 써요. 한 말은 대화창에 글로 남아요.
let VO = null;
const SRC = () => window.SpeechRecognition || window.webkitSpeechRecognition;
function voiceAnswer(t) {
  const nm = LOOK.name || '딸기', d = new Date();
  if (/안녕|반가/.test(t)) return `안녕하세요! 저는 ${nm}${iyeyo(nm)}. 무엇이든 말해 주세요.`;
  if (/몇\s*시|시각/.test(t)) return `지금은 ${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}시 ${d.getMinutes()}분이에요.`;
  if (/며칠|무슨\s*요일|날짜/.test(t)) return `오늘은 ${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일이에요.`;
  if (/고마|감사/.test(t)) return '천만에요! 또 불러 주세요.';
  return null; // 나머지는 무료 AI가 대답해요 (21단계)
}
function openVoice() {
  if (VO || !$('#main')) return;
  if (!SRC()) { toast('이 브라우저는 말 알아듣기가 없어요'); return; }
  phone.classList.remove('pm-open');
  phone.insertAdjacentHTML('beforeend', `<div class="voice" id="voice" role="dialog" aria-label="말로 이야기하기">
    <div class="v-top"><b id="vStat">듣고 있어요</b><small>말을 마치면 딸기가 대답해요</small></div>
    <div class="v-stage"><div class="v-halo"><i></i><i></i><i></i></div>${bot({ size: 240, id: 'vBot' })}</div>
    <div class="v-text" id="vText"></div>
    <div class="v-bar">
      <button data-v="mute" aria-pressed="false"><span class="vi">🔊</span>음소거</button>
      <button data-v="loud" aria-pressed="false"><span class="vi">🔉</span>소리 크게</button>
      <button class="end" data-v="end"><span class="vi">✕</span>끝내기</button>
    </div></div>`);
  VO = { tok: token, mute: false, loud: false, rec: null, busy: false, silent: 0, mode: 'listen', lv: 0, raf: 0, an: null, stream: null, ctx: null };
  $('#voice').onclick = e => {
    const b = e.target.closest('[data-v]'), k = b?.dataset.v; if (!k || !VO) return; buzz();
    if (k === 'end') return closeVoice(true);
    if (k === 'mute') { VO.mute = !VO.mute; if (VO.mute) speechSynthesis.cancel(); b.classList.toggle('on', VO.mute); b.setAttribute('aria-pressed', VO.mute); b.querySelector('.vi').textContent = VO.mute ? '🔇' : '🔊'; toast(VO.mute ? '음소거예요. 대답은 글로만 보여요' : '소리를 다시 켰어요'); }
    if (k === 'loud') { VO.loud = !VO.loud; b.classList.toggle('on', VO.loud); b.setAttribute('aria-pressed', VO.loud); b.querySelector('.vi').textContent = VO.loud ? '🔊' : '🔉'; toast(VO.loud ? '소리를 크게 했어요' : '소리를 보통으로 했어요'); }
  };
  voiceMeter(); vListen();
}
// 뒤로 퍼지는 분홍빛: 마이크 소리 크기(읽을 수 있으면) · 딸기가 말할 땐 출렁임
async function voiceMeter() {
  const v = VO; if (!v) return;
  // 📱 폰(안드로이드·아이폰)은 마이크를 한 곳만 쓸 수 있어요. 소리 크기를 재려고 마이크를 잡으면
  // 말 알아듣기가 소리를 못 받아 「말이 안 들려요」가 돼요 (v0.28.1 고침). 폰에서는 알아들은 말에 맞춰 출렁여요.
  const mobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform));
  if (!mobile) try {
    v.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (VO !== v) { v.stream.getTracks().forEach(t => t.stop()); return; }
    v.ctx = new (window.AudioContext || window.webkitAudioContext)(); v.an = v.ctx.createAnalyser(); v.an.fftSize = 256;
    v.ctx.createMediaStreamSource(v.stream).connect(v.an);
  } catch (e) { /* 소리 크기를 못 읽어도 말 알아듣기는 그대로 돼요 */ }
  const buf = new Uint8Array(256), el = $('#voice');
  const tick = t => {
    if (VO !== v || !el?.isConnected) return;
    let lv = 0;
    if (v.mode === 'talk') lv = 0.3 + 0.25 * Math.sin(t / 110) * Math.sin(t / 290);
    else if (v.mode === 'listen' && v.an) { v.an.getByteTimeDomainData(buf); let m = 0; for (const x of buf) m = Math.max(m, Math.abs(x - 128)); lv = Math.min(1, m / 60); }
    else if (v.mode === 'listen' && v.heard) { const a = t - v.heard; lv = a < 700 ? 0.55 * (1 - a / 700) + 0.25 * Math.abs(Math.sin(t / 90)) : 0; } // 폰: 말이 들어올 때마다 출렁
    v.lv += (lv - v.lv) * 0.35;
    el.style.setProperty('--lv', Math.max(0, v.lv).toFixed(3)); el.classList.toggle('lv', !!v.an || v.mode === 'talk' || (v.mode === 'listen' && !!v.heard && t - v.heard < 900));
    v.raf = requestAnimationFrame(tick);
  };
  v.raf = requestAnimationFrame(tick);
}
function vMode(m, label) {
  if (!VO) return; VO.mode = m; $('#vStat').textContent = label;
  setState(m === 'talk' ? 'talk' : m === 'listen' ? 'listen' : 'think', $('#vBot'));
}
function vAlive() { if (!VO || !$('#voice') || VO.tok !== token) { closeVoice(); return false; } return true; }
function vListen() {
  if (!vAlive() || VO.busy) return;
  const v = VO; vMode('listen', '듣고 있어요'); $('#vText').textContent = '';
  let rec, final = '';
  try { rec = new (SRC())(); } catch (e) { toast('말로 이야기를 시작하지 못했어요'); return closeVoice(); }
  rec.lang = 'ko-KR'; rec.interimResults = true; v.rec = rec;
  rec.onresult = e => {
    const t = Array.from(e.results).map(r => r[0].transcript).join('');
    v.heard = performance.now(); // 분홍빛 출렁 (폰)
    $('#vText').textContent = t; if (e.results[e.results.length - 1].isFinal) final = t;
  };
  rec.onerror = e => {
    if (e.error !== 'not-allowed' && e.error !== 'service-not-allowed') return;
    v.rec = null; v.busy = true; // 마이크가 막히면 닫지 않고 방법을 알려 줘요
    setState('', $('#vBot'));
    const tip = (t, h) => { if (VO !== v) return; vMode('think', t); setState('', $('#vBot')); $('#vText').innerHTML = `<small style="font-size:14px;font-weight:500;color:var(--gray)">${h}</small>`; };
    navigator.mediaDevices?.enumerateDevices?.().then(l => l.some(x => x.kind === 'audioinput')).catch(() => true).then(has => has
      ? tip('마이크가 꺼져 있어요', '주소창 왼쪽 자물쇠(🔒) → 마이크 「허용」을 고른 뒤<br>끝내기를 누르고 🎤를 다시 눌러 주세요')
      : tip('마이크가 없어요', '이 컴퓨터에는 마이크가 연결돼 있지 않아요.<br>마이크(이어폰)를 꽂거나 폰에서 열어 주세요'));
  };
  rec.onend = () => {
    if (VO !== v || v.rec !== rec) return; v.rec = null;
    const t = (final || $('#vText')?.textContent || '').trim();
    if (t) { vHear(t); return; }
    if (++v.silent >= 3) { toast('말이 안 들려서 닫을게요'); closeVoice(); return; }
    vListen();
  };
  try { rec.start(); } catch (e) { toast('말로 이야기를 시작하지 못했어요'); closeVoice(); }
}
// 딸기가 대답해요: 대화창에 글로 남기고, 소리를 켜 뒀으면 읽어 줘요
function vSay(text, after = '') {
  return new Promise(res => {
    if (!vAlive()) return res();
    const v = VO; vMode('talk', '말하고 있어요'); $('#vText').textContent = text; add('bot', esc(text));
    if (after) addEl(after); // 딸기가 한 일(✅/⚠️)은 대답 바로 아래 작은 글로 (v0.28.0)
    const wait = Math.max(1200, text.length * 110);
    if (v.mute || !sayAloud(text, LOOK, $('#vBot'), { volume: v.loud ? 1 : 0.6, done: () => res() })) { setState('talk', $('#vBot')); setTimeout(res, wait); }
  });
}
async function vHear(t) {
  const v = VO; v.silent = 0; v.busy = true; vMode('think', '생각하고 있어요');
  const tok = v.tok; add('me', esc(t)); $('#vText').textContent = '“' + t + '”';
  await sleep(500); if (!vAlive()) return;
  if (t.length < 14 && /끝내|그만|종료|잘\s*가|안녕히/.test(t)) { await vSay('다음에 또 이야기해요!'); return closeVoice(); }
  if (SHOPWORD.test(t) && parseList(t).length) {
    await vSay('대화창에 카드로 띄워 드릴게요.'); if (!vAlive()) return;
    closeVoice(); chatRoute(t, tok); return;
  }
  const cmd = await doCmd(t); if (!vAlive()) return;
  let a = cmd ? cmd.say.replace(/^[⏰🧠⚠️]\s*/u, '') : voiceAnswer(t), after = '';
  // 🗣️ 말로 일 시키기 (v0.28.0): 대화창(agent.js)과 같은 AI — 일정·할 일·기억 넣기/고치기 등
  if (!a && window.agentVoice) {
    const g = await agentVoice(t).catch(() => null); if (!vAlive()) return;
    if (g?.stop) a = g.say.replace(/[🍓💰]/gu, '');
    else if (g) {
      const bad = g.done.filter(x => x.startsWith('⚠️')).length;
      a = aiPlain(g.say) + (bad ? ` 그런데 ${bad}개는 못 했어요. 까닭은 대화창에 적어 둘게요.` : '');
      if (g.done.length) { after = `<div class="muted ag-done pop">${g.done.map(esc).join('<br>')}</div>`; buzz(bad ? 'fail' : 'ok'); }
      if (g.wait.length) { // 🛡️ 허락이 필요한 일(지우기·구글 일정·메일 보내기 등)은 화면을 닫고 대화창 카드로
        await vSay(a + ' 허락이 필요한 일은 대화창에 카드로 띄워 드릴게요.', after); if (!vAlive()) return;
        const tok = token; closeVoice(); window.agentCard(tok, g.wait); return;
      }
    }
  }
  if (!a) { const r = await aiAsk(t); if (!vAlive()) return; a = r.text ? aiPlain(r.text) : r.stop === 'ask' ? '오늘 무료 AI 한도에 거의 다 와서 멈췄어요. 대화창에 글로 물어보시면 더 쓸지 골라 드릴게요.' : aiStopMsg(r).replace(/[🍓💰]/g, ''); }
  await vSay(a, after); if (!vAlive()) return;
  v.busy = false; vListen();
}
function closeVoice(manual) {
  const v = VO; if (!v) return; VO = null;
  try { if (v.rec) { const r = v.rec; v.rec = null; r.onend = r.onerror = null; r.abort(); } } catch (e) {}
  try { speechSynthesis.cancel(); } catch (e) {}
  cancelAnimationFrame(v.raf);
  v.stream?.getTracks().forEach(t => t.stop()); try { v.ctx?.close(); } catch (e) {}
  const el = $('#voice'); if (el) { el.classList.add('out'); setTimeout(() => el.remove(), 220); }
  setState('', $('#headBot')); if (manual) toast('말로 이야기하기를 마쳤어요 · 한 말은 대화창에 남아 있어요');
}
// 입력창: 글을 쓰면 🎤 → ↑
function wireInput() {
  const inp = $('#msg'), go = $('#go');
  if (!inp) return;
  // 쓴 만큼 칸이 늘어나요. 화면 절반쯤부터는 칸 안에서 넘겨 봐요 (v0.39.0)
  const grow = () => { inp.style.height = inp.value ? 'auto' : ''; if (!inp.value) { inp.style.overflowY = ''; return; } const max = Math.round(phone.clientHeight * .42), h = inp.scrollHeight; inp.style.height = Math.min(h, max) + 'px'; inp.style.overflowY = h > max ? 'auto' : 'hidden'; if (!awayFromEnd) scrollDown(false); };
  inp.oninput = () => {
    grow();
    const has = inp.value.trim() !== '';
    go.innerHTML = ic(has ? 'up' : 'mic', 20); go.setAttribute('aria-label', has ? '보내기' : '말하기');
  };
  const send = async () => {
    const v = inp.value.trim(); if (!v) { buzz(); openVoice(); return; } // 🎤 톡 누르면 말로 이야기하기 화면 (18단계)
    const tok = token; inp.value = ''; inp.oninput(); awayFromEnd = false; // 내가 보내면 맨 아래로
    const q = replyTo ? `<div class="quote">↩ ${esc(replyTo)}</div>` : ''; setReply('');
    add('me', q + esc(v).replace(/\n/g, '<br>'));
    await chatRoute(v, tok, q);
  };
  // 🎤 꾹 누르고 있으면 말로 입력 (휴대폰·브라우저의 무료 받아쓰기)
  let rec = null, holdT = 0, held = false;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  go.onpointerdown = () => {
    if (inp.value.trim()) return;
    held = false;
    holdT = setTimeout(() => {
      held = true; buzz('hold');
      if (!SR) { toast('이 브라우저는 말로 입력이 안 돼요'); return; }
      try {
        rec = new SR(); rec.lang = 'ko-KR'; rec.interimResults = true;
        rec.onresult = e => { inp.value = Array.from(e.results).map(r => r[0].transcript).join(''); grow(); };
        rec.onerror = e => toast(e.error === 'not-allowed' ? '마이크를 쓰려면 허락해 주세요' : '잘 못 들었어요. 다시 해 주세요');
        rec.onend = () => { $('.inp')?.classList.remove('listening'); inp.placeholder = '딸기에게 부탁하기'; inp.oninput(); rec = null; };
        rec.start(); $('.inp').classList.add('listening'); inp.placeholder = '듣고 있어요... 손을 떼면 끝나요';
        $('#headBot')?.querySelector('.b-eyes')?.setAttribute('style', 'transform:translate(0,9px)');
      } catch (e) { toast('말로 입력을 시작하지 못했어요'); }
    }, 350);
  };
  const release = () => { clearTimeout(holdT); if (rec) { try { rec.stop(); } catch (e) {} } $('#headBot')?.querySelector('.b-eyes')?.removeAttribute('style'); };
  go.onpointerup = go.onpointerleave = go.onpointercancel = release;
  go.oncontextmenu = e => e.preventDefault();
  go.onclick = () => { if (held) { held = false; return; } send(); };
  // 답장 줄
  $('#replyX').onclick = () => setReply('');
  // ＋ 메뉴: 사진 · 파일 · 카메라 · 위치
  $('.inp .plus').onclick = () => { buzz(); phone.classList.toggle('pm-open'); if (!awayFromEnd) setTimeout(() => scrollDown(false), 30); };
  const fromMe = async (html, answer) => { const tok = token; phone.classList.remove('pm-open'); awayFromEnd = false; add('me', html); await botSays(tok, answer); };
  const pickImg = f => { const el = $(f); el.onchange = async () => { const x = el.files[0]; if (!x) return; el.value = ''; const id = await saveFile(x); fromMe(`<img class="shot" src="${URL.createObjectURL(x)}" ${id ? `data-file="${id}" ` : ''}alt="보낸 사진">`, id ? '사진 잘 받았어요! 📦 보관함 📷 사진에 넣어 뒀어요.' : '사진 잘 받았어요! 로그인하면 보관함에 모아 둘게요 🍓'); }; };
  pickImg('#fPhoto'); pickImg('#fCam');
  // H6: 다른 앱에서 「공유하기 → 딸기」로 받은 사진·PDF도 ＋로 보낸 것처럼 (school.js scToChat이 불러요)
  window.dgTakeFile = async x => { const id = await saveFile(x), img = /^image\//.test(x.type);
    await fromMe(img ? `<img class="shot" src="${URL.createObjectURL(x)}" ${id ? `data-file="${id}" ` : ''}alt="공유받은 사진">` : docTag(x, id),
      `📤 공유로 받았어요. ${id ? `📦 보관함 ${img ? '📷 사진' : '📄 문서'}에 넣어 뒀어요.` : '로그인하면 보관함에 모아 둘게요 🍓'}`); };
  // 📄 파일 여러 개를 한 번에 — ＋ 메뉴 「파일」과 끌어다 놓기가 같이 써요 (v0.40.0)
  const sendFiles = async list => {
    const BIG = 20 * 1024 * 1024, tok = token, ids = []; let kept = 0, big = 0;
    phone.classList.remove('pm-open'); awayFromEnd = false;
    for (const x of list) {
      const id = await saveFile(x); if (tok !== token) return; // 올리는 사이 다른 화면으로 갔으면 그만
      ids.push(id); if (id) kept++; else if (x.size > BIG) big++;
      const ref = id ? `data-file="${id}" ` : '';
      add('me', /^image\//.test(x.type) ? `<img class="shot" src="${URL.createObjectURL(x)}" ${ref}alt="보낸 사진">` : docTag(x, id));
    }
    const n = list.length, left = n - kept - big, what = n > 1 ? `파일 ${n}개를` : '파일을', out = [`${what} 받았어요.`];
    if (kept) out.push(`📦 보관함에 ${kept < n ? kept + '개를 ' : ''}넣어 뒀어요.`);
    if (list.some((x, i) => ids[i] && window.DocView?.can(x))) out.push('문서를 누르면 바로 볼 수 있어요 👀');
    if (big) out.push(`${n > 1 ? big + '개는 ' : ''}20MB보다 커서 보관함엔 못 넣었어요.`);
    if (left) out.push(saving() ? `${n > 1 ? left + '개는 ' : ''}보관함에 넣지 못했어요. 다시 보내 주세요.` : '로그인하면 보관함에 모아 둘게요 📦');
    await botSays(tok, out.join(' '));
  };
  dropTo = sendFiles; // 끌어다 놓으면 지금 보이는 대화로
  $('#fFile').onchange = e => { const l = [...e.target.files]; e.target.value = ''; if (l.length) sendFiles(l); };
  $('#pm').onclick = e => {
    const k = e.target.closest('[data-pm]')?.dataset.pm; if (!k) return; buzz();
    if (k === 'photo') $('#fPhoto').click();
    if (k === 'file') $('#fFile').click();
    if (k === 'camera') $('#fCam').click();
    if (k === 'where') {
      if (!navigator.geolocation) return toast('이 기기는 위치를 알 수 없어요');
      toast('📍 위치를 찾는 중...');
      navigator.geolocation.getCurrentPosition(p => {
        const la = p.coords.latitude.toFixed(4), lo = p.coords.longitude.toFixed(4);
        fromMe(`📍 <a href="https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=16/${la}/${lo}" target="_blank" rel="noopener">내 위치</a> <small style="opacity:.7">${la}, ${lo}</small>`, '위치를 받았어요. 가까운 곳을 찾을 때 쓸게요 🗺️');
      }, err => toast(err.code === 1 ? '위치를 쓰려면 허락해 주세요' : '위치를 찾지 못했어요'), { timeout: 10000 });
    }
  };
  // PC: Enter 보내기 · Shift+Enter 줄바꿈 / 폰: Enter 줄바꿈 · ↑ 단추로 보내기
  inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && !e.shiftKey && !matchMedia('(pointer:coarse)').matches) { e.preventDefault(); send(); } };
  inp.onfocus = () => { $('#headBot')?.querySelector('.b-eyes')?.setAttribute('style', 'transform:translate(0,9px)'); };
  inp.onblur = () => { $('#headBot')?.querySelector('.b-eyes')?.removeAttribute('style'); };
}
// 답장할 말
let replyTo = '';
function setReply(t) {
  replyTo = t.length > 40 ? t.slice(0, 40) + '…' : t;
  const bar = $('#replyBar'); if (!bar) return;
  bar.classList.toggle('show', !!t);
  if (t) { bar.querySelector('span').innerHTML = `<b>↩ 답장</b> ${esc(replyTo)}`; $('#msg')?.focus(); }
}
// 말풍선 길게 누르기: 복사 · 답장 · 다시 말하기 · 지우기 (PC는 오른쪽 클릭)
let lpT = 0, lpXY = null;
function closeLp() { $('.lp-scrim')?.remove(); $('.lp')?.remove(); document.querySelector('.bubble.held')?.classList.remove('held'); }
function openLp(b) {
  if (!b || b.classList.contains('typing') || !b.closest('#main')) return;
  closeLp(); buzz(25); b.classList.add('held');
  const row = b.closest('.row'), q = b.querySelector('.quote');
  const text = (q ? b.innerText.replace(q.innerText, '') : b.innerText).trim();
  const menu = document.createElement('div'); menu.className = 'lp';
  menu.innerHTML = [['📋', '복사', 'copy'], ['↩️', '답장', 'reply'], ['🔊', '다시 말하기', 'say'], ['🗑️', '지우기', 'del']]
    .map(([e, l, k]) => `<button data-lp="${k}" class="${k === 'del' ? 'del' : ''}"><span>${e}</span>${l}</button>`).join('');
  phone.insertAdjacentHTML('beforeend', '<div class="lp-scrim"></div>'); phone.appendChild(menu);
  const pr = phone.getBoundingClientRect(), br = b.getBoundingClientRect(), mw = menu.offsetWidth, mh = menu.offsetHeight;
  let x = (row.classList.contains('me') ? br.right - mw : br.left) - pr.left; x = Math.max(10, Math.min(x, pr.width - mw - 10));
  const top = main().getBoundingClientRect().top - pr.top; // 머리 아래로만
  let y = br.top - pr.top - mh - 8; if (y < top) y = Math.min(br.bottom - pr.top + 8, pr.height - mh - 10);
  menu.style.left = x + 'px'; menu.style.top = y + 'px';
  $('.lp-scrim').onclick = closeLp;
  menu.onclick = async e => {
    const k = e.target.closest('[data-lp]')?.dataset.lp; if (!k) return; closeLp();
    if (k === 'copy') { try { await navigator.clipboard.writeText(text); toast('복사했어요'); } catch (er) { toast('복사하지 못했어요'); } }
    if (k === 'reply') setReply(text || '사진');
    if (k === 'say') { if (!sayAloud(text || '사진이에요')) toast('이 브라우저는 읽어 주기가 없어요'); }
    if (k === 'del') { if (CONVO && row.dataset.t) (CONVO.gone ||= []).push(row.dataset.t); row.classList.add('bye'); setTimeout(() => row.remove(), 280); lastWho = ''; toast('지웠어요'); }
  };
}
phone.addEventListener('pointerdown', e => {
  const b = e.target.closest('.bubble'); if (!b || e.button > 0) return;
  lpXY = [e.clientX, e.clientY]; clearTimeout(lpT); lpT = setTimeout(() => openLp(b), 480);
});
phone.addEventListener('pointermove', e => { if (lpXY && Math.hypot(e.clientX - lpXY[0], e.clientY - lpXY[1]) > 8) clearTimeout(lpT); });
['pointerup', 'pointercancel'].forEach(ev => phone.addEventListener(ev, () => { clearTimeout(lpT); lpXY = null; }));
phone.addEventListener('contextmenu', e => { const b = e.target.closest('.bubble'); if (b) { e.preventDefault(); openLp(b); } });
phone.addEventListener('click', e => {
  if (phone.classList.contains('pm-open') && !e.target.closest('.pm,.plus,input[type=file]')) phone.classList.remove('pm-open');
  const a = e.target.closest('[data-act]'), g = e.target.closest('[data-go]');
  if (a?.dataset.act === 'menu') { phone.classList.add('open'); fillPast(); } // 25단계: 열 때마다 진짜 대화로 다시
  if (a?.dataset.act === 'close') phone.classList.remove('open');
  if (a?.dataset.act === 'newchat') { phone.classList.remove('open'); buzz(); newChat(); }
  if (a?.dataset.act === 'tomain') { phone.classList.remove('open'); buzz(); goMain(); }
  if (a?.dataset.act === 'back') show(1);
  if (a?.dataset.act === 'look') { buzz(); show(6); }
  if (g && g.matches('.tab,.past')) { phone.classList.remove('open'); const n = +g.dataset.go; if (n === 1 && curScreen === 1 && CONVO?.side) goMain(); else show(n); } // 카드 단추(data-go="ok" 등)는 여기서 안 받아요
  const pp = e.target.closest('[data-past]'); if (pp) { phone.classList.remove('open'); openConvo(pp.dataset.past); }
  const vg = e.target.closest('[data-vgo]'); if (vg) { buzz(); show(1); }
});

const today = new Date();
const md = (d = new Date()) => `${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일`;
const plus = n => { const d = new Date(today); d.setDate(d.getDate() + n); return d; };

// ───────── 10단계 아침 브리핑 — AI 비서 자료를 읽어 딸기식 카드로 ─────────
// AI 비서보다 좋아진 점: 카드에서 바로 체크(AI 비서에도 체크돼요) · 지금/다음 일정 · 오늘 진행 동그라미
//   · 어제 브리핑 뒤 ✨새로 생긴 것 · 딸기가 먼저 제안 · 줄을 누르면 그 일로 대화 · 🔊 들려주기 · 날씨·우산
const p2 = n => String(n).padStart(2, '0');
const ymd = (d = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const addD = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return ymd(d); };
const dDiff = s => Math.round((new Date(s + 'T00:00:00') - new Date(ymd() + 'T00:00:00')) / 864e5);
const hm2m = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
const nowM = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const leftTxt = m => m < 60 ? `${m}분` : `${Math.floor(m / 60)}시간${m % 60 ? ' ' + (m % 60) + '분' : ''}`;
const dueTxt = s => { const d = dDiff(s); return d < 0 ? `${-d}일 지남` : d === 0 ? '오늘' : d === 1 ? '내일' : `D-${d}`; };
const onDay = (x, t) => x.date === t || (!!x.date && !!x.endDate && x.date <= t && t <= x.endDate);
const WXT = c => c === 0 ? '☀️ 맑음' : c <= 2 ? '🌤️ 구름 조금' : c === 3 ? '☁️ 흐림' : c <= 48 ? '🌫️ 안개' : c <= 57 ? '🌦️ 이슬비' : c <= 67 ? '🌧️ 비' : c <= 77 ? '🌨️ 눈' : c <= 82 ? '🌧️ 소나기' : c <= 86 ? '🌨️ 눈' : '⛈️ 뇌우';
const MAILCAT = { reply: '✍️ 답장', todo: '✅ 할 일', event: '📅 일정', info: '📄 알림', ad: '🗞️ 광고' };

// 로그인 안 했을 때·자동 재생 때 보여 줄 예시
function SAMPLE() {
  const t = ymd();
  return { real: false, wx: { code: 61, now: 3, hi: 7, lo: -2, pop: 60 },
    events: [{ key: 'e1', title: '동학년 협의회', time: '10:40', end: '11:30', label: '학교', loc: '3층 협의실' }, { key: 'e2', title: '학부모 상담', time: '15:00', end: '15:30', label: '학교' }],
    todos: [{ key: 't3', src: 'todo', title: '방과후 신청서 걷기', due: addD(t, -1) }, { key: 't2', src: 'cool', title: '생기부 행동특성 점검', due: t, from: '교무부' },
      { key: 't1', src: 'todo', title: '체험학습 보고서', due: addD(t, 2) }, { key: 't4', src: 'todo', title: '교실 화분 물 주기', due: t, done: true }],
    mail: { cnt: { reply: 2, todo: 1, info: 5, ad: 9 }, reply: [{ s: '겨울방학 방과후 신청 안내', f: '교무실' }, { s: '상담 시간 바꿀 수 있을까요', f: '학부모' }], todo: [{ s: '안전교육 이수 확인', f: '교육청', due: addD(t, 3) }] },
    unread: 12, isSample: true };
}
// AI 비서 서버에서 읽기 (모두 읽기만, 체크·미루기 할 때만 써요)
async function loadBrief() {
  if (sb && !user) { try { user = (await sb.auth.getSession()).data?.session?.user || null; } catch (e) {} } // 로그인 확인이 끝나길 기다려요
  if (!sb || !user) return SAMPLE();
  const t = ymd(), B = { real: true, events: [], todos: [], mail: null, wx: null, errors: [] };
  const [it, co, pf, ph] = await Promise.allSettled([
    sb.from('ai_items').select('id,kind,data').in('kind', ['event', 'todo']).eq('deleted', false),
    sb.from('ai_cool').select('id,kind,text,due,time,sender,done').eq('gone', false),
    sb.from('ai_profile').select('mail,weather:settings->weather').maybeSingle(),
    sb.from('ai_phone_cal').select('calendars,events'),
  ]);
  const got = (r, what) => { if (r.status === 'fulfilled' && !r.value.error) return r.value.data; B.errors.push(what); return null; };
  for (const r of got(it, '일정·할 일') || []) {
    const x = r.data || {};
    if (r.kind === 'event' && onDay(x, t)) B.events.push({ key: 'i' + r.id, title: x.title, time: x.time || '', end: x.end || '', label: '내 일정', loc: x.loc || '' });
    if (r.kind === 'todo' && x.kind !== 'remember' && x.title && (!x.done || x.doneAt === t))
      B.todos.push({ key: 'i' + r.id, id: r.id, src: 'todo', title: x.title, due: x.due || '', done: !!x.done, raw: x });
  }
  for (const c of got(co, '쿨메신저') || []) {
    if (c.kind === 'todo' && c.due && !c.done) B.todos.push({ key: 'c' + c.id, id: c.id, src: 'cool', title: c.text, due: c.due, from: c.sender || '', done: false });
    else if (c.kind === 'note' && c.due === t) B.events.push({ key: 'c' + c.id, title: c.text, time: c.time || '', label: '쿨메신저' });
  }
  const pd = got(pf, '메일 요약'); B.mail = pd?.mail || null;
  for (const row of got(ph, '폰 캘린더') || []) {
    const cals = new Map((row.calendars || []).map(c => [String(c.id), c]));
    for (const e of row.events || []) {
      const c = cals.get(String(e.cal)) || {}; if (c.visible === false) continue;
      if (onDay({ date: e.date, endDate: e.end_date }, t)) B.events.push({ key: 'p' + e.id, title: e.title, time: e.all_day ? '' : e.time || '', end: e.end || '', label: c.name || '폰 캘린더', loc: e.loc || '' });
    }
  }
  if (pd?.weather?.lat) B.wx = await getWx(pd.weather).catch(() => null);
  tidyBrief(B); return B;
}
// 날씨: Open-Meteo (무료·키 없음). 지역은 AI 비서 ⚙️에서 정한 곳
async function getWx(L) {
  const u = `https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=1`;
  const j = await (await fetch(u)).json();
  return { name: L.name || '', code: j.daily.weather_code[0], now: Math.round(j.current.temperature_2m), hi: Math.round(j.daily.temperature_2m_max[0]), lo: Math.round(j.daily.temperature_2m_min[0]), pop: j.daily.precipitation_probability_max?.[0] ?? null };
}
// 구글 캘린더·지메일 (AI 비서의 구글 연결을 그대로 써요). 늦게 와도 카드를 다시 그려요
async function addGoogle(B) {
  try {
    const call = sb.functions.invoke('ai-google', { body: { action: 'context', from: addD(ymd(), -1), to: addD(ymd(), 1), max: 10 } });
    const { data, error } = await Promise.race([call, sleep(15000).then(() => ({ error: 'timeout' }))]);
    if (error || data?.error || !data?.accounts?.length) return false;
    const t = ymd();
    for (const e of data.events || []) if (onDay(e, t)) B.events.push({ key: 'g' + e.id, title: e.title, time: e.time || '', end: e.end || '', label: e.label || '구글', loc: e.loc || '' });
    B.unread = (data.mails || []).filter(m => m.unread).length; B.google = true;
    tidyBrief(B); return true;
  } catch (e) { return false; }
}
function tidyBrief(B) {
  const seen = new Set();
  B.events = B.events.filter(e => { const k = (e.time || '') + '|' + String(e.title || '').trim(); if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((a, b) => (hm2m(a.time) ?? -1) - (hm2m(b.time) ?? -1));
  B.todos.sort((a, b) => (a.done - b.done) || ((a.due || '9999') < (b.due || '9999') ? -1 : (a.due || '9999') > (b.due || '9999') ? 1 : 0));
}
// 브리핑을 날짜별로 이 기기에 보관 (16단계 보관함에서 써요) + 어제와 비교해 ✨새로 생긴 것
const BKEY = 'ddalgi.briefs';
const briefStore = () => { try { return JSON.parse(localStorage.getItem(BKEY) || '{}'); } catch (e) { return {}; } };
function markNew(B) {
  const st = briefStore(), prev = Object.keys(st).filter(d => d < ymd()).sort().pop(), old = prev ? new Set(st[prev].keys) : null;
  if (B.isSample) { B.todos[2].isNew = true; return; }
  [...B.events, ...B.todos].forEach(x => x.isNew = !!old && !old.has(x.key));
}
function saveBrief(B) {
  if (!B.real) return;
  const st = briefStore();
  st[ymd()] = { keys: [...B.events, ...B.todos].map(x => x.key), sum: briefSum(B), events: B.events.map(e => [e.time, e.title]), todos: B.todos.map(x => [x.title, x.due, !!x.done]), at: Date.now() };
  Object.keys(st).sort().slice(0, -30).forEach(k => delete st[k]); // 30일치만
  try { localStorage.setItem(BKEY, JSON.stringify(st)); } catch (e) {}
  window.VSync?.soon();
}
const openTodos = B => B.todos.filter(x => !x.done);
const nextEvent = B => B.events.find(e => (hm2m(e.time) ?? -1) > nowM());
function briefSum(B) {
  const op = openTodos(B), urgent = op.filter(x => x.due && dDiff(x.due) <= 0).length, rep = B.mail?.cnt?.reply || 0;
  if (!B.events.length && !op.length && !rep) return '오늘은 챙길 게 없어요. 여유로운 하루예요 🍓';
  const parts = [B.events.length ? `일정 ${B.events.length}개` : '', op.length ? `할 일 ${op.length}개${urgent ? `(오늘까지 ${urgent}개)` : ''}` : '', rep ? `답장할 메일 ${rep}통` : ''].filter(Boolean);
  const w = parts.join(', '), h = w.replace(/[^가-힣]/g, ''), c = h.charCodeAt(h.length - 1) - 0xAC00;
  return `오늘은 ${w}${c % 28 ? '이' : '가'} 있어요.`; // 받침 있으면 이, 없으면 가
}
function briefInner(B) {
  B.lines = []; const L = x => B.lines.push(x) - 1;
  const now = nowM(), op = openTodos(B), doneN = B.todos.length - op.length, pct = B.todos.length ? Math.round(doneN / B.todos.length * 100) : 0;
  const nx = nextEvent(B);
  const evs = B.events.map(e => {
    const s = hm2m(e.time), en = hm2m(e.end) ?? (s != null ? s + 60 : null);
    let tag = '', cls = '';
    if (s == null) tag = '<span class="tag">하루 종일</span>';
    else if (en <= now) cls = 'past';
    else if (s <= now) tag = '<span class="tag red">지금</span>';
    else if (e === nx) tag = `<span class="tag">다음 · ${leftTxt(s - now)} 뒤</span>`;
    return `<div class="li ${cls}" data-bl="${L({ type: 'event', x: e })}"><span class="t">${esc(e.time || '종일')}</span><span class="tx">${esc(e.title)}${e.isNew ? ' ✨' : ''}</span>${tag}</div>`;
  }).join('');
  const dTag = x => !x.due ? '' : `<span class="tag ${dDiff(x.due) <= 0 ? 'red' : ''}">${dueTxt(x.due)}</span>`;
  const MAX = B.showAll ? 99 : 6;
  const tds = B.todos.slice(0, MAX).map(x => { const i = L({ type: 'todo', x });
    return `<div class="li td ${x.done ? 'done' : ''}${x === B.popNow ? ' now' : ''}" data-bl="${i}"><button class="ck" data-ck="${i}" aria-label="${x.done ? '다시 할 일로' : '끝냄'}">${ic('check', 13, 3.4)}</button><span class="tx">${x.src === 'cool' ? '📨 ' : ''}${esc(x.title)}${x.isNew ? ' ✨' : ''}</span>${x.done ? '' : dTag(x)}</div>`; }).join('')
    + (B.todos.length > MAX ? `<button class="more" data-bf="all">그 밖에 ${B.todos.length - MAX}개 더 보기 ⌄</button>` : B.showAll && B.todos.length > 6 ? '<button class="more" data-bf="all">접기 ⌃</button>' : '');
  const M = B.mail, cnt = M?.cnt || {};
  const pills = Object.keys(MAILCAT).filter(k => cnt[k]).map(k => `<span class="mp">${MAILCAT[k]} ${cnt[k]}</span>`).join('');
  const mails = [...(M?.reply || []).slice(0, 3).map(m => ({ ...m, k: 'reply' })), ...(M?.todo || []).slice(0, 2).map(m => ({ ...m, k: 'todo' }))]
    .map(m => `<div class="li" data-bl="${L({ type: 'mail', x: m })}"><span class="tx">${m.k === 'reply' ? '✍️' : '✅'} ${esc(m.s)}</span>${m.due ? dTag(m) : `<span class="from">${esc(m.f)}</span>`}</div>`).join('');
  const mailSec = (M || B.unread) ? `<div class="sec"><div class="sec-t">✉️ 메일${B.unread ? ` <small>안 읽은 ${B.unread}통</small>` : ''}</div>${pills ? `<div class="mps">${pills}</div>` : ''}${mails}${M?.at ? `<div class="muted" style="padding-top:3px">${agoTxt(M.at)} 나눠 둔 거예요</div>` : ''}</div>` : '';
  const W = B.wx;
  const wx = W ? `<div class="bf-wx">${WXT(W.code)}${W.name ? ` · ${esc(W.name)}` : ''} · 지금 ${W.now}° (${W.lo}°~${W.hi}°)${W.pop != null ? ` · 비 ${W.pop}%` : ''}${W.pop >= 50 ? ' <b>☂️ 우산 챙겨요</b>' : W.lo <= -5 ? ' <b>🧣 많이 추워요</b>' : ''}</div>` : '';
  const warn = B.errors?.length ? `<div class="muted" style="color:var(--berry)">⚠️ ${esc(B.errors.join(', '))}을(를) 못 읽었어요</div>` : '';
  const t = new Date();
  return `<div class="bf-h"><div><b>${md()}</b><small>딸기 브리핑${B.isSample ? ' · 예시' : ''} · ${p2(t.getHours())}:${p2(t.getMinutes())} 기준${B.google ? ' · 구글 포함' : ''}</small></div>
      ${B.todos.length ? `<div class="ring" style="--p:${pct}%" title="오늘 할 일 ${doneN}/${B.todos.length}"><span>${doneN}/${B.todos.length}</span></div>` : ''}</div>
    ${wx}<div class="bf-sum">${briefSum(B)}</div>${warn}
    <div class="sec"><div class="sec-t">📅 오늘 일정</div>${evs || '<div class="muted">오늘 일정이 없어요</div>'}</div>
    <div class="sec"><div class="sec-t">✅ 남은 일 <small>눌러서 체크</small></div>${tds || '<div class="muted">남은 일이 없어요 🎉</div>'}</div>
    ${mailSec}
    <div class="bf-act"><button class="chip press" data-bf="say">🔊 들려줘</button><button class="chip press" data-bf="re">🔄 새로 보기</button></div>`;
}
const agoTxt = iso => { const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 60 ? `${Math.max(1, m)}분 전에` : m < 1440 ? `${Math.round(m / 60)}시간 전에` : `${Math.round(m / 1440)}일 전에`; };
// 소리로 들려줄 글 (10:40 → 10시 40분)
const sayTime = t => { const m = hm2m(t); return m == null ? '' : `${Math.floor(m / 60)}시${m % 60 ? ' ' + m % 60 + '분' : ''}`; };
function briefSpeech(B) {
  const W = B.wx, nx = nextEvent(B), op = openTodos(B);
  return [`${md()} 딸기 브리핑이에요.`, W ? `날씨는 ${WXT(W.code).replace(/^\S+\s/, '')}, 최고 ${W.hi}도, 최저 ${W.lo}도예요.${W.pop >= 50 ? ' 우산을 챙기세요.' : ''}` : '',
    briefSum(B).replace(/[🍓🎉]/g, ''), nx ? `다음 일정은 ${sayTime(nx.time)}, ${nx.title}이에요.` : '',
    op.length ? `먼저 할 일은 ${op.slice(0, 2).map(x => x.title).join(', 그리고 ')}이에요.` : ''].filter(Boolean).join(' ');
}
// 카드 누르기: 체크 · 줄 → 대화 · 들려줘 · 새로 보기
function wireBrief(card, B) {
  const redraw = () => { card.innerHTML = briefInner(B); };
  card.onclick = async e => {
    const ck = e.target.closest('[data-ck]'), bl = e.target.closest('[data-bl]'), bf = e.target.closest('[data-bf]');
    if (ck) { e.stopPropagation(); await toggleTodo(B, B.lines[+ck.dataset.ck].x, redraw); return; }
    if (bf?.dataset.bf === 'all') { B.showAll = !B.showAll; redraw(); return; }
    if (bf?.dataset.bf === 'say') { buzz(); if (!sayAloud(briefSpeech(B))) toast('이 브라우저는 읽어 주기가 없어요'); return; }
    if (bf?.dataset.bf === 're') {
      buzz(); card.classList.add('reload'); const tok = token;
      const nb = B.isSample ? SAMPLE() : await loadBrief(); if (tok !== token) return;
      Object.keys(B).forEach(k => delete B[k]); Object.assign(B, nb); markNew(B); redraw(); saveBrief(B); card.classList.remove('reload');
      if (B.real) addGoogle(B).then(g => { if (g && tok === token) { markNew(B); redraw(); saveBrief(B); } });
      toast('지금 기준으로 다시 모았어요'); return;
    }
    if (bl) talkAbout(B, B.lines[+bl.dataset.bl], redraw);
  };
}
// 📦 다시 연 대화의 브리핑 카드 살리기 (v0.28.5)
// 저장된 대화는 글자만 남아 단추가 안 눌려요 → 오늘 카드는 지금 자료로 다시 그려 단추를 잇고, 지난 날 카드는 누르면 까닭을 알려 줘요.
const oldBrief = card => { card.removeAttribute('id'); card.onclick = () => toast('지난 날 브리핑이라 여기서는 체크할 수 없어요'); };
function reviveBriefs(root) {
  root.querySelectorAll('.brief').forEach(card => {
    card.classList.remove('live', 'reload'); card.removeAttribute('id'); // 저장할 때 남은 표시는 지워요
    if (card.querySelector('.bf-h b')?.textContent !== md()) { oldBrief(card); return; }
    card.id = 'briefCard';
    const wake = async () => {
      card.classList.add('reload');
      const B = await loadBrief().catch(() => null);
      card.classList.remove('reload');
      if (!B?.real || B.errors.length) { // 못 읽었으면 옛 카드를 그대로 두고, 누르면 다시 해 봐요
        card.onclick = () => { toast('⚠️ 브리핑을 다시 읽는 중이에요. 잠시 뒤 눌러 주세요'); wake(); };
        return;
      }
      const draw = () => { markNew(B); card.innerHTML = briefInner(B); saveBrief(B); };
      draw(); card.classList.add('live'); wireBrief(card, B);
      if (card.isConnected && !awayFromEnd) main().scrollTop = main().scrollHeight; // 카드 높이가 바뀌어도 맨 아래 그대로
      addGoogle(B).then(g => { if (g) draw(); });
    };
    wake();
  });
}
// 자료 한 줄에서 몇 칸만 바꾸기: 카드가 기억하는 옛 내용이 아니라 서버의 지금 내용을 읽어서 그 위에 바꿔요 (v0.38.0)
// change = 바꿀 칸들, 또는 지금 내용을 받아 바꿀 칸들을 돌려주는 함수
async function itemPatch(kind, id, change) {
  try {
    await window.Store?.push?.(); // 📋 오늘 탭에서 방금 고친 것이 아직 안 올라갔으면 먼저 올려요
    const r = await sb.from('ai_items').select('data,deleted').eq('id', id).maybeSingle();
    if (r.error) return { error: r.error };
    if (!r.data || r.data.deleted) return { error: new Error('gone'), gone: true };
    const data = { ...r.data.data, ...(typeof change === 'function' ? change(r.data.data) : change) };
    const { error } = await sb.from('ai_items').upsert({ id, kind, data, deleted: false, user_id: user.id });
    return { error, data };
  } catch (e) { return { error: e }; }
}
// 서버 설정(ai_profile.settings) 몇 칸만 바꾸기. 읽지 못하면 절대 저장하지 않아요(빈 설정으로 덮으면 키·학교가 다 지워져요) (v0.38.0)
async function profEdit(change, hint) {
  const { data, error } = await sb.from('ai_profile').select('settings').maybeSingle(); if (error) throw error;
  const st = data?.settings || {}, next = { ...st, ...change(st) };
  const h = typeof hint === 'function' ? hint(st) : hint; if (h) actHint(h);
  const r = data ? await sb.from('ai_profile').update({ settings: next }).eq('user_id', user.id) : await sb.from('ai_profile').upsert({ user_id: user.id, settings: next });
  if (r.error) throw r.error;
  return next;
}
// 할 일 체크 → 서버(ai_items) / 쿨메신저(ai_cool)에도 그대로
async function toggleTodo(B, x, redraw) {
  const was = !!x.done; x.done = !was;
  B.popNow = x; redraw(); B.popNow = null; // 카드를 통째로 다시 그려도 방금 누른 칸만 움직이게
  if (x.done) { setState('happy'); buzz('ok'); later(() => setState(''), 1200); } else buzz();
  if (!B.real) { toast(x.done ? '끝! 🎉 (둘러보기라 저장은 안 해요)' : '다시 할 일로 돌렸어요'); return true; }
  let error = null, gone = false;
  try {
    if (x.src === 'todo') { const r = await itemPatch('todo', x.id, { done: x.done, doneAt: x.done ? ymd() : '' }); error = r.error; gone = !!r.gone; if (!error) x.raw = r.data; }
    else ({ error } = await sb.from('ai_cool').update({ done: x.done, done_src: 'app' }).eq('id', x.id));
  } catch (e) { error = e; }
  if (error) { x.done = was; redraw(); toast(gone ? '이미 지운 할 일이에요' : '⚠️ 저장하지 못했어요. 인터넷을 확인해 주세요'); return false; }
  saveBrief(B); toast(x.done ? (x.src === 'cool' ? '끝! 쿨메신저 비서에도 체크했어요 ✔️' : '끝! 체크했어요 ✔️') : '다시 할 일로 돌렸어요'); return true;
}
// 마감 미루기 (내일로)
async function postpone(B, list, redraw) {
  const to = addD(ymd(), 1); let fail = 0;
  for (const x of list) {
    if (!B.real) { x.due = to; continue; }
    let error = null;
    try {
      if (x.src === 'todo') { const r = await itemPatch('todo', x.id, { due: to }); error = r.error; if (!error) x.raw = r.data; }
      else ({ error } = await sb.from('ai_cool').update({ due: to }).eq('id', x.id));
    } catch (e) { error = e; }
    if (error) fail++; else x.due = to;
  }
  tidyBrief(B); redraw(); saveBrief(B); return fail;
}
// 버튼이 달린 칩 (누르면 내 말로 남기고 할 일을 해요)
function actChips(list) {
  const c = addEl(`<div class="chips pop">${list.map(([t], i) => `<button class="chip" data-i="${i}">${t}</button>`).join('')}</div>`);
  c.onclick = async e => {
    const b = e.target.closest('[data-i]'); if (!b) return;
    const tok = token, fn = list[+b.dataset.i][1]; c.remove(); add('me', esc(b.textContent));
    if (fn) await fn(tok); else await botSays(tok, '알겠어요 🍓', { think: 400 });
  };
  return c;
}
// 25단계: 🌐 맡기기 단추 — 일이 끝나도 다시 나와요(한 줄만)
function brMenu() {
  if (curScreen !== 3) return;
  main()?.querySelectorAll('.chips.brmenu').forEach(x => x.remove());
  actChips([['👀 가격 지켜보기', async t => watchForm(t)]])?.classList.add('brmenu');
  scrollDown();
}
// H4: 🧭 둘러보기는 탭 대신 대화 화면 위 한 줄 카드로 (누르면 화면 5)
async function sugBar(tok) {
  const b = $('#sugbar'); if (!b) return;
  let n = 5;
  if (!DEMO) { if (!await whoAmI()) return; const list = await findSuggestions().catch(() => null); if (tok !== token || !list?.length) return; n = list.length; }
  b.innerHTML = `${ic('compass', 18)}<span>맡겨 볼 만한 일 <b>${n}</b>개</span><small>보기 ›</small>`; b.hidden = false; b.classList.add('pop');
  b.onclick = () => { buzz(); show(5, { back: 1 }); };
}
// 딸기가 먼저 제안 (피클처럼 "해 드릴까요?")
async function suggest(tok, B) {
  const redraw = () => { const c = $('#briefCard'); if (c) c.innerHTML = briefInner(B); };
  const op = openTodos(B), over = op.filter(x => x.due && dDiff(x.due) < 0), rep = B.mail?.reply || [], nx = nextEvent(B);
  if (over.length) {
    if (!await botSays(tok, `마감이 지난 할 일이 ${over.length}개 있어요. 내일로 미뤄 둘까요?`)) return;
    actChips([['📆 내일로 미뤄 줘', async t => { const f = await postpone(B, over, redraw); await botSays(t, f ? `⚠️ ${f}개는 못 미뤘어요` : '내일로 미뤘어요 ✔️'); }], ['괜찮아', null]]);
  } else if (rep.length) {
    if (!await botSays(tok, `답장할 메일이 ${B.mail.cnt?.reply || rep.length}통 있어요. 같이 볼까요?`)) return;
    actChips([['응, 보여 줘', async t => { await botSays(t, rep.map(m => `✍️ <b>${esc(m.s)}</b><br><span class="muted">${esc(m.f)}${m.due ? ' · ' + dueTxt(m.due) + '까지' : ''}</span>`).join('<br>') + '<br>📋 오늘 → 📬 메일에서 눌러 보면 답장 초안을 쓸 수 있어요.'); actChips([['📬 메일 보기', async () => { show(9, { tab: 'mail' }); }]]); }], ['나중에', null]]);
  } else if (op.length) {
    await botSays(tok, `오늘은 「${esc(op[0].title)}」부터 하면 좋겠어요. 끝나면 카드에서 체크해 주세요 ✔️`);
  } else if (nx) {
    await botSays(tok, `다음 일정은 ${esc(nx.time)} 「${esc(nx.title)}」이에요. ${leftTxt(hm2m(nx.time) - nowM())} 남았어요.`);
  } else await botSays(tok, '오늘 할 일을 다 끝냈어요! 수고했어요 🎉', { state: 'happy' });
}
// 카드 줄을 누르면 그 일로 대화가 이어져요
async function talkAbout(B, it, redraw) {
  const tok = token, x = it.x; buzz();
  if (it.type === 'event') {
    add('me', `「${esc(x.title)}」 일정 알려 줘`);
    const s = hm2m(x.time), left = s != null && s > nowM() ? `<br>⏰ ${leftTxt(s - nowM())} 뒤에 시작해요` : '';
    await botSays(tok, `📅 <b>${esc(x.title)}</b><br>${x.time ? esc(x.time) + (x.end ? '~' + esc(x.end) : '') : '하루 종일'}${x.loc ? ' · 📍 ' + esc(x.loc) : ''}<br><span class="muted">${esc(x.label)} 캘린더</span>${left}`);
  } else if (it.type === 'todo') {
    add('me', `「${esc(x.title)}」 어떻게 돼?`);
    const where = x.src === 'cool' ? `📨 쿨메신저${x.from ? ' · ' + esc(x.from) : ''}` : '✅ 내 할 일';
    if (!await botSays(tok, `<b>${esc(x.title)}</b><br>${x.due ? `마감 ${esc(x.due.slice(5).replace('-', '/'))} (${dueTxt(x.due)})` : '마감 없음'}${x.done ? ' · 끝냈어요 ✔️' : ''}<br><span class="muted">${where}</span>`)) return;
    actChips(x.done ? [['↩️ 다시 할 일로', async t => { await toggleTodo(B, x, redraw); }]]
      : [['✔️ 끝냈어요', async t => { if (await toggleTodo(B, x, redraw)) await botSays(t, '수고했어요! 🎉', { state: 'happy', think: 400 }); }],
         ['📆 내일로 미루기', async t => { const f = await postpone(B, [x], redraw); await botSays(t, f ? '⚠️ 미루지 못했어요' : '내일로 미뤘어요 ✔️', { think: 400 }); }]]);
  } else if (it.type === 'mail') {
    add('me', `「${esc(x.s)}」 메일 알려 줘`);
    if (!await botSays(tok, `✉️ <b>${esc(x.s)}</b><br>보낸 사람: ${esc(x.f || '?')}${x.due ? `<br>⏰ ${dueTxt(x.due)}까지` : ''}<br><span class="muted">${x.k === 'reply' ? '답장이 필요한 메일' : '할 일이 들어 있는 메일'}이에요. 본문은 📋 오늘 탭 → ✉️ 메일에서 볼 수 있어요.</span>`)) return;
    actChips([['📬 메일 보기', async () => { show(9, { tab: 'mail' }); }]]);
  }
}

// ───────── 11단계 쇼핑과 주문 ─────────
// 딸기는 돈을 쓰지 않아요: 목록 고르기 → 장바구니(이 기기) → 승인 카드 → 쇼핑몰에서 내가 결제 → 「다 주문했어요」 → 주문 완료 카드.
// 모두 무료: 쇼핑몰 검색 주소만 열어 줘요. 값은 내가 적은 걸 기억해 두고, 다음에 달라지면 알려 줘요.
const SHOPS = {
  coupang: { name: '쿠팡', days: 1, find: q => `https://www.coupang.com/np/search?q=${encodeURIComponent(q)}`, track: 'https://mc.coupang.com/ssr/desktop/order/list' },
  naver: { name: '네이버 쇼핑', days: 2, find: q => `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(q)}`, track: 'https://pay.naver.com/pc/history' },
};
// 물건 이름 → 그림(상품 사진 대신, 무료라서)
const EMO = [[/색연필|연필|샤프|볼펜|펜$|네임펜/, '✏️'], [/공책|노트|수첩|스케치북|종합장/, '📒'], [/크레파스|크레용|사인펜|물감|마커|파스넷/, '🖍️'], [/풀|본드/, '🧴'], [/테이프/, '🩹'],
  [/가위|칼|커터/, '✂️'], [/지우개/, '🧽'], [/자$|줄자/, '📏'], [/색종이|도화지|복사지|A4|종이|색지/, '📄'], [/물티슈|휴지|티슈|키친타월/, '🧻'], [/우유|두유/, '🥛'], [/계란|달걀|메추리알/, '🥚'],
  [/빵|식빵/, '🍞'], [/사과|딸기|귤|바나나|과일/, '🍎'], [/쌀/, '🍚'], [/세제|비누|샴푸|소독/, '🧼'], [/건전지|배터리/, '🔋'], [/파일|클리어/, '📁'], [/스티커|도장/, '⭐'], [/마스크/, '😷'],
  [/생수|^물$/, '💧'], [/라면/, '🍜'], [/커피|녹차/, '☕'], [/과자|간식|사탕|초콜릿/, '🍪'], [/양말|옷|장갑|모자/, '🧦'], [/약|밴드/, '💊']];
const TINT = ['#fff0f3', '#fff8e1', '#eef7ff', '#effaf1', '#f5f0ff'];
const emo = n => (EMO.find(([r]) => r.test(n)) || [0, '🛍️'])[1];
// 품절일 때 대신할 것 2~3개
const ALT = [[/물풀|딱풀|^풀/, ['딱풀', '물풀', '양면테이프']], [/색연필/, ['사인펜', '크레파스', '파스넷']], [/연필/, ['샤프', '삼각 연필', '색연필']], [/공책|노트/, ['줄 공책', '스프링 노트', '종합장']],
  [/물티슈/, ['각티슈', '키친타월']], [/휴지/, ['물티슈', '키친타월', '각티슈']], [/우유/, ['멸균 우유', '두유']], [/계란|달걀/, ['구운 계란', '메추리알']], [/크레파스/, ['색연필', '사인펜', '파스넷']],
  [/지우개/, ['미술 지우개', '점보 지우개']], [/가위/, ['안전 가위', '어린이 가위']], [/테이프/, ['종이 테이프', '박스 테이프', '양면테이프']], [/색종이/, ['양면 색종이', 'A4 색지']], [/스케치북/, ['도화지', '드로잉북']],
  [/복사지|A4/, ['A4 복사지 소포장', 'B4 복사지']]];
const altOf = n => (ALT.find(([r]) => r.test(n))?.[1] || [`${n} 다른 상표`, `${n} 묶음`, `${n} 대용량`]).filter(a => a !== n).slice(0, 3);
const won = n => n.toLocaleString('ko-KR') + '원';
const josa = (n, a, b) => { const c = n.charCodeAt(n.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? a : b; };
const store = (k, d) => { if (SEC_KEYS?.includes(k) && k in SEC) return SEC[k]; try { const raw = localStorage.getItem(k) || 'null'; return raw.startsWith('enc:') ? d : JSON.parse(raw) ?? d; } catch (e) { return d; } };
const keep = (k, v) => { if (SEC_KEYS?.includes(k) && SECK) { SEC[k] = v; secWrite(k, v).catch(() => {}); return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }; // 🔐 배송지는 잠가서 (22단계)
// 기억해 두는 것: 값(ddalgi.prices), 배송지·메시지·쇼핑몰(ddalgi.ship), 주문 기록(ddalgi.orders → 16단계 보관함)
const priceKey = n => n.replace(/\s+/g, '');

// "살 것: 우유, 계란, 휴지" · "물풀이랑 가위 사야 해" → ['우유','계란','휴지']
const SHOPWORD = /살\s?것|사야|사\s?와|사\s?줘|사기$|사\s?놓|구입|구매|주문해|주문할|장보기|장\s?봐|준비물|떨어졌|다\s?썼/;
function parseList(t) {
  let s = String(t).replace(/^.*?(살\s?것|준비물|장보기|장 볼 것|구입할\s?것|주문할\s?것)\s*(목록|은|는)?\s*[:：]?/, '');
  s = s.replace(/(을|를)?\s*(좀\s*)?(사야\s*(해|돼|겠다|함|지)?|사\s*와\s*(줘)?|사\s*줘|사\s*놓기|사기|주문해\s*(줘|야\s*해)?|구입|구매|떨어졌(어|네)?|다\s*썼(어|네)?)\s*[.!~?]*\s*$/, '');
  return [...new Set(s.split(/\s*[,，、·\n\/]\s*|(?<=[가-힣0-9])(?:이랑|랑|하고)\s+|\s+(?:하고|그리고|및)\s+/)
    .map(x => x.replace(/^[-*•\d.)\s]+(?=\D)/, '').replace(/(을|를|도|만)$/, '').trim()).filter(x => x && x.length <= 20))].slice(0, 12);
}
// AI 비서 메모·할 일에서 살 것 목록 찾기 (읽기만)
async function findLists() {
  if (sb && !user) { try { user = (await sb.auth.getSession()).data?.session?.user || null; } catch (e) {} }
  if (!sb || !user) return [];
  const out = [];
  try {
    const { data, error } = await sb.from('ai_items').select('id,kind,data').in('kind', ['memo', 'todo']).eq('deleted', false);
    if (error) throw error;
    for (const r of data || []) {
      const x = r.data || {}, text = r.kind === 'memo' ? x.text : x.title;
      if (!text || x.done || x.kind === 'remember' || x.shopOrder || !SHOPWORD.test(text)) continue;
      const items = parseList(text); if (items.length) out.push({ from: r.kind === 'memo' ? '🧠 메모' : '✅ 할 일', text, items });
    }
  } catch (e) { return null; }
  return out.sort((a, b) => b.items.length - a.items.length);
}
const thumbsHtml = list => `<div class="thumbs">${list.slice(0, 4).map((n, i) => `<div class="thumb" style="background:${TINT[i % 5]}">${emo(n)}${i === 3 && list.length > 4 ? `<span class="more">+${list.length - 3}</span>` : ''}</div>`).join('')}</div>`;
const arrive = shop => { const d = new Date(); d.setDate(d.getDate() + SHOPS[shop].days); if (d.getDay() === 0) d.setDate(d.getDate() + 1); return d; };
// 버튼 여러 개 중 하나 누르기를 기다려요 (자동 재생일 땐 auto 버튼을 저절로)
function pick(card, tok, auto) {
  return new Promise(res => {
    card.addEventListener('click', function f(e) { const b = e.target.closest('[data-go]'); if (!b) return; card.removeEventListener('click', f); res(tok === token ? b.dataset.go : false); });
    const a = card.querySelector(`[data-go="${auto}"]`); if (a) waitPress(a, tok);
  });
}

async function shopFlow(tok, L) {
  const prices = store('ddalgi.prices', {}), ship = store('ddalgi.ship', { addr: '', msg: '', shop: 'coupang' });
  if (!SHOPS[ship.shop]) ship.shop = 'coupang';
  let items = L.items.map(n => ({ n, on: true, p: prices[priceKey(n)] ?? L.prices?.[n] ?? null, old: prices[priceKey(n)] ?? null }));
  const ask = L.sample ? `살 것 목록을 아직 못 찾았어요. 예시로 보여 드릴게요 🍓<br><span class="muted">「우유, 계란, 휴지 사야 해」처럼 말하거나, 기억·할 일에 「살 것: …」을 적어 두면 거기서 찾아요.</span>`
    : `${L.from}에서 살 것 ${items.length}개를 찾았어요.<br><span class="muted">「${esc(L.text.length > 40 ? L.text.slice(0, 40) + '…' : L.text)}」</span><br>모자란 것만 골라서 주문할까요?`;
  if (!await botSays(tok, ask, { think: 700 })) return;
  // ① 모자란 것 고르기 + 쇼핑몰
  const card = addCard(`<div class="card shop"></div>`);
  const drawPick = () => card.innerHTML = `<div class="cart-h">🛒 모자란 것만 남겨 주세요</div>
    <div class="pk-list">${items.map((x, i) => `<label class="pk ${x.on ? '' : 'off'}"><input type="checkbox" data-i="${i}" ${x.on ? 'checked' : ''}><span class="pe">${emo(x.n)}</span><span class="pn">${esc(x.n)}</span>${x.on ? '' : '<small>있어요</small>'}</label>`).join('')}</div>
    <div class="mall-h">어디서 살까요?</div><div class="mall">${Object.entries(SHOPS).map(([k, s]) => `<button class="mchip ${k === ship.shop ? 'on' : ''}" data-shop="${k}">${s.name}</button>`).join('')}</div>
    <div class="btns"><button class="btn white" data-go="no">그만둘래요</button><button class="btn berry" data-go="go">${items.filter(x => x.on).length}개 담기</button></div>`;
  drawPick(); scrollDown();
  card.onchange = e => { const i = e.target.dataset.i; if (i == null) return; items[i].on = e.target.checked; buzz(); drawPick(); };
  card.onclick = e => { const k = e.target.closest('[data-shop]')?.dataset.shop; if (!k) return; ship.shop = k; keep('ddalgi.ship', ship); buzz(); drawPick(); };
  for (;;) {
    const r = await pick(card, tok, 'go'); if (!r) return;
    if (r === 'no') { card.onchange = card.onclick = null; card.classList.add('faded'); await botSays(tok, '알겠어요. 필요할 때 다시 말해 주세요 🍓', { think: 400 }); return; }
    if (items.some(x => x.on)) break;
    toast('살 것을 하나는 남겨 주세요');
  }
  card.onchange = card.onclick = null;
  items = items.filter(x => x.on);
  // ② 장바구니에 담는 중 (사진이 하나씩 쌓여요)
  setState('work');
  card.innerHTML = `<div class="cart-h"><span class="spin"></span>장바구니에 담는 중 <b id="cartN" style="margin-left:auto;color:var(--berry)">0/${items.length}</b></div><div class="thumbs" id="th"></div>`;
  for (let i = 0; i < items.length; i++) {
    await sleep(380); if (tok !== token) return;
    $('#cartN').textContent = `${i + 1}/${items.length}`;
    if (i < 4) $('#th').insertAdjacentHTML('beforeend', `<div class="thumb pop" style="background:${TINT[i % 5]}">${emo(items[i].n)}</div>`);
    else { $('#th .thumb:last-child .more')?.remove(); $('#th .thumb:last-child').insertAdjacentHTML('beforeend', `<span class="more pop">+${i - 2}</span>`); }
  }
  await sleep(450); if (tok !== token) return; setState('');
  // ③ 결제 직전 승인 카드
  const names = () => items.map(x => x.n);
  const total = () => items.reduce((s, x) => s + (x.p || 0), 0), unknown = () => items.filter(x => x.p == null).length;
  const totalHtml = () => `<b>${won(total())}</b>${unknown() ? `<small class="muted tot-note">값 모르는 것 ${unknown()}개 빼고</small>` : ''}`;
  const drawOk = () => {
    const d = arrive(ship.shop);
    card.innerHTML = `<div class="ord-h">🔒 <b>주문 전에 확인해 주세요</b></div>${thumbsHtml(names())}
      <div class="it-list">${items.map((x, i) => `<div class="it"><span class="pe">${emo(x.n)}</span><span class="pn">${esc(x.n)}${x.old != null && x.p != null && x.p !== x.old ? ` <span class="tag red">${x.p > x.old ? '▲' : '▼'} 값 바뀜</span>` : ''}</span>
        <input class="pr" inputmode="numeric" placeholder="값" aria-label="${esc(x.n)} 값" data-i="${i}" value="${x.p ?? ''}"><button class="so" data-so="${i}" title="품절이면 눌러요">품절</button></div>`).join('')}</div>
      <div class="kv ed" data-ed="addr"><span>배송지</span><b>${ship.addr ? esc(ship.addr) : '<i class="need">눌러서 적기</i>'}</b></div>
      <div class="kv ed" data-ed="msg"><span>배송 메시지</span><b>${ship.msg ? esc(ship.msg) : '<i class="muted">없음 · 눌러서 적기</i>'}</b></div>
      <div class="kv"><span>쇼핑몰</span><b>${SHOPS[ship.shop].name}</b></div>
      <div class="kv"><span>품목</span><b>${items.length}개</b></div>
      <div class="kv"><span>도착 예정</span><b>${d.getMonth() + 1}월 ${d.getDate()}일쯤</b></div>
      <div class="kv total"><span>총 금액</span><span class="tot">${totalHtml()}</span></div>
      <div class="btns"><button class="btn white" data-go="no">다시 고를래요</button><button class="btn berry" data-go="ok">승인하고 주문</button></div>`;
  };
  main().appendChild(card); drawOk(); card.classList.remove('card-in'); void card.offsetWidth; card.classList.add('card-in'); scrollDown();
  if (!await botSays(tok, `결제 직전이라 멈췄어요 ✋ 값을 적으면 총 금액을 계산해요.${items.some(x => x.old != null) ? ' 지난번 값은 미리 넣어 뒀어요.' : ''}`, { think: 500 })) return;
  // 값 적기 (적으면 기억해 두고, 지난번과 다르면 알려요)
  card.addEventListener('change', async e => {
    const i = e.target.dataset.i; if (i == null || !e.target.classList.contains('pr')) return;
    const x = items[i], v = parseInt(String(e.target.value).replace(/[^\d]/g, ''), 10);
    x.p = Number.isFinite(v) && v > 0 ? v : null;
    if (x.p != null) { prices[priceKey(x.n)] = x.p; keep('ddalgi.prices', prices); }
    drawOk();
    if (x.old != null && x.p != null && x.p !== x.old) await botSays(token, `⚠️ 「${esc(x.n)}」 값이 지난번 ${won(x.old)}에서 <b>${won(x.p)}</b>${josa(won(x.p), '으로', '로')} ${x.p > x.old ? '올랐어요' : '내렸어요'}. 그래도 살까요? 아니면 대신할 것도 있어요.`, { think: 400 })
      && actChips([['그대로 살게', null], ...altOf(x.n).map(a => [`🔁 ${a}`, async t => swap(t, x, a)])]);
  });
  const input2kv = async key => {
    const el = card.querySelector(`[data-ed="${key}"] b`); if (!el || el.querySelector('input')) return;
    el.innerHTML = `<input class="kvin" value="${esc(ship[key] || '')}" placeholder="${key === 'addr' ? '예: 우리학교 3학년 2반 교실' : '예: 교무실 앞에 놓아 주세요'}">`;
    const inp = el.querySelector('input'); inp.focus();
    const done = () => { ship[key] = inp.value.trim(); keep('ddalgi.ship', ship); drawOk(); };
    inp.onblur = done; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) inp.blur(); };
  };
  const swap = async (t, x, a) => { x.n = a; x.p = prices[priceKey(a)] ?? null; x.old = x.p; drawOk(); await botSays(t, `「${esc(a)}」${josa(a, '으로', '로')} 바꿔 담았어요 🔁`, { think: 400 }); };
  card.addEventListener('click', async e => {
    const ed = e.target.closest('[data-ed]')?.dataset.ed; if (ed) return input2kv(ed);
    const so = e.target.closest('[data-so]')?.dataset.so; if (so == null) return;
    const x = items[so], t = token; buzz();
    items.splice(+so, 1); drawOk();
    if (await botSays(t, `「${esc(x.n)}」${josa(x.n, '이', '가')} 품절이라 빼 뒀어요. 대신 이걸 담을까요?`, { think: 400 }))
      actChips([...altOf(x.n).map(a => [`🔁 ${a}`, async t2 => { items.push({ n: a, on: true, p: prices[priceKey(a)] ?? null, old: prices[priceKey(a)] ?? null }); drawOk(); await botSays(t2, `「${esc(a)}」${josa(a, '을', '를')} 대신 담았어요 🛒`, { think: 400 }); }]), ['빼고 주문할게', null]]);
  });
  for (;;) {
    const r = await pick(card, tok, 'ok'); if (!r) return;
    if (r === 'no') { card.classList.add('faded'); return shopFlow(tok, { ...L, items: [...new Set([...L.items, ...names()])] }); }
    if (!items.length) { toast('담은 게 없어요'); continue; }
    if (!ship.addr && !DEMO) { toast('📦 배송지를 먼저 적어 주세요'); input2kv('addr'); continue; }
    if (!await guard({ title: `${SHOPS[ship.shop].name}에서 주문하기`, rows: [['품목', names().join(', ')], ['총 금액', total() ? won(total()) + (unknown() ? ` (값 모르는 것 ${unknown()}개 빼고)` : '') : '아직 몰라요'], ['배송지', ship.addr || '-']], warn: '결제는 딸기가 하지 않아요. 승인하면 쇼핑몰 링크가 열리고, 결제는 직접 해요.' })) continue; // 🛡️ 22단계
    break;
  }
  // ④ 결제는 쇼핑몰에서 내가 (딸기는 돈을 쓰지 않아요)
  const S = SHOPS[ship.shop], when = arrive(ship.shop); main().appendChild(card);
  card.innerHTML = `<div class="ord-h">🧾 <b>${S.name}에서 결제해 주세요</b></div>
    <div class="it-list">${items.map(x => `<a class="it link" href="${S.find(x.n)}" target="_blank" rel="noopener"><span class="pe">${emo(x.n)}</span><span class="pn">${esc(x.n)}</span><span class="go">찾기 ↗</span></a>`).join('')}</div>
    <div class="kv"><span>배송지</span><b>${esc(ship.addr || '-')}</b></div>${ship.msg ? `<div class="kv"><span>배송 메시지</span><b>${esc(ship.msg)}</b></div>` : ''}
    <div class="kv total"><span>총 금액</span><span class="tot">${totalHtml()}</span></div>
    <div class="btns"><button class="btn white" data-go="no">그만둘래요</button><button class="btn berry" data-go="paid">다 주문했어요</button></div>`;
  scrollDown();
  if (!await botSays(tok, `딸기는 돈을 쓰지 않아요 🔒 하나씩 눌러 ${S.name}에서 담고 결제한 뒤 「다 주문했어요」를 눌러 주세요.`, { think: 500 })) return;
  if (await pick(card, tok, 'paid') !== 'paid') { if (tok === token) { card.classList.add('faded'); await botSays(tok, '주문을 그만뒀어요. 목록은 그대로 둘게요 🍓', { think: 400 }); } return; }
  // ⑤ 주문 완료 카드 + 기록 + AI 비서 할 일(도착 확인)
  const order = { id: 'o' + Date.now().toString(36), at: new Date().toISOString(), shop: ship.shop, items: items.map(x => ({ n: x.n, p: x.p })), total: total(), unknown: unknown(), arrive: ymd(when), addr: ship.addr, msg: ship.msg, status: 'ordered', todo: '', convo: convoId() };
  if (user && !DEMO) {
    const id = 't' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
    const data = { id, title: `📦 ${S.name} 주문 도착 확인 (${items[0].n}${items.length > 1 ? ` 외 ${items.length - 1}개` : ''})`, due: order.arrive, made: ymd(), done: false, shopOrder: order.id, shop: ship.shop, items: items.map(x => x.n), orderedAt: order.at };
    try { const { error } = await sb.from('ai_items').upsert({ id, kind: 'todo', data, deleted: false, user_id: user.id }); if (!error) order.todo = id; } catch (e) {}
  }
  const orders = store('ddalgi.orders', []); orders.unshift(order); keep('ddalgi.orders', orders.slice(0, 100)); window.VSync?.soon();
  const drawDone = () => card.innerHTML = `<div class="ord-h"><span class="ok">${ic('check', 16, 3)}</span><b>주문 완료!</b></div>${thumbsHtml(names())}
    <div class="kv"><span>쇼핑몰</span><b>${S.name}</b></div><div class="kv"><span>품목</span><b>${items.length}개</b></div>
    <div class="kv"><span>도착 예정</span><b>${when.getMonth() + 1}월 ${when.getDate()}일쯤</b></div>
    <div class="kv total"><span>총 금액</span><span class="tot">${totalHtml()}</span></div>
    <div class="btns"><button class="btn white" data-act2="cancel">취소하기</button><button class="btn berry" data-act2="track">배송 조회</button></div>`;
  main().appendChild(card); drawDone(); card.classList.remove('card-in'); void card.offsetWidth; card.classList.add('card-in'); scrollDown();
  setState('happy'); buzz('ok');
  card.onclick = async e => {
    const a = e.target.closest('[data-act2]')?.dataset.act2; if (!a) return; buzz();
    if (a === 'track') { window.open(S.track, '_blank', 'noopener'); return; }
    const t = token; card.onclick = null;
    const os = store('ddalgi.orders', []), o = os.find(y => y.id === order.id); if (o) { o.status = 'canceled'; keep('ddalgi.orders', os); window.VSync?.soon(); }
    if (order.todo) { try { await sb.from('ai_items').update({ deleted: true }).eq('id', order.todo); } catch (e) {} }
    card.querySelector('.ord-h').innerHTML = '<b>🚫 주문 취소로 적어 뒀어요</b>'; card.querySelector('.btns').remove(); card.classList.add('faded');
    await botSays(t, `쇼핑몰 주문도 꼭 취소해 주세요. 주문 내역을 열어 드릴게요.`, { think: 400 }) && actChips([[`🧾 ${S.name} 주문 내역`, async () => { window.open(S.track, '_blank', 'noopener'); }]]);
  };
  await sleep(700); if (tok !== token) return;
  await botSays(tok, `주문 기록했어요! ${when.getMonth() + 1}월 ${when.getDate()}일쯤 ${ship.addr ? esc(ship.addr) + josa(ship.addr, '으로', '로') + ' ' : ''}와요 📦${order.todo ? '<br><span class="muted">할 일에 「도착 확인」도 넣었어요.</span>' : ''}`, { state: 'happy', think: 600 });
}

// 📦 도착 확인 저절로 체크 (v0.7.0)
// 어디서 찾나: ① 캘린더 다리 앱이 보낸 폰 알림(문자·알림톡·쿠팡/네이버 팝업, ai_items kind=delivery)
//             ② AI 비서에 연결한 지메일에서 "배송 완료" 메일 (ai-google mail_search, 읽기만)
// 맞추기: 쇼핑몰 이름이나 산 물건 이름이 들어 있으면 그 주문. 아무것도 안 맞아도 열린 주문이 하나뿐이면 그 주문.
const DELIV_RE = /배송\s*(이\s*)?완료|배달\s*(이\s*)?완료|도착\s*완료|(문\s*앞|문앞|현관|경비실|택배함|무인함)에\s*(두었|놓았|보관|배송)|배송을\s*완료|배달을\s*완료/;
const SHOP_RE = { coupang: /쿠팡|coupang|로켓배송/i, naver: /네이버|naver|스마트스토어/i };
const DELIV_MAIL_Q = 'newer_than:14d (배송완료 OR "배송 완료" OR 배달완료 OR "배달 완료" OR "배송이 완료" OR "배달이 완료")';
let delivChecked = 0;
async function checkDeliveries() {
  if (DEMO || !sb || !user || Date.now() - delivChecked < 5 * 60e3) return [];
  delivChecked = Date.now();
  const { data: rows, error } = await sb.from('ai_items').select('id,kind,data').in('kind', ['todo', 'delivery']).eq('deleted', false);
  if (error || !rows) return [];
  const open = rows.filter(r => r.kind === 'todo' && r.data?.shopOrder && !r.data.done);
  if (!open.length) return [];
  const since = open.map(r => r.data.orderedAt || r.data.made + 'T00:00:00').sort()[0];
  const notes = rows.filter(r => r.kind === 'delivery' && !r.data?.used && (r.data?.at || '') >= since)
    .map(r => ({ id: r.id, at: r.data.at, from: `📱 ${r.data.app || '폰 알림'}`, text: `${r.data.app || ''} ${r.data.pkg || ''} ${r.data.title || ''} ${r.data.text || ''}` }));
  try { // 지메일 (연결 안 돼 있으면 그냥 건너뛰어요)
    const call = sb.functions.invoke('ai-google', { body: { action: 'mail_search', q: DELIV_MAIL_Q, max: 10 } });
    const { data } = await Promise.race([call, sleep(12000).then(() => ({}))]);
    for (const m of data?.mails || []) if (m.date >= since && DELIV_RE.test(`${m.subject} ${m.snippet}`)) notes.push({ id: 'mail:' + m.id, at: m.date, from: `✉️ 메일 (${(m.from || '').replace(/<.*>/, '').replace(/"/g, '').trim() || '보낸 사람 모름'})`, text: `${m.from} ${m.subject} ${m.snippet}` });
  } catch (e) {}
  const usedMail = store('ddalgi.delivMail', []);
  const found = [];
  for (const n of notes.sort((a, b) => a.at.localeCompare(b.at))) {
    if (usedMail.includes(n.id) || !DELIV_RE.test(n.text)) continue;
    const left = open.filter(r => !found.some(f => f.todo.id === r.id) && n.at >= (r.data.orderedAt || r.data.made + 'T00:00:00'));
    const hit = left.find(r => (r.data.items || []).some(it => n.text.includes(it.replace(/\s*\d+\s*\S*$/, ''))))
      || left.find(r => SHOP_RE[r.data.shop]?.test(n.text))
      || (left.length === 1 && !Object.entries(SHOP_RE).some(([k, re]) => k !== left[0].data.shop && re.test(n.text)) ? left[0] : null);
    if (hit) found.push({ todo: hit, note: n });
  }
  // 찾은 것: 할 일 체크 + 그 알림은 다시 안 쓰게 표시
  const ok = [];
  for (const f of found) {
    const data = { ...f.todo.data, done: true, doneAt: ymd(), doneBy: 'ddalgi-delivery', delivNote: f.note.from };
    const { error: e1 } = await sb.from('ai_items').upsert({ id: f.todo.id, kind: 'todo', data, deleted: false, user_id: user.id });
    if (e1) continue;
    f.todo.data = data; ok.push(f);
    if (f.note.id.startsWith('mail:')) usedMail.push(f.note.id);
    else { const r = rows.find(x => x.id === f.note.id); await sb.from('ai_items').update({ data: { ...r.data, used: f.todo.id } }).eq('id', f.note.id); }
    const os = store('ddalgi.orders', []), o = os.find(y => y.id === data.shopOrder); if (o) { o.status = 'delivered'; o.deliveredAt = f.note.at; keep('ddalgi.orders', os); window.VSync?.soon(); }
  }
  keep('ddalgi.delivMail', usedMail.slice(-100));
  // 30일 지난 폰 배송 알림은 정리
  const old = rows.filter(r => r.kind === 'delivery' && (r.data?.at || '') < new Date(Date.now() - 30 * 864e5).toISOString()).map(r => r.id);
  if (old.length) sb.from('ai_items').update({ deleted: true }).in('id', old).then(() => {}, () => {});
  return ok;
}
// 찾은 게 있으면 딸기가 말해 줘요 (잘못 체크했으면 되돌리기)
async function tellDeliveries(tok) {
  const ok = await checkDeliveries().catch(() => []); if (!ok.length || tok !== token) return;
  setState('happy');
  if (!await botSays(tok, `📦 ${ok.map(f => `<b>${esc(f.todo.data.title.replace(/^📦\s*/, '').replace(' 주문 도착 확인', ''))}</b> — ${esc(f.note.from)}에서 「배송 완료」를 찾았어요`).join('<br>')}<br>도착 확인을 체크했어요 ✔️`, { state: 'happy' })) return;
  actChips([['👍 고마워', null], ['↩️ 아직 안 왔어', async t => {
    for (const f of ok) await itemPatch('todo', f.todo.id, { done: false, doneAt: '', doneBy: '' });
    await botSays(t, '되돌렸어요. 도착하면 다시 알려 드릴게요 🍓', { think: 400 });
  }]]);
}

// ───────── 12단계 딸기의 브라우저 ─────────
// 🖥️ PC 일꾼에게 가격·빈자리 지켜보기를 맡기고(ai_tasks), 일꾼이 올리는 화면·상태를 보여 줘요.
// ❌ 예약 맡기기·버스표는 뺐어요(사용자 결정 2026-12-14). 코레일·SRT는 지켜보기도 안 해요.
const BOOK_BLOCK = /(letskorail|korail)\.com|srail\.(kr|or\.kr)/i;
const TST = { queued: '⏳ 기다리는 중', running: '▶️ 하는 중', need_ok: '✋ 허락 필요', done: '✅ 끝', failed: '❌ 못 했어요', stopped: '⏹️ 멈춤' };
const LIVE = ['queued', 'running', 'need_ok'];
const okDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const dayLabel = s => { const d = new Date(s + 'T00:00:00'); return `${d.getMonth() + 1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`; };
const hostOf = u => { try { return new URL(u).host.replace(/^www\./, ''); } catch (e) { return ''; } };
async function whoAmI() { if (sb && !user) { try { user = (await sb.auth.getSession()).data?.session?.user || null; } catch (e) {} } return !!(sb && user); }
async function workerState() {
  try { const { data } = await sb.from('ai_workers').select('name,last_seen').order('last_seen', { ascending: false }).limit(1); const w = data?.[0]; return w ? { name: w.name, on: Date.now() - new Date(w.last_seen) < 90000 } : null; }
  catch (e) { return null; }
}
async function addTaskRow(kind, title, spec) {
  const { data, error } = await sb.from('ai_tasks').insert({ user_id: user.id, kind, title: String(title).slice(0, 80), spec }).select().single();
  if (error) throw new Error(error.message); linkTask(data.id); return data;
}

// 👀 가격·빈자리 지켜보기 (일꾼의 지켜보기: 글자가 나오면 폰 알림)
async function watchForm(tok) {
  const card = addCard(`<div class="card bf"><div class="cart-h">👀 가격 지켜보기</div>
    <label class="fl">지켜볼 페이지 주소<input name="url" inputmode="url" placeholder="https://…"></label>
    <label class="fl">이 글자가 나오면 알려 주기<input name="text" placeholder="예: 29,000원 · 특가 · 예약가능"></label>
    <small class="muted">원하는 가격이나 "특가" 같은 글자가 화면에 나오면 폰으로 먼저 알려 줘요. 5분마다 12시간 동안 봐요.</small>
    <div class="btns"><button class="btn white" data-go="no">그만두기</button><button class="btn berry" data-go="ok">지켜봐 줘</button></div></div>`);
  for (;;) {
    const r = await pick(card, tok, 'ok'); if (!r) return;
    if (r === 'no') { card.classList.add('faded'); return; }
    const url = card.querySelector('[name=url]').value.trim(), text = card.querySelector('[name=text]').value.trim();
    if (!/^https?:\/\/\S+$/i.test(url) || !text) { toast('주소(https://…)와 찾을 글자를 넣어 주세요'); continue; }
    if (BOOK_BLOCK.test(url)) { toast('🚫 코레일·SRT는 자동 프로그램을 금지해서 지켜볼 수 없어요'); continue; }
    try { const t = await addTaskRow('watch', `${text} 나오면 알림`, { url, text, mode: 'appear', every: 300, hours: 12, from: 'ddalgi' }); card.remove(); add('me', `👀 「${esc(text)}」 나오면 알려 줘`); await botSays(tok, '지켜볼게요! 나오면 폰으로 먼저 알려 드릴게요 🔔', { state: 'happy' }); watchTask(tok, t); }
    catch (e) { toast('⚠️ ' + e.message); continue; }
    return;
  }
}

const elapsed = iso => { const s = Math.max(0, Math.round((Date.now() - new Date(iso)) / 1000)); return s >= 3600 ? `${Math.floor(s / 3600)}:${p2(Math.floor(s / 60) % 60)}:${p2(s % 60)}` : `${Math.floor(s / 60)}:${p2(s % 60)}`; };
function brInner(t) {
  const s = t.spec || {}, live = LIVE.includes(t.status), need = t.status === 'need_ok';
  const head = `<div class="br-h">${bot({ size: 22 })}${esc(LOOK.name || '딸기')}의 브라우저<span class="tag ${need ? 'red' : ''}" style="margin-left:auto">${TST[t.status] || t.status}</span></div>`;
  return `${head}
    <div class="br-s">${live ? '<span class="live"></span>' : ''}<span class="brMsg">${esc((need ? '✋ ' + (t.need?.action || '허락이 필요해요') : t.step) || (t.status === 'queued' ? 'PC 일꾼을 기다리는 중...' : '...'))}</span>${live ? ` · <span class="brT">${elapsed(t.created_at)}</span>` : ''}</div>
    <div class="mini shot" data-big="1"><div class="mini-url">🔒 ${esc(hostOf(s.url || t.result?.url || '') || 'PC 일꾼')}</div>${t.shot ? `<img src="${t.shot}" alt="일꾼이 보는 화면">` : `<div class="shot-wait">${t.status === 'queued' ? '🖥️ PC 일꾼이 창을 열면 여기에 보여요' : '화면을 받는 중...'}</div>`}</div>
    ${t.result?.summary && t.status !== 'done' ? `<div class="muted">📋 ${esc(t.result.summary)}</div>` : ''}
    <div class="btns">${need ? `<button class="btn white" data-ans="no">안 함</button><button class="btn berry" data-ans="yes">허락</button>`
      : live ? `<button class="btn white" data-stop="1">멈추기</button><button class="btn ink" data-big="1">${ic('globe', 18)}&nbsp;브라우저 열기</button>`
      : `<button class="btn ink" data-big="1">${ic('globe', 18)}&nbsp;화면 크게 보기</button>`}</div>`;
}
// 크게 열기: 일꾼 화면을 크게 + 이 기기에서 그 페이지 열기
function openBig(t) {
  $('.big-scrim')?.remove();
  const u = t.result?.url || t.spec?.url || '';
  phone.insertAdjacentHTML('beforeend', `<div class="big-scrim"><div class="big-box">${t.shot ? `<img src="${t.shot}" alt="일꾼이 보는 화면">` : '<div class="shot-wait">아직 화면이 없어요</div>'}
    <div class="muted" style="color:#fff">🖥️ PC 일꾼 창에서 직접 이어서 할 수 있어요. 로그인·본인 인증은 거기서 해 주세요.</div>
    <div class="btns">${u ? `<a class="btn berry" href="${esc(u)}" target="_blank" rel="noopener" style="display:grid;place-items:center;text-decoration:none">이 기기에서 열기 ↗</a>` : ''}<button class="btn white" data-close="1">닫기</button></div></div></div>`);
  $('.big-scrim').onclick = e => { if (e.target.dataset.close || e.target.classList.contains('big-scrim')) $('.big-scrim').remove(); };
}
// 맡긴 일 하나를 카드로 따라가요 (3초마다 새로 받아요)
function watchTask(tok, t0) {
  let t = t0, lastShot = t.shot, lastStatus = t.status, saidNeed = '';
  const card = addCard(`<div class="card brw" data-tid="${t.id}">${brInner(t)}</div>`);
  const draw = () => { card.innerHTML = brInner(t); };
  card.onclick = async e => {
    if (e.target.closest('[data-big]')) return openBig(t);
    const ans = e.target.closest('[data-ans]')?.dataset.ans, stop = e.target.closest('[data-stop]');
    if (!ans && !stop) return; buzz();
    if (ans === 'yes' && !await guard({ title: `「${t.title}」 이어서 하기 허락`, rows: [['일꾼이 물은 것', t.need?.action || t.step || '-']], warn: '허락하면 PC 일꾼이 확정·결제 단계까지 진행할 수 있어요.' })) return; // 🛡️
    const patch = ans ? { answer: ans, status: 'running', need: null } : { status: 'stopped', step: '딸기에서 멈췄어요' };
    const { error } = await sb.from('ai_tasks').update(patch).eq('id', t.id);
    if (error) return toast('⚠️ 보내지 못했어요');
    Object.assign(t, patch); draw();
    toast(ans === 'yes' ? '✅ 허락했어요. 일꾼이 이어서 해요' : ans ? '🚫 하지 말라고 했어요' : '⏹️ 멈추라고 했어요');
  };
  if (!LIVE.includes(t.status)) return card;
  setState('work');
  every(() => { const el = card.querySelector('.brT'); if (el && LIVE.includes(t.status)) el.textContent = elapsed(t.created_at); }, 1000);
  let busy = false;
  every(async () => {
    if (busy || tok !== token) return; busy = true;
    try {
      const { data } = await sb.from('ai_tasks').select('*').eq('id', t.id).maybeSingle();
      if (!data || tok !== token) return;
      const changed = data.status !== lastStatus || data.shot !== lastShot || data.step !== t.step;
      t = data; if (!changed) return;
      draw();
      if (data.shot !== lastShot) { const m = card.querySelector('.mini.shot'); m?.insertAdjacentHTML('beforeend', '<span class="ripple" style="left:50%;top:50%"></span>'); } // 새 화면이 오면 톡
      lastShot = data.shot;
      if (data.status !== lastStatus) {
        lastStatus = data.status; main().appendChild(card); scrollDown(); // 새 소식이 있으면 카드를 아래로
        if (data.status === 'need_ok' && saidNeed !== data.need?.action) {
          saidNeed = data.need?.action; buzz('need'); setState('talk');
          await botSays(tok, /로그인|인증/.test(data.need?.action || '') ? `🔐 로그인이 필요해요. ${esc(data.need.action)}` : `✋ 여기서 멈췄어요: <b>${esc(data.need?.action || '')}</b><br><span class="muted">${esc(data.need?.why || '')}</span><br>카드에서 [허락] 또는 [안 함]을 눌러 주세요.`, { think: 300 });
        } else if (data.status === 'done') {
          setState('happy'); buzz('ok');
          if (data.kind === 'watch') await botSays(tok, `🔔 ${esc(data.result?.summary || '찾던 게 나왔어요!')}`, { state: 'happy' });
          else await botSays(tok, `✅ 다 했어요 · ${esc(data.result?.summary || data.title || '')}`, { state: 'happy' });
        } else if (data.status === 'failed') { setState(''); await botSays(tok, `😢 ${esc(data.step || '못 했어요')}`, { think: 300 }); }
        else if (data.status === 'stopped') { setState(''); await botSays(tok, '⏹️ 멈췄어요.', { think: 300 }); }
        else if (data.status === 'running') setState('work');
        if (['done', 'failed', 'stopped'].includes(data.status) && tok === token) brMenu();
      }
    } catch (e) {} finally { busy = false; }
  }, 3000);
  return card;
}

// ───────── 14단계 앱과 서비스 연결 ─────────
// 연결은 AI 비서가 이미 해 둔 것을 그대로 읽어요(새로 서버를 고치지 않아요).
//  구글: ai-google list(계정·허락 범위) · 쿨메신저: ai_workers.info.cool · 폰 캘린더·배송 알림: ai_phone_cal / ai_items(delivery)
//  PC 일꾼(가격·빈자리 지켜보기): ai_workers · 네이버·쿠팡 쇼핑: 연결 없이 링크로
const APK_URL = 'https://github.com/berryst41/toy-store/releases/download/calendar-bridge/calendar-bridge.apk';
const WORKER_URL = 'https://github.com/berryst41/toy-store/tree/main/AI%EB%94%B8%EA%B8%B0/pc-%EC%9D%BC%EA%BE%BC';
const CATS = ['전체', '학교', '쇼핑', '금융', '정부', '업무'];
// 서비스 목록: 표시(첫 글자+색), 이름, 한 줄, 분류, 읽는 것, 대신하는 것, 연결하는 법
const SVC = [
  { k: 'gcal', mark: 'G', color: '#e0263f', name: '구글 캘린더', line: '일정 보기·넣기·고치기', cat: '업무', reads: '연결한 구글 계정의 캘린더 일정', does: '내가 [허락]한 일정 넣기·지우기', how: 'ai' },
  { k: 'gmail', mark: 'M', color: '#ff5a6e', name: '지메일', line: '메일 요약·배송 완료 찾기·답장 초안', cat: '업무', reads: '받은 편지함 제목·앞부분(요약·배송 완료 찾기)', does: '허락하면 답장 보내기·라벨 정리', how: 'ai' },
  { k: 'gdrive', mark: 'D', color: '#f59f00', name: '구글 드라이브·문서', line: '파일 찾기·새 문서 만들기', cat: '업무', reads: '드라이브 파일 이름·내용(찾을 때만)', does: '새 문서·시트 줄 더하기', how: 'ai' },
  { k: 'gtask', mark: '✓', color: '#4c6ef5', name: '구글 할 일', line: '할 일 가져오기·체크', cat: '업무', reads: '구글 할 일 목록', does: '할 일 넣기·끝 체크', how: 'ai' },
  { k: 'cool', mark: '쿨', color: '#5b4fd6', name: '쿨메신저', line: '학교 할 일 가져오기·체크', cat: '학교', reads: '쿨메신저 비서의 할 일·일정(학교 PC가 가져와요)', does: '체크하면 쿨메신저 비서에도 체크', how: 'worker' },
  { k: 'phone', mark: '폰', color: '#2f9e44', name: '폰 캘린더 (캘린더 다리)', line: '삼성 캘린더 일정 넣기 · 📦 배송 완료 알림', cat: '업무', reads: '폰의 모든 캘린더 일정, "배송 완료" 알림만', does: '내가 [허락]한 일정 넣기·고치기·지우기', how: 'apk' },
  { k: 'pc', mark: 'PC', color: '#495057', name: 'PC 일꾼', line: '딸기의 브라우저 — 가격·빈자리 지켜보기', cat: '업무', reads: 'PC 창에서 연 지켜볼 페이지 화면', does: '찾는 글자가 나오면 폰으로 알림', how: 'pc' },
  { k: 'naver', mark: 'N', color: '#03c75a', name: '네이버 쇼핑', line: '살 것 찾아 주기·배송 완료 확인', cat: '쇼핑', reads: '없음 (검색 링크만 열어요)', does: '장바구니·결제는 내가 직접', how: 'free' },
  { k: 'coupang', mark: 'C', color: '#e52528', name: '쿠팡', line: '살 것 찾아 주기·배송 완료 확인', cat: '쇼핑', reads: '없음 (검색 링크만 열어요)', does: '장바구니·결제는 내가 직접', how: 'free' },
  { k: 'neis', mark: '나', color: '#0ea5e9', name: '나이스', line: '아직 못 해요', cat: '학교', how: 'no', why: '학교 업무 시스템은 보안 때문에 딸기가 들어갈 수 없어요. 출결은 🏫 학교 탭에서 적어 둘 수 있어요.' },
  { k: 'gov', mark: '24', color: '#1e3a8a', name: '정부24', line: '아직 못 해요', cat: '정부', how: 'no', why: '공동인증서·본인 인증이 필요해서 딸기가 대신할 수 없어요.' },
  { k: 'card', mark: '카', color: '#f08c00', name: '카드·은행', line: '아직 못 해요', cat: '금융', how: 'no', why: '돈과 관련된 곳은 안전을 위해 연결하지 않아요.' },
];
const ago = iso => { if (!iso) return ''; const m = Math.round((Date.now() - new Date(iso)) / 6e4); return m < 2 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`; };
const dayOf = iso => { const d = new Date(iso); return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일`; };
// 지금 연결 상태 읽기 → { k: { on, sub, since, warn, acct } }
async function loadConn() {
  const S = {}; if (!await whoAmI()) return null;
  const [g, wk, ph, dl] = await Promise.allSettled([
    Promise.race([sb.functions.invoke('ai-google', { body: { action: 'list' } }), sleep(12000).then(() => ({ error: 'timeout' }))]),
    sb.from('ai_workers').select('name,last_seen,info').order('last_seen', { ascending: false }).limit(5),
    sb.from('ai_phone_cal').select('device,name,synced_at,app_version').order('synced_at', { ascending: false }).limit(3),
    sb.from('ai_items').select('data').eq('kind', 'delivery').eq('deleted', false).limit(50),
  ]);
  const val = r => r.status === 'fulfilled' && !r.value.error ? r.value.data : null;
  // 구글
  const accts = val(g)?.accounts;
  if (!accts) S._gerr = true;
  const gl = accts || [], has = f => gl.filter(f), nm = a => a.label || a.email;
  const put = (k, list, extra = '') => { S[k] = list.length ? { on: true, sub: list.map(nm).join(', ') + extra, accts: list } : { on: false }; };
  put('gcal', gl); put('gmail', has(a => a.level === 'mail_read' || a.level === 'mail_send'));
  put('gdrive', has(a => a.caps?.drive || a.caps?.make)); put('gtask', has(a => a.caps?.tasks));
  // PC 일꾼 · 쿨메신저
  const ws = val(wk) || [], live = w => w && Date.now() - new Date(w.last_seen) < 90000;
  const pc = ws[0], cw = ws.find(w => w.info?.cool);
  S.pc = pc ? { on: true, live: live(pc), sub: `${pc.name} · ${live(pc) ? '🟢 켜짐' : `⚪ 꺼짐 (${ago(pc.last_seen)})`}`, last: pc.last_seen, warn: Date.now() - new Date(pc.last_seen) > 3 * 864e5 } : { on: false };
  const ca = cw?.info?.cool?.at;
  S.cool = cw ? { on: true, sub: `${cw.name}에서 ${ca ? ago(ca) + ' 가져옴' : '가져와요'}`, last: ca || cw.last_seen, warn: ca && Date.now() - new Date(ca) > 2 * 864e5 } : { on: false };
  // 폰
  const p = (val(ph) || [])[0], d = (val(dl) || []).map(r => r.data).filter(x => x?.at).sort((a, b) => b.at.localeCompare(a.at))[0];
  S.phone = p ? { on: true, sub: `${p.name || '내 폰'} · ${ago(p.synced_at)} 보냄${p.app_version ? ' · v' + p.app_version : ''}${d ? ' · 📦 ' + ago(d.at) : ''}`, last: p.synced_at, warn: Date.now() - new Date(p.synced_at) > 864e5 } : { on: false };
  S.naver = S.coupang = { on: true, free: true, sub: '연결 없이 바로 써요' };
  return S;
}
// 끊긴 것(오래 소식이 없는 것) 모으기 → 대화창 알림용
function connProblems(S) {
  if (!S) return [];
  const out = [];
  if (S._gerr) out.push(['구글', '구글 계정 정보를 못 읽었어요']);
  if (S.phone?.warn) out.push(['폰 캘린더', `폰 캘린더 소식이 ${ago(S.phone.last)}에 마지막이에요`]);
  if (S.cool?.warn) out.push(['쿨메신저', `쿨메신저를 ${ago(S.cool.last)}에 마지막으로 가져왔어요`]);
  if (S.pc?.warn) out.push(['PC 일꾼', `PC 일꾼이 ${ago(S.pc.last)}부터 꺼져 있어요`]);
  return out;
}
// 브리핑에서 하루 한 번: 끊긴 게 있으면 알려 주고 다시 연결 단추
async function tellConn(tok) {
  if (DEMO) return; const key = 'ddalgi.connWarn', today = ymd();
  if (store(key, '') === today) return;
  const S = await loadConn().catch(() => null); if (!S || tok !== token) return;
  const pb = connProblems(S); if (!pb.length) return;
  keep(key, today);
  if (!await botSays(tok, `🔌 연결이 끊긴 것 같아요<br>${pb.map(([, t]) => '· ' + esc(t)).join('<br>')}`)) return;
  actChips([['🔗 다시 연결하기', async () => { history.replaceState(null, '', '?s=4'); show(4); }], ['나중에', null]]);
}
// 아래에서 올라오는 쪽지(시트)
function sheet(html) {
  $('.sh-scrim')?.remove();
  phone.insertAdjacentHTML('beforeend', `<div class="sh-scrim"><div class="csheet pop">${html}</div></div>`);
  const sc = $('.sh-scrim'); sc.onclick = e => { if (e.target === sc || e.target.closest('[data-close]')) sc.remove(); };
  return sc.querySelector('.csheet');
}
const howTxt = { ai: ['🙋 나 → 🛠️ 설정 → 🔗 구글 계정에서 연결해요.', '🔗 구글 계정 열기', '?s=8'], apk: ['폰에 캘린더 다리 앱을 깔고 딸기와 같은 계정으로 로그인해요.', '⬇️ 캘린더 다리 받기', APK_URL],
  pc: ['학교 PC나 집 PC에 PC 일꾼을 깔고 켜 두면 돼요.', '🖥️ PC 일꾼 설치법', WORKER_URL], worker: ['학교 PC의 PC 일꾼이 쿨메신저 비서에서 가져와요. 학교 PC에서 일꾼을 켜 두세요.', '🖥️ PC 일꾼 설치법', WORKER_URL] };
function openSvc(s, st) {
  buzz();
  if (s.how === 'no') return sheet(`<div class="sh-h"><span class="logo" style="background:${s.color}">${s.mark}</span><b>${s.name}</b></div><p>${s.why}</p><div class="btns"><button class="btn white" data-close="1">알겠어요</button></div>`);
  const on = st?.on, h = howTxt[s.how];
  const el = sheet(`<div class="sh-h"><span class="logo" style="background:${s.color}">${s.mark}</span><b>${s.name}</b>${on ? `<span class="tag" style="margin-left:auto">${st.free ? '바로 써요' : '연결됨'}</span>` : ''}</div>
    ${on ? '' : `<p class="lead">🍓 연결하면 딸기가 이런 걸 해요</p>`}
    <div class="kv"><span>👀 읽는 것</span><b>${s.reads}</b></div>
    <div class="kv"><span>🤖 대신하는 것</span><b>${s.does}</b></div>
    ${on && st.sub ? `<div class="kv"><span>지금</span><b>${esc(st.sub)}</b></div>` : ''}
    ${on && st.last ? `<div class="kv"><span>마지막 소식</span><b>${dayOf(st.last)} (${ago(st.last)})</b></div>` : ''}
    ${s.need === 'pc' && !on ? '<p class="muted">먼저 PC 일꾼을 연결해야 해요.</p>' : ''}
    ${!on && h ? `<p class="muted">${h[0]}</p>` : ''}
    ${on && st.warn && h ? `<p class="muted" style="color:var(--berry)">⚠️ 오래 소식이 없어요. ${h[0]}</p>` : ''}
    ${on && st.accts?.length ? `<div class="mall-h" style="margin-top:8px">연결된 구글 계정</div>${st.accts.map(a => `<div class="it"><span class="pe">G</span><span class="pn">${esc(a.label || a.email)}<br><small class="muted">${esc(a.email)}</small></span><button class="so" data-cut="${esc(a.id)}">연결 끊기</button></div>`).join('')}` : ''}
    <div class="btns">${h && (!on || st.warn) ? `<a class="btn berry" href="${h[2]}"${h[2].startsWith('?') ? '' : ' target="_blank" rel="noopener"'} style="display:grid;place-items:center;text-decoration:none">${h[1]}</a>` : ''}
      ${on && !st.free && !st.accts ? `<button class="btn white" data-cutinfo="1">연결 끊기</button>` : ''}<button class="btn white" data-close="1">닫기</button></div>`);
  el.onclick = async e => {
    if (e.target.closest('[data-cutinfo]')) { el.querySelector('.btns').insertAdjacentHTML('beforebegin', `<p class="muted">${s.how === 'apk' ? '폰의 캘린더 다리 앱에서 로그아웃하거나 앱을 지우면 끊겨요.' : 'PC 일꾼 창을 닫고 「자동켜기-끄기」를 실행하면 끊겨요.'}</p>`); e.target.remove(); return; }
    const b = e.target.closest('[data-cut]'); if (!b) return;
    const who = b.closest('.it')?.querySelector('small')?.textContent || '';
    if (!await guard({ title: '구글 계정 연결 끊기', rows: [['계정', who]], warn: '이 계정의 일정·메일·드라이브를 못 읽게 돼요. 다시 연결은 🙋 나 → 🛠️ 설정 → 🔗 구글 계정에서 해요.', danger: true, ok: '꾹 눌러 끊기' })) return; // 🛡️
    b.textContent = '끊는 중...';
    try { const { data, error } = await sb.functions.invoke('ai-google', { body: { action: 'remove', id: b.dataset.cut } }); if (error || data?.error) throw new Error(data?.error || error.message); }
    catch (err) { toast('⚠️ 끊지 못했어요: ' + err.message); b.textContent = '연결 끊기'; return; }
    actLog(`🔌 구글 연결 끊음: ${who}`); $('.sh-scrim')?.remove(); toast('🔌 연결을 끊었어요'); show(4);
  };
}

// ───────── 15단계 둘러보기: 딸기가 먼저 찾은 「맡겨 볼 만한 일」 ─────────
// AI 비서 자료(할 일·쿨메신저·메일·일정·폰 캘린더)·딸기 주문·PC 일꾼 일·연결 상태를 보고 규칙으로 찾아요. AI는 안 써요(돈·한도 0).
// 옆으로 밀면 「관심 없어요」 → 그 제안은 7일 동안 안 보여요(ddalgi.nope).
const NOPE = 'ddalgi.nope';
const nopeOk = k => { const n = store(NOPE, {}); return !(n[k] && Date.now() - n[k] < 7 * 864e5); };
const DOCWORD = /보고서|계획서|안내문|가정통신문|공문|기안|결과서|협조문|통지|평가|의견|발표|자료/;
const PARTY = /생일|생신|기념일|결혼|돌잔치|환갑|칠순|모임|회식|송년|신년/;
async function upcoming(days = 14) { // 앞으로 며칠 일정 (AI 비서 + 폰 캘린더)
  const t = ymd(), end = addD(t, days), out = [];
  const [it, ph] = await Promise.allSettled([sb.from('ai_items').select('data').eq('kind', 'event').eq('deleted', false), sb.from('ai_phone_cal').select('calendars,events')]);
  for (const r of (it.value?.data || [])) { const x = r.data || {}; if (x.title && x.date > t && x.date <= end) out.push({ title: x.title, date: x.date, time: x.time || '' }); }
  for (const row of (ph.value?.data || [])) {
    const cals = new Map((row.calendars || []).map(c => [String(c.id), c]));
    for (const e of row.events || []) { const c = cals.get(String(e.cal)) || {}; if (c.visible !== false && e.title && e.date > t && e.date <= end) out.push({ title: e.title, date: e.date, time: e.all_day ? '' : e.time || '', cal: c.name }); }
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}
// 제안 만들기: { k(가리는 열쇠), emo, title, desc, watch, run(tok) }
async function findSuggestions() {
  const B = await loadBrief(), S = [];
  if (!B.real) return null;
  const t = ymd(), open = openTodos(B);
  const redraw = () => {};
  // ① 마감 지난 할 일
  const over = open.filter(x => x.due && dDiff(x.due) < 0 && !x.raw?.shopOrder); // 주문 도착 확인은 ⑥에서 따로
  if (over.length) S.push({ k: 'over:' + t, emo: '⏰', title: `마감이 지난 할 일이 ${over.length}개 있어요`, desc: over.slice(0, 3).map(x => `· ${x.title}`).join('\n') + '\n내일로 미뤄 둘까요?',
    run: async tok => { if (!await botSays(tok, `마감이 지난 할 일이에요.<br>${over.map(x => `· ${esc(x.title)} <span class="muted">(${dueTxt(x.due)})</span>`).join('<br>')}`)) return;
      actChips([['📆 모두 내일로', async t2 => { const f = await postpone(B, over, redraw); await botSays(t2, f ? `⚠️ ${f}개는 못 미뤘어요` : '내일로 미뤘어요 ✔️'); }], ['괜찮아', null]]); } });
  // ② 곧 마감인 글쓰기 일 (보고서·계획서·안내문…)
  for (const x of open.filter(x => x.due && dDiff(x.due) >= 0 && dDiff(x.due) <= 3 && DOCWORD.test(x.title)).slice(0, 2))
    S.push({ k: 'doc:' + x.key, emo: '📝', title: `「${x.title}」 ${dDiff(x.due) === 0 ? '마감이 오늘이에요' : dDiff(x.due) === 1 ? '마감이 내일이에요' : `마감까지 ${dDiff(x.due)}일 남았어요`}`, desc: `${x.src === 'cool' ? '쿨메신저에서 온 일이에요. ' : ''}초안을 써 둘까요?\n부탁할 말을 준비해 드릴게요.`,
      run: async tok => { const ask = `「${x.title}」 초안을 써 줘. 마감은 ${x.due}이야.`;
        if (!await botSays(tok, `딸기에게 이렇게 맡기면 돼요.<br><b>${esc(ask)}</b>`)) return;
        actChips([['✍️ 딸기에게 맡기기', async t2 => { add('me', esc(ask)); (window.agentReply || aiReply)(t2, ask); }], ['✔️ 이미 했어', async t2 => { if (await toggleTodo(B, x, redraw)) await botSays(t2, '수고했어요! 🎉', { state: 'happy', think: 400 }); }]]); } });
  // ③ 답장할 메일
  const rep = B.mail?.reply || [];
  if (rep.length) S.push({ k: 'reply:' + t, emo: '✍️', title: `답장할 메일이 ${B.mail.cnt?.reply || rep.length}통 있어요`, desc: rep.slice(0, 2).map(m => `· ${m.s} (${m.f})`).join('\n'),
    run: async tok => { if (!await botSays(tok, rep.map(m => `✍️ <b>${esc(m.s)}</b><br><span class="muted">${esc(m.f)}${m.due ? ' · ' + dueTxt(m.due) + '까지' : ''}</span>`).join('<br>') + '<br>📋 오늘 → 📬 메일에서 눌러 보면 답장 초안을 쓸 수 있어요.')) return;
      actChips([['📬 메일 보기', async () => { show(9, { tab: 'mail' }); }]]); } });
  const [up, lists, tasks, conn, orderTodos, att] = await Promise.all([
    upcoming().catch(() => []), findLists().catch(() => []),
    sb.from('ai_tasks').select('id,kind,title,status,spec,step,created_at').in('status', ['queued', 'running', 'need_ok']).then(r => r.data || [], () => []),
    loadConn().catch(() => null),
    sb.from('ai_items').select('id,data').eq('kind', 'todo').eq('deleted', false).then(r => (r.data || []).filter(x => x.data?.shopOrder && !x.data.done), () => []),
    attMissing().catch(() => []),
  ]);
  // ③-2 결석 서류가 아직인 학생 (AI 비서 학급 출결)
  if (att.length) S.push({ k: 'att:' + att.map(a => a.no + a.days[0]).join(','), emo: '🧾', title: `결석 서류 ${att.length}명이 아직이에요`, desc: att.slice(0, 3).map(a => `· ${a.name} ${a.days[0].slice(5).replace('-', '/')}${a.days.length > 1 ? ` 외 ${a.days.length - 1}일` : ''} ${a.trip ? `체험학습(${tripLeft(a).join('·') || '계획서·보고서'})` : a.k}`).join('\n'),
    run: async tok => {
      if (!await botSays(tok, `서류가 아직인 학생이에요.<br>${att.map(a => `· <b>${esc(a.name)}</b> ${a.days.map(d => d.slice(5).replace('-', '/')).join(', ')} ${esc(a.trip ? `교외체험학습 — ${tripLeft(a).join('·') || '계획서·보고서'} 아직` : a.k + (a.why ? ' · ' + a.why : ''))}`).join('<br>')}<br><span class="muted">받았으면 아래에서 눌러 주세요. 🏫 학교 탭 출결에도 바로 체크돼요.${att.some(a => a.trip) ? ' 체험학습은 기간 모든 날에 함께 체크돼요.' : ''}</span>`)) return;
      actChips([...att.slice(0, 4).flatMap(a => a.trip ? tripLeft(a).map(w => [`📄 ${a.name} ${w} 받음`, async t2 => { const f = await attMarkTrip(a, w === '계획서' ? 'plan' : 'report'); await botSays(t2, f ? '⚠️ 저장하지 못했어요' : `${esc(a.name)} 체험학습 ${w} 받음으로 체크했어요 ✔️ 🏫 학교 탭 출결에도 보여요.`, { think: 400 }); }])
        : [[`✔️ ${a.name} 서류 받음`, async t2 => { const f = await attMarkDoc(a); await botSays(t2, f ? '⚠️ 저장하지 못했어요' : `${esc(a.name)} 서류 받음으로 체크했어요 ✔️`, { think: 400 }); }]]),
        ['🏫 학급 출결 열기', async () => { window.goAtt ? goAtt() : show(10); }]]); // H5: 딸기 🏫 학교 탭 ✅ 출결로 바로
    } });
  // ⑤ 살 것 목록
  if (lists?.length) { const L = lists[0]; S.push({ k: 'shop:' + L.text, emo: '🛒', title: `살 것 ${L.items.length}개가 적혀 있어요`, desc: `${L.from}: ${L.items.slice(0, 4).join(', ')}${L.items.length > 4 ? ' …' : ''}\n모자란 것만 골라서 주문할까요?`, run: async tok => shopFlow(tok, L) }); }
  // ⑥ 도착 확인이 늦은 주문
  for (const r of orderTodos.filter(r => r.data.due && dDiff(r.data.due) < 0).slice(0, 2)) {
    const x = { key: 'i' + r.id, id: r.id, src: 'todo', title: r.data.title, due: r.data.due, raw: r.data, done: false };
    S.push({ k: 'late:' + r.id, emo: '📦', title: '도착 예정일이 지났어요', desc: `${r.data.title.replace(/^📦\s*/, '')}\n왔으면 체크하고, 아니면 배송을 확인해 봐요.`,
      run: async tok => { if (!await botSays(tok, `📦 ${esc(r.data.title.replace(/^📦\s*/, ''))}<br>도착 예정일(${dueTxt(r.data.due)})이 지났어요.`)) return;
        actChips([['✔️ 왔어', async t2 => { if (await toggleTodo({ real: true, todos: [x] }, x, redraw)) await botSays(t2, '도착 확인했어요 📦', { think: 400 }); }], ['🚚 배송 조회', async () => { window.open((SHOPS[r.data.shop] || SHOPS.coupang).track, '_blank'); }]]); } });
  }
  // ⑦ 지켜보는 중인 일 (노랑 태그)
  for (const w of tasks.slice(0, 3))
    S.push({ k: 'task:' + w.id, emo: w.spec?.bus ? '🚌' : w.kind === 'watch' ? '👀' : '📅', title: w.title || '맡긴 일', desc: `${w.status === 'need_ok' ? '✋ 허락을 기다려요' : w.step || 'PC 일꾼이 하고 있어요'}`, watch: true,
      run: async tok => { history.replaceState(null, '', '?s=3'); show(3); } });
  // ⑧ 끊긴 연결
  const pb = connProblems(conn);
  if (pb.length) S.push({ k: 'conn:' + t, emo: '🔌', title: `${pb.map(x => x[0]).join('·')} 연결을 확인해 주세요`, desc: pb.map(x => x[1]).join('\n'), run: async () => { history.replaceState(null, '', '?s=4'); show(4); } });
  // ⑨ 오늘 다음 일정 준비물
  const nx = nextEvent(B);
  if (nx) S.push({ k: 'next:' + nx.key, emo: '🗓️', title: `${nx.time} 「${nx.title}」`, desc: `${leftTxt(hm2m(nx.time) - nowM())} 남았어요${nx.loc ? ' · 📍 ' + nx.loc : ''}\n챙길 것이 있으면 할 일로 적어 둘까요?`,
    run: async tok => { await botSays(tok, `📅 <b>${esc(nx.title)}</b> ${esc(nx.time)}${nx.end ? '~' + esc(nx.end) : ''}${nx.loc ? '<br>📍 ' + esc(nx.loc) : ''}<br>챙길 것은 대화창에 「~ 사야 해」나 할 일로 적어 주세요.`); } });
  return S.filter(s => nopeOk(s.k));
}
// 🧾 결석 서류 챙기기 (v0.10.1): AI 비서 학급 출결(ai_items kind=class, id att_날짜, marks{번호:{k,why,memo,doc,plan,report,neis}})을 읽어요.
// 서류가 필요한 것: 사유가 '미인정'이 아닌 것. 체험학습은 계획서+보고서, 나머지는 서류 하나. (AI 비서 attDocOK와 같은 규칙)
const schoolYearFrom = () => { const d = ymd(); return (+d.slice(5, 7) >= 3 ? d.slice(0, 4) : String(+d.slice(0, 4) - 1)) + '-03-01'; };
const attTripV = v => /체험/.test(`${v.memo || ''} ${v.why || ''}`);
const attDocDone = v => v.why === '미인정' || (attTripV(v) ? !!(v.plan && v.report) : !!v.doc);
async function attMissing() {
  const { data, error } = await sb.from('ai_items').select('id,data').eq('kind', 'class').eq('deleted', false);
  if (error || !data) return [];
  const from = schoolYearFrom(), roster = data.find(r => r.id === 'cls_roster')?.data?.list || [];
  const nameOf = no => roster.find(s => String(s.no) === String(no))?.name || `${no}번`;
  const by = new Map(); // 학생마다 모아요
  for (const r of data) {
    const x = r.data || {}; if (x.t !== 'att' || !x.date || x.date < from) continue;
    for (const [no, v] of Object.entries(x.marks || {})) {
      if (!v?.k || attDocDone(v)) continue;
      const it = by.get(no) || { no, name: nameOf(no), days: [], trip: false, row: [] };
      it.days.push(x.date); it.trip = it.trip || attTripV(v); it.k = v.k; it.why = v.why || ''; it.row.push(r); by.set(no, it);
    }
  }
  return [...by.values()].map(s => ({ ...s, days: s.days.sort() })).sort((a, b) => a.days[0].localeCompare(b.days[0]));
}
// 받았다고 체크: 그 학생의 서류가 빠진 날 모두 doc=true (체험학습은 AI 비서에서 계획서·보고서 따로)
async function attMarkDoc(s) {
  let fail = 0;
  for (const r of s.row) {
    if (!r.data.marks?.[s.no]) continue;
    const { error, data } = await itemPatch('class', r.id, x => x.marks?.[s.no] ? { marks: { ...x.marks, [s.no]: { ...x.marks[s.no], doc: true } } } : {}); // 그 사이 다른 학생 출결을 고쳤어도 그대로
    if (error) fail++; else r.data = data;
  }
  return fail;
}
// 25단계: 체험학습 서류 — 아직인 것(계획서·보고서)을 알려 주고, 받았다고 누르면 그 학생 체험학습 날 모두 함께 체크 (AI 비서와 같은 칸 plan·report)
const tripLeft = s => { const vs = s.row.map(r => r.data.marks?.[s.no]).filter(v => v && attTripV(v)); return [vs.some(v => !v.plan) && '계획서', vs.some(v => !v.report) && '보고서'].filter(Boolean); };
async function attMarkTrip(s, field) {
  let fail = 0;
  for (const r of s.row) {
    const x = r.data, v = x.marks?.[s.no]; if (!v || !attTripV(v) || v[field]) continue;
    const { error, data } = await itemPatch('class', r.id, y => {
      actHint(`🧾 ${s.name} 체험학습 ${field === 'plan' ? '계획서' : '보고서'} 받음 체크 (${x.date})`);
      return y.marks?.[s.no] ? { marks: { ...y.marks, [s.no]: { ...y.marks[s.no], [field]: true } } } : {};
    });
    if (error) fail++; else r.data = data;
  }
  return fail;
}
// 제안을 누르면: 대화 화면으로 넘어가 바로 시작
async function startSug(s) {
  const tok = chatFrame(); // 두고 온 대화가 있으면 그 아래로 이어서
  add('me', `${s.emo} ${esc(s.title)}`);
  await s.run(tok);
}

// ───────── 16단계 보관함 — 딸기가 만든 것 모음 ─────────
// 이 기기 안(IndexedDB)에 먼저 두고 sync.js가 서버와 맞춰요(v0.35.0). 대화록·사진·파일을 두고, 브리핑(ddalgi.briefs)·주문(ddalgi.orders)·예약(ai_tasks)을 함께 모아 보여 줘요.
const IDB = (() => {
  let p;
  const db = () => p ||= new Promise((res, rej) => {
    const r = indexedDB.open('ddalgi', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('convos', { keyPath: 'id' }); r.result.createObjectStore('files', { keyPath: 'id' }); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const run = async (st, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const tx = d.transaction(st, mode), q = fn(tx.objectStore(st)); tx.oncomplete = () => res(q?.result); tx.onerror = () => rej(tx.error); }); };
  return { put: (st, v) => run(st, 'readwrite', s => s.put(v)), get: (st, k) => run(st, 'readonly', s => s.get(k)), all: st => run(st, 'readonly', s => s.getAll()), del: (st, k) => run(st, 'readwrite', s => s.delete(k)) };
})();
const saving = () => !!(user && !DEMO); // 로그인했을 때만 보관해요 (둘러보기·자동 재생은 안 남겨요)

// 💬 대화록: 화면이 바뀔 때마다 새 대화. 내가 한 말이 하나라도 있으면 저절로 저장 (말이 바뀌면 1.2초 뒤)
let CONVO = null, convoObs = null, convoT = 0, convoDue = 0;
// 말이 바뀌면 조금 뒤 저장. 글이 계속 흘러나와도 2.5초 넘게는 안 미뤄요. 내가 한 말은 바로(0.15초) — 앱을 금방 꺼도 남게 (v0.41.0)
function saveSoon(ms = 1200) {
  const now = Date.now(); if (!convoT) convoDue = now + 2500;
  convoDue = Math.min(convoDue, ms < 1200 ? now + ms : convoDue);
  clearTimeout(convoT); convoT = setTimeout(saveConvo, Math.max(0, Math.min(ms, convoDue - now)));
}
function startConvo(screen, old) {
  flushConvo(); convoObs?.disconnect(); convoObs = null;
  CONVO = old || { id: 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), at: Date.now(), screen, title: '', keep: false, mode: window.DGMode?.cur() || '' }; // H5: 🏫/🏠 대화방 꼬리표
  CONVO.room = window.DGMode?.cur() || '';
  const m = main(); if (!m) return;
  convoObs = new MutationObserver(() => saveSoon());
  convoObs.observe(m, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
}
function flushConvo() { if (convoT) { clearTimeout(convoT); convoT = 0; saveConvo(); } }
// 대화 한 칸마다 만든 시각 표(data-t)를 붙여요 → 두 기기에서 따로 이어 말해도 시각 순서로 합칠 수 있어요 (v0.41.0)
const DEV = Math.random().toString(36).slice(2, 6); let lastT = 0;
const blocksOf = m => [...m.children].flatMap(x => x.classList.contains('replay') ? [...x.children] : [x]);
const tOf = x => parseFloat(x.dataset.t) || 0;
function stampAll(m) { const l = blocksOf(m); lastT = Math.max(lastT, ...l.map(tOf)); l.forEach(x => { if (!x.dataset.t && !x.matches('.rp-note')) { lastT = Math.max(lastT + 1, Date.now()); x.dataset.t = lastT + '_' + DEV; } }); }
function convoHtml() {
  const m = main(); if (!m) return ''; stampAll(m);
  const c = m.cloneNode(true);
  c.querySelectorAll('.typing').forEach(el => (el.closest('.row') || el).remove()); // 생각 중 점점점
  c.querySelectorAll('.chips,.shot-wait,.rp-note').forEach(el => el.remove()); // 누를 단추 줄·기다림 글은 빼요
  c.querySelectorAll('.hint').forEach(el => el.classList.remove('hint'));
  c.querySelectorAll('.bubble[style]').forEach(el => el.removeAttribute('style')); // 글이 흘러나올 때 잡아 둔 크기
  c.querySelectorAll('.replay').forEach(r => r.replaceWith(...r.childNodes)); // 다시 연 대화는 껍데기를 벗겨 이어 붙여요
  c.querySelectorAll('img[src^="blob:"]').forEach(i => i.removeAttribute('src')); // 사진은 data-file로 다시 찾아요
  let h = c.innerHTML;
  if (h.length > 1.5e6) h = h.replace(/src="data:image\/[^"]+"/g, ''); // 너무 크면 일꾼 화면 사진은 빼요
  return h;
}
let SAVEQ = Promise.resolve();
function saveConvo() {
  convoT = 0;
  if (!CONVO || !saving() || !CONVO.keep || CONVO.pending) return; // pending: 메인 대화를 아직 불러오는 중
  const first = main()?.querySelector('.row.me .bubble');
  if (!CONVO.title && first) { const q = first.cloneNode(true); q.querySelector('.quote')?.remove(); CONVO.title = q.textContent.trim().slice(0, 40) || '대화'; }
  const C = CONVO, uid = user.id, n = main()?.querySelectorAll('.row.me').length || 0, isMain = isMainId(C.id);
  if (C.opened && n <= C.n0) return; // 지난 대화를 열어 보기만 했으면 그대로 둬요
  C.opened = false;
  const html = convoHtml();
  if (isMain && C.last != null && html === C.lastHtml) return; // 메인 대화는 바뀐 게 있을 때만 (기기끼리 끝없이 다시 올리지 않게)
  // 차례대로 하나씩 저장 (v0.35.0). 그사이 다른 기기에서 이 대화를 이어 갔거나 지웠으면(up이 달라요) 서로 덮지 않게 새 대화로 남겨요
  // 메인 대화는 갈라 놓지 않고 두 기기 말을 시각 순서로 합쳐요 (v0.41.0)
  return SAVEQ = SAVEQ.then(async () => {
    const cur = await IDB.get('convos', C.id).catch(() => null);
    let rec = { id: C.id, uid, at: C.at, up: Date.now(), title: C.title || '대화', screen: C.screen, mode: C.mode || '', n, html,
      ...(C.bday ? { bday: C.bday } : {}), ...(C.gone?.length ? { gone: C.gone.slice(-200) } : {}), ...(C.cut ? { cut: C.cut } : {}), ag: C.ag?.slice(-16) || [], ai: C.ai?.slice(-16) || [] };
    if (C.last != null && cur?.up !== C.last) {
      if (isMain) {
        if (!cur) { mainFresh(); return; } // 다른 기기에서 보관함을 비웠어요 → 되살리지 않아요
        rec = { ...joinMain(cur, rec), up: rec.up }; C.stale = true;
      } else { if (n <= C.n0) return; rec.id = C.id = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
    }
    await IDB.put('convos', rec);
    C.last = rec.up; C.n0 = n; C.lastHtml = html; window.VSync?.soon();
    if (C.stale) mainFresh();
  }).catch(() => {});
}
// 앱을 닫거나 다른 앱으로 갈 때 마지막 말까지 바로 저장
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushConvo(); });
addEventListener('pagehide', () => flushConvo());
const keepConvo = () => { if (CONVO) CONVO.keep = true; };
const convoId = () => { keepConvo(); return CONVO?.id || ''; };

// 💬 탭을 옮겨도 대화 그대로 (v0.27.2, 사용자 요청 2026-12-19)
// 전에는 다른 탭에 갔다 오면 대화 화면을 처음부터 다시 그려서(브리핑 다시 모으기) 기다려야 했어요.
// 이제는 대화 화면을 떠날 때 #main 안의 말풍선·카드를 그대로 떼어 두었다가(CHATS), 돌아오면 다시 붙여요.
//  · 🏫/🏠 모드마다 따로 둬요(대화방이 모드마다 달라서). 다른 계정이면 새로 시작.
//  · 차례 번호(token)도 그때 것으로 되돌려서, 기다리던 카드 단추([허락] 등)와 오던 AI 대답이 이어서 돼요.
// 💬 메인 대화 (v0.41.0, 사용자 요청 2026-12-22): 모드마다 하나씩, 앱을 껐다 켜거나 날이 바뀌어도 늘 같은 대화창.
//  · 보관함(convos)의 정해진 자리(mainId)에서 다시 불러와요(attachMain). 자리가 같아서 PC·폰 모두 같은 메인 대화예요(sync.js, v0.41.0).
//  · 날이 바뀌면 새 창이 아니라 그 아래에 날짜 줄 + 오늘 브리핑이 붙어요(briefFlow, CONVO.bday).
//  · 「✨ 새 대화」와 지난 대화 열기는 곁가지(CONVO.side) — 메인은 그대로 두고 잠깐 써요. ↩️ 줄·대화 탭·앱 다시 열기로 메인에 돌아와요.
const SUGBAR = '<button class="sugbar" id="sugbar" hidden></button>';
const CHATS = {}; let chatLive = false, BACKW = [];
const chatKey = () => window.DGMode?.cur() || '';
const SIDEBAR = '<button class="sugbar" data-act="tomain"><span>↩️ 메인 대화로 돌아가기</span><small>잠깐 쓰는 대화</small></button>';
const sideKey = k => k + '*side';
function stashChat() {
  const m = main(); if (!chatLive || !m || !CONVO || DEMO) return;
  const k = CONVO.room ?? chatKey();
  CHATS[CONVO.side ? sideKey(k) : k] = { m, convo: CONVO, tok: token, who: lastWho, top: m.scrollTop, end: m.scrollHeight - m.scrollTop - m.clientHeight < 60, day: ymd(), uid: user?.id || '' };
  pruneBack();
}
// 곁가지 대화가 있으면 그걸(오늘 것만), 없으면 메인 대화를
function takeChat() {
  const k = chatKey(), uid = user?.id || '', sd = CHATS[sideKey(k)];
  delete CHATS[sideKey(k)];
  if (sd && sd.day === ymd() && sd.uid === uid) return sd;
  const s = CHATS[k]; delete CHATS[k];
  if (!s || s.uid !== uid) { pruneBack(); return null; }
  return s;
}
// 곁가지로 넘어가기 전: 메인 대화는 두고, 쓰던 곁가지는 저장만 하고 치워요
function leaveForSide() {
  if (!CONVO?.side) stashChat();
  chatLive = false; delete CHATS[sideKey(chatKey())];
  flushConvo(); convoObs?.disconnect(); convoObs = null; CONVO = null;
  pruneBack();
}
function goMain() {
  if (curScreen === 1 && chatLive && CONVO && !CONVO.side) { main().scrollTop = main().scrollHeight; return; }
  if (CONVO?.side) chatLive = false;
  delete CHATS[sideKey(chatKey())]; return show(1);
}
// 딸기가 기억하는 앞말(AI에게 함께 보내는 것)도 대화마다 따로
function useHist(c) { window.AG_HIST = c.ag ||= []; AI_HIST = c.ai ||= []; }
const mainId = mode => `main_${mode || 'x'}_${user?.id?.slice(0, 8)}`; // 어느 기기에서나 같은 자리
const isMainId = id => /^main_/.test(id || '');
// 보관함 비우기에서 남기는 것 (사용자 요청 2026-12-29): 메인 대화, 길어서 옮겨 둔 메인 대화 앞부분(past_), 거기에 보낸 사진·파일
const keepOnWipe = x => /^(main|past)_/.test(x.id || '') || isMainId(x.convo);
const dropSides = () => { Object.keys(CHATS).forEach(k => { if (CHATS[k].convo?.side) delete CHATS[k]; }); pruneBack(); };
const parseBox = html => { const d = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html').body.firstChild; return d; }; // 그림을 미리 받지 않게 따로 읽어요
const briefDay = x => x.classList.contains('brief') ? x.querySelector('.bf-h b')?.textContent || '' : '';
// 같은 날짜 줄은 한 번만 (div.day가 이어서 두 번 나오면 뒤엣것을 빼요)
function tidyDays(list) { let last = ''; return list.filter(x => { if (!x.classList.contains('day')) return true; const t = x.textContent; if (t === last) { x.remove(); return false; } last = t; return true; }); }
// 두 기기의 메인 대화 합치기: 같은 칸은 새로 저장한 쪽, 나머지는 시각 순서. 지운 말(gone)·보관함으로 옮긴 말(cut)은 다시 안 나와요
function joinMain(a, b) {
  const [old, nw] = (a.up || 0) <= (b.up || 0) ? [a, b] : [b, a], map = new Map();
  const gone = [...new Set([...(old.gone || []), ...(nw.gone || [])])].slice(-200), cut = Math.max(old.cut || 0, nw.cut || 0);
  for (const r of [old, nw]) [...parseBox(r.html).children].forEach(x => map.set(x.dataset.t || x.outerHTML, x));
  let list = [...map.entries()].filter(([k, x]) => !gone.includes(k) && !(cut && tOf(x) <= cut)).map(([, x]) => x).sort((x, y) => tOf(x) - tOf(y));
  const last = {}; list.forEach(x => { const d = briefDay(x); if (d) last[d] = x; });
  list = tidyDays(list.filter(x => { const d = briefDay(x); return !d || last[d] === x; })); // 같은 날 브리핑이 둘이면 하나만
  const doc = new DOMParser().parseFromString('', 'text/html'), out = doc.createElement('div'); list.forEach(x => out.append(x));
  return { ...nw, at: Math.min(old.at || nw.at, nw.at), bday: [old.bday || '', nw.bday || ''].sort().pop(), gone, cut, n: out.querySelectorAll('.row.me').length, html: out.innerHTML };
}
// 보관함의 메인 대화에서 지금 화면에 없는 칸만 제자리에 끼워 넣어요 (떠 있는 카드 단추·오던 대답은 그대로)
function pourMain(m, c, rec) {
  const gone = new Set([...(c.gone || []), ...(rec.gone || [])]), cut = Math.max(c.cut || 0, rec.cut || 0);
  const live = blocksOf(m), have = new Set(live.map(x => x.dataset.t)), days = new Set(live.map(briefDay).filter(Boolean)), fresh = [];
  live.forEach(x => { if (gone.has(x.dataset.t)) x.remove(); }); // 다른 기기에서 지운 말
  const add1 = [...parseBox(rec.html).children].filter(x => !have.has(x.dataset.t) && !gone.has(x.dataset.t) && !(cut && tOf(x) <= cut) && !days.has(briefDay(x)));
  for (const x0 of add1) {
    const x = document.importNode(x0, true); x.classList.add('still');
    const next = blocksOf(m).find(y => !y.dataset.t || tOf(y) > tOf(x)); // 표가 아직 없는 칸은 방금 생긴 것
    let box = next ? next.closest('.replay') : m.lastElementChild?.classList.contains('replay') ? m.lastElementChild : null;
    const prev = next && !box ? next.previousElementSibling : null;
    if (box) box.insertBefore(x, next || null);
    else if (prev?.classList.contains('replay')) prev.append(x);
    else { box = document.createElement('div'); box.className = 'replay'; m.insertBefore(box, next || null); box.append(x); }
    fresh.push(x);
  }
  tidyDays(blocksOf(m));
  c.gone = [...gone].slice(-200); c.cut = cut; c.at = Math.min(c.at, rec.at || c.at); c.last = rec.up; c.stale = false;
  if ((rec.bday || '') > (c.bday || '')) c.bday = rec.bday;
  if (fresh.length) { // AI가 기억하는 앞말도 함께 (같은 배열을 계속 써요)
    for (const k of ['ag', 'ai']) { const seen = new Set(c[k].map(h => JSON.stringify(h))), old = (rec[k] || []); if (old.some(h => !seen.has(JSON.stringify(h)))) { const mine = c[k].filter(h => !old.some(o => JSON.stringify(o) === JSON.stringify(h))); c[k].splice(0, c[k].length, ...[...old, ...mine].slice(-16)); } }
  }
  return fresh;
}
const reviveIn = fresh => { const seen = new Set(fresh.map(x => x.parentNode)); seen.forEach(p => { if (p) fillImgs(p); }); reviveBriefs({ querySelectorAll: () => fresh.filter(x => x.matches('.brief')) }); };
// 지금 막 그린 대화 화면에 메인 대화를 이어 붙여요 (그 사이 쓴 말이 있으면 그 위로)
async function attachMain() {
  const c = CONVO; if (DEMO || !c) return;
  c.pending = true; let ok = false;
  try {
    if (!await whoAmI()) return;
    await SAVEQ; const uid = user.id, id = mainId(c.mode);
    let rec = await IDB.get('convos', id); // 읽기 오류면 catch로 — 메인 자리를 덮어쓰지 않아요
    if (user?.id !== uid) return;
    c.id = id; c.title = '메인 대화'; c.keep = true;
    if (rec) rec = await trimMain(rec);
    const m = CONVO === c ? main() : CHATS[c.room]?.convo === c ? CHATS[c.room].m : null; // 불러오는 사이 다른 탭에 갔으면 두고 간 화면에
    if (rec && m) {
      stampAll(m); reviveIn(pourMain(m, c, rec));
      if (m.isConnected) { c.lastHtml = rec.trimmed ? '' : convoHtml(); m.scrollTop = m.scrollHeight; }
    }
    ok = true;
  } catch (e) { console.warn('[딸기] 메인 대화', e); /* 보관함을 못 읽으면 이번만 새 대화로 */ }
  finally { c.pending = false; if (ok && CONVO === c) saveSoon(); }
  if (ok && window.VSync?.on) { await VSync.wait(1500); await mainFresh(); } // 다른 기기에서 이어 말한 것까지 받고 나서 브리핑
}
// 다른 기기에서 메인 대화를 이어 갔으면 지금 화면에도 이어 붙여요 (sync.js가 받을 때마다 불러요)
let FRESHQ = Promise.resolve();
const mainFresh = () => FRESHQ = FRESHQ.then(async () => {
  const c = CONVO, m = main(); if (!c || !m || c.pending || !chatLive || !isMainId(c.id) || !saving()) return;
  const rec = await IDB.get('convos', c.id); if (CONVO !== c || c.pending) return;
  if (!rec) { if (c.last != null) { clearTimeout(convoT); convoT = 0; convoObs?.disconnect(); convoObs = null; CONVO = null; chatLive = false; show(1); } return; } // 다른 기기에서 보관함을 비웠어요
  if (rec.up === c.last && !c.stale) return;
  const end = m.scrollHeight - m.scrollTop - m.clientHeight < 60, dirty = c.lastHtml !== convoHtml(), h0 = m.scrollHeight, top = m.scrollTop;
  const fresh = pourMain(m, c, rec); reviveIn(fresh);
  if (!dirty) c.lastHtml = convoHtml(); // 받기만 한 것은 다시 안 올려요
  if (end) m.scrollTop = m.scrollHeight; else if (fresh.length && fresh[0].getBoundingClientRect().top < m.getBoundingClientRect().top) m.scrollTop = top + m.scrollHeight - h0; // 읽던 자리 그대로
}).catch(e => console.warn('[딸기] 메인 대화 맞추기', e));
// 메인 대화가 너무 길어지면 오래된 앞쪽 절반을 보관함으로 옮겨요 (지우지 않아요). 서버와도 맞추니 너무 커지지 않게 (v0.41.0)
async function trimMain(rec) {
  const kids = [...parseBox(rec.html).children]; if (kids.length <= 300 && rec.html.length < 6e5) return rec;
  const half = kids.length >> 1; if (!half) return rec;
  const cut = Math.max(...kids.slice(0, half).map(tOf));
  const day = kids.slice(0, half).filter(x => x.classList.contains('day')).pop()?.textContent || '';
  const put = (box, l) => { const d = parseBox(''); l.forEach(x => d.append(x)); box.html = d.innerHTML; box.n = d.querySelectorAll('.row.me').length; return box; };
  const a = put({}, kids.slice(0, half)), b = put({}, kids.slice(half)); if (!cut) return rec;
  const id = rec.id.replace('main_', 'past_') + '_' + Math.round(cut).toString(36); // 두 기기가 같은 곳에서 나누면 같은 자리
  if (a.n || a.html) await IDB.put('convos', { id, uid: rec.uid, at: rec.at, up: rec.up, title: `지난 메인 대화${day ? ` (~${day})` : ''}`, screen: rec.screen, mode: rec.mode, n: a.n, html: a.html });
  const nx = { ...rec, up: Date.now(), html: b.html, n: b.n, cut, trimmed: true }; await IDB.put('convos', nx); return nx;
}
// ☀️ 오늘 브리핑을 지금 대화 아래에 (하루 한 번, 메인 대화에만)
async function briefFlow(tok) {
  const c = CONVO; if (!c || tok !== token || c.side || c.busy || c.bday === ymd()) return;
  c.busy = true;
  try {
    main().querySelectorAll('[data-hi]').forEach(x => x.remove()); // 모으다 만 인사는 치우고 다시
    main().querySelectorAll('.brief').forEach(oldBrief);
    const h = new Date().getHours();
    const hello = h < 11 ? '좋은 아침이에요!' : h < 17 ? '좋은 오후예요!' : h < 21 ? '오늘 하루 수고 많았어요!' : '늦게까지 수고 많아요!';
    const say = botSays(tok, `${hello} 오늘 챙길 것을 모아 볼게요 ☀️`, { think: 700, state: 'work' })
      .then(ok => { if (ok && tok === token) { const rs = main().querySelectorAll('.row.bot'); rs[rs.length - 1]?.setAttribute('data-hi', '1'); } return ok; });
    const [ok, B] = await Promise.all([say, DEMO ? SAMPLE() : loadBrief()]);
    if (!ok || tok !== token) return;
    markNew(B);
    const card = addCard(`<div class="card brief" id="briefCard">${briefInner(B)}</div>`);
    main().querySelectorAll('[data-hi]').forEach(x => x.removeAttribute('data-hi'));
    wireBrief(card, B); saveBrief(B); c.bday = ymd();
    // 구글 일정·메일은 조금 늦게 와요 → 오면 카드를 다시 그려요
    if (B.real) addGoogle(B).then(g => { if (g && tok === token) { markNew(B); card.innerHTML = briefInner(B); saveBrief(B); } });
    await sleep(800); if (tok !== token) return;
    await tellDeliveries(tok); if (tok !== token) return;
    await tellConn(tok); if (tok !== token) return;
    await suggest(tok, B);
  } finally { c.busy = false; }
}
// 다른 기기에서 이미 오늘 브리핑을 봤을 수도 있으니, 받아 온 뒤에
async function briefNow(tok) {
  const c = CONVO; if (!c || c.side) return;
  if (c.bday !== ymd() && window.VSync?.on) await VSync.wait(1500);
  await mainFresh(); await briefFlow(tok);
}
// 앱을 켜 둔 채 날이 바뀌었으면, 돌아왔을 때 오늘 브리핑을 이어 붙여요
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !DEMO && curScreen === 1 && chatLive && CONVO?.bday && !CONVO.pending) briefNow(token); });
// 다시 불러온 대화 속 옛 단추(허락·고르기)는 이어서 할 수 없어요 → 아무 일도 없는 대신 까닭을 알려 줘요 (브리핑 카드는 따로 살려요)
document.addEventListener('click', e => {
  const b = e.target.closest?.('.replay button, .replay a.btn'); if (!b || b.closest('.brief')) return;
  e.preventDefault(); e.stopPropagation(); toast('지난 단추라 안 눌려요. 다시 말해 주시면 할게요');
}, true);
function restoreChat(st) {
  token = st.tok; lastWho = st.who;
  frame({ head: headChat(), between: st.convo.side ? SIDEBAR : SUGBAR, foot: `<div class="foot">${inputBar()}${tabs(0)}</div>`, rec: false });
  const m = main(), kids = [...st.m.childNodes];
  kids.forEach(k => k.classList?.add('still')); // 다시 붙일 때 말풍선·카드가 하나씩 다시 튀어 오르지 않게(motion.css .still, 계속 붙여 둠)
  m.append(...kids);
  if (st.end) m.scrollTop = m.scrollHeight; else { m.scrollTop = st.top; awayFromEnd = true; }
  startConvo(st.convo.screen, st.convo); useHist(st.convo); chatLive = true; curScreen = 1;
  sugBar(token);
  pruneBack(); // 기다리던 AI 대답·단추를 깨워요
}
// 다른 탭에 가 있는 동안 AI 대답이 오면: 대화 탭으로 돌아올 때까지 기다렸다가 이어서 보여 줘요
// (그 대화를 아예 버렸으면 false)
const stashedTok = t => Object.values(CHATS).some(s => s.tok === t);
function backTo(tok) {
  if (tok === token) return Promise.resolve(true);
  if (!stashedTok(tok)) return Promise.resolve(false);
  return new Promise(res => BACKW.push({ tok, res }));
}
function pruneBack() { BACKW = BACKW.filter(w => { const ok = w.tok === token; if (ok || !stashedTok(w.tok)) { w.res(ok); return false; } return true; }); }
// 대화 화면으로 넘어가기(다른 탭의 「딸기에게 부탁」·둘러보기 제안): 두고 온 대화가 있으면 그 아래로, 없으면 빈 대화
function chatFrame() {
  stashChat(); chatLive = false;
  flushConvo(); convoObs?.disconnect(); convoObs = null; CONVO = null;
  newTok(); clearTimers(); lastWho = ''; curScreen = 1; phone.classList.remove('open');
  const st = takeChat();
  if (st) restoreChat(st);
  else { frame({ head: headChat(), between: SUGBAR, foot: `<div class="foot">${inputBar()}${tabs(0)}</div>` }); useHist(CONVO); chatLive = true; sugBar(token); attachMain(); }
  return token;
}
// ☰ 「✨ 새 대화 시작하기」 — 메인 대화는 그대로 두고 잠깐 따로
function newChat() { leaveForSide(); show(1, { side: true }); }

// 🖱️ PC에서 문서·사진을 끌어다 대화 화면에 놓으면 바로 첨부 (v0.40.0). 한 번만 달아 두고, 보낼 곳은 대화 화면이 dropTo에 넣어요
{
  const hasFiles = e => [...(e.dataTransfer?.types || [])].includes('Files');
  const own = e => e.target.closest?.('input[type=file]'); // 파일 고르는 칸은 브라우저가 하던 대로
  let t = 0;
  const hint = on => { clearTimeout(t); phone.classList.toggle('dropping', on); if (on) t = setTimeout(() => hint(false), 600); }; // 끌기가 멈추면 안내를 치워요
  addEventListener('dragover', e => {
    if (!hasFiles(e) || own(e)) return;
    e.preventDefault(); // 안 막으면 브라우저가 앱 대신 그 파일을 열어 버려요
    const ok = !!(dropTo && $('#msg')); e.dataTransfer.dropEffect = ok ? 'copy' : 'none'; hint(ok);
  });
  addEventListener('dragleave', e => { if (!e.relatedTarget) hint(false); });
  addEventListener('drop', e => {
    if (!hasFiles(e) || own(e)) return;
    e.preventDefault(); hint(false);
    if (!dropTo || !$('#msg')) return;
    const its = [...e.dataTransfer.items].filter(i => i.kind === 'file');
    const list = its.filter(i => !i.webkitGetAsEntry?.()?.isDirectory).map(i => i.getAsFile()).filter(Boolean);
    if (list.length < its.length) toast('폴더는 못 받아요. 안에 있는 파일을 골라 끌어다 주세요');
    if (list.length) { buzz(); dropTo(list); }
  });
}

// 📷 사진·📄 파일을 보관함에 (20MB까지, 이 기기에 먼저 두고 sync.js가 서버에도 올려요)
async function saveFile(f) {
  if (!saving() || f.size > 20 * 1024 * 1024) return '';
  const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  try { await IDB.put('files', { id, uid: user.id, at: Date.now(), name: f.name || (f.type.startsWith('image/') ? '사진' : '파일'), type: f.type || '', size: f.size, blob: f, convo: convoId() }); window.VSync?.soon(1000); if (window.DocView?.can(f)) DocView.queue(id); return id; } catch (e) { return ''; } // 📄 문서는 뒤에서 쪽 그림으로 바꿔 둬요(doc.js)
}
// 대화에 보이는 📄 문서 이름 (볼 수 있는 문서면 누르는 단추로)
const docTag = (f, id) => { const t = `📄 ${esc(f.name)} <small style="opacity:.7">(${kb(f.size)})</small>`; return id && window.DocView?.can(f) ? `<span class="doc-a" role="button" tabindex="0" data-doc="${id}">${t}</span>` : t; };
const blobUrls = {};
async function fileUrl(id) { if (blobUrls[id]) return blobUrls[id]; const r = await IDB.get('files', id).catch(() => null), b = r && (r.blob || await window.VSync?.fetchFile(id).catch(() => null)); return b ? (blobUrls[id] = URL.createObjectURL(b)) : ''; } // 다른 기기에서 넣은 것은 볼 때 받아요
async function fillImgs(root) { for (const i of root.querySelectorAll('img[data-file]')) { const u = await fileUrl(i.dataset.file); if (u) i.src = u; else i.alt = '(지웠거나 못 받은 사진)'; } }

// 예약 일과 대화 잇기 (일꾼은 안 고치고 이 기기에 적어 둬요)
const TCKEY = 'ddalgi.taskConvo';
function linkTask(id) { if (!id || !saving()) return; const m = store(TCKEY, {}); m[id] = convoId(); const ks = Object.keys(m); ks.slice(0, -200).forEach(k => delete m[k]); keep(TCKEY, m); window.VSync?.soon(); }

// 모으기
const VKIND = { all: '전체', chat: '💬 대화', brief: '☀️ 브리핑', book: '👀 지켜보기', receipt: '🧾 영수증', photo: '📷 사진', doc: '📄 문서' };
const wonOr = n => n ? n.toLocaleString('ko-KR') + '원' : '';
const kb = s => s > 1048576 ? (s / 1048576).toFixed(1) + 'MB' : Math.max(1, Math.ceil(s / 1024)) + 'KB';
async function vaultItems() {
  const uid = user.id, out = [];
  const [cs, fs, ts] = await Promise.all([
    IDB.all('convos').catch(() => []), IDB.all('files').catch(() => []),
    sb.from('ai_tasks').select('id,kind,title,status,spec,result,shot,created_at').eq('status', 'done').order('created_at', { ascending: false }).limit(60).then(r => r.data || [], () => []),
  ]);
  const convos = new Set();
  (cs || []).filter(c => c.uid === uid).forEach(c => { convos.add(c.id); out.push({ k: 'chat', emo: '💬', title: c.title, sub: `내가 한 말 ${c.n}번`, at: c.up || c.at, convo: c.id, x: isMainId(c.id) ? Math.max(1, Math.ceil((c.n || 0) / 5)) : 1 }); });
  const bs = briefStore();
  Object.entries(bs).forEach(([d, b]) => out.push({ k: 'brief', emo: '☀️', title: `${md(new Date(d + 'T00:00:00'))} 브리핑`, sub: b.sum || '', at: b.at || new Date(d + 'T07:00:00').getTime(), day: d, b }));
  store('ddalgi.orders', []).forEach(o => {
    const S = SHOPS[o.shop] || { name: o.shop };
    out.push({ k: 'receipt', emo: '🧾', title: `${S.name} · ${o.items[0]?.n || '주문'}${o.items.length > 1 ? ` 외 ${o.items.length - 1}개` : ''}`,
      sub: [wonOr(o.total) || '값 모름', o.status === 'canceled' ? '취소' : o.status === 'delivered' ? '도착 ✅' : '주문함'].join(' · '), at: new Date(o.at).getTime(), o, convo: convos.has(o.convo) ? o.convo : '' });
  });
  const tc = store(TCKEY, {});
  (ts || []).filter(t => t.spec?.from === 'ddalgi').forEach(t => out.push({ k: 'book', emo: '👀', title: t.spec?.what || t.title, sub: t.result?.summary ? String(t.result.summary).slice(0, 60) : '지켜보기 끝', at: new Date(t.created_at).getTime(), t, convo: convos.has(tc[t.id]) ? tc[t.id] : '' }));
  (fs || []).filter(f => f.uid === uid).forEach(f => out.push({ k: f.type.startsWith('image/') ? 'photo' : 'doc', emo: f.type.startsWith('image/') ? '📷' : '📄', title: f.name, sub: kb(f.size), at: f.at, f, convo: convos.has(f.convo) ? f.convo : '' }));
  return out.sort((a, b) => b.at - a.at);
}
function VSAMPLE() {
  const h = n => Date.now() - n * 3600e3;
  return [
    { k: 'brief', emo: '☀️', title: `${md()} 브리핑`, sub: '오늘은 일정 2개, 할 일 3개(오늘까지 1개)가 있어요.', at: h(2) },
    { k: 'chat', emo: '💬', title: '겨울방학 준비물 사 줘', sub: '내가 한 말 3번', at: h(3) },
    { k: 'receipt', emo: '🧾', title: '쿠팡 · 색종이 외 2개', sub: '18,400원 · 주문함', at: h(3.1) },
    { k: 'photo', emo: '📷', title: '교실 게시판.jpg', sub: '1.2MB', at: h(5), art: '🖼️' },
    { k: 'book', emo: '👀', title: '운동화 29,000원 나오면 알림', sub: '지켜보기 끝', at: h(27) },
    { k: 'doc', emo: '📄', title: '체험학습 계획서.hwp', sub: '84KB', at: h(30) },
    { k: 'chat', emo: '💬', title: '이번 주 할 일 정리해 줘', sub: '내가 한 말 2번', at: h(52) },
    { k: 'photo', emo: '📷', title: '영수증.jpg', sub: '640KB', at: h(53), art: '🧾' },
  ].map(x => ({ ...x, sample: true }));
}
function dayHead(t) {
  const d = new Date(t), g = dDiff(ymd(d));
  return g === 0 ? '오늘' : g === -1 ? '어제' : md(d);
}
// 빈 바구니를 들여다보는 딸기
const emptyBasket = () => `<div class="vempty pop"><div class="vb-art"><div class="vb-bot">${bot({ size: 96 })}</div>
  <svg class="vb-basket" viewBox="0 0 160 92" width="160" height="92" aria-hidden="true">
    <path d="M30 22 Q80 -14 130 22" fill="none" stroke="#c98a5a" stroke-width="7" stroke-linecap="round"/>
    <path d="M10 30 h140 l-14 56 a8 8 0 0 1-8 6 H32 a8 8 0 0 1-8-6z" fill="#e3a874"/>
    <path d="M10 30 h140" stroke="#c98a5a" stroke-width="9" stroke-linecap="round"/>
    <g stroke="#c98a5a" stroke-width="3" opacity=".8"><path d="M22 50 h116M27 68 h106"/><path d="M50 36 l4 52M80 36 v52M110 36 l-4 52"/></g></svg></div>
  <b>아직 맡긴 일이 없어요</b><small>딸기에게 일을 맡기면 브리핑·대화·지켜보기·영수증·사진이 여기 모여요</small>
  <button class="btn berry press" data-vgo="chat">💬 딸기에게 부탁하러 가기</button></div>`;

// ☑️ 골라서 지우기 (v0.43.0). 고른 것은 열쇠(vkey)로 기억해서, 다른 기기 것을 받아 다시 그려도 그대로예요
const vkey = x => x.k + ':' + (x.f?.id || x.o?.id || x.t?.id || x.day || x.convo || '');
const vlock = x => x.k === 'chat' && isMainId(x.convo); // 메인 대화는 늘 이어지는 대화라 못 골라요
async function vaultDel(all, gone) {
  await SAVEQ; await keepXp(all, gone).catch(() => {});
  const bad = [];
  for (const x of gone) try {
    if (vlock(x)) continue;
    if (x.k === 'chat') {
      Object.keys(CHATS).forEach(k => { if (CHATS[k].convo?.id === x.convo) delete CHATS[k]; }); // 잠깐 두고 온 대화면 그것도 치워요(다시 저장되지 않게)
      await IDB.del('convos', x.convo); window.VSync?.del('convo', x.convo);
    } else if (x.k === 'photo' || x.k === 'doc') {
      const np = (await IDB.get('files', x.f.id).catch(() => null))?.np || 0; await IDB.del('files', x.f.id); window.VSync?.del('file', x.f.id, np);
    } else if (x.k === 'brief') {
      const st = briefStore(); delete st[x.day]; localStorage.setItem(BKEY, JSON.stringify(st)); window.VSync?.del('brief', 'b_' + x.day);
    } else if (x.k === 'receipt') {
      keep('ddalgi.orders', store('ddalgi.orders', []).filter(o => o.id !== x.o.id)); window.VSync?.del('order', x.o.id);
    } else if (x.k === 'book') { // 지켜보기 기록은 서버에만 있어요
      const { error } = await sb.from('ai_tasks').delete().eq('id', x.t.id); if (error) throw error;
    }
  } catch (e) { console.warn('[딸기] 보관함 지우기', e); bad.push(x); }
  pruneBack(); return bad;
}
// sel: 고르는 중이면 고른 열쇠들(Set), 아니면 null
function drawVault(all, f, sample, sel) {
  const list = f === 'all' ? all : all.filter(x => x.k === f);
  const m = main();
  const head = `<div class="ex-h pop"><b>보관함</b><small>${sample ? '로그인하면 딸기가 한 일이 모여요 · 지금은 예시예요' : sel ? '지울 것을 눌러서 골라요 · 메인 대화는 지우지 않아요' : '딸기가 만든 것 모음 · 누르면 그 일을 했던 대화로 가요'}</small>${!sample && !sel && list.some(x => !vlock(x)) ? '<button class="chip vpick" data-vs="on">☑️ 골라서 지우기</button>' : ''}</div>`;
  const mark = x => sel ? `<i class="vck${vlock(x) ? ' lock' : ''}" aria-hidden="true">${vlock(x) ? '🔒' : ic('check', 14, 3)}</i>` : '', on = x => sel ? ` role="checkbox" aria-checked="${sel.has(vkey(x))}"${vlock(x) ? ' aria-disabled="true"' : ''} tabindex="0"` : '';
  if (!all.length) { m.innerHTML = head + emptyBasket(); setState('think'); return; }
  if (!list.length) { m.innerHTML = head + `<div class="shot-wait">${VKIND[f]}${josa(VKIND[f], '은', '는')} 아직 없어요</div>`; return; }
  let html = head, last = '';
  if (f === 'photo') { // 사진은 바둑판으로
    html += '<div class="vgrid">' + list.map((x, i) => `<button class="vph press" data-i="${all.indexOf(x)}"${on(x)} style="animation-delay:${i * 40}ms">${x.sample ? `<span>${x.art}</span>` : `<img data-file="${x.f.id}" alt="${esc(x.title)}">`}${mark(x)}</button>`).join('') + '</div>';
  } else list.forEach((x, i) => {
    const dh = dayHead(x.at); if (dh !== last) { html += `<div class="vday">${dh}</div>`; last = dh; }
    const t = new Date(x.at), hm = `${t.getHours()}:${p2(t.getMinutes())}`;
    html += `<div class="vit pop" data-i="${all.indexOf(x)}"${on(x)} style="animation-delay:${Math.min(i, 10) * 40}ms">${mark(x)}<span class="emo">${x.k === 'photo' && !x.sample ? `<img data-file="${x.f.id}" alt="">` : x.emo}</span><div><b>${esc(x.title)}</b><p>${esc(x.sub)}</p></div><small>${hm}</small></div>`;
  });
  m.innerHTML = html; fillImgs(m);
}
// 하나를 눌렀을 때
async function openVaultItem(x, raw) {
  buzz();
  if (x.sample) return toast('로그인하면 누르자마자 그 대화로 가요');
  if (x.convo && (x.k === 'chat' || x.k === 'receipt' || x.k === 'book')) return openConvo(x.convo);
  if (x.k === 'brief') { if (x.day === ymd()) { delete CHATS[sideKey(chatKey())]; return show(1, { brief: true }); } return openBriefDay(x); }
  if (x.k === 'receipt') {
    const o = x.o, S = SHOPS[o.shop] || { name: o.shop };
    return sheet(`<div class="sh-h">🧾 <b>${esc(S.name)} 주문</b></div><div class="kv"><span>주문한 날</span><b>${md(new Date(o.at))}</b></div>
      ${o.items.map(i => `<div class="kv"><span>${esc(i.n)}</span><b>${wonOr(i.p) || '-'}</b></div>`).join('')}<div class="kv total"><span>총 금액</span><b>${wonOr(o.total) || '모름'}</b></div>
      <div class="btns"><button class="btn white" data-close="1">닫기</button>${S.track ? `<a class="btn berry" href="${S.track}" target="_blank" rel="noopener">주문 내역</a>` : ''}</div>`);
  }
  if (x.k === 'book') {
    const r = x.t.result || {};
    return sheet(`<div class="sh-h">${x.emo} <b>${esc(x.title)}</b></div>${x.t.shot ? `<img class="shot" src="${x.t.shot}" alt="일꾼 화면">` : ''}
      <p>${esc(r.summary || '끝났어요')}</p><div class="btns"><button class="btn white" data-close="1">닫기</button>${r.url ? `<a class="btn berry" href="${esc(r.url)}" target="_blank" rel="noopener">페이지 열기</a>` : ''}</div>`);
  }
  if (x.k === 'doc' && !raw && window.DocView?.can(x.f)) return DocView.open(x.f.id, () => openVaultItem(x, true)); // 문서는 바로 보기, ⋯를 누르면 저장·지우기
  if (x.k === 'photo' || x.k === 'doc') {
    const u = await fileUrl(x.f.id);
    const el = sheet(`<div class="sh-h">${x.emo} <b>${esc(x.title)}</b><span class="tag" style="margin-left:auto">${x.sub}</span></div>
      ${x.k === 'photo' && u ? `<img class="shot" src="${u}" alt="">` : ''}<p class="muted">${window.VSync?.on && VSync.synced(x.f.id) ? '내 기기 모두에서 보여요' : '아직 이 기기에만 있어요'} · ${md(new Date(x.at))}</p>
      <div class="btns"><button class="btn white" data-vdel="1">🗑️ 지우기</button>${u ? `<a class="btn white" href="${u}" download="${esc(x.title)}">⬇️ 저장</a>` : ''}${x.convo ? `<button class="btn berry" data-vconvo="1">💬 그 대화로</button>` : ''}</div>`);
    el.onclick = async e => {
      if (e.target.closest('[data-vconvo]')) { $('.sh-scrim')?.remove(); openConvo(x.convo); }
      const d = e.target.closest('[data-vdel]'); if (!d) return;
      if (!d.dataset.sure) { d.dataset.sure = 1; d.textContent = '한 번 더 누르면 지워요'; return; }
      const np = (await IDB.get('files', x.f.id).catch(() => null))?.np || 0; await IDB.del('files', x.f.id).catch(() => {}); window.VSync?.del('file', x.f.id, np); $('.sh-scrim')?.remove(); toast('지웠어요'); show(7);
    };
  }
}
// 지난 대화 다시 열기 (그 아래로 이어서 말할 수 있어요)
async function openConvo(id) {
  flushConvo(); await SAVEQ; await window.VSync?.wait(1500); // 다른 기기에서 이어 말한 것까지 받아서 열어요
  const c = await IDB.get('convos', id).catch(() => null);
  if (!c) return toast('그 대화를 찾지 못했어요');
  if (isMainId(id)) { // 메인 대화를 고르면 곁가지로 열지 않고 메인으로
    if (c.mode && window.DGMode && c.mode !== DGMode.cur()) DGMode.flip();
    return goMain();
  }
  leaveForSide(); const tok = newTok(); clearTimers(); lastWho = ''; ctl.querySelectorAll('button').forEach(b => b.classList.remove('on'));
  curScreen = 1; frame({ head: headChat(), between: SIDEBAR, foot: `<div class="foot">${inputBar()}${tabs(0)}</div>`, rec: false });
  main().innerHTML = `<div class="rp-note">📦 보관함에서 연 지난 대화 · ${md(new Date(c.at))} <button class="cv-del" style="font:inherit;color:inherit;text-decoration:underline;padding:4px 6px;background:none;border:0">🗑️ 지우기</button></div><div class="replay">${c.html}</div>`;
  main().querySelector('.cv-del').onclick = async e => {
    const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = window.VSync?.on ? '한 번 더 누르면 모든 기기에서 지워요' : '한 번 더 누르면 지워요'; return; }
    clearTimeout(convoT); convoT = 0; const gone = CONVO?.id || id; CONVO = null; await SAVEQ;
    await IDB.del('convos', gone).catch(() => {}); window.VSync?.del('convo', gone); toast('대화를 지웠어요'); chatLive = false; show(7);
  };
  await fillImgs(main()); if (tok !== token) return;
  main().scrollTop = main().scrollHeight;
  startConvo(c.screen, { id: c.id, at: c.at, screen: c.screen, title: c.title, keep: true, last: c.up, n0: c.n || 0, opened: true, side: true, bday: c.bday, ag: c.ag, ai: c.ai, mode: c.mode || window.DGMode?.cur() || '' }); useHist(CONVO);
  reviveBriefs(main()); // ☀️ 브리핑 체크가 다시 눌리게
  chatLive = true; // 곁가지 대화 — 메인으로 돌아갈 때까지 탭을 옮겨도 남아요
  return tok;
}
// 지난 날 브리핑 (그날 적어 둔 것)
function openBriefDay(x) {
  leaveForSide(); newTok(); clearTimers(); lastWho = ''; curScreen = 1;
  frame({ head: headChat(), between: SIDEBAR, foot: `<div class="foot">${inputBar()}${tabs(0)}</div>` });
  CONVO.side = true; useHist(CONVO); chatLive = true;
  const b = x.b;
  main().innerHTML = `<div class="rp-note">📦 보관함 · ${md(new Date(x.day + 'T00:00:00'))} 브리핑</div>`;
  addCard(`<div class="card vbrief"><b>☀️ ${md(new Date(x.day + 'T00:00:00'))}</b><p>${esc(b.sum || '')}</p>
    ${(b.events || []).length ? `<div class="vb-h">📅 일정</div>${b.events.map(([t, n]) => `<div class="kv"><span>${esc(t || '하루 종일')}</span><b>${esc(n)}</b></div>`).join('')}` : ''}
    ${(b.todos || []).length ? `<div class="vb-h">✅ 할 일</div>${b.todos.map(([n, d, done]) => `<div class="kv"><span>${done ? '✔️' : '○'} ${esc(n)}</span><b>${d ? `${+d.slice(5, 7)}/${+d.slice(8)} 마감` : ''}</b></div>`).join('')}` : ''}</div>`);
}
// ☰ 지난 대화 목록 (로그인하면 진짜 대화)
async function fillPast(again) {
  const el = $('#pastList'); if (!el || !saving()) return;
  if (!again) window.VSync?.pull().then(ch => ch && fillPast(true)); // 다른 기기 대화가 새로 왔으면 다시 그려요
  const cs = (await IDB.all('convos').catch(() => [])).filter(c => c.uid === user.id && !isMainId(c.id) && (!c.mode || !window.DGMode || c.mode === DGMode.cur())).sort((a, b) => (b.up || b.at) - (a.up || a.at)).slice(0, 8); // H5: 지금 모드 대화만
  el.innerHTML = cs.length ? cs.map(c => `<div class="past press" data-past="${c.id}">${esc(c.title)}<small>${dayHead(c.up || c.at)}</small></div>`).join('')
    : '<div class="past muted">아직 지난 대화가 없어요</div>';
}

// ───────── 17단계 나 탭과 설정 ─────────
// 딸기 설정은 이 기기(localStorage) + 서버 ai_profile.settings.ddalgi 에 같이 둬요 (AI 비서 설정 칸은 그대로 두고 이 칸만 더해요)
const FZ = [['작게', .92], ['보통', 1], ['크게', 1.12], ['아주 크게', 1.25]];
const THEMES = [['auto', '기기 따라'], ['light', '☀️ 밝게'], ['dark', '🌙 어둡게']];
const prefs = () => ({ fz: 1, theme: 'auto', ...store('ddalgi.prefs', {}) });
function applyPrefs(p = prefs()) {
  document.documentElement.style.setProperty('--fz', p.fz || 1); // 말풍선·카드 글자 크기 (줄바꿈도 다시 맞춰져요)
  if (!['dark', 'light'].includes(Q.get('theme'))) { if (p.theme === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = p.theme; }
}
applyPrefs();
async function savePrefs(patch) {
  const p = { ...prefs(), ...patch, at: Date.now() }; keep('ddalgi.prefs', p); applyPrefs(p);
  syncUp();
}
// 서버에 올리기: 꾸민 모습·글자 크기·화면 밝기·레벨 (다른 기기에서도 같은 딸기)
let syncT = 0;
function syncUp() {
  clearTimeout(syncT);
  syncT = setTimeout(async () => {
    if (!saving()) return;
    try {
      const { data } = await sb.from('ai_profile').select('settings').maybeSingle();
      const sv = data?.settings || {};
      const dd = { ...(sv.ddalgi || {}), look: LOOK, prefs: prefs(), lvl: store('ddalgi.lvl', {}), at: Date.now() };
      if (data) await sb.from('ai_profile').update({ settings: { ...sv, ddalgi: dd } }).eq('user_id', user.id);
    } catch (e) {}
  }, 800);
}
async function syncDown() {
  if (!saving()) return false;
  try {
    const { data } = await sb.from('ai_profile').select('settings').maybeSingle();
    const dd = data?.settings?.ddalgi; if (!dd) return false;
    const mine = Math.max(prefs().at || 0, store('ddalgi.lookAt', 0));
    if ((dd.at || 0) <= mine) return false;
    if (dd.look) { LOOK = { ...LOOK0, ...dd.look }; saveLook(); }
    if (dd.prefs) { keep('ddalgi.prefs', { ...dd.prefs, at: dd.at }); applyPrefs(); }
    if (dd.lvl) keep('ddalgi.lvl', { ...store('ddalgi.lvl', {}), ...dd.lvl });
    keep('ddalgi.lookAt', dd.at);
    return true;
  } catch (e) { return false; }
}

// 레벨·경험치: 맡긴 일이 많을수록 차올라요 (대화 10 · 주문 20 · 예약/지켜보기 30 · 사진·파일 5 · 브리핑 본 날 5)
const XP_OF = { chat: 10, receipt: 20, book: 30, photo: 5, doc: 5, brief: 5 };
const lvOf = xp => { let lv = 1, need = 50, base = 0; while (xp >= base + need) { base += need; lv++; need = 50 + (lv - 1) * 25; } return { lv, cur: xp - base, need }; };
const LVNAME = ['', '새싹 딸기', '초록 딸기', '발그레 딸기', '빨간 딸기', '달콤 딸기', '왕딸기', '딸기 박사', '전설의 딸기'];
const lvName = lv => LVNAME[Math.min(lv, LVNAME.length - 1)] + (lv >= LVNAME.length ? ` ${lv - LVNAME.length + 2}` : '');

// 레벨 점수 (v0.35.0): 대화·브리핑·주문·사진이 모든 기기에서 같아져서 그냥 한 번 세면 돼요.
// 지워도 점수가 줄지 않게 가장 높았던 점수를 서버 settings.ddalgi.xpT에 적어요. (xp 칸은 v0.34.2의 기기별 점수 — 그때 점수보다 낮아지지 않게 읽기만)
const xpOf = l => l.reduce((s, x) => s + (XP_OF[x.k] || 0) * (x.x || 1), 0); // 메인 대화는 하나뿐이라 내가 한 말 5번마다 대화 하나로 세요 (v0.41.0)
async function xpAll(items, prof) {
  const d = prof?.ddalgi || {}, old = Object.values(d.xp || {}).reduce((s, v) => s + (+v || 0), 0);
  const best = Math.max(+d.xpT || 0, old, xpOf(items.filter(x => x.k !== 'book')));
  if (best > (+d.xpT || 0)) try {
    const { data } = await sb.from('ai_profile').select('settings').maybeSingle();
    if (data) { const sv = data.settings || {}, dd = sv.ddalgi || {}; await sb.from('ai_profile').update({ settings: { ...sv, ddalgi: { ...dd, xpT: Math.max(best, +dd.xpT || 0) } } }).eq('user_id', user.id); }
  } catch (e) {}
  return best + xpOf(items.filter(x => x.k === 'book')); // 지켜보기는 서버 일에서 세요
}

// 보관함에서 지우기 전에 지금 점수를 적어 둬요 — 지켜보기는 서버 일에서 세니, 지우는 만큼 바탕 점수에 옮겨요 (v0.43.0)
async function keepXp(all, gone) {
  const read = async () => (await sb.from('ai_profile').select('settings').maybeSingle()).data?.settings;
  const total = await xpAll(all, await read() || {}), g = xpOf(gone.filter(x => x.k === 'book')); if (!g) return;
  const sv = await read(); if (!sv) return; const dd = sv.ddalgi || {}, want = total - xpOf(all.filter(x => x.k === 'book')) + g;
  await sb.from('ai_profile').update({ settings: { ...sv, ddalgi: { ...dd, xpT: Math.max(want, +dd.xpT || 0) } } }).eq('user_id', user.id);
}

// 예약해 둔 일·진행 중인 일·기억 읽기 (AI 비서와 같은 자리)
async function loadMe() {
  const [items, tasks, prof, workers, phone, subs] = await Promise.all([
    vaultItems().catch(() => []),
    sb.from('ai_tasks').select('id,kind,title,status,spec,step,created_at').in('status', ['queued', 'running', 'need_ok']).then(r => r.data || [], () => []),
    sb.from('ai_profile').select('settings').maybeSingle().then(r => r.data?.settings || {}, () => ({})),
    sb.from('ai_workers').select('*').then(r => r.data || [], () => []),
    sb.from('ai_phone_cal').select('*').then(r => r.data || [], () => []),
    sb.from('ai_push_subs').select('endpoint,created_at').then(r => r.data || [], () => []),
  ]);
  const mem = await sb.from('ai_items').select('id,data').eq('kind', 'memo').eq('deleted', false).then(r => r.data || [], () => []);
  const xp = await xpAll(items, prof);
  return { xp, items, tasks, prof, workers, phone, subs, mem: mem.map(m => ({ id: m.id, text: m.data?.text || m.data?.title || '' })).filter(m => m.text) };
}
const DAYK = '일월화수목금토';
function rtWhen(r) {
  const d = r.days || [], dd = d.length === 7 || !d.length ? '매일' : d.join() === '1,2,3,4,5' ? '평일' : d.join() === '0,6' ? '주말' : d.map(i => DAYK[i]).join('·');
  return r.from && r.until && r.from === r.until ? `${+r.from.slice(5, 7)}/${+r.from.slice(8)} 한 번` : dd + (r.until ? ` · ${+r.until.slice(5, 7)}/${+r.until.slice(8)}까지` : '');
}
function SAMPLE_ME() {
  return { sample: true, items: VSAMPLE(), mem: [{ id: 'm1', text: '3학년 2반 담임이에요' }, { id: 'm2', text: '목요일 6교시는 동아리' }, { id: 'm3', text: '커피는 아이스 아메리카노' }],
    tasks: [{ id: 'k1', kind: 'watch', title: '운동화 29,000원 나오면 알림', status: 'running', step: '5분마다 보는 중' }],
    prof: { brief: { on: true, time: '07:30' }, routines: [{ id: 'r1', title: '아침 약', time: '07:00', days: [0, 1, 2, 3, 4, 5, 6], on: true, remind: true }, { id: 'r2', title: '다음 주 일정 정리', time: '16:00', days: [5], on: true }] },
    workers: [{ name: '학교 PC', last_seen: new Date().toISOString() }], phone: [{ synced_at: new Date().toISOString(), app_version: '0.5.0' }], subs: [{}, {}] };
}
const agoShort = t => { if (!t) return '소식 없음'; const m = Math.round((Date.now() - new Date(t)) / 6e4); return m < 2 ? '방금' : m < 60 ? `${m}분 전` : m < 1440 ? `${Math.round(m / 60)}시간 전` : `${Math.round(m / 1440)}일 전`; };

function meHtml(D) {
  const xp = D.xp ?? xpOf(D.items), L = lvOf(xp), pct = Math.round(L.cur / L.need * 100);
  const rts = (D.prof.routines || []).filter(r => r.on !== false && !(r.until && r.until < ymd()));
  const at = D.tasks.filter(t => t.spec?.at && t.status === 'queued');
  const run = D.tasks.filter(t => !at.includes(t));
  const br = D.prof.brief || {};
  const p = prefs();
  const sec = (t, inner, more = '') => `<section class="me-sec pop"><h4>${t}${more}</h4>${inner}</section>`;
  return { xp, L, html: `
  <div class="me-top pop"><button class="me-bot press" id="meBot" title="다시 꾸미기">${bot({ size: 120, id: 'meBotSvg' })}<span class="me-edit">✏️ 꾸미기</span></button>
    <b class="me-name">${esc(LOOK.name || '딸기')}</b><span class="me-lv">Lv.${L.lv} · ${lvName(L.lv)}</span>
    <div class="xpbar"><i style="width:${pct}%"></i></div><small class="muted">다음 레벨까지 ${L.need - L.cur}점 · 일을 맡길수록 차올라요</small></div>
  ${sec('🧠 딸기가 기억하는 것', D.mem.length ? D.mem.slice(0, 30).map(m => `<div class="me-row" data-mem="${esc(m.id)}"><span>${esc(m.text)}</span><button class="x" aria-label="지우기">✕</button></div>`).join('') : '<p class="muted">아직 기억하는 게 없어요. 대화하다 「기억해 줘」라고 하면 여기 쌓여요.</p>', D.mem.length ? `<small>${D.mem.length}개</small>` : '')}
  ${sec('⏰ 정해 둔 알림·일', (rts.length || at.length ? '' : '<p class="muted">정해 둔 알림·반복 일이 없어요.</p>')
    + at.map(t => `<div class="me-row"><span>📅 ${esc(t.spec?.what || t.title)}</span><small>${new Date(t.spec.at).getMonth() + 1}/${new Date(t.spec.at).getDate()} ${new Date(t.spec.at).getHours()}:${p2(new Date(t.spec.at).getMinutes())}</small></div>`).join('')
    + rts.map(r => `<div class="me-row"${r.id ? ` data-rt="${esc(r.id)}"` : ''}><span>${r.remind ? '🔔' : '🔁'} ${esc(r.title || r.text || '')}</span><small>${rtWhen(r)} ${esc(r.time || '')}</small>${r.id ? '<button class="x" aria-label="지우기">✕</button>' : ''}</div>`).join(''))}
  ${sec('⚙️ 진행 중인 일', run.length ? run.map(t => `<div class="me-row press" data-go3="1"><span>${t.kind === 'watch' ? '👀' : '🖥️'} ${esc(t.spec?.what || t.title)}</span><small class="${t.status === 'need_ok' ? 'warn' : ''}">${t.status === 'need_ok' ? '허락 기다림' : esc(t.step || (t.status === 'queued' ? '기다리는 중' : '하는 중'))}</small></div>`).join('') : '<p class="muted">지금 하는 일이 없어요.</p>')}
  ${sec('🛠️ 설정', `${window.h2Rows ? h2Rows(D) : ''}
    <div class="set" data-set="noti"><span>🔔 알림</span><small>아침 브리핑 ${br.on ? br.time || '07:30' : '꺼짐'} · 알림 받는 기기 ${D.subs.length}대</small></div>
    <div class="set" data-set="voice"><span>🗣️ 목소리</span><small>${esc(vstyle().n.replace(/^\S+\s/, ''))} · ${esc((LOOK.voice || '기본 목소리').replace(/^(Microsoft|Google)\s+/, ''))}</small></div>
    <div class="set" data-set="fz"><span>🔤 글자 크기</span><small>${(FZ.find(f => f[1] === p.fz) || FZ[1])[0]}</small></div>
    <div class="set" data-set="theme"><span>🌗 다크 모드</span><small>${THEMES.find(t => t[0] === p.theme)[1]}</small></div>
    <div class="set" data-set="log"><span>📜 딸기가 한 일</span><small>모두 기록 · 언제든 열어 봐요</small></div>
    <div class="set" data-set="cost"><span>💰 비용</span><small>모두 무료 · 구독·결제 없음</small></div>
    <div class="set" data-set="dev"><span>📱 연결된 기기</span><small>PC ${D.workers.length}대 · 폰 ${D.phone.length}대</small></div>
    <div class="set" data-set="priv"><span>🔒 개인정보</span><small>무엇을 어디에 두나요</small></div>
    <div class="set" data-set="upd"><span>🔄 앱 업데이트</span><small>지금 ${$('.ttl small')?.textContent || ''} · 눌러서 새 버전 받기</small></div>
    <div class="set danger" data-set="del"><span>🗑️ 계정 삭제</span><small></small></div>`)}
  <p class="muted me-foot">딸기 ${$('.ttl small')?.textContent || ''} · ${user ? esc(user.email || '') : '로그인 안 함'}</p>` };
}
// 레벨이 오르면 통 튀어 오르며 축하
function lvCelebrate(L) {
  const b = $('#meBot'); if (!b) return;
  b.classList.remove('lvup'); void b.offsetWidth; b.classList.add('lvup'); buzz('levelup');
  const box = $('.me-top');
  for (let i = 0; i < 18; i++) { const s = document.createElement('i'); s.className = 'cf'; s.textContent = ['🍓', '✨', '🎉', '💗'][i % 4]; s.style.left = 50 + (Math.random() * 70 - 35) + '%'; s.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px'); s.style.animationDelay = Math.random() * .25 + 's'; box.appendChild(s); setTimeout(() => s.remove(), 1800); }
  setTimeout(() => toast(`🎉 레벨 업! Lv.${L.lv} ${lvName(L.lv)}`), 350);
}
async function openSet(k, D, redraw) {
  buzz(); const p = prefs();
  if (window.H2_SET?.[k]) return H2_SET[k](D, redraw); // H2: AI·구글·PC 일꾼·폰 캘린더·날씨·학교·백업 (settings.js)
  if (k === 'cost') return costSheet();
  if (k === 'upd') return window.verCheck?.(true); // 🔄 앱 업데이트 단추 (v0.28.2)
  if (k === 'log') return logSheet();
  if (k === 'fz') {
    const el = sheet(`<div class="sh-h">🔤 <b>글자 크기</b></div><div class="seg">${FZ.map(([l, v]) => `<button class="${v === p.fz ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
      <div class="fz-prev" style="--fz:${p.fz}"><div class="main-like"><div class="row bot"><div class="bubble">오늘은 일정 2개, 할 일 3개가 있어요. 10시 40분에 동학년 협의회가 있어요.</div></div><div class="row me"><div class="bubble">고마워!</div></div></div></div>
      <div class="btns"><button class="btn berry" data-close="1">다 됐어요</button></div>`);
    el.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; buzz(); savePrefs({ fz: +b.dataset.v }); el.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('.fz-prev').style.setProperty('--fz', b.dataset.v); redraw(); };
  }
  if (k === 'theme') {
    const el = sheet(`<div class="sh-h">🌗 <b>다크 모드</b></div><div class="seg">${THEMES.map(([v, l]) => `<button class="${v === p.theme ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div><div class="btns"><button class="btn berry" data-close="1">다 됐어요</button></div>`);
    el.querySelector('.seg').onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; buzz(); savePrefs({ theme: b.dataset.v }); el.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b)); redraw(); };
  }
  if (k === 'voice') {
    // 🗣️ 목소리: 위는 딸기 안에서 고르는 목소리 모양(높낮이·빠르기), 아래는 폰에 들어 있는 목소리 (v0.28.3)
    const el = sheet(`<div class="sh-h">🗣️ <b>목소리</b></div>
      <p class="muted">🎚️ 목소리 모양 — 눌러서 바로 들어 봐요</p>
      <div class="vgrid">${VSTYLE.map(v => `<button class="${vstyle().k === v.k ? 'on' : ''}" data-vs="${v.k}"><b>${v.n}</b><small>${v.d}</small></button>`).join('')}</div>
      <p class="muted">📱 폰 목소리</p><div id="vBox"><p class="muted">목소리를 불러오고 있어요…</p></div>
      <div class="btns"><button class="btn white" data-play="1">🔊 들어 보기</button><button class="btn berry" data-close="1">다 됐어요</button></div>`);
    const hello = () => { if (!sayAloud(`안녕하세요! 저는 ${LOOK.name || '딸기'}${iyeyo(LOOK.name || '딸기')}.`, LOOK)) toast('이 브라우저는 읽어 주기가 없어요'); };
    const save = () => { saveLook(); keep('ddalgi.lookAt', Date.now()); syncUp(); redraw(); };
    voicesReady().then(all => {
      const box = el.querySelector('#vBox'); if (!box) return;
      const ko = all.filter(v => /^ko/i.test(v.lang)), list = ko.length ? ko : all;
      box.innerHTML = !('speechSynthesis' in window) ? '<p>이 브라우저는 읽어 주기가 없어요.</p>'
        : list.length ? `<div class="vlist">${[{ name: '' }, ...list].map(v => `<button class="${(LOOK.voice || '') === v.name ? 'on' : ''}" data-v="${esc(v.name)}">${v.name ? esc(v.name.replace(/^(Microsoft|Google)\s+/, '')) : '기본 목소리'}</button>`).join('')}</div>${list.length < 2 ? '<p class="muted" style="font-size:var(--fs-xs)">폰 목소리가 하나뿐이에요. 위의 목소리 모양으로 바꿔 보세요. (폰 설정 → 텍스트 음성 변환에서 다른 목소리를 받으면 여기에도 나올 수 있어요)</p>' : ''}`
        : '<p class="muted">폰 목소리 목록을 못 받았어요. 기본 목소리로 읽어요. 위의 목소리 모양은 그대로 돼요.</p>';
    });
    el.onclick = e => {
      if (e.target.closest('[data-play]')) return hello();
      const vs = e.target.closest('[data-vs]');
      if (vs) { buzz(); LOOK.vstyle = vs.dataset.vs; el.querySelectorAll('[data-vs]').forEach(x => x.classList.toggle('on', x === vs)); hello(); save(); return; }
      const b = e.target.closest('.vlist [data-v]'); if (!b) return; buzz();
      LOOK.voice = b.dataset.v; el.querySelectorAll('.vlist button').forEach(x => x.classList.toggle('on', x === b)); hello(); save();
    };
  }
  if (k === 'noti') {
    const br = { on: false, time: '07:30', ...(D.prof.brief || {}) };
    const el = sheet(`<div class="sh-h">🔔 <b>알림</b></div>
      <div class="kv"><span>☀️ 아침 브리핑 알림</span><button class="tg ${br.on ? 'on' : ''}" id="bOn" aria-label="켜기·끄기"><i></i></button></div>
      <div class="kv"><span>보내는 시각</span><input type="time" id="bTime" value="${esc(br.time)}" class="field" style="width:120px;height:38px;margin:0"></div>
      <div class="kv"><span>🏠 쉬는 날(주말·방학) <small class="muted">비우면 같은 시각</small></span><input type="time" id="bTime2" value="${esc(br.time_off || '')}" class="field" style="width:120px;height:38px;margin:0"></div>
      <div class="kv"><span>알림 받는 기기</span><b>${D.subs.length}대</b></div>
      <div class="kv"><span>📱 이 기기에서 딸기로 받기</span><button class="tg" id="pHere" aria-label="이 기기 알림 켜기·끄기"><i></i></button></div>
      <p class="muted">아침 브리핑·반복 알림·PC 일꾼 소식이 와요. 「✋ 허락이 필요해요」 알림은 알림에서 바로 [허락]/[안 함]을 눌러요. 딸기로 받기를 켜면 이 기기의 옛 AI 비서 알림은 저절로 꺼져요(두 번 오지 않게).</p>
      <div class="btns"><button class="btn white" id="bTest">📨 시험 알림</button><button class="btn berry" id="bSave">저장</button></div>`);
    el.querySelector('#bTest').onclick = async e => {
      if (D.sample) return toast('로그인하면 받아 볼 수 있어요'); const b = e.currentTarget; b.disabled = true;
      try { const { data, error } = await sb.functions.invoke('ai-google', { body: { action: 'push_test' } }); if (error || data?.error) throw new Error(data?.error || error.message); toast(data?.sent ? `📨 알림 ${data.sent}곳에 보냈어요` : '알림 받을 기기가 아직 없어요. 「이 기기에서 딸기로 받기」부터 켜 주세요'); }
      catch (er) { toast('⚠️ ' + er.message); } finally { b.disabled = false; }
    };
    el.querySelector('#bOn').onclick = e => { buzz(); e.currentTarget.classList.toggle('on'); };
    const ph = el.querySelector('#pHere'); pushOn().then(on => ph.classList.toggle('on', on));
    ph.onclick = async () => { buzz(); if (D.sample) return toast('로그인하면 켤 수 있어요'); const on = ph.classList.contains('on'); const ok = on ? await pushOff() : await pushHere(); if (ok) ph.classList.toggle('on', !on); };
    el.querySelector('#bSave').onclick = async () => {
      if (D.sample) { $('.sh-scrim')?.remove(); return toast('로그인하면 진짜로 바뀌어요'); }
      const t2 = el.querySelector('#bTime2').value, nb = { ...br, on: el.querySelector('#bOn').classList.contains('on'), time: el.querySelector('#bTime').value || '07:30' };
      if (t2 && t2 !== nb.time) nb.time_off = t2; else delete nb.time_off;
      try {
        await profEdit(() => ({ brief: nb }), nb.on ? `🔔 아침 브리핑 ${nb.time}로 맞춤` : '🔕 아침 브리핑 끔');
        D.prof.brief = nb; $('.sh-scrim')?.remove(); toast(nb.on ? `☀️ 아침 ${nb.time}에 브리핑 알림을 보내요` : '아침 브리핑 알림을 껐어요'); redraw();
      } catch (e) { toast('⚠️ 저장하지 못했어요. 인터넷을 확인해 주세요'); }
    };
  }
  if (k === 'dev') {
    sheet(`<div class="sh-h">📱 <b>연결된 기기</b></div>
      ${D.workers.map(w => `<div class="kv"><span>🖥️ ${esc(w.name || w.id || 'PC 일꾼')}</span><b>${agoShort(w.last_seen)}</b></div>`).join('') || '<div class="kv"><span>🖥️ PC 일꾼</span><b>없음</b></div>'}
      ${D.phone.map(ph => `<div class="kv"><span>📱 캘린더 다리${ph.app_version ? ' ' + esc(ph.app_version) : ''}</span><b>${agoShort(ph.synced_at)}</b></div>`).join('') || '<div class="kv"><span>📱 캘린더 다리</span><b>없음</b></div>'}
      <div class="kv"><span>🔔 알림 받는 기기</span><b>${D.subs.length}대</b></div>
      <p class="muted">기기를 더하거나 빼는 법은 🔗 연결 화면에 있어요.</p>
      <div class="btns"><button class="btn white" data-close="1">닫기</button><button class="btn berry" id="toConn">🔗 연결 화면</button></div>`).querySelector('#toConn').onclick = () => { $('.sh-scrim')?.remove(); show(4); };
  }
  if (k === 'priv') {
    const el = sheet(`<div class="sh-h">🔒 <b>개인정보</b></div>
      <p class="lead">무엇을 어디에 두나요</p>
      <div class="kv"><span>📱 이 기기 안에만</span><b>${window.VSync?.on ? '배송지 · 배송 메시지(잠가 둬요)' : '대화록 · 사진 · 파일 · 브리핑 기록 · 주문 기록'}</b></div>
      <div class="kv"><span>☁️ 내 서버(내 계정만 봐요)</span><b>할 일 · 일정 · 기억 · 지켜보기 일 · 딸기 모습·설정${window.VSync?.on ? ' · 대화록 · 사진 · 파일 · 브리핑 · 주문 기록' : ''}</b></div>
      <p>딸기는 돈을 쓰지 않고, 결제·개인정보 보내기는 늘 먼저 물어봐요(예약은 하지 않아요). 비밀번호는 저장하지 않아요.</p>
      <div class="btns"><button class="btn white" id="wipe">🧹 ${window.VSync?.on ? '보관함 모두 비우기' : '이 기기 보관함 비우기'}</button></div>`);
    el.querySelector('#wipe').onclick = async e => {
      if (window.VSync?.on) { // v0.35.0: 다른 기기에서도 함께 지워져요
        $('.sh-scrim')?.remove();
        if (!await guard({ title: '보관함 모두 비우기', rows: [['지우는 것', '지난 대화 · 사진 · 파일 · 브리핑 · 주문 기록'], ['남는 것', '💬 메인 대화(보낸 사진·파일도) · 할 일 · 일정 · 기억 · 학급 자료']], warn: 'PC와 폰 모두에서 지워지고 되돌릴 수 없어요.', danger: true, ok: '꾹 눌러 지우기' })) return;
        clearTimeout(convoT); convoT = 0; CONVO = null; dropSides(); await SAVEQ;
        toast(await VSync.wipeAll() ? '보관함을 비웠어요. 메인 대화는 그대로예요' : '⚠️ 다 지우지 못했어요. 인터넷이 되면 다시 눌러 주세요'); redraw(true); return;
      }
      const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = '한 번 더 누르면 비워요'; return; }
      if (saving()) { for (const st of ['convos', 'files']) for (const x of await IDB.all(st).catch(() => [])) if (x.uid === user.id && !keepOnWipe(x)) await IDB.del(st, x.id).catch(() => {}); }
      dropSides(); // 두고 온 곁가지 대화도 함께 비워요
      ['ddalgi.briefs', 'ddalgi.orders', TCKEY].forEach(k => localStorage.removeItem(k));
      await window.Store?.clear().catch(() => {}); if (user) window.Store?.start(); // H1: 이 기기에 받아 둔 자료도 비우고 서버에서 다시 받아요
      $('.sh-scrim')?.remove(); toast('이 기기 보관함을 비웠어요. 메인 대화는 그대로예요'); redraw(true);
    };
  }
  if (k === 'del') {
    const el = sheet(`<div class="sh-h">🗑️ <b>계정 삭제</b></div>
      <p>계정을 지우면 서버에 있는 할 일·일정·기억·출결이 모두 사라져요.</p>
      <p class="muted">그래서 지금은 딸기에서 바로 지우지 않아요. 딸기만 그만 쓰려면 아래 단추로 이 기기의 딸기 자료를 지우고 로그아웃해요.</p>
      <div class="btns"><button class="btn white" data-close="1">그만두기</button><button class="btn berry" id="bye">딸기 자료 지우고 로그아웃</button></div>`);
    el.querySelector('#bye').onclick = async e => {
      flushConvo(); await SAVEQ; if (window.VSync?.on) await VSync.sync(); const left = window.VSync?.on ? await VSync.pending() : -1; // 나가기 전에 서버에 올려 둬요
      if (!await guard({ title: '딸기 자료 지우고 로그아웃', rows: [['지우는 것', '이 기기의 딸기 보관함·설정'], ['남는 것', left < 0 ? '서버의 할 일·일정·계정' : '서버의 할 일·일정·계정 · 서버에 올린 대화·사진']], warn: left < 0 ? '이 기기의 대화록·사진·파일은 되돌릴 수 없어요.' : left ? `아직 서버에 못 올린 ${left}개는 되돌릴 수 없어요.` : '다시 로그인하면 대화·사진이 돌아와요.', danger: true, ok: '꾹 눌러 지우기' })) return; // 🛡️
      actLog('👋 딸기 자료 지우고 로그아웃'); await LOGQ;
      if (saving()) for (const st of ['convos', 'files']) for (const x of await IDB.all(st).catch(() => [])) if (x.uid === user.id) await IDB.del(st, x.id).catch(() => {});
      Object.keys(localStorage).filter(k => k.startsWith('ddalgi.')).forEach(k => localStorage.removeItem(k));
      try { await sb.auth.signOut(); } catch (e2) {} user = null; await window.Store?.clear().catch(() => {}); $('.sh-scrim')?.remove(); show(0);
    };
  }
}

// ───────── 4단계 화면 6개 ─────────
const SCREENS = {
  // 0. 첫 실행과 가입 (7단계)
  0: { name: '🌱 시작', async run(tok, opt = {}) {
    phone.className = 'phone' + (phone.classList.contains('scr-back') ? ' scr-in scr-back' : phone.classList.contains('scr-in') ? ' scr-in' : ''); // 23단계 전환은 남겨요
    phone.innerHTML = statusBar() + `<div class="start">
      <div class="st-top">${bot({ size: 150, id: 'headBot' })}</div>
      <div class="st-text"><h1>나만의 AI 에이전트, 딸기</h1><div class="roll" id="roll"></div></div>
      <div class="st-btns"><button class="btn berry big press" id="emailGo">✉️ 이메일로 시작하기</button><button class="link press" id="guest">로그인 없이 둘러보기</button></div></div>
      <div class="scrim" data-act="close"></div>
      <form class="sheet" id="sheet" onsubmit="return false"><div class="grab"></div><h2>이메일로 시작하기</h2>
        <div class="sub">AI 비서 계정이 있으면 그대로 로그인하면 돼요</div>
        <input class="field" id="aEmail" type="email" placeholder="이메일" autocomplete="email">
        <input class="field" id="aPw" type="password" placeholder="비밀번호 (6자 이상)" autocomplete="current-password">
        <div class="err" id="err"></div>
        <div class="btns"><button class="btn berry big press" id="aLogin">로그인</button><button class="btn white press" id="aSignup" style="height:50px">처음이에요, 가입하기</button></div>
      </form><div class="toast" id="toast"></div>` +
      (opt.skipSplash ? '' : `<div class="splash" id="splash">${bot({ size: 120 })}<div class="brand">${bot({ size: 22 })}딸기</div></div>`);
    // 3초마다 바뀌는 한 줄
    const lines = ['메일을 정리해 줘요 ✉️', '필요한 걸 사 와요 🛒', '빈자리를 지켜봐요 🚌', '아침마다 오늘을 알려 줘요 ☀️'];
    let i = 0; const roll = $('#roll');
    const put = t => { const sp = document.createElement('span'); sp.textContent = t; sp.className = 'enter'; roll.appendChild(sp); requestAnimationFrame(() => requestAnimationFrame(() => sp.className = '')); return sp; };
    let cur = put(lines[0]);
    every(() => { i = (i + 1) % lines.length; const old = cur; old.className = 'leave'; setTimeout(() => old.remove(), 400); cur = put(lines[i]); }, 3000);
    // 첫 화면(1초): 손 흔들며 그동안 로그인 상태를 불러와요
    if (!opt.skipSplash) {
      const sp = $('#splash'); setState('wave', sp.querySelector('.rb'));
      const check = sb ? sb.auth.getSession().then(r => r.data?.session?.user || null).catch(() => null) : Promise.resolve(null);
      const [u] = await Promise.all([check, sleep(1100)]); if (tok !== token) return;
      user = u;
      if (user && !DEMO) { sp.classList.add('out'); await sleep(300); if (tok === token) goApp(true, true); return; }
      sp.classList.add('out'); setTimeout(() => sp.remove(), 400);
    }
    setState('wave'); later(() => setState(''), 1800);
    // 단추
    const sheet = $('#sheet'), err = $('#err'), em = $('#aEmail'), pw = $('#aPw');
    const say = (t, info) => { err.textContent = t; err.classList.toggle('info', !!info); };
    const bad = (t, el) => { buzz('fail'); say(t); const x = el || sheet; x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); };
    $('#emailGo').onclick = () => { buzz(); phone.classList.add('open'); setTimeout(() => em.focus(), 320); };
    $('#guest').onclick = () => { buzz(); goApp(false); };
    const auth = async signup => {
      buzz();
      if (!sb) return bad('지금은 서버에 연결할 수 없어요. 인터넷을 확인해 주세요');
      const email = em.value.trim(), password = pw.value;
      if (!/^\S+@\S+\.\S+$/.test(email)) return bad('이메일을 다시 확인해 주세요', em);
      if (password.length < 6) return bad('비밀번호는 6자 이상이에요', pw);
      $('#aLogin').disabled = $('#aSignup').disabled = true; say(signup ? '가입하는 중...' : '로그인하는 중...', true);
      let r; try { r = signup ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } }) : await sb.auth.signInWithPassword({ email, password }); }
      catch (e) { r = { error: { message: '인터넷 연결을 확인해 주세요' } }; }
      $('#aLogin').disabled = $('#aSignup').disabled = false;
      if (r.error) {
        const m = r.error.message || '';
        return bad(/already registered/i.test(m) ? '이미 가입한 이메일이에요. [로그인]을 눌러 주세요'
          : /not confirmed/i.test(m) ? '아직 메일 확인 전이에요. 메일함(스팸함도)의 확인 링크를 누른 뒤 로그인해 주세요'
          : /rate limit/i.test(m) ? '메일을 너무 자주 보냈어요. 1시간쯤 뒤에 다시 해 주세요'
          : /Invalid login/i.test(m) ? '이메일이나 비밀번호가 틀렸어요. 다시 넣어 주세요' : '잘 안 됐어요: ' + m);
      }
      if (signup && !r.data?.session) return say('가입 신청했어요! 📧 메일함(스팸함도)에서 확인 링크를 누른 뒤 [로그인]을 눌러 주세요', true);
      user = r.data.user; pw.value = ''; buzz('ok');
      setState('happy'); say('반가워요! 🍓', true); await sleep(900); if (tok === token) goApp(true);
    };
    $('#aLogin').onclick = () => auth(false);
    $('#aSignup').onclick = () => auth(true);
    pw.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) auth(false); };
    if (DEMO) { await sleep(2600); if (tok !== token) return; $('#emailGo').classList.add('pressing'); await sleep(160); $('#emailGo').classList.remove('pressing'); phone.classList.add('open'); await sleep(2400); }
  } },

  // 1. 아침 브리핑 (10단계: 로그인하면 AI 비서의 진짜 자료, 아니면 예시)
  1: { name: '☀️ 브리핑', async run(tok, opt = {}) {
    const foot = `<div class="foot">${inputBar()}${tabs(0)}</div>`;
    if (opt.side) { // ✨ 새 대화: 메인 대화는 두고 잠깐 따로 (브리핑 없이 빈 창)
      frame({ head: headChat(), between: SIDEBAR, foot }); CONVO.side = true; useHist(CONVO); chatLive = true;
      await botSays(tok, '새 대화예요. 무엇을 도와드릴까요? 🍓', { think: 300 }); return;
    }
    frame({ head: headChat(), between: SUGBAR, foot }); useHist(CONVO);
    chatLive = true; // 탭을 옮겨도 이 대화를 두고 가요(CHATS)
    sugBar(tok); // H4: 🧭 맡겨 볼 만한 일 → 위 한 줄 카드
    await attachMain(); if (tok !== token) return; // 💬 늘 이어지는 메인 대화 (v0.41.0)
    if (CONVO.bday === ymd()) { await tellDeliveries(tok); return; }
    await briefFlow(tok);
    await sleep(1500);
    if (DEMO && tok === token) { openLp($('#main .row.bot .bubble')); await sleep(1800); closeLp(); } // 길게 누르기 메뉴 보여 주기
  } },

  // 2. 주문 (11단계) — AI 비서 메모·할 일에서 살 것 찾기, 없으면 예시
  2: { name: '🛒 주문', async run(tok, opt = {}) {
    frame({ head: headChat(), foot: `<div class="foot">${inputBar()}${tabs(0)}</div>` });
    let L = opt.text ? { from: '💬 내 말', text: opt.text, items: parseList(opt.text) } : null;
    if (!opt.text) { await tellDeliveries(tok); if (tok !== token) return; }
    if (!L) {
      const think = botSays(tok, '살 것 목록을 찾아볼게요 🔍', { think: 500, state: 'work' });
      const [ok, ls] = await Promise.all([think, DEMO ? [] : findLists()]); if (!ok || tok !== token) return;
      if (ls === null) toast('⚠️ 기억을 읽지 못했어요');
      L = ls?.[0] || { from: '예시', text: '', sample: true, items: ['색연필', '스케치북', '물풀', '가위', 'A4 복사지', '크레파스', '지우개'],
        prices: { '색연필': 6500, '스케치북': 3000, '물풀': 1200, '가위': 2500, 'A4 복사지': 24900, '크레파스': 5800, '지우개': 900 } };
    }
    await shopFlow(tok, L);
  } },

  // 3. 브라우저 — 가격·빈자리 지켜보기 (예약은 뺐어요)
  3: { name: '🌐 브라우저', async run(tok) {
    frame({ head: headChat(), foot: `<div class="foot">${inputBar()}${tabs(0)}</div>` });
    // 12단계: 로그인돼 있으면 진짜로 (AI 비서 PC 일꾼에게 맡겨요). 아니면 아래 예시를 보여 줘요
    if (!DEMO && await whoAmI()) {
      if (tok !== token) return;
      const [w, { data: ts }] = await Promise.all([workerState(), sb.from('ai_tasks').select('*').gte('created_at', new Date(Date.now() - 864e5).toISOString()).order('created_at').limit(20)]);
      if (tok !== token) return;
      const run = (ts || []).filter(t => LIVE.includes(t.status)), fin = (ts || []).filter(t => !LIVE.includes(t.status) && Date.now() - new Date(t.created_at) < 3 * 3600e3);
      const live = [...fin.slice(-1), ...run].sort((a, b) => a.created_at.localeCompare(b.created_at)); // 25단계: 끝난 카드가 쌓여 맡기기 단추가 밀리지 않게 끝난 건 최근 하나만
      const wTxt = !w ? '🖥️ 아직 PC 일꾼이 연결돼 있지 않아요. 🙋 나 → ⚙️ 설정에서 PC 일꾼을 연결하면 제가 PC 창에서 가격·빈자리를 지켜봐 드려요.'
        : w.on ? `🖥️ <b>${esc(w.name)}</b> PC 일꾼이 켜져 있어요.` : `🖥️ <b>${esc(w.name)}</b> PC 일꾼이 지금 꺼져 있어요. 맡겨 두면 일꾼이 켜질 때 시작해요.`;
      if (!await botSays(tok, `${wTxt}${run.length ? ` 지금 하는 일 ${run.length}개를 보여 드릴게요.` : ''}${fin.length > 1 ? `<br><span class="muted">끝난 일 ${fin.length}개 중 마지막 것만 보여요.</span>` : ''}`, { think: 500 })) return;
      for (const t of live) watchTask(tok, t);
      if (!await botSays(tok, '지켜볼 페이지 주소와 찾을 글자(가격·「예약가능」 같은)를 알려 주시면, 나오는 순간 폰으로 알려 드려요.', { think: 500 })) return;
      brMenu();
      return;
    }
    // 로그인 안 했을 때 예시
    if (!await meSays(tok, '이 운동화 29,000원 되면 알려 줘')) return;
    if (!await botSays(tok, 'PC 일꾼이 5분마다 페이지를 보다가 29,000원이 나오면 폰으로 바로 알려 드려요. 사는 건 직접 해 주세요.', { state: 'work' })) return;
    addCard(`<div class="card"><div class="br-h">${bot({ size: 22 })}딸기의 브라우저<span class="tag" style="margin-left:auto">▶️ 지켜보는 중</span></div>
      <div class="br-s"><span class="live"></span><span>👀 3번째 확인 · 아직이에요</span></div>
      <div class="mini"><div class="mini-url">🔒 shop.example</div><div class="mini-page"><div class="mp-title">러닝화 · 34,000원</div><div class="mp-row"><b>찾는 글자</b>29,000원<span>아직</span></div></div></div></div>`);
    setState('');
  } },

  // 4. 앱과 서비스 연결 (14단계) — 로그인돼 있으면 진짜 연결 상태, 아니면 예시
  4: { name: '🔗 연결', async run(tok) {
    frame({
      head: `<header class="head page"><button class="round" data-act="back" aria-label="뒤로">${ic('back')}</button><b>앱과 서비스 연결</b><button class="round" id="cAdd" aria-label="연결 더하기">${ic('plus')}</button></header>`,
      between: `<div class="pills" id="pills">${CATS.map((c, i) => `<button class="pill ${i ? '' : 'on'}" data-c="${c}">${c}</button>`).join('')}</div>`,
    });
    main().innerHTML = '<div class="shot-wait">연결 상태를 보는 중...</div>';
    $('.body').insertAdjacentHTML('beforeend', `<label class="glass">${ic('search', 20)}<input placeholder="앱 또는 서비스 검색"></label>`);
    let S = DEMO ? null : await loadConn().catch(() => null); if (tok !== token) return;
    const real = !!S;
    if (!S) { S = {}; for (const k of ['gcal', 'gmail', 'gdrive', 'cool', 'phone', 'naver', 'coupang']) S[k] = { on: true, sub: '예시', free: k === 'naver' || k === 'coupang' }; }
    let cat = '전체', q = '';
    const stIcon = (sv, st) => sv.how === 'no' ? `<span class="st no">아직</span>` : `<span class="st ${st?.on ? (st.warn ? 'warn' : 'on') : 'off'}">${st?.on ? (st.warn ? '!' : ic('check', 16, 3)) : ic('plus', 16, 3)}</span>`;
    const draw = () => {
      const list = SVC.filter(x => (cat === '전체' || x.cat === cat) && (!q || (x.name + x.line).includes(q)));
      const order = x => x.how === 'no' ? 2 : S[x.k]?.on ? 0 : 1; // 연결된 것 → 연결할 수 있는 것 → 아직 못 하는 것
      main().innerHTML = (real ? '' : '<div class="muted" style="padding:8px 4px">로그인하면 진짜 연결 상태가 보여요. 지금은 예시예요.</div>')
        + list.sort((a, b) => order(a) - order(b)).map((x, i) => `<div class="svc pop press ${x.how === 'no' ? 'dim' : ''}" data-k="${x.k}" style="animation-delay:${i * 35}ms">
        <span class="logo" style="background:${x.color}">${x.mark}</span><span class="txt"><b>${x.name}</b><small>${esc(S[x.k]?.on && S[x.k].sub && real ? S[x.k].sub : x.line)}</small></span>${stIcon(x, S[x.k])}</div>`).join('')
        + (list.length ? '' : '<div class="shot-wait">찾는 서비스가 없어요</div>') + '<div style="height:80px"></div>';
    };
    draw();
    main().onclick = e => { const r = e.target.closest('.svc'); if (!r) return; const sv = SVC.find(x => x.k === r.dataset.k); if (!real && sv.how !== 'no') return toast('로그인하면 연결을 볼 수 있어요'); openSvc(sv, S[sv.k]); };
    $('#pills').onclick = e => { const p = e.target.closest('.pill'); if (!p) return; $('#pills .on').classList.remove('on'); p.classList.add('on'); cat = p.dataset.c; draw(); };
    $('.glass input').oninput = e => { q = e.target.value.trim(); draw(); };
    // ＋: 더 연결할 수 있는 것 모아 보기
    $('#cAdd').onclick = () => {
      const can = SVC.filter(x => x.how !== 'no' && !S[x.k]?.on);
      const el = sheet(`<div class="sh-h"><b>🔗 더 연결하기</b></div>${can.length ? `<p class="lead">🍓 연결하면 딸기가 더 많은 일을 할 수 있어요</p>${can.map(x => `<div class="svc" data-k="${x.k}"><span class="logo" style="background:${x.color}">${x.mark}</span><span class="txt"><b>${x.name}</b><small>${x.line}</small></span><span class="st off">${ic('plus', 16, 3)}</span></div>`).join('')}` : '<p>할 수 있는 건 모두 연결돼 있어요 🎉</p>'}<div class="btns"><button class="btn white" data-close="1">닫기</button></div>`);
      el.onclick = e => { const r = e.target.closest('.svc'); if (r) openSvc(SVC.find(x => x.k === r.dataset.k), S[r.dataset.k]); };
    };
    if (real) { const pb = connProblems(S); if (pb.length) setTimeout(() => toast(`🔌 ${pb.map(x => x[0]).join('·')} 연결을 확인해 주세요`), 600); }
    if (DEMO) {
      await sleep(1800); if (tok !== token) return; $('[data-c="학교"]').click();
      await sleep(1600); if (tok !== token) return; $('[data-c="전체"]').click();
      await sleep(600); if (tok !== token) return; main().scrollTo({ top: 300, behavior: 'smooth' });
    }
    await sleep(1800);
  } },

  // 5. 둘러보기 (15단계) — 로그인돼 있으면 진짜로 찾은 제안, 아니면 예시
  5: { name: '🧭 둘러보기', async run(tok) {
    frame({ head: `<header class="head page">${lifeTab() ? '<span class="round ghost"></span>' : `<button class="round" data-act="back" aria-label="뒤로">${ic('back')}</button>`}<b>🧭 맡겨 볼 만한 일</b><span class="round ghost"></span></header>`, foot: `<div class="foot">${tabs(lifeTab() ? 2 : 0)}</div>` }); // H4: 대화 위 카드로도, H5: 🏠 일상 모드면 아래 가운데 탭으로도
    const SAMPLE_SUG = [
      ['📝', '체험학습 보고서 초안 써 둘까요?', '마감이 이틀 남았어요. 계획서와 사진을 보고 초안을 만들어 둘게요.'],
      ['🧾', '결석 서류 2명이 아직이에요', '지난주 결석한 학생 둘의 서류가 안 들어왔어요. 보호자께 보낼 안내 글을 써 둘까요?'],
      ['👀', '운동화 가격 지켜보는 중', '29,000원이 되면 바로 알려 드릴게요.', 1],
      ['📦', '교실 준비물이 떨어져 가요', '지난 주문에서 두 달이 지났어요. 색종이·풀을 다시 담아 둘까요?'],
      ['💌', '학부모 상담 안내문', '다음 주 상담 주간이에요. 시간 고르기 안내문을 만들어 둘까요?'],
    ].map(([emo, title, desc, watch], i) => ({ k: 'ex' + i, emo, title, desc, watch, sample: true }));
    main().innerHTML = '<div class="shot-wait">🔍 맡겨 볼 만한 일을 찾는 중...</div>';
    setState('work');
    const real = !DEMO && await whoAmI();
    let list = real ? await findSuggestions().catch(() => null) : null;
    if (tok !== token) return;
    const sample = !list;
    if (sample) list = SAMPLE_SUG;
    main().innerHTML = `<div class="ex-h pop"><b>맡겨 볼 만한 일</b><small>${sample ? '로그인하면 내 자료로 찾아요 · 지금은 예시예요' : '딸기가 메일·캘린더·할 일을 보고 찾았어요'} · 옆으로 밀면 치워요</small></div>`
      + (list.length ? list.map((s, i) => `<div class="sug pop" data-i="${i}" style="animation-delay:${80 + i * 70}ms"><span class="emo">${s.emo}</span><div><b>${esc(s.title)}</b><p>${esc(s.desc).replace(/\n/g, '<br>')}</p>${s.watch ? '<span class="watch">👀 지켜보는 중</span>' : ''}</div></div>`).join('')
        : '<div class="shot-wait">지금은 맡길 만한 일이 없어요. 할 일을 잘 챙기고 있어요 🎉</div>');
    setState(list.length ? 'wave' : 'happy');
    main().querySelectorAll('.sug').forEach(el => {
      const s = list[+el.dataset.i];
      let x0 = null, dx = 0;
      el.onpointerdown = e => { x0 = e.clientX; dx = 0; el.style.transition = 'none'; el.setPointerCapture(e.pointerId); };
      el.onpointermove = e => { if (x0 === null) return; dx = Math.min(0, e.clientX - x0); el.style.transform = `translateX(${dx}px)`; el.style.opacity = 1 + dx / 300; };
      el.onpointerup = () => {
        el.style.transition = ''; x0 = null;
        if (dx < -90) {
          el.classList.add('gone'); setTimeout(() => { el.style.maxHeight = el.offsetHeight + 'px'; requestAnimationFrame(() => { el.style.maxHeight = '0'; el.style.padding = '0 14px'; el.style.margin = '0'; }); }, 250); setTimeout(() => el.remove(), 600);
          if (!s.sample) { const n = store(NOPE, {}); n[s.k] = Date.now(); for (const k in n) if (Date.now() - n[k] > 7 * 864e5) delete n[k]; keep(NOPE, n); }
          toast('관심 없어요 — 일주일 동안 안 보여 드릴게요');
        } else { el.style.transform = ''; el.style.opacity = ''; if (Math.abs(dx) < 5) { buzz(); if (s.sample) toast('로그인하면 누르자마자 대화로 넘어가 시작해요'); else startSug(s); } }
      };
    });
    await sleep(DEMO ? 3500 : 1500);
  } },

  // 6. 딸기 꾸미기 (8단계)
  6: { name: '🎨 꾸미기', async run(tok, opt = {}) {
    const L = { ...LOOK }; // 고르는 동안의 모습 (「이 딸기로 할게요」를 눌러야 저장)
    const OPTS = {
      face: [['smile', '웃음'], ['wink', '윙크'], ['pout', '새침'], ['sleepy', '졸림']],
      prop: [['none', '없음'], ['ribbon', '리본'], ['glasses', '안경'], ['hat', '모자'], ['headset', '헤드셋']],
      mat: [['base', '기본'], ['jelly', '젤리'], ['shine', '반짝']],
    };
    phone.className = 'phone' + (phone.classList.contains('scr-back') ? ' scr-in scr-back' : phone.classList.contains('scr-in') ? ' scr-in' : ''); // 23단계 전환은 남겨요
    phone.innerHTML = statusBar() + `<header class="head page">${opt.first ? '<span class="round ghost"></span>' : `<button class="round press" data-act="back" aria-label="뒤로">${ic('back')}</button>`}
      <b>내 딸기 꾸미기</b><button class="round press" id="dice" aria-label="무작위로 섞기" style="font-size:20px">🎲</button></header>
      <div class="lk-stage"><div class="lk-bot" id="lkBot"></div><div class="pill-name" id="lkName"></div></div>
      <div class="lk-panel" id="lkPanel">
        <div class="lk-sec"><div class="lk-t">이름</div><input class="field" id="lkIn" maxlength="8" placeholder="딸기" autocomplete="off"></div>
        <div class="lk-sec"><div class="lk-t">색 <small id="toneTxt"></small></div>
          <div class="lk-tone"><input type="range" id="tone" min="0" max="100" aria-label="분홍에서 진한 빨강까지"><button class="lk-white press" id="white">🤍 하얀 딸기</button></div></div>
        ${Object.entries({ face: '표정', prop: '소품', mat: '재질' }).map(([k, t]) => `<div class="lk-sec"><div class="lk-t">${t}</div><div class="lk-opts" data-k="${k}"></div></div>`).join('')}
        <div class="lk-sec"><div class="lk-t">목소리 <small>폰·브라우저에 들어 있는 목소리 (무료)</small></div>
          <div class="lk-voice"><select class="field" id="voice"></select><button class="round press" id="play" aria-label="미리 듣기">▶</button></div></div>
      </div>
      <div class="lk-foot"><button class="btn berry big press" id="lkDone">이 딸기로 할게요</button></div><div class="toast" id="toast"></div>`;
    const panel = $('#lkPanel'), name = () => (L.name || '').trim() || '딸기';
    const draw = (state, spin) => {
      $('#lkBot').innerHTML = bot({ size: 170, id: 'headBot', look: L });
      $('#lkBot').classList.toggle('spin', !!spin);
      $('#lkName').textContent = name();
      $('#tone').value = L.tone;
      $('#toneTxt').textContent = L.white ? '하얀 딸기' : L.tone < 34 ? '분홍' : L.tone > 66 ? '진한 빨강' : '딸기색';
      $('#white').classList.toggle('on', !!L.white);
      panel.querySelectorAll('.lk-opts').forEach(box => {
        const k = box.dataset.k;
        box.innerHTML = OPTS[k].map(([v, l]) => `<button class="lk-o press ${L[k] === v ? 'on' : ''}" data-v="${v}">${bot({ size: 46, look: { ...L, [k]: v } })}<span>${l}</span></button>`).join('');
      });
      if (state) setState(state);
    };
    $('#lkIn').value = L.name === '딸기' ? '' : L.name;
    draw('wave');
    // 고르기
    panel.addEventListener('click', e => {
      const o = e.target.closest('.lk-o'); if (!o) return;
      const k = o.parentElement.dataset.k; if (L[k] === o.dataset.v) return;
      buzz(); L[k] = o.dataset.v; draw(k === 'face' ? 'talk' : 'happy');
      if (k === 'face') later(() => setState(''), 700);
    });
    $('#tone').oninput = e => { L.tone = +e.target.value; L.white = false; draw(); };
    $('#white').onclick = () => { buzz(); L.white = !L.white; draw('happy'); };
    $('#lkIn').oninput = e => { L.name = e.target.value.trim() || '딸기'; $('#lkName').textContent = name(); };
    const pick = a => a[Math.floor(Math.random() * a.length)][0];
    $('#dice').onclick = () => {
      buzz('ok');
      Object.assign(L, { tone: Math.round(Math.random() * 100), white: Math.random() < .15, face: pick(OPTS.face), prop: pick(OPTS.prop), mat: pick(OPTS.mat) });
      draw('happy', true);
    };
    // 목소리
    const vs = $('#voice');
    const fillVoices = () => {
      const all = speechSynthesis.getVoices(), ko = all.filter(v => /^ko/i.test(v.lang)), list = ko.length ? ko : all;
      vs.innerHTML = `<option value="">기본 목소리</option>` + list.map(v => `<option value="${esc(v.name)}">${esc(v.name.replace(/^(Microsoft|Google)\s+/, ''))}${ko.length ? '' : ' · ' + esc(v.lang)}</option>`).join('');
      vs.value = list.some(v => v.name === L.voice) ? L.voice : '';
    };
    const hello = () => { buzz(); if (!sayAloud(`안녕하세요! 저는 ${name()}${iyeyo(name())}. 무엇이든 맡겨 주세요.`, L)) toast('이 브라우저는 읽어 주기가 없어요'); };
    if ('speechSynthesis' in window) { fillVoices(); speechSynthesis.onvoiceschanged = () => { if (tok === token) fillVoices(); }; }
    else { vs.innerHTML = '<option>이 브라우저는 읽어 주기가 없어요</option>'; vs.disabled = true; }
    vs.onchange = () => { L.voice = vs.value; hello(); };
    $('#play').onclick = hello;
    // 다 골랐어요 → 딸기가 머리 자리로 날아가요
    const done = $('#lkDone');
    done.onclick = async () => {
      if (done.disabled) return; done.disabled = true;
      buzz('ok'); try { speechSynthesis.cancel(); } catch (e) {}
      L.name = name();
      if (!DEMO) { LOOK = { ...L }; saveLook(); keep('ddalgi.lookAt', Date.now()); syncUp(); }
      setState('happy'); await sleep(650); if (tok !== token) return;
      const b = $('#lkBot'), r = b.getBoundingClientRect(), st = $('.status', phone).getBoundingClientRect(), pr = phone.getBoundingClientRect();
      const tx = pr.left + pr.width / 2 - (r.left + r.width / 2), ty = st.bottom + 32 - (r.top + r.height / 2);
      phone.classList.add('lk-fly');
      b.style.transition = 'transform .55s cubic-bezier(.5,0,.3,1)';
      b.style.transform = `translate(${tx}px,${ty}px) scale(${44 / 170})`;
      await sleep(560); if (tok !== token || DEMO) return;
      history.replaceState(null, '', location.pathname + (document.documentElement.dataset.theme ? '?theme=' + document.documentElement.dataset.theme : ''));
      show(opt.back || 1); // 대화 화면 머리는 바로 그려져요 (나 탭에서 왔으면 나 탭으로)
      $('#headBot')?.parentElement.classList.add('land');
      setTimeout(() => toast(`반가워요, 저는 ${L.name}${iyeyo(L.name)} 🍓`), 300);
    };
    if (DEMO) {
      const tap = async sel => { await sleep(850); if (tok !== token) return false; const el = typeof sel === 'string' ? $(sel) : sel(); el.classList.add('pressing'); await sleep(150); el.classList.remove('pressing'); el.click(); return true; };
      for (const s of [() => $('.lk-opts[data-k=face] [data-v=wink]'), () => $('.lk-opts[data-k=prop] [data-v=ribbon]'), () => $('.lk-opts[data-k=mat] [data-v=shine]'), '#dice', '#dice'])
        if (!await tap(s)) return;
      if (!await waitPress(done, tok, 1200)) return;
      await sleep(1400);
    }
  } },
  // 7. 보관함 (16단계)
  7: { name: '📦 보관함', async run(tok) {
    frame({ head: headChat(), foot: `<div class="foot">${tabs(3)}</div>`, rec: false,
      between: `<div class="vfil" id="vfil">${Object.entries(VKIND).map(([k, l], i) => `<button class="chip ${i ? '' : 'on'}" data-f="${k}">${l}</button>`).join('')}</div>` });
    main().innerHTML = '<div class="shot-wait">📦 보관함을 여는 중...</div>';
    setState('work');
    const real = !DEMO && await whoAmI();
    let all = real ? await vaultItems().catch(() => []) : VSAMPLE();
    if (tok !== token) return;
    let f = 'all', sel = null, sure = false, busy = false; // sel: 골라서 지우는 중이면 고른 것들
    const shown = () => all.filter(x => (f === 'all' || x.k === f) && !vlock(x)), picked = () => shown().filter(x => sel.has(vkey(x)));
    const draw = () => { const y = main().scrollTop; drawVault(all, f, !real, sel); main().classList.toggle('vsel', !!sel); main().scrollTop = y; bar(); };
    const bar = () => { // 아래 지우기 줄
      let b = $('#vbar'); if (!sel) { b?.remove(); return; }
      if (!b) { $('.foot').insertAdjacentHTML('afterbegin', '<div class="vbar" id="vbar"></div>'); b = $('#vbar'); }
      const p = picked(), n = p.length, every = n > 0 && n === shown().length;
      b.innerHTML = `${n && p.some(x => x.k === 'photo' || x.k === 'doc') ? '<small>지운 사진·문서는 대화 속에서도 안 보여요</small>' : ''}<div class="btns"><button class="btn white" data-vs="off">그만</button><button class="btn white" data-vs="all">${every ? '모두 풀기' : '모두 고르기'}</button><button class="btn berry" data-vs="del" ${n && !busy ? '' : 'disabled'}>${busy ? '지우는 중...' : sure ? `정말 지우기 (${n}개)` : `🗑️ ${n}개 지우기`}</button></div>`;
    };
    const pickAct = async k => {
      if (busy) return; buzz();
      if (k === 'on') { sel = new Set(); sure = false; return draw(); }
      if (k === 'off') { sel = null; return draw(); }
      if (k === 'all') { const l = shown(), every = picked().length === l.length; sel = new Set(every ? [] : l.map(vkey)); sure = false; return draw(); }
      const gone = picked(); if (k !== 'del' || !gone.length) return;
      if (!sure) { sure = true; toast(window.VSync?.on ? '한 번 더 누르면 모든 기기에서 지워요' : '한 번 더 누르면 지워요'); return bar(); }
      busy = true; bar(); const bad = await vaultDel(all, gone); busy = false; sure = false;
      toast(bad.length ? `⚠️ ${bad.length}개는 못 지웠어요. 인터넷을 확인해 주세요` : `${gone.length}개를 지웠어요`);
      if (tok !== token) return;
      const nw = await vaultItems().catch(() => null); if (tok !== token) return;
      if (nw) all = nw; sel = bad.length ? new Set(bad.map(vkey)) : null; draw();
    };
    draw(); if (all.length) setState('wave');
    if (real) window.VSync?.pull(0).then(async ch => { if (!ch || tok !== token) return; const nw = await vaultItems().catch(() => null); if (nw && tok === token && !busy) { all = nw; sure = false; draw(); } });
    $('#vfil').onclick = e => { const b = e.target.closest('[data-f]'); if (!b || busy) return; buzz(); f = b.dataset.f; if (sel) sel = new Set(); sure = false; $('#vfil').querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); draw(); main().scrollTop = 0; }; // 칸을 바꾸면 고른 것을 풀어요(안 보이는 걸 지우지 않게)
    $('.foot').addEventListener('click', e => { const b = e.target.closest('[data-vs]'); if (b) pickAct(b.dataset.vs); });
    const hit = e => {
      const v = e.target.closest('[data-vs]'); if (v) return pickAct(v.dataset.vs);
      const el = e.target.closest('[data-i]'); if (!el) return; const x = all[+el.dataset.i]; if (!sel) return openVaultItem(x);
      if (busy) return; buzz(); if (vlock(x)) return toast('💬 메인 대화는 늘 이어지는 대화라 지우지 않아요');
      const k = vkey(x), was = sel.has(k); was ? sel.delete(k) : sel.add(k); el.setAttribute('aria-checked', String(!was)); sure = false; bar();
    };
    main().onclick = hit;
    main().onkeydown = e => { if (sel && (e.key === ' ' || e.key === 'Enter') && e.target.matches('.vit')) { e.preventDefault(); hit(e); } };
    if (DEMO) { for (const k of ['photo', 'receipt', 'all']) { await sleep(1300); if (tok !== token) return; $(`#vfil [data-f=${k}]`).click(); } }
    await sleep(1500);
  } },
  // 8. 나 (17단계)
  8: { name: '🙋 나', async run(tok) {
    frame({ head: headChat(), foot: `<div class="foot">${tabs(4)}</div>`, rec: false });
    main().innerHTML = '<div class="shot-wait">🍓 내 딸기를 불러오는 중...</div>';
    const real = !DEMO && await whoAmI();
    if (real && await syncDown()) { if (tok !== token) return; const hb = $('#headBot'); if (hb) hb.outerHTML = bot({ size: 44, id: 'headBot' }); }
    if (real) await window.VSync?.wait(2500);
    let D = real ? await loadMe().catch(() => SAMPLE_ME()) : SAMPLE_ME();
    if (tok !== token) return;
    const draw = (first) => {
      const y = main().scrollTop, r = meHtml(D); main().innerHTML = r.html + (D.sample ? '<p class="muted me-foot">로그인하면 내 딸기예요 · 지금은 예시예요</p>' : ''); if (!first) main().scrollTop = y;
      return r;
    };
    const redraw = async reload => { if (reload && real) D = await loadMe().catch(() => D); if (tok === token) draw(); };
    const r = draw(true);
    // 레벨 오름 축하 (이 기기에서 마지막으로 본 레벨보다 높으면)
    const lv = store('ddalgi.lvl', {});
    if (!D.sample && (lv.seen || 0) < r.L.lv) { if (lv.seen) setTimeout(() => tok === token && lvCelebrate(r.L), 500); keep('ddalgi.lvl', { seen: r.L.lv, xp: r.xp }); syncUp(); }
    if (DEMO || D.sample) setTimeout(() => tok === token && lvCelebrate(r.L), 900);
    setState('wave'); later(() => setState(''), 1500);
    main().onclick = async e => {
      if (e.target.closest('#meBot')) { buzz(); show(6, { back: 8 }); return; }
      const mx = e.target.closest('[data-mem] .x');
      if (mx) {
        const row = mx.closest('[data-mem]');
        if (!row.classList.contains('sure')) { buzz(); row.classList.add('sure'); mx.textContent = '지우기'; setTimeout(() => { row.classList.remove('sure'); mx.textContent = '✕'; }, 3000); return; }
        buzz(); if (D.sample) { row.remove(); return toast('예시라서 화면에서만 지웠어요'); }
        const { error } = await sb.from('ai_items').update({ deleted: true }).eq('id', row.dataset.mem);
        if (error) return toast('⚠️ 지우지 못했어요');
        D.mem = D.mem.filter(m => m.id !== row.dataset.mem); row.classList.add('bye'); setTimeout(() => draw(), 300); toast('🧠 잊었어요'); return;
      }
      const rx = e.target.closest('[data-rt] .x'); // ⏰ 알림 지우기 (v0.36.4: 전엔 AI 비서에서 고쳤어요)
      if (rx) {
        const row = rx.closest('[data-rt]');
        if (!row.classList.contains('sure')) { buzz(); row.classList.add('sure'); rx.textContent = '지우기'; setTimeout(() => { row.classList.remove('sure'); rx.textContent = '✕'; }, 3000); return; }
        buzz(); if (D.sample) { row.remove(); return toast('예시라서 화면에서만 지웠어요'); }
        try {
          await profEdit(st => ({ routines: (st.routines || []).filter(x => x.id !== row.dataset.rt) }), st => { const r = (st.routines || []).find(x => x.id === row.dataset.rt); return `⏰ 알림 지움: ${r?.title || r?.text || ''}`; });
          D.prof.routines = (D.prof.routines || []).filter(x => x.id !== row.dataset.rt); row.classList.add('bye'); setTimeout(() => draw(), 300); toast('⏰ 알림을 지웠어요');
        } catch (err) { toast('⚠️ 지우지 못했어요'); }
        return;
      }
      if (e.target.closest('[data-go3]')) { buzz(); show(3); return; }
      const st = e.target.closest('[data-set]'); if (st) openSet(st.dataset.set, D, redraw);
    };
    await sleep(DEMO ? 3000 : 800);
  } },
};

// ───────── 고르기·자동 재생 ─────────
const ctl = $('#ctl');
// 만드는 사람용 단추 줄은 기본으로 숨겨요. 주소 뒤 ?dev=1 이면 이 기기에서 켜지고, ?dev=0 이면 다시 꺼져요 (v0.23.2)
{ const dv = new URLSearchParams(location.search).get('dev');
  try { if (dv === '1') localStorage.setItem('ddalgi.dev', '1'); else if (dv === '0') localStorage.removeItem('ddalgi.dev'); } catch {}
  let on = dv === '1'; try { on = on || localStorage.getItem('ddalgi.dev') === '1'; } catch {}
  document.body.classList.toggle('dev', on); }
Object.entries(SCREENS).forEach(([n, s]) => ctl.insertAdjacentHTML('beforeend', `<button data-n="${n}">${n}. ${s.name}</button>`));
ctl.insertAdjacentHTML('beforeend', `<button data-n="all">▶ 모두 자동</button>`);
ctl.insertAdjacentHTML('beforeend', `<button data-n="theme">🌙 다크</button>`);
ctl.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n === 'theme') { const r = document.documentElement, dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; r.dataset.theme = dark ? 'light' : 'dark'; b.textContent = dark ? '🌙 다크' : '☀️ 밝게'; return; }
  if (b.dataset.n === 'all') location.search = '?demo=all'; else { history.replaceState(null, '', '?s=' + b.dataset.n); show(+b.dataset.n); } };

// 가입·로그인이 끝나면 딸기 꾸미기로. (이미 꾸민 딸기가 있고 저절로 로그인된 거면 바로 대화로)
function goApp(loggedIn, auto) {
  history.replaceState(null, '', location.pathname + (document.documentElement.dataset.theme ? '?theme=' + document.documentElement.dataset.theme : ''));
  if (loggedIn && !(auto && hasLook())) { show(6, { first: true }); return; }
  show(1); setTimeout(() => toast(loggedIn ? `다시 만나서 반가워요 🍓` : '둘러보기 중이에요 · ☰ 메뉴에서 로그인, 딸기를 누르면 꾸미기'), 400);
}
// ───────── 19단계: 알림 · 진행 막대 · 시간대 딸기 ─────────
// 화면을 연 뒤 공통으로: 시간대 모습 + (대화 화면이면) 맡긴 일 진행 막대
function afterShow(n, tok) {
  todLook();
  if (![0, 3, 6].includes(n)) taskStrip(tok);
  pushCheck();
}
// 아침엔 기지개, 밤엔 졸기 (머리의 딸기만)
function todLook() {
  const el = $('#headBot'); if (!el || el.dataset.tod) return;
  const h = new Date().getHours(), k = h >= 5 && h < 10 ? 'am' : (h >= 22 || h < 5) ? 'night' : '';
  if (!k) return;
  el.dataset.tod = k; el.classList.add('tod-' + k);
  if (k === 'night') el.querySelector('.b-all')?.insertAdjacentHTML('beforeend', '<text class="b-zz" x="352" y="200" font-size="40" font-weight="800" font-family="inherit" fill="#7950f2">z</text>');
}
// 맡긴 일(ai_tasks)이 돌고 있으면 머리 아래에 진행 막대, 끝나면 한 줄
const TS_SEEN = new Map(); let TS_DONE = [];
function taskStrip(tok) {
  if (!sb || DEMO) return;
  let busy = false;
  const run = async () => {
    if (busy || tok !== token || !await whoAmI()) return; busy = true;
    try {
      const { data: live } = await sb.from('ai_tasks').select('id,kind,title,status,step,created_at').in('status', LIVE).order('created_at', { ascending: false }).limit(5);
      if (tok !== token || !live) return;
      const gone = [...TS_SEEN.keys()].filter(id => !live.some(t => t.id === id));
      if (gone.length) {
        const { data: fin } = await sb.from('ai_tasks').select('id,title,status,result').in('id', gone);
        (fin || []).forEach(t => { TS_SEEN.delete(t.id); TS_DONE.push({ ...t, at: Date.now() }); buzz('ok'); });
      }
      live.forEach(t => TS_SEEN.set(t.id, t.title));
      drawStrip(live);
    } catch (e) { /* 진행 막대는 못 그려도 괜찮아요 */ } finally { busy = false; }
  };
  run(); every(run, 8000); every(() => drawStrip(null), 1000);
}
let TS_LIVE = [];
function doneText(t) {
  const sum = String(t.result?.summary || '');
  if (t.status === 'done') return `✅ 다 했어요 · ${t.title}`;
  if (t.status === 'failed') return `😢 못 했어요 · ${t.title}`;
  return `⏹️ 멈췄어요 · ${t.title}`;
}
function drawStrip(live) {
  if (live) TS_LIVE = live;
  TS_DONE = TS_DONE.filter(d => Date.now() - d.at < 6000);
  const head = $('.head'); if (!head) return;
  let el = $('#tstrip');
  if (!TS_LIVE.length && !TS_DONE.length) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'tstrip'; el.className = 'tstrip'; head.after(el); el.onclick = stripClick; }
  const rows = TS_LIVE.slice(0, 2).map(t => {
    const need = t.status === 'need_ok', watch = t.kind === 'watch';
    return `<div class="ts ${need ? 'need' : ''}" data-tsid="${esc(t.id)}">
      <div class="ts-t"><b>${need ? '✋' : watch ? '👀' : t.status === 'queued' ? '⏳' : '🖥️'} ${esc(t.title || '맡긴 일')}</b><small>${esc(need ? '허락이 필요해요' : watch ? '지켜보는 중' : t.step || (t.status === 'queued' ? '일꾼을 기다려요' : '하는 중'))} · <span class="ts-e" data-c="${esc(t.created_at)}"></span></small></div>
      ${need ? '<button class="ts-b" data-ts="no">안 함</button><button class="ts-b ok" data-ts="yes">허락</button>' : '<button class="ts-b" data-ts="see">보기</button>'}
      ${watch || need ? '' : `<div class="ts-bar ${t.status === 'queued' ? 'wait' : ''}"><i></i></div>`}</div>`;
  }).join('') + TS_DONE.slice(-1).map(d => `<div class="ts done"><b>${esc(doneText(d))}</b></div>`).join('');
  if (el.dataset.sig !== rows) { el.dataset.sig = rows; el.innerHTML = rows; } // 바뀐 게 있을 때만 다시 그려요
  el.querySelectorAll('.ts-e').forEach(s => s.textContent = elapsed(s.dataset.c));
}
async function stripClick(e) {
  const b = e.target.closest('[data-ts]'); if (!b) return; buzz();
  const id = b.closest('[data-tsid]')?.dataset.tsid, k = b.dataset.ts;
  if (k === 'see') return show(3);
  if (k === 'yes') { const t0 = TS_LIVE.find(x => x.id === id); if (!await guard({ title: `「${t0?.title || '맡긴 일'}」 이어서 하기 허락`, rows: [['지금', t0?.step || '허락을 기다려요']], warn: '허락하면 PC 일꾼이 확정·결제 단계까지 진행할 수 있어요.' })) return; } // 🛡️
  const { error } = await sb.from('ai_tasks').update({ answer: k, status: 'running', need: null }).eq('id', id);
  if (error) return toast('⚠️ 보내지 못했어요');
  toast(k === 'yes' ? '✅ 허락했어요. 일꾼이 이어서 해요' : '🚫 하지 말라고 했어요');
  const t = TS_LIVE.find(x => x.id === id); if (t) { t.status = 'running'; t.step = k === 'yes' ? '허락 받고 이어서 해요' : '안 하기로 했어요'; } drawStrip(null);
}
// 알림의 [허락]/[안 함]을 누르고 열렸을 때: 가장 최근 허락 기다리는 일에 답해요
async function answerFromPush(ans) {
  if (!await whoAmI()) return toast('로그인하면 알림에서 바로 허락할 수 있어요');
  const { data } = await sb.from('ai_tasks').select('id,title').eq('status', 'need_ok').order('created_at', { ascending: false }).limit(1);
  const t = data?.[0]; if (!t) return toast('기다리는 허락이 없어요 (이미 처리됐을 수 있어요)');
  if (ans === 'yes' && !await guard({ title: `「${t.title}」 이어서 하기 허락`, rows: [['알림에서', '✅ 허락을 눌렀어요']], warn: '허락하면 PC 일꾼이 확정·결제 단계까지 진행할 수 있어요.' })) return; // 🛡️
  const { error } = await sb.from('ai_tasks').update({ answer: ans, status: 'running', need: null }).eq('id', t.id);
  toast(error ? '⚠️ 보내지 못했어요' : ans === 'yes' ? `✅ 「${t.title}」 허락했어요` : `🚫 「${t.title}」 안 하기로 했어요`);
}
// 🔔 이 기기에서 딸기로 알림 받기 (AI 비서와 같은 알림 서버 · 무료)
const b64u = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const pushReady = () => 'serviceWorker' in navigator && 'PushManager' in window && typeof Notification !== 'undefined';
async function pushHere(quiet) {
  if (!await whoAmI()) { if (!quiet) toast('먼저 로그인해 주세요'); return false; }
  if (!pushReady()) { if (!quiet) toast('이 브라우저는 알림을 못 받아요 (아이폰은 홈 화면에 추가한 뒤에 돼요)'); return false; }
  if (!quiet && await Notification.requestPermission() !== 'granted') { toast('알림을 허락해 주셔야 받을 수 있어요 (주소창 🔒에서 바꿀 수 있어요)'); return false; }
  if (Notification.permission !== 'granted') return false;
  try {
    const reg = await navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready);
    let sub = await reg.pushManager.getSubscription();
    if (sub) { // 서버에서 지워진(만료된) 자리면 새로 받아요
      const { data } = await sb.from('ai_push_subs').select('id').eq('user_id', user.id).eq('endpoint', sub.endpoint).maybeSingle();
      if (data) { keep('ddalgi.push', 1); if (!quiet) toast('🔔 이 기기는 이미 딸기로 알림을 받고 있어요'); return true; }
      try { await sub.unsubscribe(); } catch (e) {} sub = null;
    }
    const { data: k, error } = await sb.functions.invoke('ai-google', { body: { action: 'push_key' } });
    if (error || !k?.key) throw new Error('알림 열쇠를 못 받았어요');
    sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.key) });
    const j = sub.toJSON();
    const { error: e2 } = await sb.from('ai_push_subs').upsert({ user_id: user.id, endpoint: j.endpoint, sub: j }, { onConflict: 'endpoint' });
    if (e2) throw new Error(e2.message);
    keep('ddalgi.push', 1); if (!quiet) actLog('🔔 이 기기에서 딸기 알림 켬');
    const off = await aiPushOff(); if (off && !quiet) actLog('🔕 이 기기 옛 AI 비서 알림 끔(두 번 오지 않게)'); toast(quiet ? '🔔 끊겨 있던 딸기 알림을 다시 연결했어요' : '🔔 이 기기에서 딸기로 알림을 받아요');
    return true;
  } catch (e) { if (!quiet) toast('⚠️ 알림 켜기 실패: ' + (e.message || e)); return false; }
}
// H7: 딸기 알림을 켜면 이 기기의 옛 AI 비서 알림은 꺼요 — 같은 알림이 두 번 오지 않게 (합치기-계획 4번)
//  같은 주소(berryst41.github.io)라 AI 비서 서비스 워커도 여기서 보여요. 구독을 풀고 서버 자리도 지우고,
//  AI 비서가 열릴 때 저절로 다시 잇지 않게 그 기기 표시(ai.pushOn)도 지워요. 다른 기기 것은 건드리지 않아요.
async function aiPushOff() {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    const reg = regs.find(r => /\/AI-(%EB%B9%84%EC%84%9C|비서)\//i.test(r.scope)); if (!reg) return false;
    const sub = await reg.pushManager.getSubscription();
    try { localStorage.removeItem('ai.pushOn'); } catch (e) {}
    if (!sub) return false;
    await sb.from('ai_push_subs').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
    return true;
  } catch (e) { return false; }
}
async function pushOff() {
  try {
    const reg = await navigator.serviceWorker.getRegistration('sw.js'), sub = await reg?.pushManager.getSubscription();
    if (sub) { await sb.from('ai_push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); }
    localStorage.removeItem('ddalgi.push'); toast('이 기기 딸기 알림을 껐어요'); return true;
  } catch (e) { toast('⚠️ 끄지 못했어요'); return false; }
}
async function pushOn() { try { const reg = await navigator.serviceWorker.getRegistration('sw.js'); return !!(await reg?.pushManager.getSubscription()); } catch (e) { return false; } }
// 알림을 켠 기기면 열 때마다 몰래 자리 확인 (묻는 창은 안 띄워요)
let pushChecked = false;
function pushCheck() { if (pushChecked || DEMO) return; pushChecked = true; if (localStorage.getItem('ddalgi.push') && pushReady()) pushHere(true); }
if ('serviceWorker' in navigator && !DEMO) navigator.serviceWorker.register('sw.js').catch(() => {});
// ───────── 21단계: 비용 — 모두 무료 ─────────
// 딸기 대답은 AI 비서와 같은 무료 Gemini 키(ai_profile.settings.gkey)로, 한도가 넉넉한 Flash-Lite부터 써요.
// 오늘 쓴 횟수는 AI 비서와 같은 칸(ai_usage, ai_bump_usage)에 함께 세요. 한도 90%가 넘으면 먼저 물어보고, 한도에 걸리면 멈춰요(돈 드는 길로 넘어가지 않아요).
const AI_MODELS = ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
let AI_CFG = null, AI_HIST = [];
async function aiCfg() {
  if (AI_CFG) return AI_CFG;
  if (DEMO || !await whoAmI()) return null;
  const { data, error } = await sb.from('ai_profile').select('settings').maybeSingle().then(r => r, e => ({ error: e }));
  if (error) return { fail: true, key: '', limit: 1000 }; // 잠깐 못 읽은 것 — 외워 두지 않고 다음에 다시 읽어요
  const st = data?.settings || {}; AI_CFG = { key: st.gkey || '', limit: +st.limit || 1000 };
  return AI_CFG;
}
async function aiUsage() {
  // limited = 지금 이 기기에서 쓸 수 있는 무료 모델이 하나도 없음(모두 10분 쉬는 중). 전엔 한 번 걸리면 그날 내내 막혔어요 (v0.38.0)
  const limited = AI_MODELS.every(aiRl);
  try { const { data } = await sb.from('ai_usage').select('count').eq('day', ymd()).maybeSingle(); return { count: data?.count || 0, limited }; }
  catch (e) { return { count: 0, limited }; }
}
const aiRl = m => { try { return Date.now() - (+localStorage.getItem('ai.rl.' + m) || 0) < 600000; } catch (e) { return false; } }; // AI 비서와 같은 열쇠: 한도 걸린 모델은 10분 쉬기
function aiSys() {
  const nm = LOOK.name || '딸기', d = new Date();
  return `너는 '${nm}'야. 딸기 모양 로봇 캐릭터로, 사용자의 AI 에이전트 앱(미리 보기)에서 대화해.
- 한국어 존댓말(~요), 쉬운 말로 2~4문장 짧게. 마크다운 표·제목은 쓰지 마.
- 오늘은 ${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${'일월화수목금토'[d.getDay()]}요일이야.
- 너는 대화로 직접 예약·예매·결제·삭제·메일 보내기·일정 넣기를 못 해. 예약·예매(식당·버스표·기차표 등)는 딸기가 하지 않으니 사용자가 직접 하도록 안내해. 다른 일을 시키면 이렇게 안내해:
  · 살 것 → "○○ 사야 해"라고 말하면 주문 카드가 떠요(결제는 사용자가 직접).
  · 일정·할 일 넣기 → 대화창에 "내일 3시 치과 넣어 줘"처럼 글로 적으면 돼요.
- 모르는 건 지어내지 말고 모른다고 해.${aiToday()}`;
}
// 25단계: 「오늘 뭐 해야 해?」에 답할 수 있게 오늘 브리핑(이 기기에 저장된 진짜 자료)을 같이 줘요
function aiToday() {
  const b = briefStore()[ymd()]; if (!b) return '';
  const NL = '\n';
  const ev = (b.events || []).slice(0, 10).map(([t, n]) => `  · ${t || '하루 종일'} ${n}`).join(NL);
  const td = (b.todos || []).filter(x => !x[2]).slice(0, 12).map(([n, d]) => `  · ${n}${d ? ` (마감 ${+d.slice(5, 7)}/${+d.slice(8)})` : ''}`).join(NL);
  return [NL + '- 사용자의 오늘 자료. 오늘 할 일·일정을 물으면 이걸로 짧게 골라 답해:', ' 일정:', ev || '  · 없음', ' 남은 할 일:', td || '  · 없음'].join(NL);
}
async function aiAsk(text, { force } = {}) {
  const c = await aiCfg();
  if (!c) return { stop: 'login' };
  if (c.fail) return { stop: 'error' };
  if (!c.key) return { stop: 'nokey' };
  const u = await aiUsage();
  if (u.limited) return { stop: 'limit', u, c };
  if (!force && u.count >= Math.floor(c.limit * 0.9)) return { stop: 'ask', u, c };
  const models = AI_MODELS.filter(m => !aiRl(m));
  if (!models.length) return { stop: 'limit', u, c };
  const body = JSON.stringify({ system_instruction: { parts: [{ text: aiSys() }] }, contents: [...AI_HIST.slice(-8), { role: 'user', parts: [{ text }] }], generationConfig: { temperature: 0.6, maxOutputTokens: 500 } });
  let hit = false;
  for (const m of models) {
    try {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body, signal: AbortSignal.timeout(20000) });
      if (res.status === 429) { try { localStorage.setItem('ai.rl.' + m, String(Date.now())); } catch (e) {} hit = true; continue; }
      if (res.status === 400) { const er = await res.json().catch(() => ({})); if (/API key/i.test(er.error?.message || '')) return { stop: 'badkey' }; continue; }
      if (!res.ok) continue;
      const d = await res.json(), out = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
      if (!out) continue;
      sb.rpc('ai_bump_usage', { p_day: ymd(), p_limited: false }).then(() => {}, () => {});
      AI_HIST.push({ role: 'user', parts: [{ text }] }, { role: 'model', parts: [{ text: out }] });
      return { text: out };
    } catch (e) { /* 다음 무료 모델로 */ }
  }
  if (hit) { sb.rpc('ai_bump_usage', { p_day: ymd(), p_limited: true }).then(() => {}, () => {}); return { stop: 'limit', u, c }; }
  return { stop: 'error' };
}
const aiHtml = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/^\s*[-*]\s+/gm, '· ').replace(/\n/g, '<br>');
const aiPlain = t => t.replace(/\*\*/g, '').replace(/^\s*[-*]\s+/gm, '');
function aiStopMsg(r) {
  return {
    login: '로그인하면 무료 AI로 대답할게요 🍓 지금은 미리 보기 대답만 해요.',
    nokey: '🙋 나 → 🤖 AI 설정에 무료 Gemini 키를 넣으면 저도 대답할 수 있어요.',
    badkey: '넣어 둔 Gemini 키가 맞지 않아요. 🙋 나 → 🤖 AI에서 확인해 주세요.',
    limit: '무료 AI 한도에 걸려서 잠깐 쉬고 있어요. 10분쯤 뒤에 다시 해 주세요. 그래도 안 되면 내일 오후 5시쯤 풀려요. 돈이 드는 방법으로는 넘어가지 않아요 💰',
    error: 'AI가 지금 바빠요. 잠시 뒤에 다시 말해 주세요.',
  }[r.stop] || '지금은 미리 보기라서 정해진 화면만 보여 드려요 🍓';
}
// 대화창 대답: 무료 AI → 한도 가까우면 먼저 묻기
async function aiReply(tok, v) {
  setState('think');
  const typing = add('bot', `<div class="bubble typing"><i></i><i></i><i></i></div>`, { raw: true });
  let r = await aiAsk(v);
  if (tok !== token) await backTo(tok); // 다른 탭에 가 있었으면 돌아올 때까지 기다렸다 보여 줘요
  typing.remove(); lastWho = '';
  if (tok !== token) return;
  if (r.stop === 'ask') {
    await botSays(tok, `오늘 무료 AI를 <b>${r.u.count}/${r.c.limit}번</b> 썼어요. 한도에 거의 다 왔어요. 그래도 물어볼까요? (무료 한도 안에서만 써요)`, { think: 200 });
    const c = addEl(`<div class="chips pop"><button class="chip" data-ai="go">물어보기</button><button class="chip" data-ai="no">그만할게요</button></div>`);
    const go = await new Promise(res => c.onclick = e => { const b = e.target.closest('[data-ai]'); if (b) res(b.dataset.ai === 'go'); });
    c.remove(); if (tok !== token) return;
    if (!go) return botSays(tok, '알겠어요. 내일 다시 넉넉해지면 물어봐 주세요 🍓', { think: 200 });
    setState('think'); r = await aiAsk(v, { force: true }); if (tok !== token) return;
  }
  if (r.text) return botSays(tok, aiHtml(r.text), { think: 150 });
  return botSays(tok, aiStopMsg(r), { think: 200 });
}
// 💰 비용 쪽지 (나 탭 설정)
async function costSheet() {
  const c = await aiCfg(), u = c ? await aiUsage() : null;
  sheet(`<div class="sh-h">💰 <b>비용 — 모두 무료</b></div>
    <div class="kv"><span>🤖 AI 대답</span><b>${!c ? '로그인하면 써요' : c.fail ? '⚠️ 지금 확인하지 못했어요' : !c.key ? 'Gemini 키 없음' : u.limited ? `⛔ 잠깐 쉬는 중 (오늘 ${u.count}번)` : `오늘 ${u.count}/${c.limit}번`}</b></div>
    <div class="kv"><span>🗄️ 서버</span><b>Supabase 무료</b></div>
    <div class="kv"><span>🌐 앱 집</span><b>GitHub Pages 무료</b></div>
    <div class="kv"><span>🗣️ 말하기·듣기</span><b>브라우저 기본 (무료)</b></div>
    <div class="kv"><span>🔔 알림</span><b>웹 푸시 (무료)</b></div>
    <div class="kv"><span>💳 구독·결제</span><b>없어요</b></div>
    <p class="muted">무료 Gemini 키로, 한도가 넉넉한 Flash-Lite부터 써요. 횟수는 폰·PC를 합쳐서 세요. 한도의 90%가 넘으면 먼저 물어보고, 한도에 걸리면 멈춰요. 전화 걸기처럼 돈이 드는 기능은 넣지 않아요.</p>`);
}
// ───────── 「~ 말해줘」 = 알람, 「~ 기억해줘」 = 기억 (사용자 결정 2026-12-11) ─────────
// 알람은 AI 비서와 같은 자리(ai_profile.settings.routines, remind:true, 한 번만)에 넣어서 서버가 그 시각에 알림을 보내요.
// 기억은 AI 비서 🧠 기억(ai_items kind=memo)에 넣어요. AI 없이 규칙으로 해서 무료·한도 0.
const ALARM_RE = /말해\s*(줘|주세요|줄래|달라)|알람|깨워\s*(줘|주세요)|알려\s*(줘|주세요)(?=.*\d)|(?<=\d.*)알려\s*(줘|주세요)/;
const MEMO_RE = /기억해\s*(줘|주세요|둬|줄래|놔)|기억\s*좀|잊지\s*(마|말아)/;
const cmdUid = p => p + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
// 말에서 날짜·시각 찾기 → { date:'YYYY-MM-DD', time:'HH:MM', rest:'남은 말' } (시각이 없으면 time '')
function parseWhen(v, now = new Date()) {
  let s = ' ' + v + ' ', d = new Date(now), time = '', dateSet = false;
  const cut = re => { s = s.replace(re, ' '); };
  let m, wdSet = false;
  if ((m = s.match(/(\d+)\s*(분|시간)\s*(뒤|후|있다가)/))) {
    const t = new Date(now.getTime() + (+m[1]) * (m[2] === '분' ? 60e3 : 36e5)); cut(m[0]);
    return { date: ymd(t), time: `${p2(t.getHours())}:${p2(t.getMinutes())}`, rest: s.trim() };
  }
  if ((m = s.match(/모레/))) { d.setDate(d.getDate() + 2); dateSet = true; cut(m[0]); }
  else if ((m = s.match(/내일/))) { d.setDate(d.getDate() + 1); dateSet = true; cut(m[0]); }
  else if ((m = s.match(/오늘/))) { dateSet = true; cut(m[0]); }
  if ((m = s.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/))) { d = new Date(now.getFullYear(), +m[1] - 1, +m[2]); if (d < new Date(now.getFullYear(), now.getMonth(), now.getDate())) d.setFullYear(d.getFullYear() + 1); dateSet = true; cut(m[0]); }
  else if ((m = s.match(/(다음\s*주|이번\s*주)?\s*([일월화수목금토])요일/))) {
    const want = '일월화수목금토'.indexOf(m[2]); let add = (want - now.getDay() + 7) % 7; if (/다음/.test(m[1] || '')) add += 7; else if (add === 0 && !m[1]) add = 0;
    d = new Date(now); d.setDate(d.getDate() + add); dateSet = true; wdSet = !m[1]; cut(m[0]);
  }
  let ap = '';
  if ((m = s.match(/오전|아침|새벽/))) { ap = 'am'; cut(m[0]); } else if ((m = s.match(/오후|저녁|밤|낮/))) { ap = /낮/.test(m[0]) ? 'noon' : 'pm'; cut(m[0]); }
  if ((m = s.match(/(\d{1,2}):(\d{2})/)) || (m = s.match(/(\d{1,2})\s*시\s*(반|(\d{1,2})\s*분)?/))) {
    let h = +m[1]; const mi = m[2] === '반' ? 30 : +(m[3] || (m[0].includes(':') ? m[2] : 0)) || 0; cut(m[0]);
    if (ap === 'pm' && h < 12) h += 12; else if (ap === 'am' && h === 12) h = 0; else if (ap === 'noon' && h < 6) h += 12;
    else if (!ap && h <= 12) { // 오전·오후를 안 말하면: 1~6시는 오후, 7~11시는 앞으로 가장 가까운 때
      if (h >= 1 && h <= 6) h += 12;
      else if (!dateSet && h < 12) { const amPast = now.getHours() * 60 + now.getMinutes() > h * 60 + mi; if (amPast && h + 12 < 24) h += 12; }
    }
    time = `${p2(h % 24)}:${p2(mi)}`;
    const past = ymd(d) === ymd(now) && now.getHours() * 60 + now.getMinutes() >= h * 60 + mi;
    if (past) d.setDate(d.getDate() + (wdSet ? 7 : !dateSet ? 1 : 0)); // 이미 지난 시각이면 내일(요일이면 다음 주)
    if (past && dateSet && !wdSet) return { date: ymd(d), time, rest: s.trim(), past: true };
  }
  s = s.replace(/\s*(에|쯤|에는|까지)\s+/g, ' ');
  return { date: ymd(d), time, rest: s.replace(/\s+/g, ' ').trim() };
}
// "회의 있다고" → "회의 있다", "약 먹으라고" → "약 먹기"
const TRIG = /(말해|알려|깨워)\s*(줘|주세요|줄래|달라)|알람|기억해\s*(줘|주세요|둬|줄래|놔)|기억\s*좀|잊지\s*(마|말아)/g;
function cmdTitle(rest) {
  let t = rest.replace(TRIG, ' ').replace(/[.!~?]+$/g, '').replace(/^(에|쯤)\s+/, '').replace(/\s+/g, ' ').trim();
  t = t.replace(/\s*(좀|꼭|나한테|저한테|딸기야)\s*$/, '').replace(/^(나한테|저한테|딸기야)\s*/, '').trim();
  t = t.replace(/하라고$/, '하기').replace(/으라고$/, '기').replace(/(이)?라고$/, '').replace(/다고$/, '다').replace(/자고$/, '자').replace(/거$/, '').trim();
  return t.slice(0, 40);
}
const whenLabel = (date, time) => { const t = ymd(), tm = addD(t, 1); const [h, mi] = time.split(':').map(Number); return `${date === t ? '오늘' : date === tm ? '내일' : `${+date.slice(5, 7)}월 ${+date.slice(8)}일`} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}시${mi ? ` ${mi}분` : ''}`; };
// 말 하나를 보고 알람·기억이면 처리하고 대답을 돌려줘요. 아니면 null
async function doCmd(v) {
  const memo = MEMO_RE.test(v), alarm = !memo && ALARM_RE.test(v);
  if (!memo && !alarm) return null;
  if (DEMO || !await whoAmI()) return { say: memo ? '로그인하면 🧠 기억에 넣어 둘게요.' : '로그인하면 그 시각에 알림으로 말해 드릴게요.' };
  if (memo) {
    const text = cmdTitle(v).replace(/(을|를)\s*$/, '').replace(/\s*(거|것)$/, '').replace(/다는$/, '다').replace(/(이)?라는$/, '').trim();
    if (!text) return { say: '무엇을 기억할까요? "○○ 기억해줘"처럼 말해 주세요.' };
    const id = cmdUid('m'), data = { text, created: ymd(), from: 'ddalgi' };
    const { error } = await sb.from('ai_items').upsert({ id, kind: 'memo', data, deleted: false, user_id: user.id });
    if (error) return { say: '⚠️ 기억하지 못했어요. 인터넷을 확인해 주세요.' };
    return { say: `🧠 기억했어요: ${text}`, sub: '🙋 나 → 🧠 기억에서 볼 수 있어요.', undo: async () => sb.from('ai_items').update({ deleted: true }).eq('id', id) };
  }
  const w = parseWhen(v);
  if (w.past) return { say: `오늘 ${w.time}은 벌써 지났어요. 다른 시각을 말해 주세요.` };
  if (!w.time) return { say: '몇 시에 말해 드릴까요? "3시에 회의 있다고 말해줘"처럼 시각을 같이 말해 주세요.' };
  const title = cmdTitle(w.rest) || '딸기 알람';
  const day = new Date(w.date + 'T00:00:00').getDay();
  const r = { id: cmdUid('r'), title, text: title, time: w.time, days: [day], on: true, until: w.date, remind: true, once: true, src: 'ddalgi' };
  if (w.date > ymd()) r.from = w.date;
  try {
    await profEdit(st => ({ routines: [...(st.routines || []), r] }), `⏰ 알람 맞춤: ${whenLabel(w.date, w.time)} ${title}`);
  } catch (e) { return { say: '⚠️ 알람을 맞추지 못했어요. 인터넷을 확인해 주세요.' }; }
  const { count } = await sb.from('ai_push_subs').select('id', { count: 'exact', head: true }).then(x => x, () => ({ count: null }));
  return {
    say: `⏰ ${whenLabel(w.date, w.time)}에 「${title}」 말해 드릴게요.`,
    sub: count === 0 ? '⚠️ 지금 알림 받는 기기가 0대라 알림이 안 울려요. 나 → 🔔 알림에서 「이 기기에서 딸기로 받기」를 켜 주세요.' : '그 시각에 폰으로 알림이 가요(5분쯤 늦을 수 있어요). 🙋 나 탭 ⏰ 알림에서 지울 수 있어요.',
    undo: async () => { try { await profEdit(st => ({ routines: (st.routines || []).filter(x => x.id !== r.id) }), `↩️ 알람 취소: ${title}`); return { error: null }; } catch (error) { return { error }; } },
  };
}
// 대화창에서: 대답 + 「↩️ 취소」 단추
async function cmdReply(tok, res) {
  await botSays(tok, esc(res.say) + (res.sub ? `<br><small style="opacity:.75">${esc(res.sub)}</small>` : ''), { think: 300, state: res.undo ? 'happy' : 'talk' });
  if (!res.undo || tok !== token) return;
  const c = addEl(`<div class="chips pop"><button class="chip">↩️ 취소</button></div>`);
  c.querySelector('.chip').onclick = async () => { buzz(); c.remove(); const r = await res.undo(); toast(r?.error ? '⚠️ 취소하지 못했어요' : '취소했어요'); };
}
// ───────── 22단계: 안전 ─────────
// ① 🛡️ 보호 화면: 결제·해지·끝까지 맡기기·허락처럼 되돌리기 어려운 일은 대화와 다른 화면에서 꾹 눌러 승인해요.
function guard({ title, rows = [], warn = '', ok = '꾹 눌러 승인', danger = false } = {}) {
  if (DEMO) return Promise.resolve(true);
  return new Promise(res => {
    $('.guard')?.remove();
    phone.insertAdjacentHTML('beforeend', `<div class="guard ${danger ? 'danger' : ''}" role="alertdialog" aria-modal="true" aria-label="보호 화면">
      <div class="g-top"><span class="g-shield">🛡️</span><b>보호 화면</b><small>딸기가 대신 하기 전에 직접 확인해요</small></div>
      <div class="g-card"><div class="g-title">${esc(title)}</div>
        ${rows.map(([k, v]) => `<div class="g-row"><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('')}
        ${warn ? `<div class="g-warn">⚠️ ${esc(warn)}</div>` : ''}</div>
      <div class="g-btns"><button class="g-no">안 할래요</button><button class="g-ok"><i></i><span>${esc(ok)}</span></button></div>
      <small class="g-foot">1초 동안 꾹 누르면 승인돼요 · 📜 나 → 딸기가 한 일에 남아요</small></div>`);
    const el = $('.guard'), okb = el.querySelector('.g-ok');
    let t = 0;
    const done = v => { clearTimeout(t); el.classList.add('out'); setTimeout(() => el.remove(), 200); actLog(`${v ? '🛡️ 승인함' : '🙅 승인 안 함'}: ${title}`); res(v); };
    el.querySelector('.g-no').onclick = () => { buzz(); done(false); };
    const down = e => { e.preventDefault(); okb.classList.add('hold'); buzz('hold'); t = setTimeout(() => { buzz('ok'); done(true); }, 1000); };
    const up = () => { clearTimeout(t); okb.classList.remove('hold'); };
    okb.onpointerdown = down; okb.onpointerup = okb.onpointerleave = okb.onpointercancel = up;
    okb.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) down(e); }; okb.onkeyup = up;
    okb.oncontextmenu = e => e.preventDefault();
  });
}
// ② 📜 딸기가 한 일: 서버에 쓰는 일을 모두 하루 한 줄(ai_items kind=dlog)에 모아 둬요. AI 비서는 모르는 kind라 무시해요.
let RAW_FROM = null, ACT_HINT = '', LOGQ = Promise.resolve();
const actHint = t => { ACT_HINT = t; };
// 25단계: 서버에 쓰다 실패하면 조용히 넘어가지 않고 이 기기에 남겨요(최근 20개) — 📜 기록이 며칠 동안 안 쌓인 걸 몰랐던 일 때문에
const WERR = 'ddalgi.writeErr';
function noteErr(where, err) {
  const m = String(err?.message || err || '').slice(0, 160); console.warn('[딸기] 서버 저장 실패', where, m);
  try { const l = JSON.parse(localStorage.getItem(WERR) || '[]'); l.push({ at: Date.now(), where, m }); localStorage.setItem(WERR, JSON.stringify(l.slice(-20))); } catch (e) {}
}
function actLog(text) {
  if (!text || !sb || !user || DEMO || !RAW_FROM) return;
  const e = { at: Date.now(), t: String(text).replace(/\s+/g, ' ').slice(0, 120) };
  LOGQ = LOGQ.then(async () => {
    const id = `dlog_${user.id.slice(0, 8)}_${ymd()}`;
    const { data } = await RAW_FROM('ai_items').select('data').eq('id', id).maybeSingle();
    const list = [...(data?.data?.list || []), e].slice(-300);
    const { error } = await RAW_FROM('ai_items').upsert({ id, kind: 'dlog', data: { day: ymd(), list }, deleted: false, user_id: user.id });
    if (error) noteErr('📜 기록', error);
  }).catch(e => noteErr('📜 기록', e));
}
function actDesc(t, op, p0) {
  const p = Array.isArray(p0) ? p0[0] : p0 || {}, d = p.data || {};
  if (t === 'ai_items') {
    if (p.kind === 'dlog') return null;
    if (op === 'update' && p.deleted) return '🗑️ 지웠어요';
    if (op === 'update') return null; // 배송 알림에 '썼음' 표시 같은 속 일
    const ti = d.title || d.text || '';
    if (p.kind === 'todo') return d.done ? `✅ 할 일 끝냄: ${ti}` : d.shopOrder ? `📦 할 일 넣음: ${ti}` : `☑️ 할 일 바꿈: ${ti}${d.due ? ` (${d.due})` : ''}`;
    if (p.kind === 'memo') return `🧠 기억함: ${ti}`;
    if (p.kind === 'event') return `📅 일정 넣음: ${ti}${d.date ? ` (${d.date})` : ''}`;
    if (p.kind === 'class') return '🧾 출결 서류 받음 체크';
    return `✏️ 자료 바꿈 (${p.kind || '?'})`;
  }
  if (t === 'ai_cool') return p.done != null ? (p.done ? '✅ 쿨메신저 할 일 끝냄' : '↩️ 쿨메신저 할 일 되돌림') : p.due ? `📆 쿨메신저 할 일 미룸 (${p.due})` : null;
  if (t === 'ai_tasks') return op === 'insert' ? `🖥️ PC 일꾼에게 맡김: ${p.title || ''}` : p.answer === 'yes' ? '✋ 일꾼에게 허락함' : p.answer === 'no' ? '🚫 일꾼에게 하지 말라고 함' : p.status === 'stopped' ? '⏹️ 일꾼 일 멈춤' : null;
  if (t === 'ai_push_subs') return op === 'delete' ? '🔕 이 기기 알림 끔' : null; // 켬은 pushHere가 따로 적어요(몰래 다시 맞출 땐 안 적음)
  return null; // ai_profile은 actHint로만 (딸기 모습 맞추기 같은 속 일은 안 적어요)
}
if (sb && !DEMO) {
  RAW_FROM = sb.from.bind(sb);
  sb.from = t => {
    const q = RAW_FROM(t);
    for (const op of ['insert', 'upsert', 'update', 'delete']) {
      const f = q[op]; if (typeof f !== 'function') continue;
      q[op] = (...a) => {
        const b = f.apply(q, a), hint = ACT_HINT; ACT_HINT = '';
        const desc = hint || actDesc(t, op, a[0]);
        const th = b.then.bind(b);
        b.then = (ok, bad) => th(r => { if (r?.error) noteErr(`${t} ${op}`, r.error); else if (desc) actLog(desc); return ok ? ok(r) : r; }, bad);
        return b;
      };
    }
    return q;
  };
}
const hm = ms => { const d = new Date(ms); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
async function logSheet() {
  if (!await whoAmI()) return toast('로그인하면 기록을 볼 수 있어요');
  await LOGQ;
  const { data } = await RAW_FROM('ai_items').select('id,data').eq('kind', 'dlog').eq('deleted', false).order('id', { ascending: false }).limit(30);
  const days = (data || []).map(r => r.data).filter(d => d?.list?.length).sort((a, b) => b.day.localeCompare(a.day));
  const t = ymd(), y = addD(t, -1), dn = d => d === t ? '오늘' : d === y ? '어제' : `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
  let errs = []; try { errs = JSON.parse(localStorage.getItem(WERR) || '[]').filter(e => Date.now() - e.at < 7 * 864e5).reverse(); } catch (e) {}
  sheet(`<div class="sh-h">📜 <b>딸기가 한 일</b></div>
    ${errs.length ? `<div class="g-warn" style="background:var(--warnBg);color:var(--warnText);margin:0 0 10px">⚠️ 최근 7일 서버 저장 실패 ${errs.length}건 (이 기기)<br>${errs.slice(0, 5).map(e => `· ${esc(dn(ymd(new Date(e.at))))} ${hm(e.at)} ${esc(e.where)} — ${esc(e.m)}`).join('<br>')}</div>` : ''}
    <div class="logs">${days.map(d => `<div class="lg-d">${dn(d.day)}</div>${[...d.list].reverse().map(e => `<div class="kv"><span>${esc(e.t)}</span><b>${hm(e.at)}</b></div>`).join('')}`).join('') || '<p class="muted">아직 기록이 없어요.</p>'}</div>
    <p class="muted">딸기가 서버에 쓴 일(체크·기억·알람·맡기기·허락·연결 끊기·보호 화면 승인)은 모두 여기에 남아요. 다른 기기에서도 같이 보여요.</p>`);
}
// ③ 🔐 민감한 정보 잠그기: 배송지(이름·주소·전화)는 이 기기 안의 꺼낼 수 없는 열쇠(AES-GCM)로 잠가 localStorage에 둬요.
var SEC_KEYS = ['ddalgi.ship'], SEC = {}, SECK = null; // var: 위쪽 store()가 먼저 불려도 괜찮게
const b64e = u => btoa(String.fromCharCode(...new Uint8Array(u))), b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
function secDb() { return new Promise((res, rej) => { const r = indexedDB.open('ddalgi-sec', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function secKey() {
  const db = await secDb();
  const get = () => new Promise(res => { const q = db.transaction('k').objectStore('k').get('main'); q.onsuccess = () => res(q.result); q.onerror = () => res(null); });
  let k = await get();
  if (!k) {
    k = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); // false = 꺼낼 수 없는 열쇠
    await new Promise(res => { const tx = db.transaction('k', 'readwrite'); tx.objectStore('k').put(k, 'main'); tx.oncomplete = res; tx.onerror = res; });
  }
  return k;
}
async function secWrite(k, v) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, SECK, new TextEncoder().encode(JSON.stringify(v)));
  localStorage.setItem(k, 'enc:' + b64e(iv) + '.' + b64e(ct));
}
const SEC_READY = (async () => {
  try { if (!window.crypto?.subtle || !window.indexedDB) return; SECK = await secKey(); } catch (e) { SECK = null; return; }
  for (const k of SEC_KEYS) {
    let raw = null; try { raw = localStorage.getItem(k); } catch (e) {}
    if (!raw) continue;
    try {
      if (raw.startsWith('enc:')) { const [iv, ct] = raw.slice(4).split('.').map(b64d); SEC[k] = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, SECK, ct))); }
      else { SEC[k] = JSON.parse(raw); await secWrite(k, SEC[k]); } // 예전에 그냥 적어 둔 것 → 잠그기
    } catch (e) { /* 열쇠가 바뀌었으면(사이트 자료 지움) 못 열어요 — 다시 적으면 돼요 */ }
  }
})();
let curScreen = 0, curPrev = 0;
// ☀️ 알림·보관함에서 오늘 브리핑을 열면 그 카드가 보이게
async function toBrief(tok) {
  for (let i = 0; i < 20 && tok === token && !$('#briefCard'); i++) await sleep(200);
  const c = $('#briefCard'); if (tok !== token || !c) return;
  awayFromEnd = true; c.scrollIntoView({ block: 'start' });
}
async function show(n, opt) {
  stashChat(); chatLive = false; // 💬 지금 대화는 지우지 않고 잠깐 두고 가요 (v0.27.2)
  flushConvo(); convoObs?.disconnect(); convoObs = null; CONVO = null; curScreen = n;
  let tok = newTok(); clearTimers(); lastWho = ''; phone.classList.remove('open');
  phone.classList.remove('scr-in', 'scr-back'); void phone.offsetWidth; phone.classList.add('scr-in'); if (opt?.back != null || n < curPrev) phone.classList.add('scr-back'); curPrev = n; // 23단계: 0.3초 전환
  setTimeout(() => { if (tok === token) phone.classList.remove('scr-in', 'scr-back'); }, 450);
  ctl.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.n == n));
  const st = n === 1 && !opt?.side ? takeChat() : null; // 💬 대화 탭으로 돌아오면 두고 간 대화를 그대로
  if (st) tok = st.tok;
  later(() => { if (tok === token) afterShow(n, tok); }, 700); // 19단계: 시간대 딸기 · 진행 막대
  const run = st ? (restoreChat(st), st.convo.pending ? null : briefNow(tok)) : SCREENS[n].run(tok, opt);
  if (opt?.brief) toBrief(tok);
  await run;
  return tok === token;
}
// H4: 뒤에 읽히는 파일(today.js의 화면 9·10)까지 다 읽은 뒤 시작해요
document.addEventListener('DOMContentLoaded', async () => {
  if (sb) sb.auth.getSession().then(r => { user = r.data?.session?.user || null; renderAcct(); }).catch(() => {});
  if (DEMO) { for (;;) for (const n of [0, 6, 1, 9, 2, 3, 4, 5, 7, 8]) { if (!await show(n)) return; await sleep(2200); } }
  else {
    const start = SCREENS[Q.get('s')] ? +Q.get('s') : Q.get('state') && (Q.get('code') || Q.get('error')) ? 8 : 0; // 주소에 ?s= 가 없으면 첫 실행부터 (구글 연결에서 돌아왔으면 🙋 나)
    const ans = Q.get('ans'), voice = Q.get('voice');
    if (ans || voice || Q.get('brief')) history.replaceState(null, '', location.pathname + '?s=' + start); // 새로 고침해도 또 하지 않게
    show(start, Q.get('brief') ? { brief: true } : undefined).then(() => {});
    if (ans === 'yes' || ans === 'no') setTimeout(() => answerFromPush(ans), 900); // 알림의 [허락]/[안 함]
    if (voice) setTimeout(() => openVoice(), 900); // 홈 화면 「🎤 딸기와 말하기」
  }
});

// ───────── 🔄 새 버전 저절로 받기 (v0.27.3, 사용자 요청 2026-12-19) ─────────
// GitHub Pages는 폰에 옛 파일을 10분쯤 남겨 둬서, 고친 뒤에도 홈 화면 딸기가 옛 버전으로 열릴 때가 있었어요.
// 앱을 열 때, 그리고 다른 앱에 갔다가 돌아올 때 index.html을 「저장본 말고 새로」 받아 판 번호(.ttl small)를 비교해요.
// 다르면 주소 끝에 새 판 번호를 붙여 다시 열어요(주소가 달라야 옛 저장본을 안 써요). 입력칸에 쓰던 글이 있으면 기다려요.
(() => {
  if (DEMO) return;
  const now = ($('.ttl small')?.textContent || '').trim(); // 예: v0.27.3
  const VKEY = 'ddalgi.verTry';
  if (Q.get('_v')) { // 새 판으로 다시 열린 직후: 주소를 깨끗이 하고 알려 줘요
    const p = new URLSearchParams(location.search); p.delete('_v');
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
    setTimeout(() => toast(`🔄 새 버전(${now})으로 바꿨어요`, 3000), 1500);
  }
  let busy = false, lastAt = 0;
  // manual = 🙋 나 → 🔄 앱 업데이트 단추로 눌렀을 때 (v0.28.2): 30초 기다림 없이, 결과를 알려 줘요
  async function check(manual) {
    if (manual === true) { if (busy) return; toast('🔄 새 버전이 있는지 보고 있어요…'); }
    else if (busy || !now || Date.now() - lastAt < 30e3) return;
    busy = true; lastAt = Date.now();
    try {
      const r = await fetch(location.pathname + '?_=' + Date.now(), { cache: 'no-store' });
      const ver = r.ok ? ((await r.text()).match(/class="ttl"[^]*?<small>(v[\d.]+)<\/small>/) || [])[1] : '';
      if (manual === true && !ver) { toast('인터넷이 안 돼서 확인하지 못했어요'); return; }
      if (!ver || ver === now) { if (manual === true) toast(`✅ 지금이 새 버전이에요 (${now})`); return; }
      let tried = ''; try { tried = sessionStorage.getItem(VKEY) || ''; } catch (e) {}
      if (tried === ver && manual !== true) return; // 한 번 해 봤는데도 옛것이면(서버가 아직 안 바뀜) 되풀이하지 않아요
      if ($('#msg')?.value.trim() && manual !== true) return; // 쓰던 글이 있으면 다음에
      try { sessionStorage.setItem(VKEY, ver); } catch (e) {}
      const s = SCREENS[curScreen] && ![0, 6].includes(curScreen) ? curScreen : 1;
      location.replace(`${location.pathname}?s=${s}&_v=${encodeURIComponent(ver)}`);
    } catch (e) { /* 인터넷이 없으면 다음에 */ } finally { busy = false; }
  }
  window.verCheck = check; // 🙋 나 → 🔄 앱 업데이트
  setTimeout(check, 2500); // 첫 화면이 다 뜬 뒤에
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
})();

// ───────── 📱 폰 화면 높이 맞추기 (v0.28.2) ─────────
// 안드로이드(특히 홈 화면에 설치한 앱)는 다른 앱에 갔다 오거나 자판을 열었다 닫으면 100dvh가 옛 높이로 남아
// 아래 탭이 화면 밖으로 밀릴 때가 있었어요. 진짜 창 높이(innerHeight)를 --app-h로 넣고, 밀린 페이지는 맨 위로 되돌려요.
(() => {
  const fit = () => {
    document.documentElement.style.setProperty('--app-h', window.innerHeight + 'px');
    if (window.scrollY || document.documentElement.scrollTop || document.body?.scrollTop) { window.scrollTo(0, 0); document.documentElement.scrollTop = 0; if (document.body) document.body.scrollTop = 0; }
  };
  const later = () => { fit(); setTimeout(fit, 120); setTimeout(fit, 450); }; // 주소창·자판이 다 움직인 뒤 한 번 더
  fit();
  addEventListener('resize', fit); addEventListener('orientationchange', later); addEventListener('pageshow', later);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') later(); });
  document.addEventListener('focusout', () => setTimeout(fit, 300)); // 자판이 닫힌 뒤
})();
