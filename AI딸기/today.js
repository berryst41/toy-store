// AI 딸기 — 📋 오늘 탭 (합치기 H4, 2026-12-14)
// AI 비서의 ✅ 할 일 · 📅 일정 · 📬 메일 탭을 한 화면(위 알약 3개)으로 옮겼어요.
//  · 내 할 일·일정(딸기/AI 비서 것)은 core.js Store로 보기·넣기·고치기·끝내기, 지우기는 🛡️ 꾹 허락
//  · 쿨메신저 할 일·구글 할 일은 체크만, 구글·폰 캘린더 일정은 보기만(고치기는 「딸기에게 부탁」 → 대화)
//  · 메일은 누르면 본문(ai-google mail_read) + 할 일로·요약·답장 초안(→ 대화에서 🛡️ 허락 뒤 보내기)
// 화면 번호: 9 = 📋 오늘 (10 = 🏫 학교는 school.js). agent.js의 window.AG를 같이 써요.
(() => {
  const WD = '일월화수목금토';
  const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const okTime = s => /^\d{2}:\d{2}$/.test(s || '') ? s : '';
  const uid = p => window.Store?.uid ? Store.uid(p) : p + Date.now().toString(36);
  const md2 = s => { const d = new Date(s + 'T00:00:00'); return `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`; };
  const dayLab = s => { const n = dDiff(s); return n === 0 ? `오늘 ${md2(s)}` : n === 1 ? `내일 ${md2(s)}` : n === 2 ? `모레 ${md2(s)}` : md2(s); };
  const dueLab = s => { if (!okDate(s)) return ''; const n = dDiff(s); return n < 0 ? `${-n}일 지남` : n === 0 ? '오늘까지' : n === 1 ? '내일까지' : `${md2(s)}까지`; };
  const onDay = (e, d) => e.date === d || (!!e.endDate && e.date < d && e.endDate >= d);
  const fromName = f => String(f || '').replace(/\s*<[^>]*>\s*/, '').replace(/^"|"$/g, '').trim() || String(f || '');
  const when = v => { const d = new Date(v); if (isNaN(d)) return ''; const t = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; return ymd(d) === ymd() ? t : `${d.getMonth() + 1}/${d.getDate()} ${t}`; };
  const log = t => { try { if (typeof actLog === 'function') actLog(t); } catch (e) {} };

  let TAB = 'todo', REAL = false, X = null, doneOpen = false;

  // ── 예시 (로그인 안 했을 때) ──
  const SAMPLE = () => {
    const t = ymd();
    return {
      real: false, todos: [{ id: 's1', title: '체험학습 보고서 내기', due: addD(t, 1) }, { id: 's2', title: '학부모 상담 안내문 보내기', due: t }, { id: 's3', title: '교실 화분 물 주기', due: '' }],
      events: [{ id: 's4', date: t, time: '14:30', title: '동학년 협의회' }, { id: 's5', date: addD(t, 2), time: '', title: '현장 체험학습' }],
      cool: [{ id: 's6', kind: 'todo', text: '방과후 수요 조사 회신', due: addD(t, 3), sender: '교무부' }], gtasks: [], gevents: [], pevents: [],
      mails: [{ id: 's7', from: '교육청 <a@b.c>', subject: '연수 신청 안내', snippet: '이번 달 연수 신청은 금요일까지예요.', label: '학교', unread: true, date: Date.now() - 3600e3 }],
      accounts: [{ level: 'mail_read' }],
    };
  };
  function data() {
    if (!REAL) return SAMPLE();
    const S = Store.S, x = X;
    return { real: true, loading: !x, todos: S.todos, events: S.events, cool: x?.C || [], gtasks: x?.G.tasks || [], gevents: x?.G.events || [],
      pevents: x && window.AG ? AG.phoneEvents(x) : [], mails: x?.G.mails || [], accounts: x?.G.accounts || [] };
  }

  // ── H6: 🏫⇄🏠 다른 모드 것은 아래에 접어요 (AI 비서 otherMode·foldH와 같은 기준, school.js DGMode.other) ──
  const isOther = x => !!(window.DGMode?.other && DGMode.other(x, X?.G?.accounts));
  const fold = (rows, what) => rows.length ? `<details class="td-fold"><summary>${DGMode.isSchool() ? '🏠 일상' : '🏫 학교'} ${what} ${rows.length}개 — 다른 모드라 접어 뒀어요</summary><div class="td-fold-in">${rows.join('')}</div></details>` : '';

  // ── 그리기 ──
  const grp = (t, rows, cls = '') => rows.length ? `<section class="me-sec td-sec ${cls}"><h4>${t}<small>${rows.length}</small></h4>${rows.join('')}</section>` : '';
  const tRow = (k, title, meta, { done, late, ck = true } = {}) => `<div class="td-row ${done ? 'done' : ''}" data-k="${esc(k)}">${ck ? `<button class="td-ck ${done ? 'on' : ''}" data-ck aria-label="${done ? '다시 할 일로' : '끝냄'}">${ic('check', 14, 3)}</button>` : '<span class="td-dot"></span>'}<div class="td-t"><b>${esc(title)}</b>${meta ? `<small class="${late ? 'late' : ''}">${meta}</small>` : ''}</div></div>`;

  function drawTodo(D) {
    const t = ymd(), items = [];
    for (const x of D.todos) if (x.kind !== 'remember') items.push({ k: 'own:' + x.id, title: (x.star ? '⭐ ' : '') + x.title, star: !!x.star, due: x.due || '', done: !!x.done, doneAt: x.doneAt || '', src: x.memo ? '📝 ' + esc(x.memo.replace(/\s*\n\s*/g, ' ').slice(0, 60)) : '', om: isOther(x) });
    for (const c of D.cool) if (c.kind === 'todo') items.push({ k: 'cool:' + c.id, title: c.text, due: c.due || '', done: !!c.done, src: `📨 쿨메신저${c.sender ? ' · ' + esc(c.sender) : ''}`, om: isOther({ ...c, src: 'cool' }) });
    for (const g of D.gtasks) items.push({ k: 'gt:' + g.id, title: g.title, due: g.due || '', done: false, src: `☑️ 구글${g.label ? ' · ' + esc(g.label) : ''}`, om: isOther({ ...g, src: 'g' }) });
    const others = items.filter(x => !x.done && x.om), open = items.filter(x => !x.done && !x.om), row = x => tRow(x.k, x.title, [x.due ? dueLab(x.due) + (dDiff(x.due) > 1 && !x.done ? ` · D-${dDiff(x.due)}` : '') : '', x.src].filter(Boolean).join(' · '), { done: x.done, late: x.due && x.due < t && !x.done });
    const by = (a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || (a.due || '9').localeCompare(b.due || '9') || a.title.localeCompare(b.title);
    const late = open.filter(x => x.due && x.due < t).sort(by), now = open.filter(x => x.due === t).sort(by), soon = open.filter(x => x.due > t).sort(by), none = open.filter(x => !x.due).sort(by);
    const done = items.filter(x => x.done && x.k.startsWith('own:') && (x.doneAt || t) >= addD(t, -7));
    const remember = [...D.todos.filter(x => x.kind === 'remember' && !x.done && !isOther(x)).map(x => tRow('own:' + x.id, x.title, '', { ck: true })),
      ...D.cool.filter(c => c.kind === 'remember' && !c.done && !isOther({ ...c, src: 'cool' })).map(c => tRow('cool:' + c.id, c.text, c.sender ? '📨 ' + esc(c.sender) : '📨 쿨메신저'))];
    const body = grp('⏰ 마감 지남', late.map(row), 'late') + grp('📌 오늘', now.map(row)) + grp('📅 다가오는 일', soon.map(row)) + grp('🗒️ 마감 없음', none.map(row)) + grp('💡 알아 둘 것', remember)
      + (done.length ? `<section class="me-sec td-sec"><h4>✔️ 끝낸 일 (7일)<small><button class="td-more" data-done>${doneOpen ? '접기 ▲' : `${done.length}개 펼치기 ▼`}</button></small></h4>${doneOpen ? done.map(row).join('') : ''}</section>` : '');
    const foldH = fold(others.sort(by).map(row), '할 일');
    return (body || `<div class="td-empty">${bot({ size: 70 })}<p>할 일이 하나도 없어요 🎉<br><span class="muted">위 칸에 적으면 바로 들어가요</span></p></div>`) + foldH;
  }

  function drawCal(D) {
    const t = ymd(), all = [];
    for (const e of D.events) all.push({ ...e, k: 'own:' + e.id, src: '🍓 내 일정', c: 'own' });
    for (const e of D.gevents) all.push({ ...e, k: 'g:' + e.id, src: `📅 구글${e.label ? ' · ' + esc(e.label) : ''}`, c: 'g' });
    for (const e of D.pevents) all.push({ ...e, k: 'p:' + e.id, src: `📱 ${esc(e.label || '폰')}${e.sep ? ' · 다른 사람' : ''}`, c: e.sep ? 'sep' : 'p' });
    for (const c of D.cool) if (c.kind === 'note' && okDate(c.due)) all.push({ id: c.id, date: c.due, time: okTime(c.time), title: c.text, k: 'cool:' + c.id, src: '📨 쿨메신저', c: 'cool' });
    const others = all.filter(e => isOther({ ...e, g: e.c === 'g', p: e.c === 'p' || e.c === 'sep', cool: e.c === 'cool' })), mine = all.filter(e => !others.includes(e));
    let h = '';
    for (let i = 0; i < 14; i++) {
      const d = addD(t, i), es = mine.filter(e => onDay(e, d)).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
      if (!es.length && i) continue;
      h += `<section class="me-sec td-sec ${i ? '' : 'today'}"><h4>${dayLab(d)}<small>${es.length ? es.length + '개' : ''}</small></h4>${es.length ? es.map(e => `<div class="ev-row c-${e.c}" data-k="${esc(e.k)}"><span class="ev-tm">${e.time ? esc(e.time) : '종일'}${e.end ? `<small>~${esc(e.end)}</small>` : ''}</span><div class="td-t"><b>${esc(e.title || '(제목 없음)')}</b><small>${e.src}${e.loc ? ' · 📍 ' + esc(e.loc) : ''}</small></div></div>`).join('') : '<p class="muted">오늘은 일정이 없어요</p>'}</section>`;
    }
    const oh = others.filter(e => e.date <= addD(t, 13) && (e.endDate || e.date) >= t).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')))
      .map(e => `<div class="ev-row c-${e.c}" data-k="${esc(e.k)}"><span class="ev-tm">${esc(md2(e.date > t ? e.date : t))}<small>${e.time ? esc(e.time) : '종일'}</small></span><div class="td-t"><b>${esc(e.title || '(제목 없음)')}</b><small>${e.src}</small></div></div>`);
    return h + fold(oh, '일정') + '<p class="muted td-foot">2주 안 일정이에요 · 구글·폰 캘린더에 넣거나 고치려면 누른 뒤 「딸기에게 부탁」</p>';
  }

  function drawMail(D) {
    if (D.real && !D.loading && !D.accounts.some(a => a.level !== 'calendar')) return `<div class="td-empty">${bot({ size: 70 })}<p>메일 읽기를 허락한 구글 계정이 없어요.<br><span class="muted">🙋 나 → 🛠️ 설정 → 🔗 구글 계정에서 「메일 읽기」로 연결해 주세요</span></p><button class="btn white" data-go8>🙋 나 탭으로</button></div>`;
    if (!D.mails.length) return `<div class="td-empty"><p>${D.loading ? '메일을 받아 오는 중…' : '최근 받은 메일이 없어요 📭'}</p></div>`;
    const un = D.mails.filter(m => m.unread).length;
    return `<p class="muted td-foot" style="margin-top:0">최근 메일 ${D.mails.length}통${un ? ` · 안 읽음 ${un}통` : ''}</p>` + D.mails.map(m => `<div class="ml-row ${m.unread ? 'un' : ''}" data-mid="${esc(m.id)}"><div class="ml-top"><b>${esc(fromName(m.from))}</b><small>${esc(when(m.date))}</small></div><div class="ml-s">${esc(m.subject || '(제목 없음)')}</div><div class="ml-p">${esc(String(m.snippet || '').slice(0, 90))}</div>${m.label ? `<span class="tag">${esc(m.label)}</span>` : ''}</div>`).join('');
  }

  function draw() {
    const m = main(); if (!m || curScreen !== 9) return;
    const D = data(), top = m.scrollTop;
    const note = D.real ? (D.loading ? '<div class="muted td-load">구글·폰·쿨메신저 자료를 받는 중…</div>' : '') : '<div class="muted td-load">로그인하면 내 할 일·일정·메일이 여기 모여요 · 지금은 예시예요</div>';
    m.innerHTML = note + (TAB === 'todo' ? drawTodo(D) : TAB === 'cal' ? drawCal(D) : drawMail(D)) + '<div style="height:70px"></div>';
    m.scrollTop = top;
    document.querySelectorAll('#tdPills .pill').forEach(p => p.classList.toggle('on', p.dataset.t === TAB));
  }

  // 넣기 칸 (알약을 바꿀 때만 다시 그려요 — 적는 중에 지워지지 않게)
  function drawAdd() {
    const a = $('#tdAdd'); if (!a) return;
    a.innerHTML = TAB === 'todo' ? `<div class="td-add"><input class="field" id="tdIn" placeholder="할 일 넣기 (예: 내일 보고서 내기)" autocomplete="off"><input class="field td-date" id="tdDate" type="date" aria-label="마감"><button class="round td-plus" id="tdGo" aria-label="넣기">${ic('plus')}</button></div>`
      : TAB === 'cal' ? `<div class="td-add cal"><input class="field" id="tdIn" placeholder="일정 넣기" autocomplete="off"><input class="field td-date" id="tdDate" type="date" value="${ymd()}" aria-label="날짜"><input class="field td-time" id="tdTime" type="time" aria-label="시각"><button class="round td-plus" id="tdGo" aria-label="넣기">${ic('plus')}</button></div>`
      : '';
    const go = $('#tdGo'), inp = $('#tdIn'); if (!go) return;
    go.onclick = addNew; inp.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing) addNew(); };
  }
  function addNew() {
    const inp = $('#tdIn'); let title = inp.value.trim(); if (!title) return inp.focus();
    if (!REAL) return toast('로그인하면 바로 들어가요');
    let date = $('#tdDate').value;
    const rel = title.match(/^(오늘|내일|모레)\s+/); if (rel && (!date || TAB === 'cal')) { date = addD(ymd(), { 오늘: 0, 내일: 1, 모레: 2 }[rel[1]]); title = title.slice(rel[0].length).trim() || title; }
    if (TAB === 'todo') { Store.put('todo', { id: uid('t'), title, due: okDate(date) ? date : '', done: false, made: ymd(), from: 'ddalgi' }); log(`☑️ 할 일 넣음: ${title}`); toast(`✅ 넣었어요${date ? ' · ' + dueLab(date) : ''}`); }
    else { if (!okDate(date)) return toast('날짜를 골라 주세요'); const time = okTime($('#tdTime').value); Store.put('event', { id: uid('e'), date, time, title, from: 'ddalgi' }); log(`📅 일정 넣음: ${title} (${date})`); toast(`📅 ${dayLab(date)} ${time} 넣었어요`); }
    buzz('ok'); inp.value = ''; if (TAB === 'todo') $('#tdDate').value = '';
  }

  // ── 누르기 ──
  const findOwn = (kind, id) => Store.S[kind === 'todo' ? 'todos' : 'events'].find(x => x.id === id);
  async function check(k, row) {
    const [src, id] = [k.slice(0, k.indexOf(':')), k.slice(k.indexOf(':') + 1)];
    if (!REAL) return toast('로그인하면 체크할 수 있어요');
    buzz('ok'); row?.classList.add('bye');
    try {
      if (src === 'own') { const x = findOwn('todo', id); if (!x) return; const d = !x.done; Store.put('todo', { ...x, done: d, doneAt: d ? ymd() : '' }); log(d ? `✅ 할 일 끝냄: ${x.title}` : `↩️ 할 일 다시: ${x.title}`); toast(d ? '수고했어요! 🎉' : '다시 할 일로 돌렸어요'); }
      else if (src === 'cool') { const c = X?.C.find(x => String(x.id) === id); const { error } = await sb.from('ai_cool').update({ done: true, done_src: 'app' }).eq('id', id); if (error) throw error; if (c) c.done = true; toast('✔️ 쿨메신저 할 일 끝냄'); }
      else if (src === 'gt') { await AG.runOk({ type: 'done_gtask', id }); X.G.tasks = X.G.tasks.filter(x => x.id !== id); toast('✔️ 구글 할 일 끝냄'); }
    } catch (e) { row?.classList.remove('bye'); toast('⚠️ 못 했어요: ' + (e.message || e)); }
    setTimeout(draw, 250);
  }
  function editTodo(x) {
    const el = sheet(`<div class="sh-h"><b>✏️ 할 일</b></div><input class="field" id="teT" value="${esc(x.title)}"><label class="muted">마감</label><input class="field" id="teD" type="date" value="${esc(x.due || '')}">
      <label class="muted"><input type="checkbox" id="teS" ${x.star ? 'checked' : ''}> ⭐ 중요 (맨 위로)</label><input class="field" id="teN" placeholder="메모" value="${esc((x.memo || '').replace(/\s*\n\s*/g, ' '))}">
      <div class="btns"><button class="btn white" data-e="del">🗑️ 지우기</button><button class="btn white" data-e="done">${x.done ? '↩️ 다시 하기' : '✔️ 끝냄'}</button><button class="btn berry" data-e="save">저장</button></div>`);
    el.onclick = async e => {
      const b = e.target.closest('[data-e]')?.dataset.e; if (!b) return; buzz();
      if (b === 'save') { const title = $('#teT').value.trim() || x.title, due = $('#teD').value; const n = $('#teN').value.trim(), memo = n === (x.memo || '').replace(/\s*\n\s*/g, ' ') ? x.memo || '' : n; Store.put('todo', { ...x, title, due: okDate(due) ? due : '', star: $('#teS').checked, memo }); log(`☑️ 할 일 바꿈: ${title}`); toast('저장했어요'); }
      if (b === 'done') { Store.put('todo', { ...x, done: !x.done, doneAt: x.done ? '' : ymd() }); toast(x.done ? '다시 할 일로 돌렸어요' : '수고했어요! 🎉'); }
      if (b === 'del') { $('.sh-scrim')?.remove(); if (!await guard({ title: '할 일 지우기', rows: [['할 일', x.title]], warn: '지우면 되돌릴 수 없어요.', danger: true })) return; Store.remove('todo', x.id); log(`🗑️ 할 일 지움: ${x.title}`); toast('🗑️ 지웠어요'); }
      $('.sh-scrim')?.remove();
    };
  }
  function editEvent(x) {
    const el = sheet(`<div class="sh-h"><b>📅 내 일정</b></div><input class="field" id="teT" value="${esc(x.title)}"><div class="td-add" style="padding:0"><input class="field" id="teD" type="date" value="${esc(x.date)}"><input class="field td-time" id="teM" type="time" value="${esc(x.time || '')}"></div>
      <div class="btns"><button class="btn white" data-e="del">🗑️ 지우기</button><button class="btn berry" data-e="save">저장</button></div>`);
    el.onclick = async e => {
      const b = e.target.closest('[data-e]')?.dataset.e; if (!b) return; buzz();
      if (b === 'save') { const date = $('#teD').value; if (!okDate(date)) return toast('날짜를 골라 주세요'); Store.put('event', { ...x, title: $('#teT').value.trim() || x.title, date, time: okTime($('#teM').value) }); log(`📅 일정 바꿈: ${x.title}`); toast('저장했어요'); }
      if (b === 'del') { $('.sh-scrim')?.remove(); if (!await guard({ title: '일정 지우기', rows: [['일정', `${dayLab(x.date)} ${x.time || ''} ${x.title}`]], warn: '지우면 되돌릴 수 없어요.', danger: true })) return; Store.remove('event', x.id); log(`🗑️ 일정 지움: ${x.title}`); toast('🗑️ 지웠어요'); }
      $('.sh-scrim')?.remove();
    };
  }
  function infoSheet(title, lines, ask) {
    const el = sheet(`<div class="sh-h"><b>${esc(title)}</b></div>${lines.map(l => `<p>${l}</p>`).join('')}<div class="btns"><button class="btn white" data-close="1">닫기</button>${ask ? '<button class="btn berry" data-ask>🍓 딸기에게 부탁</button>' : ''}</div>`);
    el.onclick = e => { if (e.target.closest('[data-ask]')) { $('.sh-scrim')?.remove(); toChat(ask, false); } };
  }
  async function openMail(m) {
    const acc = (X?.G.accounts || []).find(a => a.id === m.account);
    const el = sheet(`<div class="sh-h"><b>✉️ ${esc(m.subject || '(제목 없음)')}</b></div><p class="muted">${esc(m.from || '')}${m.label ? ' · ' + esc(m.label) : ''} · ${esc(when(m.date))}</p>
      <div class="ml-body" id="mlBody">${REAL ? '본문 불러오는 중…' : esc(m.snippet || '')}</div>
      ${acc?.email ? `<p class="muted"><a href="https://mail.google.com/mail/u/?authuser=${encodeURIComponent(acc.email)}#all/${encodeURIComponent(m.id)}" target="_blank" rel="noopener">지메일에서 열기 ↗</a></p>` : ''}
      <div class="btns"><button class="btn white" data-m="todo">✅ 할 일로</button><button class="btn white" data-m="sum">🤖 요약</button><button class="btn berry" data-m="reply">✍️ 답장 초안</button></div>`);
    let body = m.snippet || '';
    if (REAL) AG.gcall('mail_read', { account: m.account, id: m.id }).then(d => { body = d.text || body; const b = $('#mlBody'); if (b) b.textContent = d.text || '(본문 없음)'; }, e => { const b = $('#mlBody'); if (b) b.textContent = '⚠️ ' + e.message + '\n\n' + (m.snippet || ''); });
    el.onclick = e => {
      const k = e.target.closest('[data-m]')?.dataset.m; if (!k) return; buzz();
      if (!REAL) return toast('로그인하면 할 수 있어요');
      $('.sh-scrim')?.remove();
      if (k === 'todo') { const title = String(m.subject || '메일 확인').slice(0, 60); Store.put('todo', { id: uid('t'), title, due: '', done: false, made: ymd(), from: 'ddalgi' }); log(`☑️ 할 일 넣음: ${title}`); toast('✅ 할 일에 넣었어요'); return; }
      const q = k === 'sum' ? '이 메일을 짧게 요약해 줘. 내가 할 일·마감이 있으면 따로 뽑아 주고, 일정이 있으면 캘린더에 넣을지 물어봐 줘.'
        : `이 메일에 보낼 답장 초안을 써 줘. 받는 사람은 보낸 사람 주소, 보내는 계정은 "${m.label || ''}". 초안을 보여 주고 send_mail로 [허락] 카드를 만들어 줘.`;
      toChat(`${q}\n\n[메일] 계정: ${m.label || ''} / 보낸 사람: ${m.from} / 제목: ${m.subject}\n${String(body).slice(0, 4000)}`, true, `${k === 'sum' ? '🤖 이 메일 요약해 줘' : '✍️ 이 메일 답장 초안 써 줘'}<br><span class="muted">✉️ ${esc(m.subject || '')}</span>`);
    };
  }
  // 대화 화면으로 넘어가 딸기에게 말하기 (send=false면 입력칸에만 넣어 둬요)
  function toChat(text, send, shown) {
    const tok = chatFrame(); // v0.27.2: 지금 대화가 있으면 그 아래로 이어서
    if (send) { add('me', shown || esc(text)); (window.agentReply || aiReply)(tok, text); }
    else { const m = $('#msg'); if (m) { m.value = text; m.dispatchEvent(new Event('input')); m.focus(); } }
  }

  function onTap(e) {
    if (e.target.closest('[data-go8]')) { buzz(); return show(8); }
    if (e.target.closest('[data-done]')) { doneOpen = !doneOpen; return draw(); }
    const mr = e.target.closest('.ml-row'); if (mr) { const m = data().mails.find(x => String(x.id) === mr.dataset.mid); if (m) { buzz(); openMail(m); } return; }
    const r = e.target.closest('[data-k]'); if (!r) return;
    const k = r.dataset.k, src = k.slice(0, k.indexOf(':')), id = k.slice(k.indexOf(':') + 1);
    if (e.target.closest('[data-ck]')) return check(k, r);
    buzz();
    if (!REAL) return toast('로그인하면 누르고 고칠 수 있어요');
    const D = data();
    if (TAB === 'todo') {
      if (src === 'own') { const x = findOwn('todo', id); if (x) editTodo(x); return; }
      if (src === 'cool') { const c = D.cool.find(x => String(x.id) === id); if (c) infoSheet('📨 쿨메신저', [esc(c.text), `<span class="muted">${c.sender ? esc(c.sender) + ' · ' : ''}${c.due ? dueLab(c.due) : '마감 없음'}</span>`], `쿨메신저 「${c.text.slice(0, 40)}」 `); return; }
      if (src === 'gt') { const g = D.gtasks.find(x => x.id === id); if (g) infoSheet('☑️ 구글 할 일', [esc(g.title), `<span class="muted">${esc(g.label || '')}${g.due ? ' · ' + dueLab(g.due) : ''}</span>`], `구글 할 일 「${g.title}」 `); return; }
    } else {
      if (src === 'own') { const x = findOwn('event', id); if (x) editEvent(x); return; }
      const all = [...D.gevents.map(x => ({ ...x, k: 'g:' + x.id, w: '구글 ' + (x.label || '') })), ...D.pevents.map(x => ({ ...x, k: 'p:' + x.id, w: '폰 ' + (x.label || '') })), ...D.cool.filter(c => c.kind === 'note').map(c => ({ id: c.id, k: 'cool:' + c.id, date: c.due, time: c.time, title: c.text, w: '쿨메신저' }))];
      const x = all.find(y => y.k === k); if (!x) return;
      infoSheet('📅 ' + (x.title || '일정'), [`${dayLab(x.date)} ${x.time ? esc(x.time) + (x.end ? '~' + esc(x.end) : '') : '하루 종일'}`, ...(x.loc ? ['📍 ' + esc(x.loc)] : []), `<span class="muted">${esc(x.w)} 캘린더${x.rec ? ' · 반복 일정' : ''}</span>`],
        src === 'cool' ? '' : `${x.w} 캘린더의 「${x.title}」 일정(${x.date} ${x.time || '종일'}) `);
    }
  }

  window.addEventListener('dgmode', () => { if (curScreen === 9) draw(); });

  SCREENS[9] = { name: '📋 오늘', async run(tok, opt = {}) {
    if (opt.tab) TAB = opt.tab;
    frame({
      head: `<header class="head page"><span class="round ghost"></span><b>📋 오늘</b><button class="round" id="tdRe" aria-label="새로 받기">↻</button></header>`,
      between: `<div class="pills" id="tdPills">${[['todo', '✅ 할 일'], ['cal', '📅 일정'], ['mail', '📬 메일']].map(([t, l]) => `<button class="pill ${t === TAB ? 'on' : ''}" data-t="${t}">${l}</button>`).join('')}</div><div id="tdAdd"></div>`,
      foot: `<div class="foot">${tabs(1)}</div>`, rec: false,
    });
    REAL = !DEMO && await whoAmI(); if (tok !== token) return;
    if (REAL) { await Store.loaded; Store.start(); }
    drawAdd(); draw();
    $('#tdPills').onclick = e => { const p = e.target.closest('.pill'); if (!p || p.dataset.t === TAB) return; buzz(); TAB = p.dataset.t; drawAdd(); main().scrollTop = 0; draw(); };
    main().onclick = onTap;
    const load = async force => { if (!REAL || !window.AG) return; try { X = await AG.ctx(force); } catch (e) { X = X || { G: { accounts: [], events: [], mails: [], tasks: [] }, P: [], C: [] }; } if (tok === token) draw(); };
    $('#tdRe').onclick = async () => { buzz(); toast('새로 받는 중…'); const b = $('#tdRe'); b.classList.add('spin'); if (REAL) await Store.pull().catch(() => {}); await load(true); b.classList.remove('spin'); };
    if (REAL) {
      const off = Store.on(() => { if (tok !== token) return off(); draw(); });
      load(false);
    }
    if (DEMO) { for (const t of ['cal', 'mail']) { await sleep(1800); if (tok !== token) return; $(`#tdPills [data-t="${t}"]`).click(); } }
  } };

  // 🏫 학교 탭(화면 10)은 H5부터 school.js가 만들어요. 여기선 자리만 잡아 둬요(school.js가 덮어써요).
  SCREENS[10] ||= { name: '🏫 학교', async run() { frame({ head: `<header class="head page"><span class="round ghost"></span><b>🏫 학교</b><span class="round ghost"></span></header>`, foot: `<div class="foot">${tabs(2)}</div>`, rec: false }); main().innerHTML = '<p class="muted" style="text-align:center;margin-top:40px">학교 탭을 불러오지 못했어요. 새로 고침해 주세요.</p>'; } };

  // 만드는 사람용 단추 줄에도 (?dev=1)
  const c = document.getElementById('ctl');
  if (c) { const all = c.querySelector('[data-n="all"]'); for (const n of [9, 10]) all?.insertAdjacentHTML('beforebegin', `<button data-n="${n}">${n}. ${SCREENS[n].name}</button>`); }
})();
