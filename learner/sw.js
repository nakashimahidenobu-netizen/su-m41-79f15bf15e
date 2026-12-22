/* SpeakUp v49 service worker：オフラインで開けるようにする。データは送信しない。 */
const CACHE='speakup-v64',FONT='speakup-fonts-1';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./img/mind.webp','./img/wave.webp','./img/logo.webp','./fonts/maru-pv.woff2','./fonts/yomogi-pv.woff2','./fonts/mincho-pv.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^speakup-v\d+$/.test(k)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){ /* ページ本体：ネットを先に見て、つながらなければ保存した版を出す */
  e.respondWith(fetch(r,{cache:'reload'}).then(res=>{const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));return res}).catch(()=>caches.match('./index.html')));return}
 e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();if(res.ok)caches.open(r.url.includes('/fonts/')?FONT:CACHE).then(c=>c.put(r,cp));return res})))});
