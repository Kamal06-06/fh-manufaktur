/* FH Manufaktur – lädt App-Dateien immer frisch vom Netz (kein Browser-Cache), Serveraufrufe werden nie zwischengespeichert. v2 */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;const u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
  e.respondWith(fetch(r,{cache:'no-store'}).catch(()=>fetch(r)))});
