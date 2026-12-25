// ---------- 西區, the part beside 中區 (scripts/zone_central.py west → public/zones/west.json): same plots as 中區, built near the player by core/chunks.js ----------
const WEST=await fetch('zones/west.json').then(r=>r.ok?r.json():null).catch(()=>null);
// side streets, parks and mapped buildings that world.json lacks (scripts/zone_west_map.py). The buildings join the plots: WORLD.buildings feeds the shared random numbers and must not grow
const WMAP=WEST&&await fetch('zones/west_map.json').then(r=>r.ok?r.json():null).catch(()=>null);
// 臺中文學館 and 第五市場 (zones/west/literature.js, fifth_market.js): park outline, footprints of the six houses, market outline
const WLIT=WMAP&&WMAP.parks.some(p=>p.n==='台中文學公園')?{park:WMAP.parks.find(p=>p.n==='台中文學公園').p,b:[]}:null,WMK5=[[-1147.8,-727.6],[-1120,-659],[-1078.5,-676],[-1074.5,-685],[-1097.1,-741.2],[-1105.8,-744.4]];
// 國立臺中教育大學 (zones/west/ntcu.js): campus outline and mapped footprints, all drawn by hand there
const WCAM=WMAP&&WMAP.uni||null;
// round 公館公園 (zones/west/gongguan.js): shrine, store and coffee shop are modelled there
const WGONG=WMAP&&WMAP.open?{park:(WMAP.parks.find(p=>p.n==='公館公園')||{}).p}:null;if(WGONG)WMAP.buildings=WMAP.buildings.filter(b=>!['光明福德祠','CHI Coffee','7-Eleven'].includes(b.n));
// 梅川 through the museum park (zones/west/meichuan.js): water and banks
const WMEI=WMAP&&WMAP.liu&&WMAP.liu.mei||null;
// 國立臺灣美術館, its sculpture park and 美術園道 (zones/west/museum.js, museum_park.js, art_greenway.js): park outline, footpaths, sculptures; the museum and 大墩文化中心 are modelled there
const WMUS=WMAP&&WMAP.paths&&WMAP.parks.some(p=>p.n==='臺灣美術館園區')?{park:WMAP.parks.find(p=>p.n==='臺灣美術館園區').p,paths:WMAP.paths,art:WMAP.art,lots:WMAP.lots,green:WMAP.parks.filter(p=>p.n!=='臺灣美術館園區'&&p.p[0][0]<-1800&&p.p[0][1]<-640&&p.p[0][1]>-1900&&!['上公館公園','樂群公園'].includes(p.n)).map(p=>p.p)}:null;
if(WMUS){WMAP.buildings=WMAP.buildings.filter(b=>!['國立臺灣美術館','大墩文化中心'].includes(b.n)&&!(Math.hypot(b.p[0][0]+1680.8,b.p[0][1]+1302)<9));WEST.lots.push(...WMUS.lots.map(p=>({t:'parking',p})))}
// 審計新村 (zones/west/shenji.js): site frame, true north up, origin where 368巷 and 2弄 meet; its houses are modelled there, map pins inside it become signs there
const WSHEN=WMAP&&WMAP.open&&WMAP.open.some(p=>p.k==='village')?{F:{o:[-1742.8,-1734.6],u:[Math.cos(24.6*Math.PI/180),Math.sin(24.6*Math.PI/180)],n:[-Math.sin(24.6*Math.PI/180),Math.cos(24.6*Math.PI/180)],L:60},p:WMAP.open.find(p=>p.k==='village').p,shops:[]}:null;
if(WSHEN){const at=q=>{const x=q[0]-WSHEN.F.o[0],z=q[1]-WSHEN.F.o[1],{u,n}=WSHEN.F;return[x*u[0]+z*u[1],x*n[0]+z*n[1]]},inS=q=>{const[a,b]=at(q);return a>-37.5&&a<58&&b>-31&&b<25};WMAP.buildings=WMAP.buildings.filter(b=>!inS([b.p.reduce((s,q)=>s+q[0],0)/b.p.length,b.p.reduce((s,q)=>s+q[1],0)/b.p.length]));
 WEST.shops=WEST.shops.filter(s=>{if(!inS(s))return true;if(!/Come True|三時福利社|Dope|SUIT|Boho|Just$/.test(s[2]))WSHEN.shops.push(s);return false});WSHEN.shops.push([-1762,-1731,'成真咖啡',0])}
// 臺中英才郵局 and 財政部中區國稅局 (zones/west/minsheng_offices.js)
const WOFF=WMAP&&WMAP.buildings.filter(b=>/^(臺中英才郵局|財政部中區國稅局)$/.test(b.n));if(WOFF&&WOFF.length)WEST.lots.push(...[[[-1368,-1548],[-1352,-1541],[-1326,-1600],[-1341,-1606]],[[-1236,-1556],[-1205,-1542],[-1198,-1556],[-1229,-1570]],[[-1455,-1650],[-1395,-1622],[-1387,-1640],[-1447,-1668]]].map(p=>({t:'parking',p})));if(WOFF)WMAP.buildings=WMAP.buildings.filter(b=>!WOFF.includes(b));
// 市民廣場, 勤美誠品綠園道, PARK2 草悟廣場 and the block of 勤美術館 (zones/west/caowu_square.js, parklane.js, caowu_plaza.js, cmp_block.js). F: true north up, origin at the south-west corner of the block of 勤美術館
const WCAO=WMAP&&WMAP.open&&WMAP.open.some(p=>p.k==='lawn')?(()=>{const g=n=>WMAP.open.find(p=>p.n===n).p,c=Math.cos(24.6*Math.PI/180),s=Math.sin(24.6*Math.PI/180),b=(x,z)=>{const i=WMAP.buildings.findIndex(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.6);return i<0?null:WMAP.buildings.splice(i,1)[0].p};
 const W={F:{o:[-1331.5,-2409.1],u:[c,s],n:[-s,c],L:80},lawn:WMAP.open.find(p=>p.k==='lawn').p,square:WMAP.parks.find(p=>p.n==='市民廣場').p,green:WMAP.parks.filter(p=>p.n==='草悟道'&&p.p[0][1]<-1840).map(p=>p.p),plaza:g('PARK2 草悟廣場'),block:g('勤美之森'),site:g('勤美之真'),mall:b(-1266.8,-2370.8),hotel:b(-1243.2,-2485.5),park2:b(-1352,-2149.4),church:b(-1268.2,-2531),pylon:b(-1410.2,-2319.7),shops:[]};
 const into=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>q[1]!==p[j][1]>q[1]&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 WEST.shops=WEST.shops.filter(q=>{const k=W.mall&&into(q,W.mall)?'mall':into(q,W.plaza)?'park2':into(q,W.block)?'block':0;if(k)W.shops.push([...q,k]);return!k});return W})():null;
// 國立自然科學博物館 with its botanical garden (北區), 台中金典酒店, 廣三SOGO and the bus platforms 科博館 (zones/west/nmns.js, nmns_garden.js, jindian_sogo.js): footprints taken out of the map, keyed by a corner
const WNMS=WMAP&&WMAP.parks.some(p=>p.n==='國立自然科學博物館')?(()=>{const inn=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>q[1]!==p[j][1]>q[1]&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c},
  b=(x,z)=>{const i=WMAP.buildings.findIndex(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.6);return i<0?null:WMAP.buildings.splice(i,1)[0].p},park=WMAP.parks.find(p=>p.n==='國立自然科學博物館').p;
 const W={park,front:b(-783.7,-2731.7),box:b(-799.8,-2724.9),bay:b(-793,-2778),main:b(-780.9,-2834.3),east:b(-779.3,-2903.2),round:b(-805.5,-2910),north:b(-830.2,-2900.4),west:b(-866,-2896.5),nw:b(-866.8,-2904.4),temple:b(-837.3,-2662.5),club:b(-775.7,-3049.7),study:b(-648.3,-2956),fern:b(-688.4,-2920.4),rest:b(-654.9,-2746.5),glass:b(-557,-2926.2),hotel:b(-1108.7,-2844.7),sogo:b(-1282.1,-2833),bus:[b(-1220,-2788),b(-1212.4,-2807.8)].filter(Boolean),
  coach:[[-628.3,-2859.7],[-675.6,-2851.8],[-664,-2777.6],[-615.6,-2785.7]],cars:[[-912.1,-2897.1],[-968.3,-2997.9],[-995.7,-2982.8],[-944,-2886],[-927.8,-2894]],shops:[]};
 WEST.shops=WEST.shops.filter(q=>{const k=W.hotel&&inn(q,W.hotel)?'hotel':W.sogo&&inn(q,W.sogo)?'sogo':inn(q,park)?'museum':0;if(k)W.shops.push([...q,k]);return!k});return W})():null;
// bus platforms in the middle of 臺灣大道 take the place of the planted island and of one lane (kit/roads.js, kit/traffic.js)
const onBusPl=(x,z,m=.6)=>!!WNMS&&WNMS.bus.some(p=>x>-1222-m&&x<-1172+m&&z>-2814-m&&z<-2737+m&&[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(([u,v])=>inPoly(x+u,z+v,p)));
// 麻園頭溪 with its walk, two small temples, the supermarket 裕毛屋 and the site of 富旺千蘊 (zones/west/mayuan.js): these buildings are taken out of the map
const WMAY=WMAP&&WMAP.liu&&WMAP.liu.may?(()=>{const b=n=>{const i=WMAP.buildings.findIndex(b=>b.n===n);return i<0?null:WMAP.buildings.splice(i,1)[0].p},o=WMAP.open.find(p=>p.n==='富旺千蘊');return{may:WMAP.liu.may,mid:WMAP.liu.mid,walk:WMAP.liu.walk,old:WMAP.liu.old||[],sanguan:b('聖明宮三官廟'),fude:b('忠明福德祠'),market:b('裕毛屋凱福登'),site:o?o.p:null}})():null;
// 美村綜合服務園區 (zones/west/meicun.js) and 富邦天空樹 with its garden (sky_tree.js): footprints taken out of the map, their grounds become lawns. 碧根迎白 (23 storeys) was due in February 2026: its site in the map gets the finished block
const WPLOT=n=>{const o=WMAP&&WMAP.open?WMAP.open.find(p=>p.n===n):null,i=o?WMAP.buildings.findIndex(b=>b.n===n):-1;if(i<0)return null;WMAP.parks.push({n,p:o.p});return{p:o.p,b:WMAP.buildings.splice(i,1)[0].p}},WMEC=WPLOT('美村綜合服務園區'),WSKY=WPLOT('富邦天空樹');
if(WSKY){WSKY.cars=WMAP.lots.filter(q=>q.some(p=>p[0]<-1970&&p[0]>-2370&&p[1]<-1440&&p[1]>-1645));for(const p of WMAP.parks)if(!p.n&&Math.hypot(p.p[0][0]+2222.1,p.p[0][1]+1578.8)<2)p.n='存中街休閒公園';
 const s=WMAP.open.find(p=>p.n==='碧根迎白');if(s){const c=[0,1].map(k=>s.p.reduce((t,q)=>t+q[k],0)/s.p.length);WMAP.buildings.push({n:'碧根迎白',lv:23,k:'house',p:s.p.map(q=>q.map((v,k)=>c[k]+(v-c[k])*.76))})}}
// nine storeys and more: zones/west/towers.js
const WTWR=WMAP&&WMAP.buildings.filter(b=>b.lv>=9);if(WTWR)WMAP.buildings=WMAP.buildings.filter(b=>b.lv<9);
if(WMAP){WORLD.roads.push(...WMAP.roads.filter(r=>!(WCAM&&r.p.every(q=>q[0]<-940&&q[0]>-994&&q[1]<-1080&&q[1]>-1126))/* the round drive of the campus */).map(r=>({...r,...r.n==='公舘路82巷'?{w:4.5}:{}/* squeezed between the garden wall and a block */,late:1})));
 if(SCHOOLG)for(const k of['camp','tracks','courts'])SCHOOLG[k].push(...WMAP[k]);// drawn by kit/school_grounds.js
 // 柳川 from 林森路 up to 五權路: open channel, lawns and ground cut around it (river.js, core/materials.js)
 const L=WMAP.liu,V=WORLD.riv,n=WORLD.parks.length;if(V){V.chan.push(...L.chan);Object.assign(V.gnd,L.gnd);for(const i in L.parks)V.parks[n+ +i]=L.parks[i];WORLD.waterways.push({p:L.p,w:11,n:'柳川'});if(L.mei)WORLD.waterways.push({p:L.mei.p,w:8.4,n:'梅川'})}
 for(const{p}of WMAP.parks){p.late=1;WORLD.parks.push(p)}
 if(WCAM)WORLD.parks.forEach((p,i)=>{const x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length;if(x>-1010&&x<-840&&z>-1190&&z<-1110)(WORLD.pskip||(WORLD.pskip=[])).push(i)})}// the lawn behind 行政樓 is laid in ntcu.js// late: comes after the first data set and must not shift the shared random numbers (lateSeed in core/textures.js)
// west end of the hand-made viaduct (zones/east/viaduct_jingwu.js, kit/track_works.js): just past 美村路. Rails 4 and 5 get a vertex there
const WXR=WMAP&&WMAP.buildings.some(b=>b.n==='五權')?-2580:-1400;
if(WXR<-1400)for(const k of[4,5]){const P=WORLD.rails[k].p,i=P.findIndex((p,j)=>j&&(P[j-1][0]-WXR)*(p[0]-WXR)<0);if(i>0){const a=P[i-1],b=P[i];P.splice(i,0,[WXR,a[1]+(b[1]-a[1])*(WXR-a[0])/(b[0]-a[0])])}}
// 五權車站 (zones/west/wuquan.js) is modelled there: middle, half length of the platforms, half the distance between the two tracks, which run straight through the station (OSM draws them within 15 cm of that)
const WQS=WXR<-1400?{cx:-2117.5,cz:30.85,L:91.5,T:3.15}:null;
if(WQS){WMAP.buildings=WMAP.buildings.filter(b=>b.n!=='五權');for(const[k,s]of[[4,1],[5,-1]]){const P=WORLD.rails[k].p,z=WQS.cz-s*WQS.T,e=[[WQS.cx-s*100,z],[WQS.cx+s*100,z]],n=P.filter(p=>Math.abs(p[0]-WQS.cx)<140).length;P.splice(P.findIndex(p=>Math.abs(p[0]-WQS.cx)<140),n,...e)}}
// hand-made sites (zones/west/*.js): name → first corner of the mapped footprint; becomes the footprint, or null when the map no longer has it
const WSITE={hall:[-566.4,-468.9],hallS:[-602.7,-440.7],hallW:[-639.4,-422.1],hallN:[-633.6,-511.7],pol:[-639.4,-493.4],datN:[-724.3,-493.2],tax:[-676.1,-533.6],ann:[-691.3,-530.2],arch:[-711.2,-520.8],dat:[-729.9,-508],datA:[-696.7,-469.5],link:[-724.4,-515.9],city:[-506.6,-410.7],exam:[-753.2,-399.1]};
// open grounds round them: no estimated houses here
const WCLEAR=[[[-497,-425],[-535,-409],[-525,-388],[-488,-393],[-488,-415]],[[-488,-420],[-563,-597],[-643,-557],[-693,-537],[-748,-512],[-730,-455],[-663,-473],[-628,-381]],[[-775,-396],[-750,-404],[-733,-362],[-757,-352]],[[-1235,-55],[-1262,-245],[-1160,-290],[-1062,-60]],/* in front of 金典酒店 */[[-1144,-2888],[-1207,-2844],[-1163,-2786],[-1176,-2776],[-1226,-2846],[-1156,-2908]]];
if(WEST&&CENTRAL){const inD=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c},mid=b=>[b.p.reduce((s,q)=>s+q[0],0)/b.p.length,b.p.reduce((s,q)=>s+q[1],0)/b.p.length];
 if(SCHOOLG)CENTRAL.b=CENTRAL.b.filter(b=>!SCHOOLG.b.includes(b)||!inD(...mid(b),WEST.district));// the houses round the schools are replaced by the plots of this district
 if(WMAP)for(const b of WMAP.buildings){const lv={忠信堂:3,台中市上公舘福德宮:1}[b.n];if(lv)b.lv=lv;/* the map gives no storeys: a school hall and a small temple */if(WLIT&&[[-1076.7,-825.6],[-1096.8,-818.8],[-1024.9,-793.9],[-1052.6,-784.3],[-1050.6,-832.2]].some(p=>Math.hypot(p[0]-b.p[0][0],p[1]-b.p[0][1])<.3))WLIT.b.push(b.p);else CENTRAL.b.push(b)}
 CENTRAL.b.push(...WEST.b);CENTRAL.shops.push(...WEST.shops.filter(s=>!/州廳|市役所|文化資產處|大屯郡|考棚/.test(s[2])&&!(WLIT&&(/^(太空紅茶冰|阿彬爌肉飯)$/.test(s[2])||inD(s[0],s[1],WMK5.map(p=>[-1110+(p[0]+1110)*1.06,-702+(p[1]+702)*1.06]))))));WORLD.lots.push(...WEST.lots);WORLD.real.push(WEST.district);
 const inP=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 CENTRAL.b=CENTRAL.b.filter(b=>{const x=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,z=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;return!WCLEAR.some(p=>inP(x,z,p))})}
for(const k in WSITE){const[x,z]=WSITE[k],b=WORLD.buildings.find(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.3);if(b)b.lmk='open';WSITE[k]=b?b.p:null}
// storeys OSM does not give (the default guess put towers here): offices in the 大屯郡役所 block, school wings, museum houses
for(const[x,z,lv]of[[-681.2,-487.3,4],[-709.4,-464.6,2],[-724.3,-493.2,1],[-665.8,-418,2]]){const b=WORLD.buildings.find(b=>!b.lmk&&Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.3);if(b){b.lv=lv;b.lvk=1}}
// 儒考棚 forecourt is paved in zones/west/datun.js. 國家漫畫博物館 (zones/west/comic_museum.js): lawn all over the old staff quarter, the pool is built by hand
WORLD.plazas=WORLD.plazas.filter(p=>Math.hypot(p[0][0]+771,p[0][1]+394.8)>.3);
const WCOMIC=WORLD.buildings.some(b=>b.n==='臺中刑務所典獄官舍')?{lawn:[[-1216,-180],[-1195,-203],[-1149,-188],[-1141,-222],[-1123.5,-179],[-1111,-148.5],[-1104.5,-132],[-1090,-94],[-1089.5,-84.5],[-1129.5,-66.5],[-1156,-55],[-1164,-57],[-1179,-86],[-1195.5,-130.5],[-1213.5,-172]],b:[]}:null;
if(WCOMIC){WORLD.parks.push(WCOMIC.lawn);WORLD.water=WORLD.water.filter(p=>Math.hypot(p[0][0]+1102.1,p[0][1]+125.9)>.3);for(const b of WORLD.buildings){const x=b.p[0][0],z=b.p[0][1];if(x>-1214&&x<-1080&&z>-240&&z<-68&&(b.n&&/^(\d\d|[NSi])$|刑務所/.test(b.n)||[[-1155.2,-187],[-1165.8,-162.4],[-1210.3,-182.3]].some(p=>Math.hypot(p[0]-x,p[1]-z)<.3))){b.lmk='open';WCOMIC.b.push(b)}}}
