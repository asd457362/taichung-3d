// ---------- 中區 (scripts/zone_central.py → public/zones/central.json): plots known from the start, houses built only near the player (core/chunks.js) ----------
const CENTRAL=await fetch('zones/central.json').then(r=>r.ok?r.json():null).catch(()=>null);
WORLD.real=[...(WORLD.east||[]),...(CENTRAL?[CENTRAL.district]:[])];// districts with real shop names only
if(CENTRAL)WORLD.lots=[...(WORLD.lots||[]),...CENTRAL.lots];// car parks and building sites are few: drawn with the 東區 ones (zones/east/ground.js)
