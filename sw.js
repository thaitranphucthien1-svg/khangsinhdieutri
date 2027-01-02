/* ABX PRO – 4.10.6: mở được khi không có mạng, tự lấy bản mới khi có mạng */
const PRE='abx-',CACHE=PRE+'4.10.6';
const ASSETS=["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png", "./apple-touch-icon.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()));});
/* chỉ xóa bản lưu cũ của chính ứng dụng này, không đụng ứng dụng khác cùng địa chỉ */
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PRE)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const base=new URL('./',self.registration.scope).pathname;if(!u.pathname.startsWith(base))return;
 const mine=q=>caches.open(CACHE).then(c=>c.match(q,{ignoreSearch:true}));
 /* Trang: lấy bản mới; mạng chậm quá 2,5 giây hoặc mất mạng thì mở ngay bản đã lưu */
 if(r.mode==='navigate'){const net=fetch(r.url,{cache:'no-cache'}).then(res=>{if(res.ok&&(u.pathname===base||u.pathname===base+'index.html')){const cp=res.clone();caches.open(CACHE).then(c=>c.put('./index.html',cp));}return res;});
  const saved=()=>mine('./index.html');
  e.respondWith(Promise.race([net,new Promise(k=>setTimeout(k,2500)).then(saved).then(h=>h||net)]).catch(()=>saved()));e.waitUntil(net.catch(()=>{}));return;}
 e.respondWith(mine(r).then(hit=>hit||fetch(r)));});
