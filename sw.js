/* ABX PRO – service worker: mở được khi không có mạng, tự cập nhật khi có mạng */
const CACHE='abx-v4.10.0';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 /* Trang: lấy bản mới; mạng chậm quá 2,5 giây hoặc mất mạng thì mở ngay bản đã lưu */
 if(r.mode==='navigate'){const net=fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}return res;});
  const saved=()=>caches.match('./index.html');
  e.respondWith(Promise.race([net,new Promise(k=>setTimeout(k,2500)).then(saved).then(h=>h||net)]).catch(()=>saved()));e.waitUntil(net.catch(()=>{}));return;}
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(r,cp));}return res;}).catch(()=>hit);return hit||net;}));});
