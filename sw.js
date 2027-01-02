// 화면 파일만 휴대폰에 담아 바로 열리게 함. 가계부 내역은 다루지 않음
const NAME='ledger-ed615da6',FILES=['./','app.js','app.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','badge.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('ledger-')&&n!==NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(d.t||'가계부 · 새 소식',{body:d.b||'눌러서 확인해 주세요.',icon:'icon-192.png',badge:'badge.png',lang:'ko',data:{go:d.g||'book'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const go=(e.notification.data||{}).go||'book';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>x.url.startsWith(self.registration.scope));if(c){c.postMessage({go});return c.focus()}return self.clients.openWindow(self.registration.scope+'?go='+go)}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.open(NAME).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
