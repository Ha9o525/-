var CACHE='dalil-v1';
var FILES=["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-512.png"];
self.addEventListener('install',function(e){
 e.waitUntil(caches.open(CACHE).then(function(c){
  return c.addAll(FILES.map(function(u){return new Request(u,{cache:'reload'})}));
 }).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
 e.waitUntil(caches.keys().then(function(keys){
  return Promise.all(keys.filter(function(k){return k.indexOf('dalil-')===0&&k!==CACHE}).map(function(k){return caches.delete(k)}));
 }).then(function(){return self.clients.claim()}));
});
/* Saved copy first, then refresh it in the background when online */
self.addEventListener('fetch',function(e){
 var req=e.request;
 if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
 e.respondWith(caches.open(CACHE).then(function(c){
  return c.match(req,{ignoreSearch:true}).then(function(hit){
   var net=fetch(req.url,{cache:'no-cache'}).then(function(res){
    if(res.ok&&!res.redirected)return c.put(req,res.clone()).then(function(){return res});
    return res;
   });
   if(hit){e.waitUntil(net.catch(function(){}));return hit}
   return net;
  });
 }));
});
