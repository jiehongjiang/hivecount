/* 蜂巢记账 service worker：离线缓存（app shell） */
const CACH='hivecount-v1';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACH).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACH).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // 只接管同源 GET；WebDAV / 外部请求一律放行，不做缓存
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(
    caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{
      const copy=res.clone();caches.open(CACH).then(c=>c.put(e.request,copy));return res;
    }).catch(()=>caches.match('./index.html')))
  );
});
