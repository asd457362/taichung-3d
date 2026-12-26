// ---------- 大智排水 and the old 旱溪 at the south edge of 南區, 柳川 between 復興北路 and 文心南路 ----------
// Known: the water surface above 明德街, bridges and streets (OpenStreetMap). Estimated: its width below 明德街 (only a line is mapped there), depth and walls (as the other channels of the city), weeds and trees.
if(WSE){const LO=QN==='low',near=TREES.filter(t=>t[0]>-1450&&t[0]<-480&&t[1]>1380||t[0]<-3380&&t[0]>-3880&&t[1]>440&&t[1]<770),free=(x,z,r)=>!roadsAt(x,z,r)&&!inPlan(x,z)&&!RIVER.chanAt(x,z);let k=0;
 for(const p of[...WSE.river,...WSE.liu])for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<5)continue;let n=[-(b[1]-a[1])/l,(b[0]-a[0])/l];if(inPoly((a[0]+b[0])/2+n[0]*.3,(a[1]+b[1])/2+n[1]*.3,p))n=[-n[0],-n[1]];
  for(let s=2.5;s<l-1.5;s+=4.2){k++;const q=o=>[a[0]+(b[0]-a[0])*s/l+n[0]*o,a[1]+(b[1]-a[1])*s/l+n[1]*o];
   if(!LO&&zh(k,1,621)<.6){const w=q(-1.1-1.8*zh(k,2,621));if(inPoly(...w,p)&&inPoly(w[0]+.9,w[1],p)&&inPoly(w[0]-.9,w[1],p))LEAFY.push(['bush',w[0],-2.15,w[1],.95,.34,.85,k,[0x6f8a42,0x87924e,0x55783a][k%3]])}
   if(k%2)continue;const t=q(2.8),r=3.4;if(!free(...t,1)||[[r,0],[-r,0],[0,r],[0,-r]].some(o=>inPlan(t[0]+o[0],t[1]+o[1]))||near.some(e=>Math.hypot(e[0]-t[0],e[1]-t[1])<5.5))continue;const T=[t[0],t[1],.55+.12*zh(k,3,621),['luan','banyan','camphor'][k%3]];near.push(T);TREES.push(T)}}}
