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
