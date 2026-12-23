// H5: AI 비서의 school.js + class.js → AI딸기/school.js 로 옮겨 붙이기 (한 번에 다시 만들 수 있게)
// 쓰는 법(toy-store 폴더에서): node AI딸기/tools/build-school.js
//  · 두 파일은 다시 짜지 않고 그대로 가져와요. 딸기 쪽 이름과 부딪히지 않게 하나의 (() => { … })() 안에 넣어요.
//  · AI 비서 화면에만 있던 이름(S, put, $, gemini …)은 school-bridge.js(다리)가 딸기 것으로 이어 줘요.
//  · 모양(CSS)은 모두 #scRoot 안으로 가두고, 하얀 바탕은 딸기 카드 색(다크 모드)으로 바꿔요.
//  · 고칠 곳은 아래 PATCH에 "찾을 글 → 바꿀 글"로 적어요. 찾을 글이 없으면 멈춰요(AI 비서가 바뀐 것).
// ⚠️ AI딸기/school.js 를 손으로 고치지 말고 여기(또는 school-bridge.js / school-tab.js)를 고친 뒤 다시 만들어요.
// 📦 v0.36.3부터 원본은 AI딸기/tools/src/ 의 사본(AI 비서 v0.40.x에서 복사)을 읽어요. AI 비서 폴더가 없어도 다시 만들 수 있어요.
//    도구(lib: supabase·xlsx·jszip)도 AI딸기/lib/ 에 있어요.
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r\n/g, '\n');
const SRC = 'AI딸기/tools/src/';
let school = rd(SRC + 'school.js'), klass = rd(SRC + 'class.js');
const aiHtml = rd(SRC + 'index.html');
const bridge = rd('AI딸기/tools/school-bridge.js'), tab = rd('AI딸기/tools/school-tab.js'), kyomu = rd('AI딸기/tools/kyomu.js');
// 📂 파일에서 넣기(엑셀·한글 읽기) — 도구는 딸기 폴더의 lib/ (filein.js 원래 경로 그대로)
const filein = rd(SRC + 'filein.js');

function patch(src, name, pairs) {
  for (const [a, b] of pairs) {
    if (typeof a === 'string') { if (!src.includes(a)) throw new Error(`[${name}] 못 찾음: ${a.slice(0, 80)}`); src = src.replace(a, () => b); }
    else { if (!a.test(src)) throw new Error(`[${name}] 못 찾음: ${a}`); src = src.replace(a, (...m) => typeof b === 'function' ? b(...m) : b); }
  }
  return src;
}
const between = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i + a.length); if (i < 0 || j < 0) throw new Error('구간 못 찾음: ' + a.slice(0, 40)); return [i, j]; };
const cut = (src, a, b, rep = '') => { const [i, j] = between(src, a, b); return src.slice(0, i) + rep + src.slice(j); };

// ── CSS 가두기 ──
// 몸 전체에 뜨는 것(#tool 교실 도구 화면, #recPill 녹음 알약)은 그대로, 나머지는 #scRoot 안에서만
const GLOBAL = /^(#tool|#recPill|\.bigt|\.bign|\.seats|\.brk|@keyframes)/;
function scopeCss(css) {
  css = css.replace(/\/\*[\s\S]*?\*\//g, '');
  let out = '', i = 0;
  const pre = sel => sel.split(',').map(s => s.trim()).filter(Boolean).map(s => GLOBAL.test(s) ? s : '#scRoot ' + s).join(',');
  while (i < css.length) {
    const o = css.indexOf('{', i); if (o < 0) break;
    const head = css.slice(i, o).trim();
    if (head.startsWith('@media') || head.startsWith('@supports')) {
      let d = 1, j = o + 1; while (j < css.length && d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; }
      if (/print/.test(head)) out += head + '{' + css.slice(o + 1, j - 1) + '}';
      else out += head + '{' + scopeCss(css.slice(o + 1, j - 1)) + '}';
      i = j; continue;
    }
    if (head.startsWith('@keyframes')) { let d = 1, j = o + 1; while (j < css.length && d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; } out += css.slice(i, j); i = j; continue; }
    const c = css.indexOf('}', o); out += pre(head) + '{' + css.slice(o + 1, c) + '}\n'; i = c + 1;
  }
  return out;
}
// 하얀 바탕·검은 글자를 딸기 색 이름표로 (밝은 모드는 그대로 하얗고, 다크 모드에선 어두워져요)
const darkOk = css => css.replace(/background:#fff(?![\w])/g, 'background:var(--card)').replace(/background:#fafcff/g, 'background:var(--mini)').replace(/background:#f8f9fa/g, 'background:var(--mini)').replace(/color:#222(?![\w])/g, 'color:var(--text)');
const styleOf = src => { const m = src.match(/document\.head\.insertAdjacentHTML\('beforeend', `<style>([\s\S]*?)<\/style>`\);/); if (!m) throw new Error('style 못 찾음'); return m; };

// AI 비서 기본 모양 중 학교·학급 화면이 기대는 것만 (대화·머리·탭·창 같은 건 빼요)
const aiCss = aiHtml.match(/<style>([\s\S]*?)<\/style>/)[1].replace(/\/\*[\s\S]*?\*\//g, '');
const SKIP = /^(:root|html|body|\*|header|nav|main|\.page|#pChat|#bBriefPop|#mBrief|\.popbrief|#msgs|\.m[.\s:{,]|\.m$|\.mrow|\.mt|\.modal|\.sheet|\.toast|#bMode|\.pill|\.quick|\.inbar|\.ib|\.att[.\s{]|\.att$|\.typing|\.oldbtn|\.daysep|\.roomtag|\.welcome|\.nexts|\.ask|\.act|\.chk|\.rt|\.mail|\.mgrp|\.task|\.ga|\.tdedit|\[data-td-edit\])/;
function pickAi(css) {
  let out = '', i = 0;
  while (i < css.length) {
    const o = css.indexOf('{', i); if (o < 0) break;
    const head = css.slice(i, o).trim();
    if (head.startsWith('@')) { let d = 1, j = o + 1; while (j < css.length && d) { if (css[j] === '{') d++; else if (css[j] === '}') d--; j++; } i = j; continue; } // 넓은 화면·폰 크기 규칙은 딸기 것으로
    const c = css.indexOf('}', o);
    const keep = head.split(',').map(s => s.trim()).filter(s => !SKIP.test(s));
    if (keep.length) out += keep.join(',') + '{' + css.slice(o + 1, c) + '}\n';
    i = c + 1;
  }
  return out;
}
const baseCss = darkOk(scopeCss(pickAi(aiCss)));

// ── school.js 고치기 ──
const sSty = styleOf(school); school = school.replace(sSty[0], '');
school = patch(school, 'school', [
  // 탭·페이지는 딸기 「🏫 학교」 화면이 만들어요(SC_ROOT, school-bridge.js) — 몸에 뜨는 녹음 알약·교실 도구 화면만 붙여요
  [/document\.querySelector\('nav button\[data-p=pMail\]'\)[^\n]*\n/, ''],
  [/document\.querySelector\('main'\)\.insertAdjacentHTML\('beforeend', `[\s\S]*?`\);\n/, ''],
  [/function goPage\(p\) \{[\s\S]*?\n\}\n/, 'function goPage(p) { scGo(p); } // 딸기: 🏫 학교 화면으로 (school-tab.js)\n'],
  [/document\.querySelectorAll\('nav button\[data-p=pNote\],nav button\[data-p=pClass\]'\)[^\n]*\n/, ''],
  [/function scMode\(sc\) \{[\s\S]*?\n\}\n/, 'function scMode(sc) { /* 딸기는 🏫 학교 탭이 늘 있어요 */ }\n'],
  // 📤 공유로 받은 짧은 글·사진·PDF → 딸기 대화창으로 (H6, school-bridge.js scToChat)
  ["if (other && other.size <= 15e6) { attach = other; $('attName').textContent = `📎 ${other.name}`; $('att').classList.add('show'); }\n", ''],
  ["if (body || other) { document.querySelector('nav button[data-p=pChat]').click(); $('inp').value = (body ? body + '\\n\\n' : '') + '위 내용 정리해 줘.'; grow(); }", "if (body || other) scToChat((body ? body + '\\n\\n' : '') + (body ? '위 내용 정리해 줘.' : ''), other && other.size <= 20e6 ? other : null);"],
  // 시작할 때 주소 처리(?shared·?rec·?note·?tab=att): 딸기 첫 화면(DOMContentLoaded의 show)이 그려진 뒤에 해요 — 안 그러면 서로 화면을 덮어써요
  ["  if (q.get('shared') || q.get('rec') || q.get('note') || q.get('tab') === 'att') history.replaceState(null, '', location.pathname);\n  if (q.get('shared')) takeShare();\n  else if (q.get('rec')) setTimeout(scMeeting, 600);\n  else if (q.get('note')) { newNote('note'); goPage('pNote'); }\n  else if (q.get('tab') === 'att') setTimeout(goAtt, 600);",
   "  if (q.get('shared') || q.get('rec') || q.get('note') || q.get('tab') === 'att') history.replaceState(null, '', location.pathname + (q.get('shared') ? '?s=1' : '?s=10'));\n  const go = () => setTimeout(() => {\n  if (q.get('shared')) takeShare();\n  else if (q.get('rec')) scMeeting();\n  else if (q.get('note')) { newNote('note'); goPage('pNote'); }\n  else if (q.get('tab') === 'att') goAtt();\n  }, 900);\n  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();"],
]);
// (v0.28.4, 폰에서 school.js에 바로 고쳤던 것 → 여기로 옮김 2026-12-23) 「교외」만 말해도 교외체험학습(출석인정)
school = patch(school, 'school-gyo', [
  ['function addAttByAI(a) {\n', [
    '// (v0.28.4) 선생님들은 "교외"만 말해도 교외체험학습이에요 — "28일 민수 교외" → 교외체험학습(출석인정)',
    "const attGyo = x => String(x || '').replace(/교외(?!\\s*체험)(\\s*학습)?/g, '교외체험학습');",
    'function addAttByAI(a0) {',
    '  const a = { ...a0, title: attGyo(a0.title), text: attGyo(a0.text) };',
    "  if (/체험/.test(a.title) && !/인정|체험|대회|경조|학교장|공결|현장/.test(a.text)) a.text = '출석인정'; // AI가 사유를 '기타'로 줘도 체험학습은 출석인정",
    ''].join('\n')],
  ["  const said = String(a._said || '');\n", '  const said = attGyo(a._said);\n'],
]);
// ⚙️ 설정 창에 붙이던 🏫 학교 칸 → 딸기 🙋 나 → 🛠️ 설정 「🏫 학교 (나이스)」가 대신해요
school = cut(school, '// ⚙️ 설정 창에 🏫 학교 칸\n(() => {', '\n/* ---------- 🏫 학급 탭', '');
// ⚙️ 설정 창에 붙이던 🏫⇄🏠 모드 나누기 → 딸기 설정 쪽지(school-tab.js)가 같은 칸을 그려요
school = cut(school, '// ⚙️ 설정 창에 🏫⇄🏠 모드 나누기\n(() => {', 'function maRender() {', '');
school = patch(school, 'school-ma', [
  ["$('useList').addEventListener('change', e => {", "function maWire() { // 딸기: 쪽지가 열릴 때마다 이어 줘요\n$('useList').addEventListener('change', e => {"],
  ['위 🏫 학교 칸에서 골라 주세요', '🙋 나 → 🛠️ 설정 → 🏫 학교에서 골라 주세요'],
  ['🏫 <b>⚙️ 설정 → 🏫 학교</b>에서', '🏫 <b>🙋 나 → 🛠️ 설정 → 🏫 학교</b>에서'],
  [/먼저 ⚙️ 설정에서 AI 키를 넣어 주세요/g, '먼저 🙋 나 → 🤖 AI에서 무료 제미나이 키를 넣어 주세요'],
  [/(maSave\(\{ modeAuto: \{ on: \$\('maOn'\)\.checked, start: s, end: e \} \}\);[^\n]*\n\}\);\n)/, (m, g) => g + '}\n'],
]);

// ── class.js 고치기 ──
const cSty = styleOf(klass); klass = klass.replace(cSty[0], '');

// ── AI 비서 index.html에서 빌려 오는 작은 도구 (워드 파일 만들기·마크다운·링크) ──
const grab = (a, b) => { const [i, j] = between(aiHtml, a, b); return aiHtml.slice(i, j); };
const docx = grab('/* ---------- 📄 워드 파일로 받기', 'const briefCfg = ');
const linkify = grab('const linkify = s => s', 'function md(src) {');
const md = grab('function md(src) {', 'const toB64 = ');

const css = baseCss + darkOk(scopeCss(sSty[1])) + darkOk(scopeCss(cSty[1]));
const ver = (school.match(/\(v0\.\d+[^)]*\)/) || [''])[0];
const out = `// ⚠️ 만든 파일이에요 — 손으로 고치지 말고 AI딸기/tools/ 의 build-school.js · school-bridge.js · school-tab.js · kyomu.js 를 고친 뒤
//    toy-store 폴더에서 \`node AI딸기/tools/build-school.js\` 로 다시 만들어요. (만든 날 ${new Date().toISOString().slice(0, 10)})
// 🏫 AI 딸기 「학교」 탭 = AI 비서 school.js + class.js 를 그대로 옮겨 붙인 것 (H5)
(() => {
document.head.insertAdjacentHTML('beforeend', \`<style id="scCss">${css.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')}</style>\`);

/* ===================== 다리 (tools/school-bridge.js) ===================== */
${bridge}
/* ---------- AI 비서에서 빌려 온 작은 도구 ---------- */
${linkify}
${md}
${docx}
/* ===================== AI 비서 filein.js (📂 파일에서 넣기) ===================== */
${filein}
/* ===================== AI 비서 school.js ===================== */
${school}
/* ===================== AI 비서 class.js ===================== */
${klass}
/* ===================== 📒 교무수첩 (tools/kyomu.js) ===================== */
${kyomu}
/* ===================== 딸기에 붙이기 (tools/school-tab.js) ===================== */
${tab}
})();
`;
fs.writeFileSync(path.join(ROOT, 'AI딸기/school.js'), out);
console.log('AI딸기/school.js 만들었어요:', (out.length / 1024).toFixed(0) + 'KB', ver);
