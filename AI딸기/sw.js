// 딸기 서비스 워커 (19단계, H6에 📤 공유하기 받기 더함)
// AI 비서와 같은 계정·같은 알림 서버라서, 이 기기를 등록하면 AI 비서가 보내는 알림(아침 브리핑·반복 알림·PC 일꾼 소식)이 딸기로도 와요.
// 파일은 저장해 두지 않아요 — 늘 인터넷에서 새 코드를 받아요.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(clients.claim()));

// AI 비서용 주소(./?brief=1, ./?tab=work …)를 딸기 화면으로 바꿔요
function where(d) {
  const u = d.url || './', t = d.title || '';
  if (/^✋/.test(t) || /tab=work/.test(u)) return './?s=3';   // PC 일꾼 일 → 🌐 브라우저
  if (/brief=1/.test(u) || /아침 브리핑/.test(t)) return './?s=1&brief=1'; // ☀️ 브리핑
  return './?s=1';                                              // 나머지 → 대화
}

// 📤 다른 앱에서 「공유하기 → 딸기」(글·링크·녹음 파일·사진·PDF) — H6, AI 비서와 같은 방식
// manifest의 share_target이 ./share 로 보내면 'ai-share' 보관 칸에 잠깐 두고 앱을 ?shared=1로 열어요.
// 앱(school.js takeShare)이 꺼내 쓰고 바로 지워요: 녹음 → 회의록 노트(받아쓰기·요약), 긴 글 → 회의록 노트, 짧은 글·사진·PDF → 💬 대화
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'POST' || !new URL(r.url).pathname.endsWith('/share')) return; // 나머지는 그냥 인터넷에서
  e.respondWith((async () => {
    try {
      const fd = await r.formData(), c = await caches.open('ai-share');
      for (const k of await c.keys()) await c.delete(k);
      const files = fd.getAll('f').filter(f => f && typeof f === 'object' && f.size);
      await c.put('/__share/meta', new Response(JSON.stringify({ title: fd.get('title') || '', text: fd.get('text') || '', url: fd.get('url') || '', files: files.map(f => ({ name: f.name, type: f.type, size: f.size })) })));
      for (let i = 0; i < files.length; i++) await c.put('/__share/f' + i, new Response(files[i], { headers: { 'content-type': files[i].type || 'application/octet-stream' } }));
    } catch (_) {}
    return Response.redirect(new URL('./?s=1&shared=1', self.registration.scope).href, 303);
  })());
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch (_) { d = { title: '딸기', body: e.data ? e.data.text() : '' }; }
  const ask = /^✋/.test(d.title || ''); // 허락이 필요한 일은 알림에서 바로 허락·안 함
  e.waitUntil(self.registration.showNotification(d.title || '딸기', {
    body: d.body || '',
    tag: d.tag || 'ddalgi',
    icon: 'icon-192.png',
    badge: 'badge.png',
    requireInteraction: ask,
    data: { url: where(d) },
    actions: ask ? [{ action: 'yes', title: '✅ 허락' }, { action: 'no', title: '🚫 안 함' }] : [],
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  let url = e.notification.data?.url || './?s=1';
  if (e.action === 'yes' || e.action === 'no') url = './?s=3&ans=' + e.action;
  url = new URL(url, self.registration.scope).href;
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(ws => {
    const w = ws.find(x => x.url.startsWith(self.registration.scope));
    if (w) { w.navigate(url); return w.focus(); }
    return clients.openWindow(url);
  }));
});
