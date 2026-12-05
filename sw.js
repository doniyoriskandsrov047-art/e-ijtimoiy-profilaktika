/* E-ijtimoiy profilaktika: interaktiv yordamçi — oflayn qatlam
   Usul: avval tarmoq, keyin xotira (network-first).
   Yaʼni aloqa bölsa doim eng sönggi nusxa köriladi; aloqa yöq bölsa
   oxirgi marta oçilgan nusxa xotiradan beriladi. */
var CACHE = "eprof-ced7eae70a5a";
var FILES = ["./", "./index.html", "./manifest.webmanifest",
             "./pwa-192.png", "./pwa-512.png", "./pwa-512-mask.png"];
var TIMEOUT = 3500;

self.addEventListener("install", function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    return c.addAll(FILES).catch(function(){ return c.add("./index.html"); });
  }).then(function(){ return self.skipWaiting(); }));
});

self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){ return k===CACHE ? null : caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});

self.addEventListener("fetch", function(e){
  var req = e.request;
  if(req.method !== "GET") return;
  if(new URL(req.url).origin !== self.location.origin) return;
  e.respondWith((async function(){
    var cache = await caches.open(CACHE);
    try{
      var net = await Promise.race([
        fetch(req),
        new Promise(function(_,rej){ setTimeout(function(){ rej(new Error("muddat")); }, TIMEOUT); })
      ]);
      if(net && net.ok) cache.put(req, net.clone());
      return net;
    }catch(err){
      var hit = await cache.match(req, {ignoreSearch:true});
      if(hit) return hit;
      if(req.mode === "navigate"){
        var idx = await cache.match("./index.html");
        if(idx) return idx;
      }
      throw err;
    }
  })());
});
