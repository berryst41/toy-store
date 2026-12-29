// ⚠️ 만든 파일이에요 — 손으로 고치지 말고 AI딸기/tools/ 의 build-school.js · school-bridge.js · school-tab.js · kyomu.js 를 고친 뒤
//    toy-store 폴더에서 `node AI딸기/tools/build-school.js` 로 다시 만들어요. (만든 날 2026-12-29)
// 🏫 AI 딸기 「학교」 탭 = AI 비서 school.js + class.js 를 그대로 옮겨 붙인 것 (H5)
(() => {
document.head.insertAdjacentHTML('beforeend', `<style id="scCss">#scRoot .attrow{flex-wrap:wrap}
#scRoot .attrow .t{flex:1 1 140px;min-width:140px}
#scRoot .attc{display:flex;flex-wrap:wrap;gap:4px;margin-left:auto}
#scRoot .banner{background:var(--soft);border-radius:10px;padding:8px 10px;margin-top:8px;font-size:13.5px;cursor:pointer}
#scRoot .chip{flex:none;border:1px solid var(--line);background:var(--card);border-radius:99px;padding:6px 11px;font-size:13.5px;cursor:pointer;color:var(--text)}
#scRoot .chip:hover{border-color:var(--main)}
#scRoot h2{font-size:16px;margin:16px 0 8px;display:flex;align-items:center;gap:6px}
#scRoot h2:first-child{margin-top:4px}
#scRoot h2 small{color:var(--sub);font-weight:400;font-size:13px}
#scRoot .box{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px 12px}
#scRoot .row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
#scRoot .row:last-child{border-bottom:0}
#scRoot .row .t{flex:1;min-width:0}
#scRoot .row .t div{font-size:15px}
#scRoot .row .t small{color:var(--sub);font-size:12.5px}
#scRoot .row.done .t div{text-decoration:line-through;color:var(--sub)}
#scRoot .row input[type=checkbox]{width:22px;height:22px;accent-color:var(--main);flex:none}
#scRoot .add select{border:1px solid var(--line);border-radius:10px;padding:9px 6px;font-size:15px;font-family:inherit;background:var(--card);color:var(--text)}
#scRoot .del{border:0;background:transparent;color:#bbb;font-size:18px;cursor:pointer;padding:4px}
#scRoot .del:hover{color:#e03131}
#scRoot .when{flex:none;min-width:54px;font-size:13px;color:var(--main);font-weight:700}
#scRoot .dhead{font-size:13px;color:var(--sub);margin:12px 2px 4px;font-weight:700}
#scRoot .dhead.today{color:var(--main)}
#scRoot .none{color:var(--sub);font-size:14px;padding:12px 0;text-align:center}
#scRoot .add{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
#scRoot .add input{border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:15px;font-family:inherit;background:var(--card);min-width:0}
#scRoot .add input.grow{flex:1 1 160px}
#scRoot button.p{background:var(--main);color:#fff;border:0;border-radius:10px;padding:10px 14px;font-size:15px;cursor:pointer}
#scRoot button.g{background:var(--card);color:var(--text);border:1px solid var(--line);border-radius:10px;padding:10px 14px;font-size:15px;cursor:pointer}
#scRoot button.ok{background:var(--ok);color:#fff;border:0;border-radius:10px;padding:9px 14px;font-size:15px;cursor:pointer}
#scRoot button:disabled{opacity:.5}
#scRoot .memo{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px;display:flex;gap:8px}
#scRoot .memo div{flex:1;white-space:pre-wrap;font-size:15px;line-height:1.5}
#scRoot .memo small{display:block;color:var(--sub);font-size:12px;margin-top:4px}
#scRoot label{display:block;font-size:13px;color:var(--sub);margin:12px 0 4px}
#scRoot .hint{font-size:12px;color:var(--sub);margin-top:4px;line-height:1.5}
#scRoot .btns{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
#scRoot .dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px;vertical-align:middle;flex:none}
#scRoot .tag{font-size:11.5px;color:var(--sub);white-space:nowrap}
#scRoot .add select{border:1px solid var(--line);border-radius:10px;padding:9px 8px;font-size:15px;background:var(--card)}
#scRoot .form{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}
#scRoot .form input,#scRoot .form textarea,#scRoot .form select{width:100%;border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:15px;font-family:inherit;margin-top:6px;background:var(--card)}
#scRoot .wk{display:inline-flex;align-items:center;gap:5px;font-size:13px;color:var(--sub)}
#scRoot .cat{display:inline-block;font-size:11px;border-radius:6px;padding:1px 6px;margin-right:4px;vertical-align:1px;color:#fff;cursor:pointer;line-height:1.5}
#scRoot .star{cursor:pointer;margin-right:2px}
#scRoot details.fold{margin-top:12px}
#scRoot details.fold summary{cursor:pointer;color:var(--sub);font-size:13px;padding:6px 2px}
#scRoot details.fold .box{opacity:.6}
#scRoot .chip.on{background:var(--main);color:#fff;border-color:var(--main)}
#scRoot .calhead{display:flex;align-items:center;gap:8px;margin:4px 0 8px}
#scRoot .calhead b{flex:1;text-align:center;font-size:16px}
#scRoot .calhead button{border:1px solid var(--line);background:var(--card);border-radius:8px;padding:5px 11px;font-size:15px;cursor:pointer}
#scRoot .cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:12px;overflow:hidden}
#scRoot .cal .wd{background:var(--soft);text-align:center;font-size:12px;padding:4px 0;font-weight:700}
#scRoot .cal .d{background:var(--card);min-height:72px;padding:3px;font-size:11px;cursor:pointer;overflow:hidden}
#scRoot .cal .d.out{background:var(--mini);color:#bbb}
#scRoot .cal .d.out .ev{opacity:.5}
#scRoot .cal .d.sel{box-shadow:inset 0 0 0 2px var(--main)}
#scRoot .cal .d .n{font-weight:700;font-size:12px;display:inline-block;min-width:18px;text-align:center}
#scRoot .cal .d.td .n{background:var(--main);color:#fff;border-radius:99px}
#scRoot .cal .ev{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:4px;padding:0 3px;margin-top:2px;color:#fff;font-size:10.5px;line-height:1.5}
#scRoot .cal .ev.dim{opacity:.35}
#scRoot .cal .ev.tdo{background:var(--card)!important;color:var(--text);border:1px solid var(--line)}
#scRoot .cal .more{color:var(--sub);font-size:10px}
#scRoot .sun{color:#e03131}
#scRoot .sat{color:#1c7ed6}
#scRoot .sub{display:flex;flex-wrap:wrap;gap:5px;padding:0 0 8px;margin-bottom:4px}
#scRoot .sub .chip{font-size:12.5px;padding:5px 9px}
#scRoot .tt{width:100%;border-collapse:collapse;background:var(--card);font-size:13.5px;table-layout:fixed}
#scRoot .tt th,#scRoot .tt td{border:1px solid var(--line);padding:5px 3px;text-align:center}
#scRoot .tt th{background:var(--soft);font-weight:600}
#scRoot .tt td input{width:100%;border:0;text-align:center;font-size:13.5px;background:transparent;font-family:inherit;padding:3px 0}
#scRoot .tt tr.now td,#scRoot .tt tr.now th{background:#fff4d6}
#scRoot .rost td{padding:2px}
#scRoot .rost td input{border:1px solid #dde3ea;border-radius:6px;background:var(--mini);padding:5px 2px}
#scRoot .rost td input:hover{border-color:#9bb3cc}
#scRoot .rost td input:focus{outline:2px solid #1c6fc4;outline-offset:-1px;background:var(--card)}
#scRoot .rost td input.saved{background:#e6f7ea}
#scRoot .rost th:nth-child(1),#scRoot .rost td:nth-child(1){position:sticky;left:0;z-index:2;background:var(--card)}
#scRoot .rost th:nth-child(2),#scRoot .rost td:nth-child(2){position:sticky;left:50px;z-index:2;background:var(--card);box-shadow:2px 0 0 var(--line)}
#scRoot .rost th:nth-child(1),#scRoot .rost th:nth-child(2){background:var(--soft)}
#scRoot .stu{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
#scRoot .stu .nm{min-width:74px;font-weight:600}
#scRoot .stu .chip{padding:4px 9px;font-size:13px}
#scRoot .stu select,#scRoot .stu input{border:1px solid var(--line);border-radius:8px;padding:4px 6px;font-size:13px;font-family:inherit}
#scRoot .card{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}
#scRoot .card h4{margin:0 0 4px;font-size:15px}
#scRoot .card .meta{font-size:12px;color:var(--sub)}
#scRoot .fld{width:100%;border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:15px;font-family:inherit;background:var(--card);margin-top:6px}
#scRoot textarea.fld{line-height:1.6;resize:vertical}
#scRoot .row2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}
#scRoot .row2 .fld{margin-top:0;flex:1;min-width:110px}
#scRoot .bar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
#scRoot .bar button{padding:7px 11px;font-size:14px}
#scRoot .banner2{background:#fff4e6;border:1px solid #ffd8a8;border-radius:10px;padding:9px 11px;font-size:13.5px;margin-bottom:8px}
#scRoot .sumbox{background:var(--soft);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14.5px;line-height:1.6}
#scRoot .sumbox .it{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px dashed var(--line)}
#scRoot .sumbox .it span{flex:1}
#scRoot .sumbox .it button{padding:4px 9px;font-size:13px}
#recPill{position:fixed;top:calc(52px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:40;background:#e03131;color:#fff;border-radius:99px;padding:6px 8px 6px 14px;font-size:14px;display:none;align-items:center;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#recPill.show{display:flex}
#recPill.idle{background:#343a40}
#recPill button{border:0;border-radius:99px;padding:4px 10px;font-size:13px;cursor:pointer}
#tool{position:fixed;inset:0;background:#15171c;color:#fff;z-index:60;display:none;flex-direction:column}
#tool.show{display:flex}
#tool .th{display:flex;align-items:center;gap:6px;padding:10px 12px;flex-wrap:wrap}
#tool .th b{flex:1;font-size:18px}
#tool button{background:#2b2f38;color:#fff;border:1px solid #444a55;border-radius:10px;padding:9px 14px;font-size:16px;cursor:pointer}
#tool button.p{background:var(--main);border-color:var(--main)}
#tool input,#tool textarea,#tool select{background:#22252c;color:#fff;border:1px solid #444a55;border-radius:8px;padding:7px 9px;font-size:16px;font-family:inherit}
#tool .tb{flex:1;overflow:auto;padding:10px 14px;display:flex;flex-direction:column;align-items:center;gap:12px}
.bigt{font-size:min(30vw,46vh);font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
.bign{font-size:min(16vw,30vh);font-weight:800;text-align:center;line-height:1.1;word-break:keep-all}
#tool.flash{animation:fl 0.5s 6 alternate}
@keyframes fl{to{background:#c92a2a}}.seats{display:grid;gap:8px;width:100%;max-width:1100px}
.seats div{background:#2b2f38;border-radius:10px;padding:14px 4px;text-align:center;font-size:clamp(14px,2.6vw,26px);font-weight:700}
.brk{display:flex;gap:16px;overflow:auto;width:100%;align-items:stretch}
.brk .rd{display:flex;flex-direction:column;justify-content:space-around;gap:10px;min-width:140px}
.brk .m{background:#2b2f38;border-radius:10px;overflow:hidden}
.brk .m div{padding:8px 10px;cursor:pointer;border-bottom:1px solid #15171c;font-size:16px}
.brk .m div.w{background:var(--main)}
.brk .m div.l{opacity:.4}
@media print{#tool{display:none!important}}#scRoot .stugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;margin-top:8px}
#scRoot .stugrid button{border:1px solid var(--line);background:var(--card);border-radius:10px;padding:10px 6px;font-size:14.5px;cursor:pointer;text-align:center;font-family:inherit;color:var(--text)}
#scRoot .stugrid button.ok{background:#d3f9d8;border-color:#69db7c;font-weight:700}
#scRoot .stugrid button.ok::after{content:' ✓';color:#2b8a3e}
#scRoot .pbar{height:8px;background:var(--line);border-radius:9px;overflow:hidden;margin-top:6px}
#scRoot .pbar i{display:block;height:100%;background:var(--main);border-radius:9px}
#scRoot .pbar.warn i{background:#e03131}
#scRoot .money{font-variant-numeric:tabular-nums}
#scRoot .erow{display:flex;align-items:center;gap:5px;padding:7px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}
#scRoot .erow .nm{min-width:80px;font-weight:600;font-size:14px}
#scRoot .erow .chip{padding:4px 9px;font-size:13px}
#scRoot .erow input{border:1px solid var(--line);border-radius:8px;padding:5px 7px;font-size:13.5px;font-family:inherit}
#scRoot .prt td,#scRoot .prt th{font-size:13px}
#scRoot .prt tr.done td{color:var(--sub);text-decoration:line-through}
#scRoot .prt tr.next td{background:#fff4d6}
#scRoot .pw{font-family:ui-monospace,Consolas,monospace;letter-spacing:.5px}
</style>`);

/* ===================== 다리 (tools/school-bridge.js) ===================== */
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

/* ---------- AI 비서에서 빌려 온 작은 도구 ---------- */
const linkify = s => s
  .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
  .replace(/(^|[\s(:])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');

function md(src) {
  const lines = esc(src).split('\n'); let h = '', list = '';
  const inline = s => linkify(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const close = () => { if (list) { h += `</${list}>`; list = ''; } };
  for (const l of lines) {
    let m;
    if ((m = l.match(/^#{1,6}\s+(.*)/))) { close(); h += `<h4>${inline(m[1])}</h4>`; }
    else if ((m = l.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inline(m[1])}</li>`; }
    else if ((m = l.match(/^\s*(\d+)[.)]\s+(.*)/))) { if (list !== 'ol') { close(); h += `<ol start="${m[1]}">`; list = 'ol'; } h += `<li>${inline(m[2])}</li>`; } // 사이에 빈 줄·• 줄이 있어도 2. 3.이 1.로 안 바뀌게
    else if (!l.trim()) { close(); }
    else { close(); h += `<p>${inline(l)}</p>`; }
  }
  close(); return h;
}

/* ---------- 📄 워드 파일로 받기 (라이브러리 없이 직접 만들어요) ---------- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) { // 압축 없이 묶기(STORE) — 워드·한글 모두 열어요
  const enc = new TextEncoder(), parts = [], central = []; let off = 0;
  const put16 = (v, o, x) => v.setUint16(o, x, true), put32 = (v, o, x) => v.setUint32(o, x, true);
  for (const f of files) {
    const name = enc.encode(f.name), data = typeof f.data === 'string' ? enc.encode(f.data) : f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    put32(h, 0, 0x04034b50); put16(h, 4, 20); put16(h, 6, 0x0800); put16(h, 8, 0); put16(h, 10, 0); put16(h, 12, 0x21); put32(h, 14, crc); put32(h, 18, data.length); put32(h, 22, data.length); put16(h, 26, name.length); put16(h, 28, 0);
    const c = new DataView(new ArrayBuffer(46));
    put32(c, 0, 0x02014b50); put16(c, 4, 20); put16(c, 6, 20); put16(c, 8, 0x0800); put16(c, 10, 0); put16(c, 12, 0); put16(c, 14, 0x21); put32(c, 16, crc); put32(c, 20, data.length); put32(c, 24, data.length); put16(c, 28, name.length); put16(c, 30, 0); put16(c, 32, 0); put16(c, 34, 0); put16(c, 36, 0); put32(c, 38, 0); put32(c, 42, off);
    parts.push(h, name, data); central.push(c, name); off += 30 + name.length + data.length;
  }
  const size = central.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22));
  put32(e, 0, 0x06054b50); put16(e, 8, files.length); put16(e, 10, files.length); put32(e, 12, size); put32(e, 16, off);
  return new Blob([...parts, ...central, e], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
const xesc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
function docxRuns(text, base = '') { // **굵게**만 살리고 나머지 마크다운 기호는 걷어 내요
  text = text.replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 ($2)').replace(/`([^`]+)`/g, '$1').replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, '$1$2');
  return text.split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(t => { const b = /^\*\*.*\*\*$/.test(t); return `<w:r><w:rPr>${base}${b ? '<w:b/>' : ''}</w:rPr><w:t xml:space="preserve">${xesc(b ? t.slice(2, -2) : t)}</w:t></w:r>`; }).join('');
}
function mdToDocx(md) {
  const F = '<w:rFonts w:ascii="맑은 고딕" w:hAnsi="맑은 고딕" w:eastAsia="맑은 고딕"/>';
  const SP = '<w:spacing w:after="80" w:line="300" w:lineRule="auto"/>';
  const para = (runs, ppr = '') => `<w:p><w:pPr>${ppr || SP}</w:pPr>${runs}</w:p>`;
  const EMPTY = para('');
  const lines = String(md).replace(/\r/g, '').split('\n'), out = [];
  for (let i = 0; i < lines.length; i++) {
    const L = lines[i], s = L.trim();
    if (/^\|.*\|$/.test(s)) { // 표
      const rows = []; while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) { const r = lines[i].trim(); if (!/^\|[\s:|-]+\|$/.test(r)) rows.push(r.slice(1, -1).split('|').map(c => c.trim())); i++; } i--;
      if (!rows.length) continue;
      const n = Math.max(...rows.map(r => r.length)), bd = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="888888"/>`).join('');
      out.push(`<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${bd}</w:tblBorders></w:tblPr><w:tblGrid>${'<w:gridCol/>'.repeat(n)}</w:tblGrid>${rows.map((r, ri) => `<w:tr>${Array.from({ length: n }, (_, ci) => `<w:tc><w:tcPr>${ri === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="EEEEEE"/>' : ''}</w:tcPr><w:p>${docxRuns(r[ci] || '', F + (ri === 0 ? '<w:b/>' : '') + '<w:sz w:val="20"/>')}</w:p></w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`, EMPTY);
      continue;
    }
    const h = s.match(/^(#{1,4})\s+(.*)$/);
    if (h) { const sz = [36, 30, 26, 24][h[1].length - 1]; out.push(para(docxRuns(h[2], F + `<w:b/><w:sz w:val="${sz}"/>`), h[1].length === 1 ? '<w:spacing w:before="120" w:after="200"/><w:jc w:val="center"/>' : '<w:spacing w:before="160" w:after="80"/>')); continue; }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(s)) { out.push(para('', '<w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr>' + SP)); continue; }
    const li = L.match(/^(\s*)[-*•]\s+(.*)$/), ol = L.match(/^(\s*)(\d+[.)])\s+(.*)$/);
    if (li) { const lv = Math.min(3, Math.floor(li[1].length / 2)); out.push(para(docxRuns('• ' + li[2], F + '<w:sz w:val="22"/>'), SP + `<w:ind w:left="${360 + lv * 360}" w:hanging="240"/>`)); continue; }
    if (ol) { const lv = Math.min(3, Math.floor(ol[1].length / 2)); out.push(para(docxRuns(ol[2] + ' ' + ol[3], F + '<w:sz w:val="22"/>'), SP + `<w:ind w:left="${360 + lv * 360}" w:hanging="300"/>`)); continue; }
    if (!s) { if (out.length && out[out.length - 1] !== EMPTY) out.push(EMPTY); continue; }
    out.push(para(docxRuns(s.replace(/^>\s?/, ''), F + '<w:sz w:val="22"/>')));
  }
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${out.join('')}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1418" w:right="1134" w:bottom="1418" w:left="1134" w:header="851" w:footer="851" w:gutter="0"/></w:sectPr></w:body></w:document>`;
}
function makeDocx(md) {
  return zipStore([
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'word/styles.xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="맑은 고딕" w:hAnsi="맑은 고딕" w:eastAsia="맑은 고딕" w:cs="맑은 고딕"/><w:sz w:val="22"/><w:lang w:val="ko-KR" w:eastAsia="ko-KR"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:top w:w="40" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="40" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>' },
    { name: 'word/document.xml', data: mdToDocx(md) }
  ]);
}
function docxName(md) {
  const h = String(md).match(/^#{1,3}\s+(.+)$/m), first = h ? h[1] : String(md).split('\n').find(l => l.trim()) || '문서';
  return (first.replace(/[*#`\[\]()]/g, '').replace(/[\\/:*?"<>|]/g, ' ').trim().slice(0, 30) || '문서') + `-${today()}.docx`;
}
function downloadDocx(md) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(makeDocx(md)); a.download = docxName(md);
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('📄 워드 파일을 받았어요 (한글 프로그램에서도 열려요)', 3500);
}

/* ===================== AI 비서 filein.js (📂 파일에서 넣기) ===================== */
/* 📂 파일에서 넣기 (v0.34) — 엑셀(.xlsx·.xls·.csv·.ods)·한글(.hwpx)을 폰·PC 안에서 바로 읽어요(AI 안 씀, 밖으로 안 보냄)
   - 명렬표·진도표·시간표: [📂 파일에서 넣기](data-filein="받을 textarea id") → 표를 골라 붙여넣기 칸에 채워요 → 확인하고 [넣기]
   - 💬 대화 📎: 엑셀·hwpx는 글로 바꿔 AI에게 보내요(docText)
   - 옛 한글(.hwp)은 읽지 않고 "hwpx로 저장해서 넣어 달라"고 안내해요 (사용자 결정 2026-12-02)
   도구: lib/xlsx.full.min.js(SheetJS 0.18.5), lib/jszip.min.js(JSZip 3.10.1) — 쓸 때만 불러와요 */
const FI_LIBS = {};
function fiLoad(src, name) {
  if (window[name]) return Promise.resolve(window[name]);
  return FI_LIBS[src] ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = src;
    s.onload = () => window[name] ? ok(window[name]) : no(new Error('도구를 못 불러왔어요'));
    s.onerror = () => { delete FI_LIBS[src]; no(new Error('파일 읽는 도구를 못 받았어요. 인터넷 연결을 확인해 주세요')); };
    document.head.appendChild(s);
  });
}
const FI_ACCEPT = '.xlsx,.xls,.xlsm,.csv,.tsv,.ods,.hwpx,.hwp';
const FI_HWP_MSG = '옛 한글 파일(.hwp)은 바로 못 읽어요. 한글에서 [파일 → 다른 이름으로 저장하기] → 파일 형식을 "한글 문서(*.hwpx)"로 골라 저장한 뒤 그 파일을 넣어 주세요';
const fiExt = f => (String(f?.name || '').match(/\.([a-z0-9]+)$/i) || [])[1]?.toLowerCase() || '';
const isDocFile = f => ['xlsx', 'xls', 'xlsm', 'csv', 'tsv', 'ods', 'hwpx', 'hwp'].includes(fiExt(f));

// 표 다듬기: 칸 앞뒤 공백·칸 안 줄바꿈 정리, 빈 줄·빈 칸(열) 빼기
function fiClean(rows) {
  rows = rows.map(r => r.map(c => String(c ?? '').replace(/\s*\r?\n\s*/g, ' ').replace(/\t/g, ' ').trim())).filter(r => r.some(Boolean));
  const w = Math.max(0, ...rows.map(r => r.length));
  const keep = [...Array(w).keys()].filter(i => rows.some(r => r[i]));
  return rows.map(r => keep.map(i => r[i] || ''));
}
const fiTSV = rows => rows.map(r => r.join('\t')).join('\n');

async function fiCsvText(file) { // 엑셀이 만든 CSV는 EUC-KR(CP949)인 경우가 많아요
  const buf = await file.arrayBuffer();
  try { return new TextDecoder('utf-8', { fatal: true }).decode(buf).replace(/^﻿/, ''); }
  catch (e) { return new TextDecoder('euc-kr').decode(buf); }
}
async function fiSheets(file) {
  const X = await fiLoad('lib/xlsx.full.min.js', 'XLSX');
  const ext = fiExt(file);
  const wb = ext === 'csv' || ext === 'tsv' ? X.read(await fiCsvText(file), { type: 'string', raw: true, FS: ext === 'tsv' ? '\t' : undefined }) : X.read(new Uint8Array(await file.arrayBuffer()), { type: 'array', cellDates: true });
  return wb.SheetNames.map(n => ({ name: n, rows: fiClean(X.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: false, defval: '', blankrows: false })) })).filter(t => t.rows.length);
}

// 한글 hwpx = zip 안의 Contents/section*.xml. 표(hp:tbl)는 칸 주소(cellAddr)대로 놓아서 합친 칸이 있어도 줄이 안 밀려요
async function fiHwpx(file) {
  const Z = await fiLoad('lib/jszip.min.js', 'JSZip');
  let zip;
  try { zip = await Z.loadAsync(await file.arrayBuffer()); } catch (e) { throw new Error('한글(hwpx) 파일을 열지 못했어요. 파일이 깨졌거나 암호가 걸려 있을 수 있어요'); }
  const secs = Object.keys(zip.files).filter(n => /^Contents\/section\d+\.xml$/i.test(n)).sort((a, b) => +a.match(/(\d+)\.xml$/i)[1] - +b.match(/(\d+)\.xml$/i)[1]);
  if (!secs.length) throw new Error('한글 파일 안에서 내용을 못 찾았어요');
  const tables = [], lines = [];
  const ln = n => n.localName;
  const kids = (n, name) => [...n.children].filter(c => ln(c) === name);
  const cellText = tc => { const out = []; const walk = n => { for (const c of n.children) { if (ln(c) === 'tbl') continue; if (ln(c) === 't') out.push(c.textContent); else walk(c); if (ln(c) === 'p') out.push(' '); } }; walk(tc); return out.join('').replace(/\s+/g, ' ').trim(); };
  const readTbl = tbl => {
    const grid = []; let r0 = 0;
    for (const tr of kids(tbl, 'tr')) {
      let c0 = 0;
      for (const tc of kids(tr, 'tc')) {
        const addr = [...tc.children].find(c => ln(c) === 'cellAddr'), span = [...tc.children].find(c => ln(c) === 'cellSpan');
        const r = addr ? +addr.getAttribute('rowAddr') : r0, c = addr ? +addr.getAttribute('colAddr') : c0;
        (grid[r] ||= [])[c] = cellText(tc);
        c0 = c + (span ? +span.getAttribute('colSpan') || 1 : 1);
      }
      r0++;
    }
    return fiClean([...grid].map(r => [...(r || [])].map(x => x ?? '')));
  };
  for (const s of secs) {
    const doc = new DOMParser().parseFromString(await zip.file(s).async('string'), 'application/xml');
    let buf = '';
    const walk = n => {
      for (const c of n.children) {
        if (ln(c) === 'tbl') { if (buf.trim()) lines.push(buf.trim()); buf = ''; const rows = readTbl(c); if (rows.length) { tables.push({ name: `표 ${tables.length + 1}`, rows }); lines.push(`[표 ${tables.length}]\n` + fiTSV(rows)); } continue; }
        if (ln(c) === 't') buf += c.textContent; else walk(c);
        if (ln(c) === 'p') { if (buf.trim()) lines.push(buf.trim()); buf = ''; }
      }
    };
    walk(doc.documentElement);
    if (buf.trim()) lines.push(buf.trim());
  }
  return { tables, text: lines.join('\n') };
}

// 파일 → { tables:[{name, rows}], text }
async function readDoc(file) {
  const ext = fiExt(file);
  if (ext === 'hwp') throw new Error(FI_HWP_MSG);
  if (ext === 'hwpx') return fiHwpx(file);
  if (['xlsx', 'xls', 'xlsm', 'csv', 'tsv', 'ods'].includes(ext)) { const t = await fiSheets(file); return { tables: t, text: t.map(x => (t.length > 1 ? `## 시트: ${x.name}\n` : '') + fiTSV(x.rows)).join('\n\n') }; }
  throw new Error('엑셀(.xlsx·.xls·.csv)이나 한글(.hwpx) 파일만 읽을 수 있어요');
}
// 💬 대화 📎용: AI에게 보낼 글 (너무 길면 잘라요)
async function docText(file, max = 60000) {
  const d = await readDoc(file);
  const t = d.text || '(내용이 비어 있어요)';
  return `[첨부 파일 "${file.name}" 내용${fiExt(file) === 'hwpx' ? '' : ' — 표는 칸을 탭으로 나눴어'}]\n` + (t.length > max ? t.slice(0, max) + '\n…(너무 길어서 뒷부분은 잘렸어)' : t);
}

// 어느 표가 맞는지: 받을 곳마다 제목 줄에 나올 말로 점수를 매겨 가장 맞는 표를 먼저 골라요
const FI_HINT = { rosterT: /이름|성명|번호|성별|연락|보호자/, pgPaste: /단원|차시|학습|주제|쪽|교과/, ttPasteT: /^(월|화|수|목|금)(요일)?$|교시/, vtPaste: /사이트|아이디|비밀번호|비번|암호|^id$|^pw$|주소|메모/i };
function fiBest(tables, target) {
  const re = FI_HINT[target];
  const score = t => (re ? t.rows.slice(0, 3).flat().filter(c => re.test(c)).length * 1000 : 0) + Math.min(t.rows.length, 999);
  return tables.map((t, i) => [score(t), i]).sort((a, b) => b[0] - a[0])[0][1];
}
let fiCur = null; // { target, tables }
function fiFill(target, i) {
  const ta = document.getElementById(target); if (!ta || !fiCur) return;
  const t = fiCur.tables[i], re = FI_HINT[target];
  const hi = re && target !== 'ttPasteT' ? t.rows.slice(0, 5).findIndex(r => r.filter(c => re.test(c)).length >= 2) : -1; // 항목 줄 위 제목 줄 빼기
  ta.value = fiTSV(hi > 0 ? fiClean(t.rows.slice(hi)) : t.rows);
  for (let n = ta; n && n !== document.body; n = n.parentElement) if (n.style?.display === 'none') n.style.display = 'block'; // 숨은 붙여넣기 칸 열기
  let pk = document.getElementById('fiPick');
  if (fiCur.tables.length > 1) {
    if (!pk || pk.dataset.for !== target) { pk?.remove(); pk = document.createElement('select'); pk.id = 'fiPick'; pk.className = 'fld'; pk.dataset.for = target; ta.before(pk); }
    pk.innerHTML = fiCur.tables.map((x, k) => `<option value="${k}" ${k === i ? 'selected' : ''}>📂 ${esc(x.name)} (${x.rows.length}줄) — ${esc(x.rows[0].slice(0, 4).join(' · ').slice(0, 40))}</option>`).join('');
  } else pk?.remove();
  ta.scrollIntoView({ block: 'center' });
}
document.addEventListener('change', e => { if (e.target.id === 'fiPick' && fiCur) fiFill(e.target.dataset.for, +e.target.value); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-filein]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const target = b.dataset.filein, inp = document.createElement('input');
  inp.type = 'file'; inp.accept = FI_ACCEPT;
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    if (fiExt(f) === 'hwp') return toast(FI_HWP_MSG, 9000);
    toast('📂 파일 읽는 중…');
    try {
      const d = await readDoc(f);
      if (!d.tables.length) return toast('파일 안에서 표를 못 찾았어요', 5000);
      fiCur = { target, tables: d.tables };
      const i = fiBest(d.tables, target);
      fiFill(target, i);
      toast(`📂 ${d.tables.length > 1 ? `"${d.tables[i].name}"를 골랐어요(위에서 다른 표로 바꿀 수 있어요) — ` : ''}내용을 확인하고 [넣기]를 눌러요`, 6000);
    } catch (err) { toast('⚠️ ' + err.message, 9000); }
  };
  inp.click();
}, true);

/* ===================== AI 비서 school.js ===================== */
/* 🏫 학교 모드 기능 (v0.26~) — index.html 다음에 읽혀요.
   index.html의 전역(S, put, remove, ls, $, esc, toast, gemini, gcall, G, owner, isSchool, allEvents, coolOpen, renderPlan, renderTodo, pushProfile, openSet, md …)을 그대로 써요.
   저장: S.notes(kind 'note' = 📝 노트·회의록·일기), S.cls(kind 'class' = 🏫 학급: t='roster'|'att'|'counsel'(k=학생상담|학부모상담|관찰·누가기록)|'beh'|'log'|'tt'|'file'
         + class.js(v0.29): 'chk' 제출 확인 | 'prog' 진도표 | 'eval' 평가 | 'op' 종합의견 | 'res' 수업 자료 | 'bud' 예산 | 'vault' 🔐 비밀번호(잠근 것만))
   나이스: 교육정보 개방 포털(open.neis.go.kr, CORS 열림) — 학교 설정은 ls 'school' + ai_profile.settings.school(폰·PC 같이), 받아 온 것은 ls 'neisC'(하루 한 번) */

/* ---------- 모양 ---------- */


/* ---------- ⭐ 중요 · 분류 · 다른 모드 접기 (v0.26) ---------- */
const CATS = {
  school: [['업무', '#5c7cfa'], ['수업준비', '#12b886'], ['회의', '#f59f00'], ['공문·행정', '#7950f2'], ['학생·학부모', '#e64980'], ['연수', '#1098ad']],
  life: [['개인', '#868e96'], ['가족', '#d6336c'], ['건강', '#37b24d'], ['약속', '#f76707'], ['기타', '#adb5bd']]
};
const CAT_RULES = [
  [/회의|협의|위원회|워크숍|워크샵/, '회의'], [/공문|제출|보고|기안|결재|에듀파인|나이스|정산|품의|계획서/, '공문·행정'],
  [/상담|학부모|생기부|생활기록|관찰|학생/, '학생·학부모'], [/연수|강의|자격|세미나/, '연수'],
  [/수업|교구|준비물|평가|수행|단원|공개수업|학습지|시험|교과/, '수업준비'],
  [/병원|치과|한의원|약국|운동|헬스|필라테스|요가|검진/, '건강'], [/엄마|아빠|가족|생일|부모님|어머니|아버지|제사|명절|아이/, '가족'], [/약속|모임|동창|만남|저녁 먹/, '약속']
];
function catOf(title, mode) { for (const [re, c] of CAT_RULES) if (re.test(title || '')) return c; return mode === 'school' ? '업무' : '개인'; }
const catColor = c => [...CATS.school, ...CATS.life].find(x => x[0] === c)?.[1] || '#adb5bd';
function tagNew(o) { // put()이 새 일정·할 일을 넣을 때 불러요
  const t = o.title || '';
  if (/^!|!중요|\(중요\)|\[중요\]/.test(t)) { o.star = true; o.title = t.replace(/^!\s*|\s*!중요|\s*\(중요\)|\s*\[중요\]/g, '').trim() || t; }
  if (!o.cat && o.kind !== 'remember') o.cat = catOf(o.title, o.mode);
}
function markH(x, kind) {
  if (x.src === 'g' || x.src === 'cool' || x.g || x.p || x.cool || x.neis) return '';
  return `<span class="star" data-star="${kind}:${esc(x.id)}" title="중요 표시">${x.star ? '⭐' : '☆'}</span>${x.cat ? `<span class="cat" data-cat="${kind}:${esc(x.id)}" style="background:${catColor(x.cat)}" title="눌러서 분류 바꾸기">${esc(x.cat)}</span>` : ''}`;
}
function otherMode(x) { // 지금 모드가 아닌 것(아래에 접어 둬요). 꼬리표 없는 옛 것은 두 모드 모두
  const sc = isSchool();
  if (x.src === 'cool' || x.cool || x.neis) return !sc;
  if (x.g || x.p || x.src === 'g') { const u = useOf(x); return !!u && u !== 'sep' && u !== (sc ? 'school' : 'life'); } // 'sep'(남의 일정)은 두 모드 모두 // 구글·폰은 ⚙️ 모드 나누기에서 정한 대로
  return !!x.mode && x.mode !== (sc ? 'school' : 'life');
}
function foldH(n, rows) { return `<details class="fold"><summary>${isSchool() ? '🏠 일상' : '🏫 학교'} 것 ${n}개 — 다른 모드라 접어 뒀어요</summary><div class="box">${rows}</div></details>`; }
// ⭐·분류 누르기 — 할 일 줄의 '고치기'보다 먼저 받아요(capture)
document.addEventListener('click', e => {
  const st = e.target.closest('[data-star]'), ct = e.target.closest('[data-cat]');
  if (!st && !ct) return;
  e.stopPropagation(); e.preventDefault();
  const [kind, id] = (st || ct).dataset[st ? 'star' : 'cat'].split(/:(.*)/s);
  const arr = kind === 'event' ? S.events : S.todos, x = arr.find(y => y.id === id); if (!x) return;
  if (st) put(kind, { ...x, star: !x.star });
  else { const l = CATS[x.mode || (isSchool() ? 'school' : 'life')].map(c => c[0]); put(kind, { ...x, cat: l[(l.indexOf(x.cat) + 1) % l.length] }); }
  renderPlan(); scRefresh();
}, true);

/* ---------- 모드별 탭 ---------- */
document.body.insertAdjacentHTML('beforeend', `<div id="recPill"><span id="recTxt"></span><button id="recGo">보기</button><button id="recStopB" style="background:#fff;color:#c92a2a;font-weight:700">⏹ 끝</button></div><div id="tool"></div>`);
function goPage(p) { scGo(p); } // 딸기: 🏫 학교 화면으로 (school-tab.js)
function scMode(sc) { /* 딸기는 🏫 학교 탭이 늘 있어요 */ }
function scRender(p) { if (p === 'pNote') nRender(); if (p === 'pClass') cRender(); }
function scRefresh() { // 서버에서 바뀐 게 오면 — 글 쓰는 중이면 다시 그리지 않아요
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA|SELECT/.test(a.tagName);
  for (const p of ['pNote', 'pClass']) if ($(p).classList.contains('on') && !(typing && $(p).contains(a))) scRender(p);
}

/* ---------- 📆 주간·월간 달력 (v0.27) ---------- */
let calView = ls.get('calView', 'list'), calRef = today(), calSel = today();
function calData() {
  const m = new Map(), add = (d, o) => { if (!okDate(d)) return; if (!m.has(d)) m.set(d, []); m.get(d).push(o); };
  for (const e of allEvents()) {
    const o = { t: e.time || '', title: e.title, color: e.neis ? (e.off ? '#e03131' : '#2b8a3e') : e.cool ? '#f76707' : (e.g || e.p) ? (e.color || '#4dabf7') : catColor(e.cat || (e.mode === 'life' ? '개인' : '업무')), dim: otherMode(e), star: e.star, src: e.neis ? '🏫 학사일정' : e.cool ? '📨 쿨메신저' : e.p ? '📱 ' + (e.label || '폰') : e.g ? '🗓️ ' + (e.label || '구글') : '🍓 AI 비서', end: e.end || '' };
    add(e.date, o);
    if (e.endDate && e.endDate > e.date) for (let d = addDays(e.date, 1), k = 0; d <= e.endDate && k < 62; d = addDays(d, 1), k++) add(d, { ...o, t: '' });
  }
  const tds = [
    ...S.todos.filter(x => !x.done && x.kind !== 'remember' && x.due),
    ...(owner ? coolOpen().filter(x => x.kind === 'todo' && x.due).map(x => ({ ...x, title: x.text, src: 'cool' })) : []),
    ...G.tasks.filter(x => x.due).map(x => ({ ...x, src: 'g' }))
  ];
  for (const x of tds) add(x.due, { t: '', title: x.title, td: true, dim: otherMode(x), star: x.star, src: x.src === 'cool' ? '📨 쿨메신저 마감' : x.src === 'g' ? '☑️ 구글 할 일' : '✅ 마감 할 일', color: '#495057' });
  for (const l of m.values()) l.sort((a, b) => (a.dim - b.dim) || (b.star ? 1 : 0) - (a.star ? 1 : 0) || (a.td - b.td) || (a.t || '00').localeCompare(b.t || '00'));
  return m;
}
const dowOf = d => new Date(d + 'T00:00').getDay();
function dayRows(l) {
  if (!l || !l.length) return '<div class="none">잡힌 게 없어요</div>';
  return l.map(o => `<div class="row" style="${o.dim ? 'opacity:.45' : ''}"><span class="when">${o.td ? '✅' : esc(o.t || '종일')}${o.end ? `<br><span class="tag">~${esc(o.end)}</span>` : ''}</span><div class="t"><div>${o.star ? '⭐ ' : ''}<span style="display:inline-block;width:8px;height:8px;border-radius:9px;background:${o.color};margin-right:5px"></span>${esc(o.title)}</div><small>${esc(o.src)}${o.dim ? ' · 다른 모드' : ''}</small></div></div>`).join('');
}
function scCal() {
  const pv = $('planView'); if (!pv) return false;
  pv.innerHTML = [['list', '📋 목록'], ['week', '🗓️ 주간'], ['month', '📆 월간']].map(([k, l]) => `<button class="chip ${calView === k ? 'on' : ''}" data-cv="${k}">${l}</button>`).join('');
  if (calView === 'list') return false;
  const m = calData(), t = today();
  let h = '';
  if (calView === 'month') {
    const first = calRef.slice(0, 8) + '01', y = +first.slice(0, 4), mo = +first.slice(5, 7);
    let d = addDays(first, -dowOf(first));
    h += `<div class="calhead"><button data-cnav="-1">‹</button><b>${y}년 ${mo}월</b><button data-cnav="0" style="font-size:13px">오늘</button><button data-cnav="1">›</button></div><div class="cal">`;
    h += WD.map((w, i) => `<div class="wd ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}">${w}</div>`).join('');
    for (let w = 0; w < 6; w++) {
      if (w >= 4 && d.slice(0, 7) !== first.slice(0, 7)) break;
      for (let i = 0; i < 7; i++, d = addDays(d, 1)) {
        const l = m.get(d) || [], off = l.some(o => o.src === '🏫 학사일정' && o.color === '#e03131');
        h += `<div class="d ${d.slice(0, 7) !== first.slice(0, 7) ? 'out' : ''} ${d === t ? 'td' : ''} ${d === calSel ? 'sel' : ''}" data-cday="${d}"><span class="n ${i === 0 || off ? 'sun' : i === 6 ? 'sat' : ''}">${+d.slice(8)}</span>${l.slice(0, 3).map(o => `<div class="ev ${o.dim ? 'dim' : ''} ${o.td ? 'tdo' : ''}" style="background:${o.color}">${o.star ? '⭐' : ''}${o.td ? '✅' : ''}${esc(o.title)}</div>`).join('')}${l.length > 3 ? `<div class="more">+${l.length - 3}</div>` : ''}</div>`;
      }
    }
    h += `</div><div class="dhead ${calSel === t ? 'today' : ''}">${dLabel(calSel)}</div><div class="box">${dayRows(m.get(calSel))}</div>`;
  } else {
    const start = addDays(calRef, -dowOf(calRef));
    h += `<div class="calhead"><button data-cnav="-1">‹</button><b>${+start.slice(5, 7)}/${+start.slice(8)} ~ ${+addDays(start, 6).slice(5, 7)}/${+addDays(start, 6).slice(8)}</b><button data-cnav="0" style="font-size:13px">이번 주</button><button data-cnav="1">›</button></div>`;
    for (let i = 0; i < 7; i++) { const d = addDays(start, i); h += `<div class="dhead ${d === t ? 'today' : ''} ${i === 0 ? 'sun' : i === 6 ? 'sat' : ''}" data-cday="${d}" style="cursor:pointer">${dLabel(d)}</div><div class="box">${dayRows(m.get(d))}</div>`; }
  }
  $('evList').innerHTML = h + '<p class="hint">날짜를 누르면 위 칸 날짜가 그날로 바뀌어요. 색: 분류 색 · 🏫 초록 = 학사일정(빨강 = 쉬는 날) · 📨 주황 = 쿨메신저 · 흐린 것 = 다른 모드</p>';
  return true;
}
$('pPlan').addEventListener('click', e => {
  const cv = e.target.closest('[data-cv]'), nv = e.target.closest('[data-cnav]'), cd = e.target.closest('[data-cday]');
  if (cv) { calView = cv.dataset.cv; ls.set('calView', calView); calRef = calSel = today(); renderPlan(); }
  else if (nv) {
    const k = +nv.dataset.cnav;
    if (!k) calRef = calSel = today();
    else if (calView === 'month') { const d = new Date(calRef.slice(0, 8) + '01T00:00'); d.setMonth(d.getMonth() + k); calRef = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-01`; }
    else calRef = addDays(calRef, 7 * k);
    renderPlan();
  } else if (cd) { calSel = cd.dataset.cday; $('evD').value = calSel; if (calView === 'month') renderPlan(); else toast(`위 칸 날짜를 ${dLabel(calSel)}로 바꿨어요`); }
});

/* ---------- 🏫 나이스 (v0.28) ---------- */
const SCH = () => { try { return JSON.parse(ls.get('school') || '{}'); } catch (e) { return {}; } };
const curAY = (d = today()) => +d.slice(5, 7) >= 3 ? +d.slice(0, 4) : +d.slice(0, 4) - 1;
let NC = (() => { try { return JSON.parse(ls.get('neisC') || '{}'); } catch (e) { return {}; } })();
const nYmd = s => s.replace(/-/g, ''), fromN = s => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)}`;
async function neis(svc, params, key = SCH().key) {
  const q = new URLSearchParams({ Type: 'json', pIndex: '1', pSize: key ? '1000' : '5', ...(key ? { KEY: key } : {}), ...params });
  const r = await fetch('https://open.neis.go.kr/hub/' + svc + '?' + q, { signal: AbortSignal.timeout(20000) });
  const j = await r.json();
  if (j.RESULT) { if (j.RESULT.CODE === 'INFO-200') return []; throw new Error(j.RESULT.MESSAGE || j.RESULT.CODE); }
  const a = j[svc] || [], code = a[0]?.head?.[1]?.RESULT?.CODE;
  if (code && code !== 'INFO-000') throw new Error(a[0].head[1].RESULT.MESSAGE);
  return a[1]?.row || [];
}
let neisBusy = false;
async function neisRefresh(force) {
  const s = SCH(); if (!s.code || neisBusy) return;
  const key = [s.code, s.grade, s.cls, s.key ? 'k' : ''].join('|');
  if (!force && NC.key === key && NC.day === today()) return;
  neisBusy = true;
  const t = today(), ay = curAY(t), mon = addDays(t, -((dowOf(t) + 6) % 7)), to = addDays(mon, 11);
  const base = { ATPT_OFCDC_SC_CODE: s.office, SD_SCHUL_CODE: s.code };
  const out = { key, day: t, sched: [], meal: {}, tt: {}, err: [] }, same = NC.key === key;
  const GF = ['ONE', 'TW', 'THREE', 'FR', 'FIV', 'SIX'][(+s.grade || 0) - 1];
  try {
    const rows = await neis('SchoolSchedule', { ...base, AA_FROM_YMD: ay + '0301', AA_TO_YMD: (ay + 1) + '0228' });
    out.sched = rows.filter(r => r.EVENT_NM && r.EVENT_NM !== '토요휴업일' && (!GF || r[GF + '_GRADE_EVENT_YN'] !== 'N'))
      .map(r => ({ d: fromN(r.AA_YMD), n: r.EVENT_NM.trim(), off: r.SBTR_DD_SC_NM === '휴업일' || r.SBTR_DD_SC_NM === '공휴일' }));
  } catch (e) { out.err.push('학사일정: ' + e.message); if (same) out.sched = NC.sched || []; } // 못 받으면 전에 받은 것 그대로
  try {
    for (const r of await neis('mealServiceDietInfo', { ...base, MLSV_FROM_YMD: nYmd(mon), MLSV_TO_YMD: nYmd(to) }))
      if (!r.MMEAL_SC_NM || r.MMEAL_SC_NM === '중식') out.meal[fromN(r.MLSV_YMD)] = String(r.DDISH_NM || '').split(/<br\s*\/?>/i).map(x => x.replace(/\s*\([\d.\s]+\)\s*/g, '').trim()).filter(Boolean);
  } catch (e) { out.err.push('급식: ' + e.message); if (same) out.meal = NC.meal || {}; }
  if (s.grade && s.cls) try {
    for (const r of await neis('elsTimetable', { ...base, AY: String(ay), GRADE: String(s.grade), CLASS_NM: String(s.cls), TI_FROM_YMD: nYmd(mon), TI_TO_YMD: nYmd(to) })) {
      const d = fromN(r.ALL_TI_YMD), p = (+r.PERIO || 1) - 1; (out.tt[d] ||= [])[p] = (r.ITRT_CNTNT || '').replace(/^-/, '').trim();
    }
  } catch (e) { out.err.push('시간표: ' + e.message); if (same) out.tt = NC.tt || {}; }
  if (!s.key && out.sched.length >= 5) out.err.push('인증키가 없어서 5개까지만 받았어요');
  NC = out; ls.set('neisC', JSON.stringify(NC)); neisBusy = false; OFF = null; pushSdays();
  scRefresh(); if ($('pPlan').classList.contains('on')) renderPlan();
}
function neisEvents() {
  if (!SCH().code) return [];
  return (NC.sched || []).map((x, i) => ({ id: 'n_' + x.d + '_' + i, date: x.d, time: '', title: x.n, neis: true, off: x.off }));
}
async function findSchool(q, key) {
  const rows = await neis('schoolInfo', { SCHUL_NM: q }, key);
  return rows.map(r => ({ office: r.ATPT_OFCDC_SC_CODE, code: r.SD_SCHUL_CODE, name: r.SCHUL_NM, addr: r.ORG_RDNMA || '', kind: r.SCHUL_KND_SC_NM || '' }));
}

/* ---------- 🏫 학급 탭 (오늘·시간표·명렬표·출결·상담·학급 일지·도구·서류철) ---------- */
const CL = id => S.cls.find(x => x.id === id);
const roster = () => (CL('cls_roster')?.list || []);
// v0.30 🌱 학년도: 명렬표에 ay(학년도)를 붙이고, 새 학년도엔 지난 반을 roster_<학년도>로 보관해요 (기록은 날짜로 학년도를 나눠요)
function rosterAY() {
  const x = CL('cls_roster'); if (!x) return curAY();
  if (x.ay != null) return +x.ay;
  const last = S.cls.filter(y => /^(att|counsel|log)$/.test(y.t) && y.date).map(y => y.date).sort().pop(); // 옛 명렬표는 마지막 기록 날짜로 짐작
  const ay = last ? curAY(last) : curAY(); if (x.list?.length) put('class', { ...x, ay }); return ay;
}
const rosterFor = ay => +ay === rosterAY() ? roster() : (CL('roster_' + ay)?.list || []);
const behId = (no, ay = curAY()) => `beh_${ay}_${no}`;
const behOf = (no, ay = curAY()) => CL(behId(no, ay)) || (b => b && b.ay == null && curAY(ymd(new Date(b.at || Date.now()))) === +ay ? b : null)(CL('beh_' + no)); // 옛 beh_번호도 읽어요
function rosterArchive() { // 지난 반 보관: 명렬표 → roster_<학년도>, 열린 제출 확인 닫기, 진도표 접기
  const x = CL('cls_roster'), ay = rosterAY();
  put('class', { id: 'roster_' + ay, t: 'roster_old', ay, list: x?.list || [], ...(x?.cols ? { cols: x.cols } : {}), at: Date.now() });
  for (const c of S.cls.filter(c => c.t === 'chk' && !c.closed)) put('class', { ...c, closed: true });
  for (const p of S.cls.filter(c => c.t === 'prog' && !c.arch)) put('class', { ...p, arch: ay });
  put('class', { ...(x || {}), id: 'cls_roster', t: 'roster', ay: curAY(), list: [] });
  csAY = curAY(); csF = '';
  return ay;
}
const newYearNeed = () => roster().length && rosterAY() < curAY();
const PERIODS0 = ['09:00-09:40', '09:50-10:30', '10:40-11:20', '11:30-12:10', '13:00-13:40', '13:50-14:30'];
const ttCfg = () => ({ periods: PERIODS0, week: {}, prefer: 'neis', ...(CL('cls_tt') || {}) });
function ttFor(d) {
  const w = dowOf(d); if (!w || w === 6) return [];
  const c = ttCfg(), mine = c.week[w] || [], nz = NC.tt?.[d] || [];
  const useN = nz.some(Boolean) && (c.prefer === 'neis' || !mine.some(Boolean));
  return (useN ? nz : mine).slice(0, 10);
}
function nowPeriod() { const n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes()); return ttCfg().periods.findIndex(p => { const [a, b] = p.split('-'); return a && b && hm >= a && hm <= b; }); }
let clsTab = ls.get('clsTab', 'today'), clsDay = today();
const CTABS = [['today', '☀️ 오늘'], ['tt', '📚 시간표'], ['att', '✅ 출결'], ['counsel', '🗣️ 학생 기록'], ['log', '📝 학급 일지'], ['roster', '📋 명렬표'], ['chk', '📮 제출 확인'], ['prog', '📖 진도표'], ['eval', '📊 평가'], ['sgb', '📑 생기부 점검'], ['res', '🧩 수업 자료'], ['bud', '💰 예산'], ['tools', '🎲 교실 도구'], ['files', '📁 서류철'], ['pw', '🔐 비밀번호']];
const CFN = { today: cToday, tt: cTT, att: cAtt, counsel: cCounsel, log: cLog, roster: cRoster, tools: cTools, files: cFiles }; // class.js(v0.29)가 제출 확인·진도표·평가·수업 자료·예산·비밀번호를 더해요
function cRender() {
  $('clsSub').innerHTML = CTABS.filter(([k]) => CFN[k]).map(([k, l]) => `<button class="chip ${clsTab === k ? 'on' : ''}" data-ct="${k}">${l}</button>`).join('');
  const f = CFN[clsTab] || cToday;
  $('clsBody').innerHTML = f();
  if (clsTab === 'files') cFilesAfter();
  if (clsTab === 'counsel' && $('csText')) csForm(csCur);
  window.cAfter?.(clsTab);
  const on = $('clsSub').querySelector('.on'); if (on) $('clsSub').scrollLeft = Math.max(0, on.offsetLeft - 40);
}
$('clsSub').onclick = e => { const b = e.target.closest('[data-ct]'); if (b) { clsTab = b.dataset.ct; ls.set('clsTab', clsTab); cRender(); } };
const dayNav = (d, k) => `<div class="calhead"><button data-dnav="${k}:-1">‹</button><b style="font-size:15px">${dLabel(d)}</b><button data-dnav="${k}:0" style="font-size:13px">오늘</button><button data-dnav="${k}:1">›</button></div>`;
function ttTable(d) {
  const tt = ttFor(d), ps = ttCfg().periods, np = d === today() ? nowPeriod() : -1;
  if (!tt.some(Boolean)) return '<div class="box"><div class="none">시간표가 없어요 — 📚 시간표에서 넣거나 나이스에서 받아요</div></div>';
  return `<table class="tt" style="border-radius:12px;overflow:hidden"><tbody>${tt.map((x, i) => `<tr class="${i === np ? 'now' : ''}"><th style="width:64px">${i + 1}교시</th><td style="font-weight:600">${esc(x || '-')}</td><td style="width:100px;color:var(--sub);font-size:12px">${esc(ps[i] || '')}</td></tr>`).join('')}</tbody></table>`;
}
function attSummary(d) {
  const a = CL('att_' + d), r = roster(); if (!a) return '';
  const l = Object.entries(a.marks || {}).filter(([, v]) => v.k).map(([no, v]) => `${esc(r.find(s => String(s.no) === no)?.name || no + '번')} ${v.k}${v.why ? '(' + v.why + ')' : ''}`);
  return l.join(', ');
}
// v0.29.2 오늘 누가 빠졌는지: 결석·지각·조퇴·결과별로 묶어요 (☀️ 오늘·대화 첫 화면)
function attGroups(d) {
  const a = CL('att_' + d), r = roster(), g = {};
  for (const [no, v] of Object.entries(a?.marks || {})) if (v.k) (g[v.k] ||= []).push({ no, name: r.find(s => String(s.no) === no)?.name || no + '번', why: v.why, memo: v.memo });
  for (const k in g) g[k].sort((x, y) => x.no - y.no);
  return g;
}
const attWho = p => `${esc(p.name)}${p.why || p.memo ? `<small class="hint">(${esc([p.why, p.memo].filter(Boolean).join('·'))})</small>` : ''}`;
function attTodayHTML(d) {
  const r = roster(); if (!r.length) return '📋 명렬표를 먼저 넣어 주세요';
  const g = attGroups(d), ks = ATT_K.filter(k => g[k]);
  if (!ks.length) return `<b>모두 출석</b> ${r.length}명 <small class="hint">(적은 것 없음)</small>`;
  const out = (g['결석'] || []).length;
  return `출석 <b>${r.length - out}</b>/${r.length}명<br>` + ks.map(k => `<b style="${k === '결석' ? 'color:#e03131' : ''}">${k} ${g[k].length}명</b>: ${g[k].map(attWho).join(', ')}`).join('<br>');
}
function scAbsent() { // 대화 첫 화면(☀️ 브리핑 카드) — 학교 모드일 때만
  if (!isSchool() || !roster().length) return '';
  const g = attGroups(today()), ks = ATT_K.filter(k => g[k]);
  return `<span data-go-att="1" style="cursor:pointer">✅ 오늘 출결: ${ks.length ? ks.map(k => `<b style="${k === '결석' ? 'color:#e03131' : ''}">${k} ${g[k].length}명</b> (${g[k].map(p => esc(p.name)).join(', ')})`).join(' · ') : `모두 출석 <small style="color:var(--sub)">(적은 것 없음)</small>`}${attTodo().length ? ` · 📌 챙길 것 ${attTodo().length}건` : ''} <small style="color:var(--sub);text-decoration:underline">출결 보기</small></span><br>`;
}
function goAtt() { clsTab = 'att'; clsDay = today(); ls.set('clsTab', clsTab); goPage('pClass'); }
function cToday() {
  const s = SCH(), d = clsDay; let h = '';
  if (!s.code) h += `<div class="banner2">🏫 <b>🙋 나 → 🛠️ 설정 → 🏫 학교</b>에서 학교를 고르면 시간표·급식·학사일정이 저절로 와요. <button class="chip" data-open-set="1">⚙️ 열기</button></div>`;
  else if ((s.ay || 0) < curAY()) h += `<div class="banner2">🌱 새 학년도예요! ${esc(s.name)} · ${s.grade || '?'}학년 ${esc(s.cls || '?')}반이 맞는지 확인해 주세요. <button class="chip" data-open-set="1">⚙️ 확인</button></div>`;
  if (NC.err?.length && s.code) h += `<div class="hint">⚠️ ${esc(NC.err.join(' / '))}</div>`;
  if (newYearNeed()) h += `<div class="banner2">🌱 새 학년도예요! 📋 명렬표에서 <b>${rosterAY()}학년도 반을 보관</b>하고 새 반을 넣어 주세요. 지난 기록은 지워지지 않아요. <button class="chip" data-ct-go="roster">명렬표로</button></div>`;
  h += dayNav(d, 'cls');
  h += `<div class="dhead">📚 시간표</div>${ttTable(d)}`;
  const ml = NC.meal?.[d];
  h += `<div class="dhead">🍚 급식</div><div class="box"><div style="padding:8px 0;line-height:1.7">${ml ? ml.map(esc).join(' · ') : '<span class="none" style="padding:0">' + (s.code ? '급식 정보가 없어요' : '학교를 고르면 보여요') + '</span>'}</div></div>`;
  h += `<div class="dhead">✅ ${d === today() ? '오늘' : esc(dLabel(d))} 출결</div><div class="box"><div style="padding:8px 0;line-height:1.8">${attTodayHTML(d)} <button class="chip" data-ct-go="att" style="margin-left:6px">출결 적기</button></div>${attTodo().length ? `<div class="hint" style="padding:0 0 8px">📌 서류·나이스 챙길 출결 ${attTodo().length}건 <button class="chip" data-ct-go="att">보기</button></div>` : ''}</div>`;
  if (window.clsToday) h += clsToday(d); // 📖 오늘 진도 · 📮 아직 다 안 걷힌 것 (class.js)
  const up = neisEvents().filter(e => e.date >= d && e.date <= addDays(d, 21));
  h += `<div class="dhead">🏫 다가오는 학사일정 <small style="font-weight:400">3주</small></div><div class="box">${up.length ? up.map(e => `<div class="row"><span class="when">${esc(dLabel(e.date))}</span><div class="t"><div style="${e.off ? 'color:#e03131' : ''}">${esc(e.title)}</div></div></div>`).join('') : '<div class="none">없어요</div>'}</div>`;
  h += `<div class="bar" style="margin-top:12px"><button class="g" data-tool="timer">⏱️ 타이머</button><button class="g" data-tool="draw">🎲 뽑기</button><button class="g" data-ct-go="log">📝 오늘 학급 일지</button></div>`;
  return h;
}
const ttLong = v => (n => n > 4 ? 'lg xl' : n > 3 ? 'lg' : '')(sjShort(v).length); // 긴 과목 이름은 작은 글씨로
function cTT() {
  const c = ttCfg(), n = Math.max(c.periods.length, 1);
  let h = `<div class="hint" style="margin-bottom:6px">칸을 눌러 과목을 적어요(저절로 저장). 나이스에 이번 주 시간표가 있으면 그날은 나이스 것을 써요.</div>`;
  h += `<table class="tt"><thead><tr><th class="pt">교시</th>${['월', '화', '수', '목', '금'].map(w => `<th>${w}</th>`).join('')}</tr></thead><tbody>`;
  for (let p = 0; p < n; p++) h += `<tr><th><input data-pt="${p}" value="${esc(c.periods[p] || '')}" aria-label="${p + 1}교시 시각" placeholder="09:00-09:40"><div>${p + 1}교시</div></th>${[1, 2, 3, 4, 5].map(w => { const v = c.week[w]?.[p] || ''; return `<td><input data-tt="${w}:${p}" data-full="${esc(v)}" class="${ttLong(v)}" value="${esc(sjShort(v))}"></td>`; }).join('')}</tr>`;
  h += `</tbody></table><div class="bar"><button class="g" data-tta="add">＋ 교시</button><button class="g" data-tta="del">－ 교시</button><button class="g" data-tta="paste">📋 엑셀에서 붙여넣기</button><button class="g" data-tta="neis">🏫 나이스 이번 주로 채우기</button><button class="g" data-tta="print">🖨️ 인쇄</button></div>`;
  h += `<div class="row2"><label style="font-size:13.5px">날마다 쓸 시간표:</label><select class="fld" id="ttPrefer" style="max-width:240px"><option value="neis" ${c.prefer === 'neis' ? 'selected' : ''}>나이스 먼저 (없으면 내 시간표)</option><option value="me" ${c.prefer === 'me' ? 'selected' : ''}>내 시간표 먼저</option></select></div>`;
  h += `<div id="ttPaste" style="display:none"><textarea class="fld" id="ttPasteT" rows="6" placeholder="엑셀에서 월~금 시간표 칸을 복사해서 붙여넣기 (한 줄 = 한 교시)"></textarea><div class="bar"><button class="p" data-tta="pasteok">넣기</button><button class="g" data-filein="ttPasteT">📂 파일에서 넣기</button></div></div>`;
  return h;
}
function saveTT(fn) { const c = ttCfg(); const n = { id: 'cls_tt', t: 'tt', periods: [...c.periods], week: JSON.parse(JSON.stringify(c.week || {})), prefer: c.prefer }; fn(n); put('class', n); }
// 📋 명렬표 칸 (v0.29: 노션 교무수첩처럼 명부 칸을 다 담아요. 전화 걸기 링크는 넣지 않음 — 사용자 결정)
const RF = [['no', '번호', 50], ['name', '이름', 80], ['sex', '성별', 50], ['birth', '생년월일', 104], ['addr', '주소', 220], ['p1', '주양육자', 84], ['p1t', '연락처(주)', 122], ['p2', '부양육자', 84], ['p2t', '연락처(부)', 122], ['stel', '학생 연락처', 122], ['sib', '형제자매', 110], ['first', '맏이', 50], ['note', '특이사항', 220]];
const RMAP = [[/학생.*(연락|전화|휴대)|본인.*(연락|전화|휴대)/, 'stel'], [/(연락|전화|휴대).*[(（]\s*부\s*[)）]|^부.*(연락처|전화)|보호자\s*2.*(연락|전화)/, 'p2t'], [/연락|전화|휴대/, 'p1t'],
  [/부양육|보호자\s*2|^부$|아버지/, 'p2'], [/주양육|보호자|^모$|어머니|학부모/, 'p1'], [/^(번호|번|no\.?)$/i, 'no'], [/이름|성명/, 'name'], [/성별/, 'sex'], [/생년|생일/, 'birth'], [/주소/, 'addr'], [/형제|자매/, 'sib'], [/맏이/, 'first'], [/특이|비고|메모|참고/, 'note']];
// ✏️ (v0.32) 항목(칸)을 선생님이 고쳐요: cls_roster.cols = [{c:키, n:이름, w:너비}] — 없으면 RF 그대로
// 번호(no)·이름(name)은 출결·기록과 이어져서 빼거나 옮기지 못하고 이름만 바꿔요
const RCOLS = (x = CL('cls_roster')) => Array.isArray(x?.cols) && x.cols.length ? x.cols.map(o => [o.c, o.n, o.w || 110]) : RF;
const RLOCK = new Set(['no', 'name']);
function saveCols(cols, list) { const x = CL('cls_roster') || {}; put('class', { ...x, id: 'cls_roster', t: 'roster', ay: rosterAY(), list: list || x.list || [], cols: cols.map(([c, n, w]) => ({ c, n, w })) }); }
const normH = h => String(h || '').replace(/\s+/g, '').toLowerCase();
function rosterParse(txt) {
  let rows = txt.split(/\r?\n/).map(l => l.split('\t').map(x => x.trim())).filter(r => r.some(Boolean));
  if (!rows.length) return [];
  let cols = null;
  const RC = RCOLS(), have = new Set(RC.map(f => f[0]));
  const hkOf = row => row.map(h => { const e = RC.find(f => normH(f[1]) === normH(h)); if (e) return e[0]; const m = RMAP.find(([re]) => re.test(h.replace(/\s+/g, ' '))); return m && have.has(m[1]) ? m[1] : ''; });
  const hi = rows.slice(0, 5).findIndex(row => { const k = hkOf(row); return k.includes('name') && k.filter(Boolean).length >= 2; }), hk = hi >= 0 ? hkOf(rows[hi]) : [];
  if (hi >= 0) { // 항목 줄이 있어요 → 칸 이름으로 나눠요 (그 위의 제목 줄은 버려요)
    const used = new Set(); cols = hk.map(k => { if (!k) return ''; if (used.has(k)) { k = /t$/.test(k) ? ['p1t', 'p2t', 'stel'].find(x => !used.has(x)) || '' : ''; } if (k) used.add(k); return k; });
    rows = rows.slice(hi + 1);
  }
  let k = 0;
  return rows.map(r => {
    const s = {};
    if (cols) cols.forEach((c, i) => { if (c && r[i]) s[c] = r[i]; });
    else if (r.length === 1) { const m = r[0].match(/^(\d+)[\s.,)번]*\s*(.+)$/); if (m) { s.no = m[1]; s.name = m[2]; } else s.name = r[0]; }
    else if (/^\d+$/.test(r[0])) RC.forEach(([c], i) => { if (r[i]) s[c] = r[i]; });
    else RC.filter(f => f[0] !== 'no').forEach(([c], i) => { if (r[i]) s[c] = r[i]; });
    k = /^\d+$/.test(String(s.no || '')) ? +s.no : k + 1; s.no = k;
    return s;
  }).filter(s => s.name);
}
let rcEdit = false;
function rcEditor() {
  const RC = RCOLS();
  return `<div class="card" style="background:#f4f8ff"><h4>✏️ 항목 고치기</h4><div class="hint">칸에 새 이름을 쓰고 다른 곳을 누르면 바로 저장돼요. ◀ ▶로 순서를 옮기고 ✕로 뺄 수 있어요(번호·이름은 이름만 바꿀 수 있어요).</div>`
    + RC.map(([c, n], i) => `<div style="display:flex;gap:6px;align-items:center;margin:5px 0"><input class="fld" data-rcn="${i}" value="${esc(n)}" style="flex:1;margin:0">`
      + (RLOCK.has(c) ? '<span class="hint" style="width:118px;text-align:center">🔒 꼭 있어야 해요</span>' : `<button class="g" data-rcm="${i}:-1" ${i <= 2 ? 'disabled' : ''} title="앞으로">◀</button><button class="g" data-rcm="${i}:1" ${i === RC.length - 1 ? 'disabled' : ''} title="뒤로">▶</button><button class="g" data-rcx="${i}" title="항목 빼기" style="color:var(--warn)">✕</button>`) + '</div>').join('')
    + `<div class="bar"><button class="g" data-rost="coladd">＋ 항목 더하기</button><button class="g" data-rost="colreset">↩️ 처음 항목으로</button><button class="p" data-rost="coledit">다 했어요</button></div></div>`;
}
function cRoster() {
  const RC = RCOLS(), r = roster(), olds = S.cls.filter(y => y.t === 'roster_old').sort((a, b) => b.ay - a.ay);
  let h = (newYearNeed() ? `<div class="card" style="background:#fff9db"><h4>🌱 새 학년도 (${curAY()}학년도)</h4><div class="hint" style="line-height:1.6">지금 명렬표는 <b>${rosterAY()}학년도</b> 반(${r.length}명)이에요. 보관하면:<br>• 명렬표가 비워져서 새 반을 넣을 수 있어요<br>• 지난 반 학생 기록·생기부 점검·평가는 지워지지 않고, 학년도를 골라 다시 볼 수 있어요<br>• 열려 있던 📮 제출 확인은 닫고, 📖 진도표는 접어 둬요</div><div class="bar"><button class="p" data-rost="arch">📦 ${rosterAY()}학년도 반 보관하고 새로 시작</button></div></div>` : '')
    + (olds.length ? `<div class="hint" style="margin-bottom:6px">📦 보관한 반: ${olds.map(o => `${o.ay}학년도 ${o.list?.length || 0}명 <button class="chip" data-rost-old="${o.ay}">⬇️ 엑셀</button>`).join(' · ')}</div>` : '') + `<div class="hint">엑셀·한글의 <b>학급 명부(비상연락망)</b>를 제목 줄까지 복사해서 📋 붙여넣기에 넣으면 칸 이름을 보고 알아서 나눠요. <b>✏️ 표의 칸을 눌러 바로 고쳐요</b> — 고치고 다른 칸을 누르거나 잠깐 멈추면 저절로 저장돼요(초록색으로 반짝). 옆으로 넘겨도 번호·이름은 늘 보여요. 학생 정보는 내 계정에만 저장되고 AI에게는 보내지 않아요.</div>
  <div class="bar"><button class="g" data-rost="paste">📋 엑셀에서 붙여넣기</button><button class="g" data-filein="rosterT">📂 파일에서 넣기</button><button class="g" data-rost="add">＋ 학생</button><button class="g" data-rost="print">🖨️ 인쇄</button><button class="g" data-rost="csv">⬇️ 엑셀 받기</button><button class="g" data-rost="coledit">✏️ 항목 고치기</button><span class="hint" style="align-self:center">지금 ${r.length}명</span></div>
  <div id="rostPaste" style="display:none"><textarea class="fld" id="rosterT" rows="8" placeholder="엑셀에서 복사한 그대로 붙여넣기 (제목 줄 포함)&#10;제목 줄이 없으면 이 순서로 봐요: ${RC.map(f => f[1]).join(', ')}&#10;이름만 한 줄에 하나씩 적어도 돼요"></textarea>
  <div class="bar"><button class="p" data-rost="pasteok">넣기 (지금 명렬표를 바꿔요)</button><button class="g" data-rost="pastecancel">취소</button></div></div>`;
  if (rcEdit) h += rcEditor();
  h += r.length ? `<div style="overflow-x:auto;border-radius:12px"><table class="tt rost" style="min-width:${RC.reduce((a, f) => a + f[2], 40)}px"><thead><tr>${RC.map(f => `<th style="width:${f[2]}px">${esc(f[1])}</th>`).join('')}<th style="width:40px"></th></tr></thead><tbody>${r.map((s, i) => `<tr>${RC.map(([c]) => `<td><input data-rf="${i}:${c}" value="${esc(s[c] ?? '')}"${c === 'addr' || c === 'note' ? ' style="text-align:left"' : ''}></td>`).join('')}<td><button class="del" data-rdel="${i}" title="빼기">✕</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="box"><div class="none">아직 명렬표가 없어요. 📋 붙여넣기로 한 번에 넣어요</div></div>';
  return h;
}
function saveRoster(list) { put('class', { ...(CL('cls_roster') || {}), id: 'cls_roster', t: 'roster', ay: rosterAY(), list }); }
function csvDown(name, rows) { // 엑셀에서 한글이 안 깨지게 BOM 붙인 CSV
  const q = v => { const s = String(v ?? ''); return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = name + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
async function copyText(t, msg = '📋 복사했어요') { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { prompt('아래 글을 복사해 주세요 (Ctrl+C)', t); } }
const ATT_K = ['결석', '지각', '조퇴', '결과'], ATT_WHY = ['질병', '미인정', '기타', '출석인정'];
function cAtt() {
  const r = roster(), a = CL('att_' + clsDay) || { marks: {} };
  if (!r.length) return '<div class="banner2">📋 명렬표를 먼저 넣어 주세요. <button class="chip" data-ct-go="roster">명렬표 넣기</button></div>';
  let h = '';
  const td = attTodo();
  if (td.length) h += `<div class="dhead">📌 챙길 것 <small class="hint">서류 받기·나이스 입력 (다 누르면 사라져요)</small></div><div class="box">${td.slice(0, 40).map(({ d, d2, days, no, v }) => `<div class="row attrow"><span class="when">${esc(dLabel(d))}${d2 && d2 !== d ? `<br>~${esc(dLabel(d2))}<br><small>${days.length}일</small>` : ''}</span><div class="t"><div>${no}. ${esc(r.find(s => String(s.no) === no)?.name || '')} · ${esc(v.k)}${v.why ? '(' + esc(v.why) + ')' : ''}</div>${v.memo ? `<small>${esc(v.memo)}</small>` : ''}</div><div class="attc">${attChips(v, `${d}|${no}`)}<button class="chip" data-attgo="${d}|${no}" title="그날로 가서 구분·사유·메모 고치기">✏️ 고치기</button></div></div>`).join('')}${td.length > 40 ? `<div class="hint">…그리고 ${td.length - 40}건 더</div>` : ''}</div>`;
  h += dayNav(clsDay, 'cls') + '<div class="box">';
  for (const s of r) {
    const m = a.marks?.[s.no] || {};
    h += `<div class="stu"><button class="nm" data-one="${s.no}" title="이 학생 한눈에 보기">${s.no}. ${esc(s.name)}</button>${ATT_K.map(k => `<button class="chip ${m.k === k ? 'on' : ''}" data-att="${s.no}:${k}">${k}</button>`).join('')}${m.k ? `<select data-attw="${s.no}">${ATT_WHY.map(w => `<option ${m.why === w ? 'selected' : ''}>${w}</option>`).join('')}</select><input data-attm="${s.no}" value="${esc(m.memo || '')}" placeholder="메모 (예: 체험학습, 장염)" style="flex:1;min-width:90px">${attChips(m, `${clsDay}|${s.no}`)}${(rn => rn.length > 1 ? `<small class="hint" style="width:100%">📅 ${esc(dLabel(rn[0]))}~${esc(dLabel(rn[rn.length - 1]))} ${rn.length}일이 한 묶음이라 사유·메모를 바꾸면 함께 바뀌어요</small>` : '')(attRun(String(s.no), clsDay))}` : ''}</div>`;
  }
  h += '</div>';
  h += `<details class="card" style="margin-top:10px"><summary style="cursor:pointer;font-weight:600">📅 여러 날 한 번에 (체험학습·며칠 결석)</summary>
  <div class="row2" style="margin-top:8px"><select class="fld" id="atS">${r.map(s => `<option value="${s.no}">${s.no}. ${esc(s.name)}</option>`).join('')}</select><select class="fld" id="atK" style="max-width:90px">${ATT_K.map(k => `<option>${k}</option>`).join('')}</select><select class="fld" id="atW" style="max-width:110px">${ATT_WHY.map(w => `<option ${w === '출석인정' ? 'selected' : ''}>${w}</option>`).join('')}</select></div>
  <div class="row2"><input class="fld" type="date" id="atF" value="${clsDay}"><input class="fld" type="date" id="atT" value="${clsDay}"></div>
  <input class="fld" id="atM" placeholder="메모 (예: 교외체험학습)"><div class="hint">쉬는 날(주말·휴일·방학)은 빼고 넣어요. 이미 적은 날은 새로 적은 걸로 바뀌어요.</div>
  <div class="bar"><button class="p" data-attr="1">넣기</button></div></details>`;
  // 이번 달 모아 보기
  const mon = clsDay.slice(0, 7), cnt = {};
  for (const x of S.cls) if (x.t === 'att' && x.date?.startsWith(mon)) for (const [no, v] of Object.entries(x.marks || {})) if (v.k) { (cnt[no] ||= {})[v.k] = (cnt[no][v.k] || 0) + 1; }
  const rows = r.filter(s => cnt[s.no]);
  h += `<div class="dhead">📊 ${+mon.slice(5)}월 모아 보기</div><div class="box">${rows.length ? rows.map(s => `<div class="row"><div class="t"><div>${s.no}. ${esc(s.name)}</div><small>${ATT_K.filter(k => cnt[s.no][k]).map(k => `${k} ${cnt[s.no][k]}`).join(' · ')}</small></div></div>`).join('') : '<div class="none">이번 달은 모두 출석이에요</div>'}</div>`;
  h += `<div class="bar"><button class="g" data-attp="month">🖨️ ${+mon.slice(5)}월 출결 인쇄</button></div>`;
  return h;
}
function attSave(no, patch, day = clsDay) {
  const a = CL('att_' + day) || { id: 'att_' + day, t: 'att', date: day, marks: {} };
  const marks = { ...(a.marks || {}) }; marks[no] = { ...(marks[no] || {}), ...patch };
  if (!marks[no].k) delete marks[no];
  put('class', { ...a, marks });
}
// 💬 (v0.39) 대화로 출결 넣기: AI가 add_att(values=학생 이름들, date~until, mode=결석·지각·조퇴·결과, text=사유, title=메모)를 주면
// 명렬표에서 이름을 찾아(학생 이름은 AI에게 안 보내요) 학교 가는 날만(주말·휴일·방학 빼고) 적어요
function attWhyOf(a) {
  const w = String(a.text || ''), m = String(a.title || '') + ' ' + w;
  if (ATT_WHY.includes(w)) return w;
  if (/인정|체험|대회|경조|학교장|공결|현장/.test(m)) return '출석인정';
  if (/질병|병|아파|감기|독감|장염|열|입원|치료/.test(m)) return '질병';
  if (/미인정|무단|늦잠/.test(m)) return '미인정';
  return '기타';
}
// "10~14일", "12/10~12/14", "10일부터 14일까지", "내일부터 3일간", "28~3일"(다음 달로), "오늘·내일·모레" → [시작, 끝] (못 찾으면 null)
function attDatesOf(s0) {
  const t = today(), y = +t.slice(0, 4), mo = +t.slice(5, 7), dd = +t.slice(8, 10), p2 = n => String(n).padStart(2, '0');
  const mk = (m, d) => { let yy = y; if (m < mo - 6) yy++; else if (m > mo + 6) yy--; return `${yy}-${p2(m)}-${p2(d)}`; }; // 1월에 "12월"은 작년, 12월에 "1월"은 내년
  const day = d => mk(d < dd - 15 ? (mo % 12) + 1 : mo, d); // 이미 한참 지난 날짜면 다음 달로 봐요
  const after = (a, d2) => { if (d2 >= +a.slice(8, 10)) return a.slice(0, 8) + p2(d2); const [yy, mm] = a.split('-').map(Number); return mm === 12 ? `${yy + 1}-01-${p2(d2)}` : `${yy}-${p2(mm + 1)}-${p2(d2)}`; }; // "28~3일"은 다음 달 3일까지
  let dur = 0;
  const s = String(s0 || '').replace(/(\d{1,2})\s*일\s*(간|동안)/g, (_, n) => { dur = +n; return ' '; }).replace(/\s*(부터|에서)\s*/g, '~').replace(/까지/g, ' ');
  let m, R = null;
  if ((m = s.match(/(\d{1,2})\s*[\/월.]\s*(\d{1,2})\s*일?\s*[~∼\-–]\s*(?:(\d{1,2})\s*[\/월.]\s*)?(\d{1,2})\s*일?/))) { const a = mk(+m[1], +m[2]); R = [a, m[3] ? mk(+m[3], +m[4]) : after(a, +m[4])]; }
  else if ((m = s.match(/(\d{1,2})\s*일?\s*[~∼\-–]\s*(\d{1,2})\s*일/))) { const a = day(+m[1]); R = [a, after(a, +m[2])]; }
  else if ((m = s.match(/(\d{1,2})\s*[\/월.]\s*(\d{1,2})\s*일?/))) { const a = mk(+m[1], +m[2]); R = [a, a]; }
  else if ((m = s.match(/(\d{1,2})\s*일/))) { const a = day(+m[1]); R = [a, a]; }
  else { const REL = { 오늘: 0, 내일: 1, 모레: 2 }, rs = [...s.matchAll(/오늘|내일|모레/g)].map(x => addDays(t, REL[x[0]])); if (rs.length) R = [rs[0], rs[rs.length - 1] > rs[0] ? rs[rs.length - 1] : rs[0]]; }
  if (!R) return null;
  if (dur > 1 && R[0] === R[1]) { const sd = typeof schoolDay === 'function' ? schoolDay : () => true; let x = R[0], n = sd(x) ? 1 : 0; for (let i = 0; n < dur && i < 90; i++) { x = addDays(x, 1); if (sd(x)) n++; } R[1] = x; } // "3일간" = 학교 가는 날 3일
  return R;
}
window.attDatesOf = attDatesOf;
// (v0.28.4) 선생님들은 "교외"만 말해도 교외체험학습이에요 — "28일 민수 교외" → 교외체험학습(출석인정)
const attGyo = x => String(x || '').replace(/교외(?!\s*체험)(\s*학습)?/g, '교외체험학습');
function addAttByAI(a0) {
  const a = { ...a0, title: attGyo(a0.title), text: attGyo(a0.text) };
  if (/체험/.test(a.title) && !/인정|체험|대회|경조|학교장|공결|현장/.test(a.text)) a.text = '출석인정'; // AI가 사유를 '기타'로 줘도 체험학습은 출석인정
  const r = roster(); if (!r.length) return ['⚠️ 출결: 학급 탭에 명렬표가 없어서 못 넣었어요 — 📋 명렬표를 먼저 넣어 주세요'];
  const k = ATT_K.includes(a.mode) ? a.mode : '결석', why = attWhyOf(a), memo = String(a.title || '').trim();
  const okD = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  // (v0.39.1) 사용자가 한 말(_said)을 먼저 믿어요 — AI가 이름·날짜를 꼬아 줘도 틀리지 않게
  const said = attGyo(a._said);
  const has = (x, s) => !!s.name && (x.includes(s.name) || (s.name.length >= 3 && x.includes(s.name.slice(1)) && r.filter(y => y.name.slice(1) === s.name.slice(1)).length === 1));
  const aiN = (a.values || []).map(s => (String(s).match(/[가-힣]{2,5}/) || [''])[0]).filter(Boolean);
  let inSaid = r.filter(s => has(said, s));
  // (v0.39.4) 여러 학생을 한 번에 말하면 AI가 학생마다 나눠 줘요 → 이번 것에 해당하는 학생만
  // (v0.39.5) AI가 어느 것에도 안 넣은 학생(말했는데 빠뜨림)은 첫 번째 것에서 함께 넣어요
  const nmOK = (s, list) => list.map(n => (String(n).match(/[가-힣]{2,5}/) || [''])[0]).filter(Boolean).some(n => s.name === n || s.name.endsWith(n) || n.endsWith(s.name.slice(1)));
  const mine = inSaid.filter(s => nmOK(s, a.values || [])), orphan = inSaid.filter(s => !nmOK(s, a.values || []) && !nmOK(s, a._others || []));
  if (mine.length) inSaid = [...mine, ...(a._i ? [] : orphan)];
  const names = inSaid.length ? inSaid.map(s => s.name) : aiN, out = [], miss = [];
  const segs = said.split(/[,，\n]|그리고|\.\s|하고\s|이고\s/), sdAll = attDatesOf(said);
  // (v0.39.5) AI가 사유·메모를 빠뜨리거나 다른 학생 것을 줘도, 그 학생 이름이 있는 말에서 먼저 찾아요
  const kOf = x => /지각/.test(x) ? '지각' : /조퇴/.test(x) ? '조퇴' : /결과/.test(x) ? '결과' : /결석|빠지|빠져|빠진|못\s*(와|온|나와)|안\s*(와|온|나와)|체험|입원/.test(x) ? '결석' : '';
  const whyOf = x => /인정|체험|대회|경조|학교장|공결|현장/.test(x) ? '출석인정' : /질병|병원|아파|아프|아픈|감기|독감|장염|입원|치료|코로나|두통|복통|열이|고열/.test(x) ? '질병' : /미인정|무단|늦잠|늦게\s*일어/.test(x) ? '미인정' : '';
  const memoOf = x => ((x.match(/(교외\s*체험\s*학습|현장\s*체험\s*학습|체험\s*학습|가족\s*여행|장염|감기|독감|코로나|두통|복통|고열|병원|입원|늦잠|경조사|대회)/) || [])[1] || '').replace(/\s/g, '');
  for (const nm of names) {
    const nm0 = nm.replace(/\s/g, ''), bare = nm0.replace(/(학생|군|양)$/, '');
    const s = r.find(x => x.name === nm0) || r.find(x => x.name === bare) || r.find(x => String(x.no) === bare.replace(/번$/, '')) || (bare.length >= 2 && r.filter(x => x.name.endsWith(bare)).length === 1 ? r.find(x => x.name.endsWith(bare)) : null);
    if (!s) { miss.push(nm); continue; }
    const seg = segs.find(x => has(x, s)), sd = (seg && attDatesOf(seg)) || sdAll; // 학생마다 날짜가 다르면 그 학생 이름 옆 날짜로
    const tx = seg || said, kS = kOf(tx) || k, whyS = whyOf(tx) || why, memoS = memoOf(tx) || memo;
    let f = sd ? sd[0] : okD(a.date) ? a.date : today(), t = sd ? sd[1] : okD(a.until) ? a.until : f; if (t < f) [f, t] = [t, f];
    const days = []; for (let x = f; x <= t && days.length < 60; x = addDays(x, 1)) if (schoolDay(x)) { attSave(String(s.no), { k: kS, why: whyS, memo: memoS, doc: false, plan: false, report: false, neis: false }, x); days.push(x); }
    out.push(`✅ 출결: ${s.no}. ${s.name} ${dLabel(f)}${t !== f ? '~' + dLabel(t) : ''} ${kS}(${whyS}${memoS ? '·' + memoS : ''}) — 학교 가는 날 ${days.length}일${days.length ? '' : ' (모두 쉬는 날이라 안 넣었어요)'}`);
  }
  if (miss.length) out.push(`⚠️ 출결: 명렬표에서 ${miss.map(x => x.slice(0, 12)).join(', ')}을(를) 못 찾았어요 — 이름을 확인해 주세요`);
  if (!names.length) out.push('⚠️ 출결: 학생 이름이 없어서 못 넣었어요');
  if (out.some(x => x.startsWith('✅'))) { out.push(`📌 ${out.some(x => /체험/.test(x)) ? '📄 체험학습 계획서·📄 보고서·' : ''}${out.some(x => x.startsWith('✅') && !/체험|미인정/.test(x)) ? '📄 서류·' : ''}🖥️ 나이스 입력은 학급 탭 출결의 챙길 것에 있어요`); if ($('pClass')?.classList.contains('on')) cRender(); }
  return out;
}
window.addAttByAI = addAttByAI;
// v0.29.1 결석 챙기기: 표시마다 📄 서류(미인정은 필요 없음)·🖥️ 나이스 입력 체크 — 다 안 된 것만 📌 챙길 것에
const attNeedDoc = v => v.why !== '미인정';
// (v0.39.2) 교외체험학습은 서류가 두 가지: 📄 계획서(가기 전) + 📄 보고서(다녀온 뒤) — 둘 다 받아야 끝
const attTrip = v => /체험/.test(`${v.memo || ''} ${v.why || ''}`);
const attDocOK = v => !attNeedDoc(v) || (attTrip(v) ? !!(v.plan && v.report) : !!v.doc);
// (v0.39.3) 이어진 출결 한 묶음: 같은 학생·구분·사유·메모이고, 사이에 학교 가는 날이 비지 않은 날들
const attSame = (a, b) => !!a && !!b && a.k === b.k && (a.why || '') === (b.why || '') && (a.memo || '') === (b.memo || '');
function attRun(no, day) {
  const v = CL('att_' + day)?.marks?.[no]; if (!v?.k) return [day];
  const step = (d, dir) => { for (let i = 0, x = d; i < 7; i++) { x = addDays(x, dir); if (schoolDay(x)) return x; } return null; }; // 다음·앞 학교 가는 날
  const days = [day];
  for (let x = step(day, -1); x && attSame(CL('att_' + x)?.marks?.[no], v); x = step(x, -1)) days.unshift(x);
  for (let x = step(day, 1); x && attSame(CL('att_' + x)?.marks?.[no], v); x = step(x, 1)) days.push(x);
  return days;
}
function attTodo() {
  const out = [], from = `${curAY()}-03-01`, seen = new Set();
  const all = [];
  for (const x of S.cls) if (x.t === 'att' && x.date >= from) for (const [no, v] of Object.entries(x.marks || {})) if (v.k) all.push({ d: x.date, no, v });
  all.sort((a, b) => a.d.localeCompare(b.d) || a.no - b.no);
  for (const it of all) {
    if (seen.has(it.d + '|' + it.no)) continue;
    const days = attRun(it.no, it.d); days.forEach(d => seen.add(d + '|' + it.no));
    const vs = days.map(d => CL('att_' + d)?.marks?.[it.no]).filter(Boolean);
    const v = { ...it.v, doc: vs.every(x => x.doc), plan: vs.every(x => x.plan), report: vs.every(x => x.report), neis: vs.every(x => x.neis) }; // 묶음은 다 된 것만 '됨'
    if (!attDocOK(v) || !v.neis) out.push({ d: days[0], d2: days[days.length - 1], days, no: it.no, v });
  }
  return out;
}
const attChips = (v, key) => `${!attNeedDoc(v) ? '' : attTrip(v) ? `<button class="chip ${v.plan ? 'on' : ''}" data-attx="${key}|plan" title="교외체험학습 신청서·계획서 (기간 모든 날에 함께 체크돼요)">📄 ${v.plan ? '계획서 받음' : '계획서'}</button><button class="chip ${v.report ? 'on' : ''}" data-attx="${key}|report" title="교외체험학습 보고서 (기간 모든 날에 함께 체크돼요)">📄 ${v.report ? '보고서 받음' : '보고서'}</button>` : `<button class="chip ${v.doc ? 'on' : ''}" data-attx="${key}|doc" title="결석계·진단서 등 (이어진 기간은 모든 날에 함께 체크돼요)">📄 ${v.doc ? '서류 받음' : '서류'}</button>`}<button class="chip ${v.neis ? 'on' : ''}" data-attx="${key}|neis" title="나이스에 넣었는지 (이어진 기간은 모든 날에 함께 체크돼요)">🖥️ ${v.neis ? '나이스 넣음' : '나이스'}</button>`;
// 🗣️ 학생 기록 (v0.29): 학생상담 · 학부모상담 · 👀 관찰·누가기록 + 학생별 모아 보기 + 나이스 붙여넣기용
const RK = [['학생상담', '🧒'], ['학부모상담', '👪'], ['관찰·누가기록', '👀']];
const rkOf = y => y.k || (/학부모/.test(y.who || '') ? '학부모상담' : '학생상담'); // 옛 상담 기록은 대상으로 나눠요
let csEdit = '', csF = '', csK = ls.get('csK', ''), csView = ls.get('csView', 'list'), csCur = ls.get('csNew', '관찰·누가기록');
let csAY = curAY(); // 🗣️ 학생 기록은 학년도별로 봐요 (v0.30)
const csRecs = () => S.cls.filter(y => y.t === 'counsel' && (!y.date || curAY(y.date) === csAY));
const csYears = () => [...new Set([curAY(), rosterAY(), ...S.cls.filter(y => y.t === 'counsel' && y.date).map(y => curAY(y.date)), ...S.cls.filter(y => y.t === 'roster_old').map(y => +y.ay)])].sort((a, b) => b - a);
const ymdDot = d => (d || '').replace(/-/g, '.') + '.';
function csForm(k) { // 고른 종류에 맞게 칸 보이기·안내 바꾸기 (다시 그리지 않아서 적던 글이 남아요)
  const obs = k === '관찰·누가기록';
  document.querySelectorAll('[data-csk]').forEach(b => b.classList.toggle('on', b.dataset.csk === k));
  if ($('csMeta')) $('csMeta').style.display = obs ? 'none' : '';
  if ($('csFollow')) $('csFollow').style.display = obs ? 'none' : '';
  if ($('csText')) $('csText').placeholder = obs ? '본 것·들은 말·행동을 사실대로 (예: 모둠 활동에서 친구 의견을 먼저 듣고 정리함). 대충 적고 ✨ 다듬기를 눌러도 돼요' : '상담 내용 (대충 적고 ✨ 다듬기를 눌러도 돼요)';
  if ($('csAiB')) $('csAiB').textContent = obs ? '✨ 누가기록 문체로 다듬기' : '✨ 상담 기록 문체로 다듬기';
  if (!obs && $('csWho') && !csEdit) $('csWho').value = k === '학부모상담' ? '학부모' : '학생';
}
function cCounsel() {
  const r = rosterFor(csAY), x = csEdit ? CL(csEdit) || {} : {}, k = csEdit ? (csCur || rkOf(x)) : csCur;
  let h = `<div class="card"><h4>${csEdit ? '✏️ 기록 고치기' : '＋ 새 기록'}</h4>
  <div class="sub" style="padding:0;margin:2px 0 0;flex-wrap:wrap">${RK.map(([v, i]) => `<button class="chip ${k === v ? 'on' : ''}" data-csk="${v}">${i} ${v}</button>`).join('')}</div>
  <div class="row2"><input class="fld" type="date" id="csD" value="${esc(x.date || today())}" style="max-width:160px">
  <select class="fld" id="csS"><option value="">학생 고르기</option>${r.map(s => `<option value="${s.no}" ${String(x.no ?? csF) === String(s.no) ? 'selected' : ''}>${s.no}. ${esc(s.name)}</option>`).join('')}<option value="etc" ${x.no === 'etc' ? 'selected' : ''}>그 밖(반 전체 등)</option></select></div>
  <div class="row2" id="csMeta"><select class="fld" id="csWho">${['학생', '학부모', '학생·학부모', '동료 교사', '기타'].map(w => `<option ${x.who === w ? 'selected' : ''}>${w}</option>`).join('')}</select>
  <select class="fld" id="csHow">${['대면', '전화', '문자·메신저', '온라인'].map(w => `<option ${x.how === w ? 'selected' : ''}>${w}</option>`).join('')}</select></div>
  <textarea class="fld" id="csText" rows="5">${esc(x.text || '')}</textarea>
  <textarea class="fld" id="csFollow" rows="2" placeholder="후속 조치 (예: 다음 주 다시 확인)">${esc(x.follow || '')}</textarea>
  <div class="bar"><button class="p" data-cs="save">저장</button><button class="g" data-cs="ai" id="csAiB"></button>${csEdit ? '<button class="g" data-cs="cancel">취소</button>' : ''}</div></div>`;
  // 보기 고르기
  h += `<div class="sub" style="flex-wrap:wrap;margin-top:6px">${[['list', '📋 기록 목록'], ['stu', '👤 학생별 모아 보기']].map(([v, l]) => `<button class="chip ${csView === v ? 'on' : ''}" data-csv="${v}">${l}</button>`).join('')}${csYears().length > 1 ? `<select class="fld" id="csAYsel" style="max-width:130px;margin:0">${csYears().map(y => `<option value="${y}" ${y === csAY ? 'selected' : ''}>${y}학년도</option>`).join('')}</select>` : ''}</div>`;
  if (csView === 'stu') return h + csByStudent();
  const all = csRecs().filter(y => (!csF || String(y.no) === csF) && (!csK || rkOf(y) === csK)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  h += `<div class="sub" style="flex-wrap:wrap">${[['', '전체'], ...RK.map(([v, i]) => [v, i + ' ' + v])].map(([v, l]) => `<button class="chip ${csK === v ? 'on' : ''}" data-cskf="${v}">${l} ${csRecs().filter(y => (!csF || String(y.no) === csF) && (!v || rkOf(y) === v)).length}</button>`).join('')}</div>`;
  h += `<div class="row2"><select class="fld" id="csFilter" style="max-width:220px"><option value="">모든 학생</option>${r.map(s => `<option value="${s.no}" ${csF === String(s.no) ? 'selected' : ''}>${s.no}. ${esc(s.name)}</option>`).join('')}</select><button class="g" data-cs="print" style="padding:8px 12px">🖨️ 인쇄</button><button class="g" data-cs="csv" style="padding:8px 12px">⬇️ 엑셀</button></div>`;
  if (csF && csF !== 'etc') h += csStudentCard(csF);
  h += all.length ? all.map(y => { const kk = rkOf(y), ic = RK.find(z => z[0] === kk)?.[1] || ''; return `<div class="card"><div class="meta">${ic} ${esc(kk)} · ${esc(dLabel(y.date))} · ${esc(y.name || '')}${kk === '관찰·누가기록' ? '' : ` · ${esc(y.who || '')} · ${esc(y.how || '')}`} <span style="float:right"><button class="del" data-cse="${y.id}">✏️</button><button class="del" data-csd="${y.id}">✕</button></span></div><div style="white-space:pre-wrap;margin-top:4px">${esc(y.text || '')}</div>${y.follow ? `<div class="meta" style="margin-top:4px">➡️ ${esc(y.follow)}</div>` : ''}</div>`; }).join('') : '<div class="box" style="margin-top:8px"><div class="none">기록이 없어요</div></div>';
  return h;
}
function csByStudent() {
  const r = rosterFor(csAY), recs = csRecs();
  if (!r.length) return '<div class="banner2">📋 명렬표를 먼저 넣어 주세요. <button class="chip" data-ct-go="roster">명렬표 넣기</button></div>';
  const rows = r.map(s => { const l = recs.filter(y => String(y.no) === String(s.no)); return { s, c: RK.map(([v]) => l.filter(y => rkOf(y) === v).length), last: l.map(y => y.date).sort().pop() || '' }; });
  const none = rows.filter(x => !x.c[2]).length;
  return `<div class="hint">${none ? `👀 관찰·누가기록이 아직 없는 학생 <b>${none}명</b> (흐리게 보여요)` : '모든 학생에게 관찰·누가기록이 있어요 👍'} · 줄을 누르면 그 학생 기록만 봐요</div>
  <div style="overflow-x:auto"><table class="tt" style="min-width:420px"><thead><tr><th style="width:110px">학생</th>${RK.map(([v, i]) => `<th>${i} ${v.replace('·누가기록', '')}</th>`).join('')}<th style="width:100px">최근</th></tr></thead><tbody>
  ${rows.map(x => `<tr data-csgo="${x.s.no}" style="cursor:pointer;${x.c[2] ? '' : 'opacity:.5'}"><td style="text-align:left">${x.s.no}. ${esc(x.s.name)}</td>${x.c.map(n => `<td>${n || '-'}</td>`).join('')}<td style="font-size:12px">${x.last ? esc(x.last.slice(5).replace('-', '/')) : ''}</td></tr>`).join('')}</tbody></table></div>`;
}
function csStudentCard(no) {
  const s = rosterFor(csAY).find(z => String(z.no) === no); if (!s) return '';
  const l = csRecs().filter(y => String(y.no) === no), obs = l.filter(y => rkOf(y) === '관찰·누가기록'), beh = behOf(no, csAY);
  return `<div class="card" style="background:var(--soft)"><h4>👤 ${s.no}. ${esc(s.name)} <button class="chip" data-one="${s.no}">출결·평가까지 한눈에</button></h4><div class="meta">${RK.map(([v, i]) => `${i} ${v} ${l.filter(y => rkOf(y) === v).length}`).join(' · ')}</div>
  <div class="bar"><button class="g" data-cs="nice">📋 누가기록 복사 (나이스 붙여넣기용)</button><button class="g" data-cs="beh">✨ 행동특성 및 종합의견 초안</button></div>
  ${beh?.text || obs.length ? `<textarea class="fld" id="behT" rows="4" placeholder="✨ 초안을 누르면 관찰·누가기록과 상담 기록을 바탕으로 써 줘요 (이름은 AI에게 보내지 않아요)">${esc(beh?.text || '')}</textarea><div class="hint">${beh?.text ? `${beh.text.length}자 · 고치면 저절로 저장 · ` : ''}나이스엔 직접 붙여넣어요(앱이 나이스에 바로 넣을 수는 없어요)</div>` : ''}</div>`;
}
function csMask(t) { // AI에게 보낼 때 우리 반 이름은 '학생'으로 바꿔요
  let o = String(t || ''); for (const s of [...roster(), ...rosterFor(csAY)]) if (s.name && s.name.length >= 2) o = o.split(s.name).join('학생'); return o;
}
let logT = null;
function cLog() {
  const x = CL('log_' + clsDay), att = attSummary(clsDay), tt = ttFor(clsDay);
  const recent = S.cls.filter(y => y.t === 'log' && y.text).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 10);
  return dayNav(clsDay, 'cls') + `<div class="hint">📚 ${tt.some(Boolean) ? tt.map((s, i) => s ? `${i + 1}.${esc(s)}` : '').filter(Boolean).join(' ') : '시간표 없음'} · ✅ ${att ? esc(att) : '모두 출석'}</div>
  <textarea class="fld" id="logT" rows="12" placeholder="오늘 우리 반 이야기 (수업·생활·특이 사항). 적으면 저절로 저장돼요">${esc(x?.text || '')}</textarea>
  <div class="bar"><button class="g" data-logp="week">🖨️ 이번 주 인쇄</button><span class="hint" id="logSaved" style="align-self:center"></span></div>
  ${recent.length ? `<div class="dhead">최근 기록</div><div class="sub" style="flex-wrap:wrap">${recent.map(y => `<button class="chip" data-logd="${y.date}">${esc(dLabel(y.date))}</button>`).join('')}</div>` : ''}`;
}
function printH(title, body) {
  const w = window.open('', '_blank'); if (!w) return toast('팝업이 막혔어요. 주소창 오른쪽에서 팝업을 허락해 주세요', 4000);
  w.document.write(`<!doctype html><html lang="ko"><meta charset="utf-8"><title>${esc(title)}</title><style>body{font-family:"Noto Sans KR",system-ui,sans-serif;padding:18px;font-size:13px;color:#111}table{border-collapse:collapse;width:100%;margin-bottom:10px}th,td{border:1px solid #888;padding:5px 6px;text-align:left;vertical-align:top}th{background:#eee}h1{font-size:18px;margin:0 0 10px}h2{font-size:15px;margin:16px 0 6px}.pre{white-space:pre-wrap}</style><h1>${esc(title)}</h1>${body}<script>setTimeout(function(){print()},300)<\/script></html>`);
  w.document.close();
}
$('pClass').addEventListener('click', async e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset;
  let d;
  if (g('open-set')) return openSet();
  if ((d = g('ct-go'))) { clsTab = d.ctGo; ls.set('clsTab', clsTab); return cRender(); }
  if ((d = g('dnav'))) { const k = +d.dnav.split(':')[1]; clsDay = k ? addDays(clsDay, k) : today(); return cRender(); }
  if ((d = g('tool'))) return openTool(d.tool);
  if ((d = g('tta'))) {
    const a = d.tta;
    if (a === 'add') saveTT(n => n.periods.push(''));
    if (a === 'del') saveTT(n => { if (n.periods.length > 1) n.periods.pop(); });
    if (a === 'paste') { $('ttPaste').style.display = 'block'; $('ttPasteT').focus(); return; }
    if (a === 'pasteok') {
      let rows = $('ttPasteT').value.split(/\r?\n/).map(l => l.split('\t').map(x => x.trim())).filter(r => r.some(Boolean));
      if (rows[0] && rows[0].join('').match(/월.*화.*수/)) rows.shift();
      rows = rows.map(r => /^\d+(교시)?$|교시/.test(r[0]) && r.length > 5 ? r.slice(1) : r);
      if (!rows.length) return toast('붙여넣은 내용이 없어요');
      saveTT(n => { rows.forEach((r, p) => { for (let w = 1; w <= 5; w++) { (n.week[w] ||= [])[p] = r[w - 1] || ''; } }); while (n.periods.length < rows.length) n.periods.push(''); });
      toast(`📋 ${rows.length}교시까지 넣었어요`);
    }
    if (a === 'neis') {
      const t = today(), mon = addDays(t, -((dowOf(t) + 6) % 7)); let got = 0;
      saveTT(n => { for (let w = 1; w <= 5; w++) { const l = NC.tt?.[addDays(mon, w - 1)] || []; if (l.some(Boolean)) { n.week[w] = [...l]; got++; } } while (n.periods.length < Math.max(...Object.values(n.week).map(l => l.length), 0)) n.periods.push(''); });
      toast(got ? `🏫 나이스에서 ${got}일치를 채웠어요` : '나이스에 이번 주 시간표가 없어요 (학교·학년·반 설정을 확인하거나 직접 적어 주세요)', 4000);
    }
    if (a === 'print') { const c = ttCfg(); return printH('시간표', `<table><tr><th>교시</th>${['월', '화', '수', '목', '금'].map(w => `<th>${w}</th>`).join('')}</tr>${c.periods.map((p, i) => `<tr><th>${i + 1}교시<br><small>${esc(p)}</small></th>${[1, 2, 3, 4, 5].map(w => `<td>${esc(c.week[w]?.[i] || '')}</td>`).join('')}</tr>`).join('')}</table>`); }
    return cRender();
  }
  if ((d = g('rost'))) {
    const a = d.rost, r = roster();
    if (a === 'paste') { $('rostPaste').style.display = 'block'; $('rosterT').focus(); return; }
    if (a === 'pastecancel') { $('rostPaste').style.display = 'none'; return; }
    if (a === 'pasteok') {
      const list = rosterParse($('rosterT').value); if (!list.length) return toast('붙여넣은 내용에서 학생을 못 찾았어요');
      if (newYearNeed()) { if (!confirm(`${rosterAY()}학년도 반(${r.length}명)은 보관하고, 새로 붙여넣은 ${list.length}명을 ${curAY()}학년도 반으로 넣을까요?\n(지난 기록은 지워지지 않아요)`)) return; rosterArchive(); }
      else if (r.length && !confirm(`지금 명렬표(${r.length}명)를 새로 붙여넣은 ${list.length}명으로 바꿀까요?\n(출결·기록은 번호로 이어져요)`)) return;
      saveRoster(list); toast(`📋 ${list.length}명 넣었어요 — 칸이 맞는지 한 번 봐 주세요`, 4000); return cRender();
    }
    if (a === 'arch') { if (!confirm(`${rosterAY()}학년도 반(${r.length}명)을 보관하고 명렬표를 비울까요?\n지난 기록은 지워지지 않아요`)) return; const ay = rosterArchive(); toast(`📦 ${ay}학년도 반을 보관했어요 — 새 반을 넣어 주세요`, 4000); return cRender(); }
    if (a === 'add') { const no = Math.max(0, ...r.map(s => +s.no || 0)) + 1; saveRoster([...r, { no, name: '새 학생' }]); cRender(); const i = document.querySelector(`[data-rf="${r.length}:name"]`); i?.focus(); i?.select(); return; }
    if (a === 'csv') { const RC = RCOLS(); return csvDown('명렬표', [RC.map(f => f[1]), ...r.map(s => RC.map(([c]) => s[c] ?? ''))]); }
    if (a === 'coledit') { rcEdit = !rcEdit; return cRender(); }
    if (a === 'coladd') { const n = prompt('새 항목 이름 (예: 방과후, 알레르기, 등하교 방법)'); if (!n || !n.trim()) return; const RC = RCOLS(); if (RC.some(f => normH(f[1]) === normH(n))) return toast('같은 이름의 항목이 이미 있어요'); saveCols([...RC, ['x' + Date.now().toString(36), n.trim().slice(0, 20), 110]]); toast(`＋ "${n.trim()}" 항목을 맨 뒤에 더했어요`); return cRender(); }
    if (a === 'colreset') { if (!confirm('항목을 처음 모양(번호·이름·성별…특이사항)으로 되돌릴까요?\n직접 더한 항목은 내용과 함께 사라져요(먼저 ⬇️ 엑셀 받기로 남겨 두면 좋아요)')) return; const keep = new Set(RF.map(f => f[0])); saveCols(RF, r.map(s => Object.fromEntries(Object.entries(s).filter(([k]) => keep.has(k))))); toast('↩️ 처음 항목으로 되돌렸어요'); return cRender(); }
    if (a === 'print') { const cs = RCOLS().filter(([c]) => r.some(s => s[c])); return printH('학생 명렬표', `<table><tr>${cs.map(f => `<th>${f[1]}</th>`).join('')}</tr>${r.map(s => `<tr>${cs.map(([c]) => `<td>${esc(s[c] ?? '')}</td>`).join('')}</tr>`).join('')}</table>`); }
  }
  if ((d = g('rostOld'))) { const o = CL('roster_' + d.rostOld); if (o) { const RC = RCOLS(o); csvDown(`명렬표_${o.ay}학년도`, [RC.map(f => f[1]), ...(o.list || []).map(s => RC.map(([c]) => s[c] ?? ''))]); } return; }
  if ((d = g('rcm'))) { const [i, k] = d.rcm.split(':').map(Number), RC = [...RCOLS()], j = i + k; if (j < 2 || j >= RC.length || RLOCK.has(RC[i][0])) return; [RC[i], RC[j]] = [RC[j], RC[i]]; saveCols(RC); return cRender(); }
  if ((d = g('rcx'))) { const i = +d.rcx, RC = RCOLS(), f = RC[i], r = roster(); if (!f || RLOCK.has(f[0])) return; const n = r.filter(s => s[f[0]] != null && s[f[0]] !== '').length; if (!confirm(`"${f[1]}" 항목을 뺄까요?` + (n ? `\n학생 ${n}명의 이 칸 내용도 함께 지워져요.` : ''))) return; saveCols(RC.filter((_, k) => k !== i), r.map(s => { const o = { ...s }; delete o[f[0]]; return o; })); toast(`✕ "${f[1]}" 항목을 뺐어요`); return cRender(); }
  if ((d = g('rdel'))) { const r = roster(), s = r[+d.rdel]; if (s && confirm(`${s.no}. ${s.name} 학생을 명렬표에서 뺄까요?`)) { saveRoster(r.filter((_, i) => i !== +d.rdel)); cRender(); } return; }
  if ((d = g('attgo'))) { const [day, no] = d.attgo.split('|'); clsDay = day; cRender(); setTimeout(() => document.querySelector(`[data-attw="${no}"]`)?.closest('.stu')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 50); return; }
  if ((d = g('att'))) {
    const [no, k] = d.att.split(':'); const cur = CL('att_' + clsDay)?.marks?.[no]?.k;
    if (cur === k) { const run = attRun(no, clsDay); // (v0.39.6) 기간으로 들어간 걸 끄면: 기간 모두? 이 날만?
      if (run.length > 1 && confirm(`${dLabel(run[0])}~${dLabel(run[run.length - 1])} ${run.length}일 모두 지울까요?
(취소를 누르면 이 날만 지워요)`)) { for (const x of run) attSave(no, { k: '' }, x); return cRender(); }
    }
    attSave(no, { k: cur === k ? '' : k, why: cur === k ? '' : (CL('att_' + clsDay)?.marks?.[no]?.why || '질병') }); return cRender();
  }
  if ((d = g('attx'))) {
    const [day, no, f] = d.attx.split('|'), v = CL('att_' + day)?.marks?.[no]; if (!v) return;
        // (v0.39.3) 기간으로 이어진 출결은 한 번 누르면 그 기간 모든 날에 — 서류·계획서·보고서·나이스 모두
    const run = attRun(no, day), all = run.every(x => CL('att_' + x)?.marks?.[no]?.[f]);
    for (const x of run) attSave(no, { [f]: !all }, x);
    cRender(); return;
  }
  if (g('attr')) {
    const no = $('atS').value, k = $('atK').value, why = $('atW').value, memo = $('atM').value.trim(); let f = $('atF').value, t = $('atT').value;
    if (!f || !t) return toast('날짜를 골라 주세요'); if (t < f) [f, t] = [t, f];
    let n = 0; for (let x = f; x <= t && n < 60; x = addDays(x, 1)) { if (!schoolDay(x)) continue; attSave(no, { k, why, memo, doc: false, plan: false, report: false, neis: false }, x); n++; }
    toast(`✅ ${n}일 넣었어요`); return cRender();
  }
  if (g('attp')) {
    const r = roster(), mon = clsDay.slice(0, 7), days = S.cls.filter(x => x.t === 'att' && x.date?.startsWith(mon) && Object.keys(x.marks || {}).length).sort((a, b) => a.date.localeCompare(b.date));
    return printH(`${+mon.slice(5)}월 출결`, `<table><tr><th>날짜</th><th>학생</th><th>구분</th><th>사유</th><th>메모</th><th>서류</th><th>나이스</th></tr>${days.flatMap(x => Object.entries(x.marks).map(([no, v]) => `<tr><td>${esc(dLabel(x.date))}</td><td>${no}. ${esc(r.find(s => String(s.no) === no)?.name || '')}</td><td>${esc(v.k)}</td><td>${esc(v.why || '')}</td><td>${esc(v.memo || '')}</td><td>${!attNeedDoc(v) ? '-' : attTrip(v) ? `계획${v.plan ? '○' : '×'} 보고${v.report ? '○' : '×'}` : (v.doc ? '○' : '')}</td><td>${v.neis ? '○' : ''}</td></tr>`)).join('') || '<tr><td colspan="7">기록 없음</td></tr>'}</table>`);
  }
  if ((d = g('csk'))) { csCur = d.csk; if (!csEdit) ls.set('csNew', csCur); return csForm(csCur); }
  if ((d = g('csv'))) { csView = d.csv; ls.set('csView', csView); return cRender(); }
  if ((d = g('cskf')) && 'cskf' in d) { csK = d.cskf; ls.set('csK', csK); return cRender(); }
  if ((d = g('csgo'))) { csF = String(d.csgo); csView = 'list'; ls.set('csView', 'list'); return cRender(); }
  if ((d = g('cs'))) {
    const a = d.cs, obs = csCur === '관찰·누가기록';
    if (a === 'cancel') { csEdit = ''; csCur = ls.get('csNew', '관찰·누가기록'); return cRender(); }
    const list = () => csRecs().filter(y => (!csF || String(y.no) === csF) && (!csK || rkOf(y) === csK)).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
    if (a === 'print') { const l = list(); return printH(csK || '학생 기록', `<table><tr><th style="width:90px">날짜</th><th style="width:90px">학생</th><th style="width:80px">종류</th><th>내용</th><th style="width:20%">후속 조치</th></tr>${l.map(y => `<tr><td>${esc(y.date)}<br>${esc(y.how || '')}</td><td>${esc(y.name || '')}<br>${esc(y.who || '')}</td><td>${esc(rkOf(y))}</td><td class="pre">${esc(y.text || '')}</td><td class="pre">${esc(y.follow || '')}</td></tr>`).join('')}</table>`); }
    if (a === 'csv') { const r = rosterFor(csAY); return csvDown(csK || '학생기록', [['번호', '이름', '날짜', '종류', '대상', '방법', '내용', '후속 조치'], ...list().map(y => [y.no === 'etc' ? '' : y.no, y.name || r.find(s => String(s.no) === String(y.no))?.name || '', y.date, rkOf(y), y.who || '', y.how || '', y.text || '', y.follow || ''])]); }
    if (a === 'nice') { const l = csRecs().filter(y => String(y.no) === csF && rkOf(y) === '관찰·누가기록').sort((x, y) => (x.date || '').localeCompare(y.date || '')); if (!l.length) return toast('이 학생의 관찰·누가기록이 없어요'); return copyText(l.map(y => `${ymdDot(y.date)} ${String(y.text || '').replace(/\s*\n\s*/g, ' ')}`).join('\n'), `📋 ${l.length}개를 복사했어요 — 나이스 칸에 붙여넣어요`); }
    if (a === 'beh') {
      const l = csRecs().filter(y => String(y.no) === csF).sort((x, y) => (x.date || '').localeCompare(y.date || ''));
      if (!l.length) return toast('이 학생의 기록이 없어요');
      e.target.disabled = true; e.target.textContent = '✨ 쓰는 중…';
      try {
        const r = await gemini([{ role: 'user', parts: [{ text: l.map(y => `[${rkOf(y)} ${y.date}] ${csMask(y.text)}`).join('\n') }] }], { system: '너는 초등학교 교사의 학교생활기록부 "행동특성 및 종합의견" 초안 도우미야. 받은 관찰·누가기록과 상담 기록에 있는 사실만 근거로, 학생의 강점과 성장 모습 중심으로 써. 이름은 쓰지 말고, 문장 끝은 ~함/~임/~보임 같은 생활기록부 문체로. 가정사·건강·성적 같은 민감한 내용과 부정적 낙인은 빼고, 고칠 점은 성장 가능성으로 표현해. 없는 내용은 지어내지 마. 3~6문장, 500자 안. JSON {text}로만 답해.', schema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temp: 0.4 });
        const txt = (r.text || r.reply || '').trim();
        if (txt) { put('class', { id: behId(csF, csAY), t: 'beh', no: csF, ay: csAY, text: txt, at: Date.now() }); toast('✨ 초안을 썼어요 — 꼭 읽고 고쳐 주세요', 4000); }
      } catch (err) { toast('⚠️ ' + err.message, 4000); }
      return cRender();
    }
    if (a === 'ai') {
      const raw = $('csText').value.trim(); if (!raw) return toast('내용을 먼저 적어 주세요');
      e.target.disabled = true; e.target.textContent = '✨ 다듬는 중…';
      try {
        const sys = obs ? '너는 초등학교 교사의 관찰·누가기록 도우미야. 받은 메모를 학교생활기록부 누가기록 문체(~함, ~하였음)로 다듬어. 본 사실·행동·말 위주로 1~3문장, 교사의 짐작이나 평가는 줄이고 없는 내용은 지어내지 마. JSON {text}로만 답해.' : '너는 초등학교 교사의 상담 기록 도우미야. 받은 메모를 학교 상담 기록부 문체(~함, ~하기로 함)로 사실 위주로 다듬어. 없는 내용은 지어내지 마. 3~8문장. JSON {text}로만 답해.';
        const r = await gemini([{ role: 'user', parts: [{ text: raw }] }], { system: sys, schema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temp: 0.3 });
        $('csText').value = r.text || r.reply || raw;
      } catch (err) { toast('⚠️ ' + err.message, 4000); }
      e.target.disabled = false; csForm(csCur); return;
    }
    if (a === 'save') {
      const no = $('csS').value, st = roster().find(s => String(s.no) === no);
      if (!$('csText').value.trim()) return toast('내용을 적어 주세요');
      if (obs && !no) return toast('어느 학생 기록인지 골라 주세요');
      put('class', { ...(csEdit ? CL(csEdit) : {}), id: csEdit || uid('cs'), t: 'counsel', k: csCur, date: $('csD').value || today(), no, name: st ? st.name : no === 'etc' ? '그 밖' : '', who: obs ? '' : $('csWho').value, how: obs ? '' : $('csHow').value, text: $('csText').value.trim(), follow: obs ? '' : $('csFollow').value.trim() });
      toast(obs ? '👀 관찰 기록을 저장했어요' : '🗣️ 상담 기록을 저장했어요');
      if (csEdit) { csEdit = ''; csCur = ls.get('csNew', '관찰·누가기록'); return cRender(); }
      $('csText').value = ''; if ($('csFollow')) $('csFollow').value = ''; $('csText').focus(); // 같은 종류를 이어서 적기 좋게 칸만 비워요
      const keep = { d: $('csD').value, s: $('csS').value }; cRender(); $('csD').value = keep.d; $('csS').value = keep.s; return;
    }
  }
  if ((d = g('cse'))) { csEdit = d.cse; csCur = rkOf(CL(csEdit) || {}); cRender(); $('pClass').scrollTop = 0; return; }
  if ((d = g('csd'))) { if (confirm('이 상담 기록을 지울까요?')) { remove('class', d.csd); cRender(); } return; }
  if ((d = g('logd'))) { clsDay = d.logd; return cRender(); }
  if (g('logp')) {
    const mon = addDays(clsDay, -((dowOf(clsDay) + 6) % 7));
    return printH(`학급 일지 (${dLabel(mon)} 주)`, [0, 1, 2, 3, 4].map(i => { const dd = addDays(mon, i), x = CL('log_' + dd), tt = ttFor(dd); return `<h2>${esc(dLabel(dd))}</h2><table><tr><th style="width:80px">시간표</th><td>${tt.map((s, j) => s ? `${j + 1}.${esc(s)}` : '').filter(Boolean).join(' ') || '-'}</td></tr><tr><th>출결</th><td>${esc(attSummary(dd)) || '모두 출석'}</td></tr><tr><th>기록</th><td class="pre">${esc(x?.text || '')}</td></tr></table>`; }).join(''));
  }
});
$('pClass').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.tt) { const [w, p] = t.dataset.tt.split(':').map(Number); saveTT(n => { (n.week[w] ||= [])[p] = t.value.trim(); }); }
  else if (t.dataset.pt) saveTT(n => { n.periods[+t.dataset.pt] = t.value.trim(); });
  else if (t.id === 'ttPrefer') saveTT(n => { n.prefer = t.value; });
  else if (t.dataset.attw || t.dataset.attm) { // (v0.39.6) 이어진 기간이면 모두 함께 바꿔요(예전엔 그날만 바뀌어서 묶음이 깨졌어요)
    const no = t.dataset.attw || t.dataset.attm, run = attRun(no, clsDay), patch = t.dataset.attw ? { why: t.value } : { memo: t.value.trim() };
    for (const x of run) attSave(no, patch, x); cRender(); }
  else if (t.id === 'csFilter') { csF = t.value; cRender(); }
  else if (t.id === 'csAYsel') { csAY = +t.value; csF = ''; csEdit = ''; cRender(); }
  else if (t.dataset.rf) rfSave(t);
  else if (t.dataset.rcn) { const RC = RCOLS().map(f => [...f]), i = +t.dataset.rcn, v = t.value.trim().slice(0, 20); if (!RC[i] || !v || v === RC[i][1]) { t.value = RC[i]?.[1] || ''; return; } if (RC.some((f, k) => k !== i && normH(f[1]) === normH(v))) { t.value = RC[i][1]; return toast('같은 이름의 항목이 이미 있어요'); } RC[i][1] = v; saveCols(RC); toast(`✏️ "${v}"(으)로 바꿨어요`); cRender(); }
});
// 📋 명렬표 칸 저장: 다른 칸으로 옮길 때(change) + 치다가 1초 멈춰도(폰에서 바로 앱을 닫아도 안 날아가게)
let rfT = null;
function rfSave(t) {
  clearTimeout(rfT);
  const [i, c] = t.dataset.rf.split(':'), r = roster().map(s => ({ ...s })); if (!r[+i]) return;
  const v = c === 'no' ? (+t.value || t.value.trim()) : t.value.trim();
  if (String(r[+i][c] ?? '') === String(v)) return;
  r[+i][c] = v; saveRoster(r);
  t.classList.add('saved'); setTimeout(() => t.classList.remove('saved'), 700);
}
let behT = null;
$('pClass').addEventListener('input', e => {
  if (e.target.dataset.rf) { clearTimeout(rfT); const t = e.target; rfT = setTimeout(() => rfSave(t), 1000); return; }
  if (e.target.id === 'behT') { clearTimeout(behT); const no = csF, v = e.target.value, ay = csAY; behT = setTimeout(() => put('class', { ...(behOf(no, ay) || {}), id: behId(no, ay), t: 'beh', no, ay, text: v, at: Date.now() }), 700); return; }
  if (e.target.id !== 'logT') return;
  clearTimeout(logT); const day = clsDay, v = e.target.value;
  logT = setTimeout(() => { put('class', { ...(CL('log_' + day) || {}), id: 'log_' + day, t: 'log', date: day, text: v }); if ($('logSaved')) $('logSaved').textContent = '저장됨 ✔️'; }, 700);
});

/* ---------- 📁 서류철 (구글 드라이브에 걸기) ---------- */
let fileF = '';
function cFiles() {
  const l = S.cls.filter(x => x.t === 'file'), folders = [...new Set(l.map(x => x.folder || '기타'))].sort();
  const vis = l.filter(x => !fileF || (x.folder || '기타') === fileF).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `<div class="hint" style="margin-bottom:6px">파일은 <b>구글 드라이브</b>에 그대로 두고 여기엔 바로가기만 걸어요(노션 5MB 같은 제한 없음).</div>
  <div class="sub" style="flex-wrap:wrap"><button class="chip ${!fileF ? 'on' : ''}" data-ff="">전체 ${l.length}</button>${folders.map(f => `<button class="chip ${fileF === f ? 'on' : ''}" data-ff="${esc(f)}">📁 ${esc(f)} ${l.filter(x => (x.folder || '기타') === f).length}</button>`).join('')}</div>
  <div class="box">${vis.length ? vis.map(x => `<div class="row"><span class="when">${x.src === 'drive' ? '🗂️' : '🔗'}</span><div class="t"><div><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></div><small>📁 ${esc(x.folder || '기타')}${x.kind ? ' · ' + esc(x.kind) : ''} · ${esc(x.date || '')}</small></div><button class="del" data-fmv="${x.id}" title="폴더 바꾸기">📁</button><button class="del" data-fdel="${x.id}" title="빼기(드라이브 파일은 그대로)">✕</button></div>`).join('') : '<div class="none">걸어 둔 서류가 없어요</div>'}</div>
  <div class="card" style="margin-top:10px"><h4>🔍 드라이브에서 찾아 걸기</h4>
  <div class="row2"><input class="fld" id="fQ" placeholder="파일 이름 (예: 학급 운영 계획)"><button class="g" data-fa="find" style="padding:9px 12px">찾기</button></div><div id="fFound"></div></div>
  <div class="card"><h4>🔗 주소로 걸기</h4>
  <input class="fld" id="fT" placeholder="이름 (예: 2학기 평가 계획)"><input class="fld" id="fU" placeholder="https://…">
  <div class="row2"><input class="fld" id="fFolder" list="fFolders" placeholder="폴더 (예: 평가, 학급 운영)" value="${esc(fileF)}"><datalist id="fFolders">${folders.map(f => `<option value="${esc(f)}">`).join('')}</datalist><button class="p" data-fa="link" style="padding:9px 14px">걸기</button></div></div>
  <div class="bar"><button class="g" data-fa="up">📤 드라이브에 파일 올리기</button></div>
  <div class="hint">📤 누르면 구글 드라이브가 새 창으로 열려요 → 파일을 올린 뒤 여기서 🔍 찾아 걸기. 드라이브 찾기는 ⚙️ 구글 계정에서 "드라이브" 허락이 있어야 해요.</div>`;
}
let fRes = [];
function cFilesAfter() {}
$('pClass').addEventListener('click', async e => {
  const t = e.target.closest('[data-ff],[data-fa],[data-fdel],[data-fmv],[data-fpick]'); if (!t) return;
  const d = t.dataset, folder = () => ($('fFolder')?.value || fileF || '기타').trim() || '기타';
  if ('ff' in d) { fileF = d.ff; return cRender(); }
  if (d.fdel) { remove('class', d.fdel); return cRender(); }
  if (d.fmv) { const x = CL(d.fmv), f = prompt('어느 폴더로 옮길까요?', x.folder || ''); if (f != null) { put('class', { ...x, folder: f.trim() || '기타' }); cRender(); } return; }
  if (d.fpick) {
    const x = fRes[+d.fpick]; if (!x) return;
    if (S.cls.some(y => y.t === 'file' && y.url === x.link)) return toast('이미 걸어 둔 파일이에요');
    put('class', { id: uid('f'), t: 'file', src: 'drive', title: x.name, url: x.link, kind: x.kind, folder: folder(), date: today() });
    toast(`📁 ${folder()}에 걸었어요`); t.disabled = true; t.textContent = '✔️ 걸었어요'; return;
  }
  if (d.fa === 'up') { window.open('https://drive.google.com/drive/my-drive', '_blank', 'noopener'); return; }
  if (d.fa === 'link') {
    const title = $('fT').value.trim(), url = $('fU').value.trim();
    if (!/^https?:\/\//.test(url)) return toast('https:// 로 시작하는 주소를 넣어 주세요');
    put('class', { id: uid('f'), t: 'file', src: 'link', title: title || url.replace(/^https?:\/\//, '').slice(0, 40), url, folder: folder(), date: today() });
    toast('🔗 걸었어요'); return cRender();
  }
  if (d.fa === 'find') {
    const q = $('fQ').value.trim(); if (!q) return toast('찾을 이름을 넣어 주세요');
    if (!owner) return toast('먼저 ⚙️에서 로그인하고 구글 계정을 연결해 주세요', 4000);
    $('fFound').innerHTML = '<div class="hint">찾는 중…</div>';
    try {
      const r = await gcall('drive_find', { q }); fRes = r.files || [];
      $('fFound').innerHTML = fRes.length ? fRes.map((x, i) => `<div class="row"><div class="t"><div>${esc(x.name)}</div><small>${esc(x.kind)} · ${esc(x.label)} · ${esc(x.modified)}</small></div><button class="g" data-fpick="${i}" style="padding:5px 10px;font-size:13px">＋ 걸기</button></div>`).join('') : '<div class="hint">못 찾았어요</div>';
    } catch (err) { $('fFound').innerHTML = `<div class="hint">⚠️ ${esc(err.message)}</div>`; }
  }
});

/* ---------- 🎲 교실 도구 (타이머·뽑기·자리 바꾸기·점수판·대진표) ---------- */
function cTools() {
  return `<div class="bar" style="flex-direction:column;align-items:stretch">${[['timer', '⏱️ 타이머', '큰 숫자, 끝나면 소리'], ['draw', '🎲 뽑기', '명렬표에서 한 명씩 (번호로도)'], ['seats', '🪑 자리 바꾸기', '모둠·줄 수 정해서 섞기, 인쇄'], ['bracket', '🥇 대진표', '토너먼트, 이긴 쪽 누르기']].map(([k, l, s]) => `<button class="g" data-tool="${k}" style="text-align:left;padding:14px"><b>${l}</b> <small style="color:var(--sub)">${s}</small></button>`).join('')}</div><p class="hint">TV에 띄울 땐 도구를 열고 브라우저 전체 화면(F11)을 쓰세요.</p>`;
}
let toolK = '', TMR = null;
const TS = (() => { try { return JSON.parse(ls.get('tools') || '{}'); } catch (e) { return {}; } })();
const tsave = () => ls.set('tools', JSON.stringify(TS));
const names = () => roster().map(s => s.name);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function beep(n = 3) { try { const ac = new AudioContext(); for (let i = 0; i < n; i++) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 880; o.connect(g); g.connect(ac.destination); g.gain.setValueAtTime(0.4, ac.currentTime + i * 0.45); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + i * 0.45 + 0.35); o.start(ac.currentTime + i * 0.45); o.stop(ac.currentTime + i * 0.45 + 0.4); } } catch (e) {} }
function openTool(k) { toolK = k; $('tool').classList.add('show'); tRender(); }
function closeTool() { $('tool').classList.remove('show', 'flash'); toolK = ''; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && toolK) closeTool(); });
function tRender() {
  const T = $('tool'), head = t => `<div class="th"><b>${t}</b><button data-tx="1">✕ 닫기</button></div>`;
  if (toolK === 'timer') {
    const tm = TS.timer ||= { total: 300 }, left = TMR ? Math.max(0, Math.ceil((TMR.end - Date.now()) / 1000)) : (tm.left ?? tm.total);
    T.innerHTML = head('⏱️ 타이머') + `<div class="tb" style="justify-content:center"><div class="bigt" id="tmD">${Math.floor(left / 60)}:${pad(left % 60)}</div>
    <div class="bar" style="justify-content:center">${[1, 3, 5, 10, 15].map(m => `<button data-tm="set:${m * 60}">${m}분</button>`).join('')}<button data-tm="add:60">＋1분</button><button data-tm="add:-60">－1분</button><button data-tm="add:10">＋10초</button></div>
    <div class="bar" style="justify-content:center"><button class="p" data-tm="go" style="font-size:22px;padding:12px 30px">${TMR ? '⏸ 멈춤' : '▶ 시작'}</button><button data-tm="reset" style="font-size:22px;padding:12px 20px">↺</button></div></div>`;
  } else if (toolK === 'draw') {
    const dr = TS.draw ||= { mode: 'name', n: 25, used: [], noRep: true };
    const pool = dr.mode === 'name' && names().length ? names() : Array.from({ length: +dr.n || 25 }, (_, i) => String(i + 1));
    T.innerHTML = head('🎲 뽑기') + `<div class="tb"><div class="bar" style="justify-content:center"><select data-dr="mode"><option value="name" ${dr.mode === 'name' ? 'selected' : ''}>명렬표 이름 (${names().length}명)</option><option value="num" ${dr.mode === 'num' ? 'selected' : ''}>번호</option></select>${dr.mode === 'num' ? `<input data-dr="n" type="number" value="${+dr.n || 25}" style="width:80px"> 번까지` : ''}<label><input type="checkbox" data-dr="noRep" ${dr.noRep ? 'checked' : ''}> 뽑힌 사람 빼기</label><button data-dr="clear">처음부터</button></div>
    <div class="bign" id="drOut" style="flex:1;display:flex;align-items:center">${esc(dr.last || '?')}</div>
    <button class="p" data-dr="go" style="font-size:26px;padding:14px 44px">🎲 뽑기!</button>
    <div style="color:#aaa;font-size:15px;text-align:center">${dr.noRep ? `남은 ${pool.filter(x => !dr.used.includes(x)).length}/${pool.length} · ` : ''}뽑힌 차례: ${esc(dr.used.join(', ') || '-')}</div></div>`;
  } else if (toolK === 'seats') {
    const se = TS.seats ||= { cols: 6, list: [] };
    const l = se.list.length ? se.list : names();
    T.innerHTML = head('🪑 자리 바꾸기') + `<div class="tb"><div class="bar" style="justify-content:center">한 줄에 <input data-se="cols" type="number" min="2" max="10" value="${se.cols}" style="width:70px"> 자리 <button class="p" data-se="go">🔀 섞기</button><button data-se="print">🖨️ 인쇄</button></div>
    <div style="background:#2f9e44;border-radius:8px;padding:8px 40px;font-weight:700">칠판</div>
    ${l.length ? `<div class="seats" style="grid-template-columns:repeat(${se.cols},1fr)">${l.map(n => `<div>${esc(n)}</div>`).join('')}</div>` : '<div style="color:#aaa">📋 명렬표를 먼저 넣어 주세요</div>'}</div>`;
  } else if (toolK === 'bracket') {
    const bk = TS.bracket ||= { rounds: [] };
    T.innerHTML = head('🥇 대진표') + `<div class="tb">${bk.rounds.length ? `<div class="bar" style="justify-content:center"><button data-bk="reset">새로 만들기</button></div><div class="brk">${bk.rounds.map((rd, ri) => `<div class="rd">${rd.map((m, mi) => `<div class="m">${m.map((n, k) => `<div data-bk="w:${ri}:${mi}:${k}" class="${m.w == null ? '' : m.w === k ? 'w' : 'l'}">${n == null ? '…' : esc(n || '(부전승)')}</div>`).join('')}</div>`).join('')}</div>`).join('')}${(() => { const f = bk.rounds[bk.rounds.length - 1]?.[0]; return f && f.w != null && bk.rounds[bk.rounds.length - 1].length === 1 ? `<div class="rd"><div class="bign" style="font-size:40px">🏆 ${esc(f[f.w])}</div></div>` : ''; })()}</div>` : `<textarea id="bkT" rows="8" style="width:min(500px,100%)" placeholder="한 줄에 하나 (모둠·학생 이름)">${esc(names().join('\n'))}</textarea><button class="p" data-bk="make">대진표 만들기</button>`}</div>`;
  }
}
function bkBuild(list) {
  let size = 1; while (size < list.length) size *= 2;
  const l = shuffle(list), byes = size - l.length, pairs = []; let k = 0;
  for (let i = 0; i < size / 2; i++) pairs.push(i < byes ? [l[k++], ''] : [l[k++], l[k++]]); // 남는 자리는 부전승
  const rounds = [shuffle(pairs)];
  for (let n = size / 4; n >= 1; n /= 2) rounds.push(Array.from({ length: n }, () => [null, null]));
  rounds.forEach(rd => rd.forEach(m => { m.w = null; }));
  const r0 = rounds[0]; r0.forEach((m, i) => { if (!m[0] !== !m[1]) bkWin(rounds, 0, i, m[0] ? 0 : 1); });
  return rounds;
}
function bkWin(rounds, ri, mi, k) {
  const m = rounds[ri][mi]; if (m[k] == null) return; m.w = k;
  const nx = rounds[ri + 1]; if (!nx) return;
  const t = nx[Math.floor(mi / 2)]; t[mi % 2] = m[k];
  // 위 판이 바뀌면 그 뒤 결과는 지워요
  for (let r = ri + 1, j = Math.floor(mi / 2); rounds[r]; j = Math.floor(j / 2), r++) { rounds[r][j].w = null; if (rounds[r + 1]) rounds[r + 1][Math.floor(j / 2)][j % 2] = null; }
}
$('tool').addEventListener('click', e => {
  const t = e.target.closest('button,[data-bk]'); if (!t) return;
  const d = t.dataset;
  if (d.tx) return closeTool();
  if (d.tm) {
    const tm = TS.timer, [a, v] = d.tm.split(':');
    const left = () => TMR ? Math.max(0, Math.ceil((TMR.end - Date.now()) / 1000)) : (tm.left ?? tm.total);
    if (a === 'set') { stopT(); tm.total = tm.left = +v; }
    if (a === 'add') { const n = Math.max(0, left() + +v); if (TMR) TMR.end += +v * 1000; else tm.left = n; if (!TMR) tm.total = Math.max(tm.total, n); }
    if (a === 'reset') { stopT(); tm.left = tm.total; $('tool').classList.remove('flash'); }
    if (a === 'go') { if (TMR) { tm.left = left(); stopT(); } else if (left() > 0) { $('tool').classList.remove('flash'); TMR = { end: Date.now() + left() * 1000, iv: setInterval(tickT, 250) }; } }
    tsave(); return tRender();
  }
  if (d.dr === 'go') {
    const dr = TS.draw, pool0 = dr.mode === 'name' && names().length ? names() : Array.from({ length: +dr.n || 25 }, (_, i) => String(i + 1));
    const pool = dr.noRep ? pool0.filter(x => !dr.used.includes(x)) : pool0;
    if (!pool.length) return toast('모두 뽑았어요! "처음부터"를 눌러 주세요');
    const pick = pool[Math.floor(Math.random() * pool.length)]; let k = 0; t.disabled = true;
    const iv = setInterval(() => { $('drOut').textContent = pool[Math.floor(Math.random() * pool.length)]; if (++k > 18) { clearInterval(iv); dr.last = pick; dr.used.push(pick); tsave(); tRender(); beep(1); } }, 70);
    return;
  }
  if (d.dr === 'clear') { TS.draw.used = []; TS.draw.last = ''; tsave(); return tRender(); }
  if (d.se === 'go') { TS.seats.list = shuffle(names()); tsave(); return tRender(); }
  if (d.se === 'print') { const se = TS.seats, l = se.list.length ? se.list : names(); const rows = []; for (let i = 0; i < l.length; i += se.cols) rows.push(l.slice(i, i + se.cols)); return printH('자리 배치', `<p style="text-align:center;font-weight:700;border:2px solid #333;padding:6px">칠판</p><table>${rows.map(r => `<tr>${r.map(n => `<td style="text-align:center;padding:14px 4px;font-size:16px">${esc(n)}</td>`).join('')}</tr>`).join('')}</table>`); }
  if (d.bk === 'make') { const l = $('bkT').value.split(/\r?\n/).map(x => x.trim()).filter(Boolean); if (l.length < 2) return toast('두 개 이상 적어 주세요'); TS.bracket.rounds = bkBuild(l); tsave(); return tRender(); }
  if (d.bk === 'reset') { TS.bracket.rounds = []; tsave(); return tRender(); }
  if (d.bk?.startsWith('w:')) { const [, ri, mi, k] = d.bk.split(':').map(Number); const m = TS.bracket.rounds[ri][mi]; if (m[0] == null || m[1] == null || !m[k]) return; bkWin(TS.bracket.rounds, ri, mi, k); tsave(); return tRender(); }
});
$('tool').addEventListener('change', e => {
  const d = e.target.dataset;
  if (d.dr) { TS.draw[d.dr] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; if (d.dr === 'mode' || d.dr === 'n') TS.draw.used = []; tsave(); tRender(); }
  if (d.se === 'cols') { TS.seats.cols = Math.min(10, Math.max(2, +e.target.value || 6)); tsave(); tRender(); }
});
function stopT() { if (TMR) { clearInterval(TMR.iv); TMR = null; } }
function tickT() {
  const left = Math.max(0, Math.ceil((TMR.end - Date.now()) / 1000));
  if ($('tmD')) $('tmD').textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  if (left <= 0) { stopT(); TS.timer.left = 0; tsave(); beep(4); $('tool').classList.add('flash'); if (toolK === 'timer') tRender(); }
}

/* ---------- 📝 노트·회의록·일기 + ✨ AI 요약 + 🎙️ 녹음 받아쓰기 (v0.29) ---------- */
const NT = { note: ['📝', '노트'], meeting: ['🗣️', '회의록'], diary: ['📔', '일기'] };
let noteOpen = '', noteF = ls.get('noteF', 'all'), noteQ = '', noteT = null;
function newNote(type, extra = {}) {
  const now = new Date(), hm = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  const n = { id: uid('n'), type, date: today(), title: type === 'meeting' ? `회의록 ${today().slice(5).replace('-', '/')} ${hm}` : type === 'diary' ? `${dLabel(today())} 일기` : '', body: '', created: Date.now(), updated: Date.now(), ...extra };
  put('note', n); noteOpen = n.id; return n;
}
function nRender() {
  const box = $('noteBody'); if (!box) return;
  if (noteOpen && S.notes.find(x => x.id === noteOpen)) return renderNote();
  noteOpen = '';
  const q = noteQ.toLowerCase();
  const l = S.notes.filter(n => (noteF === 'all' || n.type === noteF) && (!q || (n.title + ' ' + n.body).toLowerCase().includes(q))).sort((a, b) => (b.date || '').localeCompare(a.date || '') || (b.updated || 0) - (a.updated || 0));
  box.innerHTML = `<div class="bar"><button class="p" data-nn="note">＋ 노트</button><button class="g" data-nn="meeting">🗣️ 회의록</button><button class="g" data-nn="diary">📔 오늘 일기</button><button class="g" data-nn="rec" style="border-color:#e03131;color:#e03131">🎙️ 회의 녹음</button><button class="g" data-nn="file">📎 녹음 파일</button></div>
  <div class="row2"><input class="fld" id="nQ" placeholder="🔍 노트 찾기" value="${esc(noteQ)}"></div>
  <div class="sub" style="margin-top:8px">${[['all', '전체'], ['note', '📝 노트'], ['meeting', '🗣️ 회의록'], ['diary', '📔 일기']].map(([k, t]) => `<button class="chip ${noteF === k ? 'on' : ''}" data-nf="${k}">${t} ${k === 'all' ? S.notes.length : S.notes.filter(n => n.type === k).length}</button>`).join('')}</div>
  ${l.length ? l.map(n => `<div class="card" data-no="${n.id}" style="cursor:pointer"><h4>${NT[n.type]?.[0] || '📝'} ${esc(n.title || '(제목 없음)')}</h4><div class="meta">${esc(dLabel(n.date))}${n.sum ? ' · ✨ 요약됨' : ''}${REC_Q.some(j => j.noteId === n.id) || REC?.noteId === n.id ? ' · ✍️ 받아쓰는 중' : ''}</div><div style="font-size:13.5px;color:var(--sub);margin-top:4px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical">${esc((n.sum?.summary || n.body || '').replace(/[#*\-]/g, ' ').slice(0, 160))}</div></div>`).join('') : '<div class="box"><div class="none">노트가 없어요. 🎙️ 회의 녹음을 누르면 받아쓰기·요약까지 저절로 해요</div></div>'}
  <p class="hint">🎙️ 녹음: 누르면 바로 녹음 → ⏹ 끝을 누르면 받아쓰기·요약·할 일 뽑기까지 저절로. 폰 녹음 앱이나 클로바노트에서 <b>공유 → AI 딸기</b>로 보내도 돼요. 폰 홈 화면의 AI 딸기 아이콘을 길게 누르면 "🎙️ 회의 녹음"으로 바로 시작해요.</p>
  <input type="file" id="nFile" accept="audio/*,.m4a,.mp3,.wav,.amr,.3gp,.txt,text/plain" hidden>`;
}
function renderNote() {
  const n = S.notes.find(x => x.id === noteOpen); if (!n) { noteOpen = ''; return nRender(); }
  const s = n.sum;
  $('noteBody').innerHTML = `<div class="bar" style="margin-top:0"><button class="g" data-nb="back">← 목록</button><select class="fld" id="nType" style="max-width:130px;margin:0">${Object.entries(NT).map(([k, [i, t]]) => `<option value="${k}" ${n.type === k ? 'selected' : ''}>${i} ${t}</option>`).join('')}</select><input class="fld" type="date" id="nDate" value="${esc(n.date)}" style="max-width:160px;margin:0"></div>
  <input class="fld" id="nTitle" value="${esc(n.title)}" placeholder="제목" style="font-weight:700">
  <div id="recBar" class="hint" style="font-size:13.5px"></div>
  <textarea class="fld" id="nBodyT" rows="14" placeholder="${n.type === 'meeting' ? '회의 내용을 적거나 🎙️ 녹음을 눌러요' : '적으면 저절로 저장돼요'}">${esc(n.body)}</textarea>
  <div class="bar"><button class="p" data-nb="sum">✨ AI 요약</button><button class="g" data-nb="rec" style="color:#e03131">🎙️ 녹음</button><button class="g" data-nb="file">📎 녹음 파일</button><button class="g" data-nb="docx">📄 워드</button><button class="g" data-nb="print">🖨️</button><button class="g" data-nb="del">🗑️</button></div>
  ${s ? `<div class="sumbox"><b>✨ 요약</b>${md(s.summary || '')}${s.decisions?.length ? `<b>📌 정해진 것</b><ul>${s.decisions.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(s.todos?.length || s.events?.length) ? `<b>👉 넣을 것</b>${(s.todos || []).map((x, i) => `<div class="it"><span>✅ ${esc(x.title)}${okDate(x.date) ? ` <small>~${esc(dLabel(x.date))}</small>` : ''}</span>${(s.added || []).includes('t' + i) ? '<small>✔️ 넣음</small>' : `<button class="g" data-nadd="t${i}">할 일로</button>`}</div>`).join('')}${(s.events || []).map((x, i) => `<div class="it"><span>📅 ${esc(okDate(x.date) ? dLabel(x.date) : '날짜?')} ${esc(x.time || '')} ${esc(x.title)}</span>${(s.added || []).includes('e' + i) ? '<small>✔️ 넣음</small>' : okDate(x.date) ? `<button class="g" data-nadd="e${i}">일정으로</button>` : ''}</div>`).join('')}${(s.todos || []).some((_, i) => !(s.added || []).includes('t' + i)) || (s.events || []).some((x, i) => okDate(x.date) && !(s.added || []).includes('e' + i)) ? '<div class="bar"><button class="p" data-nadd="all">모두 넣기</button></div>' : ''}` : ''}</div>` : ''}
  <input type="file" id="nFile" accept="audio/*,.m4a,.mp3,.wav,.amr,.3gp,.txt,text/plain" hidden>`;
  recBar();
}
function flushNote() { // 쓰던 글을 바로 저장
  const n = S.notes.find(x => x.id === noteOpen); if (!n || !$('nBodyT')) return n;
  clearTimeout(noteT);
  const v = { title: $('nTitle').value, body: $('nBodyT').value, date: $('nDate').value || n.date, type: $('nType').value };
  if (v.title !== n.title || v.body !== n.body || v.date !== n.date || v.type !== n.type) { Object.assign(n, v, { updated: Date.now() }); put('note', n); }
  return n;
}
$('pNote').addEventListener('input', e => {
  if (e.target.id === 'nQ') { noteQ = e.target.value; clearTimeout(noteT); noteT = setTimeout(() => { nRender(); const i = $('nQ'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); return; }
  if (/^n(Title|BodyT|Date|Type)$/.test(e.target.id)) { clearTimeout(noteT); noteT = setTimeout(flushNote, 600); }
});
$('pNote').addEventListener('change', e => { if (/^n(Date|Type)$/.test(e.target.id)) flushNote(); if (e.target.id === 'nFile') { const f = e.target.files[0]; e.target.value = ''; if (f) fileIn(f); } });
$('pNote').addEventListener('click', async e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  if ((d = g('nf'))) { noteF = d.nf; ls.set('noteF', noteF); return nRender(); }
  if ((d = g('no'))) { noteOpen = d.no; return nRender(); }
  if ((d = g('nn'))) {
    if (d.nn === 'rec') return scMeeting();
    if (d.nn === 'file') { noteOpen = ''; return $('nFile').click(); }
    if (d.nn === 'diary') { const x = S.notes.find(n => n.type === 'diary' && n.date === today()); if (x) noteOpen = x.id; else newNote('diary'); return nRender(); }
    newNote(d.nn); nRender(); $('nTitle')?.focus(); return;
  }
  if ((d = g('nb'))) {
    const n = flushNote(); if (!n) return;
    if (d.nb === 'back') { noteOpen = ''; if (!n.title.trim() && !n.body.trim() && !REC_Q.some(j => j.noteId === n.id) && REC?.noteId !== n.id) remove('note', n.id); return nRender(); }
    if (d.nb === 'del') { if (REC?.noteId === n.id) return toast('녹음을 먼저 끝내 주세요'); if (confirm(`"${n.title || '이 노트'}"를 지울까요?`)) { remove('note', n.id); noteOpen = ''; nRender(); } return; }
    if (d.nb === 'rec') return recStart(n.id);
    if (d.nb === 'file') return $('nFile').click();
    if (d.nb === 'docx') return downloadDocx(`# ${n.title || '노트'}\n\n${n.sum ? '## 요약\n' + n.sum.summary + '\n\n' + (n.sum.decisions?.length ? '## 정해진 것\n' + n.sum.decisions.map(x => '- ' + x).join('\n') + '\n\n' : '') + '## 내용\n' : ''}${n.body}`);
    if (d.nb === 'print') return printH(n.title || '노트', `<p>${esc(dLabel(n.date))}</p>${n.sum ? `<h2>요약</h2>${md(n.sum.summary || '')}${n.sum.decisions?.length ? `<h2>정해진 것</h2><ul>${n.sum.decisions.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}` : ''}<h2>내용</h2><div class="pre">${esc(n.body)}</div>`);
    if (d.nb === 'sum') {
      if (!n.body.trim()) return toast('내용이 없어요');
      e.target.disabled = true; e.target.textContent = '✨ 요약하는 중…';
      try { await summarize(n); toast('✨ 요약했어요'); } catch (err) { toast('⚠️ ' + err.message, 5000); }
      return renderNote();
    }
  }
  if ((d = g('nadd'))) {
    const n = S.notes.find(x => x.id === noteOpen); if (!n?.sum) return;
    const s = n.sum, added = s.added ||= [], keys = d.nadd === 'all' ? [...(s.todos || []).map((_, i) => 't' + i), ...(s.events || []).map((_, i) => 'e' + i)] : [d.nadd];
    let c = 0;
    for (const k of keys) {
      if (added.includes(k)) continue; const i = +k.slice(1);
      if (k[0] === 't' && s.todos[i]) { put('todo', { id: uid('t'), title: s.todos[i].title, due: okDate(s.todos[i].date) ? s.todos[i].date : '', done: false, from: n.id }); added.push(k); c++; }
      if (k[0] === 'e' && s.events[i] && okDate(s.events[i].date)) { put('event', { id: uid('e'), date: s.events[i].date, time: okTime(s.events[i].time), title: s.events[i].title, from: n.id }); added.push(k); c++; }
    }
    put('note', n); toast(c ? `👉 ${c}개를 넣었어요 (할 일·일정 탭)` : '넣을 게 없어요'); return renderNote();
  }
});
const NSCHEMA = { type: 'OBJECT', properties: { summary: { type: 'STRING' }, decisions: { type: 'ARRAY', items: { type: 'STRING' } }, todos: { type: 'ARRAY', items: { type: 'OBJECT', properties: { title: { type: 'STRING' }, date: { type: 'STRING' } }, required: ['title'] } }, events: { type: 'ARRAY', items: { type: 'OBJECT', properties: { date: { type: 'STRING' }, time: { type: 'STRING' }, title: { type: 'STRING' } }, required: ['title'] } } }, required: ['summary'] };
async function summarize(n) {
  const t = today(), cal = Array.from({ length: 21 }, (_, i) => { const d = addDays(t, i); return `${d}(${WD[dowOf(d)]})`; }).join(', ');
  const sys = `너는 초등학교 선생님의 노트·회의록 정리 비서야. 한국어로, 지어내지 말고 글에 있는 것만.
- summary: 핵심을 마크다운 목록(- )으로 3~10줄. 회의록이면 안건별로 묶어. 받아쓰기라 말이 엉켜 있어도 뜻을 살려 정리해.
- decisions: 정해진 것(결정 사항)을 짧게. 없으면 빈 목록.
- todos: 이 노트를 쓴 사람(선생님 본인)이 해야 할 일. 마감이 나오면 date=YYYY-MM-DD(아래 달력으로 계산), 없으면 비워.
- events: 날짜가 정해진 행사·회의·마감 일정. date=YYYY-MM-DD, time=HH:MM(모르면 비워).
[오늘] ${t}(${WD[dowOf(t)]}) [노트 날짜] ${n.date} [달력] ${cal}`;
  const r = await gemini([{ role: 'user', parts: [{ text: `제목: ${n.title}\n종류: ${NT[n.type]?.[1] || '노트'}\n\n${n.body.slice(0, 120000)}` }] }], { system: sys, schema: NSCHEMA, temp: 0.3, timeout: 150000 });
  n.sum = { summary: r.summary || r.reply || '', decisions: r.decisions || [], todos: r.todos || [], events: r.events || [], added: [], at: Date.now() };
  put('note', n);
}
// 🎙️ 녹음 → 5분씩 끊어 16kHz wav로 바꿔 제미나이에 받아쓰기 (wav는 제미나이가 꼭 알아듣는 형식이라 폰·PC 어디서든 같아요)
const SEG_MS = 5 * 60 * 1000, REC_Q = [], REC_FAIL = [], WANT_SUM = new Set();
let REC = null, qBusy = false, qNow = '';
const TSYS = '너는 회의 녹음을 받아쓰는 비서야. 들리는 한국어를 빠짐없이 그대로 받아써. 말하는 사람이 바뀌면 줄을 바꾸고, 구분되면 "화자1:"처럼 앞에 붙여. 음·어 같은 군더더기는 빼. 잘 안 들리면 (안 들림). 말이 없으면 빈 글자. JSON {text}로만 답해.';
async function recStart(noteId) {
  if (REC) { toast('이미 녹음 중이에요'); return goNote(REC.noteId); }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return toast('이 브라우저는 녹음을 못 해요 (크롬을 써 주세요)', 4000);
  if (!ls.get('gkey')) { toast('먼저 🙋 나 → 🤖 AI에서 무료 제미나이 키를 넣어 주세요', 4000); return openSet(); }
  let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { return toast('마이크를 쓸 수 없어요. 주소창 옆 🔒에서 마이크를 허락해 주세요', 5000); }
  REC = { noteId, stream, on: true, start: Date.now(), seg: 0, wake: null };
  try { REC.wake = await navigator.wakeLock?.request('screen'); } catch (e) {}
  recSeg(); REC.tick = setInterval(recBar, 1000); recBar();
  toast('🎙️ 녹음 시작! 화면을 켜 둔 채로 두세요 (5분마다 받아쓰기해요)', 4000);
}
function recSeg() {
  let mr; try { mr = new MediaRecorder(REC.stream, { audioBitsPerSecond: 32000 }); } catch (e) { mr = new MediaRecorder(REC.stream); }
  const parts = [], idx = ++REC.seg, noteId = REC.noteId;
  mr.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
  mr.onstop = () => {
    const blob = new Blob(parts, { type: mr.mimeType || 'audio/webm' });
    if (blob.size > 3000) { REC_Q.push({ blob, noteId, idx, name: `녹음-${idx}.webm` }); pumpQ(); }
    if (REC && REC.on) recSeg(); else if (REC) recEnd();
  };
  REC.mr = mr; mr.start(1000);
  REC.segT = setTimeout(() => { if (mr.state !== 'inactive') mr.stop(); }, SEG_MS);
}
function recStop() { if (!REC) return; REC.on = false; clearTimeout(REC.segT); if (REC.mr && REC.mr.state !== 'inactive') REC.mr.stop(); else recEnd(); }
function recEnd() {
  REC.stream.getTracks().forEach(t => t.stop()); clearInterval(REC.tick); try { REC.wake?.release(); } catch (e) {}
  const id = REC.noteId; REC = null; WANT_SUM.add(id); recBar(); pumpQ();
  toast('⏹ 녹음 끝! 받아쓰기·요약을 마저 해요(앱을 닫지 마세요)', 4000);
}
document.addEventListener('visibilitychange', async () => { if (REC && document.visibilityState === 'visible' && !REC.wake) try { REC.wake = await navigator.wakeLock?.request('screen'); } catch (e) {} });
function goNote(id) { noteOpen = id; goPage('pNote'); }
$('recGo').onclick = () => { const id = REC?.noteId || REC_Q[0]?.noteId || qNow; if (id) goNote(id); };
$('recStopB').onclick = () => recStop();
function recBar() {
  const mm = REC ? Math.floor((Date.now() - REC.start) / 1000) : 0;
  const parts = [];
  if (REC) parts.push(`🔴 녹음 중 ${Math.floor(mm / 60)}:${pad(mm % 60)}`);
  if (REC_Q.length || qBusy) parts.push(qNow === 'sum' ? '✨ 요약 중' : `✍️ 받아쓰는 중${REC_Q.length > 1 ? ` (${REC_Q.length}개 남음)` : ''}`);
  if (REC_FAIL.length) parts.push(`⚠️ ${REC_FAIL.length}개 실패`);
  const txt = parts.join(' · ');
  $('recPill').classList.toggle('show', !!txt); $('recPill').classList.toggle('idle', !REC); $('recTxt').textContent = txt; $('recStopB').style.display = REC ? '' : 'none';
  const b = $('recBar');
  if (b) b.innerHTML = txt ? `${esc(txt)} ${REC && REC.noteId === noteOpen ? '<button class="chip" id="recStop2" style="color:#c92a2a;border-color:#c92a2a">⏹ 녹음 끝내기</button>' : ''}${REC_FAIL.length ? ' <button class="chip" id="recRetry">🔁 다시</button> <button class="chip" id="recSave">⬇️ 녹음 파일 받기</button>' : ''}` : '';
  if ($('recStop2')) $('recStop2').onclick = recStop;
  if ($('recRetry')) $('recRetry').onclick = () => { REC_Q.push(...REC_FAIL.splice(0)); pumpQ(); };
  if ($('recSave')) $('recSave').onclick = () => REC_FAIL.forEach(j => { const a = document.createElement('a'); a.href = URL.createObjectURL(j.blob); a.download = j.name || 'rec.webm'; a.click(); });
}
async function pumpQ() {
  if (qBusy) return; qBusy = true; recBar();
  try {
    while (REC_Q.length) {
      const j = REC_Q[0]; qNow = j.noteId; recBar();
      try {
        const txt = j.file ? await transcribeBig(j.blob) : await transcribe(j.blob, j.wav);
        appendNote(j.noteId, txt); REC_Q.shift();
      } catch (e) { REC_Q.shift(); REC_FAIL.push(j); toast('⚠️ 받아쓰기 실패: ' + e.message, 6000); }
    }
    for (const id of [...WANT_SUM]) {
      if (REC?.noteId === id || REC_Q.some(j => j.noteId === id)) continue;
      WANT_SUM.delete(id);
      const n = S.notes.find(x => x.id === id); if (!n || !n.body.trim()) continue;
      qNow = 'sum'; recBar();
      try { await summarize(n); if (noteOpen === id && $('pNote').classList.contains('on')) renderNote(); toast('✨ 받아쓰기·요약 끝! 👉 넣을 것을 확인해 주세요', 5000); }
      catch (e) { toast('⚠️ 요약 실패: ' + e.message + ' (✨ AI 요약을 다시 눌러 주세요)', 6000); }
    }
  } finally { qBusy = false; qNow = ''; recBar(); if (REC_Q.length) pumpQ(); }
}
function appendNote(id, txt) {
  txt = (txt || '').trim(); if (!txt) return;
  if (noteOpen === id) flushNote();
  const n = S.notes.find(x => x.id === id); if (!n) return;
  n.body = (n.body.trim() ? n.body.trimEnd() + '\n\n' : '') + txt; n.updated = Date.now(); put('note', n);
  const t = $('nBodyT'); if (t && noteOpen === id) { const end = t.selectionStart >= t.value.length - 1; t.value = n.body; if (end) t.scrollTop = t.scrollHeight; }
}
async function toWav(blob, maxSec = 300) { // 어떤 녹음이든 → 16kHz 한 채널 wav 조각들
  const ab = await blob.arrayBuffer();
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac; try { ac = new AC({ sampleRate: 16000 }); } catch (e) { ac = new AC(); }
  let buf; try { buf = await new Promise((ok, no) => { const p = ac.decodeAudioData(ab, ok, no); if (p?.then) p.then(ok, no); }); } finally { try { ac.close(); } catch (e) {} }
  const ch = buf.numberOfChannels, n0 = buf.length, sr0 = buf.sampleRate, mono = new Float32Array(n0);
  for (let c = 0; c < ch; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n0; i++) mono[i] += d[i] / ch; }
  let pcm = mono;
  if (sr0 !== 16000) { const r = sr0 / 16000, n = Math.floor(n0 / r); pcm = new Float32Array(n); for (let i = 0; i < n; i++) { const a = Math.floor(i * r), b = Math.min(n0, Math.floor((i + 1) * r)); let s = 0; for (let k = a; k < b; k++) s += mono[k]; pcm[i] = s / Math.max(1, b - a); } }
  const out = [], step = 16000 * maxSec;
  for (let o = 0; o < pcm.length; o += step) {
    const part = pcm.subarray(o, Math.min(pcm.length, o + step)), dv = new DataView(new ArrayBuffer(44 + part.length * 2));
    const w = (p, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(p + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + part.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
    dv.setUint32(24, 16000, true); dv.setUint32(28, 32000, true); dv.setUint16(32, 2, true); dv.setUint16(34, 16, true); w(36, 'data'); dv.setUint32(40, part.length * 2, true);
    for (let i = 0; i < part.length; i++) dv.setInt16(44 + i * 2, Math.max(-1, Math.min(1, part[i])) * 0x7fff, true);
    out.push(new Blob([dv], { type: 'audio/wav' }));
  }
  return out;
}
const b64 = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(blob); });
async function transcribe(blob, isWav) {
  const parts = isWav ? [blob] : await toWav(blob);
  const texts = [];
  for (const w of parts) {
    if (w.size < 16000) continue; // 0.5초도 안 되는 조각
    const r = await gemini([{ role: 'user', parts: [{ inline_data: { mime_type: 'audio/wav', data: await b64(w) } }, { text: '이 녹음을 받아써 줘.' }] }], { system: TSYS, schema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temp: 0.1, timeout: 180000 });
    texts.push((r.text ?? r.reply ?? '').trim());
  }
  return texts.filter(Boolean).join('\n');
}
async function transcribeBig(file) { // 아주 큰 녹음 파일 → 제미나이 파일 올리기(무료)로 한 번에
  const key = ls.get('gkey'); if (!key) throw new Error('AI 키가 없어요');
  const mime = file.type && /^audio\//.test(file.type) ? file.type.replace('x-m4a', 'mp4') : 'audio/mp4';
  const bd = 'b' + Math.random().toString(36).slice(2);
  const body = new Blob([`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify({ file: { display_name: 'meeting' } })}\r\n--${bd}\r\nContent-Type: ${mime}\r\n\r\n`, file, `\r\n--${bd}--\r\n`]);
  const up = await fetch('https://generativelanguage.googleapis.com/upload/v1beta/files?uploadType=multipart', { method: 'POST', headers: { 'x-goog-api-key': key, 'X-Goog-Upload-Protocol': 'multipart', 'Content-Type': `multipart/related; boundary=${bd}` }, body });
  if (!up.ok) throw new Error(`녹음 파일을 구글에 못 올렸어요(${up.status})`);
  let f = (await up.json()).file;
  for (let i = 0; i < 100 && f.state === 'PROCESSING'; i++) { await sleep(3000); f = await (await fetch(`https://generativelanguage.googleapis.com/v1beta/${f.name}`, { headers: { 'x-goog-api-key': key } })).json(); }
  if (f.state !== 'ACTIVE') throw new Error('구글이 녹음 파일을 읽지 못했어요');
  const r = await gemini([{ role: 'user', parts: [{ file_data: { mime_type: f.mimeType || mime, file_uri: f.uri } }, { text: '이 회의 녹음을 받아써 줘. 길면 말한 내용을 빠짐없이 요지 중심으로 적어 줘.' }] }], { system: TSYS, schema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temp: 0.1, timeout: 300000 });
  return (r.text ?? r.reply ?? '').trim();
}
async function fileIn(f, noteId) { // 📎 녹음 파일·글 파일 → 노트
  const isText = /^text\//.test(f.type) || /\.txt$/i.test(f.name);
  if (!noteId) { const x = S.notes.find(n => n.id === noteOpen); noteId = x ? x.id : newNote('meeting', { title: f.name.replace(/\.[^.]+$/, '').slice(0, 60) || '회의록' }).id; }
  noteOpen = noteId; goPage('pNote');
  if (isText) { appendNote(noteId, await f.text()); WANT_SUM.add(noteId); pumpQ(); return toast('📝 글을 넣고 AI가 정리해요'); }
  if (!ls.get('gkey')) { toast('먼저 🙋 나 → 🤖 AI에서 무료 제미나이 키를 넣어 주세요', 4000); return openSet(); }
  toast('🎧 녹음 파일을 받아써요. 길면 몇 분 걸려요', 4000);
  if (f.size <= 20e6) {
    try { const parts = await toWav(f); parts.forEach((w, i) => REC_Q.push({ blob: w, wav: true, noteId, idx: i + 1, name: f.name })); }
    catch (e) { REC_Q.push({ blob: f, file: true, noteId, name: f.name }); }
  } else REC_Q.push({ blob: f, file: true, noteId, name: f.name });
  WANT_SUM.add(noteId); pumpQ(); recBar();
}
async function scMeeting() { const n = newNote('meeting'); goPage('pNote'); await recStart(n.id); }
window.addEventListener('beforeunload', e => { if (REC || REC_Q.length || qBusy) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- 📤 공유 받기 (클로바노트 글·녹음 앱 파일·사진) ---------- */
async function takeShare() {
  let c, mr; try { c = await caches.open('ai-share'); mr = await c.match('/__share/meta'); } catch (e) { return; }
  if (!mr) return;
  const meta = await mr.json(), files = [];
  for (let i = 0; i < (meta.files || []).length; i++) { const r = await c.match('/__share/f' + i); if (r) files.push(new File([await r.blob()], meta.files[i].name || 'file', { type: meta.files[i].type || '' })); }
  for (const k of await c.keys()) await c.delete(k);
  const text = [meta.title, meta.text, meta.url].filter(Boolean).join('\n').trim();
  const audio = files.find(f => /^audio\//.test(f.type) || /\.(m4a|mp3|wav|amr|3gp|aac|ogg|webm)$/i.test(f.name));
  if (audio) return fileIn(audio, newNote('meeting', { title: (meta.title || audio.name.replace(/\.[^.]+$/, '')).slice(0, 60) }).id);
  const txtf = files.find(f => /^text\//.test(f.type) || /\.txt$/i.test(f.name));
  const body = (text + (txtf ? '\n\n' + await txtf.text() : '')).trim();
  if (txtf || body.length > 400) { // 클로바노트 같은 긴 기록 → 회의록 노트로 저장하고 정리
    const n = newNote('meeting', { title: (meta.title || body.split('\n')[0] || '공유받은 기록').slice(0, 60), body }); goNote(n.id); WANT_SUM.add(n.id); pumpQ();
    return toast('📝 회의록 노트로 저장하고 AI가 정리해요', 4000);
  }
  const other = files.find(f => /^image\//.test(f.type) || f.type === 'application/pdf');
    if (body || other) scToChat((body ? body + '\n\n' : '') + (body ? '위 내용 정리해 줘.' : ''), other && other.size <= 20e6 ? other : null);
}

/* ---------- 🤖 AI가 아는 학교 정보 ---------- */
function scPrompt() {
  const t = today(), sc = isSchool(), out = [];
  out.push(`[오늘] ${schoolDay(t) ? '학교 가는 날' : '쉬는 날(주말·방학·휴일)'}${MAUTO().on ? ` · 모드는 ${MAUTO().start}~${MAUTO().end} 학교 시간에 저절로 바뀜` : ''}`);
  const tt = ttFor(t); if (sc && tt.some(Boolean)) out.push(`[오늘 시간표] ${tt.map((x, i) => x ? `${i + 1}교시 ${x}` : '').filter(Boolean).join(', ')}`);
  if (SCH().code) {
    const ml = NC.meal?.[t]; if (ml) out.push(`[오늘 급식] ${ml.join(', ')}`);
    const ml2 = NC.meal?.[addDays(t, 1)]; if (sc && ml2) out.push(`[내일 급식] ${ml2.join(', ')}`);
    const up = neisEvents().filter(e => e.date >= t && e.date <= addDays(t, sc ? 45 : 14));
    out.push(`[학사일정] ${up.map(e => `${e.date} ${e.title}${e.off ? '(쉬는 날)' : ''}`).join(' / ') || '(없음)'}`);
  }
  if (sc) {
    const a = attSummary(t); if (roster().length) out.push(`[오늘 출결] ${a || '모두 출석(적은 것 없음)'} / 우리 반 ${roster().length}명${attTodo().length ? ` / 서류·나이스 챙길 출결 ${attTodo().length}건` : ''}`);
    const ns = S.notes.filter(n => n.date >= addDays(t, -14)).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    if (ns.length) out.push(`[최근 노트] ${ns.map(n => `${n.date} ${n.title}${n.sum?.summary ? ': ' + n.sum.summary.replace(/\s+/g, ' ').slice(0, 160) : ''}`).join(' / ')}`);
    if (window.clsPrompt) out.push(...clsPrompt()); // 제출 확인·오늘 진도·예산 (학생 이름·비밀번호는 안 보내요)
  }
  return out.length ? out.join('\n') + '\n' : '';
}

/* ---------- 🏫⇄🏠 계정·캘린더 나누기 + 시간 따라 저절로 바꾸기 (v0.27) ----------
   ls/settings 'use' = {'g:메일주소': 'school'|'life', 'p:폰캘린더id': …} — 없으면 두 모드 모두
   ls/settings 'modeAuto' = {on, start, end} — 학교 가는 날(평일 - 나이스 방학·휴업일·공휴일) start~end는 🏫, 나머지는 🏠
   손으로 바꾸면(ls mode.at) 다음 경계(start 또는 end)까지 그대로예요.
   settings 'sdays' = {off:[쉬는 평일], days:{날짜:{m:급식, t:시간표}}} — 서버 아침 브리핑이 학교 날/쉬는 날을 알게 올려요 */
const USE = () => { try { return JSON.parse(ls.get('use') || '{}'); } catch (e) { return {}; } };
const MAUTO = () => { try { return { on: true, start: '08:30', end: '16:40', ...JSON.parse(ls.get('modeAuto') || '{}') }; } catch (e) { return { on: true, start: '08:30', end: '16:40' }; } };
function useOf(x) { // 구글·폰 일정(·구글 할 일)이 어느 모드 것인지 ('' = 둘 다)
  const u = USE();
  if (x.p) return u['p:' + x.cal] || '';
  const a = G.accounts.find(y => y.id === x.account);
  return a ? u['g:' + String(a.email).toLowerCase()] || '' : '';
}
let OFF = null;
function offSet() { // 평일인데 쉬는 날: 나이스 휴업일·공휴일 + 방학식(종업식) 다음 날 ~ 개학 전날
  if (OFF) return OFF;
  const s = [...(NC.sched || [])].sort((a, b) => a.d.localeCompare(b.d)), off = new Set();
  s.forEach((x, i) => {
    if (x.off || (/방학|대체공휴|재량휴업/.test(x.n) && !/방학식/.test(x.n))) off.add(x.d);
    if (/방학식|종업식/.test(x.n)) {
      const nx = s.find((y, k) => k > i && y.d > x.d && /개학/.test(y.n));
      const end = nx ? addDays(nx.d, -1) : addDays(`${curAY(x.d) + 1}-03-01`, -1);
      for (let d = addDays(x.d, 1), n = 0; d <= end && n < 90; d = addDays(d, 1), n++) off.add(d);
    }
  });
  return (OFF = off);
}
const schoolDay = d => { const w = dowOf(d); return w >= 1 && w <= 5 && !offSet().has(d); };
function autoState(now = new Date()) {
  const A = MAUTO(); if (!A.on) return null;
  const t = ymd(now), hm = pad(now.getHours()) + ':' + pad(now.getMinutes()), at = (d, h) => new Date(d + 'T' + h).getTime();
  const since = hm >= A.end ? at(t, A.end) : hm >= A.start ? at(t, A.start) : at(addDays(t, -1), A.end);
  return { m: schoolDay(t) && hm >= A.start && hm < A.end ? 'school' : 'life', since };
}
function modeUntil() { // 손으로 바꿨을 때 "언제까지" 안내
  const A = MAUTO(); if (!A.on) return '';
  const n = new Date(), hm = pad(n.getHours()) + ':' + pad(n.getMinutes());
  const nx = hm < A.start ? '오늘 ' + A.start : hm < A.end ? '오늘 ' + A.end : '내일 ' + A.start;
  return ` — ${nx}부터는 다시 저절로`;
}
// 1분마다(그리고 앱으로 돌아올 때) 지금 모드가 바뀌었는지 봐요
function modeTick() {
  const sc = isSchool();
  if (sc !== document.documentElement.classList.contains('school')) { applyMode(); toast(sc ? '🏫 학교 시간이라 학교 모드로 바꿨어요' : '🏠 학교 시간이 끝나서 일상 모드로 바꿨어요', 3500); }
}
setInterval(modeTick, 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { OFF = null; modeTick(); } });
// 서버에서 받은 설정(pullProfile이 불러요)
function scPull(st) {
  setTimeout(pushSdays, 2000); // 로그인한 뒤라 이제 올릴 수 있어요
  let ch = false;
  for (const k of ['use', 'modeAuto']) if (st[k] && JSON.stringify(st[k]) !== ls.get(k)) { ls.set(k, JSON.stringify(st[k])); ch = true; }
  if (ch) { modeTick(); if ($('pPlan').classList.contains('on') || $('pTodo').classList.contains('on')) renderPlan(); if ($('maBox')?.open) maRender(); }
}
// 서버 브리핑용: 쉬는 평일 + 앞으로 12일 급식·시간표 (바뀌었을 때만 올려요)
function pushSdays() {
  if (!owner) return;
  const t = today(), days = {};
  for (let i = 0; i < 12; i++) {
    const d = addDays(t, i), m = NC.meal?.[d], tt = ttFor(d);
    if (m?.length || tt.some(Boolean)) days[d] = { ...(m?.length ? { m: m.slice(0, 6) } : {}), ...(tt.some(Boolean) ? { t: tt.map(x => x || '') } : {}) };
  }
  const sd = { off: [...offSet()].filter(d => d >= addDays(t, -1) && dowOf(d) % 6).sort().slice(0, 200), days };
  const j = JSON.stringify(sd); if (j === ls.get('sdaysSent')) return;
  pushProfile({ sdays: { ...sd, at: t } }).then(() => ls.set('sdaysSent', j)).catch(() => {});
}
setInterval(pushSdays, 30 * 60e3);
function maRender() {
  const A = MAUTO(), u = USE(), t = today();
  $('maOn').checked = A.on; $('maS').value = A.start; $('maE').value = A.end;
  const wk = Array.from({ length: 14 }, (_, i) => addDays(t, i)).filter(d => dowOf(d) % 6);
  const offs = [...offSet()].filter(d => d >= t && dowOf(d) % 6).sort();
  $('maDays').innerHTML = `앞으로 2주: ${wk.map(d => `${+d.slice(8)}일(${WD[dowOf(d)]})${schoolDay(d) ? '🏫' : '🏠'}`).join(' ')}`
    + (offs.length ? `<br>다음 쉬는 평일: ${offs.slice(0, 6).map(d => `${+d.slice(5, 7)}/${+d.slice(8)}`).join(', ')}${offs.length > 6 ? ` 외 ${offs.length - 6}일` : ''}` : '')
    + (SCH().code ? '' : '<br>⚠️ 학교(나이스)를 고르지 않아서 방학·휴일을 몰라요 — 🙋 나 → 🛠️ 설정 → 🏫 학교에서 골라 주세요');
  const sel = (k, name, color) => `<div class="add" style="margin-top:6px;align-items:center">${dotH(color)}<span class="grow" style="font-size:14px">${esc(name)}</span><select data-use="${esc(k)}">${[['', '🏫🏠 둘 다'], ['school', '🏫 학교'], ['life', '🏠 일상'], ...(k.startsWith('p:') ? [['sep', '👥 다른 사람 것(따로)']] : [])].map(([v, l]) => `<option value="${v}" ${(u[k] || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>`;
  const gm = new Set(G.accounts.map(a => String(a.email).toLowerCase()));
  const cals = [], seen = new Set();
  for (const r of P) for (const c of r.calendars || []) {
    if (c.visible === false || seen.has(String(c.id))) continue;
    if (c.type === 'com.google' && gm.has(String(c.account || '').toLowerCase())) continue; // 구글 계정으로 이미 나눠요
    seen.add(String(c.id)); cals.push(c);
  }
  $('useList').innerHTML = (G.accounts.length ? '<div class="hint" style="margin-top:6px">🗓️ 구글 계정</div>' + G.accounts.map(a => sel('g:' + String(a.email).toLowerCase(), `${aName(a)} (${a.email})`, a.color)).join('') : '')
    + (cals.length ? '<div class="hint" style="margin-top:8px">📱 폰 캘린더</div>' + cals.map(c => sel('p:' + c.id, c.name || '폰 캘린더', c.color)).join('') : '')
    || '<div class="hint">연결된 구글 계정·폰 캘린더가 없어요.</div>';
}
function maSave(patch) {
  if (patch.use) ls.set('use', JSON.stringify(patch.use));
  if (patch.modeAuto) ls.set('modeAuto', JSON.stringify(patch.modeAuto));
  if (owner) pushProfile(patch).catch(() => {});
  modeTick(); if ($('pPlan').classList.contains('on') || $('pTodo').classList.contains('on')) renderPlan();
}
function maWire() { // 딸기: 쪽지가 열릴 때마다 이어 줘요
$('useList').addEventListener('change', e => {
  const s = e.target.closest('[data-use]'); if (!s) return;
  const u = USE(); if (s.value) u[s.dataset.use] = s.value; else delete u[s.dataset.use];
  maSave({ use: u }); toast('저장했어요');
});
for (const id of ['maOn', 'maS', 'maE']) $(id).addEventListener('change', () => {
  const s = $('maS').value || '08:30', e = $('maE').value || '16:40';
  if (s >= e) return toast('끝나는 시각이 시작보다 늦어야 해요');
  maSave({ modeAuto: { on: $('maOn').checked, start: s, end: e } }); maRender(); toast($('maOn').checked ? '🔁 시간 따라 저절로 바꿔요' : '손으로만 바꿔요');
});
}

/* ---------- 시작 ---------- */
applyMode(); // 시간 따라 저절로(autoState)가 이제 있으니 다시
neisRefresh().then(pushSdays);
setInterval(() => { neisRefresh(); if ($('pClass').classList.contains('on') && clsTab === 'today' && document.visibilityState === 'visible' && !document.activeElement?.closest?.('#pClass')) cRender(); }, 5 * 60 * 1000);
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('shared') || q.get('rec') || q.get('note') || q.get('tab') === 'att') history.replaceState(null, '', location.pathname + (q.get('shared') ? '?s=1' : '?s=10'));
  const go = () => setTimeout(() => {
  if (q.get('shared')) takeShare();
  else if (q.get('rec')) scMeeting();
  else if (q.get('note')) { newNote('note'); goPage('pNote'); }
  else if (q.get('tab') === 'att') goAtt();
  }, 900);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); // (v0.40.3) 딸기 「🏫 AI 비서 출결 열기」 → 🏫 학급 ✅ 출결로 바로
})();

/* ===================== AI 비서 class.js ===================== */
/* 🏫 학급 탭 더하기 (v0.29, 노션 교무수첩에서 골라 옴) — school.js 다음에 읽혀요.
   school.js의 전역(CL, roster, CFN, cRender, clsTab, clsDay, printH, csvDown, copyText, csMask, ttFor, curAY …)을 그대로 써요.
   저장은 모두 S.cls(kind 'class')에 t로 나눠요:
     chk  📮 제출 확인 {title, due, made, got:{번호:날짜}, closed, memo}
     prog 📖 진도표   {subj, rows:[{u 단원, c 학습 내용, p 쪽수, d 한 날}]}
     eval 📊 평가     {subj, kind, title, date, scale, res:{번호:값}, note:{번호:글}}
     op   📝 종합의견 {subj, ay, sem, text:{번호:글}}  (id = op_학년도_학기_과목)
     res  🧩 수업 자료 {subj, title, url, memo, date}
     bud  💰 예산     {name, total, ay, spends:[{id, date, title, cat, price, qty, memo}]}
     vault 🔐 비밀번호 {v:2, salt, iv, ct} — 잠금 비밀번호 없이 바로 열리지만, 서버·백업엔 섞은 글자로만 저장(v:1은 예전 잠금 비밀번호 방식 → 한 번 열면 v:2로 바뀜)
   data-x… 속성만 써요(school.js의 data-cs·data-f… 와 안 겹치게). */



const SUBJ0 = ['국어', '수학', '사회', '과학', '영어', '도덕', '음악', '미술', '체육', '실과', '통합', '창체'];
const won = n => (Math.round(+n || 0)).toLocaleString('ko-KR') + '원';
const cls = t => S.cls.filter(x => x.t === t);
const semOf = d => { const m = +(d || today()).slice(5, 7); return m >= 3 && m <= 8 ? 1 : 2; };
const nameOf = no => roster().find(s => String(s.no) === String(no))?.name || `${no}번`;
const subjNorm = s => String(s || '').replace(/\s|전담|\(.*?\)/g, '');
const dday = d => { if (!d) return ''; const n = Math.round((new Date(d + 'T00:00') - new Date(today() + 'T00:00')) / 864e5); return n === 0 ? 'D-day' : n > 0 ? `D-${n}` : `${-n}일 지남`; };
const bar = (n, all, warn) => `<div class="pbar ${warn ? 'warn' : ''}"><i style="width:${all ? Math.min(100, Math.round(n / all * 100)) : 0}%"></i></div>`;
function subjList(extra = []) { return [...new Set([...SUBJ0, ...cls('prog').map(x => x.subj), ...cls('eval').map(x => x.subj), ...cls('res').map(x => x.subj), ...extra].filter(Boolean))]; }
const subjDL = id => `<datalist id="${id}">${subjList().map(s => `<option value="${esc(s)}">`).join('')}</datalist>`;
const needRoster = () => roster().length ? '' : '<div class="banner2">📋 명렬표를 먼저 넣어 주세요. <button class="chip" data-ct-go="roster">명렬표 넣기</button></div>';

/* ============ 📮 제출 확인 ============ */
let ckOpen = '';
const ckGot = x => roster().filter(s => x.got?.[s.no]).length;
function cChk() {
  const r = roster(), x = ckOpen && CL(ckOpen);
  if (x) {
    const got = ckGot(x), miss = r.filter(s => !x.got?.[s.no]);
    return `<div class="bar" style="margin-top:0"><button class="g" data-xck="back">← 목록</button><button class="g" data-xck="all">✅ 모두 냄</button><button class="g" data-xck="none">↺ 모두 지우기</button><button class="g" data-xck="copy">📋 안 낸 학생 복사</button><button class="g" data-xck="print">🖨️</button><button class="g" data-xck="close">${x.closed ? '📂 다시 열기' : '📦 다 걷었어요'}</button><button class="g" data-xck="del">🗑️</button></div>
    <input class="fld" id="ckTitle" value="${esc(x.title)}" style="font-weight:700">
    <div class="row2"><label style="font-size:13.5px">마감</label><input class="fld" type="date" id="ckDue" value="${esc(x.due || '')}" style="max-width:170px"><span class="hint">${esc(dday(x.due))}</span></div>
    <div style="margin-top:8px;font-size:15px"><b>${got}</b> / ${r.length}명 냄 ${miss.length ? `· 안 낸 학생 <b style="color:#e03131">${miss.length}명</b>` : '· 다 냈어요 🎉'}</div>${bar(got, r.length)}
    ${needRoster() || `<div class="stugrid">${r.map(s => `<button class="${x.got?.[s.no] ? 'ok' : ''}" data-xckt="${s.no}" title="${x.got?.[s.no] ? esc(x.got[s.no]) + ' 냄' : ''}">${s.no}. ${esc(s.name)}</button>`).join('')}</div>`}
    <textarea class="fld" id="ckMemo" rows="2" placeholder="메모 (예: 3명은 내일 가져오기로 함)">${esc(x.memo || '')}</textarea>
    <p class="hint">이름을 누르면 냄 ✓ / 다시 누르면 취소. 낸 날짜가 같이 저장돼요.</p>`;
  }
  const l = cls('chk'), open = l.filter(y => !y.closed).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), done = l.filter(y => y.closed).sort((a, b) => (b.due || b.made || '').localeCompare(a.due || a.made || ''));
  const card = y => { const g = ckGot(y), od = y.due && y.due < today() && g < r.length; return `<div class="card" data-xcko="${y.id}" style="cursor:pointer"><h4>📮 ${esc(y.title)}</h4><div class="meta">${y.due ? `마감 ${esc(dLabel(y.due))} · <span style="${od ? 'color:#e03131;font-weight:700' : ''}">${esc(dday(y.due))}</span> · ` : ''}${g}/${r.length}명 냄${r.length - g > 0 ? ` · 안 냄 ${r.length - g}` : ' 🎉'}</div>${bar(g, r.length, od)}</div>`; };
  return `${needRoster()}<div class="card"><h4>＋ 새로 걷을 것</h4><div class="row2"><input class="fld" id="ckNew" placeholder="예: 현장체험학습 동의서, 방과후 신청서"><input class="fld" type="date" id="ckNewDue" value="${today()}" style="max-width:170px" title="마감 (그대로 두면 오늘)"><button class="p" data-xck="new" style="padding:9px 14px">만들기</button></div><div class="hint">가정통신문 회신·동의서·숙제처럼 학생마다 냈는지 확인할 것을 만들어요. 오늘 화면과 AI 비서도 안 낸 수를 알아요.</div></div>
  ${open.length ? open.map(card).join('') : '<div class="box"><div class="none">걷는 중인 게 없어요</div></div>'}
  ${done.length ? `<details class="fold"><summary>📦 다 걷은 것 ${done.length}개</summary>${done.map(card).join('')}</details>` : ''}`;
}
function ckSave(patch) { const x = CL(ckOpen); if (x) put('class', { ...x, ...patch }); }

/* ============ 📖 진도표 ============ */
let pgSel = ls.get('pgSel', ''), pgF = 'all';
function progParse(txt) {
  let rows = txt.split(/\r?\n/).map(l => l.split('\t').map(x => x.trim())).filter(r => r.some(Boolean));
  if (!rows.length) return [];
  let map = null;
  const h = rows[0], has = re => h.findIndex(x => re.test(x));
  if (h.some(x => /단원|학습|차시|주제|쪽|페이지|내용/.test(x)) && h.length > 1 && !h.some(x => /\d{2,}/.test(x) && x.length > 8)) {
    map = { u: has(/단원/), c: has(/학습\s*내용|학습\s*주제|차시\s*명|주제|내용|학습/), p: has(/쪽|페이지|교과서/) };
    rows.shift();
  }
  let lastU = '';
  return rows.map(r => {
    let o;
    if (map) o = { u: map.u >= 0 ? r[map.u] || '' : '', c: map.c >= 0 ? r[map.c] || '' : '', p: map.p >= 0 ? r[map.p] || '' : '' };
    else if (r.length >= 3) o = { u: r[0], c: r[1], p: r[2] };
    else if (r.length === 2) o = { u: r[0], c: r[1], p: '' };
    else o = { u: '', c: r[0], p: '' };
    if (o.u) lastU = o.u; else o.u = lastU; // 엑셀에서 합친 칸은 위 단원을 이어 써요
    return { ...o, d: '' };
  }).filter(o => o.c || o.u);
}
const progs = () => cls('prog').filter(x => !x.arch).sort((a, b) => subjList().indexOf(a.subj) - subjList().indexOf(b.subj));
function progToday(d) { // 오늘 시간표 과목마다 나갈 진도 (오늘 한 것 + 다음 것)
  const tt = ttFor(d), cnt = {}, out = [];
  tt.forEach(s => { if (s) cnt[subjNorm(s)] = (cnt[subjNorm(s)] || 0) + 1; });
  for (const p of progs()) {
    const k = Object.keys(cnt).find(t => t && (t.includes(subjNorm(p.subj)) || subjNorm(p.subj).includes(t))); if (!k) continue;
    const doneToday = p.rows.map((r, i) => ({ r, i })).filter(o => o.r.d === d), rest = p.rows.map((r, i) => ({ r, i })).filter(o => !o.r.d).slice(0, Math.max(0, cnt[k] - doneToday.length));
    out.push({ p, n: cnt[k], items: [...doneToday, ...rest] });
  }
  return out;
}
function cProg() {
  const l = progs(); if (!l.find(x => x.id === pgSel)) pgSel = l[0]?.id || '';
  const x = CL(pgSel);
  let h = `<div class="sub" style="flex-wrap:wrap">${l.map(p => { const dn = p.rows.filter(r => r.d).length; return `<button class="chip ${p.id === pgSel ? 'on' : ''}" data-xpgs="${p.id}">${esc(p.subj)} <small>${p.rows.length ? Math.round(dn / p.rows.length * 100) : 0}%</small></button>`; }).join('')}<button class="chip" data-xpg="new">＋ 과목</button></div>`;
  if (!x || pgSel === 'new') {
    return h + `<div class="card"><h4>＋ 진도표 넣기</h4><input class="fld" id="pgSubj" list="pgSubjL" placeholder="과목 (예: 국어)">${subjDL('pgSubjL')}
    <textarea class="fld" id="pgPaste" rows="8" placeholder="엑셀·한글 진도표에서 '단원 | 학습 내용 | 쪽수' 칸을 복사해서 붙여넣기 (제목 줄이 있으면 알아서 맞춰요)&#10;칸이 하나면 한 줄 = 한 차시"></textarea>
    <div class="bar"><button class="p" data-xpg="add">넣기</button><button class="g" data-filein="pgPaste">📂 파일에서 넣기</button></div><div class="hint">오늘 시간표에 이 과목이 있으면 ☀️ 오늘 화면에 그날 나갈 진도가 떠요. 교육과정 진도표 파일(PDF·한글)은 📁 서류철에 걸어 둬도 돼요.</div></div>`;
  }
  const dn = x.rows.filter(r => r.d).length, nx = x.rows.findIndex(r => !r.d);
  h += `<div class="card"><div style="display:flex;align-items:center;gap:8px"><h4 style="flex:1;margin:0">📖 ${esc(x.subj)}</h4><span class="hint">${dn}/${x.rows.length}차시</span></div>${bar(dn, x.rows.length)}
  ${nx >= 0 ? `<div style="margin-top:8px">👉 다음: <b>${esc(x.rows[nx].u)}</b> ${esc(x.rows[nx].c)} ${x.rows[nx].p ? `<small>(${esc(x.rows[nx].p)}쪽)</small>` : ''} <button class="chip" data-xpgd="${nx}">✓ 했어요</button></div>` : '<div style="margin-top:8px">🎉 진도를 다 나갔어요</div>'}</div>
  <div class="sub" style="flex-wrap:wrap">${[['all', '전체'], ['left', '남은 것'], ['done', '한 것']].map(([k, t]) => `<button class="chip ${pgF === k ? 'on' : ''}" data-xpgf="${k}">${t}</button>`).join('')}<button class="chip" data-xpg="paste">📋 더 붙여넣기</button><button class="chip" data-xpg="ren">✏️ 과목 이름</button><button class="chip" data-xpg="print">🖨️</button><button class="chip" data-xpg="del">🗑️</button></div>
  <div id="pgMore" style="display:none"><textarea class="fld" id="pgPaste" rows="6" placeholder="붙여넣으면 지금 진도표 아래에 이어 붙여요"></textarea><div class="bar"><button class="p" data-xpg="append">이어 붙이기</button><button class="g" data-filein="pgPaste">📂 파일에서 넣기</button><button class="g" data-xpg="replace">통째로 바꾸기</button></div></div>
  <div style="overflow-x:auto"><table class="tt prt" style="min-width:420px"><thead><tr><th style="width:38px">#</th><th style="width:28%">단원</th><th>학습 내용</th><th style="width:70px">쪽</th><th style="width:76px">했어요</th></tr></thead><tbody>
  ${x.rows.map((r, i) => ({ r, i })).filter(({ r }) => pgF === 'all' || (pgF === 'left' ? !r.d : r.d)).map(({ r, i }) => `<tr class="${r.d ? 'done' : i === nx ? 'next' : ''}"><td>${i + 1}</td><td style="text-align:left">${esc(r.u)}</td><td style="text-align:left">${esc(r.c)}</td><td>${esc(r.p)}</td><td style="text-decoration:none"><button class="del" data-xpgd="${i}" style="text-decoration:none">${r.d ? '✅ ' + esc(r.d.slice(5).replace('-', '/')) : '⬜'}</button></td></tr>`).join('')}</tbody></table></div>`;
  return h;
}
function pgToggle(id, i, day = today()) { const x = CL(id); if (!x?.rows[i]) return; const rows = x.rows.map(r => ({ ...r })); rows[i].d = rows[i].d ? '' : day; put('class', { ...x, rows }); }

/* ============ 📊 평가 ============ */
const EKINDS = ['수행평가', '단원평가', '지필평가', '형성평가', '관찰평가', '기타'];
const SCALES = { '상중하': ['상', '중', '하'], '3단계': ['잘함', '보통', '노력요함'], '4단계': ['매우잘함', '잘함', '보통', '노력요함'], '통과': ['통과', '미통과'], '점수': null };
let evOpen = '', evView = ls.get('evView', 'list'), evSubj = '', evSem = '', evKind = '';
// (v0.33) 점수 평가: 만점(x.max, 없으면 100) · 줄 세우기(ls evSort: no 번호순 | score 점수 높은 순) · 점수만 복사(알림장용)
let evSort = ls.get('evSort', 'no'), evAvg = ls.get('evAvg') === '1'; // evAvg: 복사할 때 평균 넣기 (v0.33.1)
const evMax = x => +x.max > 0 ? +x.max : 100;
const evNum = v => v === undefined || v === null || v === '' || isNaN(+v) ? null : +v;
function evOrder(x, r) {
  if (SCALES[x.scale] || evSort !== 'score') return r;
  return [...r].sort((a, b) => { const va = evNum(x.res?.[a.no]), vb = evNum(x.res?.[b.no]); return (vb ?? -1e9) - (va ?? -1e9) || (+a.no || 0) - (+b.no || 0); });
}
function evCopyText(x) {
  const r = evOrder(x, rosterFor(curAY(x.date))).filter(s => evNum(x.res?.[s.no]) !== null);
  const head = `${x.subj} ${x.title || x.kind} (${evMax(x)}점 만점)`;
  const body = evSort === 'score' ? r.map(s => `${evNum(x.res[s.no])}점`).join('\n') : r.map(s => `${s.no}번 ${evNum(x.res[s.no])}점`).join('\n'); // 한 줄에 하나씩
  const avg = r.length ? Math.round(r.reduce((a, s) => a + evNum(x.res[s.no]), 0) / r.length * 10) / 10 : 0;
  return { text: `${head}\n${body}${evAvg && r.length ? `\n평균 ${avg}점` : ''}`, n: r.length };
}
const evSemKey = x => `${curAY(x.date)}-${semOf(x.date)}`;
const nowSem = () => `${curAY()}-${semOf()}`;
const semLabel = k => { const [y, s] = k.split('-'); return `${y}학년도 ${s}학기`; };
const evals = (sem = evSem || nowSem()) => cls('eval').filter(x => evSemKey(x) === sem);
function evStat(x) {
  const r = rosterFor(curAY(x.date)), vals = r.map(s => x.res?.[s.no]).filter(v => v !== undefined && v !== '');
  if (!SCALES[x.scale]) { const n = vals.map(Number).filter(v => !isNaN(v)); return `${evMax(x)}점 만점 · ${vals.length}/${r.length}명${n.length ? ` · 평균 ${Math.round(n.reduce((a, b) => a + b, 0) / n.length * 10) / 10}점 · 최고 ${Math.max(...n)} · 최저 ${Math.min(...n)}` : ''}`; }
  return `${vals.length}/${r.length}명 · ${SCALES[x.scale].map(v => `${v} ${vals.filter(z => z === v).length}`).join(' · ')}`;
}
function cEval() {
  const sems = [...new Set([nowSem(), ...cls('eval').map(evSemKey)])].sort().reverse();
  let h = `<div class="sub" style="flex-wrap:wrap">${[['list', '📋 평가'], ['stu', '👤 학생별'], ['op', '📝 과목별 종합의견']].map(([k, t]) => `<button class="chip ${evView === k && !evOpen ? 'on' : ''}" data-xevv="${k}">${t}</button>`).join('')}
  <select class="fld" id="evSem" style="max-width:190px;margin:0;padding:6px 8px">${sems.map(k => `<option value="${k}" ${(evSem || nowSem()) === k ? 'selected' : ''}>${semLabel(k)}</option>`).join('')}</select></div>`;
  const x = evOpen && CL(evOpen);
  if (x) return h + evDetail(x);
  if (evView === 'stu') return h + evStudents();
  if (evView === 'op') return h + evOpinions();
  const l = evals(), subs = [...new Set(l.map(y => y.subj))];
  h += `<div class="card"><h4>＋ 새 평가</h4><div class="row2"><input class="fld" id="xeS" list="evSL" placeholder="과목" style="max-width:120px" value="${esc(evSubj)}">${subjDL('evSL')}<select class="fld" id="xeK" style="max-width:130px">${EKINDS.map(k => `<option>${k}</option>`).join('')}</select><input class="fld" type="date" id="xeD" value="${today()}" style="max-width:160px"></div>
  <input class="fld" id="xeT" placeholder="평가 이름 (예: 3단원 글 요약하기, 2단원 단원평가)">
  <div class="row2"><label style="font-size:13.5px">결과 적는 법</label><select class="fld" id="xeSc" style="max-width:220px">${Object.keys(SCALES).map(k => `<option value="${k}">${k === '점수' ? '점수(숫자)' : k + ' (' + SCALES[k].join('/') + ')'}</option>`).join('')}</select><span id="xeMaxW" style="display:none;align-items:center;gap:4px;font-size:13.5px"><input class="fld" type="number" id="xeMax" value="100" min="1" style="width:80px;margin:0">점 만점</span><button class="p" data-xev="new" style="padding:9px 14px">만들기</button></div></div>
  ${needRoster()}
  <div class="sub" style="flex-wrap:wrap"><button class="chip ${!evSubj ? 'on' : ''}" data-xevs="">전체 ${l.length}</button>${subs.map(s => `<button class="chip ${evSubj === s ? 'on' : ''}" data-xevs="${esc(s)}">${esc(s)} ${l.filter(y => y.subj === s).length}</button>`).join('')}</div>
  <div class="sub" style="flex-wrap:wrap"><button class="chip ${!evKind ? 'on' : ''}" data-xevk="">모든 종류</button>${EKINDS.filter(k => l.some(y => y.kind === k)).map(k => `<button class="chip ${evKind === k ? 'on' : ''}" data-xevk="${k}">${k}</button>`).join('')}</div>`;
  const vis = l.filter(y => (!evSubj || y.subj === evSubj) && (!evKind || y.kind === evKind)).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  h += vis.length ? vis.map(y => `<div class="card" data-xevo="${y.id}" style="cursor:pointer"><h4>${esc(y.subj)} · ${esc(y.title || y.kind)}</h4><div class="meta">${esc(y.kind)} · ${esc(dLabel(y.date))} · ${esc(evStat(y))}</div>${bar(roster().filter(s => (y.res?.[s.no] ?? '') !== '').length, roster().length)}</div>`).join('') : '<div class="box"><div class="none">이번 학기 평가가 없어요</div></div>';
  return h;
}
function evDetail(x) {
  const r = rosterFor(curAY(x.date)), sc = SCALES[x.scale];
  return `<div class="bar"><button class="g" data-xev="back">← 목록</button>${sc ? `<button class="g" data-xev="fill">빈 칸 모두 '${sc[0]}'</button>` : ''}<button class="g" data-xev="csv">⬇️ 엑셀</button><button class="g" data-xev="print">🖨️</button><button class="g" data-xev="del">🗑️</button></div>
  ${sc ? '' : `<div class="row2" style="align-items:center;flex-wrap:wrap;gap:6px"><span style="font-size:13.5px;display:flex;align-items:center;gap:4px"><input class="fld" type="number" id="evEM" value="${evMax(x)}" min="1" style="width:80px;margin:0">점 만점</span><button class="chip ${evSort !== 'score' ? 'on' : ''}" data-xevsort="no">🔢 번호순</button><button class="chip ${evSort === 'score' ? 'on' : ''}" data-xevsort="score">⬇️ 점수 높은 순</button><button class="p" data-xev="copy" style="padding:7px 12px">📋 점수만 복사</button><label style="font-size:13.5px;display:flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" id="evAvgChk" ${evAvg ? 'checked' : ''}>평균 넣기</label></div><div class="hint">📋 점수만 복사: 이름 없이 ${evSort === 'score' ? '높은 점수부터' : '번호 순서로 "1번 95점"처럼'} 한 줄에 하나씩${evAvg ? ', 맨 끝에 평균까지' : ''} 복사돼요 — 알림장에 붙여넣어요</div>`}
  <div class="row2"><input class="fld" id="evES" value="${esc(x.subj)}" list="evSL2" style="max-width:110px">${subjDL('evSL2')}<select class="fld" id="evEK" style="max-width:120px">${EKINDS.map(k => `<option ${x.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select><input class="fld" type="date" id="evED" value="${esc(x.date)}" style="max-width:160px"></div>
  <input class="fld" id="evET" value="${esc(x.title || '')}" placeholder="평가 이름" style="font-weight:700">
  <div class="hint" id="evStat" style="margin-top:6px">${esc(evStat(x))}</div>
  ${needRoster() || `<div class="box">${evOrder(x, r).map(s => { const v = x.res?.[s.no] ?? ''; return `<div class="erow"><span class="nm">${s.no}. ${esc(s.name)}</span>${sc ? sc.map(o => `<button class="chip ${v === o ? 'on' : ''}" data-xevr="${s.no}:${esc(o)}">${o}</button>`).join('') : `<input type="number" data-xevn="${s.no}" value="${esc(v)}" style="width:80px${evNum(v) !== null && (evNum(v) > evMax(x) || evNum(v) < 0) ? ';color:#e03131;font-weight:700' : ''}" placeholder="점수"><span class="hint" style="margin:0 4px 0 2px">/ ${evMax(x)}</span>`}<input data-xevm="${s.no}" value="${esc(x.note?.[s.no] || '')}" placeholder="메모(잘한 점·보충할 점)" style="flex:1;min-width:120px"></div>`; }).join('')}</div>`}
  <p class="hint">메모는 📝 과목별 종합의견 초안을 쓸 때 근거로 써요.</p>`;
}
function evStudents() {
  const r = rosterFor(+(evSem || nowSem()).split('-')[0]), l = evals().filter(y => !evSubj || y.subj === evSubj).sort((a, b) => a.subj.localeCompare(b.subj) || (a.date || '').localeCompare(b.date || ''));
  if (!l.length) return '<div class="box"><div class="none">이번 학기 평가가 없어요</div></div>';
  const subs = [...new Set(evals().map(y => y.subj))];
  return `<div class="sub" style="flex-wrap:wrap"><button class="chip ${!evSubj ? 'on' : ''}" data-xevs="">전체</button>${subs.map(s => `<button class="chip ${evSubj === s ? 'on' : ''}" data-xevs="${esc(s)}">${esc(s)}</button>`).join('')}<button class="chip" data-xev="stucsv">⬇️ 엑셀</button></div>
  ${needRoster() || `<div style="overflow-x:auto"><table class="tt" style="min-width:${120 + l.length * 90}px"><thead><tr><th style="width:110px">학생</th>${l.map(y => `<th title="${esc(y.title)}" style="font-size:12px">${esc(y.subj)}<br>${esc((y.title || y.kind).slice(0, 10))}</th>`).join('')}</tr></thead><tbody>${r.map(s => `<tr><td style="text-align:left"><button class="nm" data-one="${s.no}" title="이 학생 한눈에 보기">${s.no}. ${esc(s.name)}</button></td>${l.map(y => `<td>${esc(y.res?.[s.no] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`}`;
}
const opId = (sem, subj) => `op_${sem}_${subj}`;
function evOpinions() {
  const sem = evSem || nowSem(), subs = [...new Set([...evals().map(y => y.subj), ...cls('op').filter(o => `${o.ay}-${o.sem}` === sem).map(o => o.subj)])];
  if (!evSubj || !subs.includes(evSubj)) evSubj = subs[0] || '';
  let h = `<div class="sub" style="flex-wrap:wrap">${subs.map(s => `<button class="chip ${evSubj === s ? 'on' : ''}" data-xevs="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  if (!evSubj) return h + '<div class="box"><div class="none">이번 학기 평가를 먼저 넣으면 과목이 생겨요</div></div>';
  const o = CL(opId(sem, evSubj)) || {}, l = evals().filter(y => y.subj === evSubj), r = rosterFor(+(evSem || nowSem()).split('-')[0]), empty = r.filter(s => !o.text?.[s.no]).length;
  h += `<div class="hint">평가 결과와 메모를 바탕으로 ✨ 초안을 써 줘요. 이름은 AI에게 보내지 않아요. 초안은 꼭 읽고 고쳐 주세요. 나이스엔 복사해서 붙여넣어요.</div>
  <div class="bar"><button class="p" data-xop="allai">✨ 빈 칸 모두 초안 (${empty}명 · AI ${empty}번)</button><button class="g" data-xop="copy">📋 모두 복사</button><button class="g" data-xop="csv">⬇️ 엑셀</button></div>${needRoster()}`;
  h += r.map(s => { const res = l.map(y => `${y.title || y.kind} ${y.res?.[s.no] ?? '-'}`).join(' · '), t = o.text?.[s.no] || ''; return `<div class="card"><div class="meta"><b style="color:var(--text)">${s.no}. ${esc(s.name)}</b> · ${esc(res) || '평가 없음'}</div><textarea class="fld" data-xopt="${s.no}" rows="3" placeholder="${esc(evSubj)} 종합의견">${esc(t)}</textarea><div class="row2" style="justify-content:space-between"><small class="hint" data-xopn="${s.no}">${t.length}자</small><span><button class="chip" data-xopai="${s.no}">✨ 초안</button> <button class="chip" data-xopc="${s.no}">📋</button></span></div></div>`; }).join('');
  return h;
}
async function opDraft(no) {
  const sem = evSem || nowSem(), l = evals().filter(y => y.subj === evSubj);
  const facts = l.map(y => `- ${y.kind} "${y.title || ''}" (${y.date}): ${y.res?.[no] ?? '결과 없음'}${SCALES[y.scale] ? ` (척도: ${SCALES[y.scale].join('/')})` : '점'}${y.note?.[no] ? ` / 교사 메모: ${csMask(y.note[no])}` : ''}`).join('\n');
  const r = await gemini([{ role: 'user', parts: [{ text: `과목: ${evSubj}\n${semLabel(sem)}\n평가 결과:\n${facts || '(평가 없음)'}` }] }], { system: '너는 초등학교 교사의 학교생활기록부 "교과학습발달상황(과목별 특기사항)" 초안 도우미야. 받은 평가 이름(성취 내용)과 결과, 교사 메모에 있는 사실만 근거로 그 학생이 할 수 있는 것·잘한 것·성장한 모습을 구체적으로 써. 학생 이름·점수·등급(상중하) 글자는 쓰지 말고, 낮은 결과는 "~하는 데 노력이 필요함"처럼 부드럽게 쓰거나 성장 가능성으로 표현해. 문장 끝은 ~함/~임/~음. 없는 내용은 지어내지 마. 2~4문장, 300자 안. JSON {text}로만 답해.', schema: { type: 'OBJECT', properties: { text: { type: 'STRING' } }, required: ['text'] }, temp: 0.5 });
  const txt = (r.text || r.reply || '').trim(); if (!txt) return;
  const id = opId(sem, evSubj), o = CL(id) || { id, t: 'op', subj: evSubj, ay: +sem.split('-')[0], sem: +sem.split('-')[1], text: {} };
  put('class', { ...o, text: { ...(o.text || {}), [no]: txt } });
}

/* ============ 🧩 수업 자료 ============ */
let rsF = '', rsQ = '', rsRes = [];
function cRes() {
  const l = cls('res'), subs = [...new Set(l.map(x => x.subj || '기타'))].sort((a, b) => subjList().indexOf(a) - subjList().indexOf(b));
  const q = rsQ.toLowerCase(), vis = l.filter(x => (!rsF || (x.subj || '기타') === rsF) && (!q || `${x.title} ${x.memo} ${x.url}`.toLowerCase().includes(q))).sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return `<div class="sub" style="flex-wrap:wrap"><button class="chip ${!rsF ? 'on' : ''}" data-xrsf="">전체 ${l.length}</button>${subs.map(s => `<button class="chip ${rsF === s ? 'on' : ''}" data-xrsf="${esc(s)}">${esc(s)} ${l.filter(x => (x.subj || '기타') === s).length}</button>`).join('')}</div>
  <input class="fld" id="rsQ" placeholder="🔍 자료 찾기" value="${esc(rsQ)}" style="margin-top:0">
  <div class="box" style="margin-top:8px">${vis.length ? vis.map(x => `<div class="row"><span class="when">${x.src === 'drive' ? '🗂️' : '🔗'}</span><div class="t"><div><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title)}</a></div><small>${esc(x.subj || '기타')}${x.memo ? ' · ' + esc(x.memo) : ''} · ${esc(x.date || '')}</small></div><button class="del" data-xrse="${x.id}" title="고치기">✏️</button><button class="del" data-xrsd="${x.id}" title="빼기">✕</button></div>`).join('') : '<div class="none">자료가 없어요</div>'}</div>
  <div class="card" style="margin-top:10px"><h4>🔗 자료 걸기</h4><div class="row2"><input class="fld" id="rsS" list="rsSL" placeholder="과목·분류 (예: 국어, 교실놀이)" value="${esc(rsF)}" style="max-width:190px">${subjDL('rsSL').replace('</datalist>', '<option value="학급경영"><option value="교실놀이"></datalist>')}<input class="fld" id="rsT" placeholder="이름 (예: 3단원 요약 학습지)"></div>
  <input class="fld" id="rsU" placeholder="https://… (인디스쿨·유튜브·패들렛·드라이브 주소)"><input class="fld" id="rsM" placeholder="메모 (선택)">
  <div class="bar"><button class="p" data-xrs="add">걸기</button></div></div>
  <div class="card"><h4>🔍 구글 드라이브에서 찾아 걸기</h4><div class="row2"><input class="fld" id="rsDQ" placeholder="파일 이름"><button class="g" data-xrs="find" style="padding:9px 12px">찾기</button></div><div id="rsFound"></div></div>`;
}

/* ============ 💰 예산 ============ */
let bdOpen = '';
const SPCATS = ['강사료', '교재교구구입비', '협의회비', '물품구입비', '운영비', '간식비', '체험활동비', '기타'];
const bdUsed = x => (x.spends || []).reduce((a, s) => a + (+s.price || 0) * (+s.qty || 1), 0);
function cBud() {
  const x = bdOpen && CL(bdOpen);
  if (x) {
    const used = bdUsed(x), left = (+x.total || 0) - used, sp = [...(x.spends || [])].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    return `<div class="bar" style="margin-top:0"><button class="g" data-xbd="back">← 목록</button><button class="g" data-xbd="csv">⬇️ 엑셀</button><button class="g" data-xbd="print">🖨️</button><button class="g" data-xbd="del">🗑️</button></div>
    <div class="row2"><input class="fld" id="bdName" value="${esc(x.name)}" style="font-weight:700"><input class="fld money" id="bdTotal" type="number" value="${esc(x.total)}" style="max-width:160px" title="총액"></div>
    <div class="card" style="margin-top:8px"><div class="money" style="display:flex;gap:14px;flex-wrap:wrap;font-size:15px"><span>총액 <b>${won(x.total)}</b></span><span>쓴 돈 <b>${won(used)}</b></span><span>남은 돈 <b style="color:${left < 0 ? '#e03131' : 'var(--main)'}">${won(left)}</b></span></div>${bar(used, +x.total || 1, left < 0)}${left < 0 ? '<div class="hint" style="color:#e03131">⚠️ 예산보다 더 썼어요</div>' : ''}</div>
    <div class="card"><h4>＋ 지출(품의) 넣기</h4><div class="row2"><input class="fld" type="date" id="spD" value="${today()}" style="max-width:160px"><input class="fld" id="spT" placeholder="품의명 (예: 쑥쑥교실 강사료 1차)"></div>
    <div class="row2"><input class="fld" id="spC" list="spCL" placeholder="항목" style="max-width:150px"><datalist id="spCL">${SPCATS.map(c => `<option value="${c}">`).join('')}</datalist><input class="fld money" id="spP" type="number" placeholder="단가" style="max-width:120px"> × <input class="fld" id="spQ" type="number" value="1" style="max-width:70px"> = <b id="spSum" class="money">0원</b></div>
    <div class="row2"><input class="fld" id="spM" placeholder="메모 (선택, 예: 에듀파인 품의번호)"><button class="p" data-xbd="spadd" style="padding:9px 14px">넣기</button></div></div>
    <div style="overflow-x:auto"><table class="tt" style="min-width:520px"><thead><tr><th style="width:84px">날짜</th><th>품의명</th><th style="width:100px">항목</th><th style="width:90px">단가</th><th style="width:50px">수량</th><th style="width:100px">금액</th><th style="width:36px"></th></tr></thead><tbody>
    ${sp.length ? sp.map(s => `<tr><td style="font-size:12px">${esc((s.date || '').slice(5).replace('-', '/'))}</td><td style="text-align:left">${esc(s.title)}${s.memo ? `<br><small class="hint">${esc(s.memo)}</small>` : ''}</td><td style="font-size:12px">${esc(s.cat || '')}</td><td class="money">${won(s.price)}</td><td>${esc(s.qty || 1)}</td><td class="money"><b>${won((+s.price || 0) * (+s.qty || 1))}</b></td><td><button class="del" data-xspd="${s.id}">✕</button></td></tr>`).join('') : '<tr><td colspan="7" class="none">지출이 없어요</td></tr>'}</tbody></table></div>`;
  }
  const ay = curAY(), l = cls('bud').sort((a, b) => (b.ay || 0) - (a.ay || 0) || a.name.localeCompare(b.name)), cur = l.filter(y => (y.ay || ay) === ay), old = l.filter(y => (y.ay || ay) !== ay);
  const card = y => { const u = bdUsed(y), lf = (+y.total || 0) - u; return `<div class="card" data-xbdo="${y.id}" style="cursor:pointer"><h4>💰 ${esc(y.name)}</h4><div class="meta money">총 ${won(y.total)} · 쓴 돈 ${won(u)} · <b style="color:${lf < 0 ? '#e03131' : 'var(--main)'}">남은 돈 ${won(lf)}</b> · 지출 ${(y.spends || []).length}건</div>${bar(u, +y.total || 1, lf < 0)}</div>`; };
  const sum = cur.reduce((a, y) => [a[0] + (+y.total || 0), a[1] + bdUsed(y)], [0, 0]);
  return `<div class="card"><h4>＋ 새 사업(예산)</h4><div class="row2"><input class="fld" id="bdNew" placeholder="사업 이름 (예: 두드림 교실, 학년 체험학습)"><input class="fld money" id="bdNewT" type="number" placeholder="총액(원)" style="max-width:150px"><button class="p" data-xbd="new" style="padding:9px 14px">만들기</button></div></div>
  ${cur.length ? `<div class="hint money">${ay}학년도 ${cur.length}개 사업 · 총 ${won(sum[0])} · 쓴 돈 ${won(sum[1])} · 남은 돈 ${won(sum[0] - sum[1])}</div>` + cur.map(card).join('') : '<div class="box"><div class="none">올해 사업이 없어요</div></div>'}
  ${old.length ? `<details class="fold"><summary>지난 학년도 ${old.length}개</summary>${old.map(card).join('')}</details>` : ''}`;
}
function bdSave(patch) { const x = CL(bdOpen); if (x) put('class', { ...x, ...patch }); }

/* ============ 🔐 비밀번호 (v0.29.1: 잠금 비밀번호 없이 바로 열려요 — 서버·백업엔 섞은 글자로만 저장) ============ */
let VK = null, vtBusy = false, vtErr = '', vtEdit = '', vtShow = new Set(), vtG = '', vtQ = '', vtBulk = false;
const VGRP = ['사이트', '교실·컴퓨터', '기타'], VAPP = 'ai-secretary-vault-v2';
const enc8 = new TextEncoder(), dec8 = new TextDecoder();
const b64e = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode.apply(null, u8.subarray(i, i + 8192)); return btoa(s); };
const b64d = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function vKey(pass, salt, iterations = 310000) {
  const base = await crypto.subtle.importKey('raw', enc8.encode(pass), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
const vAppKey = salt => vKey(VAPP, salt, 20000); // 앱이 정한 열쇠 — 폰·PC 어디서든 로그인만 되면 열려요
async function vSeal(list) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, VK.key, enc8.encode(JSON.stringify(list))));
  const o = { id: 'cls_vault', t: 'vault', v: 2, salt: VK.salt, iv: b64e(iv), ct: b64e(ct), n: list.length, at: Date.now() };
  put('class', o); VK.list = list; VK.iv = o.iv;
}
async function vDec(x, key) { return JSON.parse(dec8.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64d(x.iv) }, key, b64d(x.ct)))); }
async function vAuto() { // 바로 열기 (없으면 빈 보관함)
  if (vtBusy) return; vtBusy = true; vtErr = '';
  try {
    const x = CL('cls_vault');
    if (!x) { const salt = crypto.getRandomValues(new Uint8Array(16)); VK = { key: await vAppKey(salt), salt: b64e(salt), iv: '', list: [] }; }
    else if (x.v === 2) { const key = await vAppKey(b64d(x.salt)); VK = { key, salt: x.salt, iv: x.iv, list: await vDec(x, key) }; }
  } catch (e) { vtErr = '보관함을 열지 못했어요: ' + (e.message || e); }
  vtBusy = false; if (clsTab === 'pw' && $('pClass').classList.contains('on')) cRender();
}
async function vSync() { // 다른 기기에서 바뀌었으면 다시 열어요
  const x = CL('cls_vault'); if (!VK || !x || x.iv === VK.iv) return;
  if (x.salt !== VK.salt || x.v !== 2) { VK = null; return; }
  try { VK.list = await vDec(x, VK.key); VK.iv = x.iv; } catch (e) { VK = null; }
}
// 📋 여러 개 한 번에 넣기 (v0.35): 구글 시트·엑셀에서 복사한 표(칸은 탭) → [{grp, site, user, pw, url, memo}]
function vtKeyOf(h) {
  h = String(h || '').replace(/\s/g, '').toLowerCase();
  if (/비밀번호|비번|암호|패스워드|password|^pw$|^pass$/.test(h)) return 'pw';
  if (/아이디|계정|^id$|user|로그인/.test(h)) return 'user';
  if (/주소|url|링크|홈페이지/.test(h)) return 'url';
  if (/메모|비고|참고|설명/.test(h)) return 'memo';
  if (/분류|구분|종류|그룹/.test(h)) return 'grp';
  if (/사이트|이름|장소|서비스|항목|어디|기관/.test(h)) return 'site';
  return '';
}
const vtGrpOf = (g, site) => VGRP.includes(g) ? g : /교실|컴퓨터|pc|bios|윈도우|와이파이|wifi|프린터|도어락|사물함/i.test(`${g} ${site}`) ? '교실·컴퓨터' : g && /기타/.test(g) ? '기타' : '사이트';
function vtParse(txt) {
  let rows = String(txt || '').replace(/\r/g, '').split('\n').map(l => l.split('\t').map(c => c.trim())).filter(r => r.some(Boolean));
  if (!rows.length) return { list: [], skip: 0 };
  const hi = rows.slice(0, 5).findIndex(r => { const k = r.map(vtKeyOf); return k.includes('pw') && k.filter(Boolean).length >= 2; });
  let cols;
  if (hi >= 0) {
    cols = rows[hi].map(vtKeyOf); rows = rows.slice(hi + 1);
    if (!cols.includes('site')) { const i = cols.findIndex(c => !c); if (i >= 0) cols[i] = 'site'; }
  } else cols = Math.max(...rows.map(r => r.length)) <= 2 ? ['site', 'pw'] : ['site', 'user', 'pw', 'url', 'memo'];
  let skip = 0; const list = [];
  for (const r of rows) {
    const o = {}; cols.forEach((k, i) => { if (k && r[i] && !o[k]) o[k] = r[i]; });
    if (!o.url && /^https?:\/\//i.test(o.site || '')) o.url = o.site;
    if (!o.site && o.url) o.site = o.url.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0];
    if (!o.site && o.user) o.site = o.user;
    if (!o.site || !o.pw) { skip++; continue; }
    list.push({ grp: vtGrpOf(o.grp || '', o.site), site: o.site, user: o.user || '', pw: o.pw, url: o.url || '', memo: o.memo || '' });
  }
  return { list, skip };
}
function cPw() {
  const x = CL('cls_vault');
  if (!crypto?.subtle) return '<div class="banner2">이 브라우저에서는 보관함을 쓸 수 없어요 (https 주소의 크롬을 써 주세요)</div>';
  if (x && x.v !== 2 && !VK) return `<div class="card"><h4>🔑 예전 잠금 비밀번호로 한 번만 열어 주세요</h4><div class="hint">이제 잠금 비밀번호 없이 바로 열려요. 예전에 넣은 ${x.n ?? ''}개를 옮기려면 그때 정한 잠금 비밀번호를 한 번만 넣어 주세요.</div>
    <div class="row2"><input class="fld" type="password" id="vtP" placeholder="예전 잠금 비밀번호" autocomplete="current-password"><button class="p" data-xvt="open" style="padding:9px 14px">열기</button></div>
    <div class="bar"><button class="g" data-xvt="reset">잊었어요 — 비우고 새로 시작</button></div></div>`;
  if (vtErr) return `<div class="banner2">${esc(vtErr)} <button class="chip" data-xvt="retry">다시</button></div>`;
  if (!VK) { vAuto(); return '<div class="box"><div class="none">여는 중…</div></div>'; }
  const q = vtQ.toLowerCase(), l = VK.list.filter(y => (!vtG || (y.grp || '사이트') === vtG) && (!q || `${y.site} ${y.user} ${y.memo}`.toLowerCase().includes(q)));
  const e = vtEdit ? VK.list.find(y => y.id === vtEdit) || {} : {};
  return `<div class="sub" style="flex-wrap:wrap;margin-top:0"><button class="chip ${!vtG ? 'on' : ''}" data-xvtg="">전체 ${VK.list.length}</button>${VGRP.map(g => `<button class="chip ${vtG === g ? 'on' : ''}" data-xvtg="${g}">${g} ${VK.list.filter(y => (y.grp || '사이트') === g).length}</button>`).join('')}</div>
  <input class="fld" id="vtQ" placeholder="🔍 찾기" value="${esc(vtQ)}" style="margin-top:0">
  <div class="box" style="margin-top:8px">${l.length ? l.map(y => `<div class="row"><div class="t"><div><b>${/^https?:\/\//.test(y.url || '') ? `<a href="${esc(y.url)}" target="_blank" rel="noopener">${esc(y.site)}</a>` : esc(y.site)}</b> <small class="hint">${esc(y.grp || '사이트')}</small></div>
    <small>${y.user ? `🆔 <span class="pw">${esc(y.user)}</span> <button class="del" data-xvtc="u:${y.id}" title="아이디 복사">📋</button> · ` : ''}🔑 <span class="pw">${vtShow.has(y.id) ? esc(y.pw) : '••••••••'}</span> <button class="del" data-xvts="${y.id}" title="보기">${vtShow.has(y.id) ? '🙈' : '👁️'}</button><button class="del" data-xvtc="p:${y.id}" title="비밀번호 복사">📋</button>${y.memo ? ' · ' + esc(y.memo) : ''}</small></div>
    <button class="del" data-xvte="${y.id}">✏️</button><button class="del" data-xvtd="${y.id}">✕</button></div>`).join('') : '<div class="none">없어요</div>'}</div>
  <div class="card" style="margin-top:10px"><h4>${vtEdit ? '✏️ 고치기' : '＋ 넣기'}</h4>
  <div class="row2"><select class="fld" id="vtGrp" style="max-width:140px">${VGRP.map(g => `<option ${(e.grp || vtG || '사이트') === g ? 'selected' : ''}>${g}</option>`).join('')}</select><input class="fld" id="vtSite" list="vtSL" placeholder="사이트·장소 (예: 아이스크림, 교실 PC, BIOS)" value="${esc(e.site || '')}"><datalist id="vtSL">${['아이스크림', '아이스크림몰', '티셀파', '인디스쿨', '에듀넷', '나이스', '업무포털', '교실 컴퓨터', 'BIOS', '윈도우', '창의체험실', '와이파이'].map(s => `<option value="${s}">`).join('')}</datalist></div>
  <div class="row2"><input class="fld" id="vtUser" placeholder="아이디 (선택)" value="${esc(e.user || '')}" autocomplete="off"><input class="fld pw" id="vtPw" placeholder="비밀번호" value="${esc(e.pw || '')}" autocomplete="off"></div>
  <input class="fld" id="vtUrl" placeholder="주소 (선택, https://…)" value="${esc(e.url || '')}"><input class="fld" id="vtMemo" placeholder="메모 (선택)" value="${esc(e.memo || '')}">
  <div class="bar"><button class="p" data-xvt="save">저장</button>${vtEdit ? '<button class="g" data-xvt="cancel">취소</button>' : ''}${vtEdit ? '' : `<button class="g" data-xvt="bulkopen">📋 여러 개 한 번에 넣기</button>`}</div></div>
  ${vtBulk && !vtEdit ? `<div class="card" style="margin-top:10px"><h4>📋 여러 개 한 번에 넣기 (구글 시트·엑셀)</h4>
  <div class="hint">구글 시트에서 표를 드래그해 복사(Ctrl+C)하고 아래 칸에 붙여넣어요. 엑셀 파일이면 [📂 파일에서 넣기]를 눌러요. 맨 위 줄에 <b>사이트·아이디·비밀번호·주소·메모·분류</b> 같은 항목 이름이 있으면 알아서 맞춰요(없으면 사이트·아이디·비밀번호 순서로 봐요). 같은 사이트·아이디가 이미 있으면 비밀번호를 새 것으로 바꿔요.</div>
  <div class="bar"><button class="g" data-filein="vtPaste">📂 파일에서 넣기</button></div>
  <textarea class="fld" id="vtPaste" rows="6" placeholder="사이트&#9;아이디&#9;비밀번호&#10;아이스크림&#9;teacher01&#9;abcd1234"></textarea>
  <div class="bar"><button class="p" data-xvt="bulk">넣기</button><button class="g" data-xvt="bulkclose">닫기</button></div>
  <div class="hint">⚠️ 다 넣었으면 구글 시트에 적어 둔 비밀번호는 지우는 게 안전해요.</div></div>` : ''}
  <p class="hint">🔐 잠금 비밀번호 없이 바로 열려요. 서버·백업 파일에는 섞은 글자로만 올라가고 AI에게는 보내지 않아요. 앱 로그인과 폰·PC 화면 잠금이 자물쇠 역할을 하니 꼭 걸어 두세요. 은행·공인인증서 비밀번호는 넣지 않는 걸 권해요.</p>`;
}

/* ============ 📑 생기부 점검 (v0.30) — 학생마다 빈 곳 찾기 ============ */
let sgSem = '';
function sgData(sem) {
  const ay = +sem.split('-')[0], r = rosterFor(ay), evs = evals(sem);
  const subs = [...new Set([...evs.map(x => x.subj), ...cls('op').filter(o => `${o.ay}-${o.sem}` === sem).map(o => o.subj)])].sort((a, b) => subjList().indexOf(a) - subjList().indexOf(b) || a.localeCompare(b));
  const recs = S.cls.filter(y => y.t === 'counsel' && y.date && curAY(y.date) === ay && rkOf(y) === '관찰·누가기록');
  const rows = r.map(s => {
    const no = String(s.no), obs = recs.filter(y => String(y.no) === no).length, beh = (behOf(no, ay)?.text || '').trim().length;
    const op = subs.map(sj => (CL(opId(sem, sj))?.text?.[no] || '').trim().length), evMiss = evs.filter(x => (x.res?.[no] ?? '') === '');
    return { s, obs, beh, op, evMiss, holes: (obs ? 0 : 1) + (beh ? 0 : 1) + op.filter(n => !n).length + (evMiss.length ? 1 : 0) };
  });
  return { ay, r, subs, rows, evs };
}
function cSgb() {
  const sems = [...new Set([nowSem(), ...cls('eval').map(evSemKey), ...cls('op').map(o => `${o.ay}-${o.sem}`)])].sort().reverse();
  const sem = sgSem || nowSem(), D = sgData(sem);
  let h = `<div class="row2"><select class="fld" id="sgSem" style="max-width:190px">${sems.map(s => `<option value="${s}" ${s === sem ? 'selected' : ''}>${s.split('-')[0]}학년도 ${s.split('-')[1]}학기</option>`).join('')}</select><button class="g" data-xsg="csv" style="padding:8px 12px">⬇️ 엑셀</button><button class="g" data-xsg="print" style="padding:8px 12px">🖨️ 인쇄</button></div>`;
  if (!D.r.length) return h + needRoster();
  const bad = D.rows.filter(x => x.holes).length, red = '<span style="color:#e03131;font-weight:700">빈칸</span>';
  h += `<div class="hint" style="line-height:1.6">${bad ? `⚠️ 빈 곳이 있는 학생 <b>${bad}명</b> / ${D.r.length}명` : '모든 학생 다 채웠어요 👍'} · 숫자는 글자 수(👀 누가기록은 개수, 📊는 결과 안 적은 평가 수) · 줄을 누르면 그 학생 기록으로 가요<br>${D.subs.length ? '' : '📊 이 학기 평가·과목별 종합의견이 아직 없어서 과목 칸은 없어요. '}행동특성 및 종합의견은 학년도에 하나예요.</div>`;
  h += `<div style="overflow-x:auto"><table class="tt" style="min-width:${330 + D.subs.length * 70}px"><thead><tr><th style="width:110px">학생</th><th>👀 누가기록</th><th>🧒 행발</th>${D.subs.map(sj => `<th>📝 ${esc(sj)}</th>`).join('')}<th>📊 평가</th></tr></thead><tbody>
  ${D.rows.map(x => `<tr data-xsggo="${x.s.no}" style="cursor:pointer;${x.holes ? '' : 'opacity:.55'}"><td style="text-align:left">${x.s.no}. ${esc(x.s.name)}</td><td>${x.obs || red}</td><td>${x.beh ? x.beh + '자' : red}</td>${x.op.map(n => `<td>${n ? n + '자' : red}</td>`).join('')}<td>${D.evs.length ? (x.evMiss.length ? `<span style="color:#e03131;font-weight:700" title="${esc(x.evMiss.map(e => e.subj + ' ' + (e.title || e.kind)).join(', '))}">${x.evMiss.length}개 안 적음</span>` : '✓') : '-'}</td></tr>`).join('')}</tbody></table></div>`;
  return h;
}

/* ============ 📨 쿨메신저 → 📮 제출 확인표 (v0.30) ============ */
const CK_RE = /동의서|회신|신청서|제출|조사서|설문|확인서|가정통신|참가비|희망서|서약서|안내장/;
const ckOfCool = id => cls('chk').find(c => c.cool === id);
window.ckCoolBtn = (id, text) => {
  if (!isSchool() || !roster().length || !CK_RE.test(text || '')) return '';
  const ex = ckOfCool(id);
  return `<button class="chip" data-cool-ck="${esc(id)}" title="낸 학생을 체크하는 제출 확인표" style="flex:none;align-self:center">📮 ${ex ? `${ckGot(ex)}/${roster().length}` : '걷기'}</button>`;
};
document.addEventListener('click', e => {
  const b = e.target.closest('[data-cool-ck]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const id = b.dataset.coolCk, c = (typeof C !== 'undefined' ? C : []).find(z => z.id === id);
  let x = ckOfCool(id);
  if (!x) {
    const title = String(c?.text || '쿨메신저에서 온 것').replace(/\s+/g, ' ').trim().slice(0, 40);
    x = { id: uid('ck'), t: 'chk', title, due: c?.due || today(), made: today(), got: {}, closed: false, cool: id }; put('class', x);
    toast('📮 제출 확인표를 만들었어요 — 낸 학생을 눌러 주세요', 3500);
  }
  ckOpen = x.id; clsTab = 'chk'; ls.set('clsTab', clsTab); goPage('pClass');
}, true);

/* ============ ☀️ 오늘 화면 · 🤖 AI가 아는 것 ============ */
function clsToday(d) {
  let h = '';
  const pr = progToday(d);
  if (pr.length) h += `<div class="dhead">📖 오늘 진도</div><div class="box">${pr.map(o => o.items.length ? o.items.map(({ r, i }) => `<div class="row"><span class="when">${esc(o.p.subj)}</span><div class="t"><div style="${r.d ? 'text-decoration:line-through;color:var(--sub)' : ''}">${esc(r.c)}</div><small>${esc(r.u)}${r.p ? ` · ${esc(r.p)}쪽` : ''}</small></div><button class="chip" data-xpgt="${o.p.id}:${i}">${r.d ? '↺' : '✓ 했어요'}</button></div>`).join('') : `<div class="row"><span class="when">${esc(o.p.subj)}</span><div class="t"><div class="hint">진도를 다 나갔어요</div></div></div>`).join('')}</div>`;
  const open = cls('chk').filter(x => !x.closed && ckGot(x) < roster().length && (!x.due || x.due <= addDays(d, 7)));
  if (open.length && roster().length) h += `<div class="dhead">📮 아직 다 안 걷힌 것</div><div class="box">${open.map(x => `<div class="row" data-xckgo="${x.id}" style="cursor:pointer"><span class="when" style="${x.due && x.due < today() ? 'color:#e03131' : ''}">${esc(dday(x.due) || '-')}</span><div class="t"><div>${esc(x.title)}</div><small>${ckGot(x)}/${roster().length}명 냄 · 안 낸 학생 ${roster().length - ckGot(x)}명</small></div></div>`).join('')}</div>`;
  return h;
}
function clsPrompt() { // 학생 이름·비밀번호는 넣지 않아요
  const out = [], t = today(), n = roster().length;
  const ck = cls('chk').filter(x => !x.closed).slice(0, 8);
  if (ck.length && n) out.push(`[제출 확인] ${ck.map(x => `${x.title}${x.due ? `(마감 ${x.due})` : ''} ${ckGot(x)}/${n}명 냄`).join(' / ')}`);
  const pr = progToday(t).flatMap(o => o.items.filter(z => !z.r.d).map(z => `${o.p.subj}: ${z.r.u} ${z.r.c}${z.r.p ? ` (${z.r.p}쪽)` : ''}`));
  if (pr.length) out.push(`[오늘 진도] ${pr.join(' / ')}`);
  const ev = evals(nowSem()).filter(x => roster().some(s => (x.res?.[s.no] ?? '') === '')).sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
  if (ev.length && n) out.push(`[결과 덜 적은 평가] ${ev.map(x => `${x.subj} ${x.kind} "${x.title}" ${roster().filter(s => (x.res?.[s.no] ?? '') !== '').length}/${n}명`).join(' / ')}`);
  const bd = cls('bud').filter(x => (x.ay || curAY()) === curAY()).slice(0, 6);
  if (bd.length) out.push(`[예산] ${bd.map(x => `${x.name} 남은 ${won((+x.total || 0) - bdUsed(x))}/총 ${won(x.total)}`).join(' / ')}`);
  return out;
}

/* ============ 누르기·고치기 ============ */
Object.assign(CFN, { chk: cChk, prog: cProg, eval: cEval, sgb: cSgb, res: cRes, bud: cBud, pw: cPw });
window.cAfter = tab => {
  if (tab !== 'pw') { vtShow.clear(); vtEdit = ''; } // 다른 칸으로 가면 보이던 비밀번호를 다시 가려요
  const x = CL('cls_vault'); if (tab === 'pw' && VK && x && x.iv !== VK.iv) vSync().then(() => cRender()); // 다른 기기에서 바뀐 것
};
$('pClass').addEventListener('click', async e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  // 📮 제출 확인
  if ((d = g('xckgo'))) { ckOpen = d.xckgo; clsTab = 'chk'; ls.set('clsTab', clsTab); return cRender(); }
  if ((d = g('xcko'))) { ckOpen = d.xcko; return cRender(); }
  if ((d = g('xckt'))) { const x = CL(ckOpen); if (!x) return; const got = { ...(x.got || {}) }; if (got[d.xckt]) delete got[d.xckt]; else got[d.xckt] = today(); ckSave({ got }); return cRender(); }
  if ((d = g('xck'))) {
    const a = d.xck, x = CL(ckOpen), r = roster();
    if (a === 'new') { const t0 = today(), title = $('ckNew').value.trim() || `${+t0.slice(5, 7)}/${+t0.slice(8)} 제출물`; const o = { id: uid('ck'), t: 'chk', title, due: $('ckNewDue').value || t0, made: t0, got: {}, closed: false }; put('class', o); ckOpen = o.id; toast('📮 만들었어요 — 낸 학생을 눌러요'); return cRender(); }
    if (a === 'back') { ckOpen = ''; return cRender(); }
    if (!x) return;
    if (a === 'all') { const got = { ...(x.got || {}) }; r.forEach(s => { got[s.no] ||= today(); }); ckSave({ got }); }
    if (a === 'none') { if (!confirm('낸 표시를 모두 지울까요?')) return; ckSave({ got: {} }); }
    if (a === 'copy') { const m = r.filter(s => !x.got?.[s.no]); return m.length ? copyText(m.map(s => `${s.no}. ${s.name}`).join(', '), `📋 안 낸 학생 ${m.length}명을 복사했어요`) : toast('다 냈어요 🎉'); }
    if (a === 'print') return printH(x.title, `<p>마감 ${esc(x.due || '-')} · ${ckGot(x)}/${r.length}명 냄</p><table><tr><th>번호</th><th>이름</th><th>냄</th><th>낸 날</th></tr>${r.map(s => `<tr><td>${s.no}</td><td>${esc(s.name)}</td><td>${x.got?.[s.no] ? '✓' : ''}</td><td>${esc(x.got?.[s.no] || '')}</td></tr>`).join('')}</table>${x.memo ? `<p class="pre">${esc(x.memo)}</p>` : ''}`);
    if (a === 'close') { ckSave({ closed: !x.closed }); if (!x.closed) { ckOpen = ''; toast('📦 다 걷은 것으로 옮겼어요'); } }
    if (a === 'del') { if (!confirm(`"${x.title}"을(를) 지울까요?`)) return; remove('class', x.id); ckOpen = ''; }
    return cRender();
  }
  // 📖 진도표
  if ((d = g('xpgt'))) { const [id, i] = d.xpgt.split(':'); pgToggle(id, +i, clsDay); return cRender(); }
  if ((d = g('xpgs'))) { pgSel = d.xpgs; ls.set('pgSel', pgSel); pgF = 'all'; return cRender(); }
  if ((d = g('xpgf'))) { pgF = d.xpgf; return cRender(); }
  if ((d = g('xpgd'))) { pgToggle(pgSel, +d.xpgd); return cRender(); }
  if ((d = g('xpg'))) {
    const a = d.xpg, x = CL(pgSel);
    if (a === 'new') { pgSel = 'new'; return cRender(); }
    if (a === 'add') {
      const subj = $('pgSubj').value.trim(), rows = progParse($('pgPaste').value);
      if (!subj) return toast('과목을 적어 주세요'); if (!rows.length) return toast('붙여넣은 진도가 없어요');
      if (cls('prog').some(p => p.subj === subj)) return toast(`${subj} 진도표가 이미 있어요 — 그 과목에서 📋 더 붙여넣기를 써 주세요`, 4000);
      const o = { id: uid('pg'), t: 'prog', subj, rows }; put('class', o); pgSel = o.id; ls.set('pgSel', pgSel); toast(`📖 ${subj} ${rows.length}차시를 넣었어요`); return cRender();
    }
    if (!x) return;
    if (a === 'paste') { $('pgMore').style.display = 'block'; $('pgPaste').focus(); return; }
    if (a === 'append' || a === 'replace') {
      const rows = progParse($('pgPaste').value); if (!rows.length) return toast('붙여넣은 진도가 없어요');
      if (a === 'replace' && !confirm(`${x.subj} 진도표를 새 것(${rows.length}차시)으로 통째로 바꿀까요? 했어요 표시도 사라져요`)) return;
      put('class', { ...x, rows: a === 'replace' ? rows : [...x.rows, ...rows] }); toast(`📖 ${rows.length}차시를 ${a === 'replace' ? '넣었어요' : '이어 붙였어요'}`); return cRender();
    }
    if (a === 'ren') { const n = prompt('과목 이름', x.subj); if (n?.trim()) { put('class', { ...x, subj: n.trim() }); cRender(); } return; }
    if (a === 'print') return printH(`${x.subj} 진도표`, `<table><tr><th>#</th><th>단원</th><th>학습 내용</th><th>쪽</th><th>한 날</th></tr>${x.rows.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.u)}</td><td>${esc(r.c)}</td><td>${esc(r.p)}</td><td>${esc(r.d)}</td></tr>`).join('')}</table>`);
    if (a === 'del') { if (!confirm(`${x.subj} 진도표를 지울까요?`)) return; remove('class', x.id); pgSel = ''; return cRender(); }
  }
  // 📊 평가
  if ((d = g('xevv'))) { evView = d.xevv; ls.set('evView', evView); evOpen = ''; return cRender(); }
  if ((d = g('xevs')) && 'xevs' in d) { evSubj = d.xevs; return cRender(); }
  if ((d = g('xevk')) && 'xevk' in d) { evKind = d.xevk; return cRender(); }
  if ((d = g('xevo'))) { evOpen = d.xevo; return cRender(); }
  if ((d = g('xevsort'))) { evSort = d.xevsort; ls.set('evSort', evSort); return cRender(); }
  if ((d = g('xevr'))) { const x = CL(evOpen); if (!x) return; const [no, v] = d.xevr.split(/:(.*)/s); const res = { ...(x.res || {}) }; if (res[no] === v) delete res[no]; else res[no] = v; put('class', { ...x, res }); return cRender(); }
  if ((d = g('xev'))) {
    const a = d.xev, x = CL(evOpen), r = x ? rosterFor(curAY(x.date)) : roster();
    if (a === 'new') { const subj = $('xeS').value.trim(); if (!subj) return toast('과목을 적어 주세요'); const o = { id: uid('ev'), t: 'eval', subj, kind: $('xeK').value, title: $('xeT').value.trim(), date: $('xeD').value || today(), scale: $('xeSc').value, ...($('xeSc').value === '점수' ? { max: +$('xeMax').value > 0 ? +$('xeMax').value : 100 } : {}), res: {}, note: {} }; put('class', o); evOpen = o.id; evSubj = subj; evSem = evSemKey(o); return cRender(); }
    if (a === 'stucsv') { const l = evals().filter(y => !evSubj || y.subj === evSubj); return csvDown(`평가-${evSubj || '전체'}`, [['번호', '이름', ...l.map(y => `${y.subj} ${y.title || y.kind}`)], ...r.map(s => [s.no, s.name, ...l.map(y => y.res?.[s.no] ?? '')])]); }
    if (a === 'back') { evOpen = ''; return cRender(); }
    if (!x) return;
    if (a === 'fill') { const res = { ...(x.res || {}) }; r.forEach(s => { if ((res[s.no] ?? '') === '') res[s.no] = SCALES[x.scale][0]; }); put('class', { ...x, res }); return cRender(); }
    if (a === 'copy') { const c = evCopyText(x); return c.n ? copyText(c.text, `📋 ${c.n}명 점수를 복사했어요 — 알림장에 붙여넣어요`) : toast('아직 적은 점수가 없어요'); }
    if (a === 'csv') return csvDown(`${x.subj}-${x.title || x.kind}`, [['번호', '이름', SCALES[x.scale] ? '결과' : `점수(${evMax(x)}점 만점)`, '메모'], ...evOrder(x, r).map(s => [s.no, s.name, x.res?.[s.no] ?? '', x.note?.[s.no] || ''])]);
    if (a === 'print') return printH(`${x.subj} ${x.kind} — ${x.title}`, `<p>${esc(x.date)} · ${esc(evStat(x))}</p><table><tr><th>번호</th><th>이름</th><th>결과</th><th>메모</th></tr>${evOrder(x, r).map(s => `<tr><td>${s.no}</td><td>${esc(s.name)}</td><td>${esc(x.res?.[s.no] ?? '')}</td><td>${esc(x.note?.[s.no] || '')}</td></tr>`).join('')}</table>`);
    if (a === 'del') { if (!confirm('이 평가를 지울까요?')) return; remove('class', x.id); evOpen = ''; return cRender(); }
  }
  if ((d = g('xopai')) || (d = g('xop'))) {
    const sem = evSem || nowSem(), o = CL(opId(sem, evSubj)) || { text: {} }, r = rosterFor(+sem.split('-')[0]);
    if (d.xopai) { const b = e.target.closest('button'); b.disabled = true; b.textContent = '✨ 쓰는 중…'; try { await opDraft(d.xopai); } catch (err) { toast('⚠️ ' + err.message, 4000); } return cRender(); }
    if (d.xop === 'copy') return copyText(r.filter(s => o.text?.[s.no]).map(s => `${s.no}. ${s.name}\t${o.text[s.no]}`).join('\n'), '📋 번호·이름·의견을 복사했어요');
    if (d.xop === 'csv') return csvDown(`종합의견-${evSubj}`, [['번호', '이름', `${evSubj} 종합의견`], ...r.map(s => [s.no, s.name, o.text?.[s.no] || ''])]);
    if (d.xop === 'allai') {
      const todo = r.filter(s => !o.text?.[s.no]); if (!todo.length) return toast('빈 칸이 없어요');
      if (!confirm(`${todo.length}명 초안을 써요. AI를 ${todo.length}번 써요(무료 한도 안). 할까요?`)) return;
      const b = e.target.closest('button'); b.disabled = true; let k = 0;
      for (const s of todo) { b.textContent = `✨ ${++k}/${todo.length} 쓰는 중…`; try { await opDraft(s.no); } catch (err) { toast('⚠️ ' + err.message, 5000); break; } }
      toast('✨ 초안을 다 썼어요 — 꼭 읽고 고쳐 주세요', 4000); return cRender();
    }
  }
  if ((d = g('xopc'))) { const o = CL(opId(evSem || nowSem(), evSubj)); return o?.text?.[d.xopc] ? copyText(o.text[d.xopc]) : toast('아직 비어 있어요'); }
  // 🧩 수업 자료
  if ((d = g('xrsf')) && 'xrsf' in d) { rsF = d.xrsf; return cRender(); }
  if ((d = g('xrsd'))) { if (confirm('이 자료를 뺄까요? (드라이브 파일은 그대로)')) { remove('class', d.xrsd); cRender(); } return; }
  if ((d = g('xrse'))) { const x = CL(d.xrse), s = prompt('과목·분류', x.subj || ''); if (s == null) return; const t = prompt('이름', x.title); if (t == null) return; const m = prompt('메모', x.memo || ''); put('class', { ...x, subj: s.trim() || '기타', title: t.trim() || x.title, memo: (m || '').trim() }); return cRender(); }
  if ((d = g('xrsp'))) {
    const f = rsRes[+d.xrsp]; if (!f) return;
    if (cls('res').some(y => y.url === f.link)) return toast('이미 걸어 둔 자료예요');
    put('class', { id: uid('rs'), t: 'res', src: 'drive', subj: ($('rsS').value || rsF || '기타').trim(), title: f.name, url: f.link, memo: f.kind || '', date: today() });
    const b = e.target.closest('button'); b.disabled = true; b.textContent = '✔️ 걸었어요'; return;
  }
  if ((d = g('xrs'))) {
    if (d.xrs === 'add') {
      const url = $('rsU').value.trim(); if (!/^https?:\/\//.test(url)) return toast('https:// 로 시작하는 주소를 넣어 주세요');
      put('class', { id: uid('rs'), t: 'res', src: 'link', subj: $('rsS').value.trim() || '기타', title: $('rsT').value.trim() || url.replace(/^https?:\/\//, '').slice(0, 40), url, memo: $('rsM').value.trim(), date: today() });
      toast('🧩 걸었어요'); return cRender();
    }
    if (d.xrs === 'find') {
      const q = $('rsDQ').value.trim(); if (!q) return toast('찾을 이름을 넣어 주세요');
      if (!owner) return toast('먼저 ⚙️에서 로그인하고 구글 계정을 연결해 주세요', 4000);
      $('rsFound').innerHTML = '<div class="hint">찾는 중…</div>';
      try { const r = await gcall('drive_find', { q }); rsRes = r.files || []; $('rsFound').innerHTML = rsRes.length ? rsRes.map((x, i) => `<div class="row"><div class="t"><div>${esc(x.name)}</div><small>${esc(x.kind)} · ${esc(x.label)} · ${esc(x.modified)}</small></div><button class="g" data-xrsp="${i}" style="padding:5px 10px;font-size:13px">＋ 걸기</button></div>`).join('') : '<div class="hint">못 찾았어요</div>'; }
      catch (err) { $('rsFound').innerHTML = `<div class="hint">⚠️ ${esc(err.message)}</div>`; }
      return;
    }
  }
  // 💰 예산
  if ((d = g('xbdo'))) { bdOpen = d.xbdo; return cRender(); }
  if ((d = g('xspd'))) { const x = CL(bdOpen); if (x && confirm('이 지출을 지울까요?')) { bdSave({ spends: (x.spends || []).filter(s => s.id !== d.xspd) }); cRender(); } return; }
  if ((d = g('xbd'))) {
    const a = d.xbd, x = CL(bdOpen);
    if (a === 'new') { const name = $('bdNew').value.trim(); if (!name) return toast('사업 이름을 적어 주세요'); const o = { id: uid('bd'), t: 'bud', name, total: +$('bdNewT').value || 0, ay: curAY(), spends: [] }; put('class', o); bdOpen = o.id; return cRender(); }
    if (a === 'back') { bdOpen = ''; return cRender(); }
    if (!x) return;
    if (a === 'spadd') {
      const title = $('spT').value.trim(), price = +$('spP').value || 0, qty = +$('spQ').value || 1;
      if (!title || !price) return toast('품의명과 단가를 넣어 주세요');
      bdSave({ spends: [...(x.spends || []), { id: uid('sp'), date: $('spD').value || today(), title, cat: $('spC').value.trim(), price, qty, memo: $('spM').value.trim() }] });
      toast(`💰 ${won(price * qty)} 넣었어요`); return cRender();
    }
    if (a === 'csv') return csvDown(`예산-${x.name}`, [['날짜', '품의명', '항목', '단가', '수량', '금액', '메모'], ...(x.spends || []).map(s => [s.date, s.title, s.cat || '', s.price, s.qty || 1, (+s.price || 0) * (+s.qty || 1), s.memo || '']), [], ['총액', x.total], ['쓴 돈', bdUsed(x)], ['남은 돈', (+x.total || 0) - bdUsed(x)]]);
    if (a === 'print') return printH(`예산 — ${x.name}`, `<p>총액 ${won(x.total)} · 쓴 돈 ${won(bdUsed(x))} · 남은 돈 ${won((+x.total || 0) - bdUsed(x))}</p><table><tr><th>날짜</th><th>품의명</th><th>항목</th><th>단가</th><th>수량</th><th>금액</th></tr>${(x.spends || []).map(s => `<tr><td>${esc(s.date)}</td><td>${esc(s.title)}</td><td>${esc(s.cat || '')}</td><td>${won(s.price)}</td><td>${esc(s.qty || 1)}</td><td>${won((+s.price || 0) * (+s.qty || 1))}</td></tr>`).join('')}</table>`);
    if (a === 'del') { if (!confirm(`"${x.name}" 예산을 지울까요? 지출 기록도 같이 지워져요`)) return; remove('class', x.id); bdOpen = ''; return cRender(); }
  }
  // 📑 생기부 점검
  if ((d = g('xsggo'))) { csAY = +(sgSem || nowSem()).split('-')[0]; csF = String(d.xsggo); csView = 'list'; ls.set('csView', 'list'); clsTab = 'counsel'; ls.set('clsTab', clsTab); return cRender(); }
  if ((d = g('xsg'))) {
    const sem = sgSem || nowSem(), D = sgData(sem), nm = `생기부점검_${sem.replace('-', '학년도_')}학기`;
    const head = ['번호', '이름', '누가기록(개)', '행발(자)', ...D.subs.map(s => s + ' 종합의견(자)'), '평가 안 적음'];
    const rows = D.rows.map(x => [x.s.no, x.s.name, x.obs || '빈칸', x.beh || '빈칸', ...x.op.map(n => n || '빈칸'), x.evMiss.map(e => e.subj + ' ' + (e.title || e.kind)).join(', ')]);
    if (d.xsg === 'csv') return csvDown(nm, [head, ...rows]);
    return printH(nm.replace(/_/g, ' '), `<table><tr>${head.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`);
  }
  // 🔐 비밀번호
  if ((d = g('xvtg')) && 'xvtg' in d) { vtG = d.xvtg; return cRender(); }
  if ((d = g('xvts'))) { vtShow.has(d.xvts) ? vtShow.delete(d.xvts) : vtShow.add(d.xvts); return cRender(); }
  if ((d = g('xvtc'))) { const [k, id] = d.xvtc.split(':'), y = VK?.list.find(z => z.id === id); if (y) copyText(k === 'u' ? y.user : y.pw, k === 'u' ? '📋 아이디를 복사했어요' : '📋 비밀번호를 복사했어요'); return; }
  if ((d = g('xvte'))) { vtEdit = d.xvte; cRender(); $('vtSite')?.focus(); return; }
  if ((d = g('xvtd'))) { const y = VK?.list.find(z => z.id === d.xvtd); if (y && confirm(`"${y.site}"을(를) 지울까요?`)) { await vSeal(VK.list.filter(z => z.id !== y.id)); cRender(); } return; }
  if ((d = g('xvt'))) {
    const a = d.xvt, b = e.target.closest('button');
    if (a === 'retry') { vtErr = ''; VK = null; return cRender(); }
    if (a === 'open') { // 예전(v:1) 보관함을 한 번 열어 새 방식으로 옮겨요
      const p = $('vtP').value, x = CL('cls_vault'); if (!p || !x) return; b.disabled = true; b.textContent = '여는 중…';
      let list; try { list = await vDec(x, await vKey(p, b64d(x.salt))); } catch (err) { toast('🔒 예전 잠금 비밀번호가 달라요'); b.disabled = false; b.textContent = '열기'; $('vtP').select(); return; }
      const salt = crypto.getRandomValues(new Uint8Array(16)); VK = { key: await vAppKey(salt), salt: b64e(salt), list }; await vSeal(list);
      toast('🔐 옮겼어요 — 이제 잠금 비밀번호 없이 열려요'); return cRender();
    }
    if (a === 'reset') { if (!confirm('예전 보관함을 비우고 새로 시작할까요? 넣어 둔 비밀번호는 지워져요')) return; remove('class', 'cls_vault'); VK = null; return cRender(); }
    if (!VK) return cRender();
    if (a === 'cancel') { vtEdit = ''; return cRender(); }
    if (a === 'bulkopen') { vtBulk = true; cRender(); $('vtPaste')?.focus(); return; }
    if (a === 'bulkclose') { vtBulk = false; return cRender(); }
    if (a === 'bulk') {
      const { list, skip } = vtParse($('vtPaste').value);
      if (!list.length) return toast(skip ? `비밀번호 칸이 빈 줄만 있어요 (${skip}줄)` : '붙여넣은 내용이 없어요');
      const kk = y => `${y.site.toLowerCase()}|${(y.user || '').toLowerCase()}`, next = [...VK.list]; let add = 0, upd = 0;
      for (const o of list) {
        const i = next.findIndex(z => kk(z) === kk(o));
        if (i >= 0) { next[i] = { ...next[i], ...o, url: o.url || next[i].url, memo: o.memo || next[i].memo, id: next[i].id }; upd++; }
        else { next.push({ id: uid('pw'), ...o }); add++; }
      }
      if (!confirm(`새로 ${add}개${upd ? `, 비밀번호 바꿈 ${upd}개` : ''}${skip ? ` (비밀번호가 없어 뺀 줄 ${skip}개)` : ''} — 넣을까요?`)) return;
      b.disabled = true; await vSeal(next); vtBulk = false; toast(`🔐 ${add + upd}개 넣었어요`); return cRender();
    }
    if (a === 'save') {
      const site = $('vtSite').value.trim(), pw = $('vtPw').value; if (!site || !pw) return toast('사이트(장소)와 비밀번호를 넣어 주세요');
      const o = { id: vtEdit || uid('pw'), grp: $('vtGrp').value, site, user: $('vtUser').value.trim(), pw, url: $('vtUrl').value.trim(), memo: $('vtMemo').value.trim() };
      b.disabled = true; await vSeal(vtEdit ? VK.list.map(z => z.id === vtEdit ? o : z) : [...VK.list, o]); vtEdit = ''; toast('🔐 저장했어요'); return cRender();
    }
  }
});
$('pClass').addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'ckTitle' && t.value.trim()) ckSave({ title: t.value.trim() });
  else if (t.id === 'ckDue') { ckSave({ due: t.value }); cRender(); }
  else if (t.id === 'sgSem') { sgSem = t.value; cRender(); }
  else if (t.id === 'evSem') { evSem = t.value; evOpen = ''; cRender(); }
  else if (t.id === 'evAvgChk') { evAvg = t.checked; ls.set('evAvg', evAvg ? '1' : '0'); cRender(); }
  else if (t.id === 'evEM') { const x = CL(evOpen); if (x && +t.value > 0) { put('class', { ...x, max: +t.value }); cRender(); } }
  else if (t.id === 'xeK') { if (t.value === '단원평가' || t.value === '지필평가') { $('xeSc').value = '점수'; $('xeMaxW').style.display = 'inline-flex'; } }
  else if (t.id === 'xeSc') $('xeMaxW').style.display = t.value === '점수' ? 'inline-flex' : 'none';
  else if (/^evE[SKDT]$/.test(t.id)) { const x = CL(evOpen); if (x) put('class', { ...x, subj: $('evES').value.trim() || x.subj, kind: $('evEK').value, date: $('evED').value || x.date, title: $('evET').value.trim() }); }
  else if (d.xevn) { const x = CL(evOpen); if (!x) return; const res = { ...(x.res || {}) }; if (t.value === '') delete res[d.xevn]; else res[d.xevn] = t.value; put('class', { ...x, res }); if ($('evStat')) $('evStat').textContent = evStat(CL(evOpen)); }
  else if (d.xevm) { const x = CL(evOpen); if (x) put('class', { ...x, note: { ...(x.note || {}), [d.xevm]: t.value.trim() } }); }
  else if (t.id === 'bdName' && t.value.trim()) bdSave({ name: t.value.trim() });
  else if (t.id === 'bdTotal') { bdSave({ total: +t.value || 0 }); cRender(); }
});
let xT = null;
$('pClass').addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (t.id === 'ckMemo') { clearTimeout(xT); const v = t.value; xT = setTimeout(() => ckSave({ memo: v }), 600); }
  else if (d.xopt) {
    const no = d.xopt, v = t.value, sem = evSem || nowSem(), subj = evSubj; if ($('pClass').querySelector(`[data-xopn="${no}"]`)) $('pClass').querySelector(`[data-xopn="${no}"]`).textContent = v.length + '자';
    clearTimeout(xT); xT = setTimeout(() => { const id = opId(sem, subj), o = CL(id) || { id, t: 'op', subj, ay: +sem.split('-')[0], sem: +sem.split('-')[1], text: {} }; put('class', { ...o, text: { ...(o.text || {}), [no]: v } }); }, 700);
  }
  else if (t.id === 'spP' || t.id === 'spQ') { if ($('spSum')) $('spSum').textContent = won((+$('spP').value || 0) * (+$('spQ').value || 1)); }
  else if (t.id === 'rsQ' || t.id === 'vtQ') { if (t.id === 'rsQ') rsQ = t.value; else vtQ = t.value; clearTimeout(xT); xT = setTimeout(() => { cRender(); const i = $(t.id); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 300); }
});
$('pClass').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'vtP') document.querySelector('[data-xvt="open"]')?.click(); });

/* ===================== 📒 교무수첩 (tools/kyomu.js) ===================== */
// 📒 교무수첩 (K 단계) — 🏫 학교 탭에만 붙어요. build-school.js가 class.js 뒤, school-tab.js 앞에 넣어요.
//  school.js·class.js의 이름(CL, put, S, ttFor, ttCfg, cTT, CFN, cRender, clsTab, subjNorm, schoolDay, NC, gemini, printH …)을 그대로 써요.
//  학생 이름은 AI에 보내지 않아요. 저장은 같은 ai_items class 칸이라 학교 PC·집 PC·폰에서 같이 보여요.

/* ===================== K1 📚 시간표: 수업 메모 · 지난 차시 · 한 달 보기 · 주간학습안내 사진 ===================== */
// 저장: class 'lsn_YYYY-MM-DD' = { t:'lsn', d, s:{교시:바꾼 과목}, n:{교시:수업 메모}, sj:{교시:메모 적을 때 과목} }
//  · s = 그날만 과목 바꾸기(주간학습안내·행사로 바뀐 날). ttFor가 이걸 먼저 봐요 → ☀️ 오늘·진도표도 따라와요.
//  · sj = 지난 차시를 찾을 때 써요(지난 날 나이스 시간표가 없어도 과목을 알게).
const LSN = d => CL('lsn_' + d);
const monOf = d => addDays(d, -((dowOf(d) + 6) % 7));
const kyStart = () => { const t = today(), w = dowOf(t); return monOf(w === 0 || w === 6 ? addDays(t, 2) : t); };
const kyToday = () => { const w = dowOf(today()); return w === 0 || w === 6 ? kyStart() : today(); };
let kyView = ls.get('kyView', 'week'), kyMon = kyStart(), kyDay = kyToday(), kyMonth = today().slice(0, 7), kyPend = null, kyBusy = false;
if (!['week', 'month', 'base'].includes(kyView)) kyView = 'week';

// K2: 나이스 시간표는 이번 주·다음 주만 와서 지난 날은 사라져요 → 받은 날을 class 'tth_<학년도>' {days:{날짜:[과목…]}}에 쌓아 둬요.
//  (그래야 📊 시수를 기본 시간표 어림이 아니라 진짜 나이스 시간표로 세요.) 서버에서 다 받은 뒤에만 써요(다른 기기 것을 덮지 않게).
const TTH = d => CL('tth_' + curAY(d))?.days?.[d];
const kyRaw = ttFor; // school.js 그대로(나이스 이번 주 → 기본 시간표)
const kyBase = d => { // 그날만 바꾸기 전 시간표: 나이스 → 쌓아 둔 나이스 → 기본 시간표
  const h = TTH(d);
  if (h && h.some(Boolean) && ttCfg().prefer !== 'me' && !(NC.tt?.[d] || []).some(Boolean)) { const w = dowOf(d); return w && w !== 6 ? h.slice(0, 10) : []; }
  return kyRaw(d);
};
let kyKeepBusy = false;
async function kyKeepNeis() {
  if (kyKeepBusy || !NC.tt || !scOwner()) return; // 로그인했을 때만(서버에 쌓아요)
  const by = {};
  for (const d in NC.tt) if (okDate(d) && (NC.tt[d] || []).some(Boolean)) (by[curAY(d)] ||= {})[d] = [...NC.tt[d]].map(x => x || '');
  kyKeepBusy = true;
  try {
    for (const ay in by) {
      const o = CL('tth_' + ay);
      if (Object.keys(by[ay]).every(d => JSON.stringify(o?.days?.[d]) === JSON.stringify(by[ay][d]))) continue;
      // 서버 것을 먼저 받아 합쳐요 — 이 기기에 아직 안 받은 다른 기기 날짜를 덮어쓰지 않게
      const { data, error } = await sb.from('ai_items').select('data,deleted').eq('id', 'tth_' + ay).maybeSingle();
      if (error) continue;
      const days = { ...(data && !data.deleted ? data.data?.days || {} : {}), ...(o?.days || {}), ...by[ay] };
      put('class', { id: 'tth_' + ay, t: 'tth', ay: +ay, days });
    }
  } catch (e) {}
  kyKeepBusy = false;
}
let kyKeepAt = 0;
Store.on(w => { if (w === 'state' && Store.state === 'ok' && Date.now() - kyKeepAt > 6e5) { kyKeepAt = Date.now(); setTimeout(kyKeepNeis, 1500); } });
{ const _nr = neisRefresh; neisRefresh = async (...a) => { const r = await _nr(...a); kyKeepNeis(); return r; }; }

// 그날만 바꾼 과목을 먼저 (school.js ttFor 감싸기)
ttFor = d => {
  const l = kyBase(d), o = LSN(d)?.s;
  if (!o) return l;
  const out = l.slice(); for (const p in o) out[+p] = o[p];
  return out.slice(0, 10);
};
const kyPeriods = d => Math.max(ttCfg().periods.length, ttFor(d).length, 1);

function kySave(d, fn) {
  const o = LSN(d) || {};
  const n = { id: 'lsn_' + d, t: 'lsn', d, s: { ...(o.s || {}) }, n: { ...(o.n || {}) }, sj: { ...(o.sj || {}) }, a: { ...(o.a || {}) } };
  fn(n);
  for (const p in n.a) if (!n.n[p]) delete n.a[p];
  for (const k of ['s', 'n', 'sj', 'a']) for (const p in n[k]) if (n[k][p] == null || n[k][p] === '') delete n[k][p];
  if (!Object.keys(n.a).length) delete n.a;
  if (!Object.keys(n.s).length && !Object.keys(n.n).length) { if (o.id) remove('class', n.id); return; }
  put('class', n);
}
function kySetMemo(d, p, v) { kySave(d, n => { if (n.n[p] !== v) delete n.a[p]; n.n[p] = v; n.sj[p] = v ? (ttFor(d)[p] || '') : ''; }); }
function kySetSubj(d, p, v) { const b = kyBase(d)[p] || ''; kySave(d, n => { n.s[p] = v === b ? '' : v; if (n.n[p]) n.sj[p] = v; }); }

// 지난 차시: 같은 과목으로 메모를 적은 가장 가까운 앞 시간 (같은 날 앞 교시도)
function kyPrev(d, p, subj) {
  const key = subjNorm(subj); if (!key) return null;
  let best = null;
  for (const x of S.cls) {
    if (x.t !== 'lsn' || !x.n || x.d > d) continue;
    for (const q in x.n) {
      if (!x.n[q] || (x.d === d && +q >= p)) continue;
      if (subjNorm(x.sj?.[q] || '') !== key) continue;
      const k = x.d + '|' + pad(+q);
      if (!best || k > best.k) best = { k, d: x.d, p: +q, t: x.n[q] };
    }
  }
  return best;
}
const mdOf = d => `${+d.slice(5, 7)}/${+d.slice(8)}`;
const offName = d => (NC.sched || []).filter(x => x.d === d).map(x => x.n).join(', ');

function kyTabs() {
  const v = [['week', '🗓️ 주간 수업'], ['month', '📅 한 달'], ['base', '⚙️ 기본 시간표']];
  return `<div class="kyv">${v.map(([k, l]) => `<button class="chip ${kyView === k ? 'on' : ''}" data-kyv="${k}">${l}</button>`).join('')}</div>`;
}
// 🖥️ 넓은 화면(820px 이상): 월~금을 한 표에 — 칸마다 과목·수업 메모(사용자 요청 v0.37.0). 좁으면 예전처럼 하루씩.
const kyWide = () => ($('clsBody')?.clientWidth || 0) >= 820;
let kyWasWide = null;
addEventListener('resize', () => { // 창을 늘리고 줄여 820px을 넘나들면 다시 그려요(글 쓰는 중이면 그대로)
  if (clsTab !== 'tt' || kyView !== 'week' || !document.contains(SC_ROOT) || kyWide() === kyWasWide || SC_ROOT.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  cRender();
});
const kyPvShort = pv => { const x = pv.t.replace(/\s+/g, ' '); return `지난 ${mdOf(pv.d)}: ${x.length > 16 ? x.slice(0, 16) + '…' : x}`; }; // 좁은 칸엔 지난 차시를 짧게
function kyGrid() {
  const t = today(), ps = ttCfg().periods, np = nowPeriod();
  const D = [0, 1, 2, 3, 4].map(i => { const d = addDays(kyMon, i), tt = ttFor(d), o = LSN(d) || {}, off = !schoolDay(d); return { d, tt, o, off, empty: off && !tt.some(Boolean) && !Object.keys(o.n || {}).length, pg: kyPgDay(d, tt) }; });
  const n = Math.max(...D.map(x => kyPeriods(x.d))), at = (c, r, span = 1) => `style="grid-column:${c};grid-row:${r}${span > 1 ? ` / span ${span}` : ''}"`;
  let h = `<div class="kyg"><div class="kygh" ${at(1, 1)}></div>` + D.map((x, i) => `<div class="kygh${x.d === t ? ' now' : ''}${x.off ? ' off' : ''}" ${at(i + 2, 1)}><b>${WD[dowOf(x.d)]}</b> ${mdOf(x.d)}${x.d === t ? ' <i>오늘</i>' : ''}${x.off ? ` <small>${esc(offName(x.d) || '쉬는 날')}</small>` : ''}</div>`).join('');
  for (let p = 0; p < n; p++) {
    h += `<div class="kygp" ${at(1, p + 2)}><b>${p + 1}</b><small>${esc(ps[p] || '').replace('-', '<br>~')}</small></div>`;
    D.forEach((x, i) => {
      if (x.empty) { if (!p) h += `<div class="kygc off" ${at(i + 2, 2, n)}><span class="none">쉬는 날</span></div>`; return; }
      const sj = x.tt[p] || '', v = x.o.n?.[p] || '', pv = v ? null : kyPrev(x.d, p, sj), ch = x.o.s?.[p] != null;
      h += `<div class="kygc${x.d === t ? ' now' : ''}${x.d === t && p === np ? ' cur' : ''}${x.off ? ' off' : ''}" ${at(i + 2, p + 2)}><input class="kys${ch ? ' ch' : ''}" data-ks="${x.d}:${p}" value="${esc(sj)}" placeholder="과목" aria-label="${esc(dLabel(x.d))} ${p + 1}교시 과목" title="${ch ? '그날만 바꾼 과목이에요' : '과목 (고치면 그날만 바뀌어요)'}">`
        + `<textarea class="kyn" data-kn="${x.d}:${p}" rows="1" aria-label="${esc(dLabel(x.d))} ${p + 1}교시 수업 메모" placeholder="${esc(pv ? kyPvShort(pv) : sj ? '수업 메모' : '')}">${esc(v)}</textarea>${x.pg[p] ? kyPgHTML(x.pg[p], x.d, p) : ''}</div>`;
    });
  }
  return h + '</div>';
}
function kyWeek() {
  const fri = addDays(kyMon, 4), t = today();
  let h = `<div class="calhead"><button data-kyw="-1">‹</button><b style="font-size:15px">${mdOf(kyMon)} ~ ${mdOf(fri)}</b><button data-kyw="0" style="font-size:13px">이번 주</button><button data-kyw="1">›</button></div>`;
  if (kyPend) h += kyPendHTML();
  kyWasWide = kyWide();
  if (kyWasWide) h += kyGrid(); else {
  // 요일 줄: 하루씩 크게 봐요(처음엔 오늘). 한 주 전체는 📅 한 달에서 한눈에
  h += `<div class="kystrip">${[0, 1, 2, 3, 4].map(i => { const d = addDays(kyMon, i), nm = Object.values(LSN(d)?.n || {}).filter(Boolean).length; return `<button class="kyb${d === kyDay ? ' on' : ''}${d === t ? ' now' : ''}${schoolDay(d) ? '' : ' off'}" data-kyday="${d}"><b>${WD[dowOf(d)]}</b><span>${mdOf(d)}</span>${d === t ? '<i>오늘</i>' : nm ? `<i>✏️${nm}</i>` : ''}</button>`; }).join('')}</div>`;
  h += '<div class="kyweek">';
  for (const d of [kyDay]) {
    const off = !schoolDay(d), tt = ttFor(d), o = LSN(d) || {}, n = kyPeriods(d);
    h += `<div class="kyday${d === t ? ' now' : ''}${off ? ' off' : ''}"><div class="kyhd">${esc(dLabel(d))}${off ? ` <small>${esc(offName(d) || '쉬는 날')}</small>` : ''}</div>`;
    if (off && !tt.some(Boolean) && !Object.keys(o.n || {}).length) { h += '<div class="none" style="padding:10px 0">쉬는 날</div></div>'; continue; }
    const ps = ttCfg().periods, pg = kyPgDay(d, tt);
    for (let p = 0; p < n; p++) {
      const sj = tt[p] || '', pv = o.n?.[p] ? null : kyPrev(d, p, sj), ch = o.s?.[p] != null;
      h += `<div class="kyp"><div class="kyl"><span class="kyno">${p + 1}</span><input class="kys${ch ? ' ch' : ''}" data-ks="${d}:${p}" value="${esc(sj)}" placeholder="과목" title="${ch ? '그날만 바꾼 과목이에요' : '과목 (고치면 그날만 바뀌어요)'}"><small class="kytm">${esc(ps[p] || '')}</small></div>`
        + `<textarea class="kyn" data-kn="${d}:${p}" rows="1" placeholder="${esc(pv ? `지난 차시 ${mdOf(pv.d)}: ${pv.t}` : sj ? '수업 메모' : '')}">${esc(o.n?.[p] || '')}</textarea>${pg[p] ? kyPgHTML(pg[p], d, p) : ''}</div>`;
    }
    h += '</div>';
  }
  h += '</div>';
  }
  h += `<div class="bar" style="margin:10px 0 6px"><button class="g" data-kya="photo">📷 주간학습안내로 채우기</button><button class="g" data-kya="print">🖨️ 인쇄</button><input type="file" id="kyFile" accept="image/*,application/pdf" hidden></div>`;
  h += `<div class="hint" >칸에 수업 메모를 적으면 저절로 저장돼요. 빈칸에 흐리게 보이는 글은 <b>같은 과목 지난 차시</b>에 적은 메모예요. 과목 이름을 고치면 그날만 바뀌어요(기본 시간표는 그대로).</div>`;
  return h;
}
function kyMonthHTML() {
  const [y, m] = kyMonth.split('-').map(Number), first = `${kyMonth}-01`, last = ymd(new Date(y, m, 0)), t = today();
  let h = `<div class="calhead"><button data-kym="-1">‹</button><b style="font-size:15px">${y}년 ${m}월</b><button data-kym="0" style="font-size:13px">이번 달</button><button data-kym="1">›</button></div>`;
  h += `<div class="hint" style="margin-bottom:6px">날짜를 누르면 그 주 🗓️ 주간 수업으로 가요.</div><div class="kymon"><div class="kymh">월</div><div class="kymh">화</div><div class="kymh">수</div><div class="kymh">목</div><div class="kymh">금</div>`;
  for (let mon = monOf(first); mon <= last; mon = addDays(mon, 7)) for (let i = 0; i < 5; i++) {
    const d = addDays(mon, i), out = d.slice(0, 7) !== kyMonth, off = !schoolDay(d), tt = ttFor(d), o = LSN(d) || {};
    const lines = out ? [] : tt.map((s, p) => s || o.n?.[p] ? `<div class="kyml"><b>${p + 1}</b> ${esc(sjShort(s))}</div>${o.n?.[p] ? `<div class="kymm" title="${esc(o.n[p])}">${esc(o.n[p].replace(/\s*\n\s*/g, ' '))}</div>` : ''}` : '').filter(Boolean);
    h += `<div class="kymc${out ? ' out' : ''}${d === t ? ' now' : ''}${off ? ' off' : ''}" data-kyd="${d}"><div class="kymd">${+d.slice(8)}${off && !out && offName(d) ? ` <small>${esc(offName(d))}</small>` : ''}</div>${lines.join('')}</div>`;
  }
  return h + '</div>';
}
function cKyTT() { return kyTabs() + (kyView === 'month' ? kyMonthHTML() : kyView === 'base' ? cTT() : kyWeek()); }
CFN.tt = cKyTT;

// ☀️ 오늘 화면 시간표: 과목 아래에 수업 메모 칸 — 여기서 바로 적어요(저장은 📚 시간표와 같은 data-kn, v0.36.2)
// 보일 때만 과목 이름 줄이기: 자율·자치활동 → 자율, 동아리활동 → 동아리 (저장된 이름·시수 계산은 그대로)
const sjShort = s => { const t = String(s || '').trim(); return /^자율.{0,3}자치/.test(t) ? '자율' : t.replace(/^(자율|동아리|진로|봉사)\s*활동$/, '$1'); };
const kyMemoBox = (d, i, sj, o) => { const v = o.n?.[i] || '', pv = v ? null : kyPrev(d, i, sj); return `<textarea class="kyn kyt" data-kn="${d}:${i}" rows="1" aria-label="${i + 1}교시 수업 메모" placeholder="${esc(pv ? `지난 차시 ${mdOf(pv.d)}: ${pv.t}` : '✏️ 수업 메모')}">${esc(v)}</textarea>`; };
ttTable = d => {
  const tt = ttFor(d), np = d === today() ? nowPeriod() : -1, o = LSN(d) || {};
  if (!tt.some(Boolean)) return '<div class="box"><div class="none">시간표가 없어요 — 📚 시간표에서 넣거나 나이스에서 받아요</div></div>';
  return `<table class="tt" style="border-radius:12px;overflow:hidden"><tbody>${tt.map((x, i) => `<tr class="${i === np ? 'now' : ''}"><th style="width:54px">${i + 1}교시</th><td><div class="kyr"><b>${esc(sjShort(x) || '-')}</b>${x || o.n?.[i] ? kyMemoBox(d, i, x, o) : ''}</div></td></tr>`).join('')}</tbody></table>`; // 교시 시각은 📚 시간표(주간 수업·기본)에만 (사용자 요청 v0.36.2)
};

// 📷 주간학습안내 사진·PDF → AI가 그 주 과목과 배울 내용을 읽어요 (무료 제미나이, 학생 이름 없음)
function kyShrink(file) {
  if (!/^image\//.test(file.type)) return Promise.resolve(file);
  return new Promise(ok => {
    const img = new Image(), u = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 2000 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      c.toBlob(b => ok(b || file), 'image/jpeg', 0.88);
    };
    img.onerror = () => { URL.revokeObjectURL(u); ok(file); };
    img.src = u;
  });
}
async function kyReadPlan(file) {
  if (kyBusy) return;
  if (file.size > 15e6) return toast('⚠️ 파일이 너무 커요 (15MB까지)', 4000);
  kyBusy = true; toast('📷 주간학습안내를 읽는 중… (10~30초)', 30000);
  try {
    const f = await kyShrink(file), days = [0, 1, 2, 3, 4].map(i => `${i + 1}=${['월', '화', '수', '목', '금'][i]} ${mdOf(addDays(kyMon, i))}`).join(', ');
    const sys = '너는 초등학교 주간학습안내(주간 시간표) 읽기 도우미야. 그림이나 PDF에서 요일별·교시별 과목과 배울 내용(단원·차시·활동)을 읽어. 보이지 않는 칸은 넣지 마. 지어내지 마. memo는 그 시간에 배울 내용을 짧게(40자 안). 사람 이름은 적지 마.';
    const r = await gemini([{ role: 'user', parts: [{ inline_data: { mime_type: f.type || file.type, data: await b64(f) } }, { text: `이번 주는 ${days}이야. 요일 번호(dow 1~5)와 교시 번호(p, 1부터)로 답해.` }] }], {
      system: sys, temp: 0.1, timeout: 120000,
      schema: { type: 'OBJECT', properties: { rows: { type: 'ARRAY', items: { type: 'OBJECT', properties: { dow: { type: 'INTEGER' }, p: { type: 'INTEGER' }, subj: { type: 'STRING' }, memo: { type: 'STRING' } }, required: ['dow', 'p', 'subj'] } } }, required: ['rows'] }
    });
    const rows = (r.rows || []).filter(x => x.dow >= 1 && x.dow <= 5 && x.p >= 1 && x.p <= 10 && (x.subj || x.memo))
      .map(x => ({ d: addDays(kyMon, x.dow - 1), p: x.p - 1, subj: String(x.subj || '').trim().slice(0, 20), memo: String(x.memo || '').trim().slice(0, 120) }));
    if (!rows.length) toast('😢 시간표를 찾지 못했어요. 더 밝고 반듯하게 찍어 보세요', 4000);
    else { kyPend = { mon: kyMon, rows }; toast(`📷 ${rows.length}칸을 읽었어요 — 확인하고 넣어 주세요`, 3500); }
  } catch (e) { toast('⚠️ ' + e.message, 4500); }
  kyBusy = false; cRender();
}
function kyPendHTML() {
  const by = {};
  for (const x of kyPend.rows) (by[x.d] ||= []).push(x);
  return `<div class="card" style="background:#f4f8ff;margin-bottom:10px"><h4>📷 주간학습안내에서 읽은 것 (${mdOf(kyPend.mon)} 주)</h4><div class="hint">과목이 기본 시간표와 다르면 그날만 바꾸고, 수업 메모는 비어 있는 칸에만 넣어요(이미 적은 메모는 그대로).</div>`
    + Object.keys(by).sort().map(d => `<div style="margin:6px 0"><b>${esc(dLabel(d))}</b> ${by[d].sort((a, b) => a.p - b.p).map(x => `<span class="kyc">${x.p + 1}. ${esc(x.subj)}${x.memo ? ` <small>${esc(x.memo)}</small>` : ''}</span>`).join(' ')}</div>`).join('')
    + `<div class="bar"><button class="p" data-kya="pendok">넣기</button><button class="g" data-kya="pendno">취소</button></div></div>`;
}
function kyApply() {
  let s = 0, m = 0;
  const by = {};
  for (const x of kyPend.rows) (by[x.d] ||= []).push(x);
  for (const d in by) {
    const base = kyBase(d);
    kySave(d, n => {
      for (const x of by[d]) {
        if (x.subj && subjNorm(x.subj) !== subjNorm(base[x.p] || '')) { n.s[x.p] = x.subj; s++; }
        else if (x.subj && n.s[x.p] != null) delete n.s[x.p];
        if (x.memo && !n.n[x.p]) { n.n[x.p] = x.memo; n.sj[x.p] = x.subj || base[x.p] || ''; m++; }
      }
    });
  }
  kyPend = null;
  toast(`✅ 넣었어요 — 바뀐 과목 ${s}칸 · 수업 메모 ${m}칸`, 3500);
}
function kyPrint() {
  const ps = ttCfg().periods, ds = [0, 1, 2, 3, 4].map(i => addDays(kyMon, i)), n = Math.max(...ds.map(kyPeriods));
  let b = `<table><tr><th style="width:60px">교시</th>${ds.map(d => `<th>${esc(dLabel(d).replace(/^(오늘|내일|어제) /, ''))}</th>`).join('')}</tr>`;
  for (let p = 0; p < n; p++) b += `<tr><th>${p + 1}교시<br><small>${esc(ps[p] || '')}</small></th>${ds.map(d => { const s = ttFor(d)[p] || '', mm = LSN(d)?.n?.[p] || ''; return `<td><b>${esc(s)}</b>${mm ? `<div class="pre">${esc(mm)}</div>` : ''}</td>`; }).join('')}</tr>`;
  printH(`주간 수업 (${mdOf(kyMon)}~${mdOf(addDays(kyMon, 4))})`, b + '</table>');
}

// 누르기·적기 (school.js·class.js 처리와 겹치지 않게 data-ky… 이름만)
$('pClass').addEventListener('click', e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  if ((d = g('kyv'))) { kyView = d.kyv; ls.set('kyView', kyView); kyPend = null; return cRender(); }
  if ((d = g('kyw'))) { if (+d.kyw) { kyMon = addDays(kyMon, 7 * +d.kyw); kyDay = addDays(kyDay, 7 * +d.kyw); } else { kyMon = kyStart(); kyDay = kyToday(); } kyPend = null; return cRender(); }
  if ((d = g('kyday'))) { kyDay = d.kyday; return cRender(); }
  if ((d = g('kym'))) { const [y, m] = kyMonth.split('-').map(Number); kyMonth = +d.kym ? ymd(new Date(y, m - 1 + +d.kym, 1)).slice(0, 7) : today().slice(0, 7); return cRender(); }
  if ((d = g('kypg'))) { const [id, i, dd, pp] = d.kypg.split('|'), x = CL(id), r = x?.rows?.[+i]; if (!r) return; const was = r.d; pgToggle(id, +i, dd); if (!was && !LSN(dd)?.n?.[pp]) kySetMemo(dd, +pp, [r.u, r.c].filter(Boolean).join(' ') + (r.p ? ` (${r.p}쪽)` : '')); toast(was ? '↩️ 진도 표시를 지웠어요' : '📖 진도표에 했어요로 표시했어요'); return cRender(); }
  if ((d = g('kpj'))) { kpSubj = d.kpj; if (d.kpv) { kpView = d.kpv; ls.set('kpView', kpView); } return cRender(); }
  if ((d = g('kpv'))) { kpView = d.kpv; ls.set('kpView', kpView); return cRender(); }
  if ((d = g('kps'))) { kpSem = d.kps; return cRender(); }
  if ((d = g('kpm'))) { kpMemo = !kpMemo; return cRender(); }
  if ((d = g('kpa'))) return kpAct(d.kpa);
  if ((d = g('kygo'))) { clsTab = 'tt'; ls.set('clsTab', clsTab); kyMon = monOf(d.kygo); kyDay = d.kygo; kyView = 'week'; ls.set('kyView', kyView); cRender(); $('pClass').scrollTop = 0; return; }
  if ((d = g('kyd'))) { kyMon = monOf(d.kyd); kyDay = d.kyd; kyView = 'week'; ls.set('kyView', kyView); return cRender(); }
  if ((d = g('kya'))) {
    if (d.kya === 'photo') { if (kyBusy) return toast('읽는 중이에요… 잠시만요'); return $('kyFile')?.click(); }
    if (d.kya === 'print') return kyPrint();
    if (d.kya === 'pendok' && kyPend) { kyApply(); return cRender(); }
    if (d.kya === 'pendno') { kyPend = null; return cRender(); }
  }
});
// 메모를 적으면 다시 그리지 않고 빈칸의 「지난 차시」 글씨만 고쳐요 (쓰던 칸이 흔들리지 않게)
function kyHints() {
  SC_ROOT.querySelectorAll('textarea.kyn').forEach(t => {
    if (t.value) return;
    const [d, p] = t.dataset.kn.split(':'), sj = ttFor(d)[+p] || '', pv = kyPrev(d, +p, sj);
    t.placeholder = pv && t.closest('.kygc') ? kyPvShort(pv) : pv ? `지난 차시 ${mdOf(pv.d)}: ${pv.t}` : sj ? (t.classList.contains('kyt') ? '✏️ 수업 메모' : '수업 메모') : '';
  });
}
const kyT = {}, kyWait = new Map();
$('pClass').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.kn) {
    t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px';
    clearTimeout(kyT[t.dataset.kn]);
    kyT[t.dataset.kn] = setTimeout(() => kyMemoSave(t), 700);
    kyWait.set(t.dataset.kn, t);
  }
});
// 적다가 바로 앱을 닫거나 다른 앱으로 가도 저장돼요
function kyMemoSave(t) { const k = t.dataset.kn; clearTimeout(kyT[k]); kyWait.delete(k); const [d, p] = k.split(':'); kySetMemo(d, +p, t.value.trim()); kyHints(); }
const kyFlush = () => { for (const t of [...kyWait.values()]) kyMemoSave(t); };
addEventListener('pagehide', kyFlush);
document.addEventListener('visibilitychange', () => { if (document.hidden) kyFlush(); });
$('pClass').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.kn) { kyMemoSave(t); t.classList.add('saved'); setTimeout(() => t.classList.remove('saved'), 900); }
  else if (t.dataset.ks) { const [d, p] = t.dataset.ks.split(':'); kySetSubj(d, +p, t.value.trim()); cRender(); }
  else if (t.id === 'kyImpF' && t.files?.[0]) { const f = t.files[0]; t.value = ''; kyImpFile(f); }
  else if (t.id === 'kyImpSubj' && kyImp) { kyImp.subj = t.value.trim(); cRender(); }
  else if (t.id === 'kyFile' && t.files?.[0]) { const f = t.files[0]; t.value = ''; kyReadPlan(f); }
});
// 메모 칸 높이를 글에 맞춰요
{
  const _after = window.cAfter;
  window.cAfter = tab => { _after?.(tab); if (tab === 'tt' || tab === 'today') SC_ROOT.querySelectorAll('textarea.kyn').forEach(t => { if (t.value) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 2 + 'px'; } }); };
}

/* ===================== K2 📖 진도표: 📊 시수 · 📝 수업 기록 · 하루 칸에서 진도 한 번에 ===================== */
let kpView = ls.get('kpView', 'prog'), kpSem = '', kpSubj = '', kpMemo = false;
if (!['prog', 'sisu', 'rec'].includes(kpView)) kpView = 'prog';
function kySems(ay = curAY()) { // 1학기 = 3/1 ~ 여름 방학식, 2학기 = 그다음 날 ~ 2월 끝 (방학식을 모르면 8/15로 나눠요)
  const sum = (NC.sched || []).filter(x => /방학식/.test(x.n) && x.d >= ay + '-07-01' && x.d <= ay + '-08-31').map(x => x.d).sort()[0] || ay + '-08-15';
  const end = addDays(`${ay + 1}-03-01`, -1);
  return { 1: [ay + '-03-01', sum], 2: [addDays(sum, 1), end], y: [ay + '-03-01', end] };
}
const kyCurSem = () => today() <= kySems()[1][1] ? '1' : '2';
const kySemName = k => ({ 1: '1학기', 2: '2학기', y: '학년도 전체' })[k];
// 학교 가는 날마다 시간표를 펼쳐요 → [{d, p, s(과목), k(과목 비교용), src}]
function kyLessons(from, to) {
  const out = [];
  for (let d = from, n = 0; d <= to && n < 400; d = addDays(d, 1), n++) {
    if (!schoolDay(d)) continue;
    const src = (NC.tt?.[d] || []).some(Boolean) || (TTH(d) || []).some(Boolean) || LSN(d)?.s ? 'neis' : 'base';
    ttFor(d).forEach((s, p) => { const k = subjNorm(s); if (k && k !== '-') out.push({ d, p, s, k, src }); });
  }
  return out;
}
const kyOrder = ks => { const L = subjList().map(subjNorm); return ks.sort((a, b) => ((L.indexOf(a) + 1 || 99) - (L.indexOf(b) + 1 || 99)) || a.localeCompare(b)); };
function kpTabs() {
  return `<div class="kyv">${[['prog', '📖 진도표'], ['sisu', '📊 시수'], ['rec', '📝 수업 기록']].map(([k, l]) => `<button class="chip ${kpView === k ? 'on' : ''}" data-kpv="${k}">${l}</button>`).join('')}</div>`;
}
const kpSemChips = sem => `<div class="sub" style="flex-wrap:wrap;margin-bottom:8px">${['1', '2', 'y'].map(k => `<button class="chip ${sem === k ? 'on' : ''}" data-kps="${k}">${kySemName(k)}</button>`).join('')}</div>`;
function kySisuData(sem) {
  const [f, t] = kySems()[sem], td = today(), all = kyLessons(f, t), names = {}, c = {}, est = new Set();
  for (const x of all) {
    names[x.k] ||= x.s; const o = c[x.k] ||= { done: 0, left: 0, memo: 0 };
    if (x.d <= td) { o.done++; if (LSN(x.d)?.n?.[x.p]) o.memo++; if (x.src === 'base') est.add(x.d); } else o.left++;
  }
  return { f, t, names, c, ks: kyOrder(Object.keys(c)), est: est.size };
}
function kySisu() {
  const sem = kpSem || kyCurSem(), D = kySisuData(sem), sum = k => D.ks.reduce((a, x) => a + D.c[x][k], 0);
  let h = kpSemChips(sem) + `<div class="hint" style="margin-bottom:6px">${mdOf(D.f)} ~ ${mdOf(D.t)} · 학교 가는 날의 시간표를 세었어요(주말·휴업일·방학 빼고). 「남은」은 오늘 뒤 시간표대로 셈한 것이에요.</div>`;
  if (!D.ks.length) return h + '<div class="box"><div class="none">시간표가 없어요 — 📚 시간표에서 넣거나 나이스 학교를 골라 주세요</div></div>';
  h += `<div style="overflow-x:auto"><table class="tt kysisu"><thead><tr><th style="text-align:left">과목</th><th>한 시간</th><th>남은</th><th>모두</th><th>메모 적음</th></tr></thead><tbody>`
    + D.ks.map(k => { const o = D.c[k], all = o.done + o.left; return `<tr><td style="text-align:left"><b>${esc(D.names[k])}</b>${bar(o.done, all)}</td><td><b>${o.done}</b></td><td>${o.left}</td><td>${all}</td><td>${o.memo ? `<button class="del" data-kpj="${esc(k)}" data-kpv="rec" title="수업 기록 보기">${o.memo}</button>` : '<span class="hint">0</span>'}</td></tr>`; }).join('')
    + `<tr class="kysum"><td style="text-align:left">합계</td><td>${sum('done')}</td><td>${sum('left')}</td><td>${sum('done') + sum('left')}</td><td>${sum('memo')}</td></tr></tbody></table></div>`;
  if (D.est) h += `<div class="hint">※ 지난 ${D.est}일은 나이스 시간표가 없어서 ⚙️ 기본 시간표로 셌어요(어림). 이제부터 받은 나이스 시간표는 쌓아 두고 그대로 세요.</div>`;
  return h + `<div class="bar"><button class="g" data-kpa="sisucsv">⬇️ 엑셀 받기</button><button class="g" data-kpa="sisuprt">🖨️ 인쇄</button></div>`;
}
function kyRecData(sem) {
  const [f, t] = kySems()[sem], all = kyLessons(f, t < today() ? t : today()), by = {}, names = {};
  for (const x of all) { names[x.k] ||= x.s; (by[x.k] ||= []).push(x); }
  return { f, t, by, names, ks: kyOrder(Object.keys(by)) };
}
function kyRec() {
  const sem = kpSem || kyCurSem(), D = kyRecData(sem);
  let h = kpSemChips(sem);
  if (!D.ks.length) return h + '<div class="box"><div class="none">아직 지난 수업이 없어요</div></div>';
  if (!D.by[kpSubj]) kpSubj = D.ks.find(k => D.by[k].some(x => LSN(x.d)?.n?.[x.p])) || D.ks[0];
  const l = D.by[kpSubj], memoN = l.filter(x => LSN(x.d)?.n?.[x.p]).length;
  h += `<div class="sub" style="flex-wrap:wrap">${D.ks.map(k => `<button class="chip ${k === kpSubj ? 'on' : ''}" data-kpj="${esc(k)}">${esc(D.names[k])} <small>${D.by[k].length}</small></button>`).join('')}</div>`;
  h += `<div class="row2" style="align-items:center;margin:6px 0"><b style="flex:1">📝 ${esc(D.names[kpSubj])} — ${l.length}시간 중 메모 ${memoN}개</b><button class="chip ${kpMemo ? 'on' : ''}" data-kpm="1">메모 있는 것만</button></div>`;
  const rows = l.map((x, i) => ({ ...x, no: i + 1, m: LSN(x.d)?.n?.[x.p] || '' })).filter(x => !kpMemo || x.m).reverse();
  h += `<div class="box">${rows.map(x => `<div class="row kyrec" data-kygo="${x.d}" title="그날 수업으로 가기"><span class="when">${esc(dLabel(x.d))}<br><small>${x.p + 1}교시 · ${x.no}차시</small></span><div class="t">${x.m ? `<div style="white-space:pre-wrap">${esc(x.m)}</div>` : '<span class="hint">(메모 없음)</span>'}</div></div>`).join('') || '<div class="none">메모가 없어요</div>'}</div>`;
  return h + `<div class="hint">줄을 누르면 그날 🗓️ 주간 수업으로 가서 메모를 고칠 수 있어요. 차시는 이번 학기 시간표에서 그 과목이 몇 번째 시간인지예요.</div><div class="bar"><button class="g" data-kpa="reccsv">⬇️ 엑셀 받기</button><button class="g" data-kpa="recprt">🖨️ 인쇄</button></div>`;
}
function kpAct(a) {
  if (a === 'imp') return $('kyImpF')?.click();
  if (a === 'impok' && kyImp) return kyImpApply();
  if (a === 'impno') { kyImp = null; return cRender(); }
  const sem = kpSem || kyCurSem(), nm = `${curAY()}학년도 ${kySemName(sem)}`;
  if (a === 'sisucsv' || a === 'sisuprt') {
    const D = kySisuData(sem), rows = D.ks.map(k => [D.names[k], D.c[k].done, D.c[k].left, D.c[k].done + D.c[k].left, D.c[k].memo]);
    if (a === 'sisucsv') return csvDown(`시수_${nm}`, [['과목', '한 시간', '남은', '모두', '메모 적음'], ...rows]);
    return printH(`시수 (${nm}, ${today()} 기준)`, `<table><tr><th>과목</th><th>한 시간</th><th>남은</th><th>모두</th><th>메모 적음</th></tr>${rows.map(r => `<tr>${r.map(v => `<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>${D.est ? `<p>※ ${D.est}일은 기본 시간표로 어림</p>` : ''}`);
  }
  if (a === 'reccsv' || a === 'recprt') {
    const D = kyRecData(sem), l = (D.by[kpSubj] || []).map((x, i) => [x.d, `${x.p + 1}교시`, `${i + 1}차시`, LSN(x.d)?.n?.[x.p] || '']).filter(r => !kpMemo || r[3]);
    const title = `${D.names[kpSubj] || ''} 수업 기록 (${nm})`;
    if (a === 'reccsv') return csvDown(title.replace(/\s+/g, '_'), [['날짜', '교시', '차시', '수업 메모'], ...l]);
    return printH(title, `<table><tr><th style="width:90px">날짜</th><th style="width:50px">교시</th><th style="width:50px">차시</th><th>수업 메모</th></tr>${l.map(r => `<tr>${r.map((v, i) => `<td${i === 3 ? ' class="pre"' : ''}>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`);
  }
}
CFN.prog = () => kpTabs() + (kpView === 'sisu' ? kySisu() : kpView === 'rec' ? kyRec() : (kyImp ? kyImpHTML() : `<div class="bar" style="margin:0 0 8px"><button class="g" data-kpa="imp">📅 날짜 있는 진도표 파일 넣기 (엑셀·한글)</button><input type="file" id="kyImpF" accept=".xlsx,.xls,.xlsm,.csv,.ods,.hwpx" hidden></div>`) + cProg());
/* ---------- K2+ 📅 날짜 있는 교과 진도표 파일(엑셀·한글) 넣기 (사용자 요청 2026-12-23) ----------
   학기 초에 「날짜 | 요일 | 교시 | 단원 | 학습내용 | 쪽수 | 해당차시 | 전체차시」 같은 진도표를 넣으면
   ① 📖 진도표(그 과목)를 만들고(지난 날 것은 했어요로), ② 그 날짜·교시 수업 메모를 미리 채우고,
   ③ 시간표 과목이 다르면 그날만 그 과목으로 바꿔요(고를 수 있어요). 다시 넣으면 저절로 채운 메모만 새로 바꿔요(a 표시). */
let kyImp = null; // { subj, rows:[{d, p(1부터), u, c, pg, no, tot}], fname, sheet }
const kyDateOf = v => {
  const s = String(v || '').trim(); let m;
  if ((m = s.match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/))) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/))) return `${m[3].length === 2 ? '20' + m[3] : m[3]}-${pad(+m[1])}-${pad(+m[2])}`; // 엑셀 날짜 칸(월/일/년)
  if ((m = s.match(/^(\d{1,2})\s*[.\/월]\s*(\d{1,2})/))) { const y = +m[1] >= 3 ? curAY() : curAY() + 1; return `${y}-${pad(+m[1])}-${pad(+m[2])}`; }
  return '';
};
function kyImpParse(tables, fname) {
  const H = { d: /날짜|일자/, p: /교시/, u: /단원/, c: /학습\s*내용|차시\s*명|학습\s*주제|내용|주제/, pg: /쪽/, no: /해당\s*차시|^차시$/, tot: /전체\s*차시/ };
  for (const t of tables) {
    const hi = t.rows.slice(0, 6).findIndex(r => r.some(c => H.d.test(c)) && r.some(c => H.p.test(c)));
    if (hi < 0) continue;
    const h = t.rows[hi], col = {};
    for (const k in H) col[k] = h.findIndex(c => H[k].test(c) && !(k === 'pg' && /보조/.test(c)) && !(k === 'c' && /프로젝트/.test(c)));
    const rows = t.rows.slice(hi + 1).map(r => ({ d: kyDateOf(r[col.d]), p: parseInt(r[col.p], 10), u: col.u >= 0 ? r[col.u] || '' : '', c: col.c >= 0 ? r[col.c] || '' : '', pg: col.pg >= 0 ? String(r[col.pg] || '').replace(/^NaN$/, '') : '', no: col.no >= 0 ? r[col.no] || '' : '', tot: col.tot >= 0 ? r[col.tot] || '' : '' }))
      .filter(r => okDate(r.d) && r.p >= 1 && r.p <= 10 && (r.c || r.u));
    if (!rows.length) continue;
    const L = subjList(), toks = `${fname.replace(/\.[^.]+$/, '')} ${t.name}`.split(/[_\-\s.()]+/).filter(Boolean);
    const subj = toks.find(x => L.some(s => subjNorm(s) === subjNorm(x))) || toks.find(x => !/진도|교과|시트|sheet|표/i.test(x)) || '';
    return { subj, rows: rows.sort((a, b) => (a.d + pad(a.p)).localeCompare(b.d + pad(b.p))), fname, sheet: t.name };
  }
  return null;
}
async function kyImpFile(f) {
  if (fiExt(f) === 'hwp') return toast(FI_HWP_MSG, 9000);
  toast('📂 진도표 파일 읽는 중…');
  try {
    const d = await readDoc(f), x = d.tables.length ? kyImpParse(d.tables, f.name) : null;
    if (!x) return toast('⚠️ 「날짜」와 「교시」 칸이 있는 표를 못 찾았어요. 날짜 없는 진도표는 아래 「＋ 과목」에 붙여넣어 주세요', 8000);
    kyImp = x; kpView = 'prog'; ls.set('kpView', kpView); cRender();
  } catch (e) { toast('⚠️ ' + e.message, 8000); }
}
const kyImpMemo = r => `${r.c || r.u}${r.pg ? ` (${r.pg}쪽)` : ''}`;
function kyImpHTML() {
  const x = kyImp, subj = x.subj, td = today();
  const diff = x.rows.filter(r => subjNorm(kyBase(r.d)[r.p - 1] || '') !== subjNorm(subj)).length, past = x.rows.filter(r => r.d <= td).length;
  const old = progs().find(p => subjNorm(p.subj) === subjNorm(subj));
  return `<div class="card" style="background:#f4f8ff"><h4>📅 진도표 파일 넣기 — ${esc(x.fname)}</h4>
  <div class="row2" style="align-items:center"><label style="font-size:13.5px;white-space:nowrap">과목</label><input class="fld" id="kyImpSubj" list="kyImpL" value="${esc(subj)}" style="max-width:160px;margin:0">${subjDL('kyImpL')}</div>
  <div style="line-height:1.8;margin:6px 0">📚 <b>${x.rows.length}시간</b> · ${esc(dLabel(x.rows[0].d))} ~ ${esc(dLabel(x.rows[x.rows.length - 1].d))}<br>
  ✏️ 그 날짜·교시 <b>수업 메모</b>를 미리 채워요 (선생님이 직접 적은 메모는 그대로)<br>
  📖 <b>진도표</b>를 ${old ? `새로 바꿔요 (지금 ${old.rows.length}차시 → ${x.rows.length}차시)` : '만들어요'} · 지난 ${past}시간은 ✅ 했어요로, 앞으로는 날짜가 지나면 저절로 ✅</div>
  <label style="display:flex;gap:6px;align-items:center;font-size:13.5px"><input type="checkbox" id="kyImpOv" checked> 시간표 과목이 다른 ${diff}칸은 그날만 「${esc(subj)}」(으)로 바꾸기</label>
  <div class="hint" style="margin-top:4px">미리 보기: ${x.rows.slice(0, 3).map(r => `${esc(mdOf(r.d))} ${r.p}교시 ${esc(kyImpMemo(r))}`).join(' · ')} …</div>
  <div class="bar"><button class="p" data-kpa="impok">넣기</button><button class="g" data-kpa="impno">취소</button></div></div>`;
}
function kyImpApply() {
  const subj = ($('kyImpSubj')?.value || kyImp.subj).trim(); if (!subj) return toast('과목 이름을 적어 주세요');
  const ov = $('kyImpOv')?.checked !== false, td = today(), rows = kyImp.rows;
  const old = progs().find(p => subjNorm(p.subj) === subjNorm(subj));
  const o = { ...(old || {}), id: old?.id || uid('pg'), t: 'prog', subj, src: kyImp.fname, rows: rows.map(r => ({ u: r.u, c: r.c, p: r.pg, d: r.d <= td ? r.d : '', plan: r.d, pp: r.p })) };
  put('class', o); pgSel = o.id; ls.set('pgSel', pgSel);
  const by = {}; rows.forEach(r => (by[r.d] ||= []).push(r));
  let m = 0, s = 0;
  for (const d in by) {
    const base = kyBase(d);
    kySave(d, n => {
      for (const r of by[d]) {
        const i = r.p - 1;
        if (ov && subjNorm(base[i] || '') !== subjNorm(subj)) { n.s[i] = subj; s++; }
        if (!n.n[i] || n.a[i]) { n.n[i] = kyImpMemo(r); n.sj[i] = subj; n.a[i] = 1; m++; }
      }
    });
  }
  kyImp = null;
  toast(`✅ ${subj} 진도표 ${rows.length}차시 · 수업 메모 ${m}칸${s ? ` · 과목 바꾼 칸 ${s}` : ''}`, 5000);
  cRender();
}
// 날짜가 있는 진도표는 그날이 지나면 저절로 ✅ (선생님이 ↩️로 지운 것(nd)은 그대로)
function kyAutoDone() {
  const td = today();
  for (const p of progs()) {
    if (!p.rows?.some(r => r.plan && r.plan <= td && !r.d && !r.nd)) continue;
    put('class', { ...p, rows: p.rows.map(r => r.plan && r.plan <= td && !r.d && !r.nd ? { ...r, d: r.plan } : r) });
  }
}
let kyAutoDay = '';
{ const _r = cRender; cRender = (...a) => { if (kyAutoDay !== today() && (Store.state === 'ok' || !scOwner())) { kyAutoDay = today(); try { kyAutoDone(); } catch (e) {} } return _r(...a); }; }
{ const _t = pgToggle; pgToggle = (id, i, day = today()) => { const x = CL(id), r = x?.rows?.[i]; if (!r?.plan) return _t(id, i, day); const rows = x.rows.map(o => ({ ...o })); if (r.d) { rows[i].d = ''; rows[i].nd = 1; } else { rows[i].d = day; delete rows[i].nd; } put('class', { ...x, rows }); }; }
// 🗓️ 하루 칸: 그 과목 📖 진도표가 있으면 그 시간에 나갈 진도를 보여 주고, 「✓ 했어요」 한 번에 진도표 체크 + 빈 메모 채우기
function kyPgDay(d, tt) {
  const out = {}, pt = progToday(d), seen = {};
  if (!pt.length) return out;
  tt.forEach((s, p) => {
    const t = subjNorm(s); if (!t) return;
    const k = seen[t] = (seen[t] ?? -1) + 1;
    const e = pt.find(o => t.includes(subjNorm(o.p.subj)) || subjNorm(o.p.subj).includes(t)), it = e?.items[k];
    if (it) out[p] = { id: e.p.id, i: it.i, r: it.r };
  });
  return out;
}
const kyPgHTML = (g, d, p) => g.r.d === d
  ? `<div class="kypg done">✅ 진도 ${esc([g.r.u, g.r.c].filter(Boolean).join(' '))} <button class="chip" data-kypg="${g.id}|${g.i}|${d}|${p}" title="진도표 표시 지우기">↩️</button></div>`
  : `<div class="kypg">📖 나갈 진도: <b>${esc(g.r.u || '')}</b> ${esc(g.r.c || '')}${g.r.p ? ` <small>(${esc(g.r.p)}쪽)</small>` : ''} <button class="chip" data-kypg="${g.id}|${g.i}|${d}|${p}">✓ 했어요</button></div>`;

document.head.insertAdjacentHTML('beforeend', `<style id="kyCss">
#scRoot .kyv{display:flex;gap:6px;margin:0 0 10px;flex-wrap:wrap}
#scRoot .kystrip{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:0 0 10px}
#scRoot .kyb{display:flex;flex-direction:column;align-items:center;gap:1px;padding:7px 2px;border-radius:12px;border:1px solid var(--line,#e5e7eb);background:var(--card);color:var(--text);cursor:pointer;font:inherit}
#scRoot .kyb b{font-size:15px}#scRoot .kyb span{font-size:11.5px;color:var(--sub)}#scRoot .kyb i{font-style:normal;font-size:10.5px;color:var(--sub)}
#scRoot .kyb.now{border-color:var(--main,#4dabf7)}#scRoot .kyb.now i{color:var(--main,#4dabf7);font-weight:700}
#scRoot .kyb.on{background:var(--main,#4dabf7);border-color:var(--main,#4dabf7)}#scRoot .kyb.on b,#scRoot .kyb.on span,#scRoot .kyb.on i{color:#fff}
#scRoot .kyb.off b{color:#e03131}#scRoot .kyb.on.off b{color:#fff}
#scRoot .kytm{color:var(--sub);font-size:11px;white-space:nowrap;flex:none}
#scRoot .kyweek{display:block}
#scRoot .kyday{background:var(--card);border:1px solid var(--line,#e5e7eb);border-radius:14px;padding:8px 10px}
#scRoot .kyday.now{border-color:var(--main,#4dabf7);box-shadow:0 0 0 2px color-mix(in srgb,var(--main,#4dabf7) 25%,transparent)}
#scRoot .kyday.off{opacity:.65}
#scRoot .kyhd{font-weight:700;margin:2px 0 6px}#scRoot .kyhd small{color:#e03131;font-weight:400}
#scRoot .kyp{border-top:1px dashed var(--line,#e5e7eb);padding:5px 0}
#scRoot .kyl{display:flex;align-items:center;gap:6px}
#scRoot .kyno{width:20px;height:20px;border-radius:50%;background:var(--mini,#f1f3f5);font-size:12px;display:inline-flex;align-items:center;justify-content:center;flex:none}
#scRoot input.kys{border:0;background:transparent;font-weight:700;font-size:14.5px;padding:2px 0;width:100%;color:var(--text)}
#scRoot input.kys.ch{color:#d9480f}
#scRoot input.kys:focus{outline:1px solid var(--line,#ccc);border-radius:6px}
#scRoot textarea.kyn{width:100%;box-sizing:border-box;border:1px solid transparent;background:var(--mini,#f8f9fa);border-radius:8px;padding:5px 7px;margin-top:3px;font:inherit;font-size:13.5px;resize:none;overflow:hidden;color:var(--text);min-height:33px;line-height:1.5}
#scRoot textarea.kyn:placeholder-shown{white-space:nowrap}
#scRoot textarea.kyn:focus{border-color:var(--main,#4dabf7);outline:0}
#scRoot textarea.kyn::placeholder{color:var(--sub);opacity:.55}
#scRoot textarea.kyn.saved{border-color:#40c057}
#scRoot .kyg{display:grid;grid-template-columns:62px repeat(5,minmax(0,1fr));background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}
#scRoot .kygh,#scRoot .kygp,#scRoot .kygc{border-right:1px solid var(--line);border-bottom:1px solid var(--line);min-width:0}
#scRoot .kygh{padding:8px 4px;text-align:center;font-size:13px;color:var(--sub)}#scRoot .kygh b{font-size:15px;color:var(--text)}#scRoot .kygh small{color:#e03131}#scRoot .kygh.off b{color:#e03131}
#scRoot .kygh.now{background:var(--main);color:#fff}#scRoot .kygh.now b,#scRoot .kygh.now i,#scRoot .kygh.now small{color:#fff;font-style:normal}
#scRoot .kygp{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;text-align:center}#scRoot .kygp b{font-size:16px}#scRoot .kygp small{font-size:11px;line-height:1.3;color:var(--sub)}
#scRoot .kygc{display:flex;flex-direction:column;padding:5px 6px 6px}#scRoot .kygc input.kys{text-align:center}#scRoot .kygc textarea.kyn{flex:0 0 auto;font-size:13px}
#scRoot .kygc.now{background:color-mix(in srgb,var(--main) 7%,transparent)}#scRoot .kygc.cur{box-shadow:inset 0 0 0 2px var(--main)}
#scRoot .kygc.off{opacity:.65}#scRoot .kygc.off .none{margin:auto}
#scRoot .kymon{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
#scRoot .kymh{text-align:center;font-size:12px;color:var(--sub);font-weight:600}
#scRoot .kymc{background:var(--card);border:1px solid var(--line,#e5e7eb);border-radius:10px;padding:4px 4px;min-height:74px;cursor:pointer;overflow:hidden}
#scRoot .kymc.out{opacity:.35}#scRoot .kymc.off{background:var(--mini,#f8f9fa)}
#scRoot .kymc.now{border-color:var(--main,#4dabf7)}
#scRoot .kymd{font-weight:700;font-size:13px}#scRoot .kymd small{color:#e03131;font-weight:400;font-size:10.5px}
#scRoot .kyml{font-size:11.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.45}
#scRoot .kyml b{color:var(--sub);font-weight:600}
#scRoot .kymm{font-size:10.5px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;padding-left:3px;margin-bottom:1px}
#scRoot .kyc{display:inline-block;background:var(--card);border-radius:8px;padding:2px 7px;margin:2px 2px 0 0;font-size:13px}
#scRoot .kyc small{color:var(--sub)}
#scRoot .kypg{font-size:12.5px;color:var(--sub);margin-top:4px;line-height:1.6}#scRoot .kypg b{color:var(--text)}#scRoot .kypg.done{color:#2b8a3e}
#scRoot .kypg .chip{padding:2px 9px;font-size:12px}
#scRoot table.kysisu td{vertical-align:middle}#scRoot table.kysisu .pbar{margin-top:4px}#scRoot tr.kysum td{font-weight:700;background:var(--mini,#f8f9fa)}
#scRoot .kyrec{cursor:pointer}
</style>`);

/* ===================== K3 📊 평가: 💯 단원평가 점수표 · 📝 교과 평어(AI) ===================== */
// 저장은 예전 그대로: 평가 = class t:'eval' (점수는 scale:'점수', max, res:{번호:값}), 평어 = class 'op_학년도-학기_과목' {text:{번호:글}}
//  · 평어에 새로 더한 칸: kw {번호: 이 학생만의 메모}, learn (이번 학기 배운 내용) — AI 비서는 모르는 칸이라 그대로 둬요.

/* ---------- 💯 단원평가: 학생 × 단원 점수표 ---------- */
let kuLow = +ls.get('kuLow', '60') || 60, kuNew = false;
const kuTests = subj => evals().filter(x => x.scale === '점수' && x.subj === subj).sort((a, b) => (a.date || '').localeCompare(b.date || '') || String(a.title || '').localeCompare(String(b.title || ''), 'ko', { numeric: true }));
const kuR1 = n => Math.round(n * 10) / 10;
const kuPct = (x, no) => { const v = evNum(x.res?.[no]); return v === null ? null : v / evMax(x) * 100; }; // 만점이 달라도 견줄 수 있게 100점으로
const kuAvg = l => { const v = l.filter(x => x !== null); return v.length ? kuR1(v.reduce((a, b) => a + b, 0) / v.length) : null; };
const kuRoster = () => rosterFor(+(evSem || nowSem()).split('-')[0]);
const kuCls = (x, no) => { const p = kuPct(x, no); return p === null ? '' : p < 0 || p > 100 ? ' bad' : p < kuLow ? ' low' : ''; };
function kuFoot(l, r) {
  const nums = x => r.map(s => evNum(x.res?.[s.no])).filter(v => v !== null);
  const line = (name, f, last) => `<tr class="kysum"><td>${name}</td>${l.map(x => { const v = nums(x); return `<td>${v.length ? f(v) : '-'}</td>`; }).join('')}<td>${last}</td></tr>`;
  const all = kuAvg(r.map(s => kuAvg(l.map(x => kuPct(x, s.no)))));
  return line('반 평균', v => kuAvg(v), all ?? '-') + line('최고', v => Math.max(...v), '') + line('최저', v => Math.min(...v), '') + line('본 학생', v => `${v.length}명`, '');
}
function kuWatch(l, r) { // 기준보다 낮은 학생 모아 보기(단원마다)
  const rows = l.map(x => ({ x, who: r.filter(s => { const p = kuPct(x, s.no); return p !== null && p < kuLow; }) })).filter(o => o.who.length);
  return rows.length ? rows.map(o => `<div style="margin:4px 0"><b>${esc(o.x.title || o.x.kind)}</b> ${o.who.map(s => `<span class="kyc">${esc(s.no)}. ${esc(s.name)} <small>${evNum(o.x.res[s.no])}점</small></span>`).join('')}</div>`).join('') : '<div class="hint">기준보다 낮은 학생이 없어요</div>';
}
function kyUnit() {
  const subs = [...new Set(evals().filter(x => x.scale === '점수').map(x => x.subj))].sort((a, b) => subjList().indexOf(a) - subjList().indexOf(b));
  if (!subs.includes(evSubj)) evSubj = subs[0] || evSubj;
  const l = kuTests(evSubj), r = kuRoster(), open = kuNew || !l.length;
  let h = `<div class="sub" style="flex-wrap:wrap">${subs.map(s => `<button class="chip ${s === evSubj ? 'on' : ''}" data-xevs="${esc(s)}">${esc(s)}</button>`).join('')}<button class="chip" data-ku="new">＋ 새 단원평가</button></div>`;
  if (open) h += `<div class="card"><h4>＋ 새 단원평가</h4><div class="row2"><input class="fld" id="kuS" list="kuSL" placeholder="과목" value="${esc(evSubj)}" style="max-width:120px">${subjDL('kuSL')}<input class="fld" id="kuT" placeholder="단원 이름 (예: 3단원)" value="${l.length ? l.length + 1 : 1}단원"></div>
  <div class="row2" style="align-items:center"><input class="fld" type="date" id="kuD" value="${today()}" style="max-width:160px"><span style="font-size:13.5px;display:flex;align-items:center;gap:4px"><input class="fld" type="number" id="kuM" value="100" min="1" style="width:80px;margin:0">점 만점</span><button class="p" data-ku="make" style="padding:9px 14px">만들기</button></div></div>`;
  h += needRoster();
  if (!l.length || !r.length) return h;
  h += `<div class="hint" style="margin-bottom:6px">칸에 점수를 적고 <b>Enter</b>를 누르면 다음 학생으로 내려가요. 엑셀에서 점수 줄을 복사해 첫 칸에 <b>붙여넣으면</b> 아래로 쭉 채워져요. 안 본 학생은 비워 두세요.</div>
  <div style="overflow-x:auto"><table class="tt kutab" style="min-width:${170 + l.length * 78}px"><thead><tr><th>학생</th>${l.map(x => `<th data-xevo="${x.id}" title="눌러서 이름·날짜·만점·메모 고치기">${esc(x.title || x.kind)} ✏️<br><small>${esc(mdOf(x.date || today()))} · ${evMax(x)}점</small></th>`).join('')}<th>평균<br><small>100점으로</small></th></tr></thead>
  <tbody>${r.map((s, i) => `<tr><td>${esc(s.no)}. ${esc(s.name)}</td>${l.map((x, j) => `<td><input class="kui${kuCls(x, s.no)}" type="text" inputmode="decimal" enterkeyhint="next" autocomplete="off" data-kui="${i}:${j}" data-kuid="${x.id}" data-kuno="${esc(s.no)}" aria-label="${esc(s.name)} ${esc(x.title || x.kind)} 점수" value="${esc(x.res?.[s.no] ?? '')}"></td>`).join('')}<td data-kuavg="${esc(s.no)}"><b>${kuAvg(l.map(x => kuPct(x, s.no))) ?? '-'}</b></td></tr>`).join('')}</tbody><tfoot id="kuFoot">${kuFoot(l, r)}</tfoot></table></div>
  <div class="card" style="margin-top:10px"><h4>🔎 살펴볼 학생 <select class="fld" id="kuLow" style="width:auto;display:inline-block;margin:0 0 0 6px;padding:4px 8px">${[50, 60, 70, 80].map(n => `<option value="${n}" ${n === kuLow ? 'selected' : ''}>${n}점 미만</option>`).join('')}</select></h4><div id="kuWatch">${kuWatch(l, r)}</div></div>
  <div class="bar"><button class="g" data-ku="csv">⬇️ 엑셀 받기</button><button class="g" data-ku="print">🖨️ 인쇄</button></div>`;
  return h;
}
// 점수를 적으면 화면을 다시 그리지 않고 평균·색만 고쳐요(적던 칸이 흔들리지 않게)
function kuRefresh() {
  const l = kuTests(evSubj), r = kuRoster();
  SC_ROOT.querySelectorAll('input.kui').forEach(t => { const x = l.find(y => y.id === t.dataset.kuid); if (x) { t.className = 'kui' + kuCls(x, t.dataset.kuno); if (t !== document.activeElement) t.value = x.res?.[t.dataset.kuno] ?? ''; } });
  SC_ROOT.querySelectorAll('[data-kuavg]').forEach(c => { c.innerHTML = `<b>${kuAvg(l.map(x => kuPct(x, c.dataset.kuavg))) ?? '-'}</b>`; });
  if ($('kuFoot')) $('kuFoot').innerHTML = kuFoot(l, r);
  if ($('kuWatch')) $('kuWatch').innerHTML = kuWatch(l, r);
}
const kuClean = v => String(v ?? '').trim().replace(/\s*점$/, '').replace(',', '.'); // 「95점」도 95로
function kuSet(list) { // [{id, no, v}] 한꺼번에 저장. 숫자가 아니거나 만점을 넘으면 넣지 않고 몇 개인지 알려 줘요
  const by = {}; let bad = 0, n = 0;
  for (const o of list) {
    const x = CL(o.id), v = kuClean(o.v); if (!x) continue;
    if (v !== '' && !(/^\d+(\.\d+)?$/.test(v) && +v <= evMax(x))) { bad++; continue; }
    (by[o.id] ||= {})[o.no] = v; n++;
  }
  for (const id in by) { const x = CL(id), res = { ...(x.res || {}) }; for (const no in by[id]) if (by[id][no] === '') delete res[no]; else res[no] = by[id][no]; put('class', { ...x, res }); }
  return { n, bad };
}
function kuAct(a) {
  if (a === 'new') { kuNew = !kuNew; return cRender(); }
  if (a === 'make') {
    const subj = $('kuS').value.trim(); if (!subj) return toast('과목을 적어 주세요');
    const date = $('kuD').value || today(), o = { id: uid('ev'), t: 'eval', subj, kind: '단원평가', title: $('kuT').value.trim(), date, scale: '점수', max: +$('kuM').value > 0 ? +$('kuM').value : 100, res: {}, note: {} };
    put('class', o); evSubj = subj; evSem = evSemKey(o); kuNew = false; cRender();
    const c = [...SC_ROOT.querySelectorAll(`[data-kuid="${o.id}"]`)][0]; c?.focus(); return;
  }
  const l = kuTests(evSubj), r = kuRoster(), head = ['번호', '이름', ...l.map(x => `${x.title || x.kind}(${evMax(x)}점)`), '평균(100점)'];
  const rows = r.map(s => [s.no, s.name, ...l.map(x => x.res?.[s.no] ?? ''), kuAvg(l.map(x => kuPct(x, s.no))) ?? '']);
  if (a === 'csv') return csvDown(`단원평가-${evSubj}-${evSem || nowSem()}`, [head, ...rows]);
  if (a === 'print') return printH(`${evSubj} 단원평가 (${semLabel(evSem || nowSem())})`, `<table><tr>${head.map(v => `<th>${esc(v)}</th>`).join('')}</tr>${rows.map(v => `<tr>${v.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}<tr><th colspan="2">반 평균</th>${l.map(x => `<th>${kuAvg(r.map(s => evNum(x.res?.[s.no]))) ?? ''}</th>`).join('')}<th>${kuAvg(r.map(s => kuAvg(l.map(x => kuPct(x, s.no))))) ?? ''}</th></tr></table>`);
}

/* ---------- 📝 교과 평어: 이름 대신 「학생1」로 여러 명을 한 번에 ---------- */
const KO_LEN = { s: ['짧게', '1~2문장, 80자 안팎'], m: ['보통', '2~3문장, 150자 안팎'], l: ['길게', '4~5문장, 300자 안팎'] }, KO_N = 8; // KO_N = AI 한 번에 보내는 학생 수
let koLen = ls.get('koLen', 'm'), koBusy = false; if (!KO_LEN[koLen]) koLen = 'm';
const koPrev = {}; // ✨ 다시 쓰기 전 글(이 화면을 닫을 때까지) → ↩️
const koBytes = t => { let n = 0; for (const c of String(t || '').replace(/\r/g, '')) n += c === '\n' ? 2 : c.charCodeAt(0) < 128 ? 1 : 3; return n; }; // 나이스처럼 한글 3·영문 숫자 1·줄바꿈 2
const koCount = t => { const b = koBytes(t); return `${[...String(t || '')].length}자 · ${b > 1500 ? `<b style="color:#e03131">${b}바이트 (1500 넘음)</b>` : `${b}바이트`}`; };
const koGet = (sem, subj) => CL(opId(sem, subj)) || { id: opId(sem, subj), t: 'op', subj, ay: +sem.split('-')[0], sem: +sem.split('-')[1], text: {} };

// 이름 가리개: 우리 반 이름(성 뺀 이름도)을 학생N으로. 가장 앞에 준 학생이 먼저(같은 이름이 둘이면 본인으로)
const KO_WORDS = new Set(['가을', '여름', '겨울', '하늘', '바다', '우주', '나라', '나무', '이슬', '보람', '사랑', '소리', '미소', '지구', '세계', '한글', '한결', '슬기', '구슬', '아름', '다운', '우리', '예술', '사회', '시민', '지도', '기하', '도형', '정리', '이해', '표현', '자연', '정의', '평화', '행복', '희망', '진리', '지혜']);
function koMask(text, people, title) { // people=[{name, k}], title=true면 단원 이름 같은 글이라 흔한 낱말(가을·하늘…)은 두어요
  const L = [];
  for (const p of people) {
    const nm = String(p.name || '').replace(/\s+/g, ''); if (nm.length < 2) continue;
    L.push([nm, p.k]);
    if (nm.length >= 3) L.push([nm.slice(1), p.k]);
    if (nm.length >= 4) L.push([nm.slice(2), p.k]); // 두 글자 성(남궁·선우…)
  }
  const seen = new Set(), re = s => [...s].map(c => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s*');
  let o = String(text || ''); // 「하늘이는」의 「이」도 함께 가려요
  for (const [w, k] of L.filter(([w]) => !(title && KO_WORDS.has(w)) && !seen.has(w) && seen.add(w)).sort((a, b) => b[0].length - a[0].length)) o = o.replace(new RegExp(re(w) + '(?:이(?=[가는도를와의랑]))?', 'g'), `학생${k}`);
  return o;
}
// AI 글 되돌리기: 평어에는 이름을 안 쓰니까 본인 「학생N」은 빼고, 다른 학생은 「친구」로
function koUnmask(text, k) {
  const J = { 은: '는', 이: '가', 을: '를', 과: '와' };
  return String(text || '').replace(/학생\s?(\d+)(에게|은|는|이|가|을|를|의|과|와)?(\s*)/g, (m, n, j, sp) => +n === k ? '' : '친구' + (J[j] || j || '') + sp).replace(/^[\s,.]+/, '').replace(/ {2,}/g, ' ').trim();
}
const koLevel = p => p >= 90 ? '매우 잘함' : p >= 80 ? '잘함' : p >= 60 ? '보통' : '노력이 필요함';
// 한 학생의 근거(결과·메모). 점수는 숫자 대신 수준으로 보내요. 근거가 없으면 '' → 지어내지 않게 건너뛰어요
function koFacts(l, o, no, mask) {
  const out = [];
  for (const y of l) {
    const v = y.res?.[no] ?? '', p = SCALES[y.scale] ? null : kuPct(y, no), note = y.note?.[no];
    const res = SCALES[y.scale] ? (v ? `${v} (척도 ${SCALES[y.scale].join('/')})` : '') : p === null ? '' : koLevel(p);
    if (res || note) out.push(`- ${y.kind} 「${mask(y.title || '', true)}」${res ? ': ' + res : ''}${note ? ` / 교사 메모: ${mask(note)}` : ''}`);
  }
  if (o.kw?.[no]) out.push(`- 교사가 꼭 넣고 싶은 점: ${mask(o.kw[no])}`);
  return out.join('\n');
}
async function koAsk(sem, subj, nos) { // nos(번호들) → {번호: 글}. 이름·번호·점수는 안 보내요
  const o = koGet(sem, subj), l = evals(sem).filter(y => y.subj === subj), rs = rosterFor(+sem.split('-')[0]);
  const me = nos.map(String), order = [...me.map(n => rs.find(s => String(s.no) === n)).filter(Boolean), ...rs.filter(s => !me.includes(String(s.no)))];
  const people = order.map((s, i) => ({ name: s.name, k: i + 1 }));
  for (const s of roster()) if (!people.some(p => p.name === s.name)) people.push({ name: s.name, k: people.length + 1 });
  const maskFor = k => (t, title) => koMask(t, [people[k - 1], ...people.filter(p => p.k !== k)].filter(Boolean), title);
  const blocks = me.map((no, i) => `[학생${i + 1}]\n${koFacts(l, o, no, maskFor(i + 1))}`);
  const learn = koMask(o.learn || '', people, true).slice(0, 1500);
  const r = await gemini([{ role: 'user', parts: [{ text: `과목: ${koMask(subj, people, true)}\n${semLabel(sem)}\n${learn ? `이번 학기 배운 내용:\n${learn}\n` : ''}\n${blocks.join('\n\n')}` }] }], {
    system: `너는 초등학교 교사의 학교생활기록부 "교과학습발달상황(과목별 세부능력 및 특기사항)" 초안 도우미야. [학생N]마다 그 학생 자료만 근거로 따로 써. 학생끼리 비교하거나 자료를 섞지 마.
- 할 수 있는 것·잘한 것·성장한 모습을 배운 내용과 이어서 구체적으로. 배운 내용은 말을 구체적으로 하는 데만 쓰고, 그 학생이 했다고 지어내지 마.
- 「학생N」·이름·점수·등급(상중하, 매우 잘함 등) 글자는 쓰지 마. 주어 없이 써.
- 낮은 결과는 "~하는 데 꾸준한 연습이 필요함"처럼 부드럽게 쓰거나 성장 가능성으로 표현해.
- 문장 끝은 ~함/~임/~음. 학생마다 첫머리와 표현을 다르게.
- 한 학생에 ${KO_LEN[koLen][1]}.
JSON {list:[{k:학생 번호 N, text}]}로만, 받은 학생 모두 답해.`,
    schema: { type: 'OBJECT', properties: { list: { type: 'ARRAY', items: { type: 'OBJECT', properties: { k: { type: 'INTEGER' }, text: { type: 'STRING' } }, required: ['k', 'text'] } } }, required: ['list'] }, temp: 0.6, timeout: 120000
  });
  const out = {};
  for (const x of Array.isArray(r.list) ? r.list : []) { const no = me[x.k - 1], t = no && koUnmask(x.text, x.k); if (t && !out[no]) out[no] = t; }
  return out;
}
function koPut(sem, subj, got, onlyEmpty) { // 쓰는 동안 선생님이 적은 글은 덮지 않게, 저장 바로 앞에서 다시 봐요
  koFlush();
  const o = koGet(sem, subj), text = { ...(o.text || {}) }; let n = 0;
  for (const no in got) { if (onlyEmpty && String(text[no] || '').trim()) continue; if (text[no]) koPrev[`${o.id}|${no}`] = text[no]; text[no] = got[no]; n++; }
  if (n) put('class', { ...o, text });
  return n;
}
async function koRun(nos, onlyEmpty) {
  if (koBusy) return toast('✨ 쓰는 중이에요… 잠시만요');
  koFlush();
  const sem = evSem || nowSem(), subj = evSubj, o = koGet(sem, subj), l = evals(sem).filter(y => y.subj === subj), can = nos.filter(no => koFacts(l, o, no, t => t)), skip = nos.length - can.length;
  if (!can.length) return toast(nos.length === 1 ? '이 학생은 평가 결과나 메모가 없어서 쓸 수 없어요. 「이 학생만의 메모」를 적어 주세요' : nos.length ? '평가 결과나 메모가 있는 학생이 없어요' : '빈 칸이 없어요', 4500);
  let done = 0, left = [...can], err = '';
  koBusy = true;
  const say = () => { const b = $('koAll'); if (b) { b.disabled = true; b.textContent = `✨ ${done}/${can.length}명 쓰는 중…`; } const c = nos.length === 1 && SC_ROOT.querySelector(`[data-koone="${CSS.escape(nos[0])}"]`); if (c) { c.disabled = true; c.textContent = '✨ 쓰는 중…'; } };
  say();
  try {
    for (let round = 0; round < 2 && left.length; round++) { // 빠뜨린 학생이 있으면 한 번만 더
      const todo = left; left = [];
      for (let i = 0; i < todo.length; i += KO_N) {
        const part = todo.slice(i, i + KO_N), got = await koAsk(sem, subj, part);
        koPut(sem, subj, got, onlyEmpty); done += Object.keys(got).length; left.push(...part.filter(no => !got[no])); koPaint(); say();
      }
    }
  } catch (e) { err = e.message; }
  koBusy = false; koPaint(true);
  toast(err ? `⚠️ ${err}${done ? ` (${done}명은 썼어요)` : ''}` : `✨ ${done}명 초안을 썼어요 — 꼭 읽고 고쳐 주세요${left.length ? ` · ${left.length}명은 AI가 빠뜨렸어요` : ''}${skip ? ` · 근거가 없는 ${skip}명은 건너뛰었어요` : ''}`, 5500);
}
opDraft = no => koRun([String(no)], false); // class.js의 한 명 초안도 이 길로

// 화면 고치기: 글 쓰는 중이면 그 칸은 두고 나머지 글만 바꿔요
function koPaint(end) {
  if (!$('koAll') || clsTab !== 'eval') return;
  const a = document.activeElement, typing = a && /INPUT|TEXTAREA/.test(a.tagName) && $('pClass').contains(a);
  if (end && !typing) return cRender();
  const sem = evSem || nowSem(), o = koGet(sem, evSubj);
  SC_ROOT.querySelectorAll('[data-kop]').forEach(t => { if (t === a) return; const v = o.text?.[t.dataset.kop] || ''; if (t.value !== v) { t.value = v; koSize(t); } const c = SC_ROOT.querySelector(`[data-kon="${CSS.escape(t.dataset.kop)}"]`); if (c) c.innerHTML = koCount(v); });
  if (end) { const b = $('koAll'); b.disabled = false; b.textContent = koAllLabel(); SC_ROOT.querySelectorAll('[data-koone]').forEach(c => { c.disabled = false; c.textContent = `✨ ${o.text?.[c.dataset.koone] ? '다시 쓰기' : '초안'}`; }); }
}
const koSize = t => { t.style.height = 'auto'; t.style.height = Math.max(76, t.scrollHeight + 2) + 'px'; };
const koEmpty = () => { const o = koGet(evSem || nowSem(), evSubj); return kuRoster().filter(s => !String(o.text?.[s.no] || '').trim()).map(s => String(s.no)); };
const koAllLabel = () => { const n = koEmpty().length; return n ? `✨ 빈 칸 모두 초안 (${n}명 · AI ${Math.ceil(n / KO_N)}번)` : '✨ 빈 칸이 없어요'; };
evOpinions = () => {
  const sem = evSem || nowSem(), subs = [...new Set([...evals().map(y => y.subj), ...cls('op').filter(o => `${o.ay}-${o.sem}` === sem).map(o => o.subj), ...(sem === nowSem() ? progs().map(p => p.subj) : [])])].sort((a, b) => subjList().indexOf(a) - subjList().indexOf(b));
  if (!evSubj || !subs.includes(evSubj)) evSubj = subs[0] || '';
  let h = `<div class="sub" style="flex-wrap:wrap">${subs.map(s => `<button class="chip ${evSubj === s ? 'on' : ''}" data-xevs="${esc(s)}">${esc(s)}</button>`).join('')}</div>`;
  if (!evSubj) return h + '<div class="box"><div class="none">이번 학기 평가를 먼저 넣으면 과목이 생겨요</div></div>';
  const o = koGet(sem, evSubj), l = evals().filter(y => y.subj === evSubj), r = kuRoster();
  h += `<div class="hint">평가 결과와 메모를 바탕으로 ✨ 초안을 써 줘요. <b>이름은 「학생1」로 바꿔서</b>, 점수는 「잘함」 같은 수준으로 바꿔서 AI에게 보내요. 초안은 꼭 읽고 고쳐 주세요. 나이스엔 복사해서 붙여넣어요.</div>
  <details class="fold" ${o.learn ? 'open' : ''}><summary>📚 이번 학기 배운 내용 (적어 두면 평어가 더 구체적이에요)</summary><textarea class="fld" id="koLearn" data-kol="1" rows="4" placeholder="예: 분수의 덧셈과 뺄셈 — 통분하여 계산하기, 문장제 해결하기">${esc(o.learn || '')}</textarea><div class="bar"><button class="g" data-ko="prog">📖 진도표에서 가져오기</button></div></details>
  <div class="sub" style="flex-wrap:wrap;align-items:center">글 길이 ${Object.entries(KO_LEN).map(([k, v]) => `<button class="chip ${koLen === k ? 'on' : ''}" data-kolen="${k}" title="${v[1]}">${v[0]}</button>`).join('')}</div>
  <div class="bar"><button class="p" id="koAll" data-ko="all" ${koBusy ? 'disabled' : ''}>${koBusy ? '✨ 쓰는 중…' : koAllLabel()}</button><button class="g" data-xop="copy">📋 모두 복사</button><button class="g" data-xop="csv">⬇️ 엑셀</button></div>${needRoster()}`;
  return h + r.map(s => {
    const no = esc(s.no), t = o.text?.[s.no] || '', res = l.filter(y => (y.res?.[s.no] ?? '') !== '').map(y => `${y.title || y.kind} ${y.res[s.no]}`).join(' · ');
    return `<div class="card"><div class="meta"><b style="color:var(--text)">${no}. ${esc(s.name)}</b> · ${esc(res) || '평가 결과 없음'}</div>
    <input class="fld" data-kok="${no}" value="${esc(o.kw?.[s.no] || '')}" placeholder="이 학생만의 메모 (예: 발표를 자주 함, 분수 계산이 빨라짐)" aria-label="${esc(s.name)} 메모">
    <textarea class="fld" data-kop="${no}" rows="3" placeholder="${esc(evSubj)} 평어" aria-label="${esc(s.name)} 평어">${esc(t)}</textarea>
    <div class="row2" style="justify-content:space-between"><small class="hint" data-kon="${no}">${koCount(t)}</small><span>${koPrev[`${o.id}|${s.no}`] != null ? `<button class="chip" data-koundo="${no}" title="AI가 다시 쓰기 전 글로">↩️ 전 글</button> ` : ''}<button class="chip" data-koone="${no}">✨ ${t ? '다시 쓰기' : '초안'}</button> <button class="chip" data-xopc="${no}" title="복사">📋</button></span></div></div>`;
  }).join('') + '<p class="hint">바이트는 한글 3 · 영문과 숫자 1 · 줄바꿈 2로 셌어요. 500자(1500바이트)를 넘으면 빨갛게 보여요. 올해 기재요령의 글자 수를 한 번 확인해 주세요.</p>';
};
function koFromProg() { // 📖 진도표의 단원·학습 내용 → 배운 내용 (이번 학기에 한 것 먼저, 없으면 진도표 전체)
  const sem = evSem || nowSem(), p = cls('prog').find(x => subjNorm(x.subj) === subjNorm(evSubj) && (x.arch ?? curAY()) === +sem.split('-')[0]);
  if (!p?.rows?.length) return toast('이 과목 📖 진도표가 없어요 — 진도표를 넣거나 직접 적어 주세요', 4000);
  const inSem = p.rows.filter(r => { const d = r.d || r.plan; return d && `${curAY(d)}-${semOf(d)}` === sem; }), by = new Map();
  for (const r of inSem.length ? inSem : p.rows) { const u = r.u || '그 밖'; if (!by.has(u)) by.set(u, new Set()); if (r.c) by.get(u).add(r.c); }
  const each = Math.max(30, Math.floor(1300 / by.size) - 15), txt = [...by].map(([u, c]) => `${u}: ${[...c].join(', ').slice(0, each)}`).join('\n').slice(0, 1500);
  koFlush(); if (koGet(sem, evSubj).learn?.trim() && !confirm('지금 적힌 배운 내용을 진도표 것으로 바꿀까요?')) return;
  put('class', { ...koGet(sem, evSubj), learn: txt }); cRender(); toast('📖 진도표에서 가져왔어요');
}

// 적으면 저절로 저장: 칸마다 따로 기다려요(다음 학생 칸으로 빨리 넘어가도 앞 글이 안 사라지게)
const koWait = new Map();
function koLater(t) {
  const d = t.dataset, f = d.kop != null ? ['text', d.kop] : d.kok != null ? ['kw', d.kok] : ['learn'], sem = evSem || nowSem(), subj = evSubj, key = [sem, subj, ...f].join('|');
  clearTimeout(koWait.get(key)?.t);
  const v = t.value, run = () => { koWait.delete(key); const o = koGet(sem, subj); put('class', f[1] == null ? { ...o, learn: v } : { ...o, [f[0]]: { ...(o[f[0]] || {}), [f[1]]: v } }); };
  koWait.set(key, { run, t: setTimeout(run, 700) });
}
function koFlush() { for (const w of [...koWait.values()]) { clearTimeout(w.t); w.run(); } }
addEventListener('pagehide', koFlush);
document.addEventListener('visibilitychange', () => { if (document.hidden) koFlush(); });

/* ---------- 📊 평가 탭에 붙이기 ---------- */
CFN.eval = () => {
  koFlush(); // 다시 그리기 전에 적던 글부터 저장
  let h = cEval().replace('📝 과목별 종합의견</button>', '📝 교과 평어</button>');
  const chip = `<button class="chip ${evView === 'unit' && !evOpen ? 'on' : ''}" data-xevv="unit">💯 단원평가</button>`;
  h = h.replace(/(<button class="chip[^"]*" data-xevv="stu">)/, (m, a) => chip + a);
  if (evView !== 'unit' || (evOpen && CL(evOpen))) return h;
  const end = '</select></div>', i = h.indexOf(end);
  return h.slice(0, i + end.length) + kyUnit();
};
$('pClass').addEventListener('click', e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  if ((d = g('ku'))) return kuAct(d.ku);
  if ((d = g('kolen'))) { koLen = d.kolen; ls.set('koLen', koLen); return cRender(); }
  if ((d = g('ko'))) { if (d.ko === 'prog') return koFromProg(); koFlush(); return koRun(koEmpty(), true); }
  if ((d = g('koone'))) return koRun([d.koone], false);
  if ((d = g('koundo'))) { koFlush(); const o = koGet(evSem || nowSem(), evSubj), k = `${o.id}|${d.koundo}`; if (koPrev[k] == null) return; const was = koPrev[k]; delete koPrev[k]; put('class', { ...o, text: { ...o.text, [d.koundo]: was } }); toast('↩️ 전 글로 되돌렸어요'); return cRender(); }
});
$('pClass').addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.kop == null && d.kok == null && d.kol == null) return;
  koLater(t);
  if (d.kop != null) { koSize(t); const c = SC_ROOT.querySelector(`[data-kon="${CSS.escape(d.kop)}"]`); if (c) c.innerHTML = koCount(t.value); }
});
$('pClass').addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.kui) {
    const x = CL(d.kuid), r = kuSet([{ id: d.kuid, no: d.kuno, v: t.value }]);
    t.value = CL(d.kuid)?.res?.[d.kuno] ?? '';
    if (r.bad) toast(`⚠️ 0부터 ${evMax(x)}까지 숫자로 적어 주세요`, 3500);
    kuRefresh();
  }
  else if (t.id === 'kuLow') { kuLow = +t.value; ls.set('kuLow', String(kuLow)); kuRefresh(); }
  else if (d.kop != null || d.kok != null || d.kol != null) koFlush();
});
$('pClass').addEventListener('keydown', e => { // Enter·↓ 다음 학생, ↑ 앞 학생
  const c = e.target.dataset?.kui; if (!c || e.isComposing || !['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  e.preventDefault(); const [i, j] = c.split(':').map(Number), n = SC_ROOT.querySelector(`[data-kui="${i + (e.key === 'ArrowUp' ? -1 : 1)}:${j}"]`);
  if (n) { n.focus(); n.select(); } else e.target.blur();
});
$('pClass').addEventListener('paste', e => { // 엑셀 점수 줄(여러 칸) 붙여넣기 → 아래로(옆으로도) 채우기
  const c = e.target.dataset?.kui; if (!c) return;
  const txt = (e.clipboardData?.getData('text') || '').replace(/\r/g, '').replace(/\n$/, ''); if (!/[\n\t]/.test(txt)) return; // 한 칸이면 그냥 붙여넣기
  e.preventDefault(); const [i, j] = c.split(':').map(Number), list = []; let over = 0;
  txt.split('\n').forEach((row, a) => row.split('\t').forEach((v, b) => {
    const t = SC_ROOT.querySelector(`[data-kui="${i + a}:${j + b}"]`);
    if (t) { if (v.trim()) list.push({ id: t.dataset.kuid, no: t.dataset.kuno, v }); } else if (v.trim()) over++;
  }));
  const r = kuSet(list); e.target.blur(); kuRefresh();
  toast(`${r.bad || over ? '⚠️' : '📋'} 점수 ${r.n}칸을 넣었어요${r.bad ? ` · 숫자가 아니거나 만점을 넘는 ${r.bad}칸은 뺐어요` : ''}${over ? ` · 표 밖으로 넘친 ${over}칸은 뺐어요` : ''}`, 4500);
});
{
  const _after = window.cAfter;
  window.cAfter = tab => { _after?.(tab); if (tab === 'eval') SC_ROOT.querySelectorAll('[data-kop]').forEach(t => { if (t.value) koSize(t); }); };
}
document.head.insertAdjacentHTML('beforeend', `<style id="kyCss3">
#toast{white-space:normal;width:max-content;max-width:calc(100% - 32px);box-sizing:border-box;text-align:center;word-break:keep-all}
#scRoot .kutab th small{font-weight:400;color:var(--sub)}#scRoot .kutab th[data-xevo]{cursor:pointer}
#scRoot .kutab td:first-child,#scRoot .kutab th:first-child{text-align:left;position:sticky;left:0;background:var(--card);z-index:1;width:96px;white-space:nowrap}
#scRoot .kutab td{padding:3px 4px}#scRoot .kutab tr.kysum td{padding:6px 4px;background:var(--mini,#f8f9fa)}
#scRoot table.kutab input.kui{width:100%;min-width:52px;box-sizing:border-box;border:1px solid var(--line,#e5e7eb);border-radius:8px;padding:7px 4px;text-align:center;font:inherit;font-size:16px;background:var(--card);color:var(--text)}
#scRoot table.kutab input.kui:focus{border-color:var(--main,#4dabf7);outline:0}
#scRoot table.kutab input.kui.low{background:color-mix(in srgb,#ffa94d 24%,var(--card))}#scRoot table.kutab input.kui.bad{color:#e03131;font-weight:700}
</style>`);

/* ===================== K5 ✅ 출결: 요일 반복 · 📄 안 낸 서류 / 🔎 조회 ===================== */
// 출결 저장은 예전 그대로(att_날짜 marks). 여기선 넣는 법과 보는 법만 더해요.
let kaView = 'day', kaUndo = null;
const kaW = new Set([1, 2, 3, 4, 5]);
const kaDocName = v => attTrip(v) ? '' : v.k === '결석' ? '결석 서류' : `${v.k} 서류`;
function kaMissing() { // 학생마다 아직 안 낸 서류 [{no, name, items:[{days, v, need:['계획서'…]}]}]
  const t = today(), by = new Map(), r = roster();
  for (const it of attTodo()) {
    if (attDocOK(it.v)) continue;
    const need = attTrip(it.v) ? [!it.v.plan && '계획서', !it.v.report && it.d2 < t && '보고서'].filter(Boolean) : it.d <= t ? [kaDocName(it.v)] : []; // 보고서는 다녀온 뒤, 결석 서류는 그날부터
    if (!need.length) continue;
    if (!by.has(it.no)) by.set(it.no, []); by.get(it.no).push({ ...it, need });
  }
  return [...by].map(([no, items]) => ({ no, name: r.find(s => String(s.no) === no)?.name || no + '번', items })).sort((a, b) => a.no - b.no);
}
const kaSpan = it => it.d2 !== it.d ? `${mdOf(it.d)}~${mdOf(it.d2)}` : mdOf(it.d);
const kaWhat = it => `${kaSpan(it)} ${it.v.k}(${it.v.memo || it.v.why || ''}) ${it.need.join('·')}`;
const kaAgo = it => Math.round((new Date(today() + 'T00:00') - new Date(it.d2 + 'T00:00')) / 864e5);
function kaDocs() {
  const l = kaMissing();
  if (!l.length) return '<div class="box"><div class="none">안 낸 서류가 없어요 🎉</div></div>';
  return `<div class="hint">서류를 받으면 그 줄의 단추를 누르세요. 체험학습 보고서는 다녀온 다음 날부터, 미인정은 서류가 필요 없어서 안 나와요.</div>
  <div class="bar"><button class="g" data-ka="copy">📋 모두 복사</button><button class="g" data-ka="csv">⬇️ 엑셀 받기</button><button class="g" data-ka="print">🖨️ 인쇄</button></div>
  ${l.map(s => `<div class="card"><h4><button class="nm" data-one="${esc(s.no)}" title="이 학생 한눈에 보기">${esc(s.no)}. ${esc(s.name)}</button> <small class="hint">${s.items.length}건</small></h4>${s.items.map(it => { const ago = kaAgo(it); return `<div class="row karow"><div class="t"><div>${esc(kaSpan(it))} ${esc(it.v.k)}(${esc(it.v.memo || it.v.why || '')})</div><small style="${ago >= 7 ? 'color:#e03131' : ''}">${ago > 0 ? `${ago}일 지남` : ago === 0 ? '오늘' : it.d <= today() ? '기간 중' : '아직 가기 전'}</small></div>${it.need.map(n => `<button class="chip" data-kaok="${it.d}|${s.no}|${n === '계획서' ? 'plan' : n === '보고서' ? 'report' : 'doc'}">📄 ${esc(n)} 받음</button>`).join('')}</div>`; }).join('')}
  <div class="bar"><button class="g" data-kamsg="${esc(s.no)}">💬 안내 문구 복사</button></div></div>`).join('')}`;
}
function kaApply() { // 📅 여러 날 한 번에 + 고른 요일만
  const no = $('atS').value, k = $('atK').value, why = $('atW').value, memo = $('atM').value.trim(); let f = $('atF').value, t = $('atT').value;
  if (!f || !t) return toast('날짜를 골라 주세요'); if (t < f) [f, t] = [t, f];
  if (!kaW.size) return toast('요일을 하나는 골라 주세요');
  if (addDays(f, 366) < t) return toast('⚠️ 한 번에 1년까지만 넣을 수 있어요', 3500);
  const days = []; for (let x = f; x <= t; x = addDays(x, 1)) if (schoolDay(x) && kaW.has(dowOf(x))) days.push(x);
  if (!days.length) return toast('그 기간에는 넣을 날이 없어요 (모두 쉬는 날이거나 고른 요일이 아니에요)', 4000);
  const was = days.map(d => ({ d, v: CL('att_' + d)?.marks?.[no] })), old = was.filter(x => x.v?.k);
  if (old.length && !confirm(`이미 적힌 날이 ${old.length}일 있어요 (${old.slice(0, 5).map(x => `${mdOf(x.d)} ${x.v.k}`).join(', ')}${old.length > 5 ? '…' : ''}).\n새로 적은 것으로 바꿀까요?`)) return;
  for (const d of days) attSave(no, { k, why, memo, doc: false, plan: false, report: false, neis: false }, d);
  kaUndo = { no, was, n: days.length }; clsDay = days[0]; toast(`✅ ${days.length}일 넣었어요`); cRender();
}
function kaBack() { // ↩️ 방금 넣은 것 되돌리기
  for (const { d, v } of kaUndo.was) { const a = CL('att_' + d); if (!a) continue; const marks = { ...a.marks }; if (v) marks[kaUndo.no] = v; else delete marks[kaUndo.no]; put('class', { ...a, marks }); }
  toast(`↩️ ${kaUndo.n}일을 되돌렸어요`); kaUndo = null; cRender();
}
CFN.att = () => {
  const n = roster().length ? kaMissing().length : 0;
  const tabs = `<div class="kyv"><button class="chip ${kaView === 'day' ? 'on' : ''}" data-kav="day">✅ 출결 적기</button><button class="chip ${kaView === 'doc' ? 'on' : ''}" data-kav="doc">📄 안 낸 서류${n ? ` ${n}명` : ''}</button></div>`;
  if (kaView === 'doc' && roster().length) return tabs + kaDocs();
  const week = `<div class="sub" style="flex-wrap:wrap;align-items:center;margin:6px 0">요일 ${[1, 2, 3, 4, 5].map(w => `<button class="chip ${kaW.has(w) ? 'on' : ''}" data-kaw="${w}">${WD[w]}</button>`).join('')}<small class="hint">매주 수요일만 조퇴처럼 되풀이되면 그 요일만 켜 두세요</small></div>`;
  let h = cAtt().replace('📅 여러 날 한 번에 (체험학습·며칠 결석)', '📅 여러 날 한 번에 (체험학습·며칠 결석·매주 같은 요일)').replace('<div class="hint">쉬는 날(주말·휴일·방학)은 빼고 넣어요. 이미 적은 날은 새로 적은 걸로 바뀌어요.</div>', week + '<div class="hint">쉬는 날(주말·휴일·방학)은 빼고 넣어요. 이미 적은 날이 있으면 바꿀지 먼저 물어봐요.</div>').replace('data-attr="1"', 'data-ka="apply"');
  if (kaUndo) h = `<div class="banner2">✅ ${kaUndo.n}일 넣었어요 <button class="chip" data-ka="undo">↩️ 되돌리기</button></div>` + h;
  return tabs + h;
};
function kaAct(a) {
  if (a === 'apply') return kaApply();
  if (a === 'undo') return kaUndo && kaBack();
  const rows = kaMissing().flatMap(s => s.items.map(it => [s.no, s.name, kaSpan(it), it.v.k, it.v.why || '', it.v.memo || '', it.need.join('·')])), head = ['번호', '이름', '날짜', '구분', '사유', '메모', '안 낸 서류'];
  if (a === 'copy') return copyText(kaMissing().map(s => `${s.no}. ${s.name}: ${s.items.map(kaWhat).join(' / ')}`).join('\n'));
  if (a === 'csv') return csvDown(`안낸서류_${today()}`, [head, ...rows]);
  if (a === 'print') return printH(`안 낸 서류 (${today()})`, kyTable(head, rows));
}
const kyTable = (head, rows) => `<table><tr>${head.map(v => `<th>${esc(v)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td class="pre">${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`;

/* ---------- 🔎 조회: 흩어진 기록을 기간·학생·종류·낱말로 찾기 ---------- */
const KF = [['att', '✅ 출결'], ['cs', '🗣️ 학생 기록'], ['eval', '📊 평가'], ['op', '📝 교과 평어'], ['beh', '🧒 행발'], ['chk', '📮 제출'], ['lsn', '📚 수업 메모'], ['log', '📝 학급 일지'], ['line', '✍️ 하루 한 줄'], ['todo', '☑️ 할 일'], ['mm', '🏷️ 메모']];
const kfDef = () => ({ ay: curAY(), rng: String(semOf()), f: '', t: '', no: '', k: '', q: '' });
let kf = kfDef();
const kfEnd = ay => addDays(`${ay + 1}-03-01`, -1);
function kfRange(fl = kf) {
  const ay = +fl.ay;
  if (fl.rng === '1') return [`${ay}-03-01`, `${ay}-08-31`];
  if (fl.rng === '2') return [`${ay}-09-01`, kfEnd(ay)];
  if (fl.rng === 'm') { const [y, m] = today().split('-').map(Number); return [today().slice(0, 8) + '01', ymd(new Date(y, m, 0))]; }
  if (fl.rng === 'd') { const a = fl.f || `${ay}-03-01`, b = fl.t || kfEnd(ay); return a <= b ? [a, b] : [b, a]; }
  return [`${ay}-03-01`, kfEnd(ay)];
}
function kfItems(fl = kf) { // → [{d, d2, k, no, text, go}] (날짜 새것부터)
  const [f, t] = kfRange(fl), no = fl.no, out = [], add = (k, d, o) => { if (d && (o.d2 || d) >= f && d <= t && (!no || String(o.no ?? '') === no)) out.push({ k, d, ...o }); };
  const want = k => !fl.k || fl.k === k, rs = d => rosterFor(curAY(d));
  if (want('att')) {
    const seen = new Set();
    for (const x of S.cls) if (x.t === 'att' && x.date >= f && x.date <= t) for (const [n, v] of Object.entries(x.marks || {})) {
      if (!v.k || seen.has(x.date + '|' + n)) continue;
      const days = attRun(n, x.date).filter(d => d >= f && d <= t); days.forEach(d => seen.add(d + '|' + n));
      add('att', days[0], { d2: days[days.length - 1], n: days.length, no: n, v, text: `${v.k}(${v.why || ''})${days.length > 1 ? ` ${days.length}일` : ''}${v.memo ? ' · ' + v.memo : ''}` });
    }
  }
  for (const x of S.cls) {
    if (x.t === 'counsel' && want('cs')) add('cs', x.date, { no: x.no, name: x.name, id: x.id, text: `[${rkOf(x)}] ${x.text || ''}${x.follow ? `\n➡️ ${x.follow}` : ''}` });
    else if (x.t === 'eval' && want('eval')) {
      const nm = `${x.subj} ${x.title || x.kind}`;
      if (no) { const v = x.res?.[no] ?? '', m = x.note?.[no]; if (v !== '' || m) add('eval', x.date, { no, id: x.id, text: `${nm}: ${v === '' ? '-' : v + (SCALES[x.scale] ? '' : `/${evMax(x)}점`)}${m ? ` · ${m}` : ''}` }); }
      else add('eval', x.date, { id: x.id, text: `${nm} — ${evStat(x)}` });
    }
    else if (x.t === 'op' && want('op')) { const d = x.sem === 1 ? `${x.ay}-03-01` : `${x.ay}-09-01`, d2 = x.sem === 1 ? `${x.ay}-08-31` : kfEnd(+x.ay); for (const n in x.text || {}) if (String(x.text[n]).trim()) add('op', d, { d2, when: `${x.sem}학기`, no: n, id: x.id, subj: x.subj, text: `[${x.subj}] ${x.text[n]}` }); }
    else if (x.t === 'beh' && want('beh') && x.text?.trim()) { const ay = +(x.ay ?? curAY(ymd(new Date(x.at || Date.now())))); add('beh', `${ay}-03-01`, { d2: kfEnd(ay), when: `${ay}학년도`, no: x.no, text: x.text }); }
    else if (x.t === 'chk' && want('chk')) {
      const d = x.due || x.made, r = d ? rs(d) : []; if (!d) continue;
      if (no) add('chk', d, { no, id: x.id, text: `${x.title}: ${x.got?.[no] ? `냄 (${mdOf(x.got[no] === true ? d : x.got[no])})` : '안 냄'}` });
      else { const miss = r.filter(s => !x.got?.[s.no]); add('chk', d, { id: x.id, text: `${x.title} — ${r.length - miss.length}/${r.length}명 냄${miss.length ? ` · 안 냄: ${miss.map(s => s.name).join(', ')}` : ''}` }); }
    }
    else if (x.t === 'lsn' && want('lsn')) { for (const p in x.n || {}) if (x.n[p]) add('lsn', x.d, { text: `${+p + 1}교시 ${x.sj?.[p] || ''}: ${x.n[p]}` }); }
    else if (x.t === 'log' && want('log') && x.text?.trim()) add('log', x.date, { text: x.text });
    else if (x.t === 'line' && want('line') && x.text) add('line', x.d, { text: x.text });
    else if (x.t === 'mm' && want('mm')) add('mm', x.date, { text: x.text });
  }
  if (want('todo')) for (const x of S.todos) if (x.mode !== 'life' && x.kind !== 'remember') add('todo', x.due || x.doneAt || x.made, { text: `${x.done ? '✔️ ' : ''}${x.star ? '⭐ ' : ''}${x.title}${x.memo ? ' · ' + x.memo : ''}` });
  for (const o of out) if (o.no != null && !o.name) o.name = rs(o.d).find(s => String(s.no) === String(o.no))?.name || (o.no === 'etc' ? '그 밖' : `${o.no}번`);
  const q = fl.q.toLowerCase().split(/\s+/).filter(Boolean);
  return out.filter(o => { const s = `${o.name || ''} ${o.text}`.toLowerCase(); return q.every(w => s.includes(w)); }).sort((a, b) => b.d.localeCompare(a.d) || (+a.no || 0) - (+b.no || 0));
}
const kfWhen = o => o.when || (o.d2 && o.d2 !== o.d ? `${mdOf(o.d)}~${mdOf(o.d2)}` : mdOf(o.d));
function kfSum(l) { // 출결만 볼 때: 학생별 일수 표
  const c = new Map(); for (const o of l) { const k = `${o.no}|${o.name}`; if (!c.has(k)) c.set(k, {}); const m = c.get(k); m[o.v.k] = (m[o.v.k] || 0) + o.n; if (o.v.k === '결석') m['w' + (o.v.why || '기타')] = (m['w' + (o.v.why || '기타')] || 0) + o.n; }
  return { head: ['번호', '이름', ...ATT_K, ...ATT_WHY.map(w => `결석 중 ${w}`)], rows: [...c].map(([k, m]) => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1), ...ATT_K.map(x => m[x] || 0), ...ATT_WHY.map(w => m['w' + w] || 0)]; }).sort((a, b) => a[0] - b[0]) };
}
let kfLast = [];
function kfOut() {
  const l = kfLast = kfItems(), [f, t] = kfRange(), nm = k => KF.find(x => x[0] === k)[1];
  let h = `<div class="row2" style="align-items:center;margin:8px 0"><b style="flex:1">${l.length}건 <small class="hint">${esc(f.replace(/-/g, '.'))} ~ ${esc(t.replace(/-/g, '.'))}</small></b><button class="g" data-kfa="csv" style="padding:7px 11px">⬇️ 엑셀</button><button class="g" data-kfa="print" style="padding:7px 11px">🖨️ 인쇄</button></div>`;
  if (kf.k === 'att' && l.length) { const s = kfSum(l); h += `<div style="overflow-x:auto;margin-bottom:10px"><table class="tt" style="min-width:560px"><thead><tr>${s.head.map(v => `<th style="font-size:12px">${esc(v)}</th>`).join('')}</tr></thead><tbody>${s.rows.map(r => `<tr>${r.map((v, i) => `<td>${i > 1 && !v ? '' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; }
  h += `<div class="box">${l.slice(0, 200).map((o, i) => `<div class="row kyrec" data-kfgo="${i}" title="그 화면으로 가기"><span class="when">${esc(kfWhen(o))}<br><small>${esc(nm(o.k))}</small></span><div class="t">${o.name ? `<b>${o.no !== 'etc' && o.no ? esc(o.no) + '. ' : ''}${esc(o.name)}</b> ` : ''}<span style="white-space:pre-wrap">${esc(o.text)}</span></div></div>`).join('') || '<div class="none">찾은 기록이 없어요 — 기간이나 종류를 넓혀 보세요</div>'}</div>`;
  if (l.length > 200) h += `<div class="hint">화면에는 200건까지 보여요. 엑셀·인쇄에는 ${l.length}건이 모두 들어가요.</div>`;
  return h;
}
function cFind() {
  const r = rosterFor(kf.ay), ys = csYears(), chip = (on, a, l) => `<button class="chip ${on ? 'on' : ''}" ${a}>${l}</button>`;
  return `<div class="row2">${ys.length > 1 ? `<select class="fld" id="kfAY" style="max-width:130px">${ys.map(y => `<option value="${y}" ${y === +kf.ay ? 'selected' : ''}>${y}학년도</option>`).join('')}</select>` : ''}<select class="fld" id="kfNo"><option value="">모든 학생</option>${r.map(s => `<option value="${esc(s.no)}" ${kf.no === String(s.no) ? 'selected' : ''}>${esc(s.no)}. ${esc(s.name)}</option>`).join('')}</select></div>
  <input class="fld" id="kfQ" placeholder="🔍 낱말로 찾기 (예: 발표, 장염, #상담)" value="${esc(kf.q)}">
  <div class="sub" style="flex-wrap:wrap">${[['1', '1학기'], ['2', '2학기'], ['y', '학년도 전체'], ...(+kf.ay === curAY() ? [['m', '이번 달']] : []), ['d', '날짜 고르기']].map(([k, l]) => chip(kf.rng === k, `data-kfr="${k}"`, l)).join('')}</div>
  ${kf.rng === 'd' ? `<div class="row2"><input class="fld" type="date" id="kfF" value="${esc(kfRange()[0])}" aria-label="시작"><input class="fld" type="date" id="kfT" value="${esc(kfRange()[1])}" aria-label="끝"></div>` : ''}
  <div class="sub" style="flex-wrap:wrap">${chip(!kf.k, 'data-kfk=""', '전체')}${KF.map(([k, l]) => chip(kf.k === k, `data-kfk="${k}"`, l)).join('')}</div><div id="kfOut">${kfOut()}</div>`;
}
function kfAct(a) {
  const l = kfLast; if (!l.length) return toast('찾은 기록이 없어요');
  const head = ['시작', '끝', '종류', '번호', '이름', '내용'], rows = l.map(o => [o.when || o.d, o.when ? '' : o.d2 || o.d, KF.find(x => x[0] === o.k)[1].replace(/^\S+\s/, ''), o.no ?? '', o.name || '', o.text]);
  const s = kf.k === 'att' ? kfSum(l) : null, nm = `조회_${kf.k ? KF.find(x => x[0] === kf.k)[1].replace(/^\S+\s/, '').replace(/\s/g, '') : '전체'}_${kfRange().join('~')}`;
  if (a === 'csv') return csvDown(nm, [...(s ? [s.head, ...s.rows, []] : []), head, ...rows]);
  return printH(nm.replace(/_/g, ' '), (s ? kyTable(s.head, s.rows) : '') + kyTable(head, rows));
}
function kfGo(o) { // 찾은 줄 → 그 화면
  const go = t => { clsTab = t; ls.set('clsTab', t); cRender(); $('pClass').scrollTop = 0; };
  if (o.k === 'att') { clsDay = o.d; kaView = 'day'; return go('att'); }
  if (o.k === 'cs' || o.k === 'beh') { csAY = curAY(o.d); csF = String(o.no || ''); csK = ''; csView = 'list'; return go('counsel'); }
  if (o.k === 'eval') { evSem = `${curAY(o.d)}-${semOf(o.d)}`; evOpen = o.id; return go('eval'); }
  if (o.k === 'op') { evSem = `${curAY(o.d)}-${semOf(o.d)}`; evOpen = ''; evView = 'op'; evSubj = o.subj; return go('eval'); }
  if (o.k === 'chk') { ckOpen = o.id; return go('chk'); }
  if (o.k === 'log') { clsDay = o.d; return go('log'); }
  if (o.k === 'lsn') { kyView = 'week'; kyMon = monOf(o.d); kyDay = o.d; return go('tt'); }
  ktView = o.k; ktTag = ''; if (o.k === 'line') klDay = o.d; return go('kt');
}
CFN.find = cFind;

/* ---------- 👤 한 명 보기: 한 학생의 출결·안 낸 서류·평가·관찰 기록을 한 화면에 (v0.39.0) ---------- */
let oneNo = '', oneAY = 0, oneRng = 'y', oneFrom = '', oneL = [];
const onePick = () => { const r = rosterFor(oneAY ||= curAY()); if (!r.some(s => String(s.no) === oneNo)) oneNo = String(r[0]?.no ?? ''); return r; };
const oneItems = () => kfItems({ ay: oneAY, rng: oneRng, f: '', t: '', no: oneNo, k: '', q: '' });
const oneAtt = l => { // 출결 일수: '결석 3일(질병 2·출석인정 1)'
  return ATT_K.map(k => { const x = l.filter(o => o.v.k === k), n = x.reduce((a, o) => a + o.n, 0), w = {}; x.forEach(o => { const y = o.v.why || '기타'; w[y] = (w[y] || 0) + o.n; }); return { k, n, w: Object.entries(w).map(([a, c]) => `${a} ${c}`).join(' · ') }; });
};
const oneChk = () => oneAY === curAY() ? S.cls.filter(x => x.t === 'chk' && !x.closed && !x.got?.[oneNo]).sort((a, b) => (a.due || '9').localeCompare(b.due || '9')) : [];
const oneDocs = () => oneAY === curAY() ? kaMissing().find(s => String(s.no) === oneNo)?.items || [] : [];
function cOne() {
  const r = onePick(), ys = csYears();
  if (!r.length) return needRoster() || '<div class="box"><div class="none">그 학년도 명렬표가 없어요</div></div>';
  const l = oneL = oneItems(), of = k => l.filter(o => o.k === k), att = of('att'), ev = of('eval'), op = of('op'), cs = of('cs'), beh = of('beh'), docs = oneDocs(), chk = oneChk(), got = of('chk').length;
  const row = o => `<div class="row kyrec" data-onego="${l.indexOf(o)}" title="그 화면으로 가기"><span class="when">${esc(kfWhen(o))}</span><div class="t" style="white-space:pre-wrap">${esc(o.text)}</div></div>`;
  const rows = (a, none) => a.length ? a.slice(0, 5).map(row).join('') + (a.length > 5 ? `<details class="fold"><summary>${a.length - 5}건 더 보기</summary>${a.slice(5).map(row).join('')}</details>` : '') : `<div class="none">${none}</div>`;
  const card = (t, n, body) => `<div class="card onec"><h4>${t}${n ? ` <small class="hint">${n}</small>` : ''}</h4>${body}</div>`;
  return `${oneFrom ? `<div class="bar" style="margin-top:0"><button class="g" data-onea="back">← ${esc((CTABS.find(x => x[0] === oneFrom)?.[1] || '').replace(/^\S+\s/, ''))} 화면으로</button></div>` : ''}
  <div class="onep"><button class="g" data-onea="prev" aria-label="앞 학생">◀</button><select class="fld" id="oneNo" aria-label="학생">${r.map(s => `<option value="${esc(s.no)}" ${oneNo === String(s.no) ? 'selected' : ''}>${esc(s.no)}. ${esc(s.name)}</option>`).join('')}</select><button class="g" data-onea="next" aria-label="다음 학생">▶</button></div>
  <div class="sub" style="flex-wrap:wrap;margin:8px 0">${ys.length > 1 ? `<select class="fld" id="oneAY" aria-label="학년도" style="width:auto;margin:0">${ys.map(y => `<option value="${y}" ${y === oneAY ? 'selected' : ''}>${y}학년도</option>`).join('')}</select>` : ''}${[['1', '1학기'], ['2', '2학기'], ['y', '학년도 전체']].map(([k, t]) => `<button class="chip ${oneRng === k ? 'on' : ''}" data-oner="${k}">${t}</button>`).join('')}<button class="chip" data-onea="print">🖨️ 인쇄</button></div>
  <div class="oneg">
  ${card('✅ 출결', '', `<div class="ones">${oneAtt(att).map(a => `<div class="${a.n ? 'has' : ''}"><b>${a.n}</b><span>${a.k}</span>${a.w ? `<small>${esc(a.w)}</small>` : ''}</div>`).join('')}</div>${rows(att, '모두 출석했어요')}`)}
  ${card('📄 안 낸 서류', oneAY === curAY() ? '기간과 상관없이 지금 안 낸 것' : '', (docs.map(it => `<div class="row karow"><div class="t">${esc(kaSpan(it))} ${esc(it.v.k)}(${esc(it.v.memo || it.v.why || '')})</div>${it.need.map(n => `<button class="chip" data-kaok="${it.d}|${esc(oneNo)}|${n === '계획서' ? 'plan' : n === '보고서' ? 'report' : 'doc'}">📄 ${esc(n)} 받음</button>`).join('')}</div>`).join('') + chk.map(x => `<div class="row karow"><div class="t">📮 ${esc(x.title)}${x.due ? ` <small class="hint">마감 ${esc(mdOf(x.due))}</small>` : ''}</div><button class="chip" data-onechk="${esc(x.id)}">✅ 냄</button></div>`).join('')) || `<div class="none">${oneAY === curAY() ? '안 낸 것이 없어요 🎉' : '지난 학년도는 여기서 챙기지 않아요'}</div>`)}
  ${card('📊 평가', ev.length ? `${ev.length}건` : '', rows(ev, '적은 평가가 없어요') + (op.length ? `<details class="fold"><summary>📝 교과 평어 ${op.length}개</summary>${op.map(row).join('')}</details>` : ''))}
  ${card('🗣️ 관찰·상담 기록', cs.length ? `${cs.length}건` : '', rows(cs, '적은 기록이 없어요') + (beh.length ? `<details class="fold"><summary>🧒 행동특성 및 종합의견</summary>${beh.map(row).join('')}</details>` : '') + '<div class="bar"><button class="g" data-onea="write">✏️ 이 학생 기록 쓰러 가기</button></div>')}
  </div>${got ? `<div class="hint">📮 제출 확인 ${got}건은 🔎 조회에서 날짜별로 볼 수 있어요.</div>` : ''}`;
}
function oneOpen(no) { // 어느 화면에서든 학생 이름을 누르면
  if (clsTab !== 'one') oneFrom = clsTab;
  oneAY = clsTab === 'eval' ? +(evSem || nowSem()).split('-')[0] : clsTab === 'counsel' ? +csAY : curAY();
  oneNo = String(no); clsTab = 'one'; ls.set('clsTab', 'one'); cRender(); $('clsBody').scrollIntoView({ block: 'start' });
}
function oneAct(a) {
  const r = onePick(), i = r.findIndex(s => String(s.no) === oneNo), go = t => { clsTab = t; ls.set('clsTab', t); cRender(); $('pClass').scrollTop = 0; };
  if (a === 'prev' || a === 'next') { oneNo = String(r[(i + (a === 'next' ? 1 : r.length - 1)) % r.length].no); return cRender(); }
  if (a === 'back') { const t = oneFrom; oneFrom = ''; return go(t); }
  if (a === 'write') { csAY = oneAY; csF = oneNo; csK = ''; csView = 'list'; return go('counsel'); }
  if (a === 'print') {
    const l = oneItems(), s = r[i], miss = [...oneDocs().map(kaWhat), ...oneChk().map(x => x.title)], part = (t, ks) => { const x = l.filter(o => ks.includes(o.k)); return `<h3>${t}</h3>${x.length ? kyTable(['날짜', '내용'], x.map(o => [kfWhen(o), o.text])) : '<p>없음</p>'}`; };
    return printH(`${s.no}번 ${s.name} (${kfRange({ ay: oneAY, rng: oneRng }).join(' ~ ')})`, `<h3>출결</h3><p>${oneAtt(l.filter(o => o.k === 'att')).map(x => `${x.k} ${x.n}일${x.w ? `(${esc(x.w)})` : ''}`).join(' · ')}</p>${part('출결 기록', ['att'])}<h3>안 낸 서류</h3><p>${miss.map(esc).join('<br>') || '없음'}</p>${part('평가', ['eval', 'op'])}${part('관찰·상담 기록', ['cs', 'beh'])}`);
  }
}
CFN.one = cOne;
$('pClass').addEventListener('click', e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  if ((d = g('one'))) return oneOpen(d.one);
  if ((d = g('onea'))) return oneAct(d.onea);
  if ((d = g('oner'))) { oneRng = d.oner; return cRender(); }
  if ((d = g('onego'))) { const o = oneL[+d.onego]; return o && kfGo(o); }
  if ((d = g('onechk'))) { const x = CL(d.onechk); if (!x) return; put('class', { ...x, got: { ...x.got, [oneNo]: today() } }); toast('✅ 냄으로 표시했어요'); return cRender(); }
});
$('pClass').addEventListener('change', e => {
  if (e.target.id === 'oneNo') { oneNo = e.target.value; cRender(); }
  else if (e.target.id === 'oneAY') { oneAY = +e.target.value; oneNo = ''; cRender(); }
});
// 📚 기본 시간표: 평소엔 줄인 과목 이름, 누르면 저장된 이름 그대로 (저장은 change가 먼저, 그다음 다시 줄여 보여요)
$('pClass').addEventListener('focusin', e => { const t = e.target; if (t.dataset.tt && t.value !== t.dataset.full && t.value === sjShort(t.dataset.full)) { t.value = t.dataset.full; t.select(); } });
$('pClass').addEventListener('focusout', e => { const t = e.target; if (t.dataset.tt) { t.dataset.full = t.value.trim(); t.className = ttLong(t.value); t.value = sjShort(t.value); } });

/* ===================== K6 ☑️ 할 일(D-day·⭐·메모) · 🏷️ 메모(태그) · ✍️ 하루 한 줄 ===================== */
// 할 일은 📋 오늘 탭과 같은 자료(Store todo). memo 칸만 새로 더했어요. 메모 = class t:'mm' {text, date, pin}, 하루 한 줄 = class 'line_날짜' {t:'line', d, text}
let ktView = ls.get('ktView', 'todo'), ktTag = '', ktEdit = '', klDay = today(), ktDone = false; if (!['todo', 'mm', 'line'].includes(ktView)) ktView = 'todo';
const tagsOf = s => [...new Set((String(s || '').match(/#[가-힣A-Za-z0-9_]+/g) || []))];
const ktText = x => `${x.title} ${x.memo || ''}`;
const ktOwn = () => S.todos.filter(x => x.mode !== 'life' && x.kind !== 'remember');
const ktBy = (a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || (a.due || '9').localeCompare(b.due || '9') || String(a.title).localeCompare(String(b.title));
const ddH = due => { if (!due) return ''; const n = Math.round((new Date(due + 'T00:00') - new Date(today() + 'T00:00')) / 864e5); return `<span class="kdd${n < 0 ? ' late' : n <= 1 ? ' hot' : n <= 7 ? ' soon' : ''}" title="${esc(dLabel(due))}">${esc(dday(due))}</span>`; };
const ktTags = l => { const c = {}; l.forEach(s => tagsOf(s).forEach(t => { c[t] = (c[t] || 0) + 1; })); const ks = Object.keys(c).sort((a, b) => c[b] - c[a] || a.localeCompare(b)); if (ktTag && !c[ktTag]) ktTag = ''; return ks.length ? `<div class="sub" style="flex-wrap:wrap"><button class="chip ${ktTag ? '' : 'on'}" data-kttag="">전체</button>${ks.map(t => `<button class="chip ${ktTag === t ? 'on' : ''}" data-kttag="${esc(t)}">${esc(t)} ${c[t]}</button>`).join('')}</div>` : ''; };
const tagH = s => esc(s).replace(/#[가-힣A-Za-z0-9_]+/g, m => `<span class="ktag">${m}</span>`);
function ktRow(x) {
  if (ktEdit === x.id) return `<div class="card" style="margin:6px 0"><input class="fld" id="keT" value="${esc(x.title)}" aria-label="할 일"><div class="row2" style="align-items:center"><label style="font-size:13.5px">마감</label><input class="fld" type="date" id="keD" value="${esc(x.due || '')}" style="max-width:170px"></div><textarea class="fld" id="keM" rows="3" placeholder="메모 (#태그를 붙이면 모아 볼 수 있어요)">${esc(x.memo || '')}</textarea><div class="bar"><button class="p" data-kt="save">저장</button><button class="g" data-kt="cancel">취소</button><button class="g" data-kt="del">🗑️ 지우기</button></div></div>`;
  return `<div class="row ktrow${x.done ? ' done' : ''}"><button class="ktck" data-ktck="${esc(x.id)}" aria-label="${x.done ? '다시 하기' : '끝냄'}">${x.done ? '✅' : '⬜'}</button><div class="t" data-kte="${esc(x.id)}"><div>${tagH(x.title)}</div>${x.memo ? `<small style="white-space:pre-wrap">${tagH(x.memo)}</small>` : ''}</div>${x.done ? '' : ddH(x.due)}${markH(x, 'todo')}</div>`;
}
let ktCoolAsked = false; // 쿨메신저 할 일은 늦게 와서, 받으면 한 번 더 그려요
function ktTodo() {
  if (!ktCoolAsked && !C.length && owner) { ktCoolAsked = true; scCtx().then(() => { if (C.length && clsTab === 'kt' && !SC_ROOT.contains(document.activeElement)) cRender(); }); }
  const all = ktOwn(), hit = x => !ktTag || tagsOf(ktText(x)).includes(ktTag), open0 = all.filter(x => !x.done), tags = ktTags(open0.map(ktText)), open = open0.filter(hit).sort(ktBy);
  const cool = ktTag ? [] : coolOpen().filter(c => c.kind === 'todo').sort((a, b) => (a.due || '9').localeCompare(b.due || '9')), done = all.filter(x => x.done && (x.doneAt || '') >= addDays(today(), -14)).sort((a, b) => (b.doneAt || '').localeCompare(a.doneAt || ''));
  return `<div class="card"><input class="fld" id="ktT" placeholder="할 일 (예: 학부모 상담 안내장 #상담)" style="margin-top:0"><div class="row2" style="align-items:center"><label style="font-size:13.5px">마감</label><input class="fld" type="date" id="ktD" style="max-width:160px;margin:0"><label style="font-size:13.5px;display:flex;gap:4px;align-items:center"><input type="checkbox" id="ktS"> ⭐</label><button class="p" data-kt="add" style="padding:9px 14px">넣기</button></div></div>${tags}
  <div class="box">${open.map(ktRow).join('') || '<div class="none">남은 할 일이 없어요 🎉</div>'}</div>
  ${cool.length ? `<div class="dhead">📨 쿨메신저 할 일 <small class="hint">${cool.length}</small></div><div class="box">${cool.map(c => `<div class="row"><button class="ktck" data-ktcool="${esc(c.id)}" aria-label="끝냄">⬜</button><div class="t"><div>${esc(c.text)}</div>${c.sender ? `<small>${esc(c.sender)}</small>` : ''}</div>${ddH(c.due)}</div>`).join('')}</div>` : ''}
  ${done.length ? `<div class="bar"><button class="g" data-kt="done">✔️ 끝낸 일 ${done.length}개 ${ktDone ? '접기 ▲' : '보기 ▼'}</button></div>${ktDone ? `<div class="box">${done.map(ktRow).join('')}</div>` : ''}` : ''}
  <p class="hint">줄을 누르면 고쳐요. ⭐는 맨 위로 올라가고, 색 이름표를 누르면 분류가 바뀌어요. 📋 오늘 탭과 같은 할 일이에요(🏠 일상 것은 빼고 보여요).</p>`;
}
function ktMemo() {
  const all = cls('mm').sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0) || (b.date || '').localeCompare(a.date || '') || (b.at || 0) - (a.at || 0)), tags = ktTags(all.map(x => x.text));
  return `<div class="card"><textarea class="fld" id="kmT" rows="3" placeholder="메모 (예: 1학년 놀이 자료는 연구실 둘째 칸 #자료 #놀이)" style="margin-top:0"></textarea><div class="bar"><button class="p" data-kt="memo">넣기</button></div></div>${tags}
  ${all.filter(x => !ktTag || tagsOf(x.text).includes(ktTag)).map(x => `<div class="card"><div class="meta">${x.pin ? '📌 ' : ''}${esc(dLabel(x.date))} ${tagsOf(x.text).map(t => `<span class="ktag">${esc(t)}</span>`).join(' ')}</div><textarea class="fld" data-kmm="${esc(x.id)}" rows="2" aria-label="메모 고치기">${esc(x.text)}</textarea><div class="bar" style="margin-top:6px"><button class="chip" data-kmp="${esc(x.id)}">${x.pin ? '📌 떼기' : '📌 위에 붙이기'}</button><button class="chip" data-kmt="${esc(x.id)}">☑️ 할 일로</button><button class="chip" data-kmd="${esc(x.id)}">🗑️</button></div></div>`).join('') || '<div class="box"><div class="none">메모가 없어요</div></div>'}
  <p class="hint">글 안에 #상담 #자료처럼 적으면 위에 태그 단추가 생겨요. 여기 메모는 AI에게 보내지 않아요.</p>`;
}
const lineOf = d => CL('line_' + d)?.text || '';
const lineIn = d => `<input class="fld" data-kl="${d}" maxlength="200" value="${esc(lineOf(d))}" placeholder="오늘을 한 줄로 (예: 비 와서 강당에서 피구, 모두 신남)" aria-label="하루 한 줄">`;
function ktLine() {
  const l = cls('line').filter(x => x.text).sort((a, b) => b.d.localeCompare(a.d));
  return `<div class="calhead"><button data-kld="-1">‹</button><b style="font-size:15px">${dLabel(klDay)}</b><button data-kld="0" style="font-size:13px">오늘</button><button data-kld="1">›</button></div>${lineIn(klDay)}
  <div class="dhead">지난 한 줄 <small class="hint">${l.length}개</small></div><div class="box">${l.slice(0, 60).map(x => `<div class="row kyrec" data-klg="${x.d}"><span class="when">${esc(dLabel(x.d))}</span><div class="t">${esc(x.text)}</div></div>`).join('') || '<div class="none">아직 없어요</div>'}</div>${l.length > 60 ? '<p class="hint">더 옛날 것은 🔎 조회에서 볼 수 있어요.</p>' : ''}<p class="hint">적으면 저절로 저장돼요. ☀️ 오늘 화면에서도 적을 수 있어요.</p>`;
}
CFN.kt = () => { koFlush(); return `<div class="kyv">${[['todo', '☑️ 할 일'], ['mm', '🏷️ 메모'], ['line', '✍️ 하루 한 줄']].map(([k, l]) => `<button class="chip ${ktView === k ? 'on' : ''}" data-ktv="${k}">${l}</button>`).join('')}</div>` + (ktView === 'mm' ? ktMemo() : ktView === 'line' ? ktLine() : ktTodo()); };
// ☀️ 오늘 화면: 급한 할 일(⭐·7일 안) + 하루 한 줄
{
  const _today = CFN.today;
  CFN.today = () => {
    koFlush();
    const near = ktOwn().filter(x => !x.done && (x.star || (x.due && x.due <= addDays(today(), 7)))).sort(ktBy).slice(0, 6), mark = '<div class="dhead">🏫 다가오는 학사일정';
    const add = `<div class="dhead">✍️ 하루 한 줄</div>${lineIn(clsDay)}<div class="dhead">☑️ 급한 할 일 <small class="hint">⭐·7일 안</small></div><div class="box">${near.map(x => `<div class="row"><button class="ktck" data-ktck="${esc(x.id)}" aria-label="끝냄">⬜</button><div class="t">${x.star ? '⭐ ' : ''}${tagH(x.title)}</div>${ddH(x.due)}</div>`).join('') || '<div class="none">급한 일이 없어요</div>'}<div style="padding:6px 0"><button class="chip" data-ct-go="kt">할 일 모두 보기</button></div></div>`;
    return _today().replace(mark, () => add + mark);
  };
}
function ktAct(a) {
  if (a === 'done') { ktDone = !ktDone; return cRender(); }
  if (a === 'cancel') { ktEdit = ''; return cRender(); }
  if (a === 'add') {
    const title = $('ktT').value.trim(); if (!title) return $('ktT').focus();
    const o = { id: uid('t'), title, due: okDate($('ktD').value) ? $('ktD').value : '', done: false, made: today(), mode: 'school', from: 'ddalgi', ...($('ktS').checked ? { star: true } : {}) };
    tagNew(o); put('todo', o); toast('✅ 넣었어요'); cRender(); return $('ktT').focus();
  }
  if (a === 'memo') { const text = $('kmT').value.trim(); if (!text) return $('kmT').focus(); put('class', { id: uid('mm'), t: 'mm', text, date: today(), at: Date.now() }); toast('🏷️ 메모를 넣었어요'); return cRender(); }
  const x = S.todos.find(y => y.id === ktEdit); if (!x) return;
  if (a === 'save') { put('todo', { ...x, title: $('keT').value.trim() || x.title, due: okDate($('keD').value) ? $('keD').value : '', memo: $('keM').value.trim() }); toast('저장했어요'); }
  if (a === 'del') { if (!confirm(`「${x.title}」을(를) 지울까요?`)) return; remove('todo', x.id); toast('🗑️ 지웠어요'); }
  ktEdit = ''; cRender();
}
async function ktCool(id) {
  const c = C.find(x => String(x.id) === id); if (!c) return;
  const { error } = await sb.from('ai_cool').update({ done: true, done_src: 'app' }).eq('id', id);
  if (error) return toast('⚠️ 못 했어요: ' + error.message, 4000);
  c.done = true; toast('✔️ 쿨메신저 할 일 끝냄'); cRender();
}
// 탭 더하기: ☀️ 오늘 다음에 ☑️ 할 일·메모, ✅ 출결 다음에 🔎 조회
CTABS.splice(1, 0, ['kt', '☑️ 할 일·메모']);
CTABS.splice(CTABS.findIndex(x => x[0] === 'att') + 1, 0, ['find', '🔎 조회']);
CTABS.splice(CTABS.findIndex(x => x[0] === 'att') + 1, 0, ['one', '👤 한 명 보기']);

$('pClass').addEventListener('click', e => {
  const g = k => e.target.closest(`[data-${k}]`)?.dataset; let d;
  if ((d = g('kav'))) { kaView = d.kav; return cRender(); }
  if ((d = g('kaw'))) { const w = +d.kaw; kaW.has(w) ? kaW.delete(w) : kaW.add(w); e.target.closest('button').classList.toggle('on', kaW.has(w)); return; } // 다시 그리지 않아요(적던 칸이 남게)
  if ((d = g('ka'))) return kaAct(d.ka);
  if ((d = g('kaok'))) { const [day, no, f] = d.kaok.split('|'); for (const x of attRun(no, day)) attSave(no, { [f]: true }, x); toast('📄 받음으로 표시했어요'); return cRender(); }
  if ((d = g('kamsg'))) { const s = kaMissing().find(x => String(x.no) === d.kamsg); if (s) copyText(`안녕하세요. ${s.name} 학생의 아래 서류를 아직 받지 못했습니다. 확인 후 보내 주시면 감사하겠습니다.\n${s.items.map(it => '- ' + kaWhat(it)).join('\n')}`, '💬 안내 문구를 복사했어요'); return; }
  if ((d = g('kfr'))) { if (d.kfr === 'd') { const [a, b] = kfRange(); kf.f = a; kf.t = b; } kf.rng = d.kfr; return cRender(); }
  if ((d = g('kfk')) && 'kfk' in d) { kf.k = d.kfk; return cRender(); }
  if ((d = g('kfa'))) return kfAct(d.kfa);
  if ((d = g('kfgo'))) return kfLast[+d.kfgo] && kfGo(kfLast[+d.kfgo]);
  if ((d = g('ktv'))) { ktView = d.ktv; ls.set('ktView', ktView); ktTag = ''; ktEdit = ''; return cRender(); }
  if ((d = g('kttag')) && 'kttag' in d) { ktTag = d.kttag; return cRender(); }
  if ((d = g('kt'))) return ktAct(d.kt);
  if ((d = g('ktck'))) { const x = S.todos.find(y => y.id === d.ktck); if (x) { put('todo', { ...x, done: !x.done, doneAt: x.done ? '' : today() }); toast(x.done ? '다시 할 일로 돌렸어요' : '수고했어요! 🎉'); cRender(); } return; }
  if ((d = g('ktcool'))) return ktCool(d.ktcool);
  if ((d = g('kte'))) { ktEdit = d.kte; return cRender(); }
  if ((d = g('kmp'))) { koFlush(); const x = CL(d.kmp); if (x) put('class', { ...x, pin: !x.pin }); return cRender(); }
  if ((d = g('kmt'))) { koFlush(); const x = CL(d.kmt); if (!x) return; const [a, ...b] = x.text.split('\n'), o = { id: uid('t'), title: a.slice(0, 80), memo: [a.slice(80), ...b].join('\n').trim(), due: '', done: false, made: today(), mode: 'school', from: 'ddalgi' }; tagNew(o); put('todo', o); return toast('☑️ 할 일에도 넣었어요 (메모는 그대로 있어요)', 3000); }
  if ((d = g('kmd'))) { if (confirm('이 메모를 지울까요?')) { koFlush(); remove('class', d.kmd); cRender(); } return; }
  if ((d = g('kld'))) { klDay = +d.kld ? addDays(klDay, +d.kld) : today(); return cRender(); }
  if ((d = g('klg'))) { klDay = d.klg; cRender(); $('pClass').scrollTop = 0; }
});
function ktLater(key, run) { clearTimeout(koWait.get(key)?.t); const f = () => { koWait.delete(key); run(); }; koWait.set(key, { run: f, t: setTimeout(f, 700) }); }
let kfT = 0;
$('pClass').addEventListener('input', e => {
  const t = e.target, d = t.dataset, v = t.value;
  if (d.kl) ktLater('line|' + d.kl, () => { const id = 'line_' + d.kl, s = v.trim(); if (s) put('class', { id, t: 'line', d: d.kl, text: s }); else if (CL(id)) remove('class', id); });
  else if (d.kmm) { koSize(t); ktLater('mm|' + d.kmm, () => { const x = CL(d.kmm); if (x && v.trim()) put('class', { ...x, text: v.trim() }); }); }
  else if (t.id === 'kfQ') { kf.q = v; clearTimeout(kfT); kfT = setTimeout(() => { if ($('kfOut')) $('kfOut').innerHTML = kfOut(); }, 250); }
});
$('pClass').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.kl || t.dataset.kmm) koFlush();
  else if (t.id === 'kfAY') { kf.ay = +t.value; kf.no = ''; if (['m', 'd'].includes(kf.rng)) kf.rng = 'y'; cRender(); }
  else if (t.id === 'kfNo') { kf.no = t.value; $('kfOut').innerHTML = kfOut(); }
  else if (t.id === 'kfF' || t.id === 'kfT') { kf[t.id === 'kfF' ? 'f' : 't'] = t.value; $('kfOut').innerHTML = kfOut(); }
});
$('pClass').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.id === 'ktT') ktAct('add'); });
{
  const _after = window.cAfter;
  window.cAfter = tab => { _after?.(tab); if (tab === 'kt') SC_ROOT.querySelectorAll('[data-kmm]').forEach(koSize); };
}

/* ===================== K7 🎲 교실 도구: 🔢 순서 뽑기 · 🎮 게임 ===================== */
let kgT = null, kgIn = false; // 게임 시계(폭탄·가위바위보)
const kgStop = () => { if (kgT) { clearTimeout(kgT); kgT = null; } };
const KG = [['bomb', '💣 폭탄 돌리기'], ['updown', '🔢 업다운'], ['rps', '✊ 선생님을 이겨라'], ['cho', '🔤 초성 퀴즈']];
const KG_W = { 동물: '강아지 고양이 코끼리 기린 호랑이 다람쥐 거북이 펭귄 원숭이 얼룩말 하마 고슴도치 너구리 독수리 돌고래', 음식: '떡볶이 김밥 비빔밥 불고기 잡채 짜장면 돈가스 만두 볶음밥 미역국 샌드위치 수제비 갈비탕 식혜 송편', 나라: '대한민국 일본 중국 베트남 몽골 프랑스 독일 이탈리아 스페인 브라질 캐나다 이집트 케냐 인도 호주', 학교: '운동장 도서관 급식실 칠판 지우개 필통 색연필 실내화 시간표 방학 체육관 가위 공책 교과서 받아쓰기' };
const choOf = s => [...s].map(c => { const n = c.charCodeAt(0) - 44032; return n >= 0 && n < 11172 ? 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'[Math.floor(n / 588)] : c; }).join('');
const absToday = () => new Set((attGroups(today())['결석'] || []).map(x => String(x.no)));
const kgHead = t => `<div class="th"><b>${t}</b><button data-tx="1">✕ 닫기</button></div>`;
function kgOrder() {
  const o = TS.order ||= { list: [], i: 0, abs: true }, r = roster(), ab = absToday(), n = o.i, cur = o.list[n - 1];
  return kgHead('🔢 순서 뽑기') + `<div class="tb"><div class="bar" style="justify-content:center"><button class="p" data-kg="oshuf">🔀 순서 섞기</button>${ab.size ? `<label><input type="checkbox" data-kgabs ${o.abs ? 'checked' : ''}> 오늘 결석 ${ab.size}명 빼기</label>` : ''}${o.list.length ? '<button data-kg="ocopy">📋 복사</button><button data-kg="oprint">🖨️ 인쇄</button>' : ''}</div>
  ${o.list.length ? `<div class="bign" style="font-size:min(13vw,22vh);min-height:1.2em">${cur ? `<small style="font-size:.4em;color:#aaa">${n}번째</small><br>${esc(cur)}` : '두근두근…'}</div>
  <div class="bar" style="justify-content:center"><button class="p" data-kg="onext" style="font-size:22px;padding:12px 30px" ${n >= o.list.length ? 'disabled' : ''}>${n >= o.list.length ? '끝!' : '다음 ▶'}</button><button data-kg="oprev" ${n ? '' : 'disabled'}>◀ 앞</button><button data-kg="oall">모두 보기</button></div>
  <div class="seats" style="grid-template-columns:repeat(auto-fill,minmax(112px,1fr))">${o.list.map((x, i) => `<div style="font-size:18px;padding:10px 4px;${i === n - 1 ? 'background:var(--main)' : ''}">${i + 1}. ${i < n ? esc(x) : '?'}</div>`).join('')}</div>` : `<div style="color:#aaa;text-align:center">${r.length ? '「순서 섞기」를 누르면 발표·놀이 순서를 정해 줘요' : '📋 명렬표를 먼저 넣어 주세요'}</div>`}</div>`;
}
function kgGame() {
  const G0 = TS.game ||= { k: 'bomb' }, k = G0.k, big = (s, st = '') => `<div class="bign" id="kgBig" style="flex:1;display:flex;align-items:center;justify-content:center;${st}">${s}</div>`, go = (a, l, off) => `<button class="p" data-kg="${a}" style="font-size:22px;padding:12px 30px" ${off ? 'disabled' : ''}>${l}</button>`;
  let h = kgHead('🎮 게임') + `<div class="tb"><div class="bar" style="justify-content:center">${KG.map(([v, l]) => `<button class="${k === v ? 'p' : ''}" data-kg="g:${v}">${l}</button>`).join('')}</div>`;
  if (k === 'bomb') { const b = G0.bomb ||= { len: 'm', st: '' }; h += `<div class="bar" style="justify-content:center">${[['s', '짧게 5~15초'], ['m', '보통 15~40초'], ['l', '길게 40~90초']].map(([v, l]) => `<button class="${b.len === v ? 'p' : ''}" data-kg="bl:${v}" ${kgT ? 'disabled' : ''}>${l}</button>`).join('')}</div>${big(kgT ? '<span class="kgsh">💣</span>' : b.st === 'end' ? '💥 펑!' : '💣')}${kgT ? '<button data-kg="bstop">⏹ 멈춤</button>' : go('bgo', '▶ 시작')}<div style="color:#aaa;text-align:center">물건을 옆으로 돌리다가 「펑!」 할 때 들고 있는 사람이 걸려요. 남은 시간은 아무도 몰라요.</div>`; }
  if (k === 'updown') { const u = G0.ud ||= { max: 100 }; if (!u.n) { kgNewUD(u); tsave(); } const last = u.log[u.log.length - 1], ok = last && last[0] === u.n; h += `<div class="bar" style="justify-content:center">${[50, 100, 1000].map(m => `<button class="${u.max === m ? 'p' : ''}" data-kg="um:${m}">1~${m}</button>`).join('')}<button data-kg="unew">새 숫자</button><button data-kg="ushow">정답 보기</button></div>${big(u.show ? `정답 ${u.n}` : ok ? `🎉 ${u.n}!` : last ? (last[1] === 'up' ? '⬆️ 업!' : '⬇️ 다운!') : '?')}<div style="font-size:24px;font-weight:700">${u.lo} ~ ${u.hi}</div>${ok || u.show ? '' : `<div class="bar" style="justify-content:center"><input id="kgU" type="text" inputmode="numeric" placeholder="숫자" style="width:120px;font-size:24px;text-align:center" aria-label="부른 숫자">${go('utry', '확인')}</div>`}<div style="color:#aaa;text-align:center">${u.log.length ? `${u.log.length}번: ` + u.log.map(x => x[0] + (x[1] === 'up' ? '⬆️' : x[1] === 'down' ? '⬇️' : '🎉')).join(' ') : '숫자를 하나 정해 뒀어요. 아이들이 부르는 숫자를 넣어 보세요'}</div>`; }
  if (k === 'rps') { const p = G0.rps ||= { r: 0, h: '' }; h += `${big(p.cnt ? String(p.cnt) : p.h || '✊✌️🖐️')}<div style="font-size:20px">${p.r ? `${p.r}번째 판` : ''}</div><div class="bar" style="justify-content:center">${go('rgo', p.r ? '다음 판' : '▶ 시작', !!p.cnt)}<button data-kg="rnew" ${p.cnt ? 'disabled' : ''}>처음부터</button></div><div style="color:#aaa;text-align:center">모두 일어서서 화면(선생님)과 가위바위보! 이긴 사람만 남고 비기거나 지면 앉아요.</div>`; }
  if (k === 'cho') { const c = G0.cho ||= { cat: '동물', mine: '', l: [], i: 0, open: 0 }, w = c.l[c.i]; h += `<div class="bar" style="justify-content:center">${[...Object.keys(KG_W), '내 낱말'].map(v => `<button class="${c.cat === v ? 'p' : ''}" data-kg="cc:${v}">${v}</button>`).join('')}</div>`; h += kgIn && c.cat === '내 낱말' ? `<textarea id="kgW" rows="6" style="width:min(500px,100%)" placeholder="낱말을 띄어 쓰거나 한 줄에 하나씩 (예: 분수 통분 약분)">${esc(c.mine)}</textarea>${go('cmine', '이 낱말로 시작')}` : w ? `${big(c.open === 2 ? esc(w) : c.open === 1 ? esc(w[0] + choOf(w.slice(1))) : esc(choOf(w)), 'letter-spacing:.08em')}<div style="color:#aaa">${c.i + 1} / ${c.l.length}</div><div class="bar" style="justify-content:center"><button data-kg="chint" ${c.open ? 'disabled' : ''}>💡 첫 글자</button><button data-kg="cans" ${c.open === 2 ? 'disabled' : ''}>정답</button>${go('cnext', c.i + 1 < c.l.length ? '다음 ▶' : '다시 섞기')}</div>` : go('cstart', '▶ 시작'); }
  return h + '</div>';
}
function kgNewUD(u) { Object.assign(u, { n: 1 + Math.floor(Math.random() * u.max), lo: 1, hi: u.max, log: [], show: false }); }
function kgAct(s) {
  const [a, v] = s.split(':'), o = TS.order, G0 = TS.game, again = () => { tsave(); tRender(); };
  if (a === 'oshuf') { const ab = o.abs ? absToday() : new Set(); o.list = shuffle(roster().filter(x => !ab.has(String(x.no))).map(x => x.name)); o.i = 0; return again(); }
  if (a === 'onext') { o.i = Math.min(o.list.length, o.i + 1); beep(1); return again(); }
  if (a === 'oprev') { o.i = Math.max(0, o.i - 1); return again(); }
  if (a === 'oall') { o.i = o.list.length; return again(); }
  if (a === 'ocopy') return copyText(o.list.map((x, i) => `${i + 1}. ${x}`).join('\n'), '📋 순서를 복사했어요');
  if (a === 'oprint') return printH(`순서 (${today()})`, kyTable(['순서', '이름'], o.list.map((x, i) => [i + 1, x])));
  if (a === 'g') { kgStop(); if (G0.rps) G0.rps.cnt = 0; G0.k = v; kgIn = false; return again(); }
  if (a === 'bl') { G0.bomb.len = v; G0.bomb.st = ''; return again(); }
  if (a === 'bstop') { kgStop(); G0.bomb.st = ''; return again(); }
  if (a === 'bgo') {
    const [lo, hi] = { s: [5, 15], m: [15, 40], l: [40, 90] }[G0.bomb.len], end = Date.now() + (lo + Math.random() * (hi - lo)) * 1000;
    const tick = () => { if (Date.now() >= end) { kgStop(); G0.bomb.st = 'end'; beep(4); $('tool').classList.remove('flash'); void $('tool').offsetWidth; $('tool').classList.add('flash'); return again(); } beep(1); kgT = setTimeout(tick, Math.min(1000, Math.max(60, end - Date.now()))); }; // 소리 간격은 늘 1초 — 빨라지면 언제 터질지 들켜요
    $('tool').classList.remove('flash'); G0.bomb.st = ''; tick(); return again();
  }
  const u = G0?.ud;
  if (a === 'um') { u.max = +v; kgNewUD(u); return again(); }
  if (a === 'unew') { kgNewUD(u); return again(); }
  if (a === 'ushow') { u.show = true; return again(); }
  if (a === 'utry') {
    const n = +$('kgU').value; if (!Number.isInteger(n) || n < 1 || n > u.max) return toast(`1부터 ${u.max}까지 숫자를 넣어 주세요`);
    if (n < u.n) { u.log.push([n, 'up']); u.lo = Math.max(u.lo, n + 1); } else if (n > u.n) { u.log.push([n, 'down']); u.hi = Math.min(u.hi, n - 1); } else { u.log.push([n, 'ok']); beep(3); }
    again(); return $('kgU')?.focus();
  }
  const p = G0?.rps;
  if (a === 'rnew') { p.r = 0; p.h = ''; return again(); }
  if (a === 'rgo') { p.cnt = 3; const step = () => { beep(1); if (--p.cnt > 0) kgT = setTimeout(step, 800); else { kgT = null; p.cnt = 0; p.r++; p.h = ['✊', '✌️', '🖐️'][Math.floor(Math.random() * 3)]; } again(); }; kgT = setTimeout(step, 800); return again(); }
  const c = G0?.cho, start = l => { c.l = shuffle([...new Set(l)]); c.i = 0; c.open = 0; kgIn = false; again(); };
  if (a === 'cc') { c.cat = v; if (v === '내 낱말') { kgIn = true; return again(); } return start(KG_W[v].split(' ')); }
  if (a === 'cstart') return c.cat === '내 낱말' ? (kgIn = true, again()) : start(KG_W[c.cat].split(' '));
  if (a === 'cmine') { c.mine = $('kgW').value; const l = c.mine.split(/[\s,]+/).filter(Boolean); return l.length ? start(l) : toast('낱말을 적어 주세요'); }
  if (a === 'chint') { c.open = 1; return again(); }
  if (a === 'cans') { c.open = 2; return again(); }
  if (a === 'cnext') { if (c.i + 1 < c.l.length) { c.i++; c.open = 0; return again(); } return start(c.l); }
}
{ const _r = tRender; tRender = () => { if (toolK === 'order') $('tool').innerHTML = kgOrder(); else if (toolK === 'game') $('tool').innerHTML = kgGame(); else _r(); }; }
{ const _c = closeTool; closeTool = () => { kgStop(); if (TS.game?.rps) TS.game.rps.cnt = 0; _c(); }; }
{ const _o = openTool; openTool = k => { kgStop(); if (TS.game?.rps) TS.game.rps.cnt = 0; _o(k); }; }
$('tool').addEventListener('click', e => { const b = e.target.closest('[data-kg]'); if (b && !b.disabled) kgAct(b.dataset.kg); });
$('tool').addEventListener('change', e => { if ('kgabs' in e.target.dataset) { TS.order.abs = e.target.checked; tsave(); } });
$('tool').addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target.id === 'kgU') kgAct('utry'); });
CFN.tools = () => cTools().replace('</div><p class="hint">', [['order', '🔢 순서 뽑기', '발표·놀이 순서를 섞어 한 명씩 보여 줘요'], ['game', '🎮 게임', '폭탄 돌리기 · 업다운 · 선생님을 이겨라 · 초성 퀴즈']].map(([k, l, s]) => `<button class="g" data-tool="${k}" style="text-align:left;padding:14px"><b>${l}</b> <small style="color:var(--sub)">${s}</small></button>`).join('') + '</div><p class="hint">');

document.head.insertAdjacentHTML('beforeend', `<style id="kyCss5">
#scRoot .kdd{flex:none;font-size:12px;font-weight:700;border-radius:8px;padding:2px 7px;background:var(--mini,#f1f3f5);color:var(--sub);white-space:nowrap}
#scRoot .kdd.soon{color:#d9480f}#scRoot .kdd.hot{background:#ffa94d;color:#5c2b00}#scRoot .kdd.late{background:#e03131;color:#fff}
#scRoot .karow{flex-wrap:wrap}#scRoot .karow .t{flex:1 1 200px}
#tool{--main:#1c7ed6}#tool .bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
#scRoot .ktag{display:inline-block;color:var(--main,#4dabf7);font-weight:600}
#scRoot .ktck{border:0;background:none;font-size:19px;padding:4px 6px 4px 0;cursor:pointer;flex:none}
#scRoot .ktrow .t{cursor:pointer}#scRoot .ktrow.done .t{text-decoration:line-through;color:var(--sub)}
#tool button:disabled{opacity:.4}
#tool .kgsh{display:inline-block;animation:kgsh .25s infinite alternate}@keyframes kgsh{from{transform:rotate(-8deg)}to{transform:rotate(8deg)}}
</style>`);

/* ───────── 🗂️ 학급 메뉴 묶기 (v0.36.0, 사용자 요청 2026-12-23) ─────────
   단추 17개를 윗줄 묶음 6개 + 아랫줄 그 묶음의 화면으로. 화면 이름표(clsTab)는 그대로라 다른 곳에서 바로 가기(data-ct-go 등)도 그대로 돼요.
   단추를 누르면 늘 그 아래 항목 중 맨 앞이 열려요(사용자 요청 v0.38.7, 전엔 마지막에 보던 화면). 새로 보기(하위 단추)를 만들면 cgFirst에도 넣어요. 새 화면을 만들면 CGRP에도 넣어요(빠뜨리면 📁 서류에 보여요). */
const CGRP = [
  ['day', '☀️ 오늘', ['today', 'kt', 'log']],
  ['stu', '🧒 학생', ['att', 'one', 'counsel', 'chk', 'roster']],
  ['les', '📚 수업', ['tt', 'prog', 'res', 'tools']],
  ['evl', '📊 평가', ['eval', 'sgb']],
  ['doc', '📁 서류', ['files', 'bud', 'pw']],
  ['fnd', '🔎 조회', ['find']],
];
const cgTabs = g => { const known = CGRP.flatMap(x => x[2]); return [...g[2], ...(g[0] === 'doc' ? CTABS.map(x => x[0]).filter(k => !known.includes(k)) : [])].filter(k => CFN[k]); };
// 화면 안의 보기를 모두 맨 앞으로 (날짜·학생 고르기는 그대로 둬요). 바로 가기(data-ct-go·조회 결과)는 이걸 안 거쳐서 가리킨 곳이 그대로 열려요
function cgFirst() { oneFrom = ''; kyView = 'week'; kpView = 'prog'; ktView = 'todo'; csView = 'list'; evView = 'list'; kaView = 'day'; evOpen = ''; ckOpen = ''; rsF = ''; for (const [k, v] of [['kyView', 'week'], ['kpView', 'prog'], ['ktView', 'todo'], ['csView', 'list'], ['evView', 'list']]) ls.set(k, v); }
const cgOf = k => CGRP.find(g => cgTabs(g).includes(k)) || CGRP[0];
{
  const _r = cRender;
  cRender = (...a) => {
    const out = _r(...a), cur = CFN[clsTab] ? clsTab : 'today', g = cgOf(cur), tabs = cgTabs(g);
    const name = k => CTABS.find(x => x[0] === k)?.[1] || k;
    $('clsSub').innerHTML = `<div class="cg">${CGRP.map(x => `<button class="chip ${x === g ? 'on' : ''}" data-cg="${x[0]}">${x[1]}</button>`).join('')}</div>`
      + (tabs.length > 1 ? `<div class="cs">${tabs.map(k => `<button class="${k === cur ? 'on' : ''}" data-ct="${k}">${name(k)}</button>`).join('')}</div>` : '');
    return out;
  };
  $('clsSub').addEventListener('click', e => { if (e.target.closest('[data-ct]')) cgFirst(); }, true); // 아랫줄 단추: 화면을 그리기 전에 먼저
  $('clsSub').addEventListener('click', e => {
    const b = e.target.closest('[data-cg]'); if (!b) return;
    cgFirst(); clsTab = cgTabs(CGRP.find(x => x[0] === b.dataset.cg))[0]; ls.set('clsTab', clsTab); cRender(); $('pClass').scrollTop = 0;
  });
}
document.head.insertAdjacentHTML('beforeend', `<style id="kyCss6">
#scRoot .kyr{display:flex;align-items:center;gap:6px;padding:0 3px}#scRoot .kyr b{flex:0 0 3.2em;text-align:center;font-weight:600;word-break:keep-all;overflow-wrap:anywhere;line-height:1.3}
#scRoot textarea.kyt{display:block;flex:1;width:auto;min-width:0;min-height:0;margin:0;padding:5px 7px;border:1px dashed var(--line);border-radius:8px;background:transparent;font-size:13px;font-weight:400;line-height:1.4;resize:none;overflow:hidden}
#scRoot textarea.kyt:placeholder-shown{white-space:nowrap}
@media (prefers-color-scheme:dark){html.school:not([data-theme=light]) #scRoot .tt th{background:#1e3350;color:var(--text)}}
html.school[data-theme=dark] #scRoot .tt th{background:#1e3350;color:var(--text)}
#scRoot textarea.kyt:focus{border-style:solid;border-color:var(--main)}
#scRoot #clsSub{display:block;padding:0;margin-bottom:10px}
#scRoot #clsSub .cg{display:flex;flex-wrap:wrap;gap:6px}
#scRoot #clsSub .cg .chip{font-size:13.5px;padding:7px 12px}
#scRoot #clsSub .cs{display:flex;flex-wrap:wrap;gap:0 4px;margin-top:6px;border-bottom:1px solid var(--line)}
#scRoot #clsSub .cs button{border:0;background:none;color:var(--sub);font:inherit;font-size:13px;font-weight:600;padding:8px 9px;margin-bottom:-1px;border-bottom:2px solid transparent;cursor:pointer;white-space:nowrap}
#scRoot #clsSub .cs button.on{color:var(--main);border-color:var(--main);font-weight:800}
/* v0.39.0 기본 시간표: 교시 시각이 칸 밖으로 나와 월요일을 덮던 것 */
#scRoot .tt th.pt{width:84px}
#scRoot .tt th input{display:block;box-sizing:border-box;width:100%;min-width:0;border:0;padding:2px 0;background:transparent;color:inherit;font:400 11px/1.4 inherit;font-family:inherit;text-align:center;letter-spacing:-.3px}
#scRoot .tt td input{box-sizing:border-box;min-width:0;color:inherit}#scRoot .tt td input.lg{font-size:11.5px;letter-spacing:-.4px}#scRoot .tt td input.xl{font-size:clamp(9.5px,2.5vw,11.5px);letter-spacing:-.6px}
#scRoot .tt :is(th,td) input:focus{outline:2px solid var(--main);outline-offset:1px;border-radius:4px}
#scRoot .fld{box-sizing:border-box;font-size:14px}
/* 학생 이름 단추 → 👤 한 명 보기 */
#scRoot button.nm{border:0;background:none;padding:6px 0;margin:0;color:inherit;font:inherit;font-weight:600;text-align:left;cursor:pointer;text-decoration:underline dotted var(--sub);text-underline-offset:4px}
#scRoot .onep{display:flex;gap:6px;max-width:460px}#scRoot .onep .fld{flex:1;min-width:0;margin:0;font-weight:700}#scRoot .onep button{flex:none;min-width:46px;padding:8px 0}
#scRoot .oneg{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}#scRoot .onec{margin:0}#scRoot .onec .when{min-width:64px}
#scRoot .ones{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:4px 0 8px}#scRoot .ones>div{border:1px solid var(--line);border-radius:10px;padding:7px 4px;text-align:center;color:var(--sub);font-size:12.5px;display:flex;flex-direction:column}#scRoot .ones b{font-size:19px;line-height:1.25}#scRoot .ones .has b{color:var(--main)}#scRoot .ones small{font-size:11px;word-break:keep-all}
@media (min-width:900px){#scRoot .oneg{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}}
/* 단추 키우기: 손가락으로 누르는 화면은 더 크게 */
#scRoot .chip{border-radius:11px}
#scRoot .stu .chip,#scRoot .attrow .chip,#scRoot .karow .chip,#scRoot .erow .chip{min-height:34px;padding:5px 11px}
#scRoot .stu :is(select,input),#scRoot .erow input{min-height:34px;box-sizing:border-box;background:var(--card);color:var(--text)}
@media (max-width:700px),(pointer:coarse){
#scRoot .chip,#scRoot #clsSub .cg .chip,#scRoot .sub .chip{min-height:38px}
#scRoot .stu{gap:7px 6px}#scRoot .stu .nm{min-width:72px}
#scRoot .stu .chip,#scRoot .attrow .chip,#scRoot .karow .chip,#scRoot .erow .chip{min-height:42px;min-width:46px;padding:6px 10px;font-size:14px}
#scRoot .stu :is(select,input),#scRoot .erow input{min-height:42px;font-size:14px}
#scRoot .bar button,#scRoot #clsSub .cs button{min-height:40px}
#scRoot .tt th.pt{width:66px}#scRoot .tt th input{font-size:10px}
}
/* 어두운 화면: 빨강·주황 글자가 흐리던 것 */
@media (prefers-color-scheme:dark){:root:not([data-theme=light]) #scRoot [style*="color:#e03131"]{color:#ff8787!important}:root:not([data-theme=light]) #scRoot .kdd.soon{color:#ffa94d}html.school:not([data-theme=light]) #scRoot :is(.when,.ones .has b,#clsSub .cs button.on){color:#74b4ff}}
:root[data-theme=dark] #scRoot [style*="color:#e03131"]{color:#ff8787!important}:root[data-theme=dark] #scRoot .kdd.soon{color:#ffa94d}html.school[data-theme=dark] #scRoot :is(.when,.ones .has b,#clsSub .cs button.on){color:#74b4ff}
</style>`);

/* ===================== 딸기에 붙이기 (tools/school-tab.js) ===================== */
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

})();
