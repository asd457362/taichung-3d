// ---------- 臺中捷運綠線 round 大慶站: middle line between the two tracks, and the stops where trains call ----------
// Line and stop places from OpenStreetMap (Overture 2026-12); its two tracks are drawn 7 m apart, here they lie 4.1 m apart as in the cab view films. Heights: zones/south/metro_kit.js, DY(z) for the part that is lower
// stop: middle of the platforms, u = east along the track. null on a phone that is nowhere near (core/area.js)
const MRT=(()=>{const ST=[{n:'九張犁',en:'Jiuzhangli',code:'116',o:[-5217,354.4],u:[Math.cos(-.1645),Math.sin(-.1645)]},...WDQ?[{n:'大慶',en:'Daqing',code:'115',o:[WDQ.cx-125*WDQ.u[0]+35*WDQ.u[1],WDQ.cz-125*WDQ.u[1]-35*WDQ.u[0]],u:WDQ.u}]:[],{n:'豐樂公園',en:'Feng-le Park',code:'114',o:[-3783.8,-1207],u:[.4285,-.9035],d:-7.4,up:true}];// d: this much lower than the others; up: the way to the other platform is a floor higher
 if(!WDQ||!AREA.near(ST.map(s=>s.o),1500))return null;const E=(s,a)=>[s.o[0]+a*s.u[0],s.o[1]+a*s.u[1]],[J,D]=ST,Q=ST[ST.length-1];
 // west → east → north
 const C0=[[-6014,482.5],[-5903,466.4],[-5624,421.3],[-5543,407.6],[-5461.6,393.8],[-5412.7,386.3],E(J,-48),J.o,E(J,48),[-5038.5,327.1],[-4664,265.3],[-4520,240.9],[-4420,224.6],E(D,-40),D.o,E(D,37),[-4237,194.7],[-4212,189.3],[-4190,181],[-4170,167.5],[-4155.5,149.5],[-4143,126.5],[-4132,97.5],[-4105,0],[-4079,-93.5],[-4067,-144],[-4062.6,-172],[-4062.8,-195],[-4065,-214],[-4107.4,-490],[-4108.4,-510],[-4106.5,-532],[-4099,-560],[-4090,-580],E(Q,-45),Q.o,E(Q,45),[-3547.7,-1689],[-3471.8,-1822.5],[-3442.4,-1879.8]];
 const C1=[C0[0]];for(let i=1;i<C0.length;i++){const a=C0[i-1],b=C0[i],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/70));for(let k=1;k<=n;k++)C1.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}
 const LO=QN==='low',P=[];for(let i=0;i+1<C1.length;i++){const p1=C1[i],p2=C1[i+1],L=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]),q=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l*L,(b[1]-a[1])/l*L]},t1=q(C1[Math.max(0,i-1)],p2),t2=q(p1,C1[Math.min(C1.length-1,i+2)]),n=Math.max(1,Math.round(L/(LO?12:7)));
  for(let k=0;k<n;k++){const t=k/n,u=t*t,v=u*t,h=j=>(2*v-3*u+1)*p1[j]+(v-2*u+t)*t1[j]+(3*u-2*v)*p2[j]+(v-u)*t2[j];P.push([h(0),h(1)])}}P.push(C1[C1.length-1]);
 const N=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]});
 // track centreline at offset o (+ = right of the way east, the south side)
 const off=o=>P.map((p,i)=>[p[0]-N[i][1]*o,p[1]+N[i][0]*o]);
 const loc=(s,x,z)=>[(x-s.o[0])*s.u[0]+(z-s.o[1])*s.u[1],(z-s.o[1])*s.u[0]-(x-s.o[0])*s.u[1]];
 // rail top, platform, concourse; half the distance between the tracks; platform edge; doors along the platform, from its middle
 // the line comes down between 三民西路 and 豐樂公園站, where it stands lower (ESTIMATED from the entrance building, 29.3 m high, and street views)
 const DY=z=>{const t=Math.max(0,Math.min(1,(-600-z)/520));return -7.4*t*t*(3-2*t)};
 return{ST,P,N,off,loc,DY,RY:19.42,PY:20.4,CY:15.3,T:2.05,EDGE:3.66,DOORS:[-18.7,-14.7,-10.7,-6.7,-2.7,2.7,6.7,10.7,14.7,18.7]}})();
// 九張犁 lies among fields outside the districts built so far: its roads and the few farmhouses near it (OpenStreetMap; storeys estimated)
if(MRT){const R=(t,w,n,...p)=>WORLD.roads.push({p,t,w,n,l:'',o:0,late:1});
 R('secondary',7.5,'建國路',[-4511.5,233.6],[-4765,275.5],[-5035,319.5],[-5088.6,329.4],[-5114,333.5],[-5255.9,356.2],[-5310.6,364.9],[-5386,378]);R('secondary',7.5,'建國路',[-5459,401.5],[-5364.4,385.7],[-5253.9,367.4],[-5118.4,346.8],[-5003.1,328.4],[-4765,289.7],[-4556.6,253.4]);
 R('residential',7,'大忠南街',[-5494.7,255.9],[-5410.5,231.7],[-5323.7,207.7],[-5096.5,151.6]);R('service',4.5,'',[-5275.9,290],[-5258.5,341.1],[-5255.9,356.2]);R('service',4.5,'',[-5275.9,290],[-5269,222]);R('service',4.5,'',[-5064.7,230.4],[-5222.3,264.5]);
 for(const[lv,...p]of[[1,[-5343.2,351],[-5343.9,344.7],[-5354.3,345.9],[-5353.6,352.1]],[1,[-5337.1,337.5],[-5337.8,327.1],[-5408.9,331.4],[-5407.1,361.8],[-5362.1,359],[-5362.7,348.6],[-5356.5,348.2],[-5357,338.7]],[2,[-5213.6,249.6],[-5201.7,245.3],[-5203.9,238.3],[-5215.9,242.5]],[1,[-5224.3,225],[-5214.5,221.7],[-5224.4,192.1],[-5234.2,195.4]],[2,[-5251.9,226.7],[-5250.8,243.5],[-5229.9,242.1],[-5230.9,225.4]],[2,[-5293.5,260.3],[-5300.7,262.1],[-5295.4,283.7],[-5288.2,281.9]],[1,[-5386.6,286.6],[-5376.2,287.6],[-5375,275],[-5385.4,274.1]]])CENTRAL.b.push({p,lv,k:'house',n:'',h:lv*3.3})}
// 文心南路 between the railway and 永春東路 (scripts/zone_wenxin.py): streets, houses, 南苑公園, shop names
const MWX=MRT&&AREA.near(MRT.ST.slice(-1).map(s=>s.o),1500)?await fetch('zones/wenxin.json').then(r=>r.ok?r.json():null).catch(()=>null):null;
if(MWX&&CENTRAL){WORLD.roads.push(...MWX.roads.map(r=>({...r,late:1})));CENTRAL.b.push(...MWX.b);CENTRAL.shops.push(...MWX.shops);WORLD.lots.push(...MWX.lots);WORLD.real.push(MWX.district);for(const{p}of MWX.parks){p.late=1;WORLD.parks.push(p)}}
