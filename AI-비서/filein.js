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
