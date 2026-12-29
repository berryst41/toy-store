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
$('scPills').onclick = e => { const b = e.target.closest('[data-p]'); if (!b) return; if (typeof buzz === 'function') buzz();
  if (b.dataset.p === 'pClass') { cgFirst(); clsTab = 'today'; ls.set('clsTab', clsTab); } // 누르면 늘 맨 앞 항목부터 (v0.38.7)
  if (b.dataset.p === 'pNote' && !REC) { flushNote(); noteOpen = ''; noteF = 'all'; ls.set('noteF', noteF); } // 녹음 중이면 그 노트를 그대로
  scShowPage(b.dataset.p); };

const modeBtn = () => `<button class="round modeb" data-dgmode="1" title="눌러서 🏫 학교 ⇄ 🏠 일상 바꾸기" aria-label="모드 바꾸기">${isSchool() ? '🏫' : '🏠'}</button>`;
SCREENS[10] = { name: '🏫 학교', async run(tok) {
  frame({ head: `<header class="head page"><span class="round ghost"></span><b>🏫 학교</b>${modeBtn()}</header>`, foot: `<div class="foot">${tabs(2)}</div>`, rec: false });
  scOwner();
  const m = main(); m.classList.add('sc-main');
  if (!owner && !DEMO) m.insertAdjacentHTML('beforeend', `<div class="sc-login muted">🔑 로그인하면 내 학급 자료(명렬표·출결·노트)가 보여요. 지금 적는 건 이 기기에만 남아요.</div>`);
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
    <div class="hint">구글 계정·폰 캘린더가 어느 모드 것인지 정해요. 아침 브리핑(서버)도 이걸 보고 나눠요.</div>
    <div id="useList"></div>
    <h2>💬 대화방도 따로</h2>
    <div class="hint">🏫 학교 모드와 🏠 일상 모드의 대화는 따로 이어져요. 모드를 바꾸면 💬 그 모드의 메인 대화로 바뀌고, ☰ 지난 대화에도 지금 모드 것만 보여요. 학교 모드에선 딸기가 시간표·급식·출결·노트를 알고 대답해요.</div>`;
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
  scTTShow(); // 모드가 바뀌면 📚 시간표 단추도 보이기·숨기기
}
// 💬 대화 화면 머리 오른쪽 빈자리에 🏫/🏠 단추 (frame을 살짝 감싸요)
{
  const _frame = window.frame;
  window.frame = function (o) {
    _frame(o);
    if (curScreen === 1 || curScreen === 5) { const g = document.querySelector('#phone .head .round.ghost:last-child'); if (g) g.outerHTML = modeBtn(); }
    const inp = document.getElementById('msg'); if (inp && isSchool()) inp.placeholder = '학교 일 부탁하기 (예: 민수 오늘 결석)';
    scTTShow(); // 📚 학교 모드면 어느 화면에서나 시간표 단추 (사용자 요청 2026-12-23)
  };
}
// ── 📚 시간표 바로 보기 (v0.36.0): 학교 모드의 모든 화면 머리 아래 단추 → 그 자리에서 쪽지로 열려요 ──
const ttMins = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? +m[1] * 60 + +m[2] : null; };
let scTTMemo = ''; // 그 교시에 적어 둔 수업 메모(단추 둘째 줄)
function scTTNow() { // 지금 몇 교시인지 · 쉬는 시간이면 다음 교시
  scTTMemo = '';
  const d = today(); if (!schoolDay(d)) return '오늘은 쉬는 날';
  const tt = ttFor(d), ps = ttCfg().periods, np = nowPeriod(), n = tt.filter(Boolean).length; if (!n) return '';
  const memo = i => { scTTMemo = LSN(d)?.n?.[i] || ''; return i; };
  if (np >= 0 && tt[np]) return memo(np), `지금 ${np + 1}교시 <b>${esc(sjShort(tt[np]))}</b>`;
  const t = new Date(), now = t.getHours() * 60 + t.getMinutes(), nx = tt.findIndex((x, i) => x && ttMins((ps[i] || '').split('-')[0]) > now);
  return nx >= 0 ? `다음 ${memo(nx) + 1}교시 <b>${esc(sjShort(tt[nx]))}</b>` : '오늘 수업 끝';
}
const scTTBtn = () => { const now = scTTNow(); return `<button class="sugbar" id="scTT" data-sctt="1"><span>📚 시간표 보기</span>${now ? `<small>${now}</small>` : ''}${scTTMemo ? `<em>✏️ ${esc(scTTMemo)}</em>` : ''}</button>`; };
function scTTShow() {
  const old = document.getElementById('scTT'), h = document.querySelector('#phone > .head');
  if (!isSchool() || !h || curScreen === 0 || curScreen === 6) return old?.remove(); // 첫 화면·꾸미기는 빼요
  if (old) { const n = scTTBtn(); if (old.outerHTML !== n) old.outerHTML = n; } else h.insertAdjacentHTML('afterend', scTTBtn());
}
setInterval(() => { if (!document.hidden) scTTShow(); }, 30e3); // 교시가 바뀌면 글자도 바꿔요
Store.on(() => setTimeout(scTTShow, 400)); // 수업 메모·시간표를 고치면 단추에도 바로(누르는 중에 바뀌지 않게 조금 뒤에)
let ttPopDay = '', ttPopView = ls.get('ttPop', 'day');
// 쪽지에 보일 줄: 과목이 비어 있어도 수업 메모가 있으면 보여요 (v0.38.1)
const ttPopRows = d => { const tt = schoolDay(d) ? ttFor(d) : [], n = LSN(d)?.n || {}; return Array.from({ length: Math.max(tt.length, ...Object.keys(n).map(p => +p + 1)) }, (_, i) => ({ s: tt[i] || '', m: n[i] || '' })); };
function ttPopHtml() {
  const t = today(), np = nowPeriod(), wk = ttPopView === 'week', mon = monOf(ttPopDay);
  const head = `<div class="sh-h"><b>📚 시간표</b><span class="ttp-v"><button class="chip ${wk ? '' : 'on'}" data-ttv="day">하루</button><button class="chip ${wk ? 'on' : ''}" data-ttv="week">한 주</button></span></div>
    <div class="ttp-n"><button class="chip" data-ttd="-1" aria-label="앞">‹</button><b>${wk ? `${dLabel(mon)} ~ ${dLabel(addDays(mon, 4))}` : `${dLabel(ttPopDay)}`}</b><button class="chip" data-ttd="0">오늘</button><button class="chip" data-ttd="1" aria-label="뒤">›</button></div>`;
  let body;
  if (wk) {
    const ds = [0, 1, 2, 3, 4].map(i => addDays(mon, i)), tb = ds.map(ttPopRows), n = Math.max(0, ...tb.map(x => x.reduce((m, v, i) => v.s || v.m ? i + 1 : m, 0)));
    body = n ? `<table class="ttp-w"><tr><th></th>${ds.map((d, i) => `<th class="${d === t ? 'on' : ''}">${'월화수목금'[i]}</th>`).join('')}</tr>${Array.from({ length: n }, (_, i) => `<tr><th>${i + 1}</th>${tb.map((x, k) => `<td class="${ds[k] === t ? 'on' : ''}${ds[k] === t && i === np ? ' now' : ''}">${esc(sjShort(x[i]?.s))}${x[i]?.m ? `<small>${esc(x[i].m)}</small>` : ''}</td>`).join('')}</tr>`).join('')}</table>` : '';
  } else {
    body = ttPopRows(ttPopDay).map((x, i) => x.s || x.m ? `<div class="ttp-r ${ttPopDay === t && i === np ? 'now' : ''}"><i>${i + 1}</i><div><b>${esc(sjShort(x.s) || '-')}</b>${x.m ? `<small>${esc(x.m)}</small>` : ''}</div></div>` : '').join('');
    if (!body && !schoolDay(ttPopDay)) body = '<p class="muted" style="text-align:center;padding:18px 0">수업이 없는 날이에요</p>';
  }
  return head + (body || '<p class="muted" style="text-align:center;padding:18px 0">시간표가 아직 없어요. 아래 단추로 넣어 주세요</p>')
    + '<div class="btns"><button class="btn white" data-close="1">닫기</button><button class="btn berry" data-ttgo="1">✏️ 메모·고치기</button></div>';
}
// 쪽지를 열어 둔 동안 메모·시간표가 바뀌면(다른 기기에서 적은 것도) 바로 다시 그려요
Store.on(w => { if (['pull', 'live', 'load', 'class'].includes(w)) setTimeout(() => { const el = document.querySelector('.csheet.ttp'); if (el) el.innerHTML = ttPopHtml(); }, 0); });
function openTTPop() {
  ttPopDay = today(); if (ttPopView === 'week' && [0, 6].includes(dowOf(ttPopDay))) ttPopDay = kyStart();
  const el = sheet(ttPopHtml()); el.classList.add('ttp');
  el.onclick = e => {
    const v = e.target.closest('[data-ttv]')?.dataset.ttv, n = e.target.closest('[data-ttd]')?.dataset.ttd;
    if (v) { ttPopView = v; ls.set('ttPop', v); }
    else if (n != null) {
      if (n === '0') ttPopDay = today();
      else if (ttPopView === 'week') ttPopDay = addDays(ttPopDay, 7 * n);
      else do ttPopDay = addDays(ttPopDay, +n); while ([0, 6].includes(dowOf(ttPopDay))); // 주말은 건너뛰어요
    } else if (e.target.closest('[data-ttgo]')) {
      document.querySelector('.sh-scrim')?.remove();
      clsTab = 'tt'; ls.set('clsTab', 'tt'); kyView = 'week'; ls.set('kyView', 'week'); kyMon = kyStart(); kyDay = kyToday();
      if (![0, 6].includes(dowOf(ttPopDay))) { kyMon = monOf(ttPopDay); kyDay = ttPopDay; }
      SC_PAGE = 'pClass'; ls.set('dgScPage', 'pClass'); return show(10);
    } else return;
    el.innerHTML = ttPopHtml();
  };
}
document.addEventListener('click', e => { if (e.target.closest('[data-sctt]')) { e.preventDefault(); if (typeof buzz === 'function') buzz(); openTTPop(); } });
document.head.insertAdjacentHTML('beforeend', `<style id="scTTCss">
#scRoot .card{width:auto} /* 대화 카드의 너비 92%(app.css)가 학교 탭 카드에도 먹던 것 */
#scTT{flex-wrap:wrap}#scTT em{flex:0 0 100%;min-width:0;font-style:normal;font-weight:500;color:var(--gray);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ttp-w td small{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;margin-top:3px;font-size:10px;font-weight:500;line-height:1.35;color:var(--gray)}.ttp-w td.now small{color:#fff}
.ttp .sh-h b{flex:1}.ttp-v{display:flex;gap:6px}.ttp .chip{min-height:34px}.ttp .chip.on{background:var(--berry);color:#fff;border-color:var(--berry)}
.ttp-n{display:flex;align-items:center;gap:6px;margin-bottom:8px}.ttp-n b{flex:1;font-size:14px}.ttp .sh-h b{font-size:15px}
.ttp-r{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:12px;border-bottom:1px solid var(--line)}
.ttp-r i{font-style:normal;font-size:13px;font-weight:800;color:var(--gray);width:18px;text-align:center}.ttp-r div{flex:1;min-width:0;display:flex;align-items:center;gap:10px}.ttp-r b{flex:0 0 3.6em;text-align:center;font-size:14px;word-break:keep-all;overflow-wrap:anywhere}.ttp-r small{flex:1;min-width:0;white-space:pre-wrap;color:var(--gray);font-size:11px}
.ttp-r.now{background:var(--berry);border-color:transparent}.ttp-r.now *{color:#fff}
.ttp-w{width:100%;border-collapse:separate;border-spacing:3px;table-layout:fixed;text-align:center}.ttp-w tr>:first-child{width:24px}
.ttp-w th{font-size:var(--fs-cap);color:var(--gray);padding:4px 0}.ttp-w th.on{color:var(--berry)}
.ttp-w td{background:var(--pink50);border-radius:8px;padding:10px 2px;font-size:var(--fs-cap);font-weight:700;word-break:keep-all;overflow-wrap:anywhere}.ttp-w td.on{box-shadow:inset 0 0 0 1.5px var(--berry)}.ttp-w td.now{background:var(--berry);color:#fff}
@media (display-mode:standalone) and (min-width:820px){
  .phone > #scTT{width:760px;margin:0 0 8px;align-self:center}
  .sh-scrim:has(.ttp){align-items:center;justify-content:center}.csheet.ttp{width:560px;border-radius:22px}
}
</style>`);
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
