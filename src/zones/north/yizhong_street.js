// ---------- stalls of 一中街: carts on the pavement from 太平路 to 三民路 and inside the lanes for walkers beyond it ----------
// Known: the street and its lanes (OpenStreetMap), carts and boards close together in front of the shops (street photos of 2024 and 2025).
// Estimated: every single cart: place, trade and colours. Boards carry only kinds of food, no shop names. Nothing stands on the road for cars.
if(NSITE&&NSITE.yi&&AREA.site('zones/north/yizhong_street.js')){const used=[],P0=[640,-1330];
 const row=(p,half,walk,step,seed,share)=>{let K=landmarkKit(),n=seed,c=0;for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<step)continue;const u=[(b[0]-a[0])/L,(b[1]-a[1])/L];
   for(let t=step*.6;t<L-step*.4;t+=step)for(const s of[-1,1]){n++;if(zh(n,2,795)>share)continue;if(walk&&(n>>1&1?1:-1)!==s)continue;const m=[a[0]+u[0]*t,a[1]+u[1]*t],nn=[-u[1]*s,u[0]*s],q=half+(walk?-.75:.84),o=[m[0]+nn[0]*q,m[1]+nn[1]*q],cor=[[-1,-.62],[1,-.62],[1,.62],[-1,.62],[0,0]].map(([e,f])=>[o[0]+u[0]*e+nn[0]*f,o[1]+u[1]*e+nn[1]*f]);
     if(cor.some(z=>inPlan(...z)||!walk&&roadsAt(...z,-.02))||used.some(z=>Math.hypot(z[0]-o[0],z[1]-o[1])<3.6)||SIGNALS.some(z=>Math.hypot(z[0]-o[0],z[1]-o[1])<9)||WORLD.roads.some(r=>r.p!==p&&CARROAD.has(r.t)&&lineDist(...o,r.p)<r.w/2+(walk?1.6:3.2)))continue;
     used.push(o);const F={o,u:s>0?u:u.map(v=>-v),n:nn,L:2};foodCart(K,F,n,!walk||n%3===0,false);solidBlock(cor.slice(0,4),1.4);
     // trees, lamps and racks give way
     for(const L of[TREES,LAMPS])for(let j=L.length;j--;)if(Math.hypot(L[j][0]-o[0],L[j][1]-o[1])<1.9)L.splice(j,1);if(++c%16===0){K.done(.9);K=landmarkKit()}}}K.done(.9)};
 for(const r of WORLD.roads){if(r.n==='一中街'&&CARROAD.has(r.t)&&r.w>=9)row(r.p.filter(q=>q[0]>470),r.w/2,false,5.2,700,.62);else if(r.t==='pedestrian'&&r.p.every(q=>q[0]>840&&q[0]<1060&&q[1]<-1480&&q[1]>-1690))row(r.p,r.w/2,true,4.4,900+(r.p[0][0]|0),.8)}
 HZP.push(['一中街商圈','臺中一中旁邊的購物街，從太平路一路到三民路，後面還有幾條給人走的小巷。攤位的位置和賣什麼是推估的，看板只寫食物種類。',[520,2,-1226],[-30,14,-22],60])}
