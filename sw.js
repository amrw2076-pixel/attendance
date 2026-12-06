var C="att-v21",SHELL=["./","index.html","manifest.webmanifest","icon-192.png","https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return Promise.all(SHELL.map(function(u){var x=u.indexOf("http")===0;return fetch(new Request(u,x?{mode:"no-cors"}:{cache:"reload"})).then(function(r){return c.put(u,r)}).catch(function(){})}))}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
/* الفتح من الكاش فورًا (حتى مع نت ضعيف) والتحديث بيتم في الخلفية. غيّر رقم att-v عند كل نشر عشان الكل ياخد النسخة الجديدة */
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
 if(u.hostname.indexOf("firestore.googleapis.com")>=0||u.hostname.indexOf("identitytoolkit")>=0||u.hostname.indexOf("securetoken")>=0||u.hostname.indexOf("tile.openstreetmap")>=0)return;
 e.respondWith(caches.match(r,{ignoreSearch:true}).then(function(m){
  var net=fetch(r).then(function(res){if(res&&(res.ok||res.type==="opaque")){var k=res.clone();caches.open(C).then(function(c){c.put(r,k)})}return res}).catch(function(){return null});
  if(m){e.waitUntil(net);return m}
  return net.then(function(res){return res||(r.mode==="navigate"?caches.match("index.html"):Response.error())})}))});
