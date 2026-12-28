// ---------- 臺中綠空廊道 east of the station: bicycle lane and footpath along the viaduct, 復興路四段 → 精武車站 ----------
// The centre line is mapped (OSM). Estimated, because no street-level photo of this stretch was found: widths, lane colour, planting, lamps, signs and benches.
if(GREENR&&GREENR.ways.length){const LO=QN==='low',hx=MKHX,W=[1,1,1],DK=hx(0x23272a),WHT=hx(0xeef0ef),PL=[],YP=.13;
 for(const r of GREENR.ways)for(const p of r.p)if(!PL.length||Math.hypot(p[0]-PL.at(-1)[0],p[1]-PL.at(-1)[1])>.3)PL.push(p);
 // even 2 m steps, corners rounded off
 let P=[];{let d=0;for(let i=1;i<PL.length;i++){const[a,b]=[PL[i-1],PL[i]],l=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d<l){P.push([a[0]+(b[0]-a[0])*d/l,a[1]+(b[1]-a[1])*d/l]);d+=2}d-=l}}
 for(let k=0;k<4;k++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+2*p[0]+P[i+1][0])/4,(P[i-1][1]+2*p[1]+P[i+1][1])/4]:p);
 const n=P.length,nrm=()=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l]});let N=nrm();const at=(i,o)=>[P[i][0]+N[i][0]*o,P[i][1]+N[i][1]*o];
 // what stands in the way: coarse grid of low colliders, building outlines, streets
 const CG=new Map(),ck=(x,z)=>Math.floor(x/12)+','+Math.floor(z/12),B0=[480,1860,-940,60];
 for(const c of COL)if((c.y0||0)<2.2&&c.y1>.4&&c.x1>B0[0]&&c.x0<B0[1]&&c.z1>B0[2]&&c.z0<B0[3])for(let x=Math.floor(c.x0/12);x<=Math.floor(c.x1/12);x++)for(let z=Math.floor(c.z0/12);z<=Math.floor(c.z1/12);z++){const k=x+','+z;(CG.get(k)||CG.set(k,[]).get(k)).push(c)}
 const BB=WORLD.buildings.map(b=>{const x=b.p.map(q=>q[0]),z=b.p.map(q=>q[1]);return[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z),b.p]}).filter(b=>b[1]>B0[0]&&b[0]<B0[1]&&b[3]>B0[2]&&b[2]<B0[3]);
 const BG=growGrid(BB,b=>[b[0]-6,b[1]+6,b[2]-6,b[3]+6],25),busy=(x,z,m=.35)=>(CG.get(ck(x,z))||[]).some(c=>x>c.x0-m&&x<c.x1+m&&z>c.z0-m&&z<c.z1+m)||BG(x,z,b=>x>b[0]-m&&x<b[1]+m&&z>b[2]-m&&z<b[3]+m&&[[0,0],[m,0],[-m,0],[0,m],[0,-m]].some(o=>inPoly(x+o[0],z+o[1],b[4])));
 // go round the viaduct piers and whatever else stands on the line: nearest clear offset, spread over the neighbours and smoothed
 let JW=[0,0];
 {const clr=(i,o)=>[-1.7,-.85,0,.85,1.7].every(k=>{const q=at(i,o+k);return!busy(q[0],q[1],.3)}),O=P.map((p,i)=>{if(roadsAt(p[0],p[1],.3))return 0;for(let o=0;o<=6;o+=.4)for(const s of[1,-1])if(clr(i,s*o))return s*o;return 0});
  // 精武車站: columns, stairs and rooms fill the ground under the tracks, so the lane swings out to the clear side of the building and back over 24 m
  const J=P.map((p,i)=>i).filter(i=>P[i][0]>1655&&P[i][1]<-612&&P[i][1]>-836);let jb=[-1,0];for(const s of[1,-1])for(let o=11;o<=18;o+=.5){const c=J.filter(i=>clr(i,s*o)&&!roadsAt(...at(i,s*o),3.2)).length;if(c>jb[0])jb=[c,s*o]}
  let D=O.map((_,i)=>{let m=0;for(let k=Math.max(0,i-3);k<=Math.min(n-1,i+3);k++)if(Math.abs(O[k])>Math.abs(m))m=O[k];return m});for(let k=0;k<8;k++)D=D.map((v,i)=>((D[i-1]??v)+2*v+(D[i+1]??v))/4);{const a=J[0],b=J[J.length-1];D=D.map((v,i)=>{const d=i<a?a-i:i>b?i-b:0,t=Math.max(0,1-d/12),k=t*t*(3-2*t);return v*(1-k)+jb[1]*k})}JW=[J[0]-6,J[J.length-1]+6];P=P.map((p,i)=>at(i,D[i]));N=nrm()}
 GREENR.pts.push(...P);await LOAD.breathe();
 const road=P.map((p,i)=>[-1.3,0,1.3].some(o=>roadsAt(...at(i,o),.3))),free=(i,o,m)=>{const q=at(i,o);return!roadsAt(q[0],q[1],1)&&!busy(q[0],q[1],m)};
 const KS=new Map(),K=i=>{const k=i/70|0;return KS.get(k)||KS.set(k,landmarkKit()).get(k)};
 const strip=(m,i,o0,o1,y,col=W,s=2)=>{const a=at(i,o0),b=at(i+1,o0),c=at(i+1,o1),d=at(i,o1);K(i).put(m,[a[0],y,a[1]],[b[0],y,b[1]],[c[0],y,c[1]],[d[0],y,d[1]],[i*2/s,o0/s,(i+1)*2/s,o1/s],col,[P[i][0],y-9,P[i][1]])};
 LMT.gbike=MKSTD({map:ctex(128,256,k=>{k.strokeStyle='#f4f4ee';k.fillStyle='#f4f4ee';k.lineWidth=7;for(const y of[96,196]){k.beginPath();k.arc(64,y,26,0,7);k.stroke()}k.beginPath();k.moveTo(64,96);k.lineTo(64,196);k.moveTo(64,150);k.lineTo(40,150);k.moveTo(36,88);k.lineTo(92,88);k.stroke();k.beginPath();k.moveTo(64,8);k.lineTo(86,46);k.lineTo(42,46);k.fill()}),alphaTest:.5});
 // runs between streets; each takes the footpath on the side with more room
 const runs=[];for(let i=0,s=0;i<n;i++)if(road[i]||i===n-1){if(i-s>4)runs.push([s,i-1]);s=i+1}
 const LN=hx(0x5b6064),WL=hx(0xe8e8e0),bush=(i,o,k)=>{const q=at(i,o),t=zh(i,o*10|0,62);LEAFY.push(['bush',q[0],.08,q[1],.5+t*.18,.4+t*.4,.5+t*.18,t*6,[0x5d7c39,0x6c8b42,0x4f6e35][k%3]])};
 for(const[s,e]of runs){await LOAD.breathe();let R=0;for(let i=s;i<e;i++)R+=(free(i,2.2)&&free(i,3)?1:0)-(free(i,-2.2)&&free(i,-3)?1:0);const d=R>=0?1:-1;
  const pathOk=[],grOk=[];for(let i=s;i<=e;i++){pathOk[i]=free(i,d*1.7,.1)&&free(i,d*2.5,.1)&&free(i,d*3.3,.1);grOk[i]=!(i>JW[0]&&i<JW[1])&&free(i,-d*1.8,.2)&&free(i,-d*2.9,.2)}
  for(let i=s;i<e;i++){strip('plain',i,-1.3,1.3,YP,LN,5);for(const o of[-1.18,1.18])strip('plain',i,o-.05,o+.05,YP+.006,WL);if(i%3===0)strip('plain',i,-.05,.05,YP+.006,WL);
   for(const o of[-1.36,1.36])K(i).put('plain',[...at(i,o).slice(0,1),YP+.03,at(i,o)[1]],[at(i+1,o)[0],YP+.03,at(i+1,o)[1]],[at(i+1,o-Math.sign(o)*.08)[0],YP+.03,at(i+1,o-Math.sign(o)*.08)[1]],[at(i,o-Math.sign(o)*.08)[0],YP+.03,at(i,o-Math.sign(o)*.08)[1]],MKUV,hx(0x9b988f),[P[i][0],-9,P[i][1]]);
   if(pathOk[i]&&pathOk[i+1])strip('gpave',i,d*1.4,d*3.4,YP,W,4);
   if(grOk[i]&&grOk[i+1]){strip('plain',i,-d*1.4,-d*3.1,YP-.01,hx(0x4d4030));if(!LO||i%2)for(const o of[1.85,2.6])bush(i,-d*o,i/9|0);if(!LO){const q=at(i,-d*2.2);LEAFY.push(['bush',(q[0]+at(i+1,-d*2.2)[0])/2,.08,(q[1]+at(i+1,-d*2.2)[1])/2,.5,.55,.5,i,0x64853d])}}}
  // trees in the planting, lamps and benches beside the footpath
  for(let i=s+4;i<e-3;i++){if(i%9===0&&grOk[i]&&free(i,-d*2.4,1.1)){const q=at(i,-d*2.4),t=[q[0],q[1],.45+zh(i,1,63)*.2,['luan','terminalia','camphor'][i/9%3|0]];TREES.push(t);XTREE.add(t);GREENR.keep.add(t);col(q[0]-.16,q[0]+.16,q[1]-.16,q[1]+.16,0,3)}
   if(i%12===5&&free(i,d*3.7,.25)){const q=at(i,d*3.7),k=K(i),F={o:q,u:[N[i][0],N[i][1]]};k.bx('plain',F,-.06,.06,-.06,.06,0,3.9,WHT);k.bx('plain',F,d>0?-1.1:-.06,d>0?.06:1.1,-.07,.07,3.7,3.82,WHT);k.bx('lamp',F,d>0?-1.05:.2,d>0?-.2:1.05,-.05,.05,3.67,3.7,hx(0xfff0d2));GREENR.glow.push([q[0]-N[i][0]*d*.6,3.62,q[1]-N[i][1]*d*.6,.14]);col(q[0]-.1,q[0]+.1,q[1]-.1,q[1]+.1,0,3)}
   if(i%36===20&&free(i,d*4,.9)){const q=at(i,d*3.8),k=K(i),F={o:q,u:[N[i][1],-N[i][0]]};k.bx('plain',F,-.9,.9,-.22,.22,0,.42,hx(0xc4c1b8));k.bx('gtimb',F,-.95,.95,-.25,.25,.42,.48);col(q[0]-.7,q[0]+.7,q[1]-.7,q[1]+.7,0,.5);SITP.push({x:q[0],y:0,z:q[1],yaw:Math.atan2(-N[i][0]*d,-N[i][1]*d),sh:.48})}}
  // bicycle marks and a guide post at both ends of a run
  for(const[i,q]of[[s+2,1],[e-3,-1]]){const o=q*.62,a=at(i,o-.38*q),b=at(i,o+.38*q),c=at(i+1,o+.38*q),f=at(i+1,o-.38*q),A=q>0?[a,b,c,f]:[f,c,b,a];K(i).put('gbike',...(q>0?[a,b,c,f]:[f,c,b,a]).map(v=>[v[0],YP+.012,v[1]]),[0,0,1,1],W,[P[i][0],-9,P[i][1]]);
   if(e-s>12&&free(i,d*3.75,.4)){const v=at(i,d*3.75),k=K(i),t=[P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]],l=Math.hypot(...t),u=[N[i][0],N[i][1]],F={o:v,u};k.bx('plain',F,-.32,.32,-.06,.06,0,2.2,hx(0x7b6a5d));col(v[0]-.3,v[0]+.3,v[1]-.3,v[1]+.3,0,2.2);const p0=[v[0]-u[0]*.32,v[1]-u[1]*.32],p1=[v[0]+u[0]*.32,v[1]+u[1]*.32];for(const g of[-1,1]){const w=[t[0]/l*g*.06,t[1]/l*g*.06],f=k.face([p0[0]+w[0],p0[1]+w[1]],[p1[0]+w[0],p1[1]+w[1]],v);k.sign(f,.04,.6,.5,2.1,.012,k.text('綠空廊道',{bg:'#7b6a5d',v:true}))}}}}
 // crossings: blocks of white along both edges of the lane
 for(let i=0;i<n-1;i++)if(road[i]&&road[i+1])for(const o of[-1.35,1.35])strip('plain',i,o-.2,o+.2,.115,WL);
 for(const k of KS.values())k.done();
 const m=P[Math.min(n-1,60)];HZP.push(['臺中綠空廊道','沿著高架鐵路的自行車道和步道，由臺中車站東側一路通往精武車站。整條廊道從豐原到大慶，約 21.7 公里。',[m[0]+30,1,m[1]],[-16,5,-9],16])}
