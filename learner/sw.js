/* SpeakUp v49 service worker：オフラインで開けるようにする。データは送信しない。 */
const CACHE='speakup-v65',FONT='speakup-fonts-1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./img/mind.webp','./img/wave.webp','./img/logo.webp','./fonts/maru-pv.woff2','./fonts/yomogi-pv.woff2','./fonts/mincho-pv.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^speakup-v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){ /* ページ本体：ネットを先に見て、つながらなければ保存した版を出す */
  /* 説明書（guide）はそのページの名前で保存し、アプリ本体の保存を上書きしない */
  const u=new URL(r.url),key=u.href.startsWith(self.registration.scope+'guide/')?u.origin+u.pathname:'./index.html';
  e.respondWith(fetch(r,{cache:'reload'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key,cp))}return res}).catch(()=>caches.match(key).then(m=>m||caches.match('./index.html'))));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(r.url.includes('/fonts/')?FONT:CACHE).then(c=>c.put(r,cp));return res})))});
