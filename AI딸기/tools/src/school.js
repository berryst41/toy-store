/* 🏫 학교 모드 기능 (v0.26~) — index.html 다음에 읽혀요.
   index.html의 전역(S, put, remove, ls, $, esc, toast, gemini, gcall, G, owner, isSchool, allEvents, coolOpen, renderPlan, renderTodo, pushProfile, openSet, md …)을 그대로 써요.
   저장: S.notes(kind 'note' = 📝 노트·회의록·일기), S.cls(kind 'class' = 🏫 학급: t='roster'|'att'|'counsel'(k=학생상담|학부모상담|관찰·누가기록)|'beh'|'log'|'tt'|'file'
         + class.js(v0.29): 'chk' 제출 확인 | 'prog' 진도표 | 'eval' 평가 | 'op' 종합의견 | 'res' 수업 자료 | 'bud' 예산 | 'vault' 🔐 비밀번호(잠근 것만))
   나이스: 교육정보 개방 포털(open.neis.go.kr, CORS 열림) — 학교 설정은 ls 'school' + ai_profile.settings.school(폰·PC 같이), 받아 온 것은 ls 'neisC'(하루 한 번) */

/* ---------- 모양 ---------- */
document.head.insertAdjacentHTML('beforeend', `<style>
.cat{display:inline-block;font-size:11px;border-radius:6px;padding:1px 6px;margin-right:4px;vertical-align:1px;color:#fff;cursor:pointer;line-height:1.5}
.star{cursor:pointer;margin-right:2px}
details.fold{margin-top:12px}details.fold summary{cursor:pointer;color:var(--sub);font-size:13px;padding:6px 2px}details.fold .box{opacity:.6}
.chip.on{background:var(--main);color:#fff;border-color:var(--main)}
.calhead{display:flex;align-items:center;gap:8px;margin:4px 0 8px}.calhead b{flex:1;text-align:center;font-size:16px}
.calhead button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:5px 11px;font-size:15px;cursor:pointer}
.cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:1px;background:var(--line);border:1px solid var(--line);border-radius:12px;overflow:hidden}
.cal .wd{background:var(--soft);text-align:center;font-size:12px;padding:4px 0;font-weight:700}
.cal .d{background:#fff;min-height:72px;padding:3px;font-size:11px;cursor:pointer;overflow:hidden}
.cal .d.out{background:#f8f9fa;color:#bbb}.cal .d.out .ev{opacity:.5}
.cal .d.sel{box-shadow:inset 0 0 0 2px var(--main)}
.cal .d .n{font-weight:700;font-size:12px;display:inline-block;min-width:18px;text-align:center}
.cal .d.td .n{background:var(--main);color:#fff;border-radius:99px}
.cal .ev{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border-radius:4px;padding:0 3px;margin-top:2px;color:#fff;font-size:10.5px;line-height:1.5}
.cal .ev.dim{opacity:.35}.cal .ev.tdo{background:#fff!important;color:var(--text);border:1px solid var(--line)}
.cal .more{color:var(--sub);font-size:10px}
.sun{color:#e03131}.sat{color:#1c7ed6}
.sub{display:flex;flex-wrap:wrap;gap:5px;padding:0 0 8px;margin-bottom:4px}.sub .chip{font-size:12.5px;padding:5px 9px} /* (v0.39.3) 좁은 창에선 다음 줄로 — 예전엔 옆으로 넘기기라 PC에서 오른쪽 단추가 잘렸어요 */
.tt{width:100%;border-collapse:collapse;background:#fff;font-size:13.5px;table-layout:fixed}.tt th,.tt td{border:1px solid var(--line);padding:5px 3px;text-align:center}
.tt th{background:var(--soft);font-weight:600}.tt td input{width:100%;border:0;text-align:center;font-size:13.5px;background:transparent;font-family:inherit;padding:3px 0}
.tt tr.now td,.tt tr.now th{background:#fff4d6}
.rost td{padding:2px}.rost td input{border:1px solid #dde3ea;border-radius:6px;background:#fafcff;padding:5px 2px}.rost td input:hover{border-color:#9bb3cc}.rost td input:focus{outline:2px solid #1c6fc4;outline-offset:-1px;background:#fff}.rost td input.saved{background:#e6f7ea}
.rost th:nth-child(1),.rost td:nth-child(1){position:sticky;left:0;z-index:2;background:#fff}.rost th:nth-child(2),.rost td:nth-child(2){position:sticky;left:50px;z-index:2;background:#fff;box-shadow:2px 0 0 var(--line)}.rost th:nth-child(1),.rost th:nth-child(2){background:var(--soft)}
.stu{display:flex;align-items:center;gap:6px;padding:8px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}.stu .nm{min-width:74px;font-weight:600}
.stu .chip{padding:4px 9px;font-size:13px}.stu select,.stu input{border:1px solid var(--line);border-radius:8px;padding:4px 6px;font-size:13px;font-family:inherit}
.card{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}
.card h4{margin:0 0 4px;font-size:15px}.card .meta{font-size:12px;color:var(--sub)}
.fld{width:100%;border:1px solid var(--line);border-radius:10px;padding:9px 10px;font-size:15px;font-family:inherit;background:#fff;margin-top:6px}
textarea.fld{line-height:1.6;resize:vertical}
.row2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px}.row2 .fld{margin-top:0;flex:1;min-width:110px}
.bar{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}.bar button{padding:7px 11px;font-size:14px}
.banner2{background:#fff4e6;border:1px solid #ffd8a8;border-radius:10px;padding:9px 11px;font-size:13.5px;margin-bottom:8px}
.sumbox{background:var(--soft);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:14.5px;line-height:1.6}
.sumbox .it{display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px dashed var(--line)}.sumbox .it span{flex:1}
.sumbox .it button{padding:4px 9px;font-size:13px}
#recPill{position:fixed;top:calc(52px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:40;background:#e03131;color:#fff;border-radius:99px;padding:6px 8px 6px 14px;font-size:14px;display:none;align-items:center;gap:8px;box-shadow:0 2px 10px rgba(0,0,0,.25)}
#recPill.show{display:flex}#recPill.idle{background:#343a40}#recPill button{border:0;border-radius:99px;padding:4px 10px;font-size:13px;cursor:pointer}
#tool{position:fixed;inset:0;background:#15171c;color:#fff;z-index:60;display:none;flex-direction:column}#tool.show{display:flex}
#tool .th{display:flex;align-items:center;gap:6px;padding:10px 12px;flex-wrap:wrap}#tool .th b{flex:1;font-size:18px}
#tool button{background:#2b2f38;color:#fff;border:1px solid #444a55;border-radius:10px;padding:9px 14px;font-size:16px;cursor:pointer}
#tool button.p{background:var(--main);border-color:var(--main)}
#tool input,#tool textarea,#tool select{background:#22252c;color:#fff;border:1px solid #444a55;border-radius:8px;padding:7px 9px;font-size:16px;font-family:inherit}
#tool .tb{flex:1;overflow:auto;padding:10px 14px;display:flex;flex-direction:column;align-items:center;gap:12px}
.bigt{font-size:min(30vw,46vh);font-weight:800;font-variant-numeric:tabular-nums;line-height:1}
.bign{font-size:min(16vw,30vh);font-weight:800;text-align:center;line-height:1.1;word-break:keep-all}
#tool.flash{animation:fl 0.5s 6 alternate}@keyframes fl{to{background:#c92a2a}}
.seats{display:grid;gap:8px;width:100%;max-width:1100px}.seats div{background:#2b2f38;border-radius:10px;padding:14px 4px;text-align:center;font-size:clamp(14px,2.6vw,26px);font-weight:700}
.brk{display:flex;gap:16px;overflow:auto;width:100%;align-items:stretch}.brk .rd{display:flex;flex-direction:column;justify-content:space-around;gap:10px;min-width:140px}
.brk .m{background:#2b2f38;border-radius:10px;overflow:hidden}.brk .m div{padding:8px 10px;cursor:pointer;border-bottom:1px solid #15171c;font-size:16px}
.brk .m div.w{background:var(--main)}.brk .m div.l{opacity:.4}
@media print{#tool{display:none!important}}
</style>`);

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
document.querySelector('nav button[data-p=pMail]').insertAdjacentHTML('beforebegin', '<button data-p="pNote">📝 노트</button><button data-p="pClass">🏫 학급</button>');
document.querySelector('main').insertAdjacentHTML('beforeend', `
  <section id="pNote" class="page"><div id="noteBody"></div></section>
  <section id="pClass" class="page"><div class="sub" id="clsSub"></div><div id="clsBody"></div></section>`);
document.body.insertAdjacentHTML('beforeend', `<div id="recPill"><span id="recTxt"></span><button id="recGo">보기</button><button id="recStopB" style="background:#fff;color:#c92a2a;font-weight:700">⏹ 끝</button></div><div id="tool"></div>`);
function goPage(p) {
  document.querySelectorAll('nav button').forEach(x => x.classList.toggle('on', x.dataset.p === p));
  document.querySelectorAll('.page').forEach(x => x.classList.toggle('on', x.id === p));
  scRender(p);
}
document.querySelectorAll('nav button[data-p=pNote],nav button[data-p=pClass]').forEach(b => b.onclick = () => goPage(b.dataset.p));
function scMode(sc) {
  const vis = { pNote: sc, pClass: sc, pMail: !sc, pWork: !sc };
  for (const [p, v] of Object.entries(vis)) { const b = document.querySelector(`nav button[data-p=${p}]`); if (b) b.style.display = v ? '' : 'none'; }
  const on = document.querySelector('nav button.on');
  if (on && on.style.display === 'none') document.querySelector('nav button[data-p=pChat]').click();
  if ($('pPlan').classList.contains('on') || $('pTodo').classList.contains('on')) renderPlan();
}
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
// ⚙️ 설정 창에 🏫 학교 칸
(() => {
  const anchor = [...document.querySelectorAll('#mSet h4')].find(h => /백업/.test(h.textContent));
  anchor.insertAdjacentHTML('beforebegin', `
  <h4>🏫 학교 (나이스) <small style="font-weight:400;color:var(--sub)">시간표·급식·학사일정</small></h4>
  <label>나이스 인증키 (무료)</label>
  <input type="password" id="scKey" placeholder="교육정보 개방 포털에서 받은 인증키" autocomplete="off">
  <div class="hint"><a href="https://open.neis.go.kr/portal/guide/actKeyPage.do" target="_blank" rel="noopener">open.neis.go.kr</a> 가입 → 마이페이지 → 인증키 신청(활용 목적: 개인 업무용) → 받은 키를 붙여넣기. 없어도 되지만 하루치 몇 개만 받아져요.</div>
  <label>우리 학교</label>
  <div class="row2"><input class="fld" id="scQ" placeholder="학교 이름 (예: 소담초)"><button class="g" id="scFind" style="padding:9px 12px">🔍 찾기</button></div>
  <div id="scFound"></div>
  <div class="hint" id="scNow"></div>
  <div class="row2"><input class="fld" id="scGrade" type="number" min="1" max="6" placeholder="학년" style="max-width:90px"> 학년 <input class="fld" id="scCls" placeholder="반 (예: 3 또는 바다)" style="max-width:150px"> 반</div>
  <div class="hint">나이스에 적힌 반 이름 그대로(보통 숫자). 학교를 옮기면 🔍로 새 학교만 다시 고르면 돼요. 3월마다 학년·반을 확인해 달라고 알려 드려요.</div>
  <div class="btns" style="margin-top:6px"><button class="g" id="scSave">🏫 학교 설정 저장</button></div>`);
  let pick = null;
  const fill = () => { const s = SCH(); $('scKey').value = s.key || ''; $('scGrade').value = s.grade || ''; $('scCls').value = s.cls || ''; pick = s.code ? { office: s.office, code: s.code, name: s.name } : null; $('scNow').textContent = s.code ? `지금: ${s.name}` : '아직 학교를 고르지 않았어요'; $('scFound').innerHTML = ''; };
  $('bSet').addEventListener('click', () => setTimeout(fill, 0)); fill();
  $('scFind').onclick = async () => {
    const q = $('scQ').value.trim(); if (!q) return toast('학교 이름을 넣어 주세요');
    $('scFound').innerHTML = '<div class="hint">찾는 중…</div>';
    try {
      const l = await findSchool(q, $('scKey').value.trim());
      $('scFound').innerHTML = l.length ? l.map((x, i) => `<button class="chip" data-sci="${i}" style="margin:4px 4px 0 0">${esc(x.name)} <small>${esc(x.addr.split(' ').slice(0, 2).join(' '))}</small></button>`).join('') : '<div class="hint">못 찾았어요. 이름을 줄여 보세요(예: 소담초)</div>';
      $('scFound').onclick = e => { const b = e.target.closest('[data-sci]'); if (!b) return; pick = l[+b.dataset.sci]; $('scNow').textContent = `고른 학교: ${pick.name} (저장을 눌러 주세요)`; $('scFound').querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); };
    } catch (e) { $('scFound').innerHTML = `<div class="hint">⚠️ ${esc(e.message)}</div>`; }
  };
  $('scSave').onclick = async () => {
    if (!pick) return toast('🔍로 학교를 먼저 골라 주세요');
    const s = { ...pick, key: $('scKey').value.trim(), grade: +$('scGrade').value || '', cls: $('scCls').value.trim(), ay: curAY() };
    ls.set('school', JSON.stringify(s));
    if (owner) pushProfile({ school: s }).catch(() => {});
    toast(`🏫 ${s.name} 저장! 시간표·급식·학사일정을 받아 와요`, 3500);
    await neisRefresh(true);
    if (NC.err?.length) toast('⚠️ ' + NC.err.join(' / '), 6000);
    fill();
  };
})();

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
  if (!s.code) h += `<div class="banner2">🏫 <b>⚙️ 설정 → 🏫 학교</b>에서 학교를 고르면 시간표·급식·학사일정이 저절로 와요. <button class="chip" data-open-set="1">⚙️ 열기</button></div>`;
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
function addAttByAI(a) {
  const r = roster(); if (!r.length) return ['⚠️ 출결: 학급 탭에 명렬표가 없어서 못 넣었어요 — 📋 명렬표를 먼저 넣어 주세요'];
  const k = ATT_K.includes(a.mode) ? a.mode : '결석', why = attWhyOf(a), memo = String(a.title || '').trim();
  const okD = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  // (v0.39.1) 사용자가 한 말(_said)을 먼저 믿어요 — AI가 이름·날짜를 꼬아 줘도 틀리지 않게
  const said = String(a._said || '');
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
  if (!ls.get('gkey')) { toast('먼저 ⚙️ 설정에서 AI 키를 넣어 주세요', 4000); return openSet(); }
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
  if (!ls.get('gkey')) { toast('먼저 ⚙️ 설정에서 AI 키를 넣어 주세요', 4000); return openSet(); }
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
  if (other && other.size <= 15e6) { attach = other; $('attName').textContent = `📎 ${other.name}`; $('att').classList.add('show'); }
  if (body || other) { document.querySelector('nav button[data-p=pChat]').click(); $('inp').value = (body ? body + '\n\n' : '') + '위 내용 정리해 줘.'; grow(); }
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
// ⚙️ 설정 창에 🏫⇄🏠 모드 나누기
(() => {
  const anchor = [...document.querySelectorAll('#mSet h4')].find(h => /백업/.test(h.textContent));
  anchor.insertAdjacentHTML('beforebegin', `
  <h4>🏫⇄🏠 모드 나누기</h4>
  <details id="maBox"><summary style="cursor:pointer;color:var(--main)">열어서 정하기 — 저절로 바꾸기 · 계정·캘린더 나누기</summary>
  <div class="add" style="margin-top:8px;align-items:center"><label style="margin:0;display:flex;align-items:center;gap:6px;color:var(--text);font-size:15px"><input type="checkbox" id="maOn" style="width:20px;height:20px;accent-color:var(--main)"> 시간 따라 저절로 바꾸기</label></div>
  <div class="add" style="margin-top:6px;align-items:center;font-size:14px">🏫 학교 시간 <input type="time" id="maS"> ~ <input type="time" id="maE"></div>
  <div class="hint">학교 가는 날(평일에서 나이스 학사일정의 방학·휴업일·공휴일을 뺀 날) 이 시간엔 🏫 학교, 나머지는 🏠 일상 모드예요. 위 🏫/🏠 버튼으로 손으로 바꾸면 다음 경계 시각까지 그대로예요.</div>
  <div class="hint" id="maDays"></div>
  <label style="margin-top:10px">구글 계정·폰 캘린더는 어느 모드 것인가요?</label>
  <div class="hint">고른 모드가 아닐 땐 일정·할 일 목록 아래에 접혀요(지워지지 않아요). 아침 브리핑도 이걸 보고 나눠요.</div>
  <div id="useList"></div>
  </details>`);
  $('maBox').addEventListener('toggle', () => { if ($('maBox').open) maRender(); });
  $('bSet').addEventListener('click', () => setTimeout(() => { if ($('maBox').open) maRender(); }, 0));
})();
function maRender() {
  const A = MAUTO(), u = USE(), t = today();
  $('maOn').checked = A.on; $('maS').value = A.start; $('maE').value = A.end;
  const wk = Array.from({ length: 14 }, (_, i) => addDays(t, i)).filter(d => dowOf(d) % 6);
  const offs = [...offSet()].filter(d => d >= t && dowOf(d) % 6).sort();
  $('maDays').innerHTML = `앞으로 2주: ${wk.map(d => `${+d.slice(8)}일(${WD[dowOf(d)]})${schoolDay(d) ? '🏫' : '🏠'}`).join(' ')}`
    + (offs.length ? `<br>다음 쉬는 평일: ${offs.slice(0, 6).map(d => `${+d.slice(5, 7)}/${+d.slice(8)}`).join(', ')}${offs.length > 6 ? ` 외 ${offs.length - 6}일` : ''}` : '')
    + (SCH().code ? '' : '<br>⚠️ 학교(나이스)를 고르지 않아서 방학·휴일을 몰라요 — 위 🏫 학교 칸에서 골라 주세요');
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

/* ---------- 시작 ---------- */
applyMode(); // 시간 따라 저절로(autoState)가 이제 있으니 다시
neisRefresh().then(pushSdays);
setInterval(() => { neisRefresh(); if ($('pClass').classList.contains('on') && clsTab === 'today' && document.visibilityState === 'visible' && !document.activeElement?.closest?.('#pClass')) cRender(); }, 5 * 60 * 1000);
(() => {
  const q = new URLSearchParams(location.search);
  if (q.get('shared') || q.get('rec') || q.get('note') || q.get('tab') === 'att') history.replaceState(null, '', location.pathname);
  if (q.get('shared')) takeShare();
  else if (q.get('rec')) setTimeout(scMeeting, 600);
  else if (q.get('note')) { newNote('note'); goPage('pNote'); }
  else if (q.get('tab') === 'att') setTimeout(goAtt, 600); // (v0.40.3) 딸기 「🏫 AI 비서 출결 열기」 → 🏫 학급 ✅ 출결로 바로
})();
