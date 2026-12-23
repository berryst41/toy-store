// 딸기에 붙이기: 「🏫 학교」 탭(화면 10) · 🏫⇄🏠 모드 · 서버 설정 받기 (build-school.js가 school.js 맨 끝에 붙여요)
// school.js·class.js의 이름(cRender, nRender, goAtt, MAUTO, maRender, maWire, scPull, neisRefresh …)을 그대로 써요.

// ── 학교 탭 안의 알약(🏫 학급 · 📝 노트·회의록 · 🏫⇄🏠 모드) ──
let SC_PAGE = ls.get('dgScPage', 'pClass');
if (!['pClass', 'pNote', 'pMode'].includes(SC_PAGE)) SC_PAGE = 'pClass';
function scShowPage(p) {
  SC_PAGE = p; ls.set('dgScPage', p);
  SC_ROOT.querySelectorAll('#scPills [data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === p));
  SC_ROOT.querySelectorAll('.page').forEach(x => x.classList.toggle('on', x.id === p));
  if (p === 'pMode') modeRender(); else scRender(p);
}
// AI 비서의 goPage 자리 — 학교 탭이 열려 있으면 알약만 바꾸고, 아니면 학교 탭을 열어요
function scGo(p) {
  if (p === 'pChat') return show(1);
  if (curScreen === 10 && document.contains(SC_ROOT)) return scShowPage(p);
  SC_PAGE = p; show(10);
}
$('scPills').onclick = e => { const b = e.target.closest('[data-p]'); if (b) { if (typeof buzz === 'function') buzz(); scShowPage(b.dataset.p); } };

const modeBtn = () => `<button class="round modeb" data-dgmode="1" title="눌러서 🏫 학교 ⇄ 🏠 일상 바꾸기" aria-label="모드 바꾸기">${isSchool() ? '🏫' : '🏠'}</button>`;
SCREENS[10] = { name: '🏫 학교', async run(tok) {
  frame({ head: `<header class="head page"><span class="round ghost"></span><b>🏫 학교</b>${modeBtn()}</header>`, foot: `<div class="foot">${tabs(2)}</div>`, rec: false });
  scOwner();
  const m = main(); m.classList.add('sc-main');
  if (!owner && !DEMO) m.insertAdjacentHTML('beforeend', `<div class="sc-login muted">🔑 로그인하면 AI 비서와 같은 학급 자료(명렬표·출결·노트)가 보여요. 지금 적는 건 이 기기에만 남아요.</div>`);
  if (!isSchool()) m.insertAdjacentHTML('beforeend', `<div class="sc-login muted">🏠 지금은 일상 모드라 아래 가운데 탭이 「🧭 둘러보기」예요. 학교 모드로 바꾸면 「학교」로 돌아와요.</div>`);
  m.appendChild(SC_ROOT);
  scShowPage(SC_PAGE);
  scCtx().then(() => { if (tok === token && SC_PAGE === 'pMode') maRender(); });
} };

// ── 🏫⇄🏠 모드 화면 (AI 비서 ⚙️ 「모드 나누기」와 같은 칸: maOn·maS·maE·maDays·useList) ──
function modeRender() {
  if (!$('maOn')) {
    $('modeBody').innerHTML = `
    <div class="box mode-now"><div id="modeNow"></div><div class="btns" style="margin-top:8px"><button class="p" id="modeFlip"></button></div></div>
    <h2>⏰ 시간 따라 저절로</h2>
    <div class="add" style="align-items:center"><label style="margin:0;display:flex;align-items:center;gap:6px;color:var(--text);font-size:15px"><input type="checkbox" id="maOn" style="width:20px;height:20px;accent-color:var(--main)"> 시간 따라 저절로 바꾸기</label></div>
    <div class="add" style="align-items:center;font-size:14px">🏫 학교 시간 <input type="time" id="maS"> ~ <input type="time" id="maE"></div>
    <div class="hint">학교 가는 날(평일에서 나이스 학사일정의 방학·휴업일·공휴일을 뺀 날) 이 시간엔 🏫 학교, 나머지는 🏠 일상 모드예요. 위 단추나 머리의 🏫/🏠로 손으로 바꾸면 다음 경계 시각까지 그대로예요.</div>
    <div class="hint" id="maDays"></div>
    <h2>🔗 계정·캘린더 나누기</h2>
    <div class="hint">구글 계정·폰 캘린더가 어느 모드 것인지 정해요. 아침 브리핑(서버)도 이걸 보고 나눠요. AI 비서와 같은 설정이에요.</div>
    <div id="useList"></div>
    <h2>💬 대화방도 따로</h2>
    <div class="hint">🏫 학교 모드와 🏠 일상 모드의 대화는 따로 이어져요. 모드를 바꾸면 💬 대화가 새로 시작되고, ☰ 지난 대화에도 지금 모드 것만 보여요. 학교 모드에선 딸기가 시간표·급식·출결·노트를 알고 대답해요.</div>`;
    maWire();
    $('modeFlip').onclick = () => { if (typeof buzz === 'function') buzz(); flipMode(); };
  }
  const sc = isSchool(), A = MAUTO(), c = modeCfg(), a = autoState();
  const why = a && (c.at || 0) < a.since ? `시간 따라 저절로 (${A.start}~${A.end} 학교 시간)` : `손으로 바꿈${modeUntil()}`;
  $('modeNow').innerHTML = `<div style="font-size:var(--fs-tl);font-weight:800">${sc ? '🏫 학교 모드' : '🏠 일상 모드'}</div><div class="hint">${esc(why)}</div>`;
  $('modeFlip').textContent = sc ? '🏠 일상 모드로 바꾸기' : '🏫 학교 모드로 바꾸기';
  maRender();
}
function flipMode() {
  setMode(isSchool() ? 'life' : 'school');
  toast((isSchool() ? '🏫 학교 모드로 바꿨어요' : '🏠 일상 모드로 바꿨어요') + modeUntil(), 3500);
  if (SC_PAGE === 'pMode' && document.contains(SC_ROOT)) modeRender();
}
document.addEventListener('click', e => { if (e.target.closest('[data-dgmode]')) { e.preventDefault(); if (typeof buzz === 'function') buzz(); flipMode(); } });

// 모드를 화면에 보이기 + 💬 대화방 나누기(모드마다 딸기 대화 기억을 따로)
function applyMode() {
  const md = effMode(), sc = md === 'school';
  document.documentElement.classList.toggle('school', sc);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', sc ? '#e3f0fc' : '#fff4f6');
  document.querySelectorAll('[data-dgmode]').forEach(b => { b.textContent = sc ? '🏫' : '🏠'; });
  const inp = document.getElementById('msg'); if (inp) inp.placeholder = sc ? '학교 일 부탁하기 (예: 민수 오늘 결석)' : '딸기에게 부탁하기';
  if (dgLastMode && dgLastMode !== md) {
    DG_HISTS[dgLastMode] = { ag: window.AG_HIST || [], ai: AI_HIST };
    const h = DG_HISTS[md] || { ag: [], ai: [] }; window.AG_HIST = h.ag; AI_HIST = h.ai;
    if (curScreen === 1) show(1); // 그 모드 대화방으로 새로
    else if (curScreen === 10 && !sc) show(5); // 가운데 칸: 🏫 학교 ⇄ 🧭 둘러보기
    else if (curScreen === 5 && sc) show(10);
    else { const nav = document.querySelector('#phone nav.tabs'); if (nav) { const g = +(nav.querySelector('.tab.on')?.dataset.go); nav.outerHTML = tabs({ 1: 0, 9: 1, 10: 2, 5: 2, 7: 3, 8: 4 }[g] ?? -1); } } // 아래 탭 다시(가운데 칸 바꾸기)
    window.dispatchEvent(new Event('dgmode')); // H6: 📋 오늘 탭이 다른 모드 것을 다시 접어요(today.js)
  }
  dgLastMode = md;
}
// 💬 대화 화면 머리 오른쪽 빈자리에 🏫/🏠 단추 (frame을 살짝 감싸요)
{
  const _frame = window.frame;
  window.frame = function (o) {
    _frame(o);
    if (curScreen === 1 || curScreen === 5) { const g = document.querySelector('#phone .head .round.ghost:last-child'); if (g) g.outerHTML = modeBtn(); }
    const inp = document.getElementById('msg'); if (inp && isSchool()) inp.placeholder = '학교 일 부탁하기 (예: 민수 오늘 결석)';
    // 📚 학교 모드 대화 화면 위: 학교 탭 시간표로 바로 가는 단추 (사용자 요청 2026-12-23)
    if (curScreen === 1 && isSchool()) { const h = document.querySelector('#phone .head'); if (h && !document.getElementById('scTT')) h.insertAdjacentHTML('afterend', scTTBtn()); }
  };
}
function scTTBtn() {
  const d = today(), tt = ttFor(d), np = nowPeriod(), n = tt.filter(Boolean).length;
  const now = !schoolDay(d) ? '오늘은 쉬는 날' : np >= 0 && tt[np] ? `지금 ${np + 1}교시 <b>${esc(tt[np])}</b>` : n ? `오늘 ${n}교시` : '';
  return `<button class="sugbar" id="scTT" data-sctt="1"><span>📚 시간표 보기</span>${now ? `<small>${now}</small>` : ''}</button>`;
}
document.addEventListener('click', e => {
  if (!e.target.closest('[data-sctt]')) return;
  e.preventDefault(); if (typeof buzz === 'function') buzz();
  clsTab = 'tt'; ls.set('clsTab', 'tt'); kyView = 'week'; ls.set('kyView', 'week'); kyMon = kyStart(); kyDay = kyToday();
  SC_PAGE = 'pClass'; ls.set('dgScPage', 'pClass'); show(10);
});
// 새 일정·할 일엔 지금 모드 꼬리표 + 분류(⭐·업무·회의…) — AI 비서 put()과 같게
{
  const _put = Store.put;
  Store.put = (kind, obj) => {
    if ((kind === 'event' || kind === 'todo') && obj && !obj.mode && !Store.S[Store.LIST[kind]].some(x => x.id === obj.id)) { obj = { ...obj, mode: effMode() }; tagNew(obj); }
    return _put(kind, obj);
  };
}

// ── 서버 설정 받기 (AI 비서 pullProfile 중 학교·모드 칸) ──
let scProfAt = 0;
async function scPullProfile() {
  if (!scOwner()) return; scProfAt = Date.now();
  try {
    const { data } = await sb.from('ai_profile').select('settings').maybeSingle();
    const st = data?.settings || {};
    if (st.gkey && st.gkey !== ls.get('gkey')) ls.set('gkey', st.gkey); // 녹음 받아쓰기(큰 파일)가 키를 이 기기에서 읽어요
    if (st.school && JSON.stringify(st.school) !== ls.get('school')) { ls.set('school', JSON.stringify(st.school)); neisRefresh(true).then(() => scRefresh()); }
    const sm = st.mode; if (sm?.m && (sm.at || 0) > modeCfg().at) setMode(sm.m, false, sm.at);
    scPull(st);
    applyMode();
  } catch (e) {}
}
if (sb && !DEMO) {
  sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {
    if (s?.user) { if (!user) user = s.user; scOwner(); scPullProfile(); } else owner = false;
  }, 0));
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && owner && Date.now() - scProfAt > 30e3) scPullProfile(); });
// 다른 기기·AI 비서에서 학급 자료가 바뀌면 다시 그려요(글 쓰는 중이면 안 그려요)
Store.on(w => { if (['pull', 'live', 'load', 'clear'].includes(w) && document.contains(SC_ROOT)) scRefresh(); });
// 🙋 나 → 🏫 학교 설정을 저장하면 나이스를 새로 받아요 (settings.js가 불러요)
window.scSchoolSaved = s => { ls.set('school', JSON.stringify(s)); neisRefresh(true).then(() => { scRefresh(); pushSdays(); }); };

// 다른 딸기 파일이 쓰는 것
window.DGMode = {
  cur: effMode, isSchool, set: setMode, flip: flipMode,
  // 딸기에게 일 시킬 때(agent.js) 붙이는 학교 정보 — 학생 이름·비밀번호는 안 보내요(scPrompt 그대로)
  prompt: () => `[지금 모드] ${isSchool() ? '🏫 학교 — 학교 일 중심으로 대답해' : '🏠 일상'}\n${scPrompt()}`,
  // H6: 📋 오늘 탭(today.js)이 다른 모드 것을 아래에 접을 때 써요 — AI 비서 otherMode와 같은 기준
  //  구글·폰 일정은 🏫⇄🏠 모드 화면 「계정·캘린더 나누기」대로라서, 오늘 탭이 받아 둔 구글 계정 목록을 먼저 알려 줘요
  other: (x, accounts) => { if (accounts?.length && !G.accounts.length) G.accounts = accounts; return otherMode(x); },
};
window.scGo = scGo;
window.goAtt = goAtt;
applyMode();
