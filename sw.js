const C='v1',F=['./','index.html','app.js','icon.png','manifest.json'];
oninstall=e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)));
onfetch=e=>e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));
