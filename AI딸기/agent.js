// AI 딸기 — 💬 말로 일 시키기 (합치기 H3, 2026-12-14)
// AI 비서의 "일 시키기"를 딸기로 옮겼어요. 무료 제미나이에게 오늘 자료를 주고, 대답(reply) + 할 일(actions) + 이어서 누를 말(next)을 받아요.
//  · 바로 하는 것: 일정·할 일·기억 넣기/고치기/끝내기, 쿨메신저 할 일 끝내기, 아침 브리핑 시각, 반복 알림(⏰)
//  · 🛡️ 허락(1초 꾹)한 뒤 하는 것: 지우기, 구글 캘린더 넣기/지우기, 메일 보내기, 폰 캘린더 넣기/고치기/지우기, 구글 할 일·시트·새 문서, 👀 지켜보기, AI가 먼저 권한 일(propose)
//  · 찾아보기: 드라이브 찾기·파일 읽기·유튜브 찾기 → 결과를 한 번 더 AI에게 보내 대답
//  · ❌ 예약·예매·버스표는 하지 않아요(사용자 결정 2026-12-14).
// 자료는 core.js Store(이 기기 + ai_items)와 서버(ai-google context, ai_phone_cal, ai_cool, ai_profile)에서 읽어요. 서버 자리는 AI 비서와 같아요.
(() => {
  const okDate = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '');
  const okTime = s => /^\d{2}:\d{2}$/.test(s || '') ? s : '';
  const okUrl = u => /^https?:\/\/\S+$/i.test(String(u || '').trim());
  const WD = '일월화수목금토';
  const today = () => ymd();
  const dl = s => { if (!okDate(s)) return ''; const d = new Date(s + 'T00:00:00'), t = today(); const b = `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`; return s === t ? `오늘 ${b}` : s === addD(t, 1) ? `내일 ${b}` : b; };
  const uid = p => (window.Store?.uid || (q => q + Date.now().toString(36)))(p);
  const LEVEL_TXT = { calendar: '📅 캘린더만', mail_read: '📬 캘린더+메일 읽기', mail_send: '✉️ 캘린더+메일 읽기·보내기' };

  async function gcall(action, extra = {}) {
    const { data, error } = await sb.functions.invoke('ai-google', { body: { action, ...extra } });
    if (error) { let m = error.message; try { const j = await error.context.json(); m = j.error || m; } catch (e) {} throw new Error(m); }
    if (data?.error) throw new Error(data.error);
    return data;
  }

  // ── 자료 모으기 (3분 동안은 다시 안 받아요) ──
  let X = null, X_AT = 0;
  async function ctx(force) {
    if (X && !force && Date.now() - X_AT < 180000) return X;
    const t = today();
    await window.Store?.loaded; if (user && window.Store) { Store.start(); await Store.pull().catch(() => {}); }
    const [g, phone, cool, prof] = await Promise.all([
      Promise.race([gcall('context', { from: addD(t, -1), to: addD(t, 30), max: 20 }), sleep(15000).then(() => null)]).catch(() => null),
      sb.from('ai_phone_cal').select('device,name,calendars,events,write_cal,synced_at').order('synced_at', { ascending: false }).then(r => r.data || [], () => []),
      sb.from('ai_cool').select('id,kind,text,due,time,sender,done,gone').eq('gone', false).then(r => r.data || [], () => []),
      sb.from('ai_profile').select('me,settings').maybeSingle().then(r => r.data || {}, () => ({})),
    ]);
    X = { G: { accounts: g?.accounts || [], events: g?.events || [], mails: g?.mails || [], tasks: g?.tasks || [] }, P: phone, C: cool, me: prof.me || '', st: prof.settings || {} };
    X_AT = Date.now(); return X;
  }
  const S = () => window.Store?.S || { events: [], todos: [], memos: [] };

  // ── 폰 캘린더 (AI 비서와 같은 규칙: 구글로 이미 읽는 캘린더·같은 일정은 빼요) ──
  const sepCal = cal => { try { return JSON.parse(localStorage.getItem('ai.use') || '{}')['p:' + cal] === 'sep'; } catch (e) { return false; } }; // AI 비서 ⚙️ '다른 사람 것'
  function phoneEvents(x = X) {
    const gm = new Set(x.G.accounts.map(a => String(a.email).toLowerCase())), key = e => `${e.date}|${e.time || ''}|${String(e.title || '').trim()}`;
    const seen = new Set([...S().events, ...x.G.events].map(key)), out = [];
    for (const r of x.P) {
      const cals = new Map((r.calendars || []).map(c => [String(c.id), c]));
      for (const e of r.events || []) {
        const c = cals.get(String(e.cal)) || {};
        if (c.visible === false || (c.type === 'com.google' && gm.has(String(c.account || '').toLowerCase()))) continue;
        const k = key(e); if (seen.has(k)) continue; seen.add(k);
        out.push({ id: `p_${e.id}`, date: e.date, time: e.time || '', end: e.end || '', endDate: e.end_date || '', title: e.title, loc: e.loc || '', label: c.name || '폰 캘린더', rec: !!e.rec, cal: String(e.cal), device: r.device, sep: sepCal(String(e.cal)) });
      }
    }
    return out;
  }
  const phoneCals = () => (X.P[0]?.calendars || []).filter(c => c.can_write !== false && c.visible !== false).map(c => ({ ...c, id: String(c.id) }));
  const phoneDefault = () => { const cs = phoneCals(); return cs.find(c => c.id === String(X.P[0]?.write_cal || '')) || cs.find(c => c.name === '공유용') || cs[0] || null; };
  const phoneCalOf = k => { const cs = phoneCals(), q = String(k || '').trim().toLowerCase(); return (q && (cs.find(c => c.id === q) || cs.find(c => c.name.toLowerCase() === q) || cs.find(c => c.name.toLowerCase().includes(q)))) || phoneDefault(); };
  const phoneEv = id => phoneEvents().find(e => e.id === id);
  const aName = a => a ? (a.label || String(a.email).split('@')[0]) : '?';
  function acctOf(k, need) {
    const ok = a => !need || (need === 'mail_send' ? a.level === 'mail_send' : !!a.caps?.[need]);
    const q = String(k || '').trim().toLowerCase(), list = X.G.accounts.filter(ok);
    return (q && list.find(a => a.id === k || String(a.email).toLowerCase() === q || (a.label || '').toLowerCase() === q)) || list.find(a => a.is_default) || list[0] || null;
  }
  const onDay = (e, d) => e.date === d || (!!e.endDate && e.date < d && e.endDate >= d);

  // ── AI에게 주는 말 ──
  const TYPES = ['add_event', 'delete_event', 'add_todo', 'update_todo', 'done_todo', 'delete_todo', 'add_memo', 'update_memo', 'delete_memo',
    'add_gcal_event', 'delete_gcal_event', 'send_mail', 'add_phone_event', 'update_phone_event', 'delete_phone_event',
    'done_cool', 'set_brief', 'add_routine', 'add_att', 'watch_site', 'find_drive', 'read_drive', 'find_youtube', 'add_gtask', 'done_gtask', 'append_sheet', 'make_doc'];
  const SCHEMA = { type: 'OBJECT', properties: {
    reply: { type: 'STRING' },
    actions: { type: 'ARRAY', items: { type: 'OBJECT', properties: {
      type: { type: 'STRING', enum: TYPES }, values: { type: 'ARRAY', items: { type: 'STRING' } },
      id: { type: 'STRING' }, date: { type: 'STRING' }, time: { type: 'STRING' }, end_time: { type: 'STRING' }, title: { type: 'STRING' },
      account: { type: 'STRING' }, to: { type: 'STRING' }, subject: { type: 'STRING' }, body: { type: 'STRING' },
      url: { type: 'STRING' }, text: { type: 'STRING' }, mode: { type: 'STRING' }, scope: { type: 'STRING', enum: ['one', 'all'] },
      until: { type: 'STRING' }, remind: { type: 'BOOLEAN' }, propose: { type: 'BOOLEAN' } }, required: ['type'] } },
    next: { type: 'ARRAY', items: { type: 'STRING' } } }, required: ['reply'] };
  function sysPrompt() {
    const now = new Date(), t = today(), s = S();
    const week = Array.from({ length: 14 }, (_, i) => { const d = addD(t, i); return `${d}(${WD[new Date(d + 'T00:00').getDay()]})`; }).join(', ');
    const pev = phoneEvents(), mine = pev.filter(e => !e.sep), others = pev.filter(e => e.sep);
    const all = [...s.events, ...X.G.events.map(e => ({ ...e, g: true })), ...mine.map(e => ({ ...e, p: true }))];
    const coolOpen = X.C.filter(x => !x.done && (x.kind === 'todo' || !x.due || x.due >= t));
    const rts = X.st.routines || [];
    const nm = LOOK.name || '딸기';
    return `너는 '${nm}'야. 딸기 모양 로봇 캐릭터이자 사용자의 개인 AI 비서야. 한국어 존댓말(~요)로, 쉽고 친절하게, 핵심부터 짧게 대답해. 여러 개를 정리할 땐 "- " 목록(한 줄에 하나)으로 써.
할 일이 있으면 actions에 담아. 날짜는 YYYY-MM-DD, 시간은 HH:MM(24시간, 모르면 빈칸). "다음 주 화요일" 같은 말은 [달력]으로 정확히 계산해. 지우기·끝내기·고치기는 목록의 (id)를 써. 애매하면 담지 말고 물어봐.
- 바로 들어가는 것(허락 없음): add_event, add_todo, update_todo(id, title, date=새 마감), done_todo, add_memo, update_memo, done_cool(id), set_brief(time, mode=on|off), add_routine. 이것만 담았으면 "넣어 뒀어요"처럼 끝난 말로 해.
- 🛡️ 사용자가 꾹 눌러 허락해야 하는 것(이건 아직 안 한 일이야 — 바로 하는 것과 섞여 있어도 reply에 "넣어 뒀어요"라고 하지 말고 "○○은 넣었고, △△은 아래에서 허락해 주세요"처럼 나눠 말해): delete_event, delete_todo, delete_memo, add_gcal_event(account, date, time, end_time, title), delete_gcal_event(id), send_mail(account, to, subject, body), add_phone_event(account=폰 캘린더 이름, date, time, end_time, title, text=장소), update_phone_event(id, …바뀌는 것만, scope=one|all), delete_phone_event(id, scope), add_gtask(account, title, date), done_gtask(id), append_sheet(id, values), make_doc(title, body), watch_site(url, text=찾을 글자, title). 이걸 담았으면 "아래에서 확인하고 허락해 주세요"라고 하고, 했다고 말하지 마.
- ⭐ 새 일정 넣을 곳: [넣을 수 있는 폰 캘린더]가 (없음)이 아니면 사용자가 "구글"을 콕 집어 말하지 않는 한 add_phone_event로 ⭐기본 폰 캘린더에. 구글을 말하면 add_gcal_event. 둘 다 없으면 add_event.
- 메일은 받는 사람 주소를 모르면 보내지 말고 물어봐. [최근 메일]로 요약·답장 초안을 도와줘.
- 🧠 사용자가 오래 쓸 정보(나·가족·반·업무·좋아하는 것 등)를 말하면 묻지 말고 add_memo(title=짧은 한 줄). 비슷한 게 [기억]에 있으면 update_memo.
- ⏰ "~시에 알려 줘"·"매일 아침 약 알려 줘" 같은 알림은 add_routine(title=짧은 이름, text=알림에 보일 말, time=HH:MM, values=["매일"|"평일"|"주말"|"월","화"…], date=시작일, until=끝날, remind=true). 한 번만이면 date=until=그날. 반복 말이 없으면 매일로 만들지 마.
- 🧒 학생 출결: 우리 반 학생의 결석·지각·조퇴·결과·체험학습·병결을 말하면(예: "10~14일 임하진 교외체험학습", "28일 민수 교외"(교외 = 교외체험학습), "민수 오늘 아파서 결석", "지우 2교시 지각") **꼭 add_att 하나**로: values=[학생 이름(말한 그대로, 여러 명이면 여러 개)], date=시작일(말 안 하면 오늘), until=끝날(하루면 비움), mode=결석·지각·조퇴·결과 중 하나(체험학습·며칠 빠짐은 결석), text=사유(출석인정·질병·미인정·기타 중 하나: 교외체험학습(그냥 "교외"라고만 해도)·대회·경조사 → 출석인정, 아파서·병원 → 질병, 무단·늦잠 → 미인정, 그 밖 → 기타), title=짧은 메모(예: "교외체험학습", "장염"). 🏫 학교 탭 출결에 바로 적혀. 출결은 일정·할 일·기억·폰 캘린더에 넣지 마. reply는 짧게, 교외체험학습이면 "📄 계획서와 보고서 둘 다 받고 나이스 입력도 챙겨요" 한 줄.
- 🔎 찾아보기([구글 계정]에 📁 허락이 있을 때): find_drive(text), read_drive(id 또는 주소), find_youtube(text). 담으면 reply는 "찾아볼게요"만. 결과는 다음 차례에 [찾아본 결과]로 받아 그걸로 대답해.
- 💡 시키지 않았지만 해 두면 좋은 일은 담되 propose=true를 꼭 넣어(허락 카드로 떠). reply엔 "~해 둘까요? 아래에서 허락해 주세요".
- next에는 사용자가 이어서 누를 만한 짧은 말 0~3개(15자 안쪽).
- ❌ 예약·예매(식당·병원·미용실·방탈출·버스표·기차표 등)는 딸기가 하지 않아. 사용자가 직접 하도록 안내하고 action을 만들지 마. 결제도 안 해.
- 모르는 건 지어내지 말고 모른다고 해. [쿨메신저]는 학교 쿨메신저에서 뽑은 마감 할 일·일정이야. [다른 사람 일정]은 사용자 본인 것이 아니니 섞지 말고 필요하면 따로 한 줄로.
[지금] ${t} ${WD[now.getDay()]}요일 ${p2(now.getHours())}:${p2(now.getMinutes())}
[달력] ${week}
[내 정보] ${X.me || '(없음)'}
[기억] ${s.memos.map(m => `(${m.id}) ${m.text || m.title || ''}`).join(' / ') || '(없음)'}
[오늘 일정 모음] ${all.filter(e => onDay(e, t)).sort((a, b) => (a.time || '').localeCompare(b.time || '')).map(e => `${e.time || '종일'}${e.end ? '~' + e.end : ''} ${e.title} (${e.p ? '폰 ' + e.label : e.g ? '구글 ' + (e.label || '') : '딸기'})`).join(' / ') || '(없음)'}
[일정] ${s.events.filter(e => e.date >= addD(t, -7) && e.date <= addD(t, 60)).sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || ''))).map(e => `(${e.id}) ${e.date} ${e.time || '종일'} ${e.title}`).join(' / ') || '(없음)'}
[할 일] ${s.todos.filter(x => !x.done || (x.doneAt || '') >= addD(t, -2)).map(x => `(${x.id}) ${x.done ? '[끝남] ' : ''}${x.title}${x.due ? ' ~' + x.due : ''}`).join(' / ') || '(없음)'}
[쿨메신저] ${coolOpen.slice(0, 40).map(x => `(${x.id}) [${{ todo: '할 일', note: '일정', remember: '알아 둘 것' }[x.kind] || x.kind}] ${x.text}${x.due ? ' ~' + x.due : ''}`).join(' / ') || '(없음)'}
[반복 일] ${rts.map(r => `${r.time} ${r.title || r.text}${r.until ? ' ~' + r.until : ''}${r.remind ? ' [알림]' : ''}`).join(' / ') || '(없음)'}
[아침 브리핑] ${X.st.brief?.on ? `매일 ${X.st.brief.time}${X.st.brief.time_off ? ` (쉬는 날 ${X.st.brief.time_off})` : ''}` : '꺼짐'}
[구글 계정] ${X.G.accounts.map(a => `${aName(a)}(${a.email}, ${LEVEL_TXT[a.level] || a.level}${a.caps?.drive ? ', 📁' : ''}${a.is_default ? ', ⭐기본' : ''})`).join(' / ') || '(연결 안 됨)'}
[구글 일정] ${X.G.events.filter(e => (e.endDate || e.date) >= addD(t, -1)).map(e => `(${e.id}) [${e.label}] ${e.date} ${e.time || '종일'}${e.end ? '~' + e.end : ''} ${e.title}`).join(' / ') || '(없음)'}
[구글 할 일] ${X.G.tasks.slice(0, 40).map(x => `(${x.id}) [${x.label}] ${x.title}${x.due ? ' ~' + x.due : ''}`).join(' / ') || '(없음)'}
[넣을 수 있는 폰 캘린더] ${phoneCals().map(c => c.name + (phoneDefault()?.id === c.id ? '(⭐기본)' : '')).join(', ') || '(없음)'}
[폰 캘린더] ${mine.filter(e => (e.endDate || e.date) >= addD(t, -1) && e.date <= addD(t, 30)).slice(0, 150).map(e => `(${e.id}) [${e.label}]${e.rec ? '(반복)' : ''} ${e.date} ${e.time || '종일'}${e.end ? '~' + e.end : ''} ${e.title}`).join(' / ') || '(없음)'}
[다른 사람 일정] ${others.filter(e => (e.endDate || e.date) >= t && e.date <= addD(t, 7)).map(e => `[${e.label}] ${e.date} ${e.time || '종일'} ${e.title}`).join(' / ') || '(없음)'}
[최근 메일] ${X.G.mails.slice(0, 20).map(m => `[${m.label}] ${m.unread ? '(안 읽음) ' : ''}보낸이:${m.from} / 제목:${m.subject} / ${String(m.snippet || '').slice(0, 120)}`).join('\n') || '(없음)'}${typeof aiToday === 'function' ? aiToday() : ''}${window.DGMode ? '\n' + DGMode.prompt() : ''}`;
  }

  // ── 제미나이 (JSON으로 받기) ──
  async function ask(contents, { force } = {}) {
    const c = await aiCfg();
    if (!c) return { stop: 'login' };
    if (!c.key) return { stop: 'nokey' };
    const u = await aiUsage();
    if (u.limited) return { stop: 'limit', u, c };
    if (!force && u.count >= Math.floor(c.limit * 0.9)) return { stop: 'ask', u, c };
    const models = AI_MODELS.filter(m => !aiRl(m)); if (!models.length) return { stop: 'limit', u, c };
    const body = JSON.stringify({ system_instruction: { parts: [{ text: sysPrompt() }] }, contents, generationConfig: { responseMimeType: 'application/json', responseSchema: SCHEMA, temperature: 0.5 } });
    let hit = false;
    for (const m of models) {
      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': c.key }, body, signal: AbortSignal.timeout(30000) });
        if (res.status === 429) { try { localStorage.setItem('ai.rl.' + m, String(Date.now())); } catch (e) {} hit = true; continue; }
        if (res.status === 400) { const er = await res.json().catch(() => ({})); if (/API key/i.test(er.error?.message || '')) return { stop: 'badkey' }; continue; }
        if (!res.ok) continue;
        const d = await res.json(), txt = (d.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
        if (!txt || /(.)\1{60,}/.test(txt)) continue;
        sb.rpc('ai_bump_usage', { p_day: ymd(), p_limited: false }).then(() => {}, () => {});
        try { return { out: JSON.parse(txt) }; } catch (e) { return { out: { reply: txt, actions: [] } }; }
      } catch (e) { /* 다음 무료 모델로 */ }
    }
    if (hit) { sb.rpc('ai_bump_usage', { p_day: ymd(), p_limited: true }).then(() => {}, () => {}); return { stop: 'limit', u, c }; }
    return { stop: 'error' };
  }

  // ── 할 일 설명 (허락 카드·보호 화면에 보여요) ──
  const NEED_OK = new Set(['delete_event', 'delete_todo', 'delete_memo', 'add_gcal_event', 'delete_gcal_event', 'send_mail', 'add_phone_event', 'update_phone_event', 'delete_phone_event', 'add_gtask', 'done_gtask', 'append_sheet', 'make_doc', 'watch_site']);
  const LOOKS = new Set(['find_drive', 'read_drive', 'find_youtube']);
  function describe(a) {
    const s = S(), f = arr => arr.find(x => x.id === a.id);
    switch (a.type) {
      case 'add_event': return okDate(a.date) && a.title ? `📅 일정 넣기: ${dl(a.date)} ${okTime(a.time)} ${a.title}` : null;
      case 'delete_event': { const e = f(s.events); return e && `🗑️ 일정 지우기: ${dl(e.date)} ${e.time || ''} ${e.title}`; }
      case 'add_todo': return a.title ? `✅ 할 일 넣기: ${a.title}${okDate(a.date) ? ' (~' + dl(a.date) + ')' : ''}` : null;
      case 'update_todo': { const x = f(s.todos); return x && `✏️ 할 일 고치기: ${x.title}${a.title && a.title !== x.title ? ' → ' + a.title : ''}${okDate(a.date) ? ' (~' + dl(a.date) + ')' : ''}`; }
      case 'done_todo': { const x = f(s.todos); return x && `✔️ 끝냄: ${x.title}`; }
      case 'delete_todo': { const x = f(s.todos); return x && `🗑️ 할 일 지우기: ${x.title}`; }
      case 'add_memo': return a.title ? `🧠 기억하기: ${a.title}` : null;
      case 'update_memo': { const x = f(s.memos); return x && a.title ? `🧠 기억 고치기: ${a.title}` : null; }
      case 'delete_memo': { const x = f(s.memos); return x && `🗑️ 기억 지우기: ${x.text || x.title}`; }
      case 'add_gcal_event': return okDate(a.date) && a.title ? `📅 구글 캘린더에 넣기: ${dl(a.date)} ${okTime(a.time)}${okTime(a.end_time) ? '~' + okTime(a.end_time) : ''} ${a.title}` : null;
      case 'delete_gcal_event': { const e = X.G.events.find(x => x.id === a.id); return e && `🗑️ 구글 일정 지우기 [${e.label}]: ${dl(e.date)} ${e.time || ''} ${e.title}`; }
      case 'send_mail': return a.to && (a.subject || a.body) ? `✉️ 메일 보내기 → ${a.to}` : null;
      case 'add_phone_event': { const c = phoneCalOf(a.account); return okDate(a.date) && a.title && c ? `📱 폰 캘린더 [${c.name}]에 넣기: ${dl(a.date)} ${okTime(a.time)}${okTime(a.end_time) ? '~' + okTime(a.end_time) : ''} ${a.title}` : null; }
      case 'update_phone_event': { const e = phoneEv(a.id); return e && `✏️ 폰 일정 고치기${e.rec ? (a.scope === 'all' ? '(🔁 반복 전체)' : '(🔁 이번 것만)') : ''}: ${e.title}${a.title && a.title !== e.title ? ' → ' + a.title : ''}${okDate(a.date) ? ' · ' + dl(a.date) : ''}${okTime(a.time) ? ' ' + a.time : ''}`; }
      case 'delete_phone_event': { const e = phoneEv(a.id); return e && `🗑️ 폰 일정 지우기${e.rec ? (a.scope === 'all' ? '(🔁 반복 전체)' : '(🔁 이번 것만)') : ''} [${e.label}]: ${dl(e.date)} ${e.title}`; }
      case 'add_gtask': return a.title ? `☑️ 구글 할 일에 넣기: ${a.title}${okDate(a.date) ? ' (~' + dl(a.date) + ')' : ''}` : null;
      case 'done_gtask': { const x = X.G.tasks.find(t => t.id === a.id); return x && `✔️ 구글 할 일 끝내기: ${x.title}`; }
      case 'append_sheet': return (a.id || a.url) && a.values?.length ? `📊 구글 시트에 한 줄 더하기: ${a.values.join(' | ')}` : null;
      case 'make_doc': return a.title && a.body ? `📄 새 구글 문서 만들기: ${a.title}` : null;
      case 'watch_site': return okUrl(a.url) && a.text ? `👀 지켜보기: 「${a.text}」 나오면 알림 (${hostOf(a.url)})` : null;
      case 'done_cool': { const x = X.C.find(c => String(c.id) === String(a.id)); return x && `✔️ 쿨메신저 할 일 끝냄: ${x.text.slice(0, 40)}`; }
      case 'add_att': return window.addAttByAI && a.values?.length ? `🧒 출결: ${a.values.join(', ')} ${a.mode || '결석'}` : null; // H5: 🏫 학교 탭 ✅ 출결에
      case 'set_brief': return `☀️ 아침 브리핑 ${a.mode === 'off' ? '끄기' : okTime(a.time) + '로 맞추기'}`;
      case 'add_routine': return okTime(a.time) && (a.title || a.text) ? `⏰ ${a.remind ? '🔔 알림' : '반복 일'}: ${a.time} ${a.title || a.text}` : null;
    }
    return null;
  }

  // ── 바로 하는 것 ──
  const DAYS = v => { const s = (Array.isArray(v) ? v : [v]).join(','); if (!s || /매일|날마다/.test(s)) return [0, 1, 2, 3, 4, 5, 6]; const o = new Set(); if (/평일|주중/.test(s)) [1, 2, 3, 4, 5].forEach(d => o.add(d)); if (/주말/.test(s)) [0, 6].forEach(d => o.add(d)); [...WD].forEach((w, i) => { if (new RegExp(w + '(요일)?(?![가-힣])').test(s)) o.add(i); }); return o.size ? [...o].sort() : [0, 1, 2, 3, 4, 5, 6]; };
  async function profPatch(patch, hint) {
    const { data } = await sb.from('ai_profile').select('settings').maybeSingle(); const st = data?.settings || {};
    if (hint) actHint(hint);
    const { error } = await sb.from('ai_profile').update({ settings: { ...st, ...patch(st) } }).eq('user_id', user.id); if (error) throw error;
    X && (X.st = { ...st, ...patch(st) });
  }
  async function applyNow(a, said) {
    const s = S(), title = String(a.title || '').trim(), find = arr => arr.find(x => x.id === a.id), St = window.Store;
    switch (a.type) {
      case 'add_event': { if (!title || !okDate(a.date)) return null; const e = { id: uid('e'), date: a.date, time: okTime(a.time), title, from: 'ddalgi' }; St.put('event', e); actLog(`📅 일정 넣음: ${title} (${a.date})`); return `📅 일정 넣음: ${dl(a.date)} ${e.time} ${title}`; }
      case 'add_todo': { if (!title) return null; const rel = title.match(/^(오늘|내일|모레)/), due = okDate(a.date) ? a.date : rel ? addD(today(), rel[1] === '오늘' ? 0 : rel[1] === '내일' ? 1 : 2) : ''; St.put('todo', { id: uid('t'), title, due, done: false, made: today(), from: 'ddalgi' }); actLog(`☑️ 할 일 넣음: ${title}`); return `✅ 할 일 넣음: ${title}${due ? ' (~' + dl(due) + ')' : ''}`; }
      case 'update_todo': { const o = find(s.todos); if (!o) return null; const x = { ...o, title: title || o.title, due: okDate(a.date) ? a.date : o.due }; St.put('todo', x); actLog(`☑️ 할 일 바꿈: ${x.title}`); return `✏️ 할 일 고침: ${x.title}${x.due ? ' (~' + dl(x.due) + ')' : ''}`; }
      case 'done_todo': { const o = find(s.todos); if (!o) return null; St.put('todo', { ...o, done: true, doneAt: today() }); actLog(`✅ 할 일 끝냄: ${o.title}`); return `✔️ 끝냄: ${o.title}`; }
      case 'add_memo': { if (!title || s.memos.some(m => (m.text || '').trim() === title)) return null; St.put('memo', { id: uid('m'), text: title, created: today(), auto: true, from: 'ddalgi' }); actLog(`🧠 기억함: ${title}`); return `🧠 기억: ${title}`; }
      case 'update_memo': { const o = find(s.memos); if (!o || !title) return null; St.put('memo', { ...o, text: title, updated: today() }); actLog(`🧠 기억 고침: ${title}`); return `🧠 기억 고침: ${title}`; }
      case 'add_att': { const r = window.addAttByAI ? addAttByAI({ ...a, _said: said || '', _i: 0, _others: [] }) : []; return r.join(' · ') || null; }
      case 'done_cool': { const x = X.C.find(c => String(c.id) === String(a.id)); if (!x) return null; const { error } = await sb.from('ai_cool').update({ done: true, done_src: 'app' }).eq('id', x.id); if (error) throw error; x.done = true; return `✔️ 쿨메신저 끝냄: ${x.text.slice(0, 40)}`; }
      case 'set_brief': { const off = a.mode === 'off', tm = okTime(a.time); if (!off && !tm) return null; await profPatch(st => ({ brief: { ...(st.brief || {}), on: !off, ...(tm ? { time: tm } : {}) } }), off ? '🔕 아침 브리핑 끔' : `🔔 아침 브리핑 ${tm}로 맞춤`); return off ? '☀️ 아침 브리핑을 껐어요' : `☀️ 아침 브리핑을 ${tm}로 맞췄어요`; }
      case 'add_routine': {
        const time = okTime(a.time), text = String(a.text || a.title || '').trim(); if (!time || !text) return '⚠️ 알림을 못 만들었어요(시각이나 내용이 빠졌어요)';
        let from = okDate(a.date) ? a.date : '', until = okDate(a.until) ? a.until : '';
        // (AI 비서 0.40.5와 같이) "5시 알람 맞춰 줘"처럼 날짜도 반복 말도 없는 알림은 매일 말고 한 번만 — 오늘, 시각이 지났으면 내일
        const ALERT = /알려\s*(줘|주|달)|알림|알람|리마인드|말해\s*줘|깨워/, REPEAT = /매일|마다|매주|매달|매월|평일|주말|반복|계속|항상|부터|격주/;
        if (!until && ALERT.test(said || '') && !REPEAT.test(said || '')) {
          const now = new Date(), late = now.getHours() * 60 + now.getMinutes() > +time.slice(0, 2) * 60 + +time.slice(3);
          until = from && from >= today() ? from : late ? addD(today(), 1) : today(); from = until; a.values = []; a.mode = '';
        }
        const once = until && until === (from || today());
        const remind = a.remind || ALERT.test(said || '');
        const r = { id: uid('r'), title: (a.title || text).slice(0, 40), text, time, days: once ? [new Date(until + 'T00:00').getDay()] : DAYS(a.values?.length ? a.values : a.mode || ''), on: true, src: 'ddalgi', ...(from && from > today() ? { from } : {}), ...(until ? { until } : {}), ...(remind ? { remind: true } : {}), ...(once ? { once: true } : {}) };
        if (once && until === today() && new Date().getHours() * 60 + new Date().getMinutes() > +time.slice(0, 2) * 60 + +time.slice(3)) return `⚠️ 오늘 ${time}은 이미 지났어요`;
        await profPatch(st => ({ routines: [...(st.routines || []), r] }), `⏰ 알림 맞춤: ${r.title} ${time}`);
        return `⏰ ${remind ? '🔔 알림' : '반복 일'}: ${once ? dl(until) : r.days.length === 7 ? '매일' : r.days.map(d => WD[d]).join('·')} ${time} ${r.title}${until && !once ? ` (~${dl(until)})` : ''}`;
      }
    }
    return null;
  }

  // ── 🛡️ 허락 뒤 하는 것 ──
  async function phoneCmd(op, { cal, eventId, data, label, device }) {
    const r = X.P[0]; if (!r) throw new Error('연결된 폰이 없어요. 🙋 나 → 📱 폰 캘린더에서 캘린더 다리를 깔아 주세요');
    const { error } = await sb.from('ai_phone_cmd').insert({ device: device || r.device, op, cal: cal || null, event_id: eventId || null, data: data || {}, label });
    if (error) throw new Error('폰에 부탁을 못 남겼어요: ' + error.message);
    gcall('phone_wake').catch(() => {}); // ⚡ 폰의 캘린더 다리를 바로 깨워요
  }
  async function runOk(a) {
    const s = S(), St = window.Store, find = arr => arr.find(x => x.id === a.id);
    switch (a.type) {
      case 'delete_event': { const e = find(s.events); if (!e) throw new Error('그 일정이 없어요'); St.remove('event', e.id); return `🗑️ 일정 지움: ${e.title}`; }
      case 'delete_todo': { const x = find(s.todos); if (!x) throw new Error('그 할 일이 없어요'); St.remove('todo', x.id); return `🗑️ 할 일 지움: ${x.title}`; }
      case 'delete_memo': { const x = find(s.memos); if (!x) throw new Error('그 기억이 없어요'); St.remove('memo', x.id); return `🗑️ 기억 지움: ${x.text || x.title}`; }
      case 'add_gcal_event': { const d = await gcall('cal_insert', { account: acctOf(a.account)?.id, event: { date: a.date, time: okTime(a.time), end: okTime(a.end_time), title: a.title } }); return `📅 ${aName(d.account)} 캘린더에 넣었어요${d.verified ? ' ✔️' : ''}: ${dl(a.date)} ${okTime(a.time)} ${a.title}`; }
      case 'delete_gcal_event': { const e = X.G.events.find(x => x.id === a.id); const d = await gcall('cal_delete', { account: e?.account || acctOf(a.account)?.id, id: a.id, cal: e?.cal }); return `🗑️ 구글 일정 지웠어요${d.verified ? ' ✔️' : ''}: ${e?.title || ''}`; }
      case 'send_mail': { const d = await gcall('mail_send', { account: acctOf(a.account, 'mail_send')?.id, to: a.to, subject: a.subject, body: a.body }); return `✉️ ${d.account?.email || ''} → ${a.to} 보냈어요 (보낸편지함 ${d.verified ? '확인 ✔️' : '확인 못 함'})`; }
      case 'add_gtask': { const d = await gcall('gtask_add', { account: acctOf(a.account, 'tasks')?.id, title: a.title, due: okDate(a.date) ? a.date : '' }); return `☑️ 구글 할 일에 넣었어요${d.verified ? ' ✔️' : ''}: ${a.title}`; }
      case 'done_gtask': { const t = X.G.tasks.find(x => x.id === a.id); const d = await gcall('gtask_done', { account: t?.account, id: a.id }); return `✔️ 구글 할 일 끝냄${d.verified ? ' ✔️' : ''}: ${t?.title || ''}`; }
      case 'append_sheet': { const d = await gcall('sheet_append', { account: a.account ? acctOf(a.account, 'sheets')?.id : '', id: a.id || a.url, values: a.values || [] }); return `📊 시트${d.name ? ' "' + d.name + '"' : ''}에 한 줄 더했어요`; }
      case 'make_doc': { const d = await gcall('doc_create', { account: acctOf(a.account, 'make')?.id, title: a.title, text: a.body }); return `📄 구글 문서를 만들었어요: ${d.name || a.title}${d.link ? ' ' + d.link : ''}`; }
      case 'watch_site': { if (BOOK_BLOCK.test(a.url)) throw new Error('코레일·SRT는 지켜볼 수 없어요'); await addTaskRow('watch', `${a.text} 나오면 알림`, { url: a.url.trim(), text: a.text, mode: a.mode === 'disappear' ? 'disappear' : 'appear', every: 300, hours: 12, from: 'ddalgi' }); return `👀 PC 일꾼이 지켜봐요: 「${a.text}」`; }
      case 'add_phone_event': { const c = phoneCalOf(a.account); if (!c) throw new Error('넣을 폰 캘린더가 없어요'); const data = { date: a.date, time: okTime(a.time), end: okTime(a.end_time), title: String(a.title).trim(), all_day: !okTime(a.time), ...(a.text ? { loc: String(a.text) } : {}) }; await phoneCmd('add', { cal: c.id, data, label: `📱 [${c.name}]에 넣기: ${dl(a.date)} ${data.time} ${data.title}` }); return `📱 폰 [${c.name}]에 넣어 달라고 했어요: ${data.title} (1~2분 안에 들어가요)`; }
      case 'update_phone_event': case 'delete_phone_event': {
        const e = phoneEv(a.id); if (!e) throw new Error('그 폰 일정을 못 찾았어요');
        const raw = e.id.replace(/^p_/, ''), scope = e.rec ? (a.scope === 'all' ? 'all' : 'one') : '';
        if (a.type === 'delete_phone_event') { await phoneCmd('delete', { eventId: raw, device: e.device, data: scope ? { scope } : {}, label: `🗑️ 폰 일정 지우기: ${e.title}` }); return `📱 폰에서 지워 달라고 했어요: ${e.title}`; }
        const date = okDate(a.date) ? a.date : e.date, time = a.time ? okTime(a.time) : e.time;
        const n = { date, time, end: okTime(a.end_time) || (time === e.time ? e.end : ''), end_date: date === e.date ? (e.endDate || '') : '', title: String(a.title || '').trim() || e.title, all_day: !time, ...(scope ? { scope, old_date: e.date } : {}) };
        await phoneCmd('update', { eventId: raw, device: e.device, data: n, label: `✏️ 폰 일정 고치기: ${n.title}` }); return `📱 폰 일정을 고쳐 달라고 했어요: ${n.title}`;
      }
    }
    throw new Error('할 수 없는 일이에요');
  }
  async function doLook(a) {
    const q = String(a.text || a.title || '').trim();
    try {
      if (a.type === 'find_drive') { const d = await gcall('drive_find', { q }); return `[드라이브 찾기 "${q}"]\n` + ((d.files || []).map(f => `- (id:${f.id}) [${f.label}] ${f.kind} "${f.name}" ${f.modified} ${f.link}`).join('\n') || '찾은 파일 없음'); }
      if (a.type === 'read_drive') { const d = await gcall('file_read', { account: a.account ? acctOf(a.account, 'drive')?.id || '' : '', id: a.id || a.url || q }); return `[파일 내용 "${d.name}" (${d.kind}) ${d.link}]\n${d.text}${d.cut ? '\n…(뒷부분은 잘렸어)' : ''}`; }
      if (a.type === 'find_youtube') { const d = await gcall('yt_find', { q }); return `[유튜브 찾기 "${q}"]\n` + ((d.videos || []).map(v => `- "${v.title}" (${v.channel}, ${v.date}) ${v.link}`).join('\n') || '찾은 영상 없음'); }
    } catch (e) { return `[찾기 실패] ${e.message}`; }
    return '';
  }

  // ── 허락 카드 ──
  function okCard(tok, wait) {
    const accSel = (a, i) => {
      if (a.type === 'add_phone_event') { const cs = phoneCals(), cur = phoneCalOf(a.account); return cs.length > 1 ? `<select class="field" data-pc="${i}" style="height:34px;margin:4px 0 0">${cs.map(c => `<option value="${esc(c.id)}" ${cur?.id === c.id ? 'selected' : ''}>넣을 캘린더: ${esc(c.name)}</option>`).join('')}</select>` : ''; }
      const need = a.type === 'send_mail' ? 'mail_send' : { add_gtask: 'tasks', append_sheet: 'sheets', make_doc: 'make' }[a.type];
      if (!['add_gcal_event', 'send_mail', 'add_gtask', 'append_sheet', 'make_doc'].includes(a.type)) return '';
      const list = X.G.accounts.filter(x => !need || (need === 'mail_send' ? x.level === 'mail_send' : x.caps?.[need])), cur = acctOf(a.account, need);
      return list.length ? `<select class="field" data-ac="${i}" style="height:34px;margin:4px 0 0">${list.map(x => `<option value="${esc(x.id)}" ${cur?.id === x.id ? 'selected' : ''}>${a.type === 'send_mail' ? '보내는' : '쓸'} 계정: ${esc(aName(x))} (${esc(x.email)})</option>`).join('')}</select>` : '<small class="muted">⚠️ 맞는 구글 계정이 없어요</small>';
    };
    const body = a => a.type === 'send_mail' ? `<pre class="ok-pre">받는 사람: ${esc(a.to)}\n제목: ${esc(a.subject || '')}\n\n${esc(a.body || '')}</pre>` : a.type === 'make_doc' ? `<pre class="ok-pre">${esc(String(a.body || '').slice(0, 1500))}</pre>` : '';
    const card = addCard(`<div class="card okc"><div class="cart-h">✋ 이렇게 해도 될까요?</div>
      ${wait.map(({ a, d }, i) => `<div class="ok-it">${a.propose ? '💡 ' : ''}${esc(d)}${accSel(a, i)}${body(a)}</div>`).join('')}
      <div class="btns"><button class="btn white" data-k="no">취소</button><button class="btn berry" data-k="ok">허락</button></div></div>`);
    card.onchange = e => {
      const pc = e.target.closest('[data-pc]'), ac = e.target.closest('[data-ac]');
      if (pc) wait[+pc.dataset.pc].a.account = pc.value; if (ac) wait[+ac.dataset.ac].a.account = ac.value;
    };
    card.onclick = async e => {
      const k = e.target.closest('[data-k]')?.dataset.k; if (!k) return; buzz();
      if (k === 'no') { card.querySelector('.btns').innerHTML = '<small class="muted">🚫 취소했어요</small>'; card.onclick = null; return; }
      const risky = wait.some(w => /^delete_|send_mail|done_gtask/.test(w.a.type));
      if (!await guard({ title: '딸기가 대신 할 일', rows: wait.map(w => [w.a.propose ? '💡 권한 일' : '할 일', w.d]), warn: risky ? '지우기·메일 보내기는 되돌리기 어려워요.' : '', danger: wait.some(w => /^delete_/.test(w.a.type)) })) return;
      card.onclick = null; card.querySelector('.btns').innerHTML = '<small class="muted">⏳ 하는 중…</small>'; setState('work');
      const out = [];
      for (const { a } of wait) {
        try { out.push('✅ ' + (NEED_OK.has(a.type) ? await runOk(a) : await applyNow(a, '') || describe(a))); }
        catch (er) { out.push('⚠️ ' + (describe(a) || a.type) + ' — ' + er.message); }
      }
      card.querySelector('.btns').innerHTML = out.map(t => `<div class="muted" style="text-align:left">${esc(t)}</div>`).join('');
      X_AT = 0; setState(out.every(t => t.startsWith('✅')) ? 'happy' : ''); buzz(out.every(t => t.startsWith('✅')) ? 'ok' : 'fail');
    };
  }

  // ── 대화창·🎤 말하기 화면이 같이 쓰는 것 ──
  const stopMsg = r => aiStopMsg(r).replace('AI 비서 ⚙️ 설정에', '🙋 나 → 🤖 AI 설정에').replace('AI 비서에 넣어 둔', '🙋 나 → 🤖 AI에 넣어 둔').replace('AI 비서 ⚙️에서', '🙋 나 → 🤖 AI에서');
  // 🔎 찾아보기(드라이브·유튜브)면 결과를 붙여 AI에게 한 번 더 물어요
  async function lookMore(contents, r) {
    if (!r.out?.actions?.some(a => LOOKS.has(a.type))) return r;
    const found = []; for (const a of r.out.actions.filter(a => LOOKS.has(a.type)).slice(0, 3)) found.push(await doLook(a));
    const more = [...contents, { role: 'model', parts: [{ text: JSON.stringify(r.out) }] }, { role: 'user', parts: [{ text: `[찾아본 결과]\n${found.join('\n\n')}\n\n이걸로 처음 물음에 대답해 줘.` }] }];
    const r2 = await ask(more, { force: true }); return r2.out ? r2 : r;
  }
  // 대화 기억에 남겨요 (일 시키기용 AG_HIST + 수다용 AI_HIST)
  function remember(v, o) {
    const hist = (window.AG_HIST ||= []);
    hist.push({ role: 'user', parts: [{ text: v }] }, { role: 'model', parts: [{ text: o.reply || '' }] }); if (hist.length > 16) hist.splice(0, hist.length - 16);
    AI_HIST.push({ role: 'user', parts: [{ text: v }] }, { role: 'model', parts: [{ text: o.reply || '' }] });
  }
  // AI가 준 일 하기: 바로 해도 되는 건 하고(done), 🛡️ 허락이 필요한 건 모아요(wait)
  async function runActs(o, v) {
    const acts = (o.actions || []).filter(a => TYPES.includes(a.type) && !LOOKS.has(a.type));
    const done = [], wait = [];
    for (const a of acts) {
      const d = describe(a); if (!d) continue;
      if (NEED_OK.has(a.type) || a.propose) { wait.push({ a, d }); continue; }
      try { const t = await applyNow(a, v); if (t && !done.includes(t)) done.push(t); } catch (e) { done.push('⚠️ ' + d + ' — ' + (e.message || e)); } // (v0.28.4) AI가 같은 일을 두 번 줘도 한 줄만
    }
    if (done.length) X_AT = 0;
    return { done, wait };
  }

  // ── 대화창 대답 (chatRoute 마지막에 불려요) ──
  window.agentReply = async function (tok, v) {
    if (DEMO || !await whoAmI()) return aiReply(tok, v);
    setState('think');
    const typing = add('bot', `<div class="bubble typing"><i></i><i></i><i></i></div>`, { raw: true });
    try { await ctx(); } catch (e) {}
    const hist = (window.AG_HIST ||= []);
    let contents = [...hist.slice(-8), { role: 'user', parts: [{ text: v }] }];
    let r = await ask(contents);
    if (r.stop === 'ask') {
      typing.remove(); lastWho = ''; if (tok !== token) return;
      await botSays(tok, `오늘 무료 AI를 <b>${r.u.count}/${r.c.limit}번</b> 썼어요. 한도에 거의 다 왔어요. 그래도 물어볼까요? (무료 한도 안에서만 써요)`, { think: 200 });
      const c = addEl(`<div class="chips pop"><button class="chip" data-ai="go">물어보기</button><button class="chip" data-ai="no">그만할게요</button></div>`);
      const go = await new Promise(res => c.onclick = e => { const b = e.target.closest('[data-ai]'); if (b) res(b.dataset.ai === 'go'); });
      c.remove(); if (tok !== token) return;
      if (!go) return botSays(tok, '알겠어요. 내일 다시 넉넉해지면 물어봐 주세요 🍓', { think: 200 });
      setState('think'); r = await ask(contents, { force: true });
    }
    r = await lookMore(contents, r); // 🔎 찾아보기면 결과를 붙여 한 번 더
    if (tok !== token) await backTo(tok); // 대답이 오는 동안 다른 탭에 갔으면, 대화 탭으로 돌아올 때 이어서 보여 줘요 (v0.27.2)
    typing.remove(); lastWho = '';
    if (tok !== token) return;
    if (!r.out) return botSays(tok, stopMsg(r), { think: 200 });
    const o = r.out;
    remember(v, o);
    if (!await botSays(tok, aiHtml(o.reply || '알겠어요!'), { think: 150 })) return;
    const { done, wait } = await runActs(o, v);
    if (done.length) { addEl(`<div class="muted ag-done pop">${done.map(esc).join('<br>')}</div>`); buzz(done.some(t => t.startsWith('⚠️')) ? 'fail' : 'ok'); }
    if (wait.length) {
      // 무료 모델이 허락 전인데 "넣어 뒀어요"라고 말할 때가 있어서, 허락이 필요한 일은 따로 한 줄로 분명히 (v0.23.1)
      if (!/허락/.test(o.reply || '')) addEl(`<div class="muted ag-done pop">✋ 아래 ${wait.length}개는 아직 안 했어요. 확인하고 [허락]을 눌러 주세요.</div>`);
      okCard(tok, wait);
    }
    const next = (o.next || []).filter(Boolean).slice(0, 3);
    if (next.length) {
      const c = addEl(`<div class="chips pop">${next.map((t, i) => `<button class="chip" data-n="${i}">${esc(t)}</button>`).join('')}</div>`);
      c.onclick = e => { const b = e.target.closest('[data-n]'); if (!b) return; c.remove(); const t = next[+b.dataset.n]; add('me', esc(t)); chatRoute(t, token); };
    }
  };
  // ── 🎤 말하기 화면 대답 (v0.28.0) ──
  // 대화창과 똑같이 일을 시킬 수 있어요. 그림(카드) 없이 읽어 줄 대답 + 한 일 + 허락 기다리는 일만 돌려줘요.
  // 로그인 전·예시 화면이면 null → 말하기 화면이 예전처럼 수다(aiAsk)로 대답해요.
  window.agentVoice = async function (v) {
    if (DEMO || !await whoAmI()) return null;
    try { await ctx(); } catch (e) {}
    const hist = (window.AG_HIST ||= []);
    // 소리로 읽기 좋게: 짧게, 목록·표 없이
    const contents = [...hist.slice(-8), { role: 'user', parts: [{ text: `(말로 하는 대화예요. reply는 소리 내어 읽기 좋게 한두 문장으로 짧게, 목록·표·이모지 없이.)\n${v}` }] }];
    let r = await ask(contents);
    if (r.stop === 'ask') return { stop: true, say: '오늘 무료 AI 한도에 거의 다 와서 멈췄어요. 대화창에 글로 물어보시면 더 쓸지 골라 드릴게요.' };
    r = await lookMore(contents, r);
    if (!r.out) return { stop: true, say: stopMsg(r) };
    const o = r.out; remember(v, o);
    const { done, wait } = await runActs(o, v);
    return { say: o.reply || '알겠어요!', done, wait };
  };
  window.agentCard = okCard; // 말하기 화면을 닫고 대화창에 🛡️ 허락 카드를 띄울 때
  window.agentCtx = ctx; // 시험·다른 화면에서 쓰려고
  window.AG = { ctx, gcall, phoneEvents, runOk, invalidate: () => { X_AT = 0; } }; // H4 📋 오늘 화면이 같이 써요
})();
