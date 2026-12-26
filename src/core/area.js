// ---------- a phone builds one part of the city at a time ----------
// The whole city needs more memory than a phone gives a page. So on a phone the menu comes first and nothing is built until a district is picked; then only what lies round a few stops of its tour is built.
// Going on to a stop elsewhere, or walking out of that part, reloads the page into the next one (AREA.move). A PC builds everything: AREA.on is false and site() and has() always say yes.
// core/areas.json (node scripts/areas.mjs): sites = file → box it fills [x0, x1, z0, z1]; stops = every stop of the tours with its group. vite.config.js puts `if(AREA.site(file))` round each file in src/zones/ that shares no names with others.
// The address may end in ?area=all or ?area=one (kept for the visit): the other way of building, for tests.
const AREA={on:SLIM,pts:[],at:null,
 // metres from the nearest of pts: SITE = hand-made places, DATA = streets and houses, EDGE = go on to the next part. Round one spot (walking or flying freely) they reach further
 SITE:500,DATA:900,EDGE:400,NEXT:300,
 d(x,z){let d=1e9;for(const p of this.pts)d=Math.min(d,Math.hypot(p[0]-x,p[1]-z));return d},
 has(x,z,m=this.DATA){return!this.on||this.d(x,z)<m},
 // any corner of an outline or a line within reach; lines may have long pieces
 near(p,m=this.DATA){if(!this.on)return true;for(let i=0;i<p.length;i++){if(this.d(p[i][0],p[i][1])<m)return true;if(i){const[a,b]=[p[i-1],p[i]],n=Math.floor(Math.hypot(a[0]-b[0],a[1]-b[1])/300);for(let k=1;k<=n;k++)if(this.d(a[0]+(b[0]-a[0])*k/(n+1),a[1]+(b[1]-a[1])*k/(n+1))<m)return true}}return false},
 // the platforms of 五權 and 大慶 stay: the trains stop there
 always:['zones/west/wuquan.js','zones/south/daqing.js'],
 site(f){const b=STOPINFO.sites[f];if(!this.on||!b||this.always.includes(f))return true;return this.pts.some(([x,z])=>Math.hypot(Math.max(b[0]-x,0,x-b[1]),Math.max(b[2]-z,0,z-b[3]))<this.SITE)},
 // which part to build for a place: at = {d: district, n: stop, w: [x,y,z,yaw] when walking, f: [x,z] when flying}
 aim(at){this.at=at;const S=STOPINFO.stops,s=S.find(s=>s.n===at.n)||S.find(s=>s.g===at.d+'0'),P=q=>[[q.look[0],q.look[2]],[q.walk[0],q.walk[2]]],free=at.w?[at.w[0],at.w[2]]:at.f;
  if(free)Object.assign(this,{SITE:850,DATA:1150,EDGE:620,NEXT:550});this.pts=free?[free]:S.filter(q=>q.g===s.g).flatMap(P)},
 stop(n){if(!this.on)return true;const s=STOPINFO.stops.find(s=>s.n===n);return!s||this.d(s.look[0],s.look[2])<this.NEXT},
 // to another part of the city. The graphics memory goes back first: the browser may still hold the old page while the new one loads
 move(at){if(this.gone)return;this.gone=true;try{sessionStorage.setItem('tc3dAt',JSON.stringify(at))}catch(e){}QSTORE.set('tc3dTry','');MENU.travel(at);
  setTimeout(()=>{S.clear();R.dispose();R.forceContextLoss();location.reload()},120)},
 // asked by the loop about once a second: has the visitor left the part that was built?
 edge(){if(!this.on||this.gone||tween||TRD.tr||MENU.open||MENU.busy)return;const w=mode==='walk',x=w?pos.x:orbit.tx,z=w?pos.z:orbit.tz;if(!w&&mode!=='fly'||this.d(x,z)<this.EDGE+(w?0:200))return;
  this.move({d:TOUR.id,n:POIS[idx].n,...w?{w:[pos.x,pos.y,pos.z,yaw],r:ride}:{f:[x,z],o:{...orbit}}})}};
{const q=new URLSearchParams(location.search).get('area');if(q)try{sessionStorage.setItem('tc3dArea',q)}catch(e){}let v=q;try{v=v||sessionStorage.getItem('tc3dArea')}catch(e){}if(v)AREA.on=v!=='all'}
if(AREA.on){let at=null;try{at=JSON.parse(sessionStorage.getItem('tc3dAt'))}catch(e){}
 // nothing to do until a district is picked; the pictures of the kits are being fetched meanwhile (core/preload.js)
 if(!at){LOAD.show(.04,'');LOAD.el.classList.add('idle');QSTORE.set('tc3dTry','');/* closing the page at the menu is not a crash */if(!window.__pick)await new Promise(r=>{window.__wait=r});if(LOAD.tried)QSTORE.set('tc3dTry',QN);LOAD.el.classList.remove('idle');at={d:window.__pick}}
 AREA.aim(at);LOAD.show(.06,'讀取地圖資料')}
// lists that the zones share: stops (name, text, look, camera offset, distance), lit footpaths; car park where the night market stands
const HZP=[],NMPATHS=[],NMLOT=[[1462,955],[1554,999],[1550,1041],[1456,1000]];
