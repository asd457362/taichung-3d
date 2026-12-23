await LOAD.step(.3,'蓋臺中車站');
// ---------- new station 臺中車站 (2016) ----------
let NSCON=null;const SKYB=[105.2,111.6],SKYZ=46.4,NSF=93.5,FASC=7.5,L2=8;// L2: 2F floor (train hall + shops; 1F = bus station, 3F = platforms)
// NSF: ground-floor glass line, set back so 臺中轉運中心南站 platforms C/D fit under the roof; FASC: underside of the front fascia (bus clearance)
const BAYS=[[117.25,123.55],[139.45,145.75],[176.45,182.75]],WBAY=[51.85,57.95];// ground-floor entrance bays: 復興路 side (world x), west end (world z)
const SDX=52.5,SDZ=-85,_st0=STRUT.length;beginXF({tx:SDX,tz:SDZ,ox:0,oz:0,c:1,s:0,k:1});
const WH=C(0xf4f4f2),CON=C(0xcfc9bc);
// WELLS: stair/escalator openings from the 2F paid area up through the deck, either side of each platform's lift (臺鐵 2F plan, 12 m column grid).
const WELLS=[[65,75.5,142.9,147.6],[93.5,104,142.9,147.6],[65,75.5,128.2,132.9],[93.5,104,128.2,132.9],[65,75.5,111.2,115.9],[93.5,104,111.2,115.9]];
const wellCut=(x0,x1,z0,z1,fn)=>{const W=WELLS.filter(w=>w[0]<x1&&w[1]>x0&&w[2]<z1&&w[3]>z0),xs=[...new Set([x0,x1,...W.flatMap(w=>[w[0],w[1]])])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++){const a=xs[i-1],b=xs[i],H=W.filter(w=>w[0]<=a&&w[1]>=b).sort((p,q)=>p[2]-q[2]);let z=z0;for(const h of H){fn(a,b,z,h[2]);z=h[3]}fn(a,b,z,z1)}};
wellCut(-67,280,100,158,(a,b,c,d)=>box(a,b,12.5,14.5,c,d,CON,{s:'wall',t:'plain'}));for(const z of[100,157.4])box(-67,280,14.5,15.8,z,z+.6,CON,'plain');// east of local x 280 the deck follows the real line (東段高架)
for(let x=-50;x<280;x+=25){if(x>30&&x<165)continue;for(const z of[103,155]){box(x-1,x+1,0,12.5,z-1,z+1,CON,'plain');col(x-1,x+1,z-1,z+1,0,12.5)}}
[105,121.8,138.1,154.5].forEach(z=>track(z,-67,280,14.5));
for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]]){wellCut(-67,272,z0,z1,(a,b,c,d)=>box(a,b,14.5,15.3,c,d,WHITE,{s:'plain',t:'plaza'}));for(const z of[z0+.3,z1-.6])box(-67,272,15.3,15.31,z,z+.3,C(0xdfae35),'plain');
 const zc=(z0+z1)/2;for(let x=-60;x<272;x+=30){if(x>40&&x<155)continue;STRUT.push([[x,15.3,zc],[x,18,zc],.35]);for(const[dx,dz]of[[-4,-5],[4,-5],[-4,5],[4,5]])STRUT.push([[x,18,zc],[x+dx,20.5,zc+dz],.16]);col(x-.5,x+.5,zc-.5,zc+.5,15,22)}
 for(let x=-60;x<260;x+=55)if(x<40||x>110)box(x,x+1.6,15.3,17.6,zc-.3,zc+.3,C(0x2f3c48),'plain')}
// curved surfaces
function surf(nu,nv,fn,top,under){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=fn(i/nu,j/nv);p.push(r[0],r[1],r[2]);uv.push(r[3],r[4])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+(nu+1),c=a+1,d=b+1;ix.push(a,b,c,c,b,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,top);m.castShadow=true;m.receiveShadow=true;S.add(m);const m2=new THREE.Mesh(g,under);S.add(m2);return g}
T.metal=ctex(256,256,(k)=>{k.fillStyle='#5a636c';k.fillRect(0,0,256,256);for(let i=0;i<256;i+=32){k.fillStyle='#6e7882';k.fillRect(0,i,256,3)}for(let i=0;i<256;i+=128){k.fillStyle='#4b535b';k.fillRect(i,0,3,256)}for(let i=0;i<500;i++){k.fillStyle=`rgba(255,255,255,${rnd()*.05})`;k.fillRect(rnd()*256,rnd()*256,6,2)}});
T.under=ctex(256,256,(k)=>{k.fillStyle='#e9ecee';k.fillRect(0,0,256,256);k.strokeStyle='#b9c0c6';k.lineWidth=4;for(let i=0;i<256;i+=32){k.beginPath();k.moveTo(0,i);k.lineTo(256,i);k.stroke()}k.lineWidth=2;for(let i=0;i<256;i+=64){k.beginPath();k.moveTo(i,0);k.lineTo(i+64,256);k.moveTo(i+64,0);k.lineTo(i,256);k.stroke()}});
T.solar=ctex(256,256,(k)=>{k.fillStyle='#c9cdd1';k.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=0;x<4;x++){k.fillStyle='#284a7c';k.fillRect(x*64+3,y*64+3,58,58);k.strokeStyle='#5a78a8';k.lineWidth=1;for(let i=1;i<4;i++){k.beginPath();k.moveTo(x*64+3+i*14.5,y*64+3);k.lineTo(x*64+3+i*14.5,y*64+61);k.stroke()}}k.fillStyle='#e8eaec';k.fillRect(0,0,256,8)});
const gt=T.glass.clone();gt.needsUpdate=true;gt.repeat.set(1/3,1/3);const MAT_GLASS=new THREE.MeshPhongMaterial({color:0x7d98a8,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,shininess:90,specular:0xffffff});
const metalM=new THREE.MeshPhongMaterial({map:T.metal,shininess:40,specular:0x556070}),underM=new THREE.MeshLambertMaterial({map:T.under,side:THREE.BackSide}),solarM=new THREE.MeshPhongMaterial({map:T.solar,shininess:70,specular:0x667788});
// main roof (aerials, construction and close-up photos listed in refs/station_hall_SOURCES.md): one big shell on four arched edges. It comes down
// to the tree columns at the corners and is creased along one diagonal (復興路 east corner → plaza west corner), so it reads as two wings.
// Raised skylight bands cross the crease at right angles, each over a trussed arch; grey standing-seam panels between; the crease opens into glass
// toward the corners; all four arches carry a lens of glass with vertical fins.
const VZ0=70,VZ1=170,ROOF={cx:97.5,cz:120,a:58,b:57,y0:17};
// side: which wing the point belongs to (sign of u - v), so slopes on the crease stay one-sided
const roofUV=(u,v,side)=>{const s=Math.min(1,Math.abs(u+v)/2),d=Math.max(0,(u-v)/2*side);return ROOF.y0+8*(1-u*u)+9*(1-v*v)-3.6*Math.exp(-d/.13)*(.35+.65*Math.min(1,s*1.25))*(1-Math.pow(s,8))},
 roofY=(x,z)=>{const u=(x-ROOF.cx)/ROOF.a,v=(z-ROOF.cz)/ROOF.b;return roofUV(u,v,u>=v?1:-1)};
{let q=77;const lr=()=>(q=q*16807%2147483647)/2147483647,X=u=>ROOF.cx+ROOF.a*u,Z=v=>ROOF.cz+ROOF.b*v,lowR=QN==='low',DN=lowR?8:14,
  P3=(a,d,side,dy)=>{const u=a+d,v=a-d;return[X(u),roofUV(u,v,side)+dy,Z(v)]},
  nor=(a,d,side)=>{const u=a+d,v=a-d,e=.004,gx=(roofUV(u+e,v,side)-roofUV(u-e,v,side))/(2*e*ROOF.a),gz=(roofUV(u,v+e,side)-roofUV(u,v-e,side))/(2*e*ROOF.b),l=Math.hypot(gx,1,gz);return[-gx/l,1/l,-gz/l]},
  buf=()=>({p:[],n:[],u:[],i:[]}),top=buf(),ceil=buf(),sky=buf(),grille=buf(),web=buf(),frame=buf(),glass=buf(),fin=buf();
 const vtx=(b,p,n,u,v)=>{b.p.push(...p);b.n.push(...n);b.u.push(u,v);return b.p.length/3-1};
 // sheet between a0 and a1 on one wing, d running from the crease side to the eave
 const RIB=.2,HW=.0135,gore=a=>Math.min(.008+.05*Math.pow(Math.abs(a),3),(1-Math.abs(a))*.5),M=40.7;
 const sheet=(b,a0,a1,na,side,dy,down,uvf)=>{const ids=[];for(let j=0;j<=na;j++){const a=a0+(a1-a0)*j/na,w=gore(a),row=[];for(let i=0;i<=DN;i++){const d=side*(w+(1-Math.abs(a)-w)*i/DN),n=nor(a,d,side),t=uvf(a,d,i/DN);row.push(vtx(b,P3(a,d,side,dy),down?n.map(x=>-x):n,t[0],t[1]))}ids.push(row)}
  for(let j=0;j<na;j++)for(let i=0;i<DN;i++){const A=ids[j][i],B=ids[j][i+1],Cq=ids[j+1][i+1],D=ids[j+1][i];((side>0)!==down)?b.i.push(A,Cq,B,A,D,Cq):b.i.push(A,B,Cq,A,Cq,D)}};
 // vertical ribbon along a line of constant a (skirts of the bands, webs of the arches)
 const wall=(b,a,side,y0,y1,out,rep)=>{const w=gore(a);let L=0,pp=null;const ids=[];for(let i=0;i<=DN;i++){const d=side*(w+(1-Math.abs(a)-w)*i/DN),p=P3(a,d,side,0);if(pp)L+=Math.hypot(p[0]-pp[0],p[1]-pp[1],p[2]-pp[2]);pp=p;const n=[out*.7,0,out*.7];ids.push([vtx(b,[p[0],p[1]+y0,p[2]],n,L/rep,0),vtx(b,[p[0],p[1]+y1,p[2]],n,L/rep,1)])}
  for(let i=0;i<DN;i++)b.i.push(ids[i][0],ids[i+1][0],ids[i+1][1],ids[i][0],ids[i+1][1],ids[i][1])};
 const ribs=[-4,-3,-2,-1,0,1,2,3,4].map(k=>k*RIB),edges=[-.992,...ribs.flatMap(r=>[r-HW,r+HW]),.992];
 for(let k=0;k<edges.length-1;k+=2)for(const s of[1,-1]){const a0=edges[k],a1=edges[k+1];sheet(top,a0,a1,lowR?3:6,s,0,false,(a,d)=>[d*M/3.2,a*M*2/6]);sheet(ceil,a0,a1,lowR?3:6,s,-.5,true,(a,d)=>[d*M/3.6,a*M*2/7.2])}
 for(const r of ribs)for(const s of[1,-1]){sheet(sky,r-HW,r+HW,1,s,.5,false,(a,d)=>[(a-r)/HW*.5+.5,Math.abs(d)*M*2/3]);sheet(grille,r-HW,r+HW,1,s,-2.1,true,(a,d)=>[(a-r)/HW*.5+.5,Math.abs(d)*M*2/2.4]);
  wall(frame,r-HW,s,-.05,.52,-1,3);wall(frame,r+HW,s,-.05,.52,1,3);wall(web,r-HW,s,-2.1,-.5,-1,2.1);wall(web,r+HW,s,-2.1,-.5,1,2.1)}
 // glass along the crease, widening toward the two low corners
 {const N=lowR?24:48;let pr=null;for(let j=0;j<=N;j++){const a=-.985+1.97*j/N,w=gore(a),row=[-1,0,1].map(k=>{const s=k||1,p=P3(a,k*w,s,k?.12:.2);return vtx(glass,p,[0,1,0],k+1,a*M*2/2.4)});if(pr)for(let i=0;i<2;i++)glass.i.push(pr[i],row[i],row[i+1],pr[i],row[i+1],pr[i+1]);pr=row}}
 // the four arched edges: fascia, glass lens with fins, bottom chord
 const EDG=[['x',-1],['x',1],['z',-1],['z',1]],tubes=[],tube=(pts,r,n=48)=>{const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),lowR?n>>1:n,r,lowR?5:8);tubes.push(g)};
 for(const[ax,e]of EDG){const N=lowR?28:56,at=t=>{const w=-1+2*t,u=ax==='x'?e:w,v=ax==='x'?w:e,h=roofUV(u,v,u>=v?1:-1);return{x:X(u),z:Z(v),h}},out=ax==='x'?[e,0,0]:[0,0,e],k=ax==='x'?.7:.62,lo=q=>ROOF.y0-.9+(q.h-ROOF.y0)*k+(q.h-ROOF.y0<.3?.1:0),A=[],Bt=[];let pr=null;
  for(let i=0;i<=N;i++){const q=at(i/N),off=.06*e,x=q.x+(ax==='x'?off:0),z=q.z+(ax==='z'?off:0),y0=lo(q),id=[vtx(frame,[x,q.h-.85,z],out,i*2,0),vtx(frame,[x,q.h+.3,z],out,i*2,1),vtx(glass,[q.x,y0,q.z],out,i,y0/2.4),vtx(glass,[q.x,q.h-.8,q.z],out,i,q.h/2.4)];
   if(pr){frame.i.push(pr[0],id[0],id[1],pr[0],id[1],pr[1]);if(q.h-y0>1.1)glass.i.push(pr[2],id[2],id[3],pr[2],id[3],pr[3])}pr=id;A.push([q.x,q.h-.7,q.z]);Bt.push([q.x,Math.min(y0,q.h-.8),q.z])}
  tube(A,.42);tube(Bt,.3);
  const NF=lowR?24:48;for(let i=1;i<NF;i++){const q=at(i/NF),y0=lo(q),y1=q.h-.8;if(y1-y0<.6)continue;const g=ax==='x'?[.62,.13]:[.13,.62],c=[q.x-out[0]*.36,q.z-out[2]*.36],bx=[c[0]-g[0]/2,c[0]+g[0]/2,c[1]-g[1]/2,c[1]+g[1]/2];
   for(const[n,pts]of[[[-1,0,0],[[0,2],[0,3]]],[[1,0,0],[[1,3],[1,2]]],[[0,0,-1],[[1,2],[0,2]]],[[0,0,1],[[0,3],[1,3]]]]){const o=[];for(const[p,y]of[[0,y0],[1,y0],[1,y1],[0,y1]])o.push(vtx(fin,[bx[pts[p][0]],y,bx[pts[p][1]]],n,0,0));fin.i.push(o[0],o[1],o[2],o[0],o[2],o[3])}}
  // diagonal struts from the bottom chord back up to the shell
  for(let i=3;i<(lowR?0:22);i++){const q=at((i-.5)/24),y0=lo(q);if(q.h-y0<1.6)continue;const x=q.x-out[0]*4.2,z=q.z-out[2]*4.2;STRUT.push([[q.x,y0,q.z],[x,roofY(x,z)-1,z],.11])}}
 // the pair of tubes under the crease
 for(const s of[-1,1]){const pts=[];for(let i=0;i<=24;i++){const a=-.97+1.94*i/24,w=gore(a);pts.push(P3(a,s*w,s,-1.5))}tube(pts,.36,60)}
 const pan=ctex(512,512,k=>{k.fillStyle='#8b9297';k.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=-1;j<4;j++){const y=j*170.67+(i%2)*85+(i*37)%50,g=138+lr()*30;for(const o of[0,512]){k.fillStyle=`rgb(${g|0},${g+6|0},${g+10|0})`;k.fillRect(i*128+3,y+o+2,123,167)}}k.fillStyle='rgba(235,240,243,.55)';for(let i=0;i<4;i++)k.fillRect(i*128+1,0,2,512)}),
  cel=ctex(512,512,k=>{k.fillStyle='#4f5355';k.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<8;j++){const g=186+lr()*22;k.fillStyle=`rgb(${g|0},${g|0},${g-5|0})`;k.fillRect(i*128+6,j*64+4,117,56);k.fillStyle='rgba(90,94,96,.35)';for(let m=1;m<4;m++)k.fillRect(i*128+6,j*64+4+m*14,117,1.5)}k.fillStyle='#e4e6e5';for(const x of[0,256])k.fillRect(x-3,0,8,512)}),
  skt=ctex(128,256,k=>{k.fillStyle='#e6e9ea';k.fillRect(0,0,128,256);for(let j=0;j<2;j++){k.fillStyle='#6f8794';k.fillRect(20,j*128+8,88,112);k.fillStyle='rgba(225,238,245,.35)';k.fillRect(20,j*128+8,88,40)}}),
  grl=ctex(128,128,k=>{k.fillStyle='#8e9191';k.fillRect(0,0,128,128);k.fillStyle='#dcdedc';for(let y=0;y<128;y+=8)k.fillRect(0,y,128,5);k.fillStyle='#efefec';k.fillRect(0,0,10,128);k.fillRect(118,0,10,128);k.fillRect(0,0,128,7)}),
  wbt=ctex(128,96,k=>{k.clearRect(0,0,128,96);k.strokeStyle='#e9ebea';k.lineWidth=9;k.beginPath();k.moveTo(0,96);k.lineTo(64,0);k.lineTo(128,96);k.stroke();k.lineWidth=12;k.beginPath();k.moveTo(0,3);k.lineTo(128,3);k.moveTo(0,93);k.lineTo(128,93);k.stroke()});
 const SM=o=>new THREE.MeshStandardMaterial({roughness:.6,metalness:0,...o}),mesh=(b,m,cast)=>{const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',b.p,3],['normal',b.n,3],['uv',b.u,2]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,n));g.setIndex(b.i);const o=new THREE.Mesh(g,m);o.castShadow=cast;o.receiveShadow=true;S.add(o);return o};
 const lit=c=>({emissive:0xffffff,emissiveMap:c,emissiveIntensity:.1});// light bounced up from the pale deck
 mesh(top,SM({map:pan,roughness:.42,metalness:.35,side:THREE.DoubleSide}),true);mesh(ceil,SM({map:cel,side:THREE.DoubleSide,...lit(cel)}),false);mesh(sky,SM({map:skt,roughness:.25,side:THREE.DoubleSide}),false);
 mesh(grille,SM({map:grl,side:THREE.DoubleSide,...lit(grl)}),false);mesh(web,SM({map:wbt,alphaTest:.5,side:THREE.DoubleSide}),false);mesh(frame,SM({color:0xd9dddf,side:THREE.DoubleSide}),false);mesh(fin,SM({color:0x55636f,roughness:.5,metalness:.3,side:THREE.DoubleSide}),false);
 mesh(glass,SM({color:0x7fa9bf,roughness:.08,metalness:.2,transparent:true,opacity:.38,depthWrite:false,side:THREE.DoubleSide}),false);
 const tb=new THREE.Mesh(mergeG(tubes,['position','normal','uv']),SM({color:0xe9ebea,roughness:.5}));tb.castShadow=true;S.add(tb)}
// tree columns: foot clad in red-brown stone up to about 5.5 m over the deck, a bundle of three steel tubes, four long branches up to the shell
const rustT=ctex(256,256,k=>{let q=31;const r=()=>(q=q*16807%2147483647)/2147483647;k.fillStyle='#4a2a1f';k.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=r()*18;k.fillStyle=`rgb(${128+v|0},${74+v*.7|0},${54+v*.6|0})`;k.fillRect(i*128+1.5,j*64+1.5,125,61)}for(let i=0;i<2600;i++){k.fillStyle=r()<.5?'rgba(60,30,20,.28)':'rgba(205,150,120,.22)';k.fillRect(r()*256,r()*256,1+r()*2,1+r()*2)}}),rustM=new THREE.MeshStandardMaterial({map:rustT,roughness:.7});
function treeCol(x,z){{const g=new THREE.BoxGeometry(2.8,13.5,2.8),p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?p.getZ(i):p.getX(i))/2.4+.5,(p.getY(i)+6.75)/2.4);const m=new THREE.Mesh(g,rustM);m.position.set(x,6.75,z);m.castShadow=m.receiveShadow=true;S.add(m);box(x-1.5,x+1.5,13.5,13.72,z-1.5,z+1.5,WH,'plain')}col(x-1.45,x+1.45,z-1.45,z+1.45,0,13.7);const k=Math.max(14.8,Math.min(18,roofY(x,z)-6.5));
 for(let i=0;i<3;i++){const a=i*2.094+.5;STRUT.push([[x+Math.cos(a)*.5,13.5,z+Math.sin(a)*.5],[x+Math.cos(a)*.42,k,z+Math.sin(a)*.42],.3])}
 for(const dx of[-9,9])for(const dz of[-6.5,6.5]){let X2=x+dx,Z2=z+dz;X2=Math.max(ROOF.cx-ROOF.a+1,Math.min(ROOF.cx+ROOF.a-1,X2));Z2=Math.max(ROOF.cz-ROOF.b+1,Math.min(ROOF.cz+ROOF.b-1,Z2));STRUT.push([[x+Math.sign(dx)*.3,k-.4,z+Math.sign(dz)*.3],[X2,roofY(X2,Z2)-.9,Z2],.26])}}
for(const z of[VZ0,VZ1])for(const x of[42,97.5,153])treeCol(x,z);
for(const z of[94,161])for(const x of[42,153])treeCol(x,z);
// side platform roofs with solar panels
for(const[xa,xb]of[[-67,42],[153,272]]){surf(30,16,(a,b)=>{const x=xa+(xb-xa)*a,z=98+62*b,w=b*2-1;return[x,18.8+3.6*Math.sqrt(Math.max(0,1-w*w)),z,a*(xb-xa)/12,b*4.7]},solarM,underM);
 // raised curved ribs between the solar fields, plain metal along both eaves (aerial photos)
 {const yy=b=>18.8+3.6*Math.sqrt(Math.max(0,1-(b*2-1)**2)),strip=(x0,x1,b0,b1,dy,m)=>surf(1,b1-b0>.5?14:3,(a,b)=>{const q=b0+(b1-b0)*b;return[x0+(x1-x0)*a,yy(q)+dy,98+62*q,a,b]},m,m),rm=new THREE.MeshLambertMaterial({color:0xd6dadc}),em=new THREE.MeshLambertMaterial({color:0x99a1a6});
  for(let x=xa+5;x<xb-2;x+=11){strip(x,x+1.5,.02,.98,.34,rm);strip(x+1.9,x+2.9,.1,.9,.16,em)}strip(xa,xb,.012,.17,.12,em);strip(xa,xb,.86,.988,.12,em)}
 box(xa,xb,18.2,19,97.6,98.6,WH,'plain');box(xa,xb,18.2,19,159.4,160.4,WH,'plain')}
// stairs: {x0,x1,z0,z1,y0,y1,ax:'x'|'z',rev} rise from y0 to y1 along ax (rev: rising toward the low end); walkable via groundAt
const STAIRS=[];
// escalator along x (rises toward +x, or toward -x when rev): steps texture on a sloped tread, grey truss, glass balustrades, black handrails
const ESCSTEP=(()=>{const t=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});t.wrapS=THREE.RepeatWrapping;return t})();
const ESCM={tr:new THREE.MeshStandardMaterial({color:0x7b8186,roughness:.45,metalness:.5}),gl:new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),hr:new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:.5}),cb:new THREE.MeshStandardMaterial({color:0xb8bec4,roughness:.3,metalness:.8})};
function escFlight(s){STAIRS.push(s);const run=s.x1-s.x0,H=s.y1-s.y0,len=Math.hypot(run,H),ang=Math.atan2(H,run)*(s.rev?-1:1),w=s.z1-s.z0,cz=(s.z0+s.z1)/2,cx=(s.x0+s.x1)/2,cy=(s.y0+s.y1)/2;
 const g=new THREE.Group(),m=(geo,mat,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,mat);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o)};
 const st=ESCSTEP.clone();st.needsUpdate=true;st.repeat.set(len/2,1);m(new THREE.BoxGeometry(len,.06,w-.35),new THREE.MeshStandardMaterial({map:st,roughness:.5,metalness:.5}),cx,cy+.25,cz,ang);
 m(new THREE.BoxGeometry(len+1,1.1,w),ESCM.tr,cx,cy-.35,cz,ang);
 for(const e of[-1,1]){const zz=cz+e*(w/2-.08);m(new THREE.BoxGeometry(len,.85,.03),ESCM.gl,cx,cy+.75,zz,ang);m(new THREE.BoxGeometry(len+.2,.07,.09),ESCM.hr,cx,cy+1.2,zz,ang)}
 for(const[x,y]of[[s.x0,s.y0],[s.x1,s.y1]]){const lo=(x===s.x0)===!s.rev;m(new THREE.BoxGeometry(1.2,.03,w-.2),ESCM.cb,x+((x===s.x0)?-.6:.6),y+.015,cz)}
 S.add(g)}
function flight(s,col,solid,rail=true){const L=s.ax==='z'?s.z1-s.z0:s.x1-s.x0,n=Math.max(4,Math.round((s.y1-s.y0)/.17)),d=L/n;STAIRS.push(s);
 for(let i=0;i<n;i++){const y=s.y0+(i+1)/n*(s.y1-s.y0),a=s.rev?L-(i+1)*d:i*d,yb=solid?0:y-.3;if(s.ax==='z')box(s.x0,s.x1,yb,y,s.z0+a,s.z0+a+d,col,'plain');else box(s.x0+a,s.x0+a+d,yb,y,s.z0,s.z1,col,'plain')}
 if(rail){const lo=s.rev?(s.ax==='z'?s.z1:s.x1):(s.ax==='z'?s.z0:s.x0),hi=s.rev?(s.ax==='z'?s.z0:s.x0):(s.ax==='z'?s.z1:s.x1);
  const sides=s.ax==='z'?[[s.x0-.12,s.x0],[s.x1,s.x1+.12]]:[[s.z0-.12,s.z0],[s.z1,s.z1+.12]];
  for(const[c0,c1]of sides){const P=(t,y)=>s.ax==='z'?[c0,y,t]:[t,y,c0],Q=(t,y)=>s.ax==='z'?[c1,y,t]:[t,y,c1];const ctr=s.ax==='z'?[(c0+c1)/2+(c0<s.x0?-3:3),0,(lo+hi)/2]:[(lo+hi)/2,0,(c0+c1)/2+(c0<s.z0?-3:3)];
   quadOut('plain',[P(lo,s.y0),P(hi,s.y1),P(hi,s.y1+1.05),P(lo,s.y0+1.05)],ctr,[0,0,1,1],C(0xb9c9d3));quadOut('plain',[Q(lo,s.y0),Q(hi,s.y1),Q(hi,s.y1+1.05),Q(lo,s.y0+1.05)],ctr,[0,0,1,1],C(0xb9c9d3))}}}
// ---------- station interior: atrium under the vaults + concourse under the tracks ----------
flat(42,153,NSF-.5,100.2,.09,'floor');
// full-height glass front under the arches (doors at ground)
for(const[a,b]of[[42.5,62],[70,90],[105,125],[133,152.5]]){box(a,b,0,FASC,NSF-.1,NSF+.1,WHITE,{s:'glass',k:'py'});col(a,b,NSF-.3,NSF+.3,0,FASC)}
for(const[a,b]of[[62,70],[90,105],[125,133]])box(a,b,3.4,FASC,NSF-.1,NSF+.1,WHITE,{s:'glass',k:'py'});
for(let x=44;x<153;x+=2.8)box(x-.06,x+.06,0,FASC,NSF-.2,NSF+.2,WH,'plain');
// front fascia: the photo elevation stays on the original front line above the bus bays; white edge beam along its underside
box(42,153,FASC-.6,FASC,70.6,71.2,WH,'plain');
// photo facades from the GPT elevations (refs/new_station_*): ground floor + name band, front/back and both ends
{const TL=new THREE.TextureLoader(),hi=QN!=='low',tx=(n,srgb=true,rep=false)=>new Promise(res=>TL.load('tex/'+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;res(t)},undefined,()=>res(null)));
 const[fC,fN,sC,sN,mC,mN,cC,cN,ceC]=await Promise.all([0,0,0,0,tx('ns_metal',true,true),hi?tx('ns_metal_n',false,true):0,tx('ns_concrete',true,true),hi?tx('ns_concrete_n',false,true):0,tx('ns_ceiling',true,true)]);
 const mk=(map,nm,o={})=>hi?new THREE.MeshStandardMaterial({map,normalMap:nm||null,roughness:.8,metalness:0,...o}):new THREE.MeshLambertMaterial({map,...o});
 const FM=mk(fC,fN,{side:THREE.DoubleSide}),SM=mk(sC,sN,{side:THREE.DoubleSide});TXTM.push(FM,SM);
 const H=15.8,DOOR=3.4,doors=[[62,70],[90,105],[125,133]];
 // facade strip on plane z (front/back) or x (ends), cut around holes [p0,p1,y0,y1] so doors and the skybridge stay open
 const strip=(mat,a0,a1,top,fixed,alongX,flip,holes)=>{const pos=[],uv=[],ix=[],u=p=>{const t=(p-a0)/(a1-a0);return flip?1-t:t},P=(p,y)=>alongX?[p,y,fixed]:[fixed,y,p];
  const ys=[...new Set([0,top,...holes.flatMap(h=>[h[2],h[3]])])].filter(y=>y>=0&&y<=top).sort((a,b)=>a-b);
  for(let k=1;k<ys.length;k++){const y0=ys[k-1],y1=ys[k],ym=(y0+y1)/2,hs=holes.filter(h=>h[2]<=ym&&h[3]>=ym).sort((a,b)=>a[0]-b[0]);let c=a0;
   const seg=(p0,p1)=>{if(p1-p0<.01)return;const o=pos.length/3;[[p0,y0],[p1,y0],[p1,y1],[p0,y1]].forEach(([p,y])=>{pos.push(...P(p,y));uv.push(u(p),y/H)});ix.push(o,o+1,o+2,o,o+2,o+3)};
   hs.forEach(h=>{seg(c,h[0]);c=Math.max(c,h[1])});seg(c,a1)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;S.add(m)};
 const DH=doors.map(([a,b])=>[a,b,0,DOOR]);
 // facades are modelled in Blender (scripts/ns_facade.py → public/models/ns_facades.glb): concrete pilasters, slotted aluminium bands,
 // recessed curtain wall, louvres, shutters, entrance doors. Placed in station coordinates (this block runs inside the station XF).
 {const ox=SDX,oz=SDZ;new GLTFLoader().load('models/ns_facades.glb',gl=>{const put=(name,x,z,ry)=>{const o=gl.scene.getObjectByName(name);if(!o)return;const c=o.clone();c.position.set(x+ox,0,z+oz);c.rotation.set(0,ry,0);
   const hole=(x0,x1,y0,y1,z0,z1)=>[new THREE.Plane(new THREE.Vector3(-1,0,0),x0+ox),new THREE.Plane(new THREE.Vector3(1,0,0),-x1-ox),new THREE.Plane(new THREE.Vector3(0,1,0),-y1),new THREE.Plane(new THREE.Vector3(0,-1,0),y0),new THREE.Plane(new THREE.Vector3(0,0,-1),z0+oz),new THREE.Plane(new THREE.Vector3(0,0,1),-(z1+oz))];
   const cut=name==='ns_back'?hole(89,141.5,L2+.05,12.3,155,161):name==='ns_end_e'?hole(151,156,3.6,12.4,111.6,151):null;if(cut)R.localClippingEnabled=true;
   c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;if(cut){m.material=m.material.clone();Object.assign(m.material,{clippingPlanes:cut,clipIntersection:true,clipShadows:true})}const mm=m.material;if(mm.transparent){mm.depthWrite=false;mm.side=THREE.DoubleSide}if(mm.map)mm.map.anisotropy=ANISO}});if(name==='ns_back')drop(c,BAYS.map(b=>[b[0]-.06,b[1]+.06,71,76.5]));if(name==='ns_end_w')drop(c,[[92,96,WBAY[0]-.06,WBAY[1]+.06]]);THREE.Object3D.prototype.add.call(S,c)};
   const drop=(o,bs)=>{o.updateMatrixWorld(true);const v=new THREE.Vector3();o.traverse(m=>{if(!m.isMesh)return;const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone(),p=g.attributes.position,keep=[];for(let i=0;i<p.count;i+=3){let q=bs.map(()=>0);for(let k=0;k<3;k++){v.fromBufferAttribute(p,i+k).applyMatrix4(m.matrixWorld);bs.forEach((b,j)=>{if(v.x>b[0]&&v.x<b[1]&&v.y<6.25&&v.z>b[2]&&v.z<b[3])q[j]++})}if(!q.includes(3))keep.push(i,i+1,i+2)}g.setIndex(keep);m.geometry=g})};// open the entrance bays: their doors are rebuilt in station_mall.js
   put('ns_back',42,158.7,0);put('ns_end_w',41.4,71.5,-Math.PI/2);put('ns_end_e',153.6,158,Math.PI/2)})}
 // (no facade on the old front line z 70.9: the deck runs in under the roof to the hall front, station_front.js)
 // ends stop under the viaduct deck so trains run straight through the station
 // roof: standing-seam metal on top (seams run down the slope), white truss ceiling with skylights underneath
 if(mC){mC.center.set(.5,.5);mC.rotation=Math.PI/2;if(mN){mN.center.set(.5,.5);mN.rotation=Math.PI/2}metalM.map=mC;metalM.color.set(0xffffff);metalM.shininess=60;metalM.needsUpdate=true}
 if(ceC){ceC.repeat.set(.6,.6);underM.map=ceC;underM.needsUpdate=true}
 if(cC){const cm=mk(cC,cN);cC.repeat.set(1,1);NSCON=cm}}
box(42,153,3.3,3.6,NSF-.3,NSF+.3,WH,'plain');
// side & back walls
for(const[x,z0,z1]of[[42,71.5,78.7],[42,93.1,WBAY[0]-SDZ],[42,WBAY[1]-SDZ,158],[153,71.5,111.6],[153,151,158]]){box(x-.4,x+.4,0,12.5,z0,z1,CON,{s:'wall'});col(x-.6,x+.6,z0,z1,0,12.5)}box(41.6,42.4,10.6,12.5,78.7,93.1,CON,'plain');box(41.6,42.4,5.6,12.5,WBAY[0]-SDZ,WBAY[1]-SDZ,CON,{s:'wall'});col(41.4,42.6,WBAY[0]-SDZ,WBAY[1]-SDZ,5.6,12.5);
// 2F is open toward 大智北路 (passage, shops, exit 3: station_north.js), so the end wall stops at the 2F floor there
for(const[z0,z1,y0,y1]of[[111.6,122,0,L2-.05],[122,129.2,4.5,L2-.05],[129.2,142.6,0,L2-.05],[142.6,151,0,3.6]]){box(152.6,153.4,y0,y1,z0,z1,CON,{s:'wall'});if(!y0)col(152.4,153.6,z0,z1,0,y1)}
// (ground floor: open at the three entrance bays BAYS, see station_mall.js)
for(const[a,b]of[[42,90],[141.5,153]]){box(a,b,L2-.4,12.5,158,158.3,CON,'plain');col(a,b,157.8,158.5,L2-.4,12.5)}{let p=42;for(const[a,b]of[...BAYS.map(b=>[b[0]-SDX,b[1]-SDX]),[153,153]]){box(p,a,0,L2-.4,158,158.3,CON,'plain');col(p,a,157.8,158.5,0,L2-.4);if(b<153)box(a,b,6.2,L2-.4,158,158.3,CON,'plain');p=b}}
// 復興路 side of the ticket hall is open above the 2F floor (natural ventilation, as built): wall below, balustrade in station_hall.js
box(90,141.5,L2-.4,L2,158,158.3,CON,'plain');col(89,141.5,157.8,158.5,L2-.4,L2+1.3);
// deck front face seen from the atrium
box(42,153,12.2,14.6,99.6,100,C(0xe7e2d8),'plain');
// ---------- floors: 1F bus station + entrance lobby, 2F train hall over the whole footprint, 3F platforms on the deck ----------
// 2F slab z 71→158 (covers the 1F bus bays C/D), open wells over the 1F→2F escalators
const H2=[[46,62,95,98.6],[133,149,95,98.6],[42,50.5,77,93.5],[83.3,90.7,73.3,76.6],[92.5,107.5,154.2,157.7],[115.5,129.5,107.5,112.1]],MALLW=[168,182,22.5,27.1];/* last: 鐵鹿大街 escalators (station_mall.js) */// last but one: west entrance flights; last: bus island C stair// last: west entrance flights
{const xs=[...new Set([42,153,...H2.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),zs=[...new Set([71,100,158,...H2.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const x0=xs[i-1],x1=xs[i],z0=zs[j-1],z1=zs[j];if(H2.some(h=>x0>=h[0]&&x1<=h[1]&&z0>=h[2]&&z1<=h[3]))continue;
  flat(x0,x1,z0,z1,FASC-.02,'lit',C(0xe4e2dc))}
 box(42,153,FASC,L2,70.9,71.4,WH,'plain');
 // inside face of the 2F front: white lining behind the photo fascia (so the elevation isn't seen mirrored from the hall), open at the skybridge and the two plaza-stair entries
 // 2F front is open to the station-front deck (natural ventilation, no curtain wall at walking level): structural columns on a 12 m grid only
 for(const[a,b,y0]of[[42,44,L2],[151,153,L2],[44,151,12.6]])box(a,b,y0,15.8,71.15,71.3,C(0xeeece7),{s:'wall',t:'plain'});
 for(const[a,b]of[[42,44],[151,153]])col(a,b,71,71.4,L2,15.8);
 for(const x of[56,68,80,92,116,128,140]){box(x-.45,x+.45,L2,12.6,70.6,71.5,C(0xd8d5cd),'plain');col(x-.5,x+.5,70.5,71.6,L2,12.6)}
 // glass balustrades round the wells (open on the arrival side)
 for(const[x0,x1,z0,z1,open]of[[...H2[0],'px'],[...H2[1],'nx']]){const G2=(a,b,c,d)=>{box(a,b,L2,L2+1.1,c,d,WHITE,{s:'glass',k:'py'});box(a,b,L2+1.1,L2+1.18,c,d,C(0xb0b6bb),'plain');col(a,b,c,d,L2,L2+1.2)};
  G2(x0,x1,z0-.1,z0);G2(x0,x1,z1,z1+.1);if(open!=='nx')G2(x0-.1,x0,z0,z1);if(open!=='px')G2(x1,x1+.1,z0,z1)}}
// 1F lobby lights + back wall (behind it: station plant rooms under the tracks)
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide}),lg=new THREE.PlaneGeometry(3,.4),L=[];for(let x=48;x<150;x+=6)for(const z of[74,80,86,92,96.5])L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length),_m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,FASC-.05,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
// (the wall between the bus lobby and 鐵鹿大街 is in station_mall.js)
textPlane('↑ 2F 火車大廳・售票・商店  Train Hall・Tickets・Shops',30,1.1,'#1c4f9c','#ffffff',97.5,5.6,100.15,Math.PI);
// 1F → 2F: escalator pair + stair in each well (west rises toward +x, east toward −x)
for(const[x0,x1,rev]of[[46,62,false],[133,149,true]]){escFlight({x0,x1,z0:95,z1:96.4,y0:0,y1:L2,ax:'x',rev});escFlight({x0,x1,z0:96.6,z1:98,y0:0,y1:L2,ax:'x',rev});flight({x0,x1,z0:98.1,z1:98.55,y0:0,y1:L2,ax:'x',rev},C(0xa9acb0),true,false);
 textPlane('2F 火車大廳 Train Hall ↑',6,.7,'#1c4f9c','#ffffff',rev?x1+.3:x0-.3,2.6,96.7,rev?Math.PI/2:-Math.PI/2);
 STAIRS.push({x0,x1,z0:94.98,z1:98.6,y0:0,y1:L2,ax:'x',rev});// one walkable strip over all three flights, balustrades that stop you on both sides
 for(let i=0;i<16;i++){const a=x0+i,k=rev?16-i:i+1;for(const z of[95.02,98.58])col(a,a+1,z-.06,z+.06,Math.max(-.2,k/2-1.6),k/2+.9)}}
// 站前廣場 → 2F: grand stairs with escalators either side of the bus station (as in the photo: blue-and-white tiled pillars on the steps, green arch sculpture)
{const TILE2=ctex(128,256,(k)=>{k.fillStyle='#f4f6f8';k.fillRect(0,0,128,256);k.strokeStyle='#1f5fa8';k.lineWidth=5;for(let y=0;y<256;y+=32){k.beginPath();k.arc(32,y+16,12,0,6.3);k.arc(96,y+16,12,0,6.3);k.stroke();k.beginPath();k.moveTo(64,y);k.lineTo(64,y+32);k.moveTo(0,y+16);k.lineTo(128,y+16);k.stroke()}k.strokeStyle='#9cb4cc';k.lineWidth=1;for(let y=0;y<256;y+=32)k.strokeRect(0,y,128,32)});
 const tm=new THREE.MeshLambertMaterial({map:TILE2});
}
// interior tree columns rising to the vault
for(const x of[70,125]){box(x-1,x+1,0,2.2,84,86,WHITE,{s:'plain',t:'plain'});col(x-1.1,x+1.1,83.9,86.1,0,6);col(x-.6,x+.6,84.4,85.6,L2,L2+6);const tk=19;STRUT.push([[x,2.2,85],[x,tk,85],.55]);
 for(const[dx,dz]of[[-7,-6],[7,-6],[-7,6],[7,6],[0,-8],[0,8]]){const xx=x+dx;STRUT.push([[x,tk,85],[xx,roofY(xx,85+dz)-.9,85+dz],.25])}}
// ---- interior of the 2F hall (gates, ticket hall, paid area, stairs to the platforms, exit 2): zones/station/station_hall.js
const _sd0=seed;
const lmat=c=>new THREE.MeshLambertMaterial({color:c});
const OPEN=WELLS.map(w=>[...w]);
// product / fridge / book / menu textures
T.goods=ctex(512,256,(k)=>{k.fillStyle='#e9e9e6';k.fillRect(0,0,512,256);for(let r=0;r<3;r++){const y=r*85;k.fillStyle='#b8bcc0';k.fillRect(0,y+76,512,9);let x=2;while(x<510){const w=10+rnd()*22,h=30+rnd()*40;k.fillStyle=`hsl(${rnd()*360},${50+rnd()*40}%,${40+rnd()*30}%)`;k.fillRect(x,y+76-h,w-2,h);k.fillStyle='rgba(255,255,255,.55)';k.fillRect(x+2,y+76-h*.6,w-6,h*.18);x+=w}}});
T.fridge=ctex(512,256,(k)=>{k.fillStyle='#2b3036';k.fillRect(0,0,512,256);for(let d=0;d<4;d++){const x0=d*128+6;k.fillStyle='#dfe9ef';k.fillRect(x0,6,116,244);for(let r=0;r<4;r++){const y=r*60+14;k.fillStyle='#9aa3aa';k.fillRect(x0,y+48,116,4);for(let i=0;i<9;i++){k.fillStyle=`hsl(${rnd()*360},70%,${40+rnd()*25}%)`;k.fillRect(x0+4+i*12.5,y+10+rnd()*8,9,38)}}k.fillStyle='rgba(255,255,255,.25)';k.fillRect(x0+8,6,14,244)}});
T.books=ctex(512,256,(k)=>{k.fillStyle='#6b4a2f';k.fillRect(0,0,512,256);for(let r=0;r<4;r++){const y=r*64;k.fillStyle='#5a3d27';k.fillRect(0,y+58,512,6);let x=2;while(x<510){const w=5+rnd()*9,h=34+rnd()*20;k.fillStyle=`hsl(${rnd()*360},${30+rnd()*50}%,${25+rnd()*45}%)`;k.fillRect(x,y+58-h,w-1,h);x+=w}}});
TILE.goods=[1,1];TILE.fridge=[1,1];TILE.books=[1,1];
function menuTex(title,items,bg){const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,512,256);k.fillStyle='#fff';k.font='bold 34px "Noto Sans TC",sans-serif';k.fillText(title,20,44);k.font='24px "Noto Sans TC",sans-serif';items.forEach((it,i)=>{k.fillText(it[0],20+(i%2)*250,90+Math.floor(i/2)*40);k.fillText(it[1],180+(i%2)*250,90+Math.floor(i/2)*40)});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function boardAt(tex,x,y,z,w,h,ry){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=ry;S.add(m)}
const CLERKS=[],SHOPR=[];
const RY={nz:Math.PI,px:Math.PI/2,pz:0,nx:-Math.PI/2};
function shop(R,dir,name,sc,kind){const W=along(dir)?R.x1-R.x0:R.z1-R.z0,D=along(dir)?R.z1-R.z0:R.x1-R.x0,Lr=(a0,a1,b0,b1)=>L(dir,R,a0,a1,b0,b1),ctr=(a,b)=>{const r=Lr(a,a,b,b);return[r[0],r[2]]};
 SHOPR.push([R.x0,R.x1,R.z0,R.z1,YB]);flat(R.x0,R.x1,R.z0,R.z1,.11,'floor');
 const wc=C(0xf4f2ee),bk=Lr(0,W,D-.2,D);box(bk[0],bk[1],0,4.3,bk[2],bk[3],wc,'wall');col(bk[0],bk[1],bk[2],bk[3],0,4.3);
 for(const[a0,a1]of[[0,.2],[W-.2,W]]){const r=Lr(a0,a1,0,D);box(r[0],r[1],0,4.3,r[2],r[3],wc,'wall');col(r[0],r[1],r[2],r[3],0,4.3)}
 const d0=W*.3,d1=d0+2;for(const[a0,a1]of[[.2,d0],[d1,W-.2]]){const r=Lr(a0,a1,0,.08);box(r[0],r[1],0,3.2,r[2],r[3],WHITE,{s:'glass',k:'py'});col(r[0],r[1],r[2],r[3],0,3.2)}
 {const r=Lr(0,W,0,.25);box(r[0],r[1],3.2,4.3,r[2],r[3],C(0x2a2e33),'plain');const[cx,cz]=ctr(W/2,-.02);textPlane(name,Math.min(W*.8,8),.85,sc,'#ffffff',cx,3.75,cz,RY[dir])}
 flat(R.x0,R.x1,R.z0,R.z1,4.3,'lit',C(0xdedcd6));{const r=Lr(1,W-1,1.5,D-1.5);flat(r[0],r[1],r[2],r[3],4.28,'lit',C(0xfff6dd))}
 const shelf=(a0,a1,b0,b1,h,tex)=>{const r=Lr(a0,a1,b0,b1),len=a1-a0,uv=[0,0,len/2.2,1],ff=along(dir)?{nz:{g:tex,uv},pz:{g:tex,uv}}:{px:{g:tex,uv},nx:{g:tex,uv}};box(r[0],r[1],0,h,r[2],r[3],C(0xd9d9d6),{s:'plain',f:ff});col(r[0],r[1],r[2],r[3],0,h)};
 const counter=(a0,a1,b0,b1,c=0x9b7a55)=>{const r=Lr(a0,a1,b0,b1);box(r[0],r[1],0,1.05,r[2],r[3],C(c),'plain');box(r[0]-.05,r[1]+.05,1.05,1.12,r[2]-.05,r[3]+.05,C(0xeeeeee),'plain');col(r[0],r[1],r[2],r[3],0,1.2);const q=Lr(a0+.3,a0+.8,b0+.2,b0+.6);box(q[0],q[1],1.12,1.45,q[2],q[3],C(0x333333),'plain')};
 const clerk=(a,b)=>{const[x,z]=ctr(a,b);CLERKS.push([x,z,RY[dir]+Math.PI,YB])};
 const back=(tex,h=2.3)=>{const r=Lr(.4,W-.4,D-.85,D-.2),len=W-.8,uv=[0,0,len/2.2,1];box(r[0],r[1],0,h,r[2],r[3],C(0xd0d0cc),{s:'plain',f:{[dir]:{g:tex,uv}}});col(r[0],r[1],r[2],r[3],0,h)};
 const menu=(title,items,bg)=>{const[x,z]=ctr(W/2,D-.25);boardAt(menuTex(title,items,bg),x,3.2,z,Math.min(W*.7,6),1.6,RY[dir])};
 if(kind==='store'||kind==='store2'){back(kind==='store'?'fridge':'goods');shelf(1.2,W-3.2,2.4,3,1.7,'goods');shelf(1.2,W-3.2,4.1,4.7,1.7,'goods');counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='gift'){back('goods');for(let i=0;i<3;i++){const a=1+i*(W-3)/3;const r=Lr(a,a+2,2.6,3.8);box(r[0],r[1],0,.85,r[2],r[3],C(0x8d5a2b),'plain');col(r[0],r[1],r[2],r[3],0,1);for(let j=0;j<6;j++){const q=Lr(a+.15+(j%3)*.6,a+.65+(j%3)*.6,2.75+Math.floor(j/3)*.55,3.2+Math.floor(j/3)*.55);box(q[0],q[1],.85,.85+.18+rnd()*.3,q[2],q[3],C(pick([0xc62828,0xf2c230,0xb71c1c,0xffffff])),'plain')}}counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='drink'){counter(d1+.4,W-.3,1.6,2.3,0x5d3a1a);clerk(W-2,3.2);menu('手搖飲 MENU',[['珍珠奶茶','55'],['四季春','35'],['鮮奶茶','60'],['冬瓜檸檬','50'],['多多綠','50'],['芋頭鮮奶','65']],'#3e2415');back('fridge',1.2)}
 if(kind==='cafe'){counter(W-4,W-.3,1.4,2.1,0x2e5d34);clerk(W-2,2.9);menu('COFFEE',[['美式','80'],['拿鐵','110'],['卡布奇諾','110'],['手沖','150']],'#1f3b24');
  for(const a of[1.6,3.6]){const[x,z]=ctr(a,3.4);const t=new THREE.Mesh(new THREE.CylinderGeometry(.45,.45,.75,16),lmat(0x6d4c35));t.position.set(x,.38,z);S.add(t);col(x-.45,x+.45,z-.45,z+.45,0,.8);for(const o of[-.75,.75]){const q=Lr(a+o-.2,a+o+.2,3.2,3.6);box(q[0],q[1],0,.45,q[2],q[3],C(0x3b3b3b),'plain')}}}
 if(kind==='bakery'){back('goods');for(let i=0;i<2;i++){const a=1+i*3.2,r=Lr(a,a+2.6,2,3);box(r[0],r[1],0,.9,r[2],r[3],C(0xe8dcc4),'plain');col(r[0],r[1],r[2],r[3],0,1.3);const g=Lr(a,a+2.6,2,3);box(g[0],g[1],.9,1.35,g[2],g[3],WHITE,{s:'glass'});for(let j=0;j<8;j++){const q=Lr(a+.2+(j%4)*.6,a+.6+(j%4)*.6,2.15+Math.floor(j/4)*.4,2.45+Math.floor(j/4)*.4);box(q[0],q[1],.9,1.05,q[2],q[3],C(pick([0xc98b4a,0xb5773a,0xe0b070])),'plain')}}counter(W-2.6,W-.4,.9,1.6);clerk(W-1.5,2.1)}
 if(kind==='bento'){counter(d1+.3,W-.3,1.2,2,0x1d4f9c);clerk(W-2,2.8);menu('鐵路便當',[['排骨便當','100'],['雞腿便當','120'],['素食便當','90'],['紀念便當','150']],'#0d2d5e');for(let j=0;j<6;j++){const q=Lr(d1+.6+j*.55,d1+1.05+j*.55,1.3,1.8);box(q[0],q[1],1.12,1.24,q[2],q[3],C(0xd23b2b),'plain')}}
 if(kind==='books'){back('books',3);const r=Lr(.25,.85,1,D-1);box(r[0],r[1],0,2.6,r[2],r[3],C(0x6b4a2f),{s:'plain',f:along(dir)?{px:{g:'books',uv:[0,0,2,1]}}:{pz:{g:'books',uv:[0,0,2,1]}}});col(r[0],r[1],r[2],r[3],0,2.6);
  const t=Lr(W*.45,W*.45+2.4,2.4,3.6);box(t[0],t[1],0,.8,t[2],t[3],C(0x8d6e4f),'plain');col(t[0],t[1],t[2],t[3],0,1);for(let j=0;j<8;j++){const q=Lr(W*.45+.1+(j%4)*.58,W*.45+.6+(j%4)*.58,2.5+Math.floor(j/4)*.55,2.95+Math.floor(j/4)*.55);box(q[0],q[1],.8,.86,q[2],q[3],C(pick(SB.map(h=>parseInt(h.slice(1),16)))),'plain')}counter(W-2.4,W-.4,.9,1.6);clerk(W-1.4,2.1)}
 if(kind==='tech'){back('goods',2.6);const t=Lr(1.2,W-3.2,2.6,3.6);box(t[0],t[1],0,.85,t[2],t[3],C(0xf5f5f5),'plain');col(t[0],t[1],t[2],t[3],0,1);for(let j=0;j<5;j++){const q=Lr(1.5+j*1.2,2.1+j*1.2,2.9,3.3);box(q[0],q[1],.85,.88,q[2],q[3],C(0x111111),'plain')}counter(W-2.6,W-.4,.9,1.6,0x37474f);clerk(W-1.5,2.1)}}
// butterfly-roof forecourt (outside the gates): colliders of the benches and planters, which are drawn by station_front.js
YB=L2;
for(const x of[52,58,137,143])for(const z of[80,88]){col(x,x+4,z,z+.6,0,.6)}
for(const[x,z]of[[47,76],[150.5,93],[80,74.5],[115,74.5]])col(x-.5,x+.5,z-.5,z+.5,0,2);
YB=0;
// platform extras: vending machines, waiting rooms
for(const[zc,side]of[[113.5,1],[130.5,1],[145.25,1]]){for(const x of[30,180])col(x,x+1,zc+.95,zc+1.85,15,18);// the machines themselves: station_front.js
 box(150,158,15.3,18,zc-2,zc+2,WHITE,{s:'glass'});box(150,158,18,18.15,zc-2,zc+2,C(0xdddddd),'plain');col(150,158,zc-2,zc+2,15,18);textPlane('候車室 Waiting Room',5,.6,'#1d3557','#fff',154,18.6,zc-2.05,Math.PI)}

// platform furniture: name boards, benches, signs
for(const[zc,ry]of[[109.7,Math.PI],[117.3,0],[126.7,Math.PI],[134.3,0],[141.2,Math.PI],[149.3,0]]){for(let x=-60;x<260;x+=60){if(x>40&&x<130)continue;
 const g=textPlane('臺中  Taichung',6,1.1,'#ffffff','#1d3557',x,18.2,zc,ry);box(x-3.1,x-2.95,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');box(x+2.95,x+3.1,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');}}// seats: station_front.js
// tactile guide strips along the platform edges: station_hall.js

// the city shares one PRNG: leave it exactly where the previous interior left it (1942 draws), or every building after this changes
seed=(_sd0+Math.imul(1942,0x6D2B79F5))|0;
endXF();
for(let i=_st0;i<STRUT.length;i++)for(const k of[0,1]){STRUT[i][k]=[STRUT[i][k][0]+SDX,STRUT[i][k][1],STRUT[i][k][2]+SDZ]}
