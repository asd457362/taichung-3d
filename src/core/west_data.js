// ---------- 西區, the part beside 中區 (scripts/zone_central.py west → public/zones/west.json): same plots as 中區, built near the player by core/chunks.js ----------
const WEST=await fetch('zones/west.json').then(r=>r.ok?r.json():null).catch(()=>null);
// hand-made sites (zones/west/*.js): name → first corner of the mapped footprint; becomes the footprint, or null when the map no longer has it
const WSITE={hall:[-566.4,-468.9],hallS:[-602.7,-440.7],hallW:[-639.4,-422.1],hallN:[-633.6,-511.7],pol:[-639.4,-493.4],datN:[-724.3,-493.2],tax:[-676.1,-533.6],ann:[-691.3,-530.2],arch:[-711.2,-520.8],dat:[-729.9,-508],datA:[-696.7,-469.5],link:[-724.4,-515.9],city:[-506.6,-410.7],exam:[-753.2,-399.1]};
// open grounds round them: no estimated houses here
const WCLEAR=[[[-497,-425],[-535,-409],[-525,-388],[-488,-393],[-488,-415]],[[-488,-420],[-563,-597],[-643,-557],[-693,-537],[-748,-512],[-730,-455],[-663,-473],[-628,-381]],[[-775,-396],[-750,-404],[-733,-362],[-757,-352]],[[-1235,-55],[-1262,-245],[-1160,-290],[-1062,-60]]];
if(WEST&&CENTRAL){CENTRAL.b.push(...WEST.b);CENTRAL.shops.push(...WEST.shops.filter(s=>!/州廳|市役所|文化資產處|大屯郡|考棚/.test(s[2])));WORLD.lots.push(...WEST.lots);WORLD.real.push(WEST.district);
 const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 CENTRAL.b=CENTRAL.b.filter(b=>{const x=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,z=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;return!WCLEAR.some(p=>inP(x,z,p))})}
for(const k in WSITE){const[x,z]=WSITE[k],b=WORLD.buildings.find(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.3);if(b)b.lmk='open';WSITE[k]=b?b.p:null}
// storeys OSM does not give (the default guess put towers here): offices in the 大屯郡役所 block, school wings, museum houses
for(const[x,z,lv]of[[-681.2,-487.3,4],[-709.4,-464.6,2],[-724.3,-493.2,1],[-665.8,-418,2]]){const b=WORLD.buildings.find(b=>!b.lmk&&Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.3);if(b){b.lv=lv;b.lvk=1}}
// 儒考棚 forecourt is paved in zones/west/datun.js. 國家漫畫博物館 (zones/west/comic_museum.js): lawn all over the old staff quarter, the pool is built by hand
WORLD.plazas=WORLD.plazas.filter(p=>Math.hypot(p[0][0]+771,p[0][1]+394.8)>.3);
const WCOMIC=WORLD.buildings.some(b=>b.n==='臺中刑務所典獄官舍')?{lawn:[[-1216,-180],[-1195,-203],[-1149,-188],[-1141,-222],[-1123.5,-179],[-1111,-148.5],[-1104.5,-132],[-1090,-94],[-1089.5,-84.5],[-1129.5,-66.5],[-1156,-55],[-1164,-57],[-1179,-86],[-1195.5,-130.5],[-1213.5,-172]],b:[]}:null;
if(WCOMIC){WORLD.parks.push(WCOMIC.lawn);WORLD.water=WORLD.water.filter(p=>Math.hypot(p[0][0]+1102.1,p[0][1]+125.9)>.3);for(const b of WORLD.buildings){const x=b.p[0][0],z=b.p[0][1];if(x>-1214&&x<-1080&&z>-240&&z<-68&&(b.n&&/^(\d\d|[NSi])$|刑務所/.test(b.n)||[[-1155.2,-187],[-1165.8,-162.4],[-1210.3,-182.3]].some(p=>Math.hypot(p[0]-x,p[1]-z)<.3))){b.lmk='open';WCOMIC.b.push(b)}}}
