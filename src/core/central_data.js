// ---------- 中區 (scripts/zone_central.py → public/zones/central.json): plots known from the start, houses built only near the player (core/chunks.js) ----------
const CENTRAL=await fetch('zones/central.json').then(r=>r.ok?r.json():null).catch(()=>null);
WORLD.real=[...(WORLD.east||[]),...(CENTRAL?[CENTRAL.district]:[])];// districts with real shop names only
if(CENTRAL)WORLD.lots=[...(WORLD.lots||[]),...CENTRAL.lots];// car parks and building sites are few: drawn with the 東區 ones (zones/east/ground.js)
// school grounds and the houses round those outside the two districts (scripts/zone_schools.py → public/zones/schools.json; tracks, courts and fences: kit/school_grounds.js)
const SCHOOLG=await fetch('zones/schools.json').then(r=>r.ok?r.json():null).catch(()=>null);
if(SCHOOLG){for(const b of WORLD.buildings){const x=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,z=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;if(SCHOOLG.camp.some(({p})=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}))b.tgs='school'}/* houses on a campus are school buildings unless OSM says otherwise */
 WORLD.real.push(...SCHOOLG.area);if(CENTRAL)CENTRAL.b.push(...SCHOOLG.b);WORLD.lots=(WORLD.lots||[]).filter(l=>l.t!=='track'&&!(l.t==='pitch'&&SCHOOLG.courts.some(c=>Math.hypot(c.p[0][0]-l.p[0][0],c.p[0][1]-l.p[0][1])<60&&c.c.length)))}
