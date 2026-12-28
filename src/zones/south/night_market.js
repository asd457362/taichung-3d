// ---------- 忠孝路觀光夜市: food carts on the pavement of 忠孝路 between 國光路 and 台中路, lit boards, market sign with a cat ----------
// Known: the street and its extent (city tourism pages, a map board at a hotel), hours from the afternoon on; from night photos the carts at the kerb under tarpaulins, rows of lit upright boards, plastic stools, the green and yellow market sign with a cat.
// Estimated: every single cart: place, trade and colours (boards carry only kinds of food, no shop names); where the market sign stands. The carts stay on the pavement here, because cars and buses use the whole road.
if(WWIN){const LO=QN==='low',R=WORLD.roads.filter(r=>r.n==='忠孝路').map(r=>r.p),mid=x=>{for(const p of R)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i];if((x-a[0])*(x-b[0])<=0&&a[0]!==b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return null};
 // three stretches, one mesh set each, so that far ones can be skipped
 for(const[X0,X1,S0]of[[-1022,-800,0],[-800,-565,40],[-565,-338,80]]){const K=landmarkKit(),{AT,rod,sign}=K,DK=[.05,.052,.055];let n=S0;
  for(let x=X0+4;x<X1-3;x+=6.2)for(const s of[-1,1]){n++;const X=x+(s>0?0:3)+(zh(n,1,431)-.5)*1.4,zc=mid(X);if(zc===null||zh(n,2,431)<.2)continue;const z=zc+s*4.32,W=.95,cor=[[-W,-.62],[W,-.62],[W,.62],[-W,.62],[0,0]].map(([a,b])=>[X+a,z+b]);if(cor.some(q=>roadsAt(...q,-.02)||inPlan(...q))||[-5.5,-3,0,3,5.5].some(d=>roadsAt(X+d,z+s*4,.4)))continue;
   // frame of the cart: see kit/food_cart.js
   const F={o:[X,z],u:[-s,0],n:[0,s],L:2};F.u=s>0?[1,0]:[-1,0];foodCart(K,F,n);
   solidBlock(cor.slice(0,4),1.4)}
  // market sign with the cat at either end
  for(const[x,f]of[[-1019,-1],[-345,1]]){if(x<X0||x>X1)continue;const zc=mid(x),z=zc+4.6,G={o:[x,z],u:[0,-f],n:[f,0]};rod('metal',AT(G,0,0,0),AT(G,0,0,6.6),.09,DK,8);ocol({cx:x,cz:z,ax:1,az:0},-.1,.1,-.1,.1,0,4);for(const d of[1,-1])sign(G,-1.5,1.5,4.2,7.2,d*.1,(k,w,h)=>{k.fillStyle='#1fa58a';k.beginPath();k.roundRect(w*.03,h*.4,w*.94,h*.57,w*.08);k.fill();k.strokeStyle='#f4efdc';k.lineWidth=w*.02;k.stroke();k.fillStyle='#d6e04a';k.beginPath();k.arc(w*.24,h*.27,w*.17,0,7);k.fill();k.fillStyle='#1b5a4a';k.textAlign='center';k.textBaseline='middle';k.font=`bold ${h*.1}px sans-serif`;k.fillText('台中',w*.24,h*.22);k.font=`bold ${h*.055}px sans-serif`;k.fillText('Night Market',w*.24,h*.32);
    k.fillStyle='#f6d25a';for(const s of[-1,1]){k.beginPath();k.moveTo(w*(.66+s*.2),h*.05);k.lineTo(w*(.66+s*.21),h*.22);k.lineTo(w*(.66+s*.06),h*.13);k.fill()}k.beginPath();k.ellipse(w*.66,h*.26,w*.23,h*.17,0,0,7);k.fill();k.fillStyle='#fff8e6';k.beginPath();k.ellipse(w*.66,h*.31,w*.13,h*.09,0,0,7);k.fill();k.fillStyle='#2a1c10';for(const s of[-1,1]){k.beginPath();k.arc(w*(.66+s*.09),h*.24,w*.022,0,7);k.fill();k.fillRect(w*(.66+s*.2)-w*.05,h*.29,w*.1,h*.008)}k.beginPath();k.arc(w*.66,h*.285,w*.018,0,7);k.fill();
    k.fillStyle='#ffffff';k.font=`bold ${h*.21}px "Noto Sans TC",sans-serif`;k.fillText('忠孝路',w*.5,h*.57);k.font=`bold ${h*.17}px "Noto Sans TC",sans-serif`;k.fillText('觀光夜市',w*.5,h*.8)},120,d)}
  K.done(.9)}
 HZP.push(['忠孝路觀光夜市','國光路到台中路之間的忠孝路，下午開始擺攤到深夜。臭豆腐、蚵仔煎、肉圓、藥燉排骨，兩邊騎樓和路旁都是吃的。',[-740,2,598],[-46,16,6],70])}
