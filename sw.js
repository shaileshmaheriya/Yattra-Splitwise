/* Yaatra Split service worker: works offline after the first visit. Bump VERSION to push an update. */
var VERSION='yaatra-split-v13';
var SHELL=['./','index.html','jspdf.umd.min.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
var FRESH=/\/(firebase-config|cloud)\.js$/;
var SDK='https://www.gstatic.com/firebasejs/10.14.1/';
var SDKFILES=['firebase-app.js','firebase-auth.js','firebase-firestore.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(VERSION).then(function(c){
  return c.addAll(SHELL).then(function(){
    /* best effort: keep the sharing library for offline use, never block the install */
    return Promise.all(['firebase-config.js','cloud.js'].map(function(f){return c.add(f).catch(function(){})}).concat(SDKFILES.map(function(f){return c.add(SDK+f).catch(function(){})})));
  });
}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VERSION}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  var r=e.request;if(r.method!=='GET')return;
  var u=new URL(r.url);
  /* Live database and sign-in traffic must never be cached or touched here. */
  if(u.origin!==location.origin&&u.hostname!=='www.gstatic.com'&&u.hostname!=='fonts.googleapis.com'&&u.hostname!=='fonts.gstatic.com')return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(function(res){var cp=res.clone();caches.open(VERSION).then(function(c){c.put('index.html',cp)});return res}).catch(function(){return caches.match('index.html')}));
    return;
  }
  if(u.origin===location.origin&&FRESH.test(u.pathname)){
    e.respondWith(fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(VERSION).then(function(c){c.put(r,cp)})}return res}).catch(function(){return caches.match(r)}));
    return;
  }
  e.respondWith(caches.match(r).then(function(hit){
    if(hit)return hit;
    return fetch(r).then(function(res){if(res&&res.ok){var cp=res.clone();caches.open(VERSION).then(function(c){c.put(r,cp)})}return res}).catch(function(){return hit});
  }));
});
