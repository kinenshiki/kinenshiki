// 我如古 区域地図：電波が弱くても地図が見えるように、見た地図をスマホに残す
const PAGE='chizu-page-v1',LIB='chizu-lib-v1',TILE='chizu-tile-v1',MAXT=4000;
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const keep=[PAGE,LIB,TILE];for(const k of await caches.keys())if(k.startsWith('chizu-')&&!keep.includes(k))await caches.delete(k);
  await self.clients.claim();})()));
let n=0;
async function trim(c){if(++n%60)return;const ks=await c.keys();for(let i=0;i<ks.length-MAXT;i++)await c.delete(ks[i]);}
async function cacheFirst(req,name,isTile){const c=await caches.open(name);const hit=await c.match(req);if(hit)return hit;
  const r=await fetch(req);if(r&&(r.ok||r.type==='opaque')){c.put(req,r.clone());if(isTile)trim(c);}return r;}
async function pageNet(req){const c=await caches.open(PAGE),key=new URL(req.url);key.search='';key.hash='';
  try{const r=await Promise.race([fetch(req),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),6000))]);if(r&&r.ok)c.put(key.href,r.clone());return r;}
  catch(e){const hit=await c.match(key.href);if(hit)return hit;throw e;}}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.hostname==='cyberjapandata.gsi.go.jp'){e.respondWith(cacheFirst(req,TILE,true));return;}
  if(u.hostname==='cdnjs.cloudflare.com'&&u.pathname.includes('/leaflet/')){e.respondWith(cacheFirst(req,LIB,false));return;}
  if(u.origin===self.location.origin&&/\/chizu(\.html|-icon\.png)$/.test(u.pathname)){e.respondWith(pageNet(req));return;}
});
