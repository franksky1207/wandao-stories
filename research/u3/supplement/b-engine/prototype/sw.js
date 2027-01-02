import {root,release,get,verify} from './store.js';
const SHELL='wandao-u3-shell-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll([root+'test/',root+'game/',root+'store.js',root+'app.js'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
const match=u.pathname.match(/^\/wandao-stories\/res\/(test|game)\/([12])\/(map|skill|extra)$/);if(match){e.respondWith((async()=>{const m=await release(match[1],+match[2]),r=m?.files.find(x=>x.id===match[3]);if(!r||!await verify(r))return new Response('missing or corrupt',{status:503});return new Response(await get('blobs',r.sha256),{headers:{'Content-Type':r.mime}});})());return;}
if([root+'test/',root+'game/',root+'store.js',root+'app.js'].includes(u.pathname))e.respondWith(fetch(e.request).catch(()=>caches.open(SHELL).then(c=>c.match(u.pathname))));
});
