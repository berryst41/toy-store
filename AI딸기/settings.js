// AI 딸기 — 🙋 나 탭 ⚙️ 설정 (합치기 H2, 2026-12-14)
// AI 비서 ⚙️ 설정에만 있던 것을 딸기로 옮겼어요. 서버 자리는 AI 비서와 같아서(ai_profile.settings …) 어느 쪽에서 바꿔도 같이 바뀌어요.
//  🤖 AI(제미나이 키·하루 한도·내 정보) · 🔗 구글 계정(목록·더하기·끊기) · 🖥️ PC 일꾼(연결 코드) · 📱 폰 캘린더 · 🌤️ 날씨 지역 · 🏫 학교(나이스) · 💾 백업
// 🏫⇄🏠 모드 시각·계정 나누기는 🏫 학교 탭 → 🏫⇄🏠 모드 (school.js, H5).
// app.js 다음에 읽혀요(sb, user, sheet, toast, buzz, esc, guard, actHint, AI_CFG …를 써요).
(() => {
  const ZIP_URL = 'https://github.com/berryst41/toy-store/raw/main/AI%EB%94%B8%EA%B8%B0/pc-%EC%9D%BC%EA%BE%BC.zip';
  // 🔗 구글이 돌아올 주소: 구글 콘솔 「승인된 리디렉션 URI」에 등록돼 있어요(2026-12-23). 바꾸면 콘솔도 같이 바꿔야 해요.
  const DG_URL = location.origin + '/toy-store/AI%EB%94%B8%EA%B8%B0/';
  const APK_URL = 'https://github.com/berryst41/toy-store/releases/download/calendar-bridge/calendar-bridge.apk';
  const LEVEL_TXT = { calendar: '📅 캘린더만', mail_read: '📬 캘린더 + 메일 읽기', mail_send: '✉️ 캘린더 + 메일 읽기·보내기' };
  const COLORS = [['#5b4fd6', '🟣'], ['#1c7ed6', '🔵'], ['#2f9e44', '🟢'], ['#e8590c', '🟠'], ['#e03131', '🔴'], ['#f08c00', '🟡'], ['#868e96', '⚪']];
  const close = () => $('.sh-scrim')?.remove();

  async function gcall(action, extra = {}) {
    const { data, error } = await sb.functions.invoke('ai-google', { body: { action, ...extra } });
    if (error) { let m = error.message; try { const j = await error.context.json(); m = j.error || m; } catch (e) {} throw new Error(m === 'not_configured' ? '구글 연결 준비가 아직 안 됐어요' : m); }
    if (data?.error) throw new Error(data.error);
    return data;
  }
  // 서버 설정은 읽고 → 바꾼 칸만 더해서 저장 (다른 칸·AI 비서 설정은 그대로)
  async function profSave({ settings = {}, me } = {}, hint) {
    const { data, error: e1 } = await sb.from('ai_profile').select('*').maybeSingle(); if (e1) throw e1;
    if (hint) actHint(hint);
    const row = { user_id: user.id, settings: { ...(data?.settings || {}), ...settings }, updated_at: new Date().toISOString() };
    if (me !== undefined) row.me = me; else if (data?.me != null) row.me = data.me;
    const { error } = await sb.from('ai_profile').upsert(row); if (error) throw error;
    AI_CFG = null; // 🤖 키·한도가 바뀌었을 수 있어요
    return row.settings;
  }
  const needLogin = D => { if (D?.sample || !user) { toast('로그인하면 바꿀 수 있어요'); return true; } return false; };

  // ── 설정 줄 (나 탭 🛠️ 설정 맨 위에 붙어요) ──
  window.h2Rows = D => {
    const st = D.prof || {}, sc = st.school || {};
    return `
    <div class="set" data-set="ai"><span>🤖 AI</span><small>${st.gkey ? '무료 제미나이 키 있음' : '⚠️ 키를 넣어 주세요'}</small></div>
    <div class="set" data-set="google"><span>🔗 구글 계정</span><small>캘린더·메일·드라이브</small></div>
    <div class="set" data-set="worker"><span>🖥️ PC 일꾼</span><small>${D.workers.length ? `${D.workers.length}대 · 연결 코드` : '연결하기'}</small></div>
    <div class="set" data-set="phonecal"><span>📱 폰 캘린더</span><small>${D.phone.length ? '캘린더 다리 연결됨' : '캘린더 다리 깔기'}</small></div>
    <div class="set" data-set="weather"><span>🌤️ 날씨 지역</span><small>${esc(st.weather?.name || '안 정함')}</small></div>
    <div class="set" data-set="school"><span>🏫 학교 (나이스)</span><small>${sc.name ? esc(sc.name) + (sc.grade ? ` ${sc.grade}-${esc(String(sc.cls || ''))}` : '') : '안 정함'}</small></div>
    <div class="set" data-set="backup"><span>💾 백업</span><small>파일로 받기 · 불러오기</small></div>`;
  };

  // ── 설정 쪽지 ──
  const H2 = {};
  window.H2_SET = H2;

  // 🤖 AI
  H2.ai = async (D, redraw) => {
    let prof = {}; if (!D.sample) { const { data, error } = await sb.from('ai_profile').select('me,settings').maybeSingle(); if (error) return toast('⚠️ 설정을 읽지 못했어요. 인터넷을 확인해 주세요'); prof = data || {}; }
    const st = prof.settings || {};
    const el = sheet(`<div class="sh-h">🤖 <b>AI</b></div>
      <label class="fl">무료 제미나이 키 <small>${st.gkey ? '(저장된 키 있음 — 바꿀 때만 넣어요)' : ''}</small><input id="hKey" type="password" autocomplete="off" placeholder="${st.gkey ? '••••••••' + esc(String(st.gkey).slice(-4)) : 'AIza로 시작하는 키'}" class="field"></label>
      <p class="muted"><a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a>에서 구글 로그인 → 「Create API key」 → 복사해서 붙여 넣어요. 무료예요. 키는 내 계정 칸에만 있어서 폰·PC가 같이 써요.</p>
      <label class="fl">하루 무료 한도 (대략)<input id="hLimit" type="number" min="1" value="${+st.limit || 1000}" class="field"></label>
      <label class="fl">내 정보 <small>(딸기가 나를 알고 대답하게)</small><textarea id="hMe" rows="4" class="field" style="height:auto;padding:10px" placeholder="예: 초등학교 5학년 담임, 정보 업무 담당. 존댓말로 짧게.">${esc(prof.me || '')}</textarea></label>
      <div class="btns"><button class="btn white" data-close="1">닫기</button><button class="btn berry" id="hSave">저장</button></div>`);
    el.querySelector('#hSave').onclick = async () => {
      if (needLogin(D)) return;
      const key = el.querySelector('#hKey').value.trim(), limit = Math.max(1, +el.querySelector('#hLimit').value || 1000), me = el.querySelector('#hMe').value.trim();
      if (key && !/^AIza[\w-]{20,}$/.test(key)) return toast('키 모양이 이상해요. AIza로 시작하는 키를 붙여 넣어 주세요');
      try { await profSave({ settings: { limit, ...(key ? { gkey: key } : {}) }, me }, key ? '🤖 AI 키를 바꿈' : '🤖 AI 설정 바꿈'); if (key) try { localStorage.setItem('ai.gkey', key); } catch (e) {}
        close(); toast('🤖 저장했어요'); redraw(); }
      catch (e) { toast('⚠️ 저장하지 못했어요: ' + (e.message || e)); }
    };
  };

  // 🔗 구글 계정
  H2.google = async (D, redraw) => {
    const el = sheet(`<div class="sh-h">🔗 <b>구글 계정</b></div><div id="gl"><div class="shot-wait">불러오는 중...</div></div>
      <details class="more-op" id="gAddBox"><summary>＋ 구글 계정 더하기</summary>
        <label class="fl">이름표<input id="gLabel" maxlength="20" placeholder="예: 개인, 학교" class="field"></label>
        <div class="mall">${COLORS.map(([c, e], i) => `<button class="mchip ${i ? '' : 'on'}" data-gc="${c}">${e}</button>`).join('')}</div>
        <label class="fl">허락 범위<select id="gLevel" class="field">${Object.entries(LEVEL_TXT).map(([k, t]) => `<option value="${k}" ${k === 'mail_read' ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
        <label class="ck"><input type="checkbox" id="gExtra" checked> 📁 구글 할 일·드라이브·시트·설문·새 문서도</label>
        <label class="ck"><input type="checkbox" id="gTidy" checked> 🗂️ 지메일 정리도 (라벨 붙이기·광고는 보관함으로)</label>
        <label class="ck"><input type="checkbox" id="gYt"> ▶️ 유튜브 영상 찾기도</label>
        <p class="muted">구글 화면에서 계정을 고르고 허락하면 딸기로 돌아와요. 열쇠는 서버에 잠가 두고 화면·GitHub엔 안 나와요.</p>
        <div class="btns"><button class="btn berry" id="gGo">구글로 가서 연결하기</button></div></details>
      <div class="btns"><button class="btn white" data-close="1">닫기</button></div>`);
    let color = COLORS[0][0];
    el.querySelector('.mall').onclick = e => { const b = e.target.closest('[data-gc]'); if (!b) return; buzz(); color = b.dataset.gc; el.querySelectorAll('[data-gc]').forEach(x => x.classList.toggle('on', x === b)); };
    const box = el.querySelector('#gl');
    let accounts = [];
    const draw = () => {
      box.innerHTML = accounts.length ? accounts.map(a => `<div class="kv"><span><i style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${esc(a.color || '#868e96')};margin-right:6px"></i>${esc(a.label || '계정')} · ${esc(a.email || '')}<br><small class="muted">${LEVEL_TXT[a.level] || esc(a.level || '')}</small></span><button class="chip" data-gcut="${esc(a.id)}">끊기</button></div>`).join('')
        : '<p class="muted">연결한 구글 계정이 없어요.</p>';
    };
    if (D.sample) { accounts = [{ id: 'x', label: '개인', email: 'me@example.com', level: 'mail_read', color: '#5b4fd6' }]; draw(); }
    else gcall('list').then(d => { accounts = d.accounts || []; draw(); if (!accounts.length) el.querySelector('#gAddBox').open = true; }).catch(e => { box.innerHTML = `<p class="muted">⚠️ ${esc(e.message)}</p>`; });
    box.onclick = async e => {
      const b = e.target.closest('[data-gcut]'); if (!b || needLogin(D)) return;
      const a = accounts.find(x => x.id === b.dataset.gcut);
      if (!await guard({ title: '구글 계정 연결 끊기', rows: [['계정', `${a?.label || ''} ${a?.email || ''}`]], warn: '끊으면 이 계정의 일정·메일을 딸기가 못 읽어요. 구글에 준 허락도 같이 거둬요.', ok: '끊기', danger: true })) return;
      try { actHint(`🔌 구글 연결 끊음: ${a?.email || ''}`); await gcall('remove', { id: a.id }); accounts = accounts.filter(x => x.id !== a.id); draw(); toast('연결을 끊었어요'); }
      catch (err) { toast('⚠️ ' + err.message); }
    };
    el.querySelector('#gGo').onclick = async () => {
      if (needLogin(D)) return;
      let cfg; try { cfg = await gcall('config'); } catch (e) { return toast('⚠️ ' + e.message); }
      if (!cfg.configured) return toast('구글 연결 준비가 아직 안 됐어요');
      const level = el.querySelector('#gLevel').value, sc = cfg.scopes || {}, state = 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      const scope = ['openid', 'email', ...(sc[level] || []), ...(el.querySelector('#gExtra').checked ? sc.extra || [] : []), ...(el.querySelector('#gYt').checked ? sc.youtube || [] : []), ...(el.querySelector('#gTidy').checked && level !== 'calendar' ? sc.tidy || [] : [])];
      // self = 딸기가 시작한 연결이라는 표시(옛 AI 비서와 저장 자리가 같아서)
      try { localStorage.setItem('ai.gstate', JSON.stringify({ state, level, label: el.querySelector('#gLabel').value.trim(), color, self: true })); } catch (e) { return toast('⚠️ 이 브라우저에 저장할 수 없어요'); }
      const p = new URLSearchParams({ client_id: cfg.client_id, redirect_uri: DG_URL, response_type: 'code', access_type: 'offline', prompt: 'consent select_account', include_granted_scopes: 'false', scope: scope.join(' '), state });
      buzz('ok'); location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + p;
    };
  };

  // 🖥️ PC 일꾼
  H2.worker = (D) => {
    const el = sheet(`<div class="sh-h">🖥️ <b>PC 일꾼</b></div>
      ${D.workers.map(w => `<div class="kv"><span>🖥️ ${esc(w.name || 'PC')}${w.info?.v ? ` <small class="muted">v${esc(w.info.v)}</small>` : ''}</span><b>${Date.now() - new Date(w.last_seen) < 90000 ? '🟢 켜짐' : '⚪ ' + agoShort(w.last_seen)}</b></div>`).join('') || '<p class="muted">아직 연결한 PC가 없어요.</p>'}
      <p class="muted">PC 일꾼은 PC에서 따로 연 크롬 창으로 가격·빈자리를 지켜보고, 학교 PC에선 쿨메신저 비서 할 일도 올려요.<br>① PC에서 zip을 받아 풀고 <b>일꾼-켜기.bat</b>을 더블클릭 → ② 검은 창이 코드를 물으면 아래 「연결 코드 만들기」의 8글자를 넣어요(10분 동안만 써요).</p>
      <div id="wkCode"></div>
      <div class="btns"><a class="btn white" href="${ZIP_URL}">⬇️ PC 일꾼 받기</a><button class="btn berry" id="wkPair">🔑 연결 코드 만들기</button></div>`);
    el.querySelector('#wkPair').onclick = async () => {
      if (needLogin(D)) return;
      try {
        const { data, error } = await sb.from('ai_profile').select('settings').maybeSingle(); if (error) throw error;
        const r = await gcall('pair_create', { gkey: data?.settings?.gkey || '' });
        el.querySelector('#wkCode').innerHTML = `<div class="card" style="width:100%;text-align:center">PC 일꾼 검은 창에 이 코드를 넣어요<div style="font-size:30px;font-weight:800;letter-spacing:4px;color:var(--berry);margin:6px 0">${esc(r.code)}</div><small class="muted">10분 안에 넣어 주세요</small></div>`;
        buzz('ok');
      } catch (e) { toast('⚠️ ' + e.message); }
    };
  };

  // 📱 폰 캘린더 (캘린더 다리)
  H2.phonecal = (D) => {
    sheet(`<div class="sh-h">📱 <b>폰 캘린더</b></div>
      ${D.phone.map(ph => `<div class="kv"><span>📱 캘린더 다리${ph.app_version ? ' ' + esc(ph.app_version) : ''}</span><b>${agoShort(ph.synced_at)}</b></div>`).join('') || '<p class="muted">아직 연결된 폰이 없어요.</p>'}
      <p class="muted">웹 앱은 폰의 삼성 캘린더를 직접 못 읽어서, 폰에 깐 <b>캘린더 다리</b> 앱이 폰의 모든 캘린더를 서버로 보내요(일정을 바꾸면 1~2분 안에). 배송 완료 알림도 이 앱이 찾아 줘요. 안드로이드 폰만 돼요.<br>깐 뒤 딸기와 같은 이메일·비밀번호로 로그인하면 끝이에요. 설치할 때 「Play 프로텍트」 경고가 뜨면 「무시하고 설치」를 눌러요.</p>
      <div class="btns"><a class="btn white" href="https://github.com/berryst41/toy-store/blob/main/AI%EB%94%B8%EA%B8%B0/calendar-bridge/README.md" target="_blank" rel="noopener">설명 보기</a><a class="btn berry" href="${APK_URL}">⬇️ 캘린더 다리 받기</a></div>`);
  };

  // 🌤️ 날씨 지역 (Open-Meteo 지명 검색 → 안 되면 OpenStreetMap, 무료·키 없음)
  async function geoFind(q) {
    q = String(q || '').trim(); if (!q) throw new Error('지역 이름을 넣어 주세요');
    try {
      const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=1&language=ko&countryCode=KR`).then(x => x.json());
      const g = r.results?.[0]; if (g) return { name: q, lat: +g.latitude.toFixed(3), lon: +g.longitude.toFixed(3) };
    } catch (e) {}
    const r = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=kr&accept-language=ko&q=${encodeURIComponent(q)}`).then(x => x.json());
    if (!r[0]) throw new Error(`"${q}"을(를) 못 찾았어요. 시·군·구 이름으로 다시 해 주세요`);
    return { name: q, lat: +(+r[0].lat).toFixed(3), lon: +(+r[0].lon).toFixed(3) };
  }
  H2.weather = (D, redraw) => {
    const el = sheet(`<div class="sh-h">🌤️ <b>날씨 지역</b></div>
      <div class="kv"><span>지금</span><b>${esc(D.prof?.weather?.name || '안 정함')}</b></div>
      <label class="fl">지역 이름<input id="wq" placeholder="예: 세종, 서울 강남구, 대전 유성구" class="field"></label>
      <p class="muted">브리핑과 아침 알림에 날씨·미세먼지 한 줄이 붙어요(무료).</p>
      <div class="btns"><button class="btn white" id="wHere">📍 지금 위치</button><button class="btn berry" id="wFind">찾아서 저장</button></div>`);
    const save = async L => { if (needLogin(D)) return; try { await profSave({ settings: { weather: L } }, `🌤️ 날씨 지역: ${L.name}`); D.prof.weather = L; close(); toast(`🌤️ 날씨 지역: ${L.name}`); redraw(); } catch (e) { toast('⚠️ 저장하지 못했어요'); } };
    el.querySelector('#wFind').onclick = async () => { try { await save(await geoFind(el.querySelector('#wq').value)); } catch (e) { toast('⚠️ ' + e.message); } };
    el.querySelector('#wHere').onclick = () => {
      if (!navigator.geolocation) return toast('이 기기는 위치를 못 알려 줘요. 지역 이름으로 찾아 주세요');
      navigator.geolocation.getCurrentPosition(async p => {
        const lat = +p.coords.latitude.toFixed(3), lon = +p.coords.longitude.toFixed(3); let name = '내 위치';
        try { const r = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&zoom=14&accept-language=ko&lat=${lat}&lon=${lon}`).then(x => x.json()); const ad = r.address || {}; name = [ad.city || ad.county || ad.province || '', ad.borough || ad.suburb || ad.town || ''].filter(Boolean).join(' ') || name; } catch (e) {}
        save({ name, lat, lon });
      }, () => toast('위치 허락이 필요해요. 지역 이름으로 찾아도 돼요'), { timeout: 10000 });
    };
  };

  // 🏫 학교 (나이스 교육정보 개방 포털, 무료)
  const curAY = (d = new Date()) => d.getMonth() + 1 >= 3 ? d.getFullYear() : d.getFullYear() - 1;
  async function findSchool(q, key) {
    const p = new URLSearchParams({ Type: 'json', pIndex: '1', pSize: key ? '30' : '5', SCHUL_NM: q, ...(key ? { KEY: key } : {}) });
    const j = await fetch('https://open.neis.go.kr/hub/schoolInfo?' + p).then(r => r.json());
    const rows = j.schoolInfo?.[1]?.row || [];
    if (!rows.length && j.RESULT?.MESSAGE && !/없습니다/.test(j.RESULT.MESSAGE)) throw new Error(j.RESULT.MESSAGE);
    return rows.map(r => ({ office: r.ATPT_OFCDC_SC_CODE, code: r.SD_SCHUL_CODE, name: r.SCHUL_NM, addr: r.ORG_RDNMA || '' }));
  }
  H2.school = (D, redraw) => {
    const s = D.prof?.school || {};
    let pick = s.code ? { office: s.office, code: s.code, name: s.name } : null;
    const el = sheet(`<div class="sh-h">🏫 <b>학교 (나이스)</b></div>
      <label class="fl">나이스 인증키 <small>(무료, 없어도 돼요)</small><input id="sk" type="password" autocomplete="off" value="${esc(s.key || '')}" class="field"></label>
      <p class="muted"><a href="https://open.neis.go.kr/portal/guide/actKeyPage.do" target="_blank" rel="noopener">open.neis.go.kr</a> → 마이페이지 → 인증키 신청(개인 업무용). 키가 없으면 학사일정을 5개까지만 받아요.</p>
      <label class="fl">우리 학교<input id="sq" placeholder="학교 이름 (예: 소담초)" class="field"></label>
      <div class="btns" style="margin-top:0"><button class="btn white" id="sFind">🔍 찾기</button></div>
      <div id="sFound" class="chips"></div>
      <p class="muted" id="sNow">${pick ? `지금: ${esc(pick.name)}` : '아직 안 골랐어요'}</p>
      <div class="fr"><label class="fl">학년<input id="sg" type="number" min="1" max="6" value="${esc(String(s.grade || ''))}" class="field"></label><label class="fl">반<input id="sc" value="${esc(String(s.cls || ''))}" placeholder="3 또는 바다" class="field"></label></div>
      <p class="muted">시간표·급식·학사일정은 🏫 학교 탭(학급 → ☀️ 오늘, 📚 수업 → 시간표)에서 보여요. 학교를 옮기면 🔍로 새 학교만 다시 골라요.</p>
      <div class="btns"><button class="btn white" data-close="1">닫기</button><button class="btn berry" id="sSave">저장</button></div>`);
    el.querySelector('#sFind').onclick = async () => {
      const q = el.querySelector('#sq').value.trim(); if (!q) return toast('학교 이름을 넣어 주세요');
      const f = el.querySelector('#sFound'); f.innerHTML = '<span class="muted">찾는 중...</span>';
      try {
        const l = await findSchool(q, el.querySelector('#sk').value.trim());
        f.innerHTML = l.length ? l.map((x, i) => `<button class="chip" data-si="${i}">${esc(x.name)} <small>${esc(x.addr.split(' ').slice(0, 2).join(' '))}</small></button>`).join('') : '<span class="muted">못 찾았어요. 이름을 줄여서 다시 해 봐요</span>';
        f.onclick = e => { const b = e.target.closest('[data-si]'); if (!b) return; buzz(); pick = l[+b.dataset.si]; el.querySelector('#sNow').textContent = `고른 학교: ${pick.name} (저장을 눌러 주세요)`; f.querySelectorAll('.chip').forEach(x => x.classList.toggle('on', x === b)); };
      } catch (e) { f.innerHTML = `<span class="muted">⚠️ ${esc(e.message)}</span>`; }
    };
    el.querySelector('#sSave').onclick = async () => {
      if (needLogin(D)) return; if (!pick) return toast('🔍로 학교를 먼저 골라 주세요');
      const ns = { ...pick, key: el.querySelector('#sk').value.trim(), grade: +el.querySelector('#sg').value || '', cls: el.querySelector('#sc').value.trim(), ay: curAY() };
      try { await profSave({ settings: { school: ns } }, `🏫 학교: ${ns.name}`); D.prof.school = ns; window.scSchoolSaved?.(ns); close(); toast(`🏫 ${ns.name} 저장! 시간표·급식·학사일정을 받아 와요`); redraw(); }
      catch (e) { toast('⚠️ 저장하지 못했어요'); }
    };
  };

  // 💾 백업 — 파일로 받기 · 다시 불러오기 (불러오기는 v0.38.0, 옛 AI 비서 백업 파일도 읽어요)
  const BK = [['events', '일정'], ['todos', '할 일'], ['memos', '기억'], ['chat', '대화'], ['notes', '노트'], ['cls', '학급 자료']];
  H2.backup = (D) => {
    const el = sheet(`<div class="sh-h">💾 <b>백업</b></div>
      <p>일정·할 일·기억·대화·노트·학급 자료와 설정을 파일 하나(.json)로 받아 두고, 나중에 다시 불러올 수 있어요.</p>
      <p class="muted">🔑 제미나이 키·나이스 키, 📖 대화록·사진은 파일에 들어가지 않아요. 학생 자료가 들어 있으니 파일은 잘 보관해 주세요.</p>
      <div class="btns"><button class="btn berry" id="bk">⬇️ 백업 파일 받기</button></div>
      <div class="sh-h" style="margin-top:14px">⬆️ <b>백업 불러오기</b></div>
      <p class="muted">지금 없는 것만 되살려요. 백업한 뒤에 일부러 지운 것도 다시 생겨요.</p>
      <label class="ck"><input type="checkbox" id="bkOver"> 지금 있는 것도 백업 때 내용으로 되돌리기 (그 뒤에 고친 건 사라져요)</label>
      <input type="file" id="bkFile" accept=".json,application/json" hidden>
      <div class="btns"><button class="btn white" data-close="1">닫기</button><button class="btn white" id="bkIn">⬆️ 파일 고르기</button></div>`);
    el.querySelector('#bk').onclick = async () => {
      if (needLogin(D)) return;
      try {
        await window.Store?.push(); await window.Store?.pull();
        const { data, error } = await sb.from('ai_profile').select('me,settings').maybeSingle(); if (error) throw error;
        const { gkey, ...settings } = data?.settings || {}; if (settings.school) settings.school = { ...settings.school, key: undefined };
        const S = window.Store?.S || {};
        const out = { app: 'AI 딸기', v: $('.ttl small')?.textContent || '', at: new Date().toISOString(), events: S.events, todos: S.todos, memos: S.memos, chat: S.chat, notes: S.notes, cls: S.cls, me: data?.me || '', settings };
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 1)], { type: 'application/json' }));
        a.download = `AI딸기-백업-${ymd()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        toast('💾 백업 파일을 받았어요'); close();
      } catch (e) { toast('⚠️ 백업하지 못했어요: ' + e.message); }
    };
    const file = el.querySelector('#bkFile');
    el.querySelector('#bkIn').onclick = () => { if (!needLogin(D)) file.click(); };
    file.onchange = async () => {
      const f = file.files[0], over = el.querySelector('#bkOver').checked; file.value = ''; if (!f) return;
      let d = null; try { d = JSON.parse(await f.text()); } catch (e) {}
      if (!d || !['AI 딸기', 'ai-secretary'].includes(d.app)) return toast('⚠️ 딸기(또는 AI 비서) 백업 파일이 아니에요');
      const St = window.Store; toast('지금 자료와 견줘 보고 있어요…');
      try { await St.push(); await St.pull(); } catch (e) {}
      if (St.state !== 'ok') return toast('⚠️ 인터넷이 안 돼서 불러오지 못했어요. 바뀐 건 없어요'); // 지금 자료를 다 받은 뒤라야 「없는 것」을 알 수 있어요
      const cnt = BK.map(([k, n]) => { const has = new Set(St.S[k].map(x => x.id)), l = (Array.isArray(d[k]) ? d[k] : []).filter(x => x && typeof x.id === 'string' && x.id), nw = l.filter(x => !has.has(x.id)).length; return [n, nw, over ? l.length - nw : 0]; }).filter(x => x[1] || x[2]);
      if (!cnt.length && !d.settings) return toast('되살릴 것이 없어요. 모두 지금 있어요 👍');
      const day = d.at ? new Date(d.at).toLocaleDateString('ko-KR') : '모름';
      if (!await guard({ title: '백업 불러오기', rows: [['백업한 날', day], ...cnt.map(([n, a, b]) => [n, [a && `되살리기 ${a}개`, b && `되돌리기 ${b}개`].filter(Boolean).join(' · ')]), ...(d.settings ? [['설정', over ? '백업 때 설정으로' : '비어 있는 칸만']] : [])],
        warn: over ? '백업한 뒤에 고친 내용은 백업 때 내용으로 바뀌고, 되돌릴 수 없어요.' : '지금 있는 자료는 바꾸지 않아요.', danger: over, ok: '꾹 눌러 불러오기' })) return;
      try {
        if (d.settings || d.me) {
          const { data: cur, error } = await sb.from('ai_profile').select('me,settings').maybeSingle(); if (error) throw error;
          const now = cur?.settings || {}, old = { ...(d.settings || {}) }; delete old.gkey;
          const settings = over ? { ...old } : Object.fromEntries(Object.entries(old).filter(([k]) => now[k] == null));
          if (settings.school && now.school?.key) settings.school = { ...settings.school, key: now.school.key }; // 열쇠는 백업에 없어서 지금 것을 지켜요
          const me = d.me && (over || !cur?.me) ? String(d.me) : undefined;
          if (Object.keys(settings).length || me !== undefined) await profSave({ settings, me }, '⬆️ 백업에서 설정 불러옴');
        }
        const n = St.restore(d, over), ok = await St.push();
        actLog(`⬆️ 백업 불러옴: ${n}개`); close();
        toast(ok ? `✅ 백업을 불러왔어요 (${n}개)` : `이 기기에 ${n}개를 넣었어요. 인터넷이 되면 서버에도 올려요`);
        if (ok) setTimeout(() => location.reload(), 2000); // 모든 화면이 새 자료로 다시 그려지게
      } catch (e) { toast('⚠️ 불러오지 못했어요: ' + (e.message || e)); }
    };
  };

  // 구글에서 딸기로 바로 돌아왔을 때 (?code=…&state=…) 연결 끝내기
  const oq = new URLSearchParams(location.search);
  if (oq.get('state') && (oq.get('code') || oq.get('error'))) {
    const O = { code: oq.get('code'), state: oq.get('state'), error: oq.get('error') };
    let st = {}; try { st = JSON.parse(localStorage.getItem('ai.gstate') || '{}'); } catch (e) {}
    if (st.self && st.state === O.state) {
      try { localStorage.removeItem('ai.gstate'); } catch (e) {}
      history.replaceState(null, '', location.pathname + '?s=8');
      window.addEventListener('DOMContentLoaded', async () => {
        await new Promise(r => setTimeout(r, 1200));
        if (O.error) return toast('구글 연결을 취소했어요');
        if (typeof whoAmI === 'function' && !await whoAmI()) return toast('⚠️ 로그인한 뒤 다시 연결해 주세요');
        try {
          toast('구글 계정 연결하는 중…');
          const d = await gcall('exchange', { code: O.code, redirect_uri: DG_URL, label: st.label, color: st.color, level: st.level });
          actHint(`🔗 구글 연결: ${d.email || ''}`);
          toast(`✅ 구글 계정${d.email ? ' ' + d.email : ''}을 연결했어요`);
        } catch (e) { toast('⚠️ 연결 실패: ' + e.message); }
      });
    }
  }
})();
