const CACHE='veilleurs-archipel-v2.03';
const ASSETS=['./','./index.html','./style.css','./gear.css','./build.css','./identity.css','./extras.css','./gear.js','./build.js','./identity.js','./voyage.js','./world.js','./actors.js','./camp.js','./items.js','./trees.js','./sound.js','./ground.js','./play.js','./render.js','./ui.js','./controls.js','./app.webmanifest','./icon.png','./head.woff2','./bold.woff2','./body.woff2'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(path=>new Request(path,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('veilleurs-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Chemins relatifs au dossier du jeu, pour fonctionner aussi dans un sous-dossier (ex. /les-veilleurs/).
const scope=new URL(self.registration.scope).pathname;
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==location.origin||!url.pathname.startsWith(scope))return;
 const path='./'+url.pathname.slice(scope.length);
 if(ASSETS.includes(path))event.respondWith(caches.match(event.request,{ignoreSearch:true}).then(response=>response||fetch(event.request)));
 // L'édition admin n'est mise en cache que chez qui l'ouvre : réseau d'abord, copie hors ligne ensuite.
 else if(path==='./admin/'||path==='./admin/index.html')event.respondWith(fetch(event.request).then(response=>{const copy=response.clone();if(response.ok)caches.open(CACHE).then(c=>c.put(event.request,copy));return response}).catch(()=>caches.match(event.request,{ignoreSearch:true})));
});
