// ---------- 台中慈濟靜思堂 across 文心南路 from 捷運豐樂公園站 ----------
// Known: outline and height of 25.3 m (OpenStreetMap, 國土測繪中心); from street views of 2025: pale washed stone, a lower wing towards the road with tall arches and planting along the edge of its roof, a high block with narrow upright windows behind it.
// Estimated: where the high part begins, number and size of the windows, the sides away from the road. Frame: a north along the road, b towards it
if(MWX){const K=landmarkKit(),{AT,bx,put,rod,wall,sub,open,sign,hx}=K,LO=QN==='low',c=.4161,s=-.9093,F={o:[-3834.3,-1184.5],u:[c,s],n:[-s,c],L:67},WF=K.wf(F),ST=[.6,.595,.57],SD=[.47,.465,.44],FC=[.13,.14,.15],
 frame=(a,b,k)=>{const p=AT(F,a,b,0),o=[p[0],p[2]];return k==='e'?{o,u:[-F.u[0],-F.u[1]].map(v=>-v),n:F.n}:k==='w'?{o,u:F.u.map(v=>-v),n:F.n.map(v=>-v)}:k==='s'?{o,u:F.n,n:F.u.map(v=>-v)}:{o,u:F.n.map(v=>-v),n:F.u}},
 hall=(a0,a1,b0,b1,y0,h,row)=>{for(const[f,L]of[[frame(a0,b1,'e'),a1-a0],[frame(a1,b0,'w'),a1-a0],[frame(a0,b0,'s'),b1-b0],[frame(a1,b1,'n'),b1-b0]]){const H=row(f,L);wall('plain',f,0,L,y0,h,0,H,ST);bx('plain',f,-.25,L+.25,0,.35,h-.9,h-.35,SD);bx('plain',f,-.1,L+.1,-.3,.12,h-.35,h+.7,ST);if(!LO)for(let y=y0+4.4;y<h-2;y+=4.4)bx('plain',f,0,L,0,.1,y-.16,y+.1,SD)}
  K.flat('plain',[[a0,b0],[a1,b0],[a1,b1],[a0,b1]].map(q=>{const p=AT(F,...q,0);return[p[0],p[2]]}),h+.02,4,[.42,.43,.41]);if(y0<1)ocol(WF,a0,a1,b0,b1,0,h)},
 // wing by the road: arches below, a loggia with a balustrade, small windows on top
 low=(f,L)=>{const n=Math.max(1,Math.round(L/6.7)),w=L/n,H=[];for(let i=0;i<n;i++){const x=(i+.5)*w;H.push(open(f,{c:x,w:3.5,y0:.5,h:5,kind:'round',d:.7,cols:3,rows:3,fc:FC,rev:SD}));H.push(open(f,{c:x,w:4.2,y0:6.9,h:3.9,kind:'seg',d:1.1,cols:4,rows:2,fc:FC,rev:SD}));bx('plain',f,x-2.1,x+2.1,-.35,-.15,7.7,7.85,ST);for(let k=0;k<(LO?0:9);k++)bx('plain',f,x-2+k*.48,x-1.86+k*.48,-.32,-.18,6.9,7.7,ST);for(const e of[-1.3,1.3])H.push(open(f,{c:x+e,w:1.25,y0:12,h:2,d:.4,cols:1,rows:1,fc:FC,rev:SD}));bx('plain',f,x-w/2-.35,x-w/2+.35,0,.3,.1,14.9,ST)}return H},
 high=(f,L)=>{const n=Math.max(1,Math.round(L/3.4)),w=L/n,H=[];for(let i=0;i<n;i++)for(let j=0;j<(LO?3:5);j++){if(zh(i,j,L*10|0)<.14)continue;H.push(open(f,{c:(i+.5)*w,w:1.15,y0:1.6+j*(LO?7.6:4.6),h:2.9,d:.5,cols:1,rows:2,fc:FC,rev:SD}))}return H};
 hall(0,67,-26,0,.02,15.6,low);hall(0,67,-85,-26,.02,25.3,high);
 // planting along the edge of the lower roof
 for(let a=1.2;a<66;a+=LO?2.4:1.1)K.ball('plain',F,a,-1.3-.5*zh(a*10|0,1,621),16.2,.55+.35*zh(a*10|0,2,621),hx([0x44692c,0x55803a,0x3a5a28][a*10%3|0]),1.1,6);
 // way in with steps, name on the wall
 bx('ashlar',F,28,39,0,2.6,.05,.28,[.52,.51,.48]);bx('ashlar',F,28.4,38.6,0,2.2,.28,.48,[.52,.51,.48]);bx('plain',F,27.6,39.4,0,3.4,5.7,6.2,ST);for(const a of[28.2,38.8])for(const b of[2.9]){bx('plain',F,a-.35,a+.35,b-.35,b+.35,.1,5.7,ST);ocol(WF,a-.4,a+.4,b-.4,b+.4,0,5)}
 sign(frame(0,3.42,'e'),29.4,37.6,5.75,6.15,.01,(k,w,h)=>{k.fillStyle='#4a4436';k.font=`bold ${h*.9}px ${K.SERIF}`;k.textAlign='center';k.textBaseline='middle';k.fillText('慈濟臺中靜思堂',w/2,h*.55)},90);
 K.done(.2)}
