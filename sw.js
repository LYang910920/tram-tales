'use strict'
const version='dd-journey-d4718909b852b2b9'
const shell=['./index.html',...["apple-180.png","icon-192.png","icon-512.png","manifest.webmanifest","welcome.webp"]]
const home=new URL('./index.html',self.location).href
const paths=new Set(shell.map(p=>new URL(p,self.location).href))
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(shell.map(p=>new Request(p,{cache:'reload',credentials:'omit',redirect:'error'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k.startsWith('dd-journey-')&&k!==version)await caches.delete(k)
})()))
self.addEventListener('fetch',e=>{
 const r=e.request
 const u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==self.location.origin)return
 // Navigation requests can carry a fragment in some WebViews. Match the
 // shell independently of both query parameters and the invitation.
 u.search='';u.hash=''
 if(r.mode==='navigate'&&(u.href===self.registration.scope||u.href===home)){
  e.respondWith((async()=>{
   const c=await caches.open(version)
   try{
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),4800)
    try{
     const res=await fetch(r,{signal:ctl.signal,cache:'no-cache'})
     if(res.ok&&(res.headers.get('content-type')||'').includes('text/html'))return res
    }finally{clearTimeout(timer)}
   }catch{}
   return (await c.match(home))||fetch(r)
  })())
 }else if(paths.has(u.href)){
  e.respondWith((async()=>await (await caches.open(version)).match(u.href)||fetch(r))())
 }
})

