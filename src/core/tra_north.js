// ---------- the railway from 精武 on to 太原, 松竹 and 頭家厝: where the two stations stand, how the line comes down, the passing tracks of 太原 ----------
// Tracks, platforms and outlines: OpenStreetMap (Overture 2026-12). At 太原 two tracks run between the platforms and two more pass behind them; 松竹 and 頭家厝 have two tracks. The whole line north of 精武 is drawn lower than in the
// centre, as in street views of 2024 and 2025: the halls lie only one flight above the street, and 捷運綠線 crosses above the railway at 松竹路. Heights are ESTIMATED.
const NDY=(x,z)=>x>1500&&z<-900?-4.2*MSM((-900-z)/850):0,TDY=(x,z)=>x<-4310?WDY(x):NDY(x,z);// how much lower than at 臺中 the line lies
// a phone builds this part only when it is near; elsewhere the line ends behind 精武 as a plain viaduct
const NRX=!SLIM||AREA.near([[2610,-2144],[3530,-3631],[4425,-5101]],1500),RAILEND=p=>NRX?p[1]<-5560:p[0]>2300||p[1]<-1800;
// frame of a station: a along the line (north), b across it (east); L half the length of the platforms, T half the distance of the tracks, B0…B1 the platforms, stair: what stands on them [a0, a1], sk: joints of the deck beside the station
const TYS={n:'太原',en:'Taiyuan',cx:2609.8,cz:-2144.4,u:[.52607,-.85044],L:85,T:1.95,B0:3.55,B1:11.3,stair:[[-31,-14],[-2,14]],sk:[0,0]},
 SZS={n:'松竹',en:'Songzhu',cx:3529.65,cz:-3631.3,u:[.52625,-.85033],L:91.5,T:2.7,B0:4.3,B1:10.9,stair:[[-31,-14],[-2,14]],sk:[0,0]},
 TJS={n:'頭家厝',en:'Toujiacuo',cx:4424.96,cz:-5101.45,u:[.52605,-.85045],L:94,T:2.05,B0:3.65,B1:9.95,stair:[[-31,-14],[-2,14]],sk:[0,0]},NST=NRX?[TYS,SZS,TJS]:[],
 nsAt=(x,z,m=0,w=20)=>NST.find(q=>{const[a,b]=wsLoc(q,x,z);return Math.abs(a)<q.L+m&&Math.abs(b)<w}),
 // offset of a passing track of 太原 at a
 TYO=a=>TYS.T+11.95*MSM((240-Math.abs(a))/118),nsPt=(q,a,b)=>[q.cx+a*q.u[0]-b*q.u[1],q.cz+a*q.u[1]+b*q.u[0]];
// through a station both tracks run straight, a hand's width from the platforms
for(const q of NST)for(const[k,s]of[[0,-1],[1,1]]){const P=WORLD.rails[k].p,at=p=>wsLoc(q,...p),i=P.findIndex((p,j)=>j&&at(P[j-1])[0]<0&&at(p)[0]>=0&&Math.hypot(p[0]-q.cx,p[1]-q.cz)<1500),near=p=>Math.abs(at(p)[0])<140;
 WORLD.rails[k].p=[...P.slice(0,i).filter(p=>!near(p)),nsPt(q,-128,s*q.T),nsPt(q,128,s*q.T),...P.slice(i).filter(p=>!near(p))]}
const TYLOOP=NRX?[-1,1].map(s=>{const o=[];for(let a=-240;a<=240;a+=Math.abs(a+8)<112?16:8)o.push(nsPt(TYS,a,s*TYO(a)));return o}):[];
