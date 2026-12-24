/* اسم الكاش فيه مكان الصفحة، عشان نسخة التجربة ماتلمسش كاش النسخة الأصلية */
var SP=new URL("./",self.location).pathname,C="att-v42"+(SP==="/"?"":SP),SHELL=["./","index.html","manifest.webmanifest","icon-192.png","https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
/* صفحة جاية من تحويل (redirect) المتصفح بيرفض يفتحها من الكاش على بعض الأجهزة، فبنخزن نسخة نضيفة */
function clean(r){return r&&r.redirected?r.blob().then(function(b){return new Response(b,{status:200,headers:r.headers})}):Promise.resolve(r)}
function put(q,r){return clean(r).then(function(x){return caches.open(C).then(function(c){return c.put(q,x)})}).catch(function(){})}
self.addEventListener("install",function(e){e.waitUntil(Promise.all(SHELL.map(function(u){var x=u.indexOf("http")===0;return fetch(new Request(u,x?{mode:"no-cors"}:{cache:"reload"})).then(function(r){if(r.ok||r.type==="opaque")return put(u,r)}).catch(function(){})})).then(function(){return self.skipWaiting()}))});
/* الكاش القديم مابيتمسحش غير لو الصفحة الجديدة اتخزنت فعلاً */
self.addEventListener("activate",function(e){e.waitUntil(caches.open(C).then(function(c){return c.match("index.html").then(function(a){return a||c.match("./")})}).then(function(ok){if(!ok)return;return caches.keys().then(function(k){return Promise.all(k.filter(function(x){if(x===C||x.indexOf("att-")!==0)return false;var sf=x.replace(/^att-v[0-9]+/,"");return sf===(SP==="/"?"":SP)||(sf===""&&SP.indexOf("/test/")<0)}).map(function(x){return caches.delete(x)}))})}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.protocol.indexOf("http")!==0)return;
 if(u.hostname.indexOf("firestore.googleapis.com")>=0||u.hostname.indexOf("identitytoolkit")>=0||u.hostname.indexOf("securetoken")>=0||u.hostname.indexOf("tile.openstreetmap")>=0||u.hostname.indexOf("open-meteo.com")>=0)return;
 /* صوت الروبوت: بيتحمل مرة واحدة ويفضل على الموبايل (اسم الملف فيه رقم النسخة، فمابيتحملش تاني مع كل تحديث) */
 if(u.origin===location.origin&&/\/voice-[mf]-[0-9]+\.js$/.test(u.pathname)){e.respondWith(caches.open("vo8-1").then(function(c){return c.match(r,{ignoreSearch:true}).then(function(m){return m||fetch(r).then(function(res){if(res&&res.ok)c.put(r,res.clone()).catch(function(){});return res})})}).catch(function(){return fetch(r)}));return}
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

/* ===== إرسال التسجيلات المحفوظة والتطبيق مقفول (Background Sync — أندرويد) =====
   بيبعت بحساب الموظف نفسه ونفس قواعد السيرفر. لو فشل، التسجيل بيفضل محفوظ والتطبيق بيبعته لما يتفتح */
function dbO(n,v,up){return new Promise(function(a,b){var q=v?indexedDB.open(n,v):indexedDB.open(n);q.onupgradeneeded=function(e){if(up)up(q.result);else e.target.transaction.abort()};q.onerror=function(){b(q.error)};q.onsuccess=function(){a(q.result)}})}
function dbR(d,s,m,f){return new Promise(function(a,b){var t=d.transaction(s,m),r=f(t.objectStore(s));t.oncomplete=function(){a(r&&r.result)};t.onerror=t.onabort=function(){b(t.error)}})}
function jobs(f,m){return dbO("oqdb",1,function(d){d.createObjectStore("jobs",{keyPath:"id"})}).then(function(d){return dbR(d,"jobs",m||"readonly",f).then(function(r){d.close();return r},function(e){d.close();throw e})})}
function usr(k){return dbO("firebaseLocalStorageDb").then(function(d){return dbR(d,"firebaseLocalStorage","readonly",function(s){return s.getAll()}).then(function(L){d.close();var x=(L||[]).filter(function(q){return String(q.fpk_||q.fbase_key).indexOf("firebase:authUser:"+k)===0})[0];return x?x.value:null},function(e){d.close();throw e})}).catch(function(){return null})}
function tok(u,k,force){var m=u.stsTokenManager||{};if(!force&&m.accessToken&&m.expirationTime>Date.now()+120000)return Promise.resolve(m.accessToken);
 return fetch("https://securetoken.googleapis.com/v1/token?key="+encodeURIComponent(k),{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded"},body:"grant_type=refresh_token&refresh_token="+encodeURIComponent(m.refreshToken||"")}).then(function(r){if(r.status>=500)throw new Error("net");return r.ok?r.json().then(function(j){return j.id_token}):null})}
function enc(v){if(v===null||v===undefined)return{nullValue:null};if(typeof v==="boolean")return{booleanValue:v};if(typeof v==="number")return Math.floor(v)===v?{integerValue:String(v)}:{doubleValue:v};if(typeof v==="string")return{stringValue:v};if(Array.isArray(v))return{arrayValue:{values:v.map(enc)}};return{mapValue:{fields:encF(v)}}}
function encF(o){var r={};Object.keys(o).forEach(function(k){if(o[k]!==undefined)r[k]=enc(o[k])});return r}
function sendJ(j,t){var base="projects/"+j.cfg.p+"/databases/(default)/documents",w={update:{name:base+"/"+j.path,fields:encF(j.data)},currentDocument:{exists:j.op==="update"}};
 if(j.op==="update")w.updateMask={fieldPaths:Object.keys(j.data)};if(j.ts)w.updateTransforms=[{fieldPath:j.ts,setToServerValue:"REQUEST_TIME"}];
 return fetch("https://firestore.googleapis.com/v1/"+base+":commit",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t},body:JSON.stringify({writes:[w]})})}
/* فرق ساعة الموبايل عن السيرفر وقت الإرسال */
function skew(){var a=Date.now();return fetch("manifest.webmanifest?t="+a,{method:"HEAD",cache:"no-store"}).then(function(r){var d=Date.parse(r.headers.get("date")||"");return isNaN(d)||+r.headers.get("age")>0?null:d+500-(a+Date.now())/2}).catch(function(){return null})}
function runJ(){return jobs(function(s){return s.getAll()}).then(function(L){L=(L||[]).filter(function(j){return!j.done&&!j.err}).sort(function(a,b){return a.ms-b.ms});if(!L.length)return;
 return usr(L[0].cfg.k).then(function(u){if(!u)return;L=L.filter(function(j){return (j.au||j.uid)===u.uid});var ok=[],t=null,stop={};
  if(!L.length)return;return skew().then(function(k){if(k!=null)L.forEach(function(j){var o=j.data.oi||j.data.ooi;if(o)o.sk=Math.round((k-(o.of||0))/6e4)});return tok(u,L[0].cfg.k)}).then(function(x){t=x;if(!t)return;
   return L.reduce(function(p,j){return p.then(function(){if(stop[j.path])return;
     return sendJ(j,t).then(function(r){if(r.status===401)return tok(u,j.cfg.k,true).then(function(x){if(!x)return r;t=x;return sendJ(j,t)});return r}).then(function(r){
      if(r.status>=500||r.status===429)throw new Error("net");
      if(r.ok||(r.status===409&&j.op==="create")){j.done=1;if(r.ok)ok.push(j.label)}else{j.err=r.status;stop[j.path]=1}
      return jobs(function(s){return s.put(j)},"readwrite")})})},Promise.resolve())}).then(function(){
    if(ok.length&&self.Notification&&Notification.permission==="granted")return self.registration.showNotification("✅ اتبعت للإدارة",{body:ok.join("، "),icon:"icon-192.png",tag:"oq"})})})})}
function tell(){return self.clients.matchAll({type:"window"}).then(function(L){L.forEach(function(c){c.postMessage({t:"oq"})})})}
self.addEventListener("sync",function(e){if(e.tag!=="oq")return;e.waitUntil(self.clients.matchAll({type:"window"}).then(function(L){if(L.some(function(c){return c.visibilityState==="visible"}))return tell();return runJ().then(tell)}))});
