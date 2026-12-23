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

document.head.insertAdjacentHTML('beforeend', `<style>
.stugrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;margin-top:8px}
.stugrid button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:10px 6px;font-size:14.5px;cursor:pointer;text-align:center;font-family:inherit;color:var(--text)}
.stugrid button.ok{background:#d3f9d8;border-color:#69db7c;font-weight:700}.stugrid button.ok::after{content:' ✓';color:#2b8a3e}
.pbar{height:8px;background:var(--line);border-radius:9px;overflow:hidden;margin-top:6px}.pbar i{display:block;height:100%;background:var(--main);border-radius:9px}
.pbar.warn i{background:#e03131}
.money{font-variant-numeric:tabular-nums}
.erow{display:flex;align-items:center;gap:5px;padding:7px 0;border-bottom:1px solid var(--line);flex-wrap:wrap}.erow .nm{min-width:80px;font-weight:600;font-size:14px}
.erow .chip{padding:4px 9px;font-size:13px}.erow input{border:1px solid var(--line);border-radius:8px;padding:5px 7px;font-size:13.5px;font-family:inherit}
.prt td,.prt th{font-size:13px}.prt tr.done td{color:var(--sub);text-decoration:line-through}.prt tr.next td{background:#fff4d6}
.pw{font-family:ui-monospace,Consolas,monospace;letter-spacing:.5px}
</style>`);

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
