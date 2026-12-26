// ---------- the player's own hero ----------
// models/own.bin is a second hero, encrypted (scripts/own_hero.mjs). Whoever opens the personal link (…/#hero=key) once keeps the key in that browser and plays as that hero from then on; other visitors see models/hero.glb.
// Files imported before the link existed (IndexedDB) still work. The file must have the skeleton of scripts/hero_build.py (kit/hero.js moves its bones by name).
const MYHERO=(()=>{const NAME='tc3dHero';
 // one store with one entry: the file
 const db=(mode,job)=>new Promise((ok,no)=>{const q=indexedDB.open(NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const d=q.result,t=d.transaction('f',mode),r=job(t.objectStore('f'));t.oncomplete=()=>{d.close();ok(r.result)};t.onabort=t.onerror=()=>{d.close();no(t.error)}}});
 const parse=async b=>{const gl=await new GLTFLoader().parseAsync(b,'');let m=null;gl.scene.traverse(x=>{if(x.isSkinnedMesh)m=x});const has=n=>m&&m.skeleton.bones.some(q=>q.name===n);
  if(!['pelvis','spine_03','head','hand_l','fing1_l','thumb_02_r','foot_r','ball_l'].every(has)||!m.material.map)throw new Error('not a hero file');return gl};
 {const h=location.hash.match(/^#hero=([\w-]{43})$/);if(h){QSTORE.set('tc3dHeroKey',h[1]);QSTORE.set(NAME,'1');/* core/preload.js: no need to fetch the built-in hero */history.replaceState(null,'',location.pathname+location.search)}}
 const key=QSTORE.get('tc3dHeroKey'),bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
 // AES-GCM: the first 12 bytes of the file are the nonce
 open=async()=>{const r=await fetch('models/own.bin');if(!r.ok)throw new Error('own.bin '+r.status);const b=await r.arrayBuffer(),k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['decrypt']);return crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},k,new Uint8Array(b,12))};
 const o={on:!!key||QSTORE.get(NAME)==='1',
  // the built-in hero comes back if the file is gone, broken or the key does not fit
  load:async()=>{if(key)try{return await parse(await open())}catch(e){console.warn('own hero',e)}
   if(QSTORE.get(NAME)==='1')try{const b=await db('readonly',s=>s.get('hero'));if(b)return await parse(b)}catch(e){console.warn('own hero',e)}return glb('models/hero.glb')}};
 return o})();
