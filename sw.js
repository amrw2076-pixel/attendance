var C="att-v24",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
/* صفحة جاية من تحويل (redirect) المتصفح بيرفض يفتحها من الكاش على بعض الأجهزة، فبنخزن نسخة نضيفة */
function clean(r){return r&&r.redirected?r.blob().then(function(b){return new Response(b,{status:200,headers:r.headers})}):Promise.resolve(r)}
function put(q,r){return clean(r).then(function(x){return caches.open(C).then(function(c){return c.put(q,x)})}).catch(function(){})}
self.addEventListener("install",function(e){e.waitUntil(Promise.all(SHELL.map(function(u){var x=u.indexOf("http")===0;return fetch(new Request(u,x?{mode:"no-cors"}:{cache:"reload"})).then(function(r){if(r.ok||r.type==="opaque")return put(u,r)}).catch(function(){})})).then(function(){return self.skipWaiting()}))});
/* الكاش القديم مابيتمسحش غير لو الصفحة الجديدة اتخزنت فعلاً */
self.addEventListener("activate",function(e){e.waitUntil(caches.open(C).then(function(c){return c.match("index.html").then(function(a){return a||c.match("./")})}).then(function(ok){if(!ok)return;return caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))})}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.protocol.indexOf("http")!==0)return;
 if(u.hostname.indexOf("firestore.googleapis.com")>=0||u.hostname.indexOf("identitytoolkit")>=0||u.hostname.indexOf("securetoken")>=0||u.hostname.indexOf("tile.openstreetmap")>=0)return;
 /* ملفات بإصدار ثابت (مكتبات وخطوط): من الكاش من غير نت. صفحة التطبيق: من الكاش فورًا والتحديث في الخلفية. غير كده: الشبكة الأول */
 var fix=u.hostname==="www.gstatic.com"||u.hostname==="cdn.jsdelivr.net"||u.hostname==="cdnjs.cloudflare.com"||u.hostname==="fonts.gstatic.com"||u.hostname==="fonts.googleapis.com",own=u.origin===location.origin;
 function net(){return fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque"))e.waitUntil(put(r,res.clone()));return res})}
 function hit(){return caches.match(r,{ignoreSearch:own})}
 function off(){return hit().then(function(m){return m||(r.mode==="navigate"?caches.match("index.html").then(function(x){return x||caches.match("./")}):null)||Response.error()}).then(function(m){return m||Response.error()})}
 if(fix){e.respondWith(hit().then(function(m){return m||net()}).catch(off));return}
 if(own){var n=net();e.waitUntil(n.catch(function(){}));e.respondWith(hit().then(function(m){return m&&!(r.mode==="navigate"&&m.redirected)?m:n}).catch(off));return}
 e.respondWith(net().catch(off))});
/* الضغط على التنبيه بيفتح التطبيق */
self.addEventListener("notificationclick",function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:"window"}).then(function(L){return L.length?L[0].focus():self.clients.openWindow("./")}))});
