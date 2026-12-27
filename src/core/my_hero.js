// ---------- two links, two heroes ----------
// The plain address plays as models/hero.glb (the man). The personal link (…/#hero=key) plays as models/own.bin, a second hero that is encrypted (scripts/own_hero.mjs).
// The address alone decides, nothing is remembered: the key stays in it, so that a reload (another part of the city, another quality) keeps the hero.
// The file must have the skeleton of scripts/hero_build.py (kit/hero.js moves its bones by name).
const MYHERO=(()=>{
 const parse=async b=>{const gl=await new GLTFLoader().parseAsync(b,'');let m=null;gl.scene.traverse(x=>{if(x.isSkinnedMesh)m=x});const has=n=>m&&m.skeleton.bones.some(q=>q.name===n);
  if(!['pelvis','spine_03','head','hand_l','fing1_l','thumb_02_r','foot_r','ball_l'].every(has)||!m.material.map)throw new Error('not a hero file');return gl};
 try{for(const k of['tc3dHeroKey','tc3dHero'])localStorage.removeItem(k)}catch(e){}// until 2026-12-27 a browser remembered the link
 addEventListener('hashchange',()=>{if(heroKey()!==key)location.reload()});// one link opened over the other in the same tab
 const key=heroKey(),bytes=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
 // AES-GCM: the first 12 bytes of the file are the nonce
 open=async()=>{const r=await fetch('models/own.bin');if(!r.ok)throw new Error('own.bin '+r.status);const b=await r.arrayBuffer(),k=await crypto.subtle.importKey('raw',bytes(key),'AES-GCM',false,['decrypt']);return crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},k,new Uint8Array(b,12))};
 // the man comes if the file is gone, broken or the key does not fit
 return{load:async()=>{if(key)try{return await parse(await open())}catch(e){console.warn('own hero',e)}return glb('models/hero.glb')}}})();
