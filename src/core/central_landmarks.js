// ---------- 中區 landmarks modelled by hand: footprints (zones/central/*.js draw them, gen/buildings.js leaves them out) ----------
// OSM puts these two fronts on the carriageway of 中山路 (road and houses were traced with a few metres' offset); here the fronts stand at the kerb line of their neighbours, the back walls stay.
const CLM={'第四信用合作社':{at:[-216.9,-353],p:[[-214.3,-354.1],[-208.1,-338.8],[-198.4,-342.9],[-204.8,-358]],H:20.4,D:2.6},
 '中山路76號':{at:[-219.6,-364.8],p:[[-218.7,-365.15],[-216.1,-358.4],[-201.8,-363.65],[-204.3,-370.3]],H:17.4,D:2.4}};
for(const k in CLM){const m=CLM[k],b=WORLD.buildings.find(b=>Math.hypot(b.p[0][0]-m.at[0],b.p[0][1]-m.at[1])<.3);if(b){b.p=m.p;b.lmk=k}else delete CLM[k]}
// 中山綠橋: the two sides of the deck are edges of the 綠川 channel outlines; zones/central/zhongshan_bridge.js draws arch and railing there instead of the plain wall and rail
const CBRIDGE=[[[-156,-180],[-160.9,-189.9]],[[-149.6,-194.5],[-144.7,-184.7]]],onCBridge=(a,b)=>CBRIDGE.some(([p,q])=>[[p,q],[q,p]].some(([s,t])=>Math.hypot(a[0]-s[0],a[1]-s[1])<.3&&Math.hypot(b[0]-t[0],b[1]-t[1])<.3));
// 臺中公園 (scripts/zone_park.py → public/zones/park.json; built in zones/central/taichung_park.js). The pavilion and the two bridges are modelled there: the plain house and the flat path strips over the water go.
const TCPARK=await fetch('zones/park.json').then(r=>r.ok?r.json():null).catch(()=>null);
if(TCPARK){const b=WORLD.buildings.find(b=>b.n==='湖心亭');if(b)b.lmk='open';for(const[x,z,lv]of[[147.8,-751.8,1]/* boat house */,[292.3,-886.1,2],[365.1,-747.4,3]/* police post */]){const b=WORLD.buildings.find(b=>{const c=b.p.reduce((a,p)=>[a[0]+p[0]/b.p.length,a[1]+p[1]/b.p.length],[0,0]);return Math.hypot(c[0]-x,c[1]-z)<1});if(b){b.lv=lv;b.lvk=1}}// storeys estimated: the default guess was a five-storey house in the park
 TCPARK.pond=WORLD.water.filter(p=>Math.hypot(p[0][0]-211.4,p[0][1]+858.5)<1);WORLD.water=WORLD.water.filter(p=>!TCPARK.pond.includes(p));
 WORLD.roads=WORLD.roads.filter(r=>!(['中山橋','中正橋'].includes(r.n)&&r.p.some(q=>Math.abs(q[0]-275)<30&&Math.abs(q[1]+735)<45))&&!(r.p.length===2&&Math.hypot(r.p[0][0]-214.3,r.p[0][1]+722.3)<1))}
