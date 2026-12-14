import * as THREE from 'three'

const $=id=>document.getElementById(id);
const mobile='ontouchstart' in window;
const R=new THREE.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});
R.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));R.setSize(innerWidth,innerHeight);
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;

document.body.prepend(R.domElement);$('load').remove();
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,0.3,3000);
const ANISO=R.capabilities.getMaxAnisotropy();

// ---------- textures ----------
function ctex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
S.background=ctex(4,256,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5d93c9');g.addColorStop(.55,'#a9cbe6');g.addColorStop(1,'#e4eef3');k.fillStyle=g;k.fillRect(0,0,w,h)});
S.fog=new THREE.Fog(0xc9dcea,650,1900);

const T={},TXTM=[];
T.brick=ctex(256,256,(k)=>{k.fillStyle='#d3c4b2';k.fillRect(0,0,256,256);for(let r=0;r<16;r++)for(let c=-1;c<6;c++){const l=30+rnd()*10;k.fillStyle=`hsl(${8+rnd()*8},${48+rnd()*12}%,${l}%)`;k.fillRect(c*48+(r%2)*24+2,r*16+2,44,12)}});
T.res=ctex(1024,256,(k)=>{k.fillStyle='#f3f0ea';k.fillRect(0,0,1024,256);k.strokeStyle='rgba(0,0,0,.05)';for(let i=0;i<1024;i+=16){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.stroke()}for(let i=0;i<256;i+=16){k.beginPath();k.moveTo(0,i);k.lineTo(1024,i);k.stroke()}
 for(let b=0;b<4;b++){const x=b*256;k.fillStyle='rgba(0,0,0,.12)';k.fillRect(x,238,256,18);
  const g=k.createLinearGradient(0,50,0,190);g.addColorStop(0,'#5d7180');g.addColorStop(1,'#1f2a33');k.fillStyle=g;k.fillRect(x+36,52,184,136);
  k.fillStyle=['#e9d9b6','#c9a38a','#b8c7cf','#f0efe8'][b];k.fillRect(x+40+(b*31%90),56,50,128);
  k.strokeStyle='#d8d8d8';k.lineWidth=5;k.strokeRect(x+36,52,184,136);k.beginPath();k.moveTo(x+128,52);k.lineTo(x+128,188);k.stroke();
  if(b!==1){k.fillStyle='rgba(0,0,0,.18)';k.fillRect(x+30,192,200,8);k.strokeStyle='#9aa1a6';k.lineWidth=3;k.strokeRect(x+28,44,200,150);for(let i=x+38;i<x+228;i+=12){k.beginPath();k.moveTo(i,44);k.lineTo(i,194);k.stroke()}}
  if(b===1||b===2){k.fillStyle='#e8e8e4';k.fillRect(x+160,196,70,40);k.fillStyle='#9aa';for(let i=0;i<5;i++)k.fillRect(x+166+i*12,204,6,24)}}});
T.wall=ctex(128,128,(k)=>{k.fillStyle='#f2efe8';k.fillRect(0,0,128,128);k.strokeStyle='rgba(0,0,0,.08)';for(let i=0;i<128;i+=8){k.beginPath();k.moveTo(i,0);k.lineTo(i,128);k.moveTo(0,i);k.lineTo(128,i);k.stroke()}});
T.office=ctex(256,256,(k)=>{const g=k.createLinearGradient(0,0,256,256);g.addColorStop(0,'#7f9db3');g.addColorStop(.5,'#bcd2de');g.addColorStop(1,'#6e8ea6');k.fillStyle=g;k.fillRect(0,0,256,256);k.fillStyle='#3f4c56';k.fillRect(0,206,256,50);k.fillStyle='#e3e8eb';for(let i=0;i<256;i+=64)k.fillRect(i,0,5,256);k.fillRect(0,204,256,4)});
T.shop=ctex(1024,256,(k)=>{for(let b=0;b<4;b++){const x=b*256;if(b===3){k.fillStyle='#9ea3a6';k.fillRect(x,0,256,256);k.fillStyle='#868b8f';for(let i=0;i<256;i+=10)k.fillRect(x,i,256,4);continue}
 const g=k.createLinearGradient(0,40,0,256);g.addColorStop(0,'#fff2cf');g.addColorStop(1,'#a8865c');k.fillStyle=g;k.fillRect(x,30,256,226);
 for(let i=0;i<14;i++){k.fillStyle=`hsl(${rnd()*360},55%,${45+rnd()*20}%)`;k.fillRect(x+10+rnd()*220,70+rnd()*150,18+rnd()*30,14+rnd()*30)}
 k.fillStyle=['#c62828','#1565c0','#2e7d32'][b];k.fillRect(x,0,256,30);k.fillStyle='#ddd';k.fillRect(x,30,256,4);k.fillRect(x+126,30,4,226)}});
const VW=['牙醫診所','當鋪','大飯店','眼鏡行','藥局','補習班','通訊行','小吃部','旅社','銀樓','中醫診所','鞋店','茶行','麵館','服飾','電腦'];
const HW=['太陽餅','珍珠奶茶','鹽酥雞','便當','電器行','機車行','五金行','早餐店','咖啡','書局','水煎包','冰品','肉圓','眼鏡','手機配件','小籠包'];
const SB=['#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a','#ef6c00','#00838f','#fafafa','#ad1457','#283593'];
T.sign=ctex(1024,1024,(k)=>{k.textAlign='center';k.textBaseline='middle';
 VW.forEach((s,i)=>{const bg=SB[i%SB.length];k.fillStyle=bg;k.fillRect(i*64,0,64,512);k.strokeStyle='#fff';k.lineWidth=3;k.strokeRect(i*64+3,3,58,506);k.fillStyle=bg==='#fafafa'||bg==='#f9a825'?'#b71c1c':'#fff';k.font='bold 46px "Noto Sans TC",sans-serif';const st=480/s.length;[...s].forEach((ch,j)=>k.fillText(ch,i*64+32,16+st*(j+.5)))});
 HW.forEach((s,i)=>{const x=(i%2)*512,y=512+Math.floor(i/2)*64,bg=SB[(i+3)%SB.length];k.fillStyle=bg;k.fillRect(x,y,512,64);k.fillStyle=bg==='#fafafa'||bg==='#f9a825'?'#222':'#fff';k.font='bold 44px "Noto Sans TC",sans-serif';k.fillText(s,x+256,y+34)})});
T.asph=ctex(256,256,(k)=>{k.fillStyle='#45484c';k.fillRect(0,0,256,256);for(let i=0;i<3000;i++){const v=50+rnd()*40;k.fillStyle=`rgb(${v},${v},${v+3})`;k.fillRect(rnd()*256,rnd()*256,2,2)}});
T.side=ctex(256,256,(k)=>{for(let y=0;y<10;y++)for(let x=0;x<10;x++){const l=70+rnd()*8;k.fillStyle=`hsl(35,${4+rnd()*4}%,${l}%)`;k.fillRect(x*25.6,y*25.6,25.6,25.6)}k.strokeStyle='rgba(60,55,50,.35)';k.lineWidth=1.5;for(let i=0;i<=256;i+=25.6){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.moveTo(0,i);k.lineTo(256,i);k.stroke()}for(let i=0;i<400;i++){k.fillStyle=`rgba(0,0,0,${rnd()*.08})`;k.fillRect(rnd()*256,rnd()*256,4,4)}});
T.yard=ctex(256,256,(k)=>{k.fillStyle='#8f8c85';k.fillRect(0,0,256,256);for(let i=0;i<4000;i++){const v=110+rnd()*50;k.fillStyle=`rgba(${v},${v-3},${v-8},.5)`;k.fillRect(rnd()*256,rnd()*256,2,2)}k.strokeStyle='rgba(0,0,0,.12)';k.beginPath();k.moveTo(0,0);k.lineTo(256,0);k.moveTo(0,0);k.lineTo(0,256);k.stroke()});
T.gravel=ctex(256,256,(k)=>{k.fillStyle='#7d7770';k.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const v=80+rnd()*90;k.fillStyle=`rgb(${v},${v-6},${v-12})`;k.beginPath();k.arc(rnd()*256,rnd()*256,1+rnd()*2,0,6.28);k.fill()}});
T.floor=ctex(256,256,(k)=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){const g=k.createLinearGradient(x*128,y*128,x*128+128,y*128+128);g.addColorStop(0,'#e9e5dc');g.addColorStop(1,'#dcd6ca');k.fillStyle=g;k.fillRect(x*128,y*128,128,128);for(let i=0;i<60;i++){k.fillStyle=`rgba(120,110,95,${rnd()*.12})`;k.fillRect(x*128+rnd()*128,y*128+rnd()*128,rnd()*14,1)}}k.strokeStyle='#c5bdb0';k.lineWidth=2;k.strokeRect(1,1,254,254);k.beginPath();k.moveTo(128,0);k.lineTo(128,256);k.moveTo(0,128);k.lineTo(256,128);k.stroke()});
T.plaza=ctex(256,256,(k)=>{k.fillStyle='#d8d5ce';k.fillRect(0,0,256,256);for(let i=0;i<900;i++){k.fillStyle=`rgba(0,0,0,${rnd()*.06})`;k.fillRect(rnd()*256,rnd()*256,3,3)}k.strokeStyle='rgba(0,0,0,.18)';k.lineWidth=2;for(let i=0;i<=256;i+=128){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.moveTo(0,i);k.lineTo(256,i);k.stroke()}});
T.grass=ctex(128,128,(k)=>{k.fillStyle='#6f8f4f';k.fillRect(0,0,128,128);for(let i=0;i<1500;i++){k.fillStyle=`hsl(${80+rnd()*30},40%,${28+rnd()*18}%)`;k.fillRect(rnd()*128,rnd()*128,2,2)}});
T.glass=ctex(256,256,(k)=>{k.fillStyle='rgba(170,205,225,.32)';k.fillRect(0,0,256,256);k.fillStyle='rgba(245,245,245,1)';k.fillRect(0,0,256,6);k.fillRect(0,0,6,256);k.fillRect(0,125,256,4)},true);
T.roofgrid=ctex(256,256,(k)=>{k.fillStyle='#f3f3f1';k.fillRect(0,0,256,256);k.fillStyle='#9fb7c6';k.fillRect(96,0,64,256);k.strokeStyle='#cfd3d6';k.lineWidth=3;for(let i=0;i<=256;i+=32){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.stroke()}k.beginPath();k.moveTo(0,128);k.lineTo(256,128);k.stroke()});
T.plaza2=ctex(512,512,(k)=>{k.fillStyle='#dedbd4';k.fillRect(0,0,512,512);k.strokeStyle='rgba(0,0,0,.025)';for(let i=0;i<512;i+=16){k.beginPath();k.moveTo(i,0);k.lineTo(i,512);k.moveTo(0,i);k.lineTo(512,i);k.stroke()}k.save();k.translate(256,256);k.rotate(-.5);k.fillStyle='#a9aaa6';k.fillRect(-400,-14,800,28);k.fillStyle='#cfcdc6';k.fillRect(-400,120,800,16);k.fillRect(-400,-150,800,10);k.restore()});
T.train=ctex(512,128,(k)=>{k.fillStyle='#f4f5f6';k.fillRect(0,0,512,128);k.fillStyle='#22303c';for(let i=0;i<6;i++)if(i!==2)k.fillRect(30+i*80,30,60,32);k.fillStyle='#1d4f9c';k.fillRect(0,74,512,14);k.fillStyle='#f2b705';k.fillRect(0,90,512,4);k.fillStyle='#c9ced2';k.fillRect(190,24,50,96);k.fillStyle='#22303c';k.fillRect(196,32,38,30);k.fillStyle='#7a8086';k.fillRect(0,118,512,10)});

// ---------- merged geometry builder ----------
const G={},TILE={lit:[1,1],floor:[2.4,2.4],yard:[6,6],gravel:[4,4],plaza2:[36,36],fins:[4,3.6],res:[12,3.3],wall:[2,2],office:[4,3.6],brick:[1.5,1.5],plain:[1,1],asph:[8,8],side:[2,2],plaza:[4,4],grass:[6,6],glass:[3,3],roofgrid:[8,8],shop:[1,1],sign:[1,1]};
const gr=n=>G[n]||(G[n]={p:[],n:[],u:[],c:[],i:[]});
function nrm(a,b,d){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
function quad(n,a,b,c,d,uv,col){const g=gr(n),o=g.p.length/3,nm=nrm(a,b,(d===c?c:d));for(const v of[a,b,c,d]){g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r,col.g,col.b)}const[u0,v0,u1,v1]=uv;g.u.push(u0,v0,u1,v0,u1,v1,u0,v1);g.i.push(o,o+1,o+2,o,o+2,o+3)}
function quadOut(n,pts,ctr,uv,col){const nm=nrm(pts[0],pts[1],pts[3]===pts[2]?pts[2]:pts[3]);const m=pts.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4,s[2]+p[2]/4],[0,0,0]);if(nm[0]*(m[0]-ctr[0])+nm[1]*(m[1]-ctr[1])+nm[2]*(m[2]-ctr[2])<0)pts=[pts[1],pts[0],pts[3],pts[2]];quad(n,...pts,uv,col)}
const C=h=>new THREE.Color(h),WHITE=C(0xffffff);
function box(x0,x1,y0,y1,z0,z1,col,spec){
 if(typeof spec==='string')spec={s:spec,t:spec};const f=spec.f||{},sk=spec.k||'';
 const F={px:[[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],z1-z0],nx:[[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],z1-z0],pz:[[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],x1-x0],nz:[[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],x1-x0],py:[[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],0]};
 for(const k in F){if(sk.includes(k))continue;const o=f[k]||{};const g=o.g||(k==='py'?(spec.t||'plain'):spec.s);const t=TILE[g];let uv=o.uv;
  if(!uv)uv=k==='py'?[x0/t[0],z0/t[1],x1/t[0],z1/t[1]]:[0,y0/t[1],F[k][4]/t[0],y1/t[1]];
  quad(g,F[k][0],F[k][1],F[k][2],F[k][3],uv,o.c||col)}}
const flat=(x0,x1,z0,z1,y,g,col=WHITE)=>{const t=TILE[g];quad(g,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[x0/t[0],z0/t[1],x1/t[0],z1/t[1]],col)};
function hip(x0,x1,z0,z1,y0,y1,col,g='plain'){const w=x1-x0,d=z1-z0,xc=(x0+x1)/2,zc=(z0+z1)/2,A=[x0,y0,z0],B=[x1,y0,z0],Cc=[x1,y0,z1],D=[x0,y0,z1],ctr=[xc,y0,zc];let r1,r2,fs;
 if(w>=d){r1=[x0+d/2,y1,zc];r2=[x1-d/2,y1,zc];fs=[[A,B,r2,r1],[Cc,D,r1,r2],[D,A,r1,r1],[B,Cc,r2,r2]]}else{r1=[xc,y1,z0+w/2];r2=[xc,y1,z1-w/2];fs=[[B,Cc,r2,r1],[D,A,r1,r2],[A,B,r1,r1],[Cc,D,r2,r2]]}
 fs.forEach(p=>quadOut(g,p,ctr,[0,0,1,1],col))}
function gable(x0,x1,z0,z1,y0,y1,col,wallCol,alongZ){const xc=(x0+x1)/2,zc=(z0+z1)/2,ctr=[xc,y0,zc];const A=[x0,y0,z0],B=[x1,y0,z0],Cc=[x1,y0,z1],D=[x0,y0,z1];
 if(alongZ){const r1=[xc,y1,z0],r2=[xc,y1,z1];quadOut('plain',[A,D,r2,r1],ctr,[0,0,1,1],col);quadOut('plain',[Cc,B,r1,r2],ctr,[0,0,1,1],col);quadOut('plain',[A,B,r1,r1],ctr,[0,0,1,1],wallCol);quadOut('plain',[Cc,D,r2,r2],ctr,[0,0,1,1],wallCol)}
 else{const r1=[x0,y1,zc],r2=[x1,y1,zc];quadOut('plain',[A,B,r2,r1],ctr,[0,0,1,1],col);quadOut('plain',[Cc,D,r1,r2],ctr,[0,0,1,1],col);quadOut('plain',[D,A,r1,r1],ctr,[0,0,1,1],wallCol);quadOut('plain',[B,Cc,r2,r2],ctr,[0,0,1,1],wallCol)}}

// colliders & instancing lists
const COL=[];const col=(x0,x1,z0,z1,y0=0,y1=60)=>COL.push({x0,x1,z0,z1,y0,y1});
const TREES=[],LAMPS=[],PARK=[],DASH=[],ZEBRA=[],STRUT=[],BUS=[];
const RES=[[15,113,-118,-74],[7,243,202,298],[258,392,202,298],[258,392,312,420],[407,473,312,420],[-206,-176,-160,-134],[-126,-100,-160,-138]];
const hitRes=(a,b,c,d)=>RES.some(r=>a<r[1]&&b>r[0]&&c<r[3]&&d>r[2]);

// ---------- roads ----------
const XR=[{z:-62,w:24},{z:-125,w:14},{z:-235,w:16},{z:-345,w:14},{z:190,w:20},{z:305,w:14}].map(r=>({...r,a0:-520,a1:560}));
const ZR=[{x:-10,w:50,a0:-520,a1:-50,big:1},{x:-150,w:44,a0:-520,a1:-50,river:1},{x:-300,w:14,a0:-520,a1:-50},{x:-430,w:14,a0:-520,a1:180},{x:120,w:14,a0:-520,a1:-50},{x:250,w:16,a0:-520,a1:520},{x:390,w:14,a0:-520,a1:-50},{x:-200,w:14,a0:180,a1:520},{x:0,w:14,a0:180,a1:520},{x:480,w:14,a0:-50,a1:520}];
const inBand=(v,c,w)=>Math.abs(v-c)<w/2;
const nearCross=(r,a)=>(r.z!==undefined?ZR.some(q=>q.a0<=r.z&&q.a1>=r.z&&Math.abs(a-q.x)<q.w/2+6):XR.some(q=>Math.abs(a-q.z)<q.w/2+6));
XR.forEach(r=>{flat(r.a0,r.a1,r.z-r.w/2,r.z+r.w/2,.04,'asph');
 for(let a=r.a0;a<r.a1;a+=6){if(nearCross(r,a))continue;if(r.w>=16){DASH.push([a,r.z-.25,3,.15,0,1],[a,r.z+.25,3,.15,0,1]);DASH.push([a,r.z-r.w/4,3,.15,0,0],[a,r.z+r.w/4,3,.15,0,0])}else DASH.push([a,r.z,3,.15,0,0])}
 ZR.forEach(q=>{if(q.a0<=r.z&&q.a1>=r.z&&!q.river)for(const s of[-1,1]){const xc=q.x+s*(q.w/2+3);for(let z=r.z-r.w/2+1;z<r.z+r.w/2-.5;z+=1.1)ZEBRA.push([xc,z,3,.55])}})});
ZR.forEach(r=>{if(r.river)return;flat(r.x-r.w/2,r.x+r.w/2,r.a0,r.a1,.07,'asph');
 for(let a=r.a0;a<r.a1;a+=6){if(nearCross(r,a))continue;if(r.big){for(const o of[-19,-13.5,13.5,19])DASH.push([r.x+o,a,.15,3,0,0])}else if(r.w>=16){DASH.push([r.x-.25,a,.15,3,0,1],[r.x+.25,a,.15,3,0,1])}else DASH.push([r.x,a,.15,3,0,0])}
 XR.forEach(q=>{if(r.a0<=q.z&&r.a1>=q.z)for(const s of[-1,1]){const zc=q.z+s*(q.w/2+3);if(zc>r.a1||zc<r.a0)continue;for(let x=r.x-r.w/2+1;x<r.x+r.w/2-.5;x+=1.1)ZEBRA.push([x,zc,.55,3])}})});
// 台灣大道 median
box(-13,-7,0,.3,-520,-86,C(0xa9a49a),{s:'plain',t:'grass'});for(let z=-92;z>-520;z-=12){if(!nearCross({},z))TREES.push([-10,z,1.1])}
// river 綠川 corridor x -172..-128
const RV=XR.filter(r=>r.a0<=-150);
flat(-172,-164,-520,-50,.03,'asph');flat(-136,-128,-520,-50,.03,'asph');
box(-164,-156,0,.4,-520,-50,WHITE,{s:'plain',t:'plaza'});box(-144,-136,0,.4,-520,-50,WHITE,{s:'plain',t:'plaza'});
const water=new THREE.Mesh(new THREE.PlaneGeometry(12,470),new THREE.MeshPhongMaterial({color:0x3e7a80,shininess:90,specular:0x99bbcc}));water.rotation.x=-Math.PI/2;water.position.set(-150,-1.6,-285);S.add(water);
box(-156,-155.4,-2.5,.9,-520,-50,C(0x8a8678),'plain');box(-144.6,-144,-2.5,.9,-520,-50,C(0x8a8678),'plain');
{let z0=-520;[...RV].sort((a,b)=>a.z-b.z).forEach(r=>{if(r.z>-50)return;const b0=r.z-r.w/2,b1=r.z+r.w/2;col(-156,-144,z0,b0,-5,1.2);
 flat(-156,-144,b0,b1,.02,'asph');box(-156,-144,-.8,0,b0,b1,C(0xa39e92),{s:'plain',t:'plain',k:'py'});z0=b1});col(-156,-144,z0,-50,-5,1.2)}
for(let z=-58;z>-520;z-=10){if(XR.some(q=>Math.abs(z-q.z)<q.w/2+2))continue;TREES.push([-160,z,1.2],[-140,z,1.2])}

// ---------- city blocks ----------
const BCOL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8];
const OPP={nz:'pz',pz:'nz',nx:'px',px:'nx'};
function L(dir,R,a0,a1,b0,b1){if(dir==='nz')return[R.x0+a0,R.x0+a1,R.z0+b0,R.z0+b1];if(dir==='pz')return[R.x0+a0,R.x0+a1,R.z1-b1,R.z1-b0];if(dir==='nx')return[R.x0+b0,R.x0+b1,R.z0+a0,R.z0+a1];return[R.x1-b1,R.x1-b0,R.z0+a0,R.z0+a1]}
const along=d=>d==='nz'||d==='pz';
function house(Rr,dir,a,w,D,fl,big){
 const r=L(dir,Rr,a,a+w,0,D);if(hitRes(r[0],r[1],r[2],r[3]))return;
 const H=3.6+(fl-1)*3.3,colr=C(pick(BCOL)).offsetHSL(0,0,(rnd()-.5)*.05),roof=C(0x9b9893);
 const s=L(dir,Rr,a,a+w,3,D),k=Math.floor(rnd()*4);
 box(s[0],s[1],0,3.6,s[2],s[3],WHITE,{s:'wall',t:'plain',f:{[dir]:{g:'shop',uv:[k/4,0,(k+1)/4,1]}}});col(s[0],s[1],s[2],s[3],0,H);
 box(r[0],r[1],3.6,H,r[2],r[3],colr,{s:'wall',f:{[dir]:{g:'res'},[OPP[dir]]:{g:'res'},py:{g:'plain',c:roof}}});
 for(const ca of[.05,w-.65]){const q=L(dir,Rr,a+ca,a+ca+.6,0,.6);box(q[0],q[1],0,3.6,q[2],q[3],colr,'plain');col(q[0],q[1],q[2],q[3],0,3.6)}
 if(rnd()<.75){const i=Math.floor(rnd()*16),q=L(dir,Rr,a,a+w,-.25,0),c=i%2,rr=Math.floor(i/2),v1=1-(512+rr*64)/1024;box(q[0],q[1],3.65,4.85,q[2],q[3],WHITE,{s:'plain',f:{[dir]:{g:'sign',uv:[c*.5,v1-.0625,c*.5+.5,v1]}}})}
 if(fl>=3&&rnd()<.6){const i=Math.floor(rnd()*16),q=L(dir,Rr,a+w-.9,a+w-.6,-1.5,-.1),top=Math.min(H-.6,5.2+Math.min(9,(fl-2)*3)),uv=[i/16,.5,(i+1)/16,1];const ff=along(dir)?{px:{g:'sign',uv},nx:{g:'sign',uv}}:{pz:{g:'sign',uv},nz:{g:'sign',uv}};box(q[0],q[1],5.2,top,q[2],q[3],C(0xdddddd),{s:'plain',f:ff})}
 if(rnd()<.4){const q=L(dir,Rr,a+.6,a+w-.6,D*.35,D-.5);box(q[0],q[1],H,H+2.8,q[2],q[3],C(pick([0x3b6fa0,0x8a8f94,0xa65a3a,0x6f8a6a])),'plain')}
 if(rnd()<.5){const q=L(dir,Rr,a+1,a+2.4,D-3,D-1.6);box(q[0],q[1],H,H+1.6,q[2],q[3],C(0xc8ccd0),'plain')}
 const n=Math.floor(rnd()*4);for(let i=0;i<n;i++){const q=L(dir,Rr,a+.8+i*1.4,a+1.6+i*1.4,-3.6,-1.8);if(q[1]>r[1]+.01&&along(dir))break;PARK.push([(q[0]+q[1])/2,(q[2]+q[3])/2,along(dir)?0:Math.PI/2])}}
function tower(Rr,dir,a,w,D,H){const r=L(dir,Rr,a,a+w,0,D);if(hitRes(r[0],r[1],r[2],r[3]))return;const c=C(pick([0xffffff,0xe8eef2,0xdfe6dc,0xf2ece2]));
 box(r[0],r[1],0,6,r[2],r[3],WHITE,{s:'wall',f:{[dir]:{g:'shop',uv:[0,0,2,1]}}});const q=L(dir,Rr,a+1,a+w-1,1,D-1);box(q[0],q[1],6,H,q[2],q[3],c,{s:'office',t:'plain',f:{py:{g:'plain',c:C(0x8c8f92)}}});box(q[0]+3,q[1]-3,H,H+3,q[2]+3,q[3]-3,C(0xb0b4b8),'plain');col(r[0],r[1],r[2],r[3])}
function block(B){if(B.x1-B.x0<24||B.z1-B.z0<24)return;const CU=C(0xd4d2cc);for(const[x0,x1,z0,z1]of[[B.x0,B.x1,B.z0,B.z0+4],[B.x0,B.x1,B.z1-4,B.z1],[B.x0,B.x0+4,B.z0+4,B.z1-4],[B.x1-4,B.x1,B.z0+4,B.z1-4]])box(x0,x1,0,.16,z0,z1,CU,{s:'plain',t:'side',f:{py:{g:'side',c:WHITE}}});box(B.x0,B.x1,.16,.17,B.z0,B.z0+.35,CU,'plain');box(B.x0,B.x1,.16,.17,B.z1-.35,B.z1,CU,'plain');box(B.x0,B.x0+.35,.16,.17,B.z0,B.z1,CU,'plain');box(B.x1-.35,B.x1,.16,.17,B.z0,B.z1,CU,'plain');flat(B.x0+4,B.x1-4,B.z0+4,B.z1-4,.08,'yard');
 const I={x0:B.x0+4,x1:B.x1-4,z0:B.z0+4,z1:B.z1-4},D=14;const big=(B.x1>-36&&B.x1<-34)||(B.x0>14&&B.x0<16)||Math.abs(B.z1+74)<1;
 for(const dir of['nz','pz','nx','px']){const len=along(dir)?I.x1-I.x0:I.z1-I.z0-2*D,off=along(dir)?0:D;let a=0;const bigSide=big&&((dir==='px'&&B.x1>-36&&B.x1<-34)||(dir==='nx'&&B.x0>14&&B.x0<16)||(dir==='pz'&&Math.abs(B.z1+74)<1));
  while(a<len-4){if((bigSide&&rnd()<.1||rnd()<.012)&&len-a>30&&(!along(dir)||true)){const tw=24+rnd()*8;tower(I,dir,off+a,tw,Math.min(24,(along(dir)?I.z1-I.z0:I.x1-I.x0)/2-1),28+rnd()*(bigSide?40:18));a+=tw+1;continue}
   let w=5+rnd()*4;if(len-a-w<5)w=len-a;house(I,dir,off+a,w,D,3+Math.floor(rnd()*rnd()*6)+(bigSide?2:0),bigSide);a+=w}}
 const iw=I.x1-I.x0-2*D,id=I.z1-I.z0-2*D;if(iw>10&&id>10&&rnd()<.3&&!hitRes(I.x0+D,I.x1-D,I.z0+D,I.z1-D)){const fl=3+Math.floor(rnd()*5),x0=I.x0+D+1,x1=I.x1-D-1,z0=I.z0+D+1,z1=I.z1-D-1;box(x0,x1,0,fl*3.3,z0,z1,C(pick(BCOL)),{s:'res',f:{py:{g:'plain',c:C(0x9b9893)}}})}}
function intervals(a0,a1,bands){let iv=[[a0,a1]];bands.forEach(([b0,b1])=>{iv=iv.flatMap(([s,e])=>b1<=s||b0>=e?[[s,e]]:[[s,b0],[b1,e]].filter(([p,q])=>q-p>0))});return iv.filter(([p,q])=>q-p>=24)}
function region(x0,x1,z0,z1){const xs=intervals(x0,x1,ZR.filter(r=>r.a0<z1&&r.a1>z0).map(r=>[r.x-r.w/2,r.x+r.w/2]));const zs=intervals(z0,z1,XR.map(r=>[r.z-r.w/2,r.z+r.w/2]));xs.forEach(([a,b])=>zs.forEach(([c,d])=>block({x0:a,x1:b,z0:c,z1:d})))}
region(-520,560,-420,-74);region(-520,-190,-48,96);region(185,560,-48,96);region(-520,560,202,420);

function textPlane(txt,w,h,bg,fg,x,y,z,ry,font=1){const c=document.createElement('canvas');c.width=Math.min(4096,Math.round(220*w/h));c.height=Math.round(c.width*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);k.fillStyle=fg;k.font=`bold ${Math.round(c.height*.62*font)}px "Noto Sans TC",sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText(txt,c.width/2,c.height*.54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const mt=new THREE.MeshLambertMaterial({map:t});TXTM.push(mt);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m}
// ---------- old station 台中驛 (1917) ----------
const BRK=WHITE,STN=C(0xf1ece0),ROOF=C(0x3a4047),MOSS=C(0x7f7c56),DK=C(0x24303a);
function bands(x0,x1,z0,z1,ys){ys.forEach(y=>box(x0-.16,x1+.16,y,y+.36,z0-.16,z1+.16,STN,'plain'))}
function oblock(x0,x1,z0,z1,h,ys){box(x0-.2,x1+.2,0,1,z0-.2,z1+.2,C(0xb9b3a7),'plain');box(x0,x1,1,h,z0,z1,BRK,{s:'brick',t:'plain'});bands(x0,x1,z0,z1,ys.concat([h-.5]));col(x0-.2,x1+.2,z0-.2,z1+.2)}
// arched window on a z-facing wall (face 'nz' at wall z, or 'pz')
function owin(x,z,y0,h,w,face){const s=face==='nz'?-1:1,zf=z+s*.05,zr=z+s*.09,r=w/2,yc=y0+h-r,ctr=[x,y0,z-s*2];
 quadOut('plain',[[x-r,y0,zf],[x+r,y0,zf],[x+r,yc,zf],[x-r,yc,zf]],ctr,[0,0,1,1],DK);
 for(let i=0;i<8;i++){const a0=Math.PI*i/8,a1=Math.PI*(i+1)/8,p0=[x+Math.cos(a0)*r,yc+Math.sin(a0)*r,zf],p1=[x+Math.cos(a1)*r,yc+Math.sin(a1)*r,zf];quadOut('plain',[[x,yc,zf],p0,p1,p1],ctr,[0,0,1,1],DK);
  const R2=r+.32,q0=[x+Math.cos(a0)*R2,yc+Math.sin(a0)*R2,zr],q1=[x+Math.cos(a1)*R2,yc+Math.sin(a1)*R2,zr],o0=[p0[0],p0[1],zr],o1=[p1[0],p1[1],zr];quadOut('plain',[o0,q0,q1,o1],ctr,[0,0,1,1],STN)}
 box(x-r-.2,x+r+.2,y0-.25,y0,Math.min(z,z+s*.3),Math.max(z,z+s*.3),STN,'plain');box(x-.06,x+.06,y0,yc,Math.min(zf,zf+s*.04),Math.max(zf,zf+s*.04),STN,'plain')}
oblock(-17,-3,-15,0,12,[3.2,5.6,8.4]);oblock(-46,-17,-13,0,8,[4.4]);oblock(-3,26,-13,0,8,[4.4]);oblock(-51,-44,-14,1,9.5,[4.4,7.2]);oblock(24,31,-14,1,9.5,[4.4,7.2]);
// central Dutch gable
{const sh=new THREE.Shape();sh.moveTo(-7,0);sh.lineTo(-7,1.2);sh.quadraticCurveTo(-7,3.2,-4.5,3.6);sh.lineTo(-3,3.6);sh.lineTo(-3,5.4);sh.lineTo(3,5.4);sh.lineTo(3,3.6);sh.lineTo(4.5,3.6);sh.quadraticCurveTo(7,3.2,7,1.2);sh.lineTo(7,0);
 const bt=T.brick.clone();bt.needsUpdate=true;bt.repeat.set(1/1.5,1/1.5);const g=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.8,bevelEnabled:false}),new THREE.MeshLambertMaterial({map:bt}));g.position.set(-10,11.6,-15);g.castShadow=true;S.add(g);
 const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:false}),new THREE.MeshLambertMaterial({color:0xf1ece0}));w.scale.set(1.04,1.05,1);w.position.set(-10,11.5,-14.95);S.add(w)}
// tower + cupola
box(-12.5,-7.5,12,24,-12,-7,BRK,{s:'brick',t:'plain'});bands(-12.5,-7.5,-12,-7,[15,18.2,23.4]);
for(const[x,z]of[[-12.7,-12.2],[-8.1,-12.2],[-12.7,-7.6],[-8.1,-7.6]])box(x,x+.8,12,24,z,z+.8,STN,'plain');
hip(-17.6,-2.4,-15.6,.6,12,18.6,ROOF);hip(-46.6,-16.4,-13.6,.6,8,15.6,ROOF);hip(-3.6,26.6,-13.6,.6,8,15.6,ROOF);hip(-51.6,-43.4,-14.6,1.6,9.5,16.5,ROOF);hip(23.4,31.6,-14.6,1.6,9.5,16.5,ROOF);
{const cu=new THREE.Mesh(new THREE.CylinderGeometry(2,2.1,2.4,8),new THREE.MeshLambertMaterial({color:0xf1ece0}));cu.position.set(-10,25.2,-9.5);cu.castShadow=true;S.add(cu);
 const cn=new THREE.Mesh(new THREE.ConeGeometry(2.5,3.8,8),new THREE.MeshLambertMaterial({color:0x56756d}));cn.position.set(-10,28.3,-9.5);cn.castShadow=true;S.add(cn);
 const sp=new THREE.Mesh(new THREE.CylinderGeometry(.05,.15,2.8,6),new THREE.MeshLambertMaterial({color:0x2f3a40}));sp.position.set(-10,31.4,-9.5);S.add(sp);
 box(-12.9,-7.1,24,24.5,-12.4,-6.6,STN,'plain');
 const cf=new THREE.CircleGeometry(1.25,32),cm=new THREE.MeshLambertMaterial({color:0xf8f6ef}),hm=new THREE.MeshBasicMaterial({color:0x222222}),rm=new THREE.MeshLambertMaterial({color:0x2b2b2b});
 [[-10,-12.07,Math.PI],[-10,-6.93,0],[-12.57,-9.5,-Math.PI/2],[-7.43,-9.5,Math.PI/2]].forEach(([x,z,r])=>{const g=new THREE.Group();g.position.set(x,20.7,z);g.rotation.y=r;g.add(new THREE.Mesh(new THREE.RingGeometry(1.25,1.45,32),rm));g.add(new THREE.Mesh(cf,cm));const h1=new THREE.Mesh(new THREE.PlaneGeometry(.1,.95),hm);h1.position.set(0,.4,.02);g.add(h1);const h2=new THREE.Mesh(new THREE.PlaneGeometry(.1,.7),hm);h2.rotation.z=1.9;h2.position.set(.3,-.1,.02);g.add(h2);S.add(g)})}
for(const x of[-38,-31,-24,5,12,19]){box(x-.9,x+.9,9.2,11,-12.2,-10.6,STN,'plain');owin(x,-12.25,9.4,1.4,1,'nz');hip(x-1.1,x+1.1,-12.4,-10.4,11,12.2,ROOF)}
for(let x=-43;x<-18;x+=3.4){owin(x,-13,1.5,3.1,1.4,'nz');owin(x,-13,5.2,2,1.1,'nz');owin(x,0,1.5,3.1,1.4,'pz')}
for(let x=-.5;x<25;x+=3.4){owin(x,-13,1.5,3.1,1.4,'nz');owin(x,-13,5.2,2,1.1,'nz');owin(x,0,1.5,3.1,1.4,'pz')}
for(const x of[-47.5,27.5]){owin(x,-14,1.5,6.2,2,'nz');owin(x,1,1.5,6.2,2,'pz')}
owin(-10,-15,5.4,6,2.6,'nz');for(const x of[-14.6,-5.4]){owin(x,-15,1.5,3.2,1.4,'nz');owin(x,-15,5.6,4.6,1.4,'nz')}owin(-10,-12,16,1.8,1,'nz');
textPlane('臺中驛',3.4,.9,'#f1ece0','#3b2a20',-10,4.9,-24.08,Math.PI);
// front veranda (long canopy along the facade)
{const z0=-13,z1=-19.4,ya=4.7,yb=3.9;for(const[a,b]of[[-51.5,-15.2],[-4.8,31.5]]){const ctr=[(a+b)/2,0,(z0+z1)/2];quadOut('plain',[[a,ya,z0],[b,ya,z0],[b,yb,z1],[a,yb,z1]],[(a+b)/2,-20,-16],[0,0,1,1],MOSS);box(a,b,yb-.35,yb,z1-.12,z1+.1,C(0xe4ded0),'plain');
  for(let x=a+.6;x<b;x+=3.6){box(x-.11,x+.11,0,yb,z1+.2,z1+.42,C(0x33413a),'plain');col(x-.2,x+.2,z1+.1,z1+.5,0,4)}}
 box(-52,32,0,.2,z1,z0,C(0xc9c3b8),{s:'plain',t:'plaza'})}
// central porch
box(-15.2,-4.8,0,.35,-24,-15,C(0xbfb9ad),'plain');box(-15.2,-4.8,4.6,5.5,-24,-19.4,STN,'plain');box(-15.2,-4.8,5.5,6.3,-24,-23.6,STN,'plain');hip(-15.4,-4.6,-24.2,-19.2,6.3,8.2,ROOF);
quadOut('plain',[[-12,.35,-15.05],[-8,.35,-15.05],[-8,4,-15.05],[-12,4,-15.05]],[-10,0,-10],[0,0,1,1],C(0x3d2b20));
{const cylM=new THREE.MeshLambertMaterial({color:0xf1ede2});for(const x of[-14.4,-11.5,-8.5,-5.6]){const m=new THREE.Mesh(new THREE.CylinderGeometry(.3,.36,4.3,12),cylM);m.position.set(x,2.5,-23.4);m.castShadow=true;S.add(m);col(x-.4,x+.4,-23.8,-23,0,5)}}

// ---------- station plaza (站前廣場) ----------
flat(-75,48,-50,-19.4,.06,'plaza2');
for(const[x0,x1,z0,z1]of[[-70,-46,-46,-43],[-40,-20,-34,-31.5],[22,44,-46,-43],[0,18,-30,-27.5]])box(x0,x1,0,.25,z0,z1,WHITE,{s:'plain',t:'grass'});
{const red=new THREE.Mesh(new THREE.CircleGeometry(20,40,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0xb5553e}));red.rotation.x=-Math.PI/2;red.position.set(-58,.08,-50);red.receiveShadow=true;S.add(red);
 const gr2=new THREE.Mesh(new THREE.RingGeometry(20,23,40,1,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0x6f8f4f}));gr2.rotation.x=-Math.PI/2;gr2.position.set(-58,.09,-50);S.add(gr2)}
flat(-185,-75,-48,10,.05,'grass');flat(45,185,-48,56,.06,'plaza');flat(-420,240,8,60,.04,'gravel');flat(-450,560,96,158,.03,'yard');
for(const[x,z]of[[-90,-30],[-110,-12],[-130,-30],[-150,-5],[-170,-25],[-95,5]])TREES.push([x,z,1.3]);
for(let x=50;x<180;x+=14)for(let z=-40;z<52;z+=16)if(rnd()<.55&&(x<58||x>78))TREES.push([x+rnd()*4,z+rnd()*4,1]);
// old platforms & tracks (at grade)
function track(z,x0,x1,y){box(x0,x1,y,y+.25,z-1.6,z+1.6,C(0x77716a),'plain');for(const o of[-.72,.72])box(x0,x1,y+.25,y+.42,z+o-.05,z+o+.05,C(0x9aa0a6),'plain')}
[14,33.5,53].forEach(z=>track(z,-420,240,0));
for(const[z0,z1]of[[19,27],[40,47.5]]){box(-75,22,0,.9,z0,z1,C(0xd2cdc3),{s:'plain',t:'plaza'});const zc=(z0+z1)/2;
 for(let x=-70;x<=18;x+=8){box(x-.18,x+.18,.9,4.6,zc-.18,zc+.18,C(0x6b4a2f),'plain');col(x-.25,x+.25,zc-.25,zc+.25,0,5)}
 box(-74,21,4.5,4.75,zc-.3,zc+.3,C(0x6b4a2f),'plain');gable(-74.5,21.5,z0-1.2,z1+1.2,4.6,5.8,MOSS,C(0x6b4a2f),false)}
// 20號倉庫
for(let i=0;i<5;i++){const x0=-170+i*20,x1=x0+18;box(x0,x1,0,6,62,84,C(0xd8cfbf),{s:'wall',t:'plain'});gable(x0-.5,x1+.5,61.5,84.5,6,9.5,C(0x5f5a55),C(0xd8cfbf),true);box(x0+6,x1-6,0,4.2,61.8,62,C(0x5a3d28),'plain');col(x0,x1,62,84)}
textPlane('20號倉庫',8,1.4,'#3b2f28','#f1e3c8',-121,7.3,61.7,Math.PI);

// ---------- new station 臺中車站 (2016) ----------
const WH=C(0xf4f4f2),CON=C(0xcfc9bc),RUST=C(0x7a4631);
box(-450,560,12.5,14.5,100,152,CON,{s:'wall',t:'plain'});for(const z of[100,151.4])box(-450,560,14.5,15.8,z,z+.6,CON,'plain');
for(let x=-440;x<560;x+=25){if(x>30&&x<165)continue;for(const z of[105,147]){box(x-1,x+1,0,12.5,z-1,z+1,CON,'plain');col(x-1,x+1,z-1,z+1,0,12.5)}}
[108,124,128,144].forEach(z=>track(z,-450,560,14.5));
for(const[z0,z1]of[[112,120],[132,140]]){box(-110,290,14.5,15.3,z0,z1,WHITE,{s:'plain',t:'plaza'});for(const z of[z0+.3,z1-.6])box(-110,290,15.3,15.31,z,z+.3,C(0xf2c230),'plain');
 const zc=(z0+z1)/2;for(let x=-100;x<290;x+=30){if(x>40&&x<155)continue;STRUT.push([[x,15.3,zc],[x,18,zc],.35]);for(const[dx,dz]of[[-4,-5],[4,-5],[-4,5],[4,5]])STRUT.push([[x,18,zc],[x+dx,20.5,zc+dz],.16]);col(x-.5,x+.5,zc-.5,zc+.5,15,22)}
 for(let x=-60;x<280;x+=55)box(x,x+1.6,15.3,17.6,zc-.3,zc+.3,C(0x2f3c48),'plain')}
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
// main twin vaults (the station's signature roof)
const VZ0=70,VZ1=170,VH=23;
const VAULTS=[{xa:42,xb:97.5,ea:12,eb:24},{xa:97.5,xb:153,ea:24,eb:12}];
const vy=(v,x)=>{const u=(x-v.xa)/(v.xb-v.xa)*2-1;return v.ea+(v.eb-v.ea)*(u+1)/2+VH*Math.pow(Math.max(0,1-u*u),.75)};
VAULTS.forEach(v=>{surf(40,20,(a,b)=>{const x=v.xa+(v.xb-v.xa)*a,z=VZ0+(VZ1-VZ0)*b;return[x,vy(v,x),z,a*9,b*30]},metalM,underM);
 for(const z of[VZ0,VZ1]){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x),z))}
  const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.55,6),new THREE.MeshLambertMaterial({color:0xf6f6f4}));tb.castShadow=true;S.add(tb);
  const s=z===VZ0?1:-1,pts2=pts.map(p=>new THREE.Vector3(p.x,p.y-1.6,z+s*3.2));const tb2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2),80,.3,6),tb.material);S.add(tb2);
  pts.forEach((p,i)=>{if(i%2)STRUT.push([[p.x,p.y,p.z],[pts2[i].x,pts2[i].y,pts2[i].z],.14])});
  const sh=new THREE.Shape();sh.moveTo(v.xa,12);pts.forEach(p=>sh.lineTo(p.x,p.y-.3));sh.lineTo(v.xb,12);const gl=new THREE.Mesh(new THREE.ShapeGeometry(sh),MAT_GLASS);gl.position.z=z;gl.renderOrder=2;S.add(gl);
  for(let x=v.xa+4;x<v.xb-1;x+=5.5)STRUT.push([[x,12,z],[x,vy(v,x)-.2,z],.08])}
 for(const[x,h]of[[v.xa,v.ea],[v.xb,v.eb]])box(x-.5,x+.5,h-.9,h+.2,VZ0,VZ1,WH,'plain');
 const ribM=new THREE.MeshLambertMaterial({color:0xf2f3f3});for(let z=VZ0+7;z<VZ1-3;z+=7.5){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x)+.35,z))}const rb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.32,5),ribM);rb.castShadow=true;S.add(rb)}});
box(42,153,11.4,12.4,VZ0-.5,VZ0+.5,WH,'plain');box(42,153,11.4,12.4,VZ1-.5,VZ1+.5,WH,'plain');
quad('glass',[95,26.5,VZ0],[100,26.5,VZ0],[100,26.5,VZ1],[95,26.5,VZ1],[0,0,2,30],WHITE);
// tree columns: rust stone pillar + white branching steel
function treeCol(x,z,top,dirs){box(x-1.2,x+1.2,0,6.5,z-1.2,z+1.2,RUST,{s:'wall',t:'plain'});col(x-1.3,x+1.3,z-1.3,z+1.3,0,7);const tk=Math.max(8,top-5);
 STRUT.push([[x,6.5,z],[x,tk,z],.5]);dirs.forEach(([dx,dz])=>STRUT.push([[x,tk,z],[x+dx,top,z+dz],.28]))}
for(const z of[VZ0,VZ1]){treeCol(42,z,12.2,[[0,0],[3,0],[0,z===VZ0?3:-3]]);treeCol(153,z,12.2,[[0,0],[-3,0],[0,z===VZ0?3:-3]]);treeCol(97.5,z,24,[[-4,0],[4,0],[-2,0],[2,0]])}
for(const z of[94,156]){treeCol(42,z,12.2,[[0,-4],[0,4],[0,0]]);treeCol(153,z,12.2,[[0,-4],[0,4],[0,0]])}
// side platform roofs with solar panels
for(const[xa,xb]of[[-110,42],[153,290]]){surf(30,16,(a,b)=>{const x=xa+(xb-xa)*a,z=98+56*b,w=b*2-1;return[x,18.8+3.6*Math.sqrt(Math.max(0,1-w*w)),z,a*(xb-xa)/12,b*4.7]},solarM,underM);
 box(xa,xb,18.2,19,97.6,98.6,WH,'plain');box(xa,xb,18.2,19,153.4,154.4,WH,'plain')}
const STAIRS=[{x0:100,x1:126,z0:114,z1:118,y0:0,y1:15.3},{x0:100,x1:126,z0:134,z1:138,y0:0,y1:15.3}];
STAIRS.forEach(s=>{const st=C(0xa9acb0);for(let i=0;i<26;i++){const x=s.x0+i,y=(i+1)/26*15.3;box(x,x+1,y-.3,y,s.z0,s.z1,st,'plain')}for(const z of[s.z0-.1,s.z1])box(s.x0,s.x1,0,1,z,z+.1,C(0x9fb6c4),'plain')});
// ---------- station interior: atrium under the vaults + concourse under the tracks ----------
flat(42,153,70.5,158,.09,'floor');
// full-height glass front under the arches (doors at ground)
for(const[a,b]of[[42.5,62],[70,90],[105,125],[133,152.5]]){box(a,b,0,12,71.4,71.6,WHITE,{s:'glass',k:'py'});col(a,b,71.2,71.8,0,12)}
for(const[a,b]of[[62,70],[90,105],[125,133]])box(a,b,3.4,12,71.4,71.6,WHITE,{s:'glass',k:'py'});
for(let x=44;x<153;x+=2.8)box(x-.06,x+.06,0,12,71.3,71.7,WH,'plain');
box(42,153,3.3,3.6,71.2,71.8,WH,'plain');
// side & back walls
for(const x of[42,153]){box(x-.4,x+.4,0,12.5,71.5,158,CON,{s:'wall'});col(x-.6,x+.6,71.5,158,0,12.5)}
for(const[a,b]of[[42,90],[105,153]]){box(a,b,0,12.5,158,158.3,CON,'plain');col(a,b,157.8,158.5,0,12.5)}
// deck front face seen from the atrium
box(42,153,9,12.5,99.6,100,C(0xe7e2d8),'plain');
// interior tree columns rising to the vault
for(const x of[70,125]){box(x-1,x+1,0,2.2,84,86,WHITE,{s:'plain',t:'plain'});col(x-1.1,x+1.1,83.9,86.1,0,6);const v=VAULTS[x<97.5?0:1],tk=19;STRUT.push([[x,2.2,85],[x,tk,85],.55]);
 for(const[dx,dz]of[[-7,-6],[7,-6],[-7,6],[7,6],[0,-8],[0,8]]){const xx=x+dx;STRUT.push([[x,tk,85],[xx,vy(v,Math.min(v.xb,Math.max(v.xa,xx)))-.8,85+dz],.25])}}
// fare gates under the deck edge + sign band
for(let x=72;x<124;x+=2.3){box(x,x+.4,0,1.05,98.6,101.4,C(0xbcc4cb),'plain');box(x,x+.4,1.05,1.12,98.6,101.4,C(0x2a3340),'plain');col(x,x+.4,98.6,101.4,0,1.2);box(x+.4,x+2.3,.7,.95,99.9,100.1,C(0xc04040),{s:'glass'})}
for(const[a,b]of[[43,72],[124,152]]){box(a,b,0,1.2,99.9,100.1,WHITE,{s:'glass',k:'py'});col(a,b,99.7,100.3,0,1.3)}
textPlane('臺 中 車 站   Taichung Station',34,1.6,'#efe7d4','#1c4f9c',97.5,7.6,99.45,Math.PI);
{const c=document.createElement('canvas');c.width=1024;c.height=320;const k=c.getContext('2d');k.fillStyle='#0b0b0b';k.fillRect(0,0,1024,320);k.font='bold 40px "Noto Sans TC",monospace';k.fillStyle='#7fd0ff';
 ['車次   車種   開往     時間   月台','2025  區間   彰化     20:12   1A','1531  自強   潮州     20:18   2B','2214  區間   新竹     20:25   2A','  151  莒光   花蓮     20:41   1B'].forEach((r,i)=>{k.fillStyle=i?'#ffb43a':'#7fd0ff';k.fillText(r,30,52+i*60)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const bm=new THREE.MeshBasicMaterial({map:t});for(const x of[58,137]){const p=new THREE.Mesh(new THREE.PlaneGeometry(9,2.8),bm);p.position.set(x,7.4,99.4);p.rotation.y=Math.PI;S.add(p)}}
// ticket machines, service centre, benches
for(let z=76;z<96;z+=2.2){box(43,44,0,1.8,z,z+1.1,C(0x1d4f9c),'plain');quad('plain',[44.02,1,z+.15],[44.02,1,z+.95],[44.02,1.6,z+.95],[44.02,1.6,z+.15],[0,0,1,1],C(0x9fd3ff));col(43,44.2,z,z+1.1,0,2)}
box(132,148,0,1.1,90,92.5,C(0xf2f0ea),'plain');box(131.8,148.2,1.1,1.2,89.8,92.7,C(0x9a8f7e),'plain');col(132,148,90,92.5,0,1.2);textPlane('旅客服務中心  Service Center',12,.9,'#1c4f9c','#ffffff',140,4.2,92.6,Math.PI);
for(const x of[52,58,137,143])for(const z of[80,88]){box(x,x+4,.45,.55,z,z+.6,C(0xc9a26b),'plain');box(x+.2,x+.4,0,.45,z+.1,z+.5,C(0x555),'plain');box(x+3.6,x+3.8,0,.45,z+.1,z+.5,C(0x555),'plain');col(x,x+4,z,z+.6,0,.6)}
// concourse under the tracks: columns, ceiling lights, shops, platform signs
for(let x=52;x<150;x+=20)for(const z of[104,146]){box(x-.7,x+.7,0,12.5,z-.7,z+.7,C(0xe9e6df),'plain');col(x-.8,x+.8,z-.8,z+.8,0,12.5)}
const lmat=c=>new THREE.MeshLambertMaterial({color:c});
// ---------- concourse interior: drop ceiling, shops, escalators, lockers, wayfinding ----------
const OPEN=[[99,127,113,121],[99,127,133,141]];
{const cc=C(0xe9e9e6);for(const[x0,x1,z0,z1]of[[42.5,152.5,100.2,113],[42.5,152.5,121,133],[42.5,152.5,141,158],[42.5,99,113,121],[127,152.5,113,121],[42.5,99,133,141],[127,152.5,133,141]])flat(x0,x1,z0,z1,5,'lit',C(0xd9d9d5))}
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide});const lg=new THREE.PlaneGeometry(4,.5);const L=[];for(let x=60;x<150;x+=7.5)for(let z=103;z<147;z+=4.5)if(!OPEN.some(o=>x>o[0]-2&&x<o[1]+2&&z>o[2]-1&&z<o[3]+1))L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length);const _m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,4.97,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
// escalators beside the stairs (walkable like stairs)
for(const[z0,z1]of[[118.2,119.8],[138.2,139.8]]){const s={x0:100,x1:126,z0,z1,y0:0,y1:15.3};STAIRS.push(s);
 for(let i=0;i<26;i++){const x=s.x0+i,y=(i+1)/26*15.3;box(x,x+1,y-.25,y,z0,z1,C(0x8a8f94),'plain')}
 for(const z of[z0-.12,z1])quadOut('plain',[[s.x0,1.0,z],[s.x1,16.3,z],[s.x1,16.3,z+.12],[s.x0,1.0,z+.12]],[113,0,z+5],[0,0,1,1],C(0x1b1b1b));
 for(const z of[z0-.2,z1+.05])quadOut('plain',[[s.x0,0,z],[s.x1,15.3,z],[s.x1,16.2,z],[s.x0,.9,z]],[113,8,z+(z<z0?-3:3)],[0,0,1,1],C(0xb9c9d3))}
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
 SHOPR.push([R.x0,R.x1,R.z0,R.z1]);flat(R.x0,R.x1,R.z0,R.z1,.11,'floor');
 const wc=C(0xf4f2ee),bk=Lr(0,W,D-.2,D);box(bk[0],bk[1],0,4.3,bk[2],bk[3],wc,'wall');col(bk[0],bk[1],bk[2],bk[3],0,4.3);
 for(const[a0,a1]of[[0,.2],[W-.2,W]]){const r=Lr(a0,a1,0,D);box(r[0],r[1],0,4.3,r[2],r[3],wc,'wall');col(r[0],r[1],r[2],r[3],0,4.3)}
 const d0=W*.3,d1=d0+2;for(const[a0,a1]of[[.2,d0],[d1,W-.2]]){const r=Lr(a0,a1,0,.08);box(r[0],r[1],0,3.2,r[2],r[3],WHITE,{s:'glass',k:'py'});col(r[0],r[1],r[2],r[3],0,3.2)}
 {const r=Lr(0,W,0,.25);box(r[0],r[1],3.2,4.3,r[2],r[3],C(0x2a2e33),'plain');const[cx,cz]=ctr(W/2,-.02);textPlane(name,Math.min(W*.8,8),.85,sc,'#ffffff',cx,3.75,cz,RY[dir])}
 flat(R.x0,R.x1,R.z0,R.z1,4.3,'lit',C(0xdedcd6));{const r=Lr(1,W-1,1.5,D-1.5);flat(r[0],r[1],r[2],r[3],4.28,'lit',C(0xfff6dd))}
 const shelf=(a0,a1,b0,b1,h,tex)=>{const r=Lr(a0,a1,b0,b1),len=a1-a0,uv=[0,0,len/2.2,1],ff=along(dir)?{nz:{g:tex,uv},pz:{g:tex,uv}}:{px:{g:tex,uv},nx:{g:tex,uv}};box(r[0],r[1],0,h,r[2],r[3],C(0xd9d9d6),{s:'plain',f:ff});col(r[0],r[1],r[2],r[3],0,h)};
 const counter=(a0,a1,b0,b1,c=0x9b7a55)=>{const r=Lr(a0,a1,b0,b1);box(r[0],r[1],0,1.05,r[2],r[3],C(c),'plain');box(r[0]-.05,r[1]+.05,1.05,1.12,r[2]-.05,r[3]+.05,C(0xeeeeee),'plain');col(r[0],r[1],r[2],r[3],0,1.2);const q=Lr(a0+.3,a0+.8,b0+.2,b0+.6);box(q[0],q[1],1.12,1.45,q[2],q[3],C(0x333333),'plain')};
 const clerk=(a,b)=>{const[x,z]=ctr(a,b);CLERKS.push([x,z,RY[dir]+Math.PI])};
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
const SHOPLIST=[[{x0:43,x1:50,z0:103,z1:114},'px','便利商店','#0a7d3e','store'],[{x0:43,x1:50,z0:115,z1:126},'px','太陽餅 伴手禮','#b71c1c','gift'],[{x0:43,x1:50,z0:127,z1:138},'px','珍珠奶茶','#5d3a1a','drink'],[{x0:43,x1:50,z0:139,z1:147},'px','藥妝','#c2185b','store2'],
 [{x0:56,x1:68,z0:148.5,z1:157.7},'nz','咖啡','#2e5d34','cafe'],[{x0:69,x1:81,z0:148.5,z1:157.7},'nz','麵包坊','#8d5a2b','bakery'],[{x0:82,x1:94,z0:148.5,z1:157.7},'nz','鐵路便當','#1d4f9c','bento'],[{x0:129,x1:141,z0:148.5,z1:157.7},'nz','書報雜誌','#1d3f7a','books'],[{x0:142,x1:152.5,z0:148.5,z1:157.7},'nz','手機配件','#37474f','tech']];
SHOPLIST.forEach(s=>shop(...s));
// lockers, ATMs, restroom on the east wall
for(let z=104;z<127;z+=1.15){box(151,152.5,0,2.2,z,z+1.1,C(0x9fb3c2),'plain');for(let j=0;j<4;j++)quad('plain',[150.98,.1+j*.53,z+1.02],[150.98,.1+j*.53,z+.08],[150.98,.58+j*.53,z+.08],[150.98,.58+j*.53,z+1.02],[0,0,1,1],C(j%2?0xb9cad6:0xa9bccb));col(151,152.5,z,z+1.1,0,2.2)}
textPlane('置物櫃 Lockers',5,.7,'#37474f','#ffffff',150.9,2.7,115,-Math.PI/2);
for(const z of[129,131.2]){box(151.3,152.5,0,1.9,z,z+1.6,C(0x2c3e50),'plain');quad('plain',[151.28,1,z+1.4],[151.28,1,z+.2],[151.28,1.5,z+.2],[151.28,1.5,z+1.4],[0,0,1,1],C(0x8fd3ff));col(151.3,152.5,z,z+1.6,0,1.9)}
textPlane('ATM',2.4,.6,'#c62828','#ffffff',151.2,2.3,130.8,-Math.PI/2);
quadOut('plain',[[152.3,0,136],[152.3,0,140],[152.3,2.6,140],[152.3,2.6,136]],[156,1,138],[0,0,1,1],C(0x5c6b77));textPlane('洗手間 Restrooms',5,.7,'#1c4f9c','#ffffff',152.2,3.2,138,-Math.PI/2);
// seating in the concourse
for(const x of[60,68,76,84])for(const z of[106,110]){box(x,x+5,.45,.55,z,z+.55,C(0x8fa3b5),'plain');box(x,x+5,.55,1,z+.45,z+.55,C(0x8fa3b5),'plain');col(x,x+5,z,z+.6,0,1)}
// hanging wayfinding signs (double sided)
function hang(a,b,x,y,z,w,ry){const h=.75;textPlane(a,w,h,'#1d3557','#ffffff',x,y,z-.03*Math.cos(ry),ry+Math.PI);textPlane(b,w,h,'#1d3557','#ffffff',x,y,z+.03*Math.cos(ry),ry);box(x-w/2,x+w/2,y+h/2,y+h/2+.05,z-.04,z+.04,C(0x333333),'plain')}
hang('↑ 第一月台 1　↑ 第二月台 2　Platforms','↓ 出口 Exit　→ 置物櫃 Lockers',112,4.2,104,16,0);
hang('↑ 剪票口 Gates　→ 售票 Tickets','↓ 出口 Exit　↗ 轉運中心 Transfer Center',97.5,7.5,80,22,0);
// atrium: ticket windows, ad pillars, potted plants
for(let i=0;i<4;i++){const z=74+i*3.4;box(149.6,152.5,0,1.1,z,z+3,C(0xd8d2c4),'plain');box(149.6,149.7,1.1,2.6,z+.1,z+2.9,WHITE,{s:'glass'});col(149.6,152.5,z,z+3,0,2.6);textPlane(String(i+1),.6,.6,'#1c4f9c','#ffffff',149.55,2.9,z+1.5,-Math.PI/2);CLERKS.push([151.6,z+1.5,Math.PI/2])}
textPlane('售票 Tickets',6,.9,'#1c4f9c','#ffffff',149.5,3.7,80.8,-Math.PI/2);box(149.6,152.5,3.2,4.2,74,87.6,C(0x2a2e33),'plain');
const ADS=[['台中 歡迎您','Welcome to Taichung','#0b5d3b'],['太陽餅之都','Sun Cake City','#c62828'],['綠空鐵道','Green Rail Trail','#1d4f9c']];
ADS.forEach(([a,b,c],i)=>{const x=62+i*35,z=93;box(x-.6,x+.6,0,2.8,z-.6,z+.6,C(0x2a2e33),'plain');col(x-.7,x+.7,z-.7,z+.7,0,3);for(const[ry,dz]of[[Math.PI,-.62],[0,.62]]){const cv2=document.createElement('canvas');cv2.width=256;cv2.height=512;const k=cv2.getContext('2d');const g=k.createLinearGradient(0,0,0,512);g.addColorStop(0,c);g.addColorStop(1,'#111');k.fillStyle=g;k.fillRect(0,0,256,512);k.fillStyle='#fff';k.font='bold 40px "Noto Sans TC",sans-serif';k.textAlign='center';k.fillText(a,128,210);k.font='22px sans-serif';k.fillText(b,128,260);const t=new THREE.CanvasTexture(cv2);t.colorSpace=THREE.SRGBColorSpace;boardAt(t,x,1.5,z+dz,1.05,2.2,ry)}});
for(const[x,z]of[[47,76],[47,92],[146,96],[80,74.5],[115,74.5]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.35,.8,14),lmat(0x5b5f63));p.position.set(x,.4,z);S.add(p);const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),lmat(0x3f7a35));f.position.set(x,1.4,z);f.scale.set(1,1.3,1);f.castShadow=true;S.add(f);col(x-.5,x+.5,z-.5,z+.5,0,2)}
// platform extras: vending machines, waiting rooms
for(const[zc,side]of[[116,1],[136,1]]){for(const x of[40,180]){box(x,x+1,15.3,17.2,zc+side*2.2,zc+side*2.2+.8,C(0xc62828),'plain');quad('plain',[x+.1,16,zc+side*2.2-.01],[x+.9,16,zc+side*2.2-.01],[x+.9,17,zc+side*2.2-.01],[x+.1,17,zc+side*2.2-.01],[0,0,1,1],C(0xdfe9ef));col(x,x+1,zc+1.6,zc+3.2,15,18)}
 box(150,158,15.3,18,zc-2,zc+2,WHITE,{s:'glass'});box(150,158,18,18.15,zc-2,zc+2,C(0xdddddd),'plain');col(150,158,zc-2,zc+2,15,18);textPlane('候車室 Waiting Room',5,.6,'#1d3557','#fff',154,18.6,zc-2.05,Math.PI)}

for(const[i,s]of STAIRS.slice(0,2).entries())textPlane(`${i+1}  第${i?'二':'一'}月台  Platform ${i+1}`,8,1,'#1c4f9c','#ffffff',s.x0-.2,4,(s.z0+s.z1)/2,-Math.PI/2);
// platform furniture: name boards, benches, signs
for(const[zc,ry]of[[112.2,Math.PI],[119.8,0],[132.2,Math.PI],[139.8,0]]){for(let x=-80;x<280;x+=60){if(x>90&&x<130)continue;
 const g=textPlane('臺中  Taichung',6,1.1,'#ffffff','#1d3557',x,18.2,zc,ry);box(x-3.1,x-2.95,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');box(x+2.95,x+3.1,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');
 const bz=zc+(ry?1.6:-1.6);box(x+8,x+12,15.75,15.85,bz-.3,bz+.3,C(0x2f6fb0),'plain');box(x+8.2,x+8.4,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain');box(x+11.6,x+11.8,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain')}}
for(const[z0,z1]of[[112,120],[132,140]])for(let x=-100;x<290;x+=1.2)box(x,x+.6,15.31,15.33,z0+.75,z0+1.05,C(0xf2c230),'plain'),box(x,x+.6,15.31,15.33,z1-1.05,z1-.75,C(0xf2c230),'plain');

// ---------- 台中轉運中心 (啟用 2026/11) ----------
const TX0=22,TX1=108,TZ0=-114,TZ1=-80;
T.fins=ctex(256,256,(k)=>{const g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,'#2e4757');g.addColorStop(1,'#6a8a9d');k.fillStyle=g;k.fillRect(0,0,256,256);k.fillStyle='#f2f2f0';for(let i=0;i<256;i+=64)k.fillRect(i,0,16,256);k.fillRect(0,240,256,16)});
box(TX0,TX1,0,.08,TZ0,TZ1,WHITE,{s:'plain',t:'asph'});
for(let x=TX0+3;x<TX1;x+=12)for(let z=TZ0+3;z<TZ1;z+=11){box(x-.6,x+.6,0,7,z-.6,z+.6,C(0xd9d7d0),'plain');col(x-.7,x+.7,z-.7,z+.7,0,7)}
box(TX0,TX1,7,8.2,TZ0,TZ1+2,C(0xe2e0da),'plain');
box(TX0+1,TX1-1,8.2,25,TZ0+1,TZ1+2,WHITE,{s:'fins',t:'plain'});box(TX0,TX1,25,26.2,TZ0,TZ1+3,WH,'plain');
box(TX0+3,TX1-3,26.2,26.7,TZ0+3,TZ1,WHITE,{s:'plain',t:'grass'});box(TX0+30,TX1-30,26.2,30,TZ0+8,TZ0+18,C(0xd0d3d6),'plain');
box(TX1-1,TX1,0,25,TZ0,TZ1-14,C(0xd9d7d0),{s:'wall'});col(TX0-.5,TX0+1,TZ0,TZ1-10,0,26);col(TX1-1,TX1+.5,TZ0,TZ1-14,0,26);
textPlane('臺中轉運中心  TAICHUNG TRANSFER CENTER',44,2,'#f4f4f2','#0b5d3b',65,23.7,TZ1+3.06,0);
for(let i=0;i<5;i++)for(const x of[34,58,82])BUS.push([x+(i%2)*8,TZ0+10+i*5,Math.PI/2]);
// skybridge to the station
box(64,72,9,9.5,TZ1+2,VZ0+1,C(0xdedcd6),'plain');box(64,72,12.6,13.2,TZ1+2,VZ0+1,WH,'plain');
for(const x of[64,71.8])box(x,x+.2,9.5,12.6,TZ1+2,VZ0+1,WHITE,{s:'glass',k:'py'});
for(const z of[-44,-14,16,46]){for(const x of[65,70]){box(x-.5,x+.5,0,9,z-.5,z+.5,C(0xd9d7d0),'plain');col(x-.6,x+.6,z-.6,z+.6,0,9)}}

// ---------- landmarks by 綠川 ----------
box(-204,-180,0,11.5,-158,-136,WHITE,{s:'brick',t:'plain'});col(-204,-180,-158,-136);
for(const y of[4,11])box(-204.2,-179.8,y,y+.45,-158.2,-135.8,STN,'plain');box(-205,-179,11.4,12.2,-159,-135,C(0x9c4a30),'plain');
for(let z=-155;z<-137;z+=3.6){const g=C(0x2b2b2b);quad('plain',[-179.94,.3,z+1.2],[-179.94,.3,z-1.2],[-179.94,3.6,z-1.2],[-179.94,3.6,z+1.2],[0,0,1,1],C(0xffe2a8));box(-180,-179.6,3.6,4,z-1.5,z+1.5,STN,'plain');
 for(const y of[5.4,8.6])quad('plain',[-179.94,y,z+.7],[-179.94,y,z-.7],[-179.94,y+1.8,z-.7],[-179.94,y+1.8,z+.7],[0,0,1,1],g)}
textPlane('宮原眼科',10,1.6,'#2d1e16','#f3d9a4',-179.5,12.9,-147,Math.PI/2);
box(-124,-104,0,10,-158,-140,C(0xe9e0c8),{s:'wall',t:'plain'});col(-124,-104,-158,-140);
for(let z=-156;z<-141;z+=3.4){box(-124.4,-123.8,0,10,z-.3,z+.3,WHITE,'plain');quad('plain',[-124.06,.2,z+3],[-124.06,.2,z+.4],[-124.06,3.8,z+.4],[-124.06,3.8,z+3],[0,0,1,1],C(0xf6dca8));quad('plain',[-124.06,5.4,z+2.6],[-124.06,5.4,z+.8],[-124.06,8.2,z+.8],[-124.06,8.2,z+2.6],[0,0,1,1],C(0x2b3238))}
box(-124.6,-103.4,9.6,10.6,-158.6,-139.4,WHITE,'plain');textPlane('第四信用合作社',11,1.3,'#20402f','#f6e7c1',-124.7,11.4,-149,-Math.PI/2);

// ---------- 東區 East District: 帝國製糖廠・湧泉公園・LaLaport・iFG遠雄(原新時代)・樂成宮 ----------
// 帝國製糖廠台中營業所 (1935) + 湧泉公園
box(7,243,0,.15,202,298,WHITE,{s:'plain',t:'grass'});
{const sh=new THREE.Shape();for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,r=1+.12*Math.sin(a*3)+.06*Math.cos(a*5);sh[i?'lineTo':'moveTo'](165+Math.cos(a)*55*r,-(252+Math.sin(a)*30*r))}
 const pond=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshPhongMaterial({color:0x4d8f95,shininess:100,specular:0xaaccdd}));pond.rotation.x=-Math.PI/2;pond.position.y=.2;S.add(pond);
 const rim=new THREE.Mesh(new THREE.RingGeometry(1.0,1.07,64),new THREE.MeshLambertMaterial({color:0xcfc8b8,side:THREE.DoubleSide}));rim.rotation.x=-Math.PI/2;rim.scale.set(60,34,1);rim.position.set(165,.22,252);S.add(rim);
 col(120,210,236,268,-1,1.2);for(let i=0;i<40;i++){const a=i/40*6.28;TREES.push([165+Math.cos(a)*72,252+Math.sin(a)*41,.9+rnd()*.4])}}
for(let x=15;x<240;x+=11)TREES.push([x,206,1]);
const KHAKI=C(0x9c9168),BASE=C(0xd8cfb6),SLATE=C(0x4b5157);
box(34,86,0,1.2,221.5,240.5,BASE,'plain');box(34.4,85.6,1.2,7.6,222,240,KHAKI,{s:'wall',t:'plain'});col(34,86,221.5,240.5);
box(34,86,7.4,7.9,221.6,240.4,BASE,'plain');hip(33.2,86.8,221,241,7.9,13.2,SLATE);
for(const x of[44,60,76]){box(x-1.2,x+1.2,12,13.6,229.8,231.2,BASE,'plain');hip(x-1.5,x+1.5,229.5,231.5,13.6,14.5,SLATE)}
for(let x=37;x<84;x+=3.2){if(x>51&&x<69)continue;quadOut('plain',[[x-.7,2,221.95],[x+.7,2,221.95],[x+.7,6.2,221.95],[x-.7,6.2,221.95]],[x,3,225],[0,0,1,1],C(0x2b3238));box(x-.85,x+.85,6.2,6.45,221.7,222,BASE,'plain');box(x-.85,x+.85,1.85,2,221.6,222,BASE,'plain')}
// porte-cochère with stepped Art-Deco band
box(51,69,0,.4,212,222,BASE,'plain');for(const x of[52,68])for(const z of[212.6]){box(x-.6,x+.6,.4,5.6,z-.6,z+.6,BASE,'plain');col(x-.7,x+.7,z-.7,z+.7,0,6)}
box(51,69,5.6,6.6,212,222,BASE,'plain');for(let i=0;i<3;i++)box(53+i*2,67-i*2,6.6+i*.45,7.05+i*.45,212.3,213,KHAKI,'plain');
quadOut('plain',[[55,.4,221.95],[65,.4,221.95],[65,4.6,221.95],[55,4.6,221.95]],[60,2,226],[0,0,1,1],C(0x3c2a1e));
textPlane('帝國製糖廠臺中營業所',11,1,'#d8cfb6','#3a3424',60,5.1,211.95,Math.PI);
for(const x of[54.5,65.5]){box(x-.6,x+.6,0,.9,207.4,208.6,C(0xa9a49a),'plain');box(x-.35,x+.35,.9,1.8,207.6,208.4,C(0x8f8b83),'plain');box(x-.3,x+.3,1.8,2.2,207.4,208,C(0x8f8b83),'plain');col(x-.6,x+.6,207.4,208.6,0,2)}
// LaLaport 台中 (示意)
{const W0=258,W1=392,Z0=214,Z1=296;box(W0,W1,0,.12,202,298,WHITE,{s:'plain',t:'plaza'});
 box(W0+4,W1-4,0,6,Z0,Z1,WHITE,{s:'wall',t:'plain',f:{nz:{g:'shop',uv:[0,0,14,1]}}});col(W0+4,W1-4,Z0,Z1);
 box(W0+2,W1-2,6,20,Z0+2,Z1-2,C(0xf2f0eb),{s:'wall',t:'plain'});for(let y=8;y<19;y+=4.6)box(W0+1.9,W1-1.9,y,y+1.6,Z0+1.9,Z0+2.1,WHITE,{s:'glass'});
 box(W0+30,W0+70,6,24,Z0-2,Z0+4,C(0xffffff),{s:'wall',t:'plain'});box(W0+32,W0+68,8,21,Z0-2.1,Z0-1.9,WHITE,{s:'glass'});
 box(W0+20,W0+80,5,5.6,Z0-8,Z0,C(0xf6f6f4),'plain');for(const x of[W0+22,W0+78])box(x-.4,x+.4,0,5,Z0-7.6,Z0-6.8,C(0xcccccc),'plain');
 textPlane('LaLaport TAICHUNG',30,3.2,'#ffffff','#1d1d1d',W0+50,22,Z0-2.25,Math.PI);
 box(W1-40,W1-6,20,32,Z0+20,Z1-10,C(0xb8bcc0),{s:'wall'});textPlane('P',4,4,'#1565c0','#ffffff',W1-23,28,Z0+19.9,Math.PI)}
// iFG 遠雄台中店（原新時代購物中心）
{const W0=262,W1=388,Z0=318,Z1=414;box(258,392,0,.12,312,420,WHITE,{s:'plain',t:'plaza'});
 box(W0,W1,0,7,Z0,Z1,WHITE,{s:'wall',t:'plain',f:{nz:{g:'shop',uv:[0,0,12,1]}}});col(W0,W1,Z0,Z1);
 box(W0+1,W1-1,7,34,Z0+1,Z1-1,C(0xe4d8c4),{s:'wall',t:'plain'});for(let y=10;y<33;y+=5.4)box(W0+.9,W1-.9,y,y+2,Z0+.9,Z0+1.1,WHITE,{s:'glass'});
 box(W0+50,W0+76,34,40,Z0+8,Z0+30,C(0xcfc3ae),'plain');
 textPlane('iFG 遠雄台中店',26,3,'#8b1a1a','#ffffff',(W0+W1)/2,29,Z0+.85,Math.PI);textPlane('原 新時代購物中心',14,1.6,'#e4d8c4','#5a4630',(W0+W1)/2,25.6,Z0+.85,Math.PI)}
// 樂成宮 旱溪媽祖廟 (1753)
{const RED=C(0xa3261f),STONE=C(0xb9b1a1),TILE=C(0xc46a2c),GRN=C(0x2f7a4f),GOLD=C(0xd9a520);
 box(407,473,0,.12,312,420,WHITE,{s:'plain',t:'plaza'});box(414,466,0,.6,322,400,STONE,{s:'plain',t:'plaza'});
 function swallow(x,y,zc,dir){const pts=[new THREE.Vector3(x,y,zc),new THREE.Vector3(x+dir*1.2,y+.3,zc),new THREE.Vector3(x+dir*2.2,y+1.3,zc),new THREE.Vector3(x+dir*2.6,y+2.6,zc)];for(const dz of[-.18,.18]){const c=new THREE.CatmullRomCurve3(pts.map((p,i)=>new THREE.Vector3(p.x,p.y,p.z+dz*i/3)));const m=new THREE.Mesh(new THREE.TubeGeometry(c,16,.16,6),lmat(0xb5532d));m.castShadow=true;S.add(m)}}
 function templeRoof(x0,x1,z0,z1,y0,y1){gable(x0,x1,z0,z1,y0,y1,TILE,RED,false);const zc=(z0+z1)/2;box(x0+.3,x1-.3,y1-.1,y1+.55,zc-.3,zc+.3,GRN,'plain');for(let x=x0+1.2;x<x1-1;x+=1.4)box(x-.25,x+.25,y1+.55,y1+.95,zc-.15,zc+.15,C(pick([0xd9a520,0x2f7a4f,0x1d6fa5,0xc0392b])),'plain');swallow(x0+.4,y1+.3,zc,-1);swallow(x1-.4,y1+.3,zc,1);
  for(const[x,s]of[[(x0+x1)/2-2.2,1],[(x0+x1)/2+2.2,-1]]){const pts=[new THREE.Vector3(x-s*2,y1+.6,zc),new THREE.Vector3(x-s*.8,y1+1.6,zc),new THREE.Vector3(x,y1+1.1,zc),new THREE.Vector3(x+s*.5,y1+1.8,zc)];const d=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.2,6),lmat(0x2f9a5f));d.castShadow=true;S.add(d)}
  const pg=new THREE.Mesh(new THREE.CylinderGeometry(.25,.4,1.4,8),lmat(0xd9a520));pg.position.set((x0+x1)/2,y1+1.4,zc);S.add(pg);const pb=new THREE.Mesh(new THREE.SphereGeometry(.4,10,8),lmat(0xe0b030));pb.position.set((x0+x1)/2,y1+2.3,zc);S.add(pb)}
 // 三川殿 front hall
 box(422,458,.6,6.4,328,338,STONE,'plain');col(422,458,328,338);templeRoof(431,449,325.5,340,8.2,11.2);templeRoof(421,431.5,326.5,339,6.6,9.2);templeRoof(448.5,459,326.5,339,6.6,9.2);
 box(430.6,449.4,6.4,8.3,325.6,340,RED,'plain');box(420.6,459.4,6.4,6.7,326.4,339.2,RED,'plain');
 for(let x=424;x<=456;x+=4){const cm=new THREE.Mesh(new THREE.CylinderGeometry(.32,.36,5.8,12),lmat(x===436||x===444?0x9a958a:0xa3261f));cm.position.set(x,3.5,326.4);cm.castShadow=true;S.add(cm);col(x-.4,x+.4,326,326.8,0,7)}
 for(const x of[436.5,443.5])quadOut('plain',[[x-2.6,.6,327.95],[x+2.6,.6,327.95],[x+2.6,5.4,327.95],[x-2.6,5.4,327.95]],[x,2,332],[0,0,1,1],RED);
 quadOut('plain',[[437.8,.6,327.95],[442.2,.6,327.95],[442.2,5.6,327.95],[437.8,5.6,327.95]],[440,2,332],[0,0,1,1],C(0x8c1c16));
 for(const x of[438.9,441.1])for(const y of[1.5,2.5,3.5,4.5])for(const dx of[-.6,0,.6]){const n=new THREE.Mesh(new THREE.SphereGeometry(.08,6,4),lmat(0xd9a520));n.position.set(x+dx*.6,y,327.88);S.add(n)}
 textPlane('樂成宮',4.2,1.3,'#1d2a5c','#e8c24a',440,6.95,325.5,Math.PI);
 for(const x of[434,446]){box(x-.8,x+.8,.6,1.6,323,324.6,STONE,'plain');box(x-.55,x+.55,1.6,3,323.2,324.4,C(0x8f8a80),'plain');box(x-.4,x+.4,3,3.6,323.1,323.8,C(0x8f8a80),'plain');col(x-.8,x+.8,323,324.6,0,3.6)}
 // courtyard: incense burner & lanterns
 {const b=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.3,1.6,12),lmat(0x6b5a3a));b.position.set(440,1.4,344);S.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(1.6,1.2,8),lmat(0xb5532d));r.position.set(440,3.2,344);S.add(r);col(438.7,441.3,342.7,345.3,0,4)}
 // 正殿 main hall, double eaves
 box(423,457,.6,6.6,350,370,STONE,'plain');col(423,457,350,370);box(421,459,6.4,6.8,348,372,RED,'plain');hip(420.5,459.5,347.5,372.5,6.8,9,TILE);templeRoof(425,455,350.5,369.5,9,13.4);
 for(let x=425;x<=455;x+=5){const cm=new THREE.Mesh(new THREE.CylinderGeometry(.36,.4,5.8,12),lmat(0xa3261f));cm.position.set(x,3.5,348.8);S.add(cm);col(x-.45,x+.45,348.3,349.3,0,7)}
 quadOut('plain',[[432,.6,349.95],[448,.6,349.95],[448,5.6,349.95],[432,5.6,349.95]],[440,2,354],[0,0,1,1],RED);
 // 後殿 (1991) and 護龍 side wings
 box(418,462,.6,13,378,396,C(0xc9bfae),{s:'plain'});col(418,462,378,396);for(const y of[4.6,9])box(417.4,462.6,y,y+.5,377.4,396.6,TILE,'plain');templeRoof(419,461,377,397,13,17.2);
 for(const[x0,x1]of[[412,420],[460,468]]){box(x0,x1,.6,8,326,374,C(0xc9bfae),'plain');col(x0,x1,326,374);for(let z=330;z<372;z+=4)quadOut('plain',[[x0<440?x1+.05:x0-.05,1.5,z],[x0<440?x1+.05:x0-.05,1.5,z+2],[x0<440?x1+.05:x0-.05,3.6,z+2],[x0<440?x1+.05:x0-.05,3.6,z]],[(x0+x1)/2,2,z+1],[0,0,1,1],C(0x3b2e28));gable(x0-.5,x1+.5,325.5,374.5,8,10.2,TILE,RED,true)}
 for(let x=424;x<=456;x+=4){const l=new THREE.Mesh(new THREE.SphereGeometry(.38,12,10),new THREE.MeshLambertMaterial({color:0xe02a1f,emissive:0x5a0a06}));l.scale.set(1,1.25,1);l.position.set(x+2,5.3,325.9);S.add(l)}}

// ---------- build merged meshes ----------
const lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});
const MAT={res:lam(T.res),wall:lam(T.wall),office:new THREE.MeshPhongMaterial({map:T.office,vertexColors:true,shininess:60,specular:0x445566}),brick:lam(T.brick),plain:lam(null),asph:lam(T.asph),side:lam(T.side),plaza:lam(T.plaza),grass:lam(T.grass),glass:lam(T.glass,{transparent:true,depthWrite:false,side:THREE.DoubleSide}),roofgrid:lam(T.roofgrid),lit:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),goods:lam(T.goods),fridge:lam(T.fridge),books:lam(T.books),plaza2:lam(T.plaza2),floor:new THREE.MeshPhongMaterial({map:T.floor,vertexColors:true,shininess:90,specular:0x666666}),yard:lam(T.yard),gravel:lam(T.gravel),fins:lam(T.fins),shop:lam(T.shop),sign:lam(T.sign)};
MAT.plain.side=THREE.DoubleSide;
for(const n in G){const g=G[n],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));geo.setIndex(g.i);geo.computeBoundingSphere();
 const m=new THREE.Mesh(geo,MAT[n]);if(n!=='glass'){m.castShadow=!['asph','side','plaza','grass','plaza2','floor','yard','gravel'].includes(n);m.receiveShadow=true}else m.renderOrder=2;S.add(m)}
// ground
{const gm=new THREE.Mesh(new THREE.PlaneGeometry(2400,2400),new THREE.MeshLambertMaterial({map:(()=>{const t=T.yard.clone();t.needsUpdate=true;t.repeat.set(400,400);return t})(),color:0xd8d4cc}));gm.rotation.x=-Math.PI/2;gm.position.y=-.01;gm.receiveShadow=true;S.add(gm)}

// ---------- instanced details ----------
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),SC=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
function inst(geo,mat,list,set,shadow=true){const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((it,i)=>{set(it,i,m)});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;S.add(m);return m}
// street trees along big roads
XR.forEach(r=>{if(r.w<16)return;for(let x=r.a0+6;x<r.a1;x+=12){if(nearCross(r,x))continue;if(x>-80&&x<50&&r.z===-62)continue;TREES.push([x,r.z-r.w/2-2,1],[x,r.z+r.w/2+2,1])}});
ZR.filter(r=>r.big).forEach(r=>{for(let z=-84;z>-520;z-=12){if(nearCross(r,z))continue;TREES.push([r.x-r.w/2-2,z,1.1],[r.x+r.w/2+2,z,1.1])}});
// ---------- trees: lumpy multi-blob canopies + leaf cards ----------
function mergeG(list,attrs){const out={};attrs.forEach(a=>out[a]=[]);list.forEach(g=>{g=g.index?g.toNonIndexed():g;attrs.forEach(a=>{const at=g.getAttribute(a);if(at)out[a].push(...at.array)})});const r=new THREE.BufferGeometry();attrs.forEach(a=>{if(out[a].length)r.setAttribute(a,new THREE.Float32BufferAttribute(out[a],a==='uv'?2:3))});return r}
const leafTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const k=c.getContext('2d');for(let i=0;i<190;i++){const a=rnd()*6.28,d=Math.sqrt(rnd())*105,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d;k.save();k.translate(x,y);k.rotate(rnd()*6.28);k.fillStyle=`hsl(${92+rnd()*22},${42+rnd()*18}%,${20+rnd()*24}%)`;k.beginPath();k.ellipse(0,0,10,4.5,0,0,6.28);k.fill();k.strokeStyle='rgba(0,0,0,.25)';k.lineWidth=1;k.stroke();k.restore()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t})();
function treeVariant(sd){seed=sd;const blobs=[],cards=[],trunk=[];const H=3.2+rnd()*.8;
 const tg=new THREE.CylinderGeometry(.16,.32,H+.6,8);tg.translate(0,(H+.6)/2,0);trunk.push(tg);
 for(let i=0;i<3;i++){const b=new THREE.CylinderGeometry(.05,.13,2.4,6);b.translate(0,1.2,0);const m=new THREE.Matrix4().makeRotationZ(.75).premultiply(new THREE.Matrix4().makeRotationY(i*2.1+rnd())).premultiply(new THREE.Matrix4().makeTranslation(0,H-.4,0));b.applyMatrix4(m);trunk.push(b)}
 const N=5;for(let i=0;i<N;i++){const a=i/N*6.28+rnd(),d=i?1.3+rnd()*.6:0,c=new THREE.Vector3(Math.cos(a)*d,H+1.6+(i?rnd()*1.0:1.1),Math.sin(a)*d),r=i?1.5+rnd()*.5:2.1,ph=rnd()*9;
  const g=new THREE.IcosahedronGeometry(1,1),p=g.getAttribute('position'),nm=g.getAttribute('normal'),col=[];
  for(let j=0;j<p.count;j++){const dir=new THREE.Vector3(p.getX(j),p.getY(j),p.getZ(j)).normalize();const f=1+.16*Math.sin(dir.x*5+ph)*Math.sin(dir.y*6+ph*2)*Math.sin(dir.z*5+ph*3)+.06*Math.sin(dir.x*13+dir.z*11+ph);
   let y=dir.y*r*f*(dir.y<0?.62:.9);p.setXYZ(j,c.x+dir.x*r*f,c.y+y,c.z+dir.z*r*f);nm.setXYZ(j,dir.x,dir.y,dir.z);const t=Math.max(0,Math.min(1,(dir.y+1)/2*.85+(c.y-H-1)*.1)),h=(Math.sin(j*.7+ph)*.5+.5)*.25+.85;col.push((.035+.12*t)*h,(.075+.21*t)*h,(.02+.05*t)*h)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));blobs.push(g);
  for(let k=0;k<6;k++){const dir=new THREE.Vector3(rnd()*2-1,rnd()*1.6-.4,rnd()*2-1).normalize(),pl=new THREE.PlaneGeometry(2.3,2.3);pl.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rnd()*3,rnd()*3,rnd()*3)));pl.translate(c.x+dir.x*r*.92,c.y+dir.y*r*.8,c.z+dir.z*r*.92);cards.push(pl)}}
 return{trunk:mergeG(trunk,['position','normal']),crown:mergeG(blobs,['position','normal','color']),cards:mergeG(cards,['position','normal','uv'])}}
{const VAR=[treeVariant(11),treeVariant(23),treeVariant(37)];seed=99;
 const trM=new THREE.MeshLambertMaterial({color:0x4e3b2c}),crM=new THREE.MeshLambertMaterial({vertexColors:true}),lfM=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide});
 const per=[[],[],[]];TREES.forEach((t,i)=>per[i%3].push([t[0],t[1],t[2]*(.8+rnd()*.4),rnd()*6.28,C(0xffffff).offsetHSL((rnd()-.5)*.04,(rnd()-.5)*.1,(rnd()-.5)*.1)]));
 VAR.forEach((v,k)=>{const L=per[k];if(!L.length)return;const set=(t,i,m)=>{Q.setFromAxisAngle(UP,t[3]);M4.compose(V.set(t[0],0,t[1]),Q,SC.set(t[2],t[2],t[2]));m.setMatrixAt(i,M4)};
  inst(v.trunk,trM,L,set);inst(v.crown,crM,L,(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])});inst(v.cards,lfM,L,(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])},false)})}
// lamps
XR.forEach(r=>{for(let x=r.a0+15;x<r.a1;x+=30){if(nearCross(r,x))continue;LAMPS.push([x,r.z-r.w/2-.8,0],[x,r.z+r.w/2+.8,Math.PI])}});
ZR.forEach(r=>{if(r.river)return;for(let z=r.a0+15;z<r.a1;z+=30){if(nearCross(r,z))continue;LAMPS.push([r.x-r.w/2-.8,z,Math.PI/2],[r.x+r.w/2+.8,z,-Math.PI/2])}});
const poleG=new THREE.CylinderGeometry(.09,.13,8,6);poleG.translate(0,4,0);const headG=new THREE.BoxGeometry(.35,.18,2.2);headG.translate(0,8,1);
inst(poleG,new THREE.MeshLambertMaterial({color:0x7e868c}),LAMPS,(l,i,m)=>{M4.compose(V.set(l[0],0,l[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)},false);
inst(headG,new THREE.MeshLambertMaterial({color:0x7e868c}),LAMPS,(l,i,m)=>{Q.setFromAxisAngle(UP,l[2]);M4.compose(V.set(l[0],0,l[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},false);
// road markings
const dashG=new THREE.BoxGeometry(1,.04,1);
inst(dashG,new THREE.MeshLambertMaterial({color:0xffffff}),DASH,(d,i,m)=>{M4.compose(V.set(d[0],.1,d[1]),Q.identity(),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false);
inst(dashG,new THREE.MeshLambertMaterial({color:0xeeeeee}),ZEBRA,(d,i,m)=>{M4.compose(V.set(d[0],.12,d[1]),Q.identity(),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4)},false);
// parked scooters
const scG=new THREE.BoxGeometry(.6,1,1.75);scG.translate(0,.5,0);const SCC=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa];
inst(scG,new THREE.MeshLambertMaterial({color:0xffffff}),PARK,(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]+(rnd()-.5)*.3);M4.compose(V.set(p[0],.15,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick(SCC)))});
const busG=new THREE.BoxGeometry(2.5,3.3,11.5);busG.translate(0,1.65,0);inst(busG,new THREE.MeshLambertMaterial({color:0xffffff}),BUS,(b,i,m)=>{Q.setFromAxisAngle(UP,b[2]);M4.compose(V.set(b[0],0,b[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick([0x2e7d4f,0xf4f4f4,0x1f5fa8,0xe9a23b])))});
// white struts (tree columns)
const stG=new THREE.CylinderGeometry(1,1,1,10);
inst(stG,new THREE.MeshLambertMaterial({color:0xf6f6f4}),STRUT,(s,i,m)=>{const a=new THREE.Vector3(...s[0]),b=new THREE.Vector3(...s[1]),d=b.clone().sub(a),l=d.length();Q.setFromUnitVectors(UP,d.normalize());M4.compose(a.add(b).multiplyScalar(.5),Q,SC.set(s[2],l,s[2]));m.setMatrixAt(i,M4)});

// ---------- moving traffic ----------
const MOV=[];
XR.forEach(r=>{const n=Math.round((r.a1-r.a0)/(r.w>=20?14:24));for(let i=0;i<n;i++){const d=rnd()<.5?1:-1,sc=rnd()<.45;MOV.push({ax:'x',c:r.z+d*(sc?r.w/2-1.3:r.w/4),a0:r.a0,a1:r.a1,p:r.a0+rnd()*(r.a1-r.a0),d,v:sc?9+rnd()*4:10+rnd()*6,sc,big:r.w>=16})}});
ZR.forEach(r=>{if(r.river)return;const n=Math.round((r.a1-r.a0)/(r.big?9:24));for(let i=0;i<n;i++){const d=rnd()<.5?1:-1,sc=rnd()<.45;MOV.push({ax:'z',c:r.x-d*(sc?r.w/2-1.3:(r.big?r.w/2-6-rnd()*8:r.w/4)),a0:r.a0,a1:r.a1,p:r.a0+rnd()*(r.a1-r.a0),d,v:sc?9+rnd()*4:10+rnd()*6,sc,big:r.w>=16})}});
const cars=MOV.filter(m=>!m.sc),scs=MOV.filter(m=>m.sc);
// ---- vehicle geometry (local +z = forward) ----
function vcol(g,c){g=g.index?g.toNonIndexed():g;const n=g.getAttribute('position').count,a=[],cc=new THREE.Color(c);for(let i=0;i<n;i++)a.push(cc.r,cc.g,cc.b);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g}
function prof(pts,width,bev=.06){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(sh,{depth:width-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:3});g.translate(0,0,-(width-2*bev)/2);g.rotateY(-Math.PI/2);return g}
const bx=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return vcol(g,c)};
function wheels(xo,zf,zr,r,w=.24){const out=[];for(const x of[-xo,xo])for(const z of[zf,zr]){const g=new THREE.CylinderGeometry(r,r,w,16);g.rotateZ(Math.PI/2);g.translate(x,r,z);out.push(vcol(g,0x151515));const h=new THREE.CylinderGeometry(r*.55,r*.55,w+.02,12);h.rotateZ(Math.PI/2);h.translate(x,r,z);out.push(vcol(h,0x9aa0a6))}return out}
const LITE=0xfff3c4,TAIL=0xc81e1e,GLS=0x1b242c,VDK=0x202326;
function carType(kind){let body,det=[];
 if(kind==='suv'){body=prof([[-2.3,.42],[2.3,.42],[2.36,.75],[2.25,1.0],[1.35,1.1],[.95,1.72],[-2.2,1.76],[-2.36,1.2],[-2.38,.6]],1.86);
  det.push(vcol(prof([[1.3,1.12],[.93,1.67],[-2.12,1.7],[-2.18,1.14]],1.9,0),GLS),...wheels(.86,1.5,-1.5,.37));det.push(bx(1.5,.08,.9,0,1.8,-.6,VDK),bx(.32,.12,.05,-.62,.95,2.36,LITE),bx(.32,.12,.05,.62,.95,2.36,LITE),bx(.3,.16,.05,-.7,1.1,-2.38,TAIL),bx(.3,.16,.05,.7,1.1,-2.38,TAIL),bx(1.1,.22,.05,0,.7,2.37,VDK))}
 else{body=prof([[-2.25,.32],[2.25,.32],[2.32,.62],[2.2,.86],[1.0,.98],[.35,1.42],[-1.1,1.44],[-1.85,1.0],[-2.3,.92],[-2.32,.5]],1.76);
  det.push(vcol(prof([[.95,1.0],[.38,1.38],[-1.08,1.4],[-1.75,1.02]],1.8,0),GLS),...wheels(.8,1.45,-1.45,.33));det.push(bx(.32,.1,.05,-.6,.74,2.33,LITE),bx(.32,.1,.05,.6,.74,2.33,LITE),bx(.32,.12,.05,-.65,.82,-2.33,TAIL),bx(.32,.12,.05,.65,.82,-2.33,TAIL),bx(.9,.18,.05,0,.55,2.33,VDK),bx(.5,.14,.04,0,.5,-2.34,0xf2f2f2));
  if(kind==='taxi')det.push(bx(.55,.2,.28,0,1.55,-.35,0xffffff),bx(.4,.1,.3,0,1.48,-.35,0x1d4f9c))}
 return{body,det:mergeG(det,['position','normal','color'])}}
function busType(){const body=new THREE.BoxGeometry(2.5,2.9,11.2);body.translate(0,1.85,0);const det=[bx(2.54,1.0,9.4,0,2.35,-.4,GLS),bx(2.3,1.5,.06,0,2.2,5.61,GLS),...wheels(1.1,3.6,-3.4,.5,.3),bx(2.52,.25,11.22,0,.48,0,VDK),bx(1.8,.35,.06,0,3.05,5.62,0x111111),bx(.35,.15,.05,-.9,.9,5.62,LITE),bx(.35,.15,.05,.9,.9,5.62,LITE)];return{body,det:mergeG(det,['position','normal','color'])}}
function scootType(){const body=prof([[-.85,.3],[.5,.3],[.78,.55],[.7,1.08],[.58,1.1],[.45,.62],[-.1,.62],[-.22,.8],[-.88,.82]],.48,.05);
 const det=[...wheels(0,.62,-.62,.23,.13),bx(.38,.12,.62,0,.88,-.42,0x1a1a1a),bx(.62,.05,.05,0,1.15,.58,0xb0b4b8),bx(.16,.1,.05,0,1.0,.72,LITE),bx(.14,.08,.05,0,.75,-.9,TAIL)];return{body,det:mergeG(det,['position','normal','color'])}}
function riderParts(){const sk=0xd8a882,pn=0x2a2d33;const base=[bx(.16,.16,.5,-.12,.88,-.1,pn),bx(.16,.16,.5,.12,.88,-.1,pn),bx(.14,.42,.14,-.12,.62,.18,pn),bx(.14,.42,.14,.12,.62,.18,pn),bx(.15,.08,.26,-.12,.42,.24,0x111111),bx(.15,.08,.26,.12,.42,.24,0x111111)];
 const hd=new THREE.SphereGeometry(.13,12,10);hd.translate(0,1.62,-.08);base.push(vcol(hd,sk));
 const torso=new THREE.CylinderGeometry(.2,.17,.62,10);torso.scale(1,1,.7);torso.rotateX(.22);torso.translate(0,1.2,-.12);const arms=[];for(const s of[-1,1]){const a=new THREE.CylinderGeometry(.06,.055,.62,8);a.rotateX(-1.15);a.translate(s*.24,1.27,.2);arms.push(vcol(a,0xffffff))}
 const helmet=new THREE.SphereGeometry(.165,14,10,0,Math.PI*2,0,Math.PI*.6);helmet.translate(0,1.64,-.08);
 return{base:mergeG(base,['position','normal','color']),torso:mergeG([vcol(torso,0xffffff),...arms],['position','normal','color']),helmet}}
// ---- assign types & build instanced meshes ----
const CC=[0xf5f5f5,0xc0c0c0,0x1c1c1c,0x8b0000,0x1e3a8a,0x9e9e9e,0x2f4f4f,0x6b7a8f];
cars.forEach(c=>{const r=rnd();c.type=c.big&&r<.14?'bus':r<.3?'taxi':r<.58?'suv':'sedan'});
const VT={sedan:carType('sedan'),suv:carType('suv'),taxi:carType('taxi'),bus:busType()},vmBody=new THREE.MeshPhongMaterial({color:0xffffff,shininess:80,specular:0x666666}),vmDet=new THREE.MeshLambertMaterial({vertexColors:true});
const FLEET=Object.entries(VT).map(([k,t])=>{const list=cars.filter(c=>c.type===k);if(!list.length)return null;const b=new THREE.InstancedMesh(t.body,vmBody,list.length),d=new THREE.InstancedMesh(t.det,vmDet,list.length);
 list.forEach((c,i)=>b.setColorAt(i,C(k==='taxi'?0xf5c518:k==='bus'?pick([0x2e8b57,0xf4f4f4,0x1f5fa8]):pick(CC))));[b,d].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});return{list,meshes:[b,d]}}).filter(Boolean);
const ST=scootType(),RP=riderParts(),SCC2=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa,0xf48fb1];
const scB=new THREE.InstancedMesh(ST.body,vmBody,scs.length),scD=new THREE.InstancedMesh(ST.det,vmDet,scs.length),rB=new THREE.InstancedMesh(RP.base,vmDet,scs.length),rT=new THREE.InstancedMesh(RP.torso,new THREE.MeshLambertMaterial({vertexColors:true}),scs.length),rH=new THREE.InstancedMesh(RP.helmet,new THREE.MeshPhongMaterial({color:0xffffff,shininess:90}),scs.length);
scs.forEach((c,i)=>{scB.setColorAt(i,C(pick(SCC2)));rT.setColorAt(i,C(pick([0xffffff,0x263238,0x1e88e5,0xe53935,0x8d6e63,0x43a047])));rH.setColorAt(i,C(pick([0xffffff,0xfdd835,0xe53935,0x212121,0x1e88e5,0xf48fb1])))});
[scB,scD,rB,rT,rH].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
// parked scooters use the same model
{const pb=new THREE.InstancedMesh(ST.body,vmBody,PARK.length),pd=new THREE.InstancedMesh(ST.det,vmDet,PARK.length);PARK.forEach((p,i)=>{Q.setFromAxisAngle(UP,p[2]+(rnd()-.5)*.3);M4.compose(V.set(p[0],.16,p[1]),Q,SC.set(1,1,1));pb.setMatrixAt(i,M4);pd.setMatrixAt(i,M4);pb.setColorAt(i,C(pick(SCC2)))});[pb,pd].forEach(m=>{m.castShadow=true;S.add(m)})}
function moveTraffic(dt){const upd=(arr,meshes)=>arr.forEach((m,i)=>{m.p+=m.d*m.v*dt;if(m.p>m.a1)m.p=m.a0;if(m.p<m.a0)m.p=m.a1;
 if(m.ax==='x'){V.set(m.p,0,m.c);Q.setFromAxisAngle(UP,m.d>0?Math.PI/2:-Math.PI/2)}else{V.set(m.c,0,m.p);Q.setFromAxisAngle(UP,m.d>0?0:Math.PI)}
 M4.compose(V,Q,SC.set(1,1,1));meshes.forEach(ms=>ms.setMatrixAt(i,M4))});
 FLEET.forEach(f=>{upd(f.list,f.meshes);f.meshes.forEach(m=>m.instanceMatrix.needsUpdate=true)});upd(scs,[scB,scD,rB,rT,rH]);[scB,scD,rB,rT,rH].forEach(m=>m.instanceMatrix.needsUpdate=true)}
// trains
const trM=[new THREE.MeshLambertMaterial({color:0xe9ebec}),new THREE.MeshLambertMaterial({color:0xe9ebec}),new THREE.MeshLambertMaterial({color:0x8d9399}),new THREE.MeshLambertMaterial({color:0x444}),new THREE.MeshLambertMaterial({map:T.train}),new THREE.MeshLambertMaterial({map:T.train})];
const carGeo=new THREE.BoxGeometry(20,3.7,3.05);
function mkTrain(z){const g=new THREE.Group();for(let i=0;i<8;i++){const m=new THREE.Mesh(carGeo,trM);m.position.set(-i*20.7,16.85,0);m.castShadow=true;g.add(m)}g.position.z=z;S.add(g);return g}
const trains=[{g:mkTrain(124),dir:1,ph:0},{g:mkTrain(128),dir:-1,ph:32}];
const ease=t=>t<0?0:t>1?1:1-(1-t)**2,easeIn=t=>t<0?0:t>1?1:t*t;
function moveTrains(time){trains.forEach(tr=>{const t=(time+tr.ph)%64;let x;
 if(tr.dir>0){const st=188;x=t<18?-520+(st+520)*ease(t/18):t<34?st:t<52?st+700*easeIn((t-34)/18):99999;tr.g.rotation.y=0}
 else{const st=32;x=t<18?640-(640-st)*ease(t/18):t<34?st:t<52?st-700*easeIn((t-34)/18):99999;tr.g.rotation.y=Math.PI}
 tr.g.visible=x!==99999;tr.g.position.x=x})}
// ---------- lights ----------
const hemi=new THREE.HemisphereLight(0xe8f1ff,0x6f6a5e,2.3);S.add(hemi);
const sun=new THREE.DirectionalLight(0xfff0d6,3.2);sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
Object.assign(sun.shadow.camera,{left:-180,right:180,top:180,bottom:-180,near:1,far:900});sun.shadow.bias=-.0004;S.add(sun,sun.target);
const SUN=new THREE.Vector3(-220,380,-160);

// ---------- POIs ----------
const POIS=[
 {n:'臺中車站（新站）',t:'2016 年啟用的高架車站。兩座並排的大拱頂是最大特色，拱頂邊緣是白色鋼構，底下由紅褐色石柱加白色樹狀鋼柱撐起；兩側月台屋頂鋪滿太陽能板。',cam:[5,50,10],look:[97,20,112],walk:[85,0,60,Math.PI]},
 {n:'高架月台',t:'月台在二樓，站在大拱頂下可以看到白色鋼構和天光。兩側延伸出去的月台屋頂底下由樹狀柱支撐，不時有列車進站。',cam:[30,19,116],look:[130,24,122],walk:[60,15.3,116,-Math.PI/2]},
 {n:'台中驛（舊站）',t:'1917 年落成的紅磚站房，是國定古蹟。紅磚牆配上一道道白色飾帶，中央是荷蘭式山牆和時鐘塔，兩翼是很大片的深灰色屋頂，正面有長長的雨庇。',cam:[30,26,-78],look:[-12,9,-6],walk:[-10,0,-45,Math.PI]},
 {n:'站前廣場',t:'舊站前整理成開闊的廣場，淺灰色鋪面加上斜向的深色帶和草帶，轉角是紅磚鋪成的扇形區。',cam:[-60,34,-95],look:[-15,0,-30],walk:[-40,0,-40,Math.PI]},
 {n:'台中轉運中心',t:'2026 年 11 月啟用，在車站對面，整合台鐵、國道客運、市區公車與未來的捷運藍線。旅客出站後可以走空橋直接過去，不用穿越馬路。（外觀為示意）',cam:[135,40,-25],look:[65,14,-97],walk:[68,0,-42,0]},
 {n:'舊月台與鐵道',t:'舊站後方保留了木造月台雨棚與舊鐵軌，現在是鐵道文化園區，可以沿著舊軌道散步。',cam:[-100,13,4],look:[-25,3,36],walk:[-82,0,33.5,-Math.PI/2]},
 {n:'台灣大道起點',t:'台中最重要的主幹道，從舊站正前方開始，一路往西北延伸到台中港，兩側是高樓與騎樓店面。',cam:[-10,42,-48],look:[-10,0,-280],walk:[-26,0,-95,0]},
 {n:'綠川水岸',t:'整治後的綠川，兩岸有步道與行道樹，河道兩側是綠川西街與東街，是舊城散步的主軸線。',cam:[-105,22,-100],look:[-150,-1,-210],walk:[-160,.4,-110,0]},
 {n:'宮原眼科',t:'日治時期的眼科醫院，紅磚老建築改成的冰淇淋與伴手禮店，就在綠川西側。',cam:[-140,15,-118],look:[-192,6,-147],walk:[-170,0,-147,Math.PI/2]},
 {n:'第四信用合作社',t:'由老銀行改成的甜點店，跟宮原眼科同一品牌，隔著綠川在東側。',cam:[-165,13,-120],look:[-114,6,-149],walk:[-132,0,-149,-Math.PI/2]},
 {n:'帝國製糖廠台中營業所',t:'1935 年落成，原是帝國製糖株式會社的營業所，現在是歷史建築。外牆是國防色面磚加米色洗石子基座，屋頂是五脊四披，車寄上有幾何形飾帶，門口有一對石狛犬。',cam:[100,20,186],look:[60,6,228],walk:[60,0,205,Math.PI]},
 {n:'湧泉公園',t:'糖廠前的生態公園，中間是一大片湧泉池，可以環湖散步、看魚賞鳥。',cam:[220,26,198],look:[165,0,252],walk:[108,0,252,-Math.PI/2]},
 {n:'LaLaport 台中',t:'台中車站後站的大型購物中心。（外觀為示意）',cam:[300,36,172],look:[325,10,240],walk:[308,0,203,Math.PI]},
 {n:'iFG 遠雄台中店',t:'2001 年開幕的老牌購物中心，台中人熟悉的「新時代」，2026 年改由遠雄經營。（外觀為示意）',cam:[325,46,288],look:[325,15,362],walk:[325,0,314,Math.PI]},
 {n:'樂成宮（旱溪媽祖）',t:'清乾隆 18 年（1753）創建的旱溪媽祖廟，以「遶境十八庄」和月老聞名。實際位置在東區旱溪，比這裡遠，地圖上的距離有縮短。',cam:[452,15,300],look:[440,7,340],walk:[440,0,316,Math.PI]},
 {n:'20 號倉庫',t:'鐵道旁的舊貨運倉庫群改成的藝術村，沿著舊鐵軌就能走回舊站。',cam:[-62,24,22],look:[-121,4,73],walk:[-121,0,56,Math.PI]}];
function label(txt,x,y,z){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=112;k.fillStyle='rgba(20,24,28,.85)';k.fillRect(4,4,504,104);k.fillStyle='#fff';k.font='bold 50px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(txt,256,58);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(26,5.7,1);s.position.set(x,y,z);s.renderOrder=9;S.add(s);return s}
const labs=POIS.map(p=>label(p.n.replace(/（.*）/,''),p.look[0],p.look[1]+14,p.look[2]));

// ---------- camera & modes ----------
let mode='fly',yaw=0,pitch=0,idx=0,auto=null,tween=null;const pos=new THREE.Vector3();
const orbit={th:Math.PI+.55,ph:.95,r:430,tx:10,tz:20};
const keys={};let joy={x:0,y:0};
function setOrbitCam(){const o=orbit;cam.position.set(o.tx+o.r*Math.sin(o.ph)*Math.sin(o.th),o.r*Math.cos(o.ph),o.tz+o.r*Math.sin(o.ph)*Math.cos(o.th));cam.lookAt(o.tx,0,o.tz)}
function flyTo(p,l,dur=2.6){const o=new THREE.Object3D();o.position.set(...p);o.lookAt(...l);tween={fp:cam.position.clone(),fq:cam.quaternion.clone(),tp:o.position.clone(),tq:o.quaternion.clone(),t0:performance.now(),d:dur*1000}}
function setMode(m){mode=m;$('bTour').classList.toggle('on',m==='tour');$('bWalk').classList.toggle('on',m==='walk');$('bFly').classList.toggle('on',m==='fly');
 stopAuto();$('card').hidden=m!=='tour';$('help').hidden=m!=='walk';$('stick').hidden=!(m==='walk'&&mobile);$('gbar').hidden=$('mini').hidden=m!=='walk';labs.forEach(l=>l.visible=m==='fly');
 if(document.pointerLockElement&&m!=='walk')document.exitPointerLock();
 if(m==='tour')go(idx);if(m==='walk')walkAt(POIS[2].walk);if(m==='fly'){tween=null;syncOrbit()}}
function walkAt(w){tween=null;pos.set(w[0],w[1],w[2]);yaw=w[3];heading=w[3];pitch=0;mode='walk'}
function go(i){idx=(i+POIS.length)%POIS.length;const p=POIS[idx];$('ct').textContent=p.n;$('cx').textContent=p.t;$('step').textContent=(idx+1)+' / '+POIS.length;flyTo(p.cam,p.look)}
function stopAuto(){clearInterval(auto);auto=null;$('auto').textContent='自動播放'}
$('bTour').onclick=()=>setMode('tour');$('bWalk').onclick=()=>setMode('walk');$('bFly').onclick=()=>setMode('fly');
$('prev').onclick=()=>{stopAuto();go(idx-1)};$('next').onclick=()=>{stopAuto();go(idx+1)};
$('auto').onclick=()=>{if(auto)return stopAuto();$('auto').textContent='暫停';auto=setInterval(()=>go(idx+1),9000)};
$('here').onclick=()=>{const w=POIS[idx].walk;setMode('walk');walkAt(w)};

// ---------- walking physics ----------
const PLAT=[[-110,290,112,120],[-110,290,132,140]],OLDP=[[-75,22,19,27],[-75,22,40,47.5]];
const inR=(r,x,z)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3];
function groundAt(x,z,cy){for(const s of STAIRS)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1){const h=(x-s.x0)/(s.x1-s.x0)*s.y1;if(Math.abs(h-cy)<1.6)return h}
 if(cy>8){if(PLAT.some(r=>inR(r,x,z)))return 15.3;return 14.65}
 if(OLDP.some(r=>inR(r,x,z)))return .9;if(x>-164&&x<-156&&z<-50||x>-144&&x<-136&&z<-50)return .4;return 0}
function collide(y){const r=.35;for(const c of COL){if(y+1.6<c.y0||y+.3>c.y1)continue;const nx=Math.max(c.x0,Math.min(pos.x,c.x1)),nz=Math.max(c.z0,Math.min(pos.z,c.z1));let dx=pos.x-nx,dz=pos.z-nz;const d=Math.hypot(dx,dz);
 if(d<r){if(d>1e-6){pos.x=nx+dx/d*r;pos.z=nz+dz/d*r}else{const e=[pos.x-c.x0,c.x1-pos.x,pos.z-c.z0,c.z1-pos.z],m=Math.min(...e);if(m===e[0])pos.x=c.x0-r;else if(m===e[1])pos.x=c.x1+r;else if(m===e[2])pos.z=c.z0-r;else pos.z=c.z1+r}}}}
function walk(dt){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
 if(keys.ArrowLeft)yaw+=1.6*dt;if(keys.ArrowRight)yaw-=1.6*dt;
 const jm=Math.hypot(joy.x,joy.y),run=keys.ShiftLeft||keys.ShiftRight||jm>.95,v=riding?(run?24:15):(run?7.5:4.2),sp=v*dt;
 const mvx=-Math.sin(yaw)*f+Math.cos(yaw)*r,mvz=-Math.cos(yaw)*f-Math.sin(yaw)*r,mv=Math.min(1,Math.hypot(mvx,mvz)),moving=mv>.05;spd=moving?v*mv:0;
 const ox=pos.x,oz=pos.z;pos.x+=mvx*sp;pos.z+=mvz*sp;
 collide(pos.y);if(pos.y>8){pos.z=Math.max(101,Math.min(151,pos.z));pos.x=Math.max(-445,Math.min(555,pos.x))}
 pos.x=Math.max(-515,Math.min(555,pos.x));pos.z=Math.max(-515,Math.min(415,pos.z));
 const g=groundAt(pos.x,pos.z,pos.y);if(g>pos.y+1.0&&!STAIRS.some(s=>pos.x>s.x0&&pos.x<s.x1&&pos.z>s.z0&&pos.z<s.z1)){pos.x=ox;pos.z=oz}else pos.y+=(g-pos.y)*Math.min(1,dt*(g<pos.y-1?4:14));
 updatePlayer(dt,moving,mvx,mvz,spd)}

// ---------- input ----------
const cv=R.domElement;
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Escape'&&mode==='walk')setMode('fly')});addEventListener('keyup',e=>keys[e.code]=false);
cv.addEventListener('click',()=>{if(mode==='walk'&&!mobile&&cv.requestPointerLock){try{const r=cv.requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch(e){}}});
addEventListener('mousemove',e=>{if(mode==='walk'&&document.pointerLockElement===cv){yaw-=e.movementX*.0025;pitch=Math.max(-1.3,Math.min(1.3,pitch-e.movementY*.0025))}});
let drag=null,pinch=null;
function syncOrbit(){const d=new THREE.Vector3();cam.getWorldDirection(d);if(d.y>-.05)d.y=-.05;const t=-cam.position.y/d.y;orbit.tx=cam.position.x+d.x*t;orbit.tz=cam.position.z+d.z*t;orbit.r=Math.max(30,cam.position.distanceTo(V.set(orbit.tx,0,orbit.tz)));orbit.ph=Math.acos(Math.min(1,Math.max(-1,cam.position.y/orbit.r)));orbit.th=Math.atan2(cam.position.x-orbit.tx,cam.position.z-orbit.tz)}
cv.addEventListener('pointerdown',e=>{if(mode==='walk'&&document.pointerLockElement===cv)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId,b:e.button}});
addEventListener('pointerup',e=>{if(drag&&drag.id===e.pointerId)drag=null});
addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId||pinch)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 if(mode==='walk'){yaw-=dx*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-dy*.005));return}
 if(mode==='tour'){setMode('fly')}tween=null;
 if(drag.b===2||e.shiftKey){const s=orbit.r/700;orbit.tx-=(dx*Math.cos(orbit.th)+dy*Math.sin(orbit.th))*s;orbit.tz-=(-dx*Math.sin(orbit.th)+dy*Math.cos(orbit.th))*s}
 else{orbit.th-=dx*.005;orbit.ph=Math.max(.12,Math.min(1.45,orbit.ph-dy*.005))}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('wheel',e=>{if(mode==='fly'){tween=null;orbit.r=Math.max(25,Math.min(1200,orbit.r*(1+e.deltaY*.001)))}},{passive:true});
let pmid=null;
cv.addEventListener('touchstart',e=>{if(e.touches.length===2){drag=null;const[a,b]=e.touches;pinch=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);pmid=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2]}},{passive:true});
cv.addEventListener('touchmove',e=>{if(pinch&&e.touches.length===2&&mode!=='walk'){if(mode==='tour')setMode('fly');tween=null;const[a,b]=e.touches,d=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),m=[(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2];
 orbit.r=Math.max(25,Math.min(1200,orbit.r*pinch/d));const s=orbit.r/700,dx=m[0]-pmid[0],dy=m[1]-pmid[1];orbit.tx-=(dx*Math.cos(orbit.th)+dy*Math.sin(orbit.th))*s;orbit.tz-=(-dx*Math.sin(orbit.th)+dy*Math.cos(orbit.th))*s;pinch=d;pmid=m}},{passive:true});
cv.addEventListener('touchend',e=>{if(e.touches.length<2)pinch=null});
const stick=$('stick'),knob=$('knob');
function js(e){const b=stick.getBoundingClientRect(),t=e.targetTouches[0];let x=(t.clientX-b.left-60)/50,y=(t.clientY-b.top-60)/50;const m=Math.hypot(x,y);if(m>1){x/=m;y/=m}joy={x,y};knob.style.left=40+x*40+'px';knob.style.top=40+y*40+'px';e.preventDefault()}
stick.addEventListener('touchstart',js,{passive:false});stick.addEventListener('touchmove',js,{passive:false});
stick.addEventListener('touchend',()=>{joy={x:0,y:0};knob.style.left=knob.style.top='40px'});
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)});

// ---------- game layer: player character, scooter, pedestrians, minimap, night ----------
let tp=true,riding=false,heading=0,phase=0,spd=0;
const lm=c=>new THREE.MeshLambertMaterial({color:c});
// ---- human geometry (front = -z, feet at y=0) ----
const HG=(()=>{const tor=new THREE.CylinderGeometry(.2,.17,.64,12);tor.scale(1,1,.68);tor.translate(0,1.2,0);const sh=new THREE.SphereGeometry(.205,12,8);sh.scale(1,.42,.66);sh.translate(0,1.5,0);
 const sl=[];for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.075,.07,.2,10);g.translate(s*.24,1.43,0);sl.push(g)}
 const hip=new THREE.CylinderGeometry(.17,.16,.14,12);hip.scale(1,1,.7);hip.translate(0,.9,0);
 const torso=mergeG([vcol(tor,0xffffff),vcol(sh,0xffffff),...sl.map(g=>vcol(g,0xffffff)),vcol(hip,0x5a5a5a)],['position','normal','color']);
 const hd=new THREE.SphereGeometry(.125,16,12);hd.scale(1,1.1,1.05);hd.translate(0,1.74,0);const nk=new THREE.CylinderGeometry(.055,.06,.1,8);nk.translate(0,1.6,0);
 const hr=new THREE.SphereGeometry(.137,16,10,0,Math.PI*2,0,Math.PI*.52);hr.scale(1,1.05,1.05);hr.translate(0,1.755,.012);const hb=new THREE.SphereGeometry(.13,12,8,0,Math.PI,0,Math.PI*.7);hb.rotateY(Math.PI/2);hb.scale(1,1.1,1);hb.translate(0,1.72,.03);
 const nose=new THREE.BoxGeometry(.03,.05,.04);nose.translate(0,1.72,-.135);
 const head=mergeG([vcol(hd,0xffffff),vcol(nk,0xffffff),vcol(nose,0xf0d0c0),vcol(hr,0x141210),vcol(hb,0x141210)],['position','normal','color']);
 const lg=new THREE.CylinderGeometry(.088,.064,.84,10);lg.translate(0,-.43,0);const sho=new THREE.BoxGeometry(.13,.09,.27);sho.translate(0,-.875,-.04);
 const leg=mergeG([vcol(lg,0xffffff),vcol(sho,0x1a1a1a)],['position','normal','color']);
 const ar=new THREE.CylinderGeometry(.052,.045,.56,8);ar.translate(0,-.33,0);const hn=new THREE.SphereGeometry(.055,8,6);hn.translate(0,-.63,0);
 const arm=mergeG([vcol(ar,0xffffff),vcol(hn,0xffffff)],['position','normal','color']);
 const bag=new THREE.BoxGeometry(.3,.38,.14);bag.translate(0,1.25,.2);
 return{torso,head,leg,arm,bag}})();
function makeHuman(shirt,pants,skin=0xe0b48f){const g=new THREE.Group(),legs=[],arms=[],mat=c=>new THREE.MeshLambertMaterial({color:c,vertexColors:true});
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.095,.93,0);p.add(new THREE.Mesh(HG.leg,mat(pants)));g.add(p);legs.push(p)}
 g.add(new THREE.Mesh(HG.torso,mat(shirt)));g.add(new THREE.Mesh(HG.head,mat(skin)));
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.26,1.5,0);p.rotation.z=s*.08;p.add(new THREE.Mesh(HG.arm,mat(skin)));g.add(p);arms.push(p)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return{g,legs,arms}}
const PL=makeHuman(0x2f6fb0,0x30343a);S.add(PL.g);PL.g.visible=false;
const SCOOT=new THREE.Group();{const b=new THREE.Mesh(ST.body,new THREE.MeshPhongMaterial({color:0xc62828,shininess:80}));const d=new THREE.Mesh(ST.det,vmDet);b.castShadow=d.castShadow=true;SCOOT.add(b,d);SCOOT.visible=false;S.add(SCOOT)}

// pedestrians (instanced, 4 parts each)
const NPC=[],PATHS=[[-300,-76,300,-76,0],[-75,-47,185,-47,0],[-37,-90,-37,-500,0],[17,-90,17,-500,0],[-60,-26,40,-30,0],[-50,-40,30,-22,0],[50,75,145,96,0],[52,92,140,78,0],[60,95,135,95,0],[0,116,200,116,15.3],[10,136,210,136,15.3],[-70,-23,28,-23,0],[-300,-48,-80,-48,0],[188,-47,400,-47,0],[-160,-60,-160,-500,.4],[-140,-60,-140,-500,.4],[45,-40,45,50,0],[30,30,180,30,0],[20,210,230,210,0],[100,280,230,280,0],[262,206,390,206,0],[265,316,385,316,0],[415,318,465,318,0],[440,320,440,342,.6],[60,206,60,214,0]];
for(let i=0;i<90;i++){const p=PATHS[i%PATHS.length];NPC.push({p,t:rnd(),dir:rnd()<.5?1:-1,v:(1.1+rnd()*.6)/Math.hypot(p[2]-p[0],p[3]-p[1]),side:(rnd()-.5)*2.2,ph:rnd()*6})}
const NN=NPC.length,hm=()=>new THREE.MeshLambertMaterial({vertexColors:true});
const torsoIM=new THREE.InstancedMesh(HG.torso,hm(),NN),headIM=new THREE.InstancedMesh(HG.head,hm(),NN),legIM=new THREE.InstancedMesh(HG.leg,hm(),NN*2),armIM=new THREE.InstancedMesh(HG.arm,hm(),NN*2),bagIM=new THREE.InstancedMesh(HG.bag,new THREE.MeshLambertMaterial({color:0xffffff}),NN);
const SHIRT=[0xffffff,0xe53935,0x1e88e5,0x43a047,0xfdd835,0x212121,0x8e24aa,0xff7043,0x90a4ae,0xf8bbd0,0xbcaaa4,0x4db6ac],PANTS=[0x263238,0x1a237e,0x3e2723,0x37474f,0xd7ccc8,0x111111,0x5d4037,0x455a64],SKIN=[0xe8c0a0,0xd9a77f,0xc68d64,0xf0cdb0];
NPC.forEach((n,i)=>{n.sc=.93+rnd()*.14;n.bag=rnd()<.35;torsoIM.setColorAt(i,C(pick(SHIRT)));const sk=C(pick(SKIN));headIM.setColorAt(i,sk);armIM.setColorAt(i*2,sk);armIM.setColorAt(i*2+1,sk);const pc=C(pick(PANTS));legIM.setColorAt(i*2,pc);legIM.setColorAt(i*2+1,pc);bagIM.setColorAt(i,C(pick([0x212121,0x5d4037,0x1565c0,0xc62828,0x9e9e9e])))});
const NIMS=[torsoIM,headIM,legIM,armIM,bagIM];NIMS.forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
const _A=new THREE.Matrix4(),_B=new THREE.Matrix4(),_R=new THREE.Matrix4(),_T=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_V=new THREE.Vector3(),_S=new THREE.Vector3(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
function moveNPC(dt){NPC.forEach((n,i)=>{const p=n.p;n.t+=n.dir*n.v*dt;if(n.t>1){n.t=1;n.dir=-1}if(n.t<0){n.t=0;n.dir=1}
 const dx=(p[2]-p[0])*n.dir,dz=(p[3]-p[1])*n.dir,L=Math.hypot(dx,dz)||1,h=Math.atan2(-dx,-dz),ox=-dz/L*n.side,oz=dx/L*n.side;
 const x=p[0]+(p[2]-p[0])*n.t+ox,z=p[1]+(p[3]-p[1])*n.t+oz,y=p[4];n.ph+=dt*6.2;const sw=Math.sin(n.ph)*.5,bob=Math.abs(Math.cos(n.ph))*.03;
 _Q.setFromAxisAngle(UP,h);_A.compose(_V.set(x,y+bob,z),_Q,_S.set(n.sc,n.sc,n.sc));
 torsoIM.setMatrixAt(i,_A);headIM.setMatrixAt(i,_A);bagIM.setMatrixAt(i,n.bag?_A:ZERO);
 for(const[s,k]of[[-1,0],[1,1]]){_B.copy(_A).multiply(_T.makeTranslation(s*.095,.93,0)).multiply(_R.makeRotationX(sw*s));legIM.setMatrixAt(i*2+k,_B);
  _B.copy(_A).multiply(_T.makeTranslation(s*.26,1.5,0)).multiply(_R.makeRotationX(-sw*s*.8));armIM.setMatrixAt(i*2+k,_B)}});
 NIMS.forEach(m=>m.instanceMatrix.needsUpdate=true)}

// minimap (pre-rendered, north = up)
const MM={x0:-520,z0:-420,s:.45},mapC=document.createElement('canvas');mapC.width=Math.round(1080*MM.s);mapC.height=Math.round(840*MM.s);
{const k=mapC.getContext('2d'),X=x=>(x-MM.x0)*MM.s,Z=z=>(z-MM.z0)*MM.s;k.fillStyle='#3a3f44';k.fillRect(0,0,mapC.width,mapC.height);
 k.fillStyle='#8a8f94';XR.forEach(r=>k.fillRect(X(r.a0),Z(r.z-r.w/2),(r.a1-r.a0)*MM.s,r.w*MM.s));ZR.forEach(r=>{if(!r.river)k.fillRect(X(r.x-r.w/2),Z(r.a0),r.w*MM.s,(r.a1-r.a0)*MM.s)});
 k.fillStyle='#4f8fc0';k.fillRect(X(-156),Z(-420),12*MM.s,370*MM.s);k.fillStyle='#6b6f73';k.fillRect(X(-450),Z(100),1010*MM.s,52*MM.s);
 [[-51,31,-15,1,'#b5553e'],[42,153,70,170,'#e9edf0'],[22,108,-114,-80,'#3aa07a'],[-75,48,-50,-19,'#cfcac0'],[-170,-72,62,84,'#a07c55'],[7,243,202,298,'#5e8f4e'],[258,392,214,296,'#ecebe6'],[262,388,318,414,'#d9cbb0'],[414,466,322,400,'#c0532d']].forEach(([a,b,c,d,f])=>{k.fillStyle=f;k.fillRect(X(a),Z(c),(b-a)*MM.s,(d-c)*MM.s)});
 k.fillStyle='#fff';k.font='bold 11px sans-serif';[['舊站',-30,-30],['新站',75,62],['轉運中心',35,-118],['綠川',-185,-200],['台灣大道',-60,-300],['帝國糖廠',30,250],['LaLaport',280,260],['iFG遠雄',280,370],['樂成宮',415,410]].forEach(([t,x,z])=>k.fillText(t,X(x),Z(z)))}
const mini=$('mini'),mk=mini.getContext('2d');
function drawMini(){const W=mini.width,H=mini.height,cx=(pos.x-MM.x0)*MM.s,cz=(pos.z-MM.z0)*MM.s;mk.save();mk.clearRect(0,0,W,H);mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.clip();mk.fillStyle='#2b2f33';mk.fillRect(0,0,W,H);
 mk.translate(W/2,H/2);mk.rotate(yaw);mk.drawImage(mapC,-cx,-cz);mk.restore();
 mk.save();mk.translate(W/2,H/2);mk.rotate(yaw-(tp?heading:yaw));mk.fillStyle='#ffcc33';mk.beginPath();mk.moveTo(0,-9);mk.lineTo(6,7);mk.lineTo(0,3);mk.lineTo(-6,7);mk.closePath();mk.fill();mk.restore();
 mk.strokeStyle='rgba(255,255,255,.8)';mk.lineWidth=3;mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.stroke();mk.fillStyle='#fff';mk.font='bold 12px sans-serif';mk.textAlign='center';const nx=W/2-Math.sin(yaw)*(W/2-12),ny=H/2-Math.cos(yaw)*(W/2-12);mk.fillText('N',nx,ny+4)}

// night mode
T.resN=ctex(1024,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,1024,256);for(let b=0;b<4;b++)if(b!==2){k.fillStyle=['#ffd28a','#fff1c9','#000','#ffc27a'][b];k.fillRect(b*256+40,56,176,128)}});
T.officeN=ctex(256,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,256,256);for(let i=0;i<4;i++)if(rnd()<.7){k.fillStyle='#dfeaff';k.fillRect(i*64+6,6,56,190)}});
const glowTex=ctex(64,64,(k)=>{const g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.3,'rgba(255,210,140,.6)');g.addColorStop(1,'rgba(255,200,120,0)');k.fillStyle=g;k.fillRect(0,0,64,64)});
const glowPts=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(LAMPS.flatMap(l=>[l[0]+Math.sin(l[2])*1.9,7.85,l[1]+Math.cos(l[2])*1.9]),3)),new THREE.PointsMaterial({map:glowTex,size:9,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));glowPts.visible=false;S.add(glowPts);
const DAYBG=S.background,NIGHTBG=ctex(4,256,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#050a18');g.addColorStop(.6,'#142240');g.addColorStop(1,'#2c3550');k.fillStyle=g;k.fillRect(0,0,w,h)});
let night=false;
function setNight(on){night=on;$('bNight').textContent=on?'白天':'夜景';S.background=on?NIGHTBG:DAYBG;S.fog.color.set(on?0x141c2e:0xc9dcea);hemi.intensity=on?.85:2.3;hemi.color.set(on?0x8aa0d0:0xe8f1ff);sun.intensity=on?.35:3.2;sun.color.set(on?0x9fb4ff:0xfff0d6);glowPts.visible=on;
 const em=(m,map,c)=>{m.emissive.set(on?c:0x000000);m.emissiveMap=on?map:null;m.needsUpdate=true};em(MAT.sign,T.sign,0xffffff);em(MAT.shop,T.shop,0xbbbbbb);em(MAT.res,T.resN,0xffffff);em(MAT.office,T.officeN,0xcccccc);
 underM.emissive.set(on?0x555a60:0);em(MAT.fins,T.fins,on?0x556677:0);TXTM.forEach(m=>{m.emissive.set(on?0x999999:0);m.emissiveMap=on?m.map:null;m.needsUpdate=true})}
$('bNight').onclick=()=>setNight(!night);
$('bView').onclick=()=>{tp=!tp;$('bView').textContent=tp?'第一人稱':'第三人稱'};
$('bRide').onclick=()=>{riding=!riding;$('bRide').textContent=riding?'下車':'騎機車';$('bRide').classList.toggle('on',riding)};
function ceilAt(x,z){if(SHOPR.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]))return 3.9;if(x>42.5&&x<152.5&&z>100.3&&z<158&&!OPEN.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]))return 4.7;return 1e9}
function updatePlayer(dt,moving,mvx,mvz,speed){
 if(moving){const th=Math.atan2(-mvx,-mvz);let d=th-heading;d=Math.atan2(Math.sin(d),Math.cos(d));heading+=d*Math.min(1,dt*(riding?4:10))}
 PL.g.visible=tp;SCOOT.visible=tp&&riding;PL.g.position.set(pos.x,pos.y+(riding?.42:0),pos.z);PL.g.rotation.y=heading;SCOOT.position.set(pos.x,pos.y,pos.z);SCOOT.rotation.y=heading;
 if(riding){PL.legs.forEach(l=>l.rotation.x=1.25);PL.arms.forEach(a=>a.rotation.x=1.05)}else{phase+=dt*speed*2.2;const sw=moving?Math.sin(phase)*.65:0;PL.legs[0].rotation.x=sw;PL.legs[1].rotation.x=-sw;PL.arms[0].rotation.x=-sw*.8;PL.arms[1].rotation.x=sw*.8}
 const indoor=pos.y<4&&ceilAt(pos.x,pos.z)<10;
 if(tp){const D=indoor?3.2:riding?7.5:5,cp=Math.max(-.15,Math.min(1.2,.28-pitch)),tx=pos.x,ty=pos.y+1.6,tz=pos.z;cam.position.set(tx+Math.sin(yaw)*Math.cos(cp)*D,ty+Math.sin(cp)*D,tz+Math.cos(yaw)*Math.cos(cp)*D);if(cam.position.y<pos.y+.4)cam.position.y=pos.y+.4;if(pos.y<4){const c=ceilAt(cam.position.x,cam.position.z);if(cam.position.y>c)cam.position.y=c}cam.lookAt(tx,ty,tz)}
 else{cam.position.set(pos.x,pos.y+1.65,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ')}}

// ---------- loop ----------
let last=performance.now();const t0=last;setOrbitCam();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.d),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.position.lerpVectors(tween.fp,tween.tp,e);cam.quaternion.copy(tween.fq).slerp(tween.tq,e);if(k>=1)tween=null}
 else if(mode==='fly')setOrbitCam();
 if(mode==='walk')walk(dt);
 moveTraffic(dt);moveTrains((now-t0)/1000);moveNPC(dt);if(mode==='walk')drawMini();else{PL.g.visible=SCOOT.visible=false}
 const fx=mode==='fly'?orbit.tx:cam.position.x,fz=mode==='fly'?orbit.tz:cam.position.z;sun.target.position.set(fx,0,fz);sun.position.set(fx+SUN.x,SUN.y,fz+SUN.z);
 R.render(S,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

CLERKS.forEach(([x,z,h])=>{const c=makeHuman(pick([0x0a7d3e,0xffffff,0x1d4f9c,0xc62828,0xf2c230]),0x222222);c.g.position.set(x,0,z);c.g.rotation.y=h;S.add(c.g)});
// test hook used by test.mjs
window.__t={tour:i=>{setMode('tour');go(i)},walk:i=>{setMode('walk');walkAt(POIS[i].walk)},night:setNight,setMode,cam,view:(p,l)=>{setMode('shot');tween=null;cam.position.set(...p);cam.lookAt(...l)},get POIS(){return POIS}}
