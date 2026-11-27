/* 딸깍 서비스 워커: 웹 알림만 맡는다(화면은 늘 새로 받음). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || '딸깍', {
    body: d.body || '', tag: d.tag || undefined, data: { url: d.url || './' }, icon: '아이콘_180.png', badge: '아이콘_180.png',
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil((async () => {
    const 창들 = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of 창들) {
      if (c.url.startsWith(self.registration.scope)) { c.postMessage({ type: '열기', url }); return c.focus(); }
    }
    return self.clients.openWindow(url);
  })());
});
