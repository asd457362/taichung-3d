// ---------- 北區 (scripts/zone_north.py, zone_real.py and zone_heights.py → public/zones/north.json): real houses like the plots of 中區, built near the player by core/chunks.js ----------
const NMAP=await fetch('zones/north.json').then(r=>r.ok?r.json():null).catch(()=>null);
if(AREA.on&&NMAP)NMAP.b=NMAP.b.filter(b=>AKEEP(b.p[0]));
// sites modelled by hand (zones/north/*.js): outline by key, and their mapped footprints by key and name
const NSITE=NMAP&&NMAP.site?{...NMAP.site,b:NMAP.hb,of:(k,n)=>{const b=NMAP.hb.find(b=>b.k===k&&b.n===n);return b?b.p:null},at:(k,x,z)=>{const b=NMAP.hb.find(b=>b.k===k&&inPoly(x,z,b.p));return b?b.p:null}}:null;
if(NMAP&&CENTRAL){const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c},mid=b=>[b.p.reduce((s,q)=>s+q[0],0)/b.p.length,b.p.reduce((s,q)=>s+q[1],0)/b.p.length],D=NMAP.district;
 // the few houses that world.json has here give way to the surveyed ones. They stay in the list as open ground: it feeds the shared random numbers
 for(const b of WORLD.buildings)if(!b.lmk&&inP(...mid(b),D))b.lmk='open';
 CENTRAL.b=CENTRAL.b.filter(b=>!inP(...mid(b),D));CENTRAL.b.push(...NMAP.b.filter(b=>!MHAND(...mid(b))));CENTRAL.shops.push(...NMAP.shops.filter(q=>!MHAND(q[0],q[1])));WORLD.lots.push(...NMAP.lots);WORLD.real.push(D);
 // drives inside 太平國小, paved by zones/north/taiping.js
 WORLD.roads=WORLD.roads.filter(r=>!(r.t==='service'&&r.p.filter(q=>inP(...q,NMAP.site.tai)).length*2>=r.p.length&&r.p.some(q=>inP(...q,NMAP.site.tai))));
 // car park, pitches and paving of the first data set inside sites made by hand (lawns stay)
 {const own=['sta','shs','lix','gym','lib'].map(k=>NMAP.site[k]).filter(Boolean);WORLD.lots=WORLD.lots.filter(l=>l.t==='grass'||!own.some(s=>inP(...mid(l),s)))}
 WORLD.roads.push(...NMAP.roads.map(MONEW).map(r=>({...r,w:MROADW(r),late:1})));for(const{p}of NMAP.parks){p.late=1;WORLD.parks.push(p)}
 // 北屯圳 upstream of 東光五街: the ground is cut round the channel of zones/north/pigpark.js. Below that it belongs to zones/east/river.js
 if(WORLD.riv&&NMAP.gnd){const V=WORLD.riv,g=NMAP.och;Object.assign(V.gnd,NMAP.gnd);/* cut where streets cross it */V.chan=V.chan.flatMap(c=>c.length===g.n&&Math.hypot(c[0][0]-g.key[0],c[0][1]-g.key[1])<.01?g.chan:[c])}
 // running tracks (blue at 臺中一中) and ball courts: kit/school_grounds.js draws them, planting reads WMAP
 for(const k of['tracks','courts'])for(const X of[SCHOOLG,WMAP])if(X)X[k].push(...NMAP[k])}
// a phone builds one part of the city (core/area.js): lists without what lies far from it. Houses of the first data set stay, marked as open ground, because they feed the shared random numbers.
if(AREA.on){const rail=AKEEP,keep=k=>{if(WORLD[k])WORLD[k]=WORLD[k].filter(q=>AREA.near(q.p||[q]))};
 for(const b of WORLD.buildings)if(!b.lmk&&!rail(b.p[0]))b.lmk='open';if(CENTRAL){CENTRAL.b=CENTRAL.b.filter(b=>rail(b.p[0]));CENTRAL.shops=CENTRAL.shops.filter(s=>rail(s))}
 for(const k of['roads','lots','bays','shops','trees','signals'])keep(k);if(SCHOOLG)for(const k of['camp','tracks','courts'])SCHOOLG[k]=SCHOOLG[k].filter(q=>AREA.near(q.p||[q.c]))
 // the lists as loaded are not needed any more
 if(NMAP)NMAP.b=NMAP.shops=[];if(WEST)WEST.b=WEST.shops=[]}
// shopping lanes for walkers beside 一中街: the houses along them have their shops there (gen/streethouse.js reads them like the lanes of WORLD.lots)
const NLANE=[];if(NMAP)for(const r of NMAP.roads)if(r.t==='pedestrian')for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.5)continue;const u=[(b[0]-a[0])/l*6,(b[1]-a[1])/l*6],n=[-u[1]*1.35,u[0]*1.35];NLANE.push({t:'lane',p:[[a[0]-u[0]*.3+n[0],a[1]-u[1]*.3+n[1]],[b[0]+u[0]*.3+n[0],b[1]+u[1]*.3+n[1]],[b[0]+u[0]*.3-n[0],b[1]+u[1]*.3-n[1]],[a[0]-u[0]*.3-n[0],a[1]-u[1]*.3-n[1]]]})}
// northern end of the walkable ground: the edge of the district at 文心路, or the old limit where the city stops earlier. In 北屯區 it steps north along 中清路 to 敦化路 and 敦化公園, 陳平, 榮德一路 and 水湳生態公園, 崇德五路 and 崇德六路 then to 松竹國小 and 松安街, 舊社公園 and 松竹路 in the north-east; east of it only EEDGE counts
const NEDGE=x=>{const L=[[-937,-3130],[-936,-3506],[-642,-3680],[-422,-3872],[-156,-4191],[-52,-4349],[-10,-4437],[288,-4350],[289,-5828],[400,-5836],[504,-5846],[507,-5990],[710,-6016],[716,-5948],[798,-5944],[806,-5872],[944,-5884],[951,-5750],[967,-5620],[983,-5560],[984,-5428],[1144,-5464],[1318,-5505],[1443,-5531],[1498,-5281],[1550,-5050],[1590,-4880],[1617,-4812],[1672,-4737],[1770,-4667],[1905,-4597],[1907,-4422],[2088,-4327],[2298,-4212],[2404,-4199],[2405,-4305],[2560,-4334],[2611,-4330],[2612,-4268],[2707,-4211],[2822,-4141],[2866,-4116],[2952,-4060],[3074,-4003],[3078,-3872],[3119,-3882],[3207,-3893],[3259,-3905],[3300,-3960],[3440,-3950],[3490,-3944],[3594,-3862],[3640,-3856],[3680,-3830],[3684,-2640],[3688,-3130]],n=L.length-1;if(x<=L[0][0]||x>=L[n][0])return-3130;const i=L.findIndex(p=>p[0]>x),a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])};
// western end north of 文心路: the western pavement of 中清路, which runs up to 敦化路
const WEDGE=z=>{const L=[[-5850,274],[-5700,283],[-5448,296],[-5240,297],[-5064,316],[-4988,329],[-4868,351],[-4735,376],[-4700,382],[-4560,334],[-4500,288]],n=L.length-1;if(!NMAP||z>=L[n][0])return-1e9;if(z<=L[0][0])return L[0][1];const i=L.findIndex(p=>p[0]>z),a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])};
// eastern end: 東光路 beside the elevated railway in 北屯區, the river road along 旱溪 where 北區 reaches it, the old limit elsewhere
const EEDGE=z=>{const L=[[-5531,1443],[-5281,1498],[-5050,1550],[-4880,1590],[-4812,1617],[-4737,1672],[-4667,1770],[-4600,1905],[-4424,1905],[-4335,2075],[-4334,2611],[-4274,2611],[-4211,2707],[-4141,2822],[-4116,2868],[-4086,2915],[-4060,2954],[-4003,3076],[-3963,3078],[-3960,3440],[-3944,3490],[-3862,3594],[-3856,3640],[-3830,3678],[-3463,3449],[-3172,3270],[-2925,3115],[-2866,3075],[-2691,2955],[-2632,2954],[-2450,2852],[-2270,2735],[-2181,2692],[-2113,2652],[-1970,2564],[-1922,2522],[-1764,2426],[-1740,2470],[-1500,2768],[-1428,2736],[-1296,2658],[-1184,2564],[-1078,2446],[-996,2320],[-900,2160],[-824,2046],[-780,1800]],n=L.length-1;if(!NMAP||z<=L[0][0]||z>=L[n][0])return 1800;const i=L.findIndex(p=>p[0]>z),a=L[i-1],b=L[i];return a[1]+(b[1]-a[1])*(z-a[0])/(b[0]-a[0])};
