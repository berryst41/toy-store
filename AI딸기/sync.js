// AI 딸기 — 대화 목록·보관함 맞추기 (v0.35.0, 사용자 요청 2026-12-23: PC 2대 + 폰)
// 전에는 대화록·사진·파일·브리핑·주문 기록이 그 기기에만 있었어요. 이제 이 기기에 먼저 저장하고, 서버와도 맞춰요.
//  · 서버 표 ai_vault: 한 줄 = 하나 {id, kind: convo|file|brief|order|meta, data, html, deleted, updated_at} — 내 계정만 볼 수 있어요
//  · 사진·파일 알맹이는 비공개 파일함 ddalgi/<내 id>/<파일 id>. 다른 기기에서는 눌러 볼 때 받아 와요.
//  · 'ddalgi.vs' = {uid, at: 어디까지 받았나, h: {id: 마지막으로 맞춘 모양}, del: 아직 서버에 못 알린 지우기}
//  · 배송지·배송 메시지는 서버에 안 올려요(이 기기에 잠가 둔 것).
// 서버에 표가 아직 없으면 조용히 쉬어요 → 예전처럼 이 기기에만 저장돼요.
window.VSync = (() => {
  const T = 'ai_vault', BK = 'ddalgi', KEY = 'ddalgi.vs';
  let off = false, noFiles = false, chain = Promise.resolve(false), lastPull = 0, soonT = 0;
  const on = () => !!(!off && sb && saving());
  const from = () => (RAW_FROM || sb.from.bind(sb))(T); // 📜 기록에는 안 적어요
  const S = () => { const s = store(KEY, {}); return s.uid === user.id ? { at: '1970-01-01T00:00:00Z', h: {}, del: [], ...s } : { uid: user.id, at: '1970-01-01T00:00:00Z', h: {}, del: [] }; };
  const save = f => { const s = S(); f(s); keep(KEY, s); }; // 읽고 바로 쓰기(기다림이 없어서 서로 안 덮어요)
  const hash = v => { const t = JSON.stringify(v); let h = 5381; for (let i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + '.' + t.length; };
  const fail = (where, e) => {
    if (/42P01|PGRST205/.test(e?.code || '')) { off = true; return; } // 표가 아직 없음
    noteErr(where, e);
  };
  const fmark = f => f.np ? 'p' + f.np : 1; // 파일을 어디까지 맞췄나: 1 = 원본만, p3 = 쪽 그림 3장까지 (v0.42.0)
  const newId = () => 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const mine = async st => (await IDB.all(st).catch(() => []) || []).filter(x => x.uid === user.id);

  // 서버에 올릴 대화: 큰 화면 사진(글자로 된 그림)과 배송지 줄은 빼요
  function cleanHtml(h) {
    const d = new DOMParser().parseFromString(h || '', 'text/html');
    d.querySelectorAll('img[src^="data:"]').forEach(i => i.removeAttribute('src'));
    d.querySelectorAll('.kv').forEach(k => { if (/^배송(지| 메시지)$/.test(k.firstElementChild?.textContent.trim() || '')) k.remove(); });
    return d.body.innerHTML;
  }
  const orderOut = ({ addr, msg, ...o }) => o;
  // 작은 것들(글자 저장): 브리핑 · 주문 · 이어 주기
  function smalls() {
    const out = [];
    Object.entries(briefStore()).forEach(([d, b]) => out.push({ id: 'b_' + d, kind: 'brief', data: b }));
    store('ddalgi.orders', []).forEach(o => out.push({ id: o.id, kind: 'order', data: orderOut(o) }));
    for (const [id, k] of [['m_tc', 'ddalgi.taskConvo'], ['m_prices', 'ddalgi.prices']]) { const v = store(k, null); if (v && Object.keys(v).length) out.push({ id, kind: 'meta', data: v }); }
    return out;
  }

  // ── 받기 ──
  async function apply(r) {
    const s = S(), id = r.id, d = r.data || {};
    if (s.del.some(x => x.id === id)) return false; // 내가 방금 지운 것
    const mark = v => save(x => { if (v == null) delete x.h[id]; else x.h[id] = v; });
    if (r.kind === 'convo') {
      if (!r.deleted && s.h[id] === d.up) return false;
      const me = await IDB.get('convos', id).catch(() => null);
      const more = { ...(d.bday ? { bday: d.bday } : {}), ...(d.gone ? { gone: d.gone } : {}), ...(d.cut ? { cut: d.cut } : {}), ag: d.ag || [], ai: d.ai || [] };
      if (isMainId(id) && !r.deleted && me && me.uid === user.id && me.up !== d.up) { // 💬 메인 대화는 갈라 놓지 않고 두 기기 말을 합쳐요 (v0.41.0)
        const you = { ...me, at: d.at, up: d.up, n: d.n || 0, ...more, html: r.html || '' }, all = joinMain(me, you), keys = h => new Set([...parseBox(h).children].map(x => x.dataset.t));
        const yk = keys(you.html), extra = [...keys(all.html)].some(t => !yk.has(t)) || (all.gone || []).some(t => !(you.gone || []).includes(t)) || (s.h[id] !== me.up && me.up > d.up);
        await IDB.put('convos', extra ? { ...all, up: Date.now() } : you); mark(d.up); return true; // 내 말이 더 있으면 합친 것을 다시 올려요
      }
      if (isMainId(id) && r.deleted) { // 메인은 늘 같은 자리를 쓰니, 비운 뒤 새로 시작한 대화까지 지우지 않게 (비우기 전 것만 지워요)
        mark(null); if (!me || me.uid !== user.id || me.at > +new Date(r.updated_at)) return false;
        await IDB.del('convos', id); return true;
      }
      if (me && me.uid === user.id && s.h[id] !== me.up && me.up !== d.up) { // 두 기기에서 따로 이어 말함 → 내 것은 새 대화로 남겨요
        const nid = newId(); await IDB.put('convos', { ...me, id: nid });
        if (CONVO?.id === id) CONVO.id = nid;
      }
      if (r.deleted) { await IDB.del('convos', id); mark(null); return !!me; }
      await IDB.put('convos', { id, uid: user.id, at: d.at, up: d.up, title: d.title || '대화', screen: d.screen, mode: d.mode || '', n: d.n || 0, ...more, html: r.html || '' });
      mark(d.up); return true;
    }
    if (r.kind === 'file') {
      const me = await IDB.get('files', id).catch(() => null);
      if (r.deleted) { if (me) await IDB.del('files', id); mark(null); return !!me; }
      if (!me) await IDB.put('files', { id, uid: user.id, at: d.at, name: d.name, type: d.type || '', size: d.size || 0, convo: d.convo || '', blob: null, ...(d.np ? { np: d.np, pt: d.pt || d.np } : {}) });
      else if (d.np && !me.np) await IDB.put('files', { ...me, np: d.np, pt: d.pt || d.np }); // 다른 기기에서 쪽 그림을 만들었어요
      mark(fmark(d)); return !me;
    }
    if (r.kind === 'brief') {
      const day = id.slice(2), st = briefStore(), was = st[day];
      if (r.deleted) { delete st[day]; localStorage.setItem(BKEY, JSON.stringify(st)); mark(null); return !!was; }
      if (was && s.h[id] !== hash(was) && (was.at || 0) >= (d.at || 0)) return false; // 내 것이 더 새것
      st[day] = d; Object.keys(st).sort().slice(0, -30).forEach(k => delete st[k]);
      localStorage.setItem(BKEY, JSON.stringify(st)); mark(hash(d)); return !was || hash(was) !== hash(d);
    }
    if (r.kind === 'order') {
      const os = store('ddalgi.orders', []), i = os.findIndex(o => o.id === id), was = os[i];
      if (r.deleted) { if (was) keep('ddalgi.orders', os.filter(o => o.id !== id)); mark(null); return !!was; }
      if (was && s.h[id] !== hash(orderOut(was)) && was.status !== 'ordered') return false; // 이 기기에서 방금 취소·도착으로 바꿈
      if (was) os[i] = { ...was, ...d }; else os.push({ id, ...d });
      keep('ddalgi.orders', os.sort((a, b) => a.at < b.at ? 1 : -1).slice(0, 100)); mark(hash(d)); return true;
    }
    if (r.kind === 'meta') {
      const k = { m_tc: 'ddalgi.taskConvo', m_prices: 'ddalgi.prices' }[id]; if (!k) return false;
      if (r.deleted) { localStorage.removeItem(k); mark(null); return true; }
      const v = { ...d, ...(s.h[id] === hash(store(k, {})) ? {} : store(k, {})) }; keep(k, v); mark(hash(d)); return true;
    }
    return false;
  }
  async function doPull() {
    if (!on()) return false;
    const uid = user.id, was = S().at, since = new Date(Math.max(0, new Date(was) - 30000)).toISOString(); let changed = false, last = was; // 30초 겹쳐 받기: 동시에 올리던 줄을 놓치지 않게(이미 받은 건 건너뛰어요)
    for (let n = 0; ; n += 100) {
      const { data, error } = await from().select('id,kind,data,html,deleted,updated_at').gt('updated_at', since).order('updated_at').order('id').range(n, n + 99);
      if (error) { fail('📦 보관함 받기', error); return changed; }
      if (!on() || user.id !== uid) return changed;
      for (const r of data || []) { if (await apply(r)) changed = true; if (r.updated_at > last) last = r.updated_at; }
      if ((data || []).length < 100) break;
    }
    save(s => { s.at = last; }); lastPull = Date.now(); if (changed) mainFresh(); return changed;
  }

  // ── 올리기 ──
  const up = async rows => { const { error } = await from().upsert(rows.map(r => ({ html: null, deleted: false, ...r, user_id: user.id })), { onConflict: 'user_id,id' }); if (error) { fail('📦 보관함 올리기', error); return false; } return true; };
  async function doPush() {
    if (!on()) return false;
    const uid = user.id, still = () => on() && user.id === uid;
    // ① 지우기
    const del = S().del;
    if (del.length) {
      for (let i = 0; i < del.length; i += 100) if (!await up(del.slice(i, i + 100).map(x => ({ id: x.id, kind: x.kind, data: {}, deleted: true })))) return false;
      const fs = del.filter(x => x.kind === 'file').flatMap(x => [`${uid}/${x.id}`, ...Array.from({ length: x.np || 0 }, (_, i) => `${uid}/${x.id}_p${i + 1}`)]);
      if (fs.length && !noFiles) { const { error } = await sb.storage.from(BK).remove(fs); if (error) { fail('📦 파일 지우기', error); return false; } }
      save(s => { const ids = new Set(del.map(x => x.id)); s.del = s.del.filter(x => !ids.has(x.id)); ids.forEach(i => delete s.h[i]); });
    }
    // ② 브리핑·주문처럼 작은 것
    const small = smalls().map(r => ({ ...r, _h: hash(r.data) })).filter(r => S().h[r.id] !== r._h);
    if (small.length) { if (!still() || !await up(small.map(({ _h, ...r }) => r))) return false; save(s => small.forEach(r => { s.h[r.id] = r._h; })); }
    // ③ 대화 (하나씩 — 길 수 있어서)
    for (const c of (await mine('convos')).filter(c => S().h[c.id] !== c.up)) {
      if (!still() || !await up([{ id: c.id, kind: 'convo', data: { at: c.at, up: c.up, title: c.title, screen: c.screen, mode: c.mode || '', n: c.n || 0, ...(c.bday ? { bday: c.bday } : {}), ...(c.gone?.length ? { gone: c.gone } : {}), ...(c.cut ? { cut: c.cut } : {}), ag: c.ag || [], ai: c.ai || [] }, html: cleanHtml(c.html) }])) return false;
      save(s => { s.h[c.id] = c.up; });
    }
    // ④ 사진·파일: 알맹이 먼저, 이름표는 그다음
    if (!noFiles) for (const f of (await mine('files')).filter(f => (f.blob || f.pages) && S().h[f.id] !== fmark(f))) {
      if (!still()) return false;
      let error = null;
      if (!S().h[f.id]) ({ error } = await sb.storage.from(BK).upload(`${uid}/${f.id}`, f.blob, { upsert: true, contentType: f.type || 'application/octet-stream' }));
      for (let i = 0; i < (f.np || 0) && !error; i++) if (f.pages?.[i]) ({ error } = await sb.storage.from(BK).upload(`${uid}/${f.id}_p${i + 1}`, f.pages[i], { upsert: true, contentType: f.pages[i].type })); // 📄 쪽 그림
      if (error) { if (/bucket not found/i.test(error.message || '')) noFiles = true; else fail('📦 파일 올리기', error); break; }
      if (S().del.some(x => x.id === f.id)) continue; // 올리는 사이에 지움
      if (!await up([{ id: f.id, kind: 'file', data: { at: f.at, name: f.name, type: f.type, size: f.size, convo: f.convo || '', ...(f.np ? { np: f.np, pt: f.pt || f.np } : {}) } }])) return false;
      save(s => { s.h[f.id] = fmark(f); });
    }
    return true;
  }
  const run = f => chain = chain.catch(() => false).then(f).catch(e => { console.warn('[딸기] 보관함 맞추기', e); return false; });
  // 받기만(방금 받았으면 쉬기) · 받고 올리기 · 조금 뒤에
  const pull = (gap = 5000) => run(() => Date.now() - lastPull < gap ? false : doPull());
  const sync = () => run(async () => { const c = await doPull(); await doPush(); return c; });
  const soon = (ms = 4000) => { clearTimeout(soonT); soonT = setTimeout(sync, ms); };
  const wait = ms => on() ? Promise.race([pull(), new Promise(r => setTimeout(r, ms, false))]) : Promise.resolve(false);

  // 지우기: 이 기기에서 지우고, 서버에 알려서 다른 기기에서도 지워요
  function del(kind, id, np = 0) { if (!saving()) return; save(s => { s.del = [...s.del.filter(x => x.id !== id), { id, kind, ...(np ? { np } : {}) }]; }); soon(300); }
  // 📦 보관함 모두 비우기 (모든 기기, 메인 대화는 남겨요). 인터넷이 안 되면 false
  async function wipeAll() {
    if (!on() || !navigator.onLine) return false;
    await run(() => doPull());
    if (!on()) return false;
    const list = [...(await mine('convos')).filter(x => !keepOnWipe(x)).map(x => ({ id: x.id, kind: 'convo' })), ...(await mine('files')).filter(x => !keepOnWipe(x)).map(x => ({ id: x.id, kind: 'file', ...(x.np ? { np: x.np } : {}) })), ...smalls().filter(x => x.id !== 'm_prices').map(x => ({ id: x.id, kind: x.kind }))];
    save(s => { const ids = new Set(list.map(x => x.id)); s.del = [...s.del.filter(x => !ids.has(x.id)), ...list]; });
    for (const x of list) if (x.kind === 'convo' || x.kind === 'file') await IDB.del(x.kind === 'convo' ? 'convos' : 'files', x.id).catch(() => {});
    ['ddalgi.briefs', 'ddalgi.orders', 'ddalgi.taskConvo'].forEach(k => localStorage.removeItem(k));
    return await run(doPush);
  }
  // 아직 서버에 못 올린 대화·파일 수
  async function pending() { const h = S().h; return (await mine('convos')).filter(c => h[c.id] !== c.up).length + (await mine('files')).filter(f => !h[f.id]).length; }
  // 다른 기기에서 넣은 사진·파일을 받아서 이 기기에도 둬요
  async function fetchFile(id) {
    if (!on() || noFiles) return null;
    const { data, error } = await sb.storage.from(BK).download(`${user.id}/${id}`);
    if (error || !data) return null;
    const r = await IDB.get('files', id).catch(() => null); if (!r) return null;
    const blob = r.type && data.type !== r.type ? data.slice(0, data.size, r.type) : data;
    await IDB.put('files', { ...r, blob }).catch(() => {}); return blob;
  }
  // 📄 다른 기기에서 만든 쪽 그림 한 장 받기 (i는 0부터)
  async function fetchPage(id, i) {
    if (!on() || noFiles) return null;
    const { data, error } = await sb.storage.from(BK).download(`${user.id}/${id}_p${i + 1}`); return error ? null : data;
  }
  const synced = id => !!S().h[id];

  document.addEventListener('visibilitychange', () => { if (on()) document.hidden ? (flushConvo(), soon(0)) : sync(); });
  addEventListener('focus', () => { if (on()) pull(15000); });
  addEventListener('online', () => { if (on()) sync(); });
  if (sb && !DEMO) sb.auth.onAuthStateChange((ev, ses) => { if (ses?.user) setTimeout(() => { off = false; if (on()) sync(); }, 1500); });
  return { get on() { return on(); }, pull, sync, soon, wait, del, wipeAll, pending, fetchFile, fetchPage, synced };
})();
