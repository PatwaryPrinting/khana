// স্মার্ট খানা জরিপ: অ্যাপের ফাইল ফোনে রাখা থাকে। অ্যাডমিন "ক্লায়েন্টকে আপডেট পাঠান" দিলে তবেই ফোনে নতুন ফাইল আসে।
const C='khana-app';
const FILES=['./','index.html','app.js','conv.js','config.js','jszip.min.js','manifest.json','logo-96.png','logo-192.png','app-192.png','app-512.png','install.html','fonts/NotoSansBengali-Regular.ttf','fonts/NotoSansBengali-Bold.ttf'];
const SHELL=new Set(FILES.map(f=>new URL(f,self.registration.scope).pathname));
async function fill(force){const c=await caches.open(C);await Promise.all(FILES.map(async f=>{if(!force&&await c.match(f,{ignoreSearch:true}))return;try{const r=await fetch(f,{cache:'reload'});if(r.ok)await c.put(f,r)}catch(e){}}))}
self.addEventListener('install',e=>{e.waitUntil(fill(false).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='khana-fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data&&e.data.t==='refresh'){e.waitUntil(fill(true).then(()=>{if(e.ports[0])e.ports[0].postMessage({ok:true})}))}});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  if(/version\.json$/.test(u.pathname)){e.respondWith(fetch(r,{cache:'no-store'}));return}
  const p=r.mode==='navigate'?new URL('./',self.registration.scope).pathname:u.pathname;
  if(SHELL.has(p)||r.mode==='navigate'){const key=r.mode==='navigate'&&!/install\.html$/.test(u.pathname)?'./':r;
   e.respondWith(caches.open(C).then(c=>c.match(key,{ignoreSearch:true}).then(m=>m||fetch(r).then(res=>{if(res.ok&&r.mode!=='navigate')c.put(r,res.clone());return res}))).catch(()=>fetch(r)));return}
  e.respondWith(fetch(r).catch(()=>caches.match(r,{ignoreSearch:true})));return}
 if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(caches.open('khana-fonts').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))))}});
