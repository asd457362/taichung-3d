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
// 大勇國小 (zones/west/dayong.js), 靜和醫院 and 土庫公園 (nantun_road.js), 半平厝公園 across 南屯路 (banping.js): footprints taken out of the map, keyed by a corner. The running track is blue since 2023
const WDAY=WMAP&&WMAP.parks.some(p=>p.n==='半平厝公園')?(()=>{const b=(x,z)=>{const i=WMAP.buildings.findIndex(b=>b.p.some(p=>Math.hypot(p[0]-x,p[1]-z)<.6));return i<0?null:WMAP.buildings.splice(i,1)[0].p},pk=n=>WMAP.parks.find(p=>p.n===n).p,inP=(q,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>q[1]!==p[j][1]>q[1]&&q[0]<(p[j][0]-p[i][0])*(q[1]-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c};
 const W={park:pk('半平厝公園'),tuku:pk('土庫公園'),school:b(-2645.8,-992.7)||b(-2600.6,-827),hall:b(-2552.1,-778.8),shed:[b(-2658.4,-851.1),b(-2664.6,-952.2)].filter(Boolean),booth:[b(-2621.3,-820),b(-2677.7,-924)].filter(Boolean),store:b(-2576.2,-826.8),lion:b(-2580.3,-1099.4),ward:b(-2505.1,-766.9),clinic:b(-2522.6,-803.7),wc:b(-2525.8,-547.8)};
 W.paths=WMAP.paths.map(q=>q.p).filter(p=>p.some(q=>inP(q,W.park)));W.paths2=WMAP.paths.map(q=>q.p).filter(p=>p.some(q=>inP(q,W.tuku)));if(WMUS){WMUS.paths=WMUS.paths.filter(q=>!W.paths.includes(q.p)&&!W.paths2.includes(q.p));WMUS.green=WMUS.green.filter(p=>p!==W.park&&p!==W.tuku)}/* drawn by the files above */const t=WMAP.tracks.find(t=>Math.hypot(t.c[0]+2488.7,t.c[1]+876.8)<3);if(t){t.col=[.055,.15,.29];W.track=t}
 const c=WMAP.camp.find(c=>/大勇國小/.test(c.n)||/大勇國民小學/.test(c.n)),l=c&&c.fence.find(l=>l.some(p=>Math.hypot(p[0]+2706.6,p[1]+880.9)<1));if(l)l.splice(1,l.length-2,[-2692.5,-911.2],[-2690.6,-893],[-2696.4,-880.5],[-2696.8,-863.5]);/* set back where the stairs of the footbridge come down */return W})():null;
// 南區, first part: 崇倫國中 (zones/west/chonglun.js), 四育國中 (siyu.js), the twin towers of 大安建設 (daan_towers.js). The two ball courts inside the running track of 崇倫國中 are mapped as pitches
const WCLU=WMAP&&WMAP.buildings.some(b=>b.n==='四育館')?(()=>{const b=(x,z)=>{const i=WMAP.buildings.findIndex(b=>b.p.some(p=>Math.hypot(p[0]-x,p[1]-z)<.6));return i<0?null:WMAP.buildings.splice(i,1)[0].p};
 const W={hall:b(-2351,235.9),link:b(-2353.7,334.1),qun:b(-2370.5,335.4),gym:b(-2770.7,-623.3),twin:[b(-2853.3,316),b(-2981,321.1)],strip:WMAP.parks.find(p=>Math.hypot(p.p[0][0]+2873.7,p.p[0][1]+112.1)<2),fushun:WMAP.parks.find(p=>Math.hypot(p.p[0][0]+2779.3,p.p[0][1]-261.1)<2),track:WMAP.tracks.find(t=>Math.hypot(t.c[0]+2743.3,t.c[1]+519.6)<3),campC:WMAP.camp.find(c=>c.n.includes('崇倫')),campS:WMAP.camp.find(c=>c.n.includes('四育'))};
 if(W.strip)W.strip.n='崇倫綠園道';if(W.fushun)W.fushun.n='福順公園';
 WMAP.courts.push({p:[[-2755.4,-545.9],[-2771.4,-511.3],[-2753.7,-503.1],[-2737.7,-537.6]],k:0,c:[[-2754.5,-524.5,27,14.2,-.42,.9075]]},{p:[[-2732.2,-535],[-2748.2,-500.4],[-2730.5,-492.2],[-2714.5,-526.8]],k:0,c:[[-2731.3,-513.6,27,14.2,-.42,.9075]]});return W})():null;
// 南區, second part: 國立公共資訊圖書館 (zones/south/library.js), 建成營區公園 and the green strips along 復興園路 (jiancheng_park.js), 臺中司法新廈 (court.js). The car park between library and park and the ball court in the strip are mapped
const WNAN=WMAP&&WMAP.buildings.some(b=>b.n==='國立公共資訊圖書館')?(()=>{const t=n=>WMAP.buildings.splice(WMAP.buildings.findIndex(b=>b.n===n),1)[0].p,pk=(x,z)=>WMAP.parks.find(p=>Math.hypot(p.p[0][0]-x,p.p[0][1]-z)<2),o=WMAP.open.find(p=>p.n==='臺中司法新廈');
 const W={lib:t('國立公共資訊圖書館'),court:t('臺中司法新廈'),yard:o&&o.p,heart:pk(-1738.8,262.7),lawn:pk(-1870.3,262.8),east:pk(-1677.3,245.9),strip:pk(-1692.8,167),strip2:pk(-1726.7,55),north:pk(-1738,132.6)};
 W.lawn.n='國資圖綠地';W.strip.n=W.strip2.n='復興園道';W.north.n='建國南路綠地';
 WMAP.lots.push([[-1863.8,264.4],[-1863.6,279],[-1777.6,279.4],[-1745.2,279.4],[-1745,264.4]]);
 WMAP.courts.push({p:[[-1713.1,89.8],[-1713.5,121.2],[-1698,121.5],[-1697.8,90]],k:0,c:[[-1705.6,105.6,27,14.2,0,1]]});return W})():null;
// 南區, third part (學府路 to 台中路, railway to 建成路): most blocks were mapped as one outline each. The plots and buildings of west.json and west_map.json take their place; gen/buildings.js still makes the shared draws for the old ones
if(WMAP&&WMAP.take)for(const T of WMAP.take){for(const b of WORLD.buildings){const x=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,z=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;let c=false;for(let i=0,j=T.length-1;i<T.length;j=i++)if(T[i][1]>z!==T[j][1]>z&&x<(T[j][0]-T[i][0])*(z-T[i][1])/(T[j][1]-T[i][1])+T[i][0])c=!c;if(c)b.lmk='open'}}
// 文化部文化資產園區, the former winery (zones/south/winery.js), 林氏宗祠 (lin_shrine.js), 醒修宮 and 城隍廟 (south_temples.js), 長春公園 (changchun.js)
const WWIN=WMAP&&WMAP.buildings.some(b=>b.n==='雅堂館')?(()=>{const t=n=>{const i=WMAP.buildings.findIndex(b=>b.n===n);return i<0?null:WMAP.buildings.splice(i,1)[0].p},W={};
 for(const[k,n]of Object.entries({gate:'設計館',wei:'渭水樓',green:'綠建築',ya:'雅堂館',expo:'國際展演館',truth:'求是書院',dept:'臺中市文化資產處',life:'生活設計館',craft:'文資傳匠工坊',wine:'創意設計館',boiler:'拾藝製所',shop:'藝點點文創美學',heng:'衡道堂',dance:'舞蹈排練室',wood:'山時作',studio:'台中文創園區發展推廣中心',pack:'聚知堂',art:'拾藝術',si:'思源樓',ark:'TADA方舟',du:'杜康草堂',admin:'文化資產行政暨育成中心',lin:'林氏宗祠',xing:'醒修宮',xing2:'醒修宮宣講堂',city:'台中市城隍廟',sport:'長春國民暨兒童運動中心'}))W[k]=t(n);
 const inR=(q,a,b,c,d)=>q[0]>a&&q[0]<b&&q[1]>c&&q[1]<d;W.shops=WEST.shops.filter(s=>inR(s,-684,-452,160,445));WEST.shops=WEST.shops.filter(s=>!W.shops.includes(s)&&!inR(s,-736,-699,380,440)&&!inR(s,-999,-948,190,250));return W})():null;
// 南區, fourth part: 國立中興大學 north of 忠明南路 (zones/south/nchu.js, nchu_halls.js, nchu_lake.js) and 健康公園 with 南區圖書館 and 信義國小 (health_park.js). west_map.json keeps the campus apart: outline, footprints, water, footpaths
const WNCHU=WMAP&&WMAP.nchu?(()=>{const W=WMAP.nchu,t=n=>{const i=WMAP.buildings.findIndex(b=>b.n===n);return i<0?null:WMAP.buildings.splice(i,1)[0].p},near=(x,z)=>{const i=WMAP.buildings.findIndex(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<1);return i<0?null:WMAP.buildings.splice(i,1)[0].p};
 W.of=n=>W.b.find(b=>b.n===n);W.lib2=t('南區圖書館');W.xin=[near(-2225.6,807),near(-2132.5,833.2),near(-2323.4,740.1)];W.turf=WMAP.parks.filter(p=>p.n==='中興大學').map(p=>p.p);return W})():null;
// 忠明地下道: 忠明南路 dives under 中興大學 (zones/south/zhongming_under.js). Frame: s along the tunnel, o across to the south; ramps s[0]–s[1] and s[2]–s[3], covered between s[1] and s[2]
const WUND=WMAP&&WMAP.under?(()=>{const W=WMAP.under,[s0,s1,s2,s3]=W.s,[o0,o1]=W.edge,D=5.4,k=.16,ez=t=>(t<k?t*t/(2*k):t>1-k?1-k-(1-t)*(1-t)/(2*k):t-k/2)/(1-k);
 const at=(x,z)=>{const a=x-W.o[0],b=z-W.o[1];return[a*W.u[0]+b*W.u[1],-a*W.u[1]+b*W.u[0]]},
  y=s=>.085-D*ez(Math.max(0,Math.min(1,s<0?(s-s0)/(s1-s0):(s3-s)/(s3-s2)))),
  // height of the carriageway below or on the ramps; null = not in there (cy: height of who asks, the campus lies on top of the covered part)
  road=(x,z,cy)=>{const[s,o]=at(x,z);return s<=s0||s>=s3||o<o0||o>o1||s>s1&&s<s2&&cy>-2?null:y(s)},
  // for vehicles, like offRoad: undefined = not here, null = in a lane, otherwise the shortest way back
  off=(x,z,m,cy)=>{const[s,o]=at(x,z);if(s<=s0||s>=s3||o<o0-1||o>o1+1||s>s1&&s<s2&&cy>-2)return;let b=1e9;for(const[c,w]of W.lanes){const e=o-c,l=Math.max(0,w/2-m),d=Math.max(-l,Math.min(l,e))-e;if(Math.abs(d)<Math.abs(b))b=d}return Math.abs(b)<1e-9?null:[-W.u[1]*b,W.u[0]*b]};
 return{...W,F:{o:W.o,u:W.u,n:[-W.u[1],W.u[0]]},D,at,y,road,off,ground:road}})():null;
// 興大康橋水岸公園: the old 旱溪 in a grassed valley. s = stream, v = edge of the valley; path and wall beside the water, lawn sloping up from there (zones/south/kangqiao.js). Heights estimated after photos
const WKANG=WMAP&&WMAP.nchs?(()=>{const W=WMAP.nchs,R=p=>[...p,p[0]],S=R(W.s),V=R(W.v),X=W.v.map(p=>p[0]),Z=W.v.map(p=>p[1]),B=[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)],TER=-2.55,WD=2.8,LO=-1.75,TOP=.05;
 // distance to an outline: segments kept as numbers, looked up very often while planting and by everybody who walks here
 const far=p=>{const n=p.length-1,A=new Float64Array(n*5);for(let i=0;i<n;i++){const[a,b]=[p[i],p[i+1]],dx=b[0]-a[0],dz=b[1]-a[1];A.set([a[0],a[1],dx,dz,1/(dx*dx+dz*dz||1)],i*5)}return(x,z)=>{let d=1e18;for(let i=0;i<A.length;i+=5){const px=x-A[i],pz=z-A[i+1],dx=A[i+2],dz=A[i+3];let t=(px*dx+pz*dz)*A[i+4];t=t<0?0:t>1?1:t;const u=px-dx*t,v=pz-dz*t,q=u*u+v*v;if(q<d)d=q}return Math.sqrt(d)}};
 const ds=far(S),dv=far(V),slope=(x,z)=>{const a=Math.max(0,ds(x,z)-WD),b=dv(x,z),t=a/(a+b||1);return TOP+(LO-TOP)*(1-t)},isIn=(x,z)=>x>B[0]&&x<B[1]&&z>B[2]&&z<B[3]&&inPoly(x,z,W.v),wet=(x,z)=>inPoly(x,z,W.s),
  h=(x,z)=>!isIn(x,z)?TOP:wet(x,z)?-4.2:ds(x,z)<WD?TER:slope(x,z);
 // 興大康橋: 48 m long, 4.5 m wide, a flat stone arch; a along the deck from the north end, b across
 const br={o:[-1945.2,1539.6],L:51,W:4.5},ua=(q=>{const l=Math.hypot(...q);return q.map(v=>v/l)})([-4.7,54]);br.u=ua;br.n=[-ua[1],ua[0]];br.y=a=>.14+.95*Math.sin(Math.PI*Math.max(0,Math.min(1,a/br.L)));br.at=(x,z)=>{const p=x-br.o[0],q=z-br.o[1];return[p*ua[0]+q*ua[1],p*br.n[0]+q*br.n[1]]};
 const hut=(x,z)=>{const i=WMAP.buildings.findIndex(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<1);return i<0?null:WMAP.buildings.splice(i,1)[0].p};
 return{...W,huts:[hut(-2043.7,1546.7),hut(-1726.6,1622.8)].filter(Boolean),S,V,TER,WD,TOP,ds,dv,slope,isIn,wet,h,br,ground(x,z,cy){if(x<B[0]||x>B[1]||z<B[2]-3||z>B[3])return null;const[a,b]=br.at(x,z);if(a>0&&a<br.L&&Math.abs(b)<br.W/2+.2){const y=br.y(a);if(cy>y-1.3)return y}return isIn(x,z)?wet(x,z)?null:h(x,z):null}}})():null;
if(WKANG){WMAP.roads=WMAP.roads.filter(r=>r.n!=='興大康橋');WNCHU.turf.push(...WMAP.parks.filter(p=>p.n==='中興大學南').map(p=>p.p))}
// 南區, seventh part (國光路 to the old 旱溪): 國光國小, 明德高中, the dormitories of 中興大學, 慈明寺, 大智排水 (zones/south/guoguang_school.js, mingde.js, nchu_dorms.js, ciming.js, dazhi.js). west_map.json keeps their footprints apart
const WHAN=WMAP&&WMAP.dz&&WMAP.dz.han?(()=>{// 旱溪排水 below 積善橋 (twenty-second part, zones/south/hanxi.js): valley outline, 雲橋 (58 m with its ends, 4.5 m wide)
 const H=WMAP.dz.han,V=[...H.wt,...H.et.slice().reverse()],X=V.map(p=>p[0]),Z=V.map(p=>p[1]),B=[Math.min(...X),Math.max(...X),Math.min(...Z),Math.max(...Z)],o=[-2377,2056],L=Math.hypot(51,20),u=[51/L,-20/L],n=[-u[1],u[0]];
 const isIn=(x,z)=>x>B[0]&&x<B[1]&&z>B[2]&&z<B[3]&&inPoly(x,z,V),br={o,u,n,L,W:4.5,y:a=>.14+.8*Math.sin(Math.PI*Math.max(0,Math.min(1,a/L))),at:(x,z)=>{const p=x-o[0],q=z-o[1];return[p*u[0]+q*u[1],p*n[0]+q*n[1]]}};
 return{...H,V,B,isIn,br,ground(x,z,cy){if(x<B[0]-6||x>B[1]+6||z<2020||z>2075)return null;const[a,b]=br.at(x,z);if(a>0&&a<L&&Math.abs(b)<br.W/2+.3){const y=br.y(a);if(cy>y-1.4)return y}return null}}})():null;
const WSE=WMAP&&WMAP.se?{b:WMAP.se.b,g:WMAP.se.g,river:WMAP.dz.river,liu:WMAP.dz.liu,of:(k,n)=>{const b=WMAP.se.b.find(b=>b.k===k&&b.n===n);return b?b.p:null}}:null;
if(WSE&&WSE.g.syi)WMAP.camp=WMAP.camp.filter(c=>c.n!=='樹義國小');// gate and fence of its own: zones/south/shuyi.js
// 南區, sixth part: the two stations 大慶 (zones/south/daqing.js, daqing_mrt.js), 中山醫學大學 and its hospital (csmu.js), 西川公園, the lower 麻園頭溪 and their bridges (xichuan.js). Footprints are found by a corner
const WXI=WMAP&&WMAP.xi||null,WCSM=WXI?(()=>{const b=(x,z)=>{const i=WMAP.buildings.findIndex(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.6);return i<0?null:WMAP.buildings.splice(i,1)[0].p};
 for(const q of[[-4264,224.8],[-4096.6,212.7],[-4296.7,226.4],[-4339.1,202],[-4298.8,165.9],[-4300.7,185]])b(...q);
 WEST.lots.push({t:'parking',p:[[-4036,121],[-4038,145.5],[-4149,163],[-4131,118],[-4064,111.5]]});// car park between 文心南路 and the curve of the metro (photo from the hospital)
 WEST.lots.push(...WMAP.xi.site.map(p=>({t:'site',p})));
 for(const d of[-20,0,20]){const u=[.791,.612],n=[-.612,.791],c=[-3764+u[0]*d,-84+u[1]*d],q=(a,b)=>[c[0]+n[0]*a+u[0]*b,c[1]+n[1]*a+u[1]*b];WMAP.courts.push({p:[q(-15,-8.6),q(15,-8.6),q(15,8.6),q(-15,8.6)],k:0,c:[[...c,27,14.2,...n]]})}// under the roof of 風雨球場
 return{dorm:b(-4097.3,65.7),east:b(-3966.1,6.6),north:b(-3975.2,-28.6),main:b(-3930,3.6),ruchuan:b(-3986.7,128.2),zhengxin:b(-3921.5,-32.1),chengai:b(-3910,69.8),lab:b(-3829.1,11.9),research:b(-3718.3,-38.4),zhang:b(-3814.5,-24.2)}})():null;
// nine storeys and more: zones/west/towers.js
const WTWR=WMAP&&WMAP.buildings.filter(b=>b.lv>=9);if(WTWR){WMAP.buildings=WMAP.buildings.filter(b=>b.lv<9);for(const b of[...WTWR])for(const[p,h,lv]of b.up||[])WTWR.push({p,h,lv,k:'house',n:''})}
if(WMAP&&AREA.on){for(const k of['buildings','camp','courts','tracks'])WMAP[k]=WMAP[k].filter(q=>q.n==='五權'||AREA.near(q.p||[q.c]));WMAP.roads=WMAP.roads.filter(r=>AREA.near(r.p));if(WTWR)WTWR.splice(0,1e9,...WTWR.filter(b=>AREA.near(b.p)))}// what lies far away is not built on a phone (core/area.js)
if(WMAP){WORLD.roads.push(...WMAP.roads.filter(r=>!(WCAM&&r.p.every(q=>q[0]<-940&&q[0]>-994&&q[1]<-1080&&q[1]>-1126))/* the round drive of the campus */).map(r=>({...r,...r.n==='公舘路82巷'?{w:4.5}:{}/* squeezed between the garden wall and a block */,late:1})));
 if(SCHOOLG)for(const k of['camp','tracks','courts'])SCHOOLG[k].push(...WMAP[k]);// drawn by kit/school_grounds.js
 // 柳川 from 林森路 up to 五權路: open channel, lawns and ground cut around it (river.js, core/materials.js)
 const L=WMAP.liu,V=WORLD.riv,n=WORLD.parks.length;if(V){const g=WMAP.green;/* 綠川 opened at its bridges: decks in zones/south/nchu_river.js */if(g)V.chan=V.chan.flatMap(c=>c.length===g.n&&Math.hypot(c[0][0]-g.key[0],c[0][1]-g.key[1])<.01?g.chan:[c]);V.chan.push(...L.chan);Object.assign(V.gnd,L.gnd);for(const i in L.parks)V.parks[n+ +i]=L.parks[i];WORLD.waterways.push({p:L.p,w:11,n:'柳川'});if(L.mei)WORLD.waterways.push({p:L.mei.p,w:8.4,n:'梅川'})}
 for(const{p}of WMAP.parks){p.late=1;WORLD.parks.push(p)}
 if(WCAM)WORLD.parks.forEach((p,i)=>{const x=p.reduce((s,q)=>s+q[0],0)/p.length,z=p.reduce((s,q)=>s+q[1],0)/p.length;if(x>-1010&&x<-840&&z>-1190&&z<-1110)(WORLD.pskip||(WORLD.pskip=[])).push(i)})}// the lawn behind 行政樓 is laid in ntcu.js// late: comes after the first data set and must not shift the shared random numbers (lateSeed in core/textures.js)
// west end of the hand-made viaduct (zones/east/viaduct_jingwu.js, kit/track_works.js): past 大慶車站. Rails 4 and 5 get a vertex there
const WXR=WMAP&&WMAP.buildings.some(b=>b.n==='五權')?(WMAP.xi?AREA.near([[-5217,354]],1500)?-5880:-4700:-2580):-1400;
// past 大慶 the line comes down from its viaduct (OSM: bridge as far as x -4956) and runs on at street level beside 建國路, under 環中路; WDY = how much lower than at the stations it lies (height of the slope: estimated)
const WDY=x=>{const t=-4310-x;if(!(t>0))return 0;const g=.0235,c=110,L=700;return-(t<c?g*t*t/2/c:t<L-c?g*(t-c/2):t<L?g*(L-c)-g*(L-t)**2/2/c:g*(L-c))};
if(WXR<-5000){WORLD.rails[4].p.unshift([-5885.2,487.2],[-5822,474.1],[-5788.5,468.8],[-5712.8,457.3],[-5632.8,443],[-5584.1,434.6],[-5463.5,416.8],[-5370.1,403.7],[-5327,398.4],[-5179.6,382],[-5028.1,356.5]);WORLD.rails[5].p.push([-5028.4,360.6],[-5179.4,386.1],[-5327.1,402.8],[-5368.4,408.1],[-5464.8,422.1],[-5599.6,441.1],[-5746.8,466.5],[-5883.7,490.7])}
if(WXR<-1400)for(const k of[4,5]){const P=WORLD.rails[k].p,i=P.findIndex((p,j)=>j&&(P[j-1][0]-WXR)*(p[0]-WXR)<0);if(i>0){const a=P[i-1],b=P[i];P.splice(i,0,[WXR,a[1]+(b[1]-a[1])*(WXR-a[0])/(b[0]-a[0])])}}
// 五權車站 (zones/west/wuquan.js) is modelled there: middle, half length of the platforms, half the distance between the two tracks, which run straight through the station (OSM draws them within 15 cm of that)
const WQS=WXR<-1400?{cx:-2117.5,cz:30.85,L:91.5,T:3.15,u:[1,0]}:null,
// 大慶車站 (zones/south/daqing.js): the same, turned with the line; u points east along the track
 WDQ=WXR<-4000?{cx:-4172.4,cz:218,L:88,T:2.1,u:[Math.cos(-.1723),Math.sin(-.1723)],B0:3.66,B1:10.4,stair:[-51,-15],gap:(a,b)=>a<-80&&b<-9}:null,WST=[WQS,WDQ].filter(Boolean),
// station at a point of the viaduct (m: margin past the ends of the platforms), and the point in its frame [along, across]
 wsLoc=(q,x,z)=>[(x-q.cx)*q.u[0]+(z-q.cz)*q.u[1],(z-q.cz)*q.u[0]-(x-q.cx)*q.u[1]],wsAt=(x,z,m=0,w=16)=>WST.find(q=>{const[a,b]=wsLoc(q,x,z);return Math.abs(a)<q.L+m&&Math.abs(b)<w});
if(WQS){WMAP.buildings=WMAP.buildings.filter(b=>b.n!=='五權');for(const[k,s]of[[4,1],[5,-1]]){const P=WORLD.rails[k].p,z=WQS.cz-s*WQS.T,e=[[WQS.cx-s*100,z],[WQS.cx+s*100,z]],n=P.filter(p=>Math.abs(p[0]-WQS.cx)<140).length;P.splice(P.findIndex(p=>Math.abs(p[0]-WQS.cx)<140),n,...e)}}
if(WDQ)for(const[k,s]of[[4,1],[5,-1]]){const P=WORLD.rails[k].p,at=a=>[WDQ.cx+a*WDQ.u[0]+s*WDQ.T*WDQ.u[1],WDQ.cz+a*WDQ.u[1]-s*WDQ.T*WDQ.u[0]],i=P.findIndex(p=>Math.abs(p[0]-WDQ.cx)<120),n=P.filter(p=>Math.abs(p[0]-WDQ.cx)<120).length;P.splice(i,n,at(-s*112),at(s*112))}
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
// a phone builds one part of the city (core/area.js): lists without what lies far from it. Houses of the first data set stay, marked as open ground, because they feed the shared random numbers.
// Beside the railway the houses stay as well: they are seen from the train
if(AREA.on){const rail=p=>p[1]>-260&&p[1]<360&&p[0]<1500||AREA.has(...p),keep=k=>{if(WORLD[k])WORLD[k]=WORLD[k].filter(q=>AREA.near(q.p||[q]))};
 for(const b of WORLD.buildings)if(!b.lmk&&!rail(b.p[0]))b.lmk='open';if(CENTRAL){CENTRAL.b=CENTRAL.b.filter(b=>rail(b.p[0]));CENTRAL.shops=CENTRAL.shops.filter(s=>rail(s))}
 for(const k of['roads','lots','bays','shops','trees','signals'])keep(k);if(SCHOOLG)for(const k of['camp','tracks','courts'])SCHOOLG[k]=SCHOOLG[k].filter(q=>AREA.near(q.p||[q.c]))}
