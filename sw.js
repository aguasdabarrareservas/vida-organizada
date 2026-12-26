/* Faz o app abrir sem internet. Não guarda nem lê seus registros: eles ficam no banco do aparelho. */
const NOME='vida-organizada-app-1.0',FONTES='vida-organizada-fontes';
const BASE=['./','manifest.webmanifest','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NOME).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(n=>n.startsWith('vida-organizada-app-')&&n!=NOME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
/* Página: tenta a versão nova; sem internet ou com rede lenta, usa a guardada */
async function pagina(){
 const c=await caches.open(NOME),guardada=await c.match('./');
 const rede=fetch('./',{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put('./',r.clone());return r});
 if(!guardada)return rede;
 const r=await Promise.race([rede.catch(()=>null),new Promise(k=>setTimeout(k,3000,null))]);
 rede.catch(()=>{});return r?.ok?r:guardada}
async function guardado(req,nome){const c=await caches.open(nome),a=await c.match(req);if(a)return a;const r=await fetch(req);if(r.ok)await c.put(req,r.clone());return r}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET')return;
 if(u.origin==location.origin){if(e.request.mode=='navigate')e.respondWith(pagina());else e.respondWith(guardado(e.request,NOME))}
 else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(guardado(e.request,FONTES))});
