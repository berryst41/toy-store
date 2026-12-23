// AI 딸기 — 저장 바탕(core) · H1 (2026-12-14)
// AI 비서의 저장 방식을 그대로 가져왔어요: 이 기기에 먼저 저장 → 서버(ai_items)와 맞추기 → 실시간으로 받기.
//  · 자료 바꾸기는 모두 Store.put / Store.remove 로만 (그래야 서버와 맞춰져요)
//  · 이 기기 저장은 IndexedDB 'ddalgi-core' (같은 사이트의 다른 장난감·AI 비서와 localStorage 5MB를 나눠 쓰지 않게)
//  · 서버 표·칸은 AI 비서와 같아요 → 두 앱이 같은 자료를 봐요. AI 비서 기기 저장(ai.data)은 건드리지 않아요.
//  · 나중에 H5에서 school.js·class.js가 쓰는 이름(S, put, remove …)은 이 Store를 가리키게 이어 줘요.
// app.js 다음에 읽혀요(sb, user, RAW_FROM, noteErr, ymd 를 써요).
(() => {
  const LIST = { event: 'events', todo: 'todos', memo: 'memos', chat: 'chat', note: 'notes', class: 'cls' };
  const S = { events: [], todos: [], memos: [], chat: [], notes: [], cls: [] };
  let dirty = {}, pulledAt = '1970-01-01T00:00:00Z', forUser = '', ready = false, started = '', chan = null, pushT = null, saveT = null, state = 'local';
  const subs = new Set();
  const emit = what => subs.forEach(f => { try { f(what); } catch (e) {} });
  const from = t => (typeof RAW_FROM === 'function' ? RAW_FROM : sb.from.bind(sb))(t); // 📜 기록에 자료 맞추기까지 적히지 않게

  // ── 이 기기 저장 (IndexedDB) ──
  let dbp;
  const db = () => dbp ||= new Promise((res, rej) => {
    const r = indexedDB.open('ddalgi-core', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('kv');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  const kvGet = async k => { const d = await db(); return new Promise(res => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => res(undefined); }); };
  const kvSet = async (k, v) => { const d = await db(); return new Promise(res => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => res(true); t.onerror = () => res(false); }); };
  function saveLocal() { clearTimeout(saveT); saveT = setTimeout(() => kvSet('store', { S, dirty, pulledAt, forUser }).catch(e => noteErr?.('기기 저장', e)), 200); }
  const loaded = (async () => {
    try {
      const v = await kvGet('store');
      if (v) { Object.keys(S).forEach(k => { S[k] = v.S?.[k] || []; }); dirty = v.dirty || {}; pulledAt = v.pulledAt || pulledAt; forUser = v.forUser || ''; }
    } catch (e) {}
    ready = true; emit('load');
  })();

  // ── 바꾸기 ──
  function put(kind, obj) {
    const key = LIST[kind]; if (!key || !obj?.id) return;
    const arr = S[key], i = arr.findIndex(x => x.id === obj.id);
    if (i >= 0) arr[i] = obj; else arr.push(obj);
    dirty[obj.id] = { kind, deleted: false };
    saveLocal(); schedulePush(); emit(kind);
  }
  function remove(kind, id) {
    const key = LIST[kind]; if (!key) return;
    S[key] = S[key].filter(x => x.id !== id);
    dirty[id] = { kind, deleted: true };
    saveLocal(); schedulePush(); emit(kind);
  }

  // 💾 백업에서 되살리기: 없는 것만 넣고, over면 있는 것도 백업 내용으로 바꿔요. 돌려주는 값 = 넣은 수
  function restore(d, over) {
    let n = 0;
    for (const [kind, key] of Object.entries(LIST)) {
      const by = new Map(S[key].map(x => [x.id, x]));
      for (const x of Array.isArray(d?.[key]) ? d[key] : []) {
        if (!x || typeof x !== 'object' || typeof x.id !== 'string' || !x.id || (by.has(x.id) && !over)) continue;
        by.set(x.id, x); dirty[x.id] = { kind, deleted: false }; n++;
      }
      S[key] = [...by.values()];
    }
    S.chat.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    if (n) { saveLocal(); schedulePush(); emit('pull'); }
    return n;
  }

  // ── 서버와 맞추기 ──
  const canSync = () => !!(sb && user && started === user.id);
  function schedulePush() { if (!canSync()) return; clearTimeout(pushT); pushT = setTimeout(push, 400); }
  // 한 번에 하나씩만 올려요(겹쳐 올리면 옛 내용이 나중에 도착해 새 내용을 덮을 수 있어요). 200개씩 나눠서, 다 올릴 때까지.
  let pushing = null;
  function push() { return pushing ||= pushAll().finally(() => { pushing = null; if (!Object.keys(dirty).length || !canSync()) return; clearTimeout(pushT); pushT = setTimeout(push, state === 'off' ? 30000 : 400); }); } // 못 올린 게 있으면 30초 뒤 다시
  async function pushAll() { let ok; do { ok = await pushSome(); } while (ok && canSync() && Object.keys(dirty).length); return ok; }
  async function pushSome() {
    if (!canSync()) return false;
    const ids = Object.keys(dirty).slice(0, 200); if (!ids.length) return true;
    const snap = { ...dirty }; // ⚠️ 꼭 올리기 전에 적어 둬요: 올리는 동안 또 고친 것은 표시가 달라져서 남고, 다음에 다시 올라가요 (v0.38.0)
    state = 'busy'; emit('state');
    const rows = ids.map(id => {
      const d = dirty[id], obj = d.deleted ? null : S[LIST[d.kind]].find(x => x.id === id);
      if (!d.deleted && !obj) return { id, kind: d.kind, data: {}, deleted: true, user_id: user.id };
      const { id: _, ...data } = obj || {};
      return { id, kind: d.kind, data: d.deleted ? {} : data, deleted: !!d.deleted, user_id: user.id };
    });
    const q = from('ai_items').upsert(rows), { error } = await (q.abortSignal ? q.abortSignal(AbortSignal.timeout(30000)) : q); // 30초 넘게 멈춰 있으면 그만두고 다시
    if (error) { noteErr?.('자료 올리기', error); state = 'off'; emit('state'); return false; }
    ids.forEach(id => { if (dirty[id] === snap[id]) delete dirty[id]; });
    saveLocal(); state = 'ok'; emit('state'); return true;
  }
  function applyRow(r) {
    if (!r || !LIST[r.kind] || dirty[r.id]) return false; // 아직 안 올린 내 변경이 있으면 그걸 우선
    const key = LIST[r.kind];
    S[key] = S[key].filter(x => x.id !== r.id);
    if (!r.deleted) S[key].push({ id: r.id, ...r.data });
    return true;
  }
  async function pull() {
    if (!canSync()) return;
    state = 'busy'; emit('state');
    let last = pulledAt, changed = false, off = 0;
    for (;;) {
      const { data, error } = await from('ai_items').select('*').gt('updated_at', pulledAt).order('updated_at').order('id').range(off, off + 499);
      if (error) { noteErr?.('자료 받기', error); state = 'off'; emit('state'); return; }
      for (const r of data) { if (applyRow(r)) changed = true; if (r.updated_at > last) last = r.updated_at; }
      if (data.length < 500) break; off += 500;
    }
    pulledAt = last; S.chat.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    saveLocal(); state = 'ok'; emit('state'); if (changed) emit('pull');
  }
  // 로그인이 확인되면 한 번 불러요(여러 번 불러도 괜찮아요)
  async function start() {
    if (!sb || !user || started === user.id || DEMO) return;
    started = user.id; await loaded;
    if (forUser !== user.id) { Object.keys(S).forEach(k => { S[k] = []; }); dirty = {}; pulledAt = '1970-01-01T00:00:00Z'; forUser = user.id; } // 다른 계정이면 처음부터
    await push(); await pull();
    if (chan) sb.removeChannel(chan);
    chan = sb.channel('dg-items-' + user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'ai_items', filter: `user_id=eq.${user.id}` }, p => {
        if (applyRow(p.new)) { S.chat.sort((a, b) => (a.ts || 0) - (b.ts || 0)); saveLocal(); emit('live'); }
        if (p.new?.updated_at > pulledAt) pulledAt = p.new.updated_at;
      }).subscribe();
  }
  function stop() { if (chan) { sb.removeChannel(chan); chan = null; } started = ''; }
  async function clear() { stop(); Object.keys(S).forEach(k => { S[k] = []; }); dirty = {}; pulledAt = '1970-01-01T00:00:00Z'; forUser = ''; await kvSet('store', { S, dirty, pulledAt, forUser }); emit('clear'); }

  document.addEventListener('visibilitychange', () => { if (!document.hidden && canSync()) push().then(pull); });
  addEventListener('online', () => { if (canSync()) push().then(pull); });
  // 로그인 상태를 지켜보다가 맞추기 시작 (app.js를 거의 안 고치려고 여기서 봐요)
  if (sb && !DEMO) {
    sb.auth.onAuthStateChange((ev, session) => {
      const u = session?.user || null;
      if (!u) { if (started) stop(); return; }
      if (!user) user = u;
      setTimeout(start, 0);
    });
    sb.auth.getSession().then(r => { const u = r.data?.session?.user; if (u) { if (!user) user = u; start(); } }).catch(() => {});
  }

  window.Store = {
    S, LIST, put, remove, restore, push, pull, start, stop, clear, loaded,
    on: f => (subs.add(f), () => subs.delete(f)),
    get state() { return state; }, get ready() { return ready; }, get pending() { return Object.keys(dirty).length; },
    uid: p => p + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6),
  };
})();
