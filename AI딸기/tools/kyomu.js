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
function kyWeek() {
  const fri = addDays(kyMon, 4), t = today();
  let h = `<div class="calhead"><button data-kyw="-1">‹</button><b style="font-size:15px">${mdOf(kyMon)} ~ ${mdOf(fri)}</b><button data-kyw="0" style="font-size:13px">이번 주</button><button data-kyw="1">›</button></div>`;
  if (kyPend) h += kyPendHTML();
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
        + `<textarea class="kyn" data-kn="${d}:${p}" rows="2" placeholder="${esc(pv ? `지난 차시 ${mdOf(pv.d)}: ${pv.t}` : sj ? '수업 메모' : '')}">${esc(o.n?.[p] || '')}</textarea>${pg[p] ? kyPgHTML(pg[p], d, p) : ''}</div>`;
    }
    h += '</div>';
  }
  h += '</div>';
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
    const lines = out ? [] : tt.map((s, p) => s || o.n?.[p] ? `<div class="kyml"><b>${p + 1}</b> ${esc(s || '')}</div>${o.n?.[p] ? `<div class="kymm" title="${esc(o.n[p])}">${esc(o.n[p].replace(/\s*\n\s*/g, ' '))}</div>` : ''}` : '').filter(Boolean);
    h += `<div class="kymc${out ? ' out' : ''}${d === t ? ' now' : ''}${off ? ' off' : ''}" data-kyd="${d}"><div class="kymd">${+d.slice(8)}${off && !out && offName(d) ? ` <small>${esc(offName(d))}</small>` : ''}</div>${lines.join('')}</div>`;
  }
  return h + '</div>';
}
function cKyTT() { return kyTabs() + (kyView === 'month' ? kyMonthHTML() : kyView === 'base' ? cTT() : kyWeek()); }
CFN.tt = cKyTT;

// ☀️ 오늘 화면 시간표에도 수업 메모를 같이 (school.js ttTable 바꾸기)
ttTable = d => {
  const tt = ttFor(d), ps = ttCfg().periods, np = d === today() ? nowPeriod() : -1, o = LSN(d) || {};
  if (!tt.some(Boolean)) return '<div class="box"><div class="none">시간표가 없어요 — 📚 시간표에서 넣거나 나이스에서 받아요</div></div>';
  return `<table class="tt" style="border-radius:12px;overflow:hidden"><tbody>${tt.map((x, i) => `<tr class="${i === np ? 'now' : ''}"><th style="width:64px">${i + 1}교시</th><td style="font-weight:600;text-align:left">${esc(x || '-')}${o.n?.[i] ? `<div style="font-weight:400;font-size:12.5px;color:var(--sub);white-space:pre-wrap">${esc(o.n[i])}</div>` : ''}</td><td style="width:100px;color:var(--sub);font-size:12px">${esc(ps[i] || '')}</td></tr>`).join('')}</tbody></table>`;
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
    t.placeholder = pv ? `지난 차시 ${mdOf(pv.d)}: ${pv.t}` : sj ? '수업 메모' : '';
  });
}
const kyT = {};
$('pClass').addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.kn) {
    t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px';
    clearTimeout(kyT[t.dataset.kn]);
    kyT[t.dataset.kn] = setTimeout(() => { const [d, p] = t.dataset.kn.split(':'); kySetMemo(d, +p, t.value.trim()); kyHints(); }, 700);
  }
});
$('pClass').addEventListener('change', e => {
  const t = e.target;
  if (t.dataset.kn) { clearTimeout(kyT[t.dataset.kn]); const [d, p] = t.dataset.kn.split(':'); kySetMemo(d, +p, t.value.trim()); kyHints(); t.classList.add('saved'); setTimeout(() => t.classList.remove('saved'), 900); }
  else if (t.dataset.ks) { const [d, p] = t.dataset.ks.split(':'); kySetSubj(d, +p, t.value.trim()); cRender(); }
  else if (t.id === 'kyImpF' && t.files?.[0]) { const f = t.files[0]; t.value = ''; kyImpFile(f); }
  else if (t.id === 'kyImpSubj' && kyImp) { kyImp.subj = t.value.trim(); cRender(); }
  else if (t.id === 'kyFile' && t.files?.[0]) { const f = t.files[0]; t.value = ''; kyReadPlan(f); }
});
// 메모 칸 높이를 글에 맞춰요
{
  const _after = window.cAfter;
  window.cAfter = tab => { _after?.(tab); if (tab === 'tt') SC_ROOT.querySelectorAll('textarea.kyn').forEach(t => { if (t.value) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; } }); };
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
#scRoot textarea.kyn{width:100%;box-sizing:border-box;border:1px solid transparent;background:var(--mini,#f8f9fa);border-radius:8px;padding:5px 7px;margin-top:3px;font:inherit;font-size:13.5px;resize:none;overflow:hidden;color:var(--text);min-height:54px;line-height:1.5}
#scRoot textarea.kyn:focus{border-color:var(--main,#4dabf7);outline:0}
#scRoot textarea.kyn::placeholder{color:var(--sub);opacity:.55}
#scRoot textarea.kyn.saved{border-color:#40c057}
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
