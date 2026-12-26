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
// 第二市場, 柳川水岸, 興中 car park (scripts/zone_market.py → public/zones/market.json; built in zones/central/second_market.js and liuchuan.js)
const CMKT=await fetch('zones/market.json').then(r=>r.ok?r.json():null).catch(()=>null);
if(CMKT){const{market:M,liu:L,car:K}=CMKT,V=WORLD.riv,inOut=(x,z,p)=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c}/* geometry helpers come later */;for(const b of WORLD.buildings)if(b.n==='第二市場'||b.n==='六角樓'||K.drop.some(q=>Math.abs(q[0]-b.p[0][0])<.06&&Math.abs(q[1]-b.p[0][1])<.06))b.lmk='open';
 if(CENTRAL)CENTRAL.b=CENTRAL.b.filter(b=>!K.drop.some(q=>Math.abs(q[0]-b.p[0][0])<.06&&Math.abs(q[1]-b.p[0][1])<.06));
 WORLD.water=WORLD.water.filter(p=>!(Math.abs(p[0][0]+387.5)<1&&Math.abs(p[0][1]+1020.9)<1));if(V){V.chan=[...V.chan.filter((_,i)=>!L.drop.includes(i)),...L.chan];Object.assign(V.gnd,L.gnd);Object.assign(V.parks,L.parks)}
 WORLD.waterways=WORLD.waterways.map(w=>w.n==='柳川'&&!w.c&&Math.abs(w.p[0][0]+377.7)<1?{...w,p:w.p.filter(q=>q[0]<-680)}:w);// no flat verge over the sunken stretch
 // paths: the lanes in the market and the walks by the water are laid by hand; what lies outside stays
 WORLD.roads=WORLD.roads.flatMap(r=>{if(r.t!=='footway'||!r.p.some(q=>q[0]<-280&&q[0]>-690&&q[1]<-760&&q[1]>-1045))return[r];const own=(x,z)=>inOut(x,z,M.m)||inOut(x,z,L.v)&&!L.deck.some(d=>inOut(x,z,d)),out=[];let cur=[],cut=false;
  for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/1.5));for(let k=i>1?1:0;k<=n;k++){const q=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n];if(own(...q)){cut=true;if(cur.length>1)out.push(cur);cur=[]}else cur.push(q)}}if(cur.length>1)out.push(cur);return cut?out.map(p=>({...r,p})):[r]})}
// hand-made landmarks (zones/central/bank_halls.js …): the footprint is built there; estimated houses standing on their forecourts go
const LMSITE={chb:[-204.7,-413.6],tcb:[-416.9,-276.2],lyh:[2.1,-1111.6],lyo:[36.9,-1114.7],lye:[16.2,-1122.8],asq:[-36.4,-255.3],wcg:[-103.5,-671.9],qyb:[-129,-239.7],feb:[-72.4,-467.3],zhb:[-56.2,-431.6]},LMCLEAR=[/* 宮原眼科 stands on the corner of 中山路 and 綠川東街: nothing in front of either face */[[-140,-172],[-133,-184],[-94,-192],[-92,-181],[-116,-170],[-110,-156],[-120,-147]],[[-150,-436],[-132,-441],[-128,-405],[-150,-405]],[[-386,-340],[-434,-324],[-430,-308],[-391,-320]],[[17,-1064],[13,-1082],[46,-1096],[57,-1100],[51,-1116],[62,-1121],[73.5,-1088]],[[-28,-256],[-26,-268],[-35,-292],[2,-307],[12,-284],[22,-278]]];
for(const k in LMSITE){const[x,z]=LMSITE[k],b=WORLD.buildings.find(b=>Math.hypot(b.p[0][0]-x,b.p[0][1]-z)<.3);if(b)b.lmk='open';LMSITE[k]=b?b.p:null}
// the square over the covered 綠川 in front of 東協廣場 is laid by hand
WORLD.roads=WORLD.roads.filter(r=>!(r.t==='service'&&r.p.length===2&&r.p.some(q=>Math.hypot(q[0]+11.7,q[1]+272.2)<.3)));// stub into the court, now paved
LMSITE.asp=WORLD.plazas.find(p=>Math.hypot(p[0][0]+37.3,p[0][1]+241.7)<.3);if(LMSITE.asp)WORLD.plazas=WORLD.plazas.filter(p=>p!==LMSITE.asp);
if(CENTRAL)CENTRAL.b=CENTRAL.b.filter(b=>{const x=b.p.reduce((s,q)=>s+q[0],0)/b.p.length,z=b.p.reduce((s,q)=>s+q[1],0)/b.p.length;return!LMCLEAR.some(p=>{let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++)if(p[i][1]>z!==p[j][1]>z&&x<(p[j][0]-p[i][0])*(z-p[i][1])/(p[j][1]-p[i][1])+p[i][0])c=!c;return c})});
