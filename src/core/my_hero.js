// ---------- the player's own hero ----------
// A .glb picked on the main menu replaces the built-in hero in this browser only. It is kept in IndexedDB and never sent anywhere; other visitors keep seeing models/hero.glb.
// The file must have the skeleton of scripts/hero_build.py (kit/hero.js moves its bones by name).
const MYHERO=(()=>{const NAME='tc3dHero',say=t=>{const m=$('hmsg');m.textContent=t;m.hidden=!t};
 // one store with one entry: the file
 const db=(mode,job)=>new Promise((ok,no)=>{const q=indexedDB.open(NAME,1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onerror=()=>no(q.error);
  q.onsuccess=()=>{const d=q.result,t=d.transaction('f',mode),r=job(t.objectStore('f'));t.oncomplete=()=>{d.close();ok(r.result)};t.onabort=t.onerror=()=>{d.close();no(t.error)}}});
 const parse=async b=>{const gl=await new GLTFLoader().parseAsync(b,'');let m=null;gl.scene.traverse(x=>{if(x.isSkinnedMesh)m=x});const has=n=>m&&m.skeleton.bones.some(q=>q.name===n);
  if(!['pelvis','spine_03','head','hand_l','fing1_l','thumb_02_r','foot_r','ball_l'].every(has)||!m.material.map)throw new Error('not a hero file');return gl};
 const o={on:QSTORE.get(NAME)==='1',
  // the built-in hero comes back if the stored file is gone or broken
  load:async()=>{if(o.on)try{const b=await db('readonly',s=>s.get('hero'));if(b)return await parse(b);o.mark(false)}catch(e){console.warn('own hero',e)}return glb('models/hero.glb')},
  mark(v){o.on=v;QSTORE.set(NAME,v?'1':'0');$('hback').hidden=!v},
  async put(file){say('正在匯入…');let b;try{b=await file.arrayBuffer();await parse(b)}catch(e){say('這個檔案不是主角檔，請選「我的主角.glb」');return}
   try{await db('readwrite',s=>s.put(b,'hero'));navigator.storage?.persist?.().catch(()=>{})}catch(e){say('這個瀏覽器不能存檔案，請關掉無痕模式再試');return}
   o.mark(true);say('匯入好了，重新載入中…');location.reload()},
  async drop(){say('正在換回…');o.mark(false);try{await db('readwrite',s=>s.delete('hero'))}catch(e){}location.reload()}};
 $('hback').hidden=!o.on;$('hpick').onclick=()=>$('hfile').click();$('hback').onclick=()=>o.drop();$('hfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)o.put(f)};
 return o})();
