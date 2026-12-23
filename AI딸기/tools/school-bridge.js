// 다리: AI 비서 index.html에만 있던 이름들을 딸기 것으로 이어 줘요. (build-school.js가 school.js 앞에 붙여요)
// 여기 이름은 (() => { … })() 안에만 있어서 딸기 app.js의 $·today·toast 같은 이름과 부딪히지 않아요.

// 🏫 학교 화면 뿌리 — 한 번만 만들고, 학교 탭을 열 때마다 딸기 화면 안에 옮겨 붙여요(그래야 붙여 둔 클릭 처리가 안 사라져요)
const SC_ROOT = document.createElement('div');
SC_ROOT.id = 'scRoot';
SC_ROOT.innerHTML = `<div class="scpills" id="scPills"><button data-p="pClass">🏫 학급</button><button data-p="pNote">📝 노트·회의록</button><button data-p="pMode">🏫⇄🏠 모드</button></div>
<section id="pNote" class="page"><div id="noteBody"></div></section>
<section id="pClass" class="page"><div class="sub" id="clsSub"></div><div id="clsBody"></div></section>
<section id="pMode" class="page"><div id="modeBody"></div></section>
<div hidden><div id="pPlan"></div><div id="pTodo"></div></div>`;
// AI 비서의 $ 는 getElementById — 학교 탭을 안 보고 있을 땐(화면에서 떼어 둠) 뿌리 안에서 찾아요
const $ = id => document.getElementById(id) || SC_ROOT.querySelector('#' + CSS.escape(id));

// 이 기기 저장: AI 비서와 같은 자리('ai.' 앞말) — 같은 주소(berryst41.github.io)라 학교 설정·나이스 받아 둔 것·교실 도구를 같이 써요
const ls = {
  get: (k, d = '') => { try { return localStorage.getItem('ai.' + k) ?? d; } catch (e) { return d; } },
  set: (k, v) => { try { localStorage.setItem('ai.' + k, v); } catch (e) {} },
  del: k => { try { localStorage.removeItem('ai.' + k); } catch (e) {} }
};
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const today = () => ymd(new Date());
const addDays = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return ymd(d); };
function dLabel(s) {
  if (!s) return '';
  const d = new Date(s + 'T00:00'), t = today();
  const base = `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`;
  if (s === t) return `오늘 ${base}`;
  if (s === addDays(t, 1)) return `내일 ${base}`;
  if (s === addDays(t, -1)) return `어제 ${base}`;
  return base;
}
const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
const okTime = s => /^\d{2}:\d{2}$/.test(s || '') ? s : '';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));

// 저장은 딸기 core.js(Store) — AI 비서와 같은 서버 칸(ai_items note·class)이라 두 앱이 같은 학급 자료를 봐요
const S = Store.S;
const uid = p => Store.uid(p);
const put = (kind, obj) => Store.put(kind, obj);
const remove = (kind, id) => Store.remove(kind, id);

// 알림 한 줄: 딸기 #toast 를 쓰되, 긴 안내는 오래 보여 줘요
let scToastT = 0;
function toast(m, ms = 2500) {
  const el = document.getElementById('toast'); if (!el) return;
  if (/^(⚠️|😢|❌)/u.test(m) && typeof buzz === 'function') buzz('fail');
  el.textContent = m; el.classList.add('show'); clearTimeout(scToastT); scToastT = setTimeout(() => el.classList.remove('show'), Math.max(1800, ms));
}

// 로그인했는지 (AI 비서의 owner) — 로그인 소식이 오면 바꿔요
let owner = false;
const scOwner = () => { owner = !!(typeof user !== 'undefined' && user && !DEMO); return owner; };

// 🤖 무료 제미나이 — 딸기와 같은 키(ai_profile.settings.gkey)·같은 횟수(ai_usage)·같은 모델 순서(Flash-Lite부터)
async function gemini(contents, opt = {}) {
  const c = await aiCfg();
  if (!c) throw new Error('로그인하면 AI를 쓸 수 있어요');
  if (c.fail) throw new Error('인터넷 연결을 확인해 주세요');
  if (!c.key) { openSet(); throw new Error('먼저 🙋 나 → 🤖 AI에서 무료 제미나이 키를 넣어 주세요'); }
  const u = await aiUsage();
  if (u.limited) throw new Error('무료 AI 한도에 걸려서 잠깐 쉬고 있어요. 10분쯤 뒤에 다시 해 주세요 (돈 드는 길로는 안 넘어가요)');
  const free = AI_MODELS.filter(m => !aiRl(m)), models = free.length ? free : AI_MODELS;
  const body = JSON.stringify({
    system_instruction: { parts: [{ text: opt.system || '너는 초등학교 선생님을 돕는 비서 딸기야. 한국어로 짧고 쉽게 답해.' }] }, contents,
    generationConfig: { responseMimeType: 'application/json', responseSchema: opt.schema || { type: 'OBJECT', properties: { reply: { type: 'STRING' } }, required: ['reply'] }, temperature: opt.temp ?? 0.5 }
  });
  let last = null, hit = false;
  for (const m of models) {
    let res;
    try {
      res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body, signal: AbortSignal.timeout(opt.timeout || 90000) });
    } catch (e) { last = new Error(e.name === 'TimeoutError' ? 'AI가 너무 오래 대답하지 않았어요. 다시 해 주세요' : '인터넷 연결을 확인해 주세요'); continue; }
    if (res.status === 429) { try { localStorage.setItem('ai.rl.' + m, String(Date.now())); } catch (e) {} hit = true; continue; }
    if (res.status === 400) { const er = await res.json().catch(() => ({})); if (/API key/i.test(er.error?.message || '')) throw new Error('제미나이 키가 맞지 않아요. 🙋 나 → 🤖 AI에서 확인해 주세요'); last = new Error('AI가 이 부탁을 못 받았어요: ' + String(er.error?.message || '').slice(0, 100)); continue; }
    if (!res.ok) { last = new Error('AI가 지금 바빠요. 잠시 뒤에 다시 해 주세요'); continue; }
    const d = await res.json(), txt = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!txt || /(.)\1{60,}/.test(txt)) { last = new Error('AI 대답이 비었거나 꼬였어요. 한 번 더 해 주세요'); continue; }
    sb.rpc('ai_bump_usage', { p_day: today(), p_limited: false }).then(() => {}, () => {});
    try { return JSON.parse(txt); } catch (e) { return { reply: txt, text: txt }; }
  }
  if (hit) { sb.rpc('ai_bump_usage', { p_day: today(), p_limited: true }).then(() => {}, () => {}); throw new Error('무료 사용 한도에 걸렸어요. 10분쯤 뒤에 다시 해 주세요'); }
  throw last || new Error('AI가 지금 바빠요. 잠시 뒤에 다시 해 주세요');
}

// 🔗 구글·폰·쿨메신저 자료 — 딸기 agent.js(AG)가 받아 둔 것을 같이 써요
const gcall = (action, extra = {}) => AG.gcall(action, extra);
let G = { accounts: [], events: [], mails: [], tasks: [] }, P = [], C = [];
async function scCtx(force) { if (!owner || !window.AG) return; try { const x = await AG.ctx(force); G = x.G || G; P = x.P || P; C = x.C || C; } catch (e) {} }
const aName = a => a ? `${a.label || String(a.email || '').split('@')[0]}` : '?';
const dotH = c => `<span class="dot" style="background:${esc(c || '#ccc')}"></span>`;
const allEvents = () => [...S.events, ...(typeof neisEvents === 'function' ? neisEvents() : [])]; // 📆 AI 비서 달력용(딸기엔 없음)
const coolOpen = () => C.filter(x => !x.done && (x.kind === 'todo' || !x.due || x.due >= today()));
const renderPlan = () => {}; // AI 비서 일정·할 일 탭 다시 그리기 — 딸기는 📋 오늘 탭이 열 때마다 새로 그려요

// 서버 설정(ai_profile.settings)에 바꾼 칸만 더하기 — 다른 칸·AI 비서 설정은 그대로
async function pushProfile(patch = {}) {
  if (!scOwner()) return;
  const { data, error } = await sb.from('ai_profile').select('*').maybeSingle(); if (error) throw error;
  const sv = data?.settings || {};
  const row = { user_id: user.id, settings: { ...sv, ...patch }, updated_at: new Date().toISOString() };
  if (data?.me != null) row.me = data.me;
  const { error: e2 } = await sb.from('ai_profile').upsert(row); if (e2) throw e2;
  AI_CFG = null;
  return row.settings;
}
// AI 비서 ⚙️ 설정 열기 → 딸기 🙋 나 탭 (🛠️ 설정에 🤖 AI·🏫 학교가 있어요)
function openSet() { show(8); setTimeout(() => toast('🙋 나 → 🛠️ 설정에서 🤖 AI·🏫 학교를 정해 주세요', 4000), 500); }
// 📤 공유로 받은 짧은 글·사진·PDF → 딸기 대화로 (H6)
//  사진·PDF는 대화에 보낸 것처럼 올려 📦 보관함에 넣고(app.js dgTakeFile), 글은 입력칸에 「위 내용 정리해 줘」와 함께 넣어 둬요
async function scToChat(text, file) {
  if (curScreen !== 1) show(1); // 대화 화면이 이미 열려 있으면 그대로(다시 그리면 늦어져요)
  for (let n = 0; n < 40 && !document.getElementById('msg'); n++) await sleep(100);
  if (file && window.dgTakeFile) await window.dgTakeFile(file);
  const i = document.getElementById('msg');
  if (i && text) { i.value = (i.tagName === 'INPUT' ? text.replace(/\s*\n+\s*/g, ' · ') : text).slice(0, 4000); i.dispatchEvent(new Event('input')); i.focus(); }
}
let attach = null;
const grow = () => {};

// ── 🏫 학교 ⇄ 🏠 일상 모드 (AI 비서 v0.25~ 그대로) ──
// ls 'mode' = {m, at}, 서버 ai_profile.settings.mode — 폰·PC·AI 비서가 같이 바뀌어요(나중에 바꾼 쪽이 이김)
// 시간 따라 저절로: school.js autoState()(학교 가는 날 08:30~16:40 = 🏫). 손으로 바꾸면 다음 경계 시각까지 그대로.
const modeCfg = () => { try { return { m: 'life', at: 0, ...JSON.parse(ls.get('mode') || '{}') }; } catch (e) { return { m: 'life', at: 0 }; } };
function effMode() { const c = modeCfg(), a = autoState(); return a && (c.at || 0) < a.since ? a.m : c.m; }
const isSchool = () => effMode() === 'school';
function setMode(m, push = true, at = Date.now()) {
  ls.set('mode', JSON.stringify({ m, at }));
  applyMode();
  if (push && scOwner()) pushProfile({ mode: { m, at } }).catch(() => {});
}
let dgLastMode = ''; // applyMode(school-tab.js)가 써요 — school.js 끝에서 먼저 불려서 여기 둬요
const DG_HISTS = {};
