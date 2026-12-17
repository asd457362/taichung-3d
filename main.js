import * as THREE from 'three'
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js'
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js'
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import ZONE from './zones/station.js'
import EAST from './zones/east.js'
import SHOPS from './zones/shops.js'
const WORLD=await (await fetch('world.json')).json();

const $=id=>document.getElementById(id);
const mobile='ontouchstart' in window;
let QN;try{QN=localStorage.getItem('tc3dQ')}catch(e){}if(!['high','mid','low'].includes(QN))QN=mobile?((navigator.deviceMemory||4)<=3||(navigator.hardwareConcurrency||8)<=4?'low':'mid'):'high';// first visit: phones get mid, low-memory phones low
const QP={high:{pr:2,aa:true,log:true,sh:2048,shEvery:0,cards:true,view:1100,traffic:900,far:3000},mid:{pr:1.25,aa:false,log:false,sh:1024,shEvery:.5,cards:false,view:650,traffic:450,far:1600},low:{pr:1,aa:false,log:false,sh:0,shEvery:0,cards:false,view:420,traffic:300,far:1000}}[QN];
const R=new THREE.WebGLRenderer({antialias:QP.aa,logarithmicDepthBuffer:QP.log,powerPreference:'high-performance'});
let PR=Math.min(devicePixelRatio,QP.pr);R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight);R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1;
R.shadowMap.enabled=QP.sh>0;R.shadowMap.type=THREE.PCFShadowMap;/* r187: PCFSoftShadowMap was folded into PCFShadowMap; softness comes from shadow.radius */if(QP.shEvery)R.shadowMap.autoUpdate=false;

document.body.prepend(R.domElement);$('load').remove();
const S=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,QP.log?0.3:0.6,QP.far);
const ANISO=R.capabilities.getMaxAnisotropy();

// ---------- textures ----------
function ctex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
// golden-hour sky dome (gradient zenith -> horizon, sun glow) + exponential fog
const SKY={dusk:{top:0x1f3d73,mid:0x8d86a8,hor:0xf6a964,gnd:0xd59a76,sun:0xffc27a,glow:1,fog:0xe2a983},
 day:{top:0x4f86c6,mid:0x9fc3e2,hor:0xe1ecf2,gnd:0xc9dcea,sun:0xfff6dc,glow:.25,fog:0xc9dcea},
 night:{top:0x040814,mid:0x0e1a33,hor:0x2a3452,gnd:0x141c2e,sun:0x9fb4ff,glow:0,fog:0x141c2e}};
const skyU={top:{value:new THREE.Color()},mid:{value:new THREE.Color()},hor:{value:new THREE.Color()},gnd:{value:new THREE.Color()},sunC:{value:new THREE.Color()},sunD:{value:new THREE.Vector3(-1,.25,-.05).normalize()},glow:{value:1},rad:{value:500}};
const skyDome=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,depthTest:false,fog:false,
 vertexShader:'uniform float rad;varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position*rad,1.);}',
 fragmentShader:'uniform vec3 top,mid,hor,gnd,sunC,sunD;uniform float glow;varying vec3 vD;void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=h>0.?mix(mix(hor,mid,smoothstep(0.,.18,h)),top,smoothstep(.12,.75,h)):mix(hor,gnd,smoothstep(0.,-.08,h));float s=max(dot(d,sunD),0.);c+=sunC*glow*(pow(s,6.)*.35+pow(s,64.)*.6)+sunC*glow*smoothstep(.9994,.9997,s)*2.;c+=hor*glow*.25*pow(max(1.-abs(h)*6.,0.),2.)*max(dot(normalize(d.xz),normalize(sunD.xz)),0.);gl_FragColor=vec4(c,1.);}'}));
skyDome.renderOrder=-1000;skyDome.frustumCulled=false;S.add(skyDome);
const FOGD={high:.0011,mid:.0016,low:.0022}[QN];S.fog=new THREE.FogExp2(0xe2a983,FOGD);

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
// street-dressing code uses its own generator so adding props never reshuffles the rest of the city
const zr=(()=>{let a=20261215;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})();
// shopfronts: 8 storefront types, 4 m each (convenience store, drink stand, 小吃, pharmacy, shutters closed / half-open, phone shop, scooter shop)
for(let i=0;i<252;i++)rnd(); // keep the city's random sequence identical to the old shopfront texture
T.shop=ctex(2048,512,(k)=>{const W=256,r=zr,box=(x,y,w,h,c)=>{k.fillStyle=c;k.fillRect(x,y,w,h)},hue=()=>`hsl(${Math.floor(r()*360)},60%,${45+r()*20}%)`;
 const glass=(x,lit)=>{const g=k.createLinearGradient(0,70,0,512);g.addColorStop(0,lit[0]);g.addColorStop(1,lit[1]);box(x+6,70,W-12,442,'#d7dade');box(x+12,76,W-24,436,g)};
 const frame=x=>{box(x+12,76,W-24,6,'#c9ccd0');box(x+W/2-3,76,6,436,'#c9ccd0');for(let y=150;y<512;y+=180)box(x+12,y,W-24,3,'rgba(255,255,255,.25)')};
 const shelves=(x,y0,y1,n)=>{for(let y=y0;y<y1;y+=n){box(x+18,y,W-36,4,'#9aa0a6');for(let px=x+20;px<x+W-24;px+=8+r()*10)box(px,y-10-r()*22,6+r()*6,10+r()*22,hue())}};
 const fascia=(x,c,c2)=>{box(x,0,W,62,c);box(x,56,W,8,c2||'rgba(0,0,0,.25)')};
 for(let b=0;b<8;b++){const x=b*W;box(x,0,W,512,'#7d7f82');
  if(b===0){fascia(x,'#ffffff');for(let s=0;s<3;s++)box(x,40+s*7,W,6,['#f47b20','#1f8a4c','#e2231a'][s]);glass(x,['#fffdf5','#f1ece0']);shelves(x,190,470,62);box(x+150,300,60,120,'#3b4f6b');box(x+158,310,44,40,'#9fd3ff');frame(x)}
  else if(b===1){fascia(x,'#ffd400','#0d3b8c');glass(x,['#fff1c4','#c79a5b']);box(x+14,160,W-28,70,'#202a44');for(let i=0;i<10;i++)box(x+22+(i%5)*44,170+Math.floor(i/5)*28,36,6,'#ffd400');box(x+12,330,W-24,180,'#f0e2c4');box(x+12,330,W-24,14,'#9b6b3d');for(let i=0;i<9;i++){const cx=x+28+i*24;box(cx,300,14,30,'rgba(250,240,220,.9)');box(cx,318,14,12,'#7b4a2a')}}
  else if(b===2){fascia(x,'#b71c1c','#ffd54f');box(x+6,70,W-12,442,'#5a3a2a');const g=k.createLinearGradient(0,80,0,512);g.addColorStop(0,'#ffe7b3');g.addColorStop(1,'#b5763d');k.fillStyle=g;k.fillRect(x+12,80,W-24,432);box(x+20,250,90,120,'#cfd4d8');box(x+24,256,82,60,'rgba(255,255,255,.7)');for(let i=0;i<4;i++)box(x+30+i*18,330,12,30,'#e8e1d0');for(let i=0;i<4;i++){const cx=x+130+(i%2)*60,cy=400+Math.floor(i/2)*50;box(cx,cy,44,8,'#e9e4da');box(cx+18,cy+8,8,40,'#8e8e8e');box(cx-6,cy+26,14,24,'#d32f2f');box(cx+36,cy+26,14,24,'#d32f2f')}box(x+12,90,W-24,20,'#c62828')}
  else if(b===3){fascia(x,'#2e7d32');box(x+20,14,30,30,'#ffffff');box(x+30,6,10,46,'#ffffff');box(x+12,24,46,10,'#ffffff');glass(x,['#f7fbf7','#e2eee2']);shelves(x,170,470,52);frame(x)}
  else if(b===4||b===5){const top=b===4?70:300;box(x+6,62,W-12,450,'#8c9196');if(b===5){glass(x,['#fff0cf','#c9a46f']);shelves(x,200,300,50)}for(let y=62;y<top+(b===4?442:0);y+=10)box(x+6,y,W-12,4,'#767b80');if(b===5){for(let y=62;y<top;y+=10)box(x+6,y,W-12,4,'#767b80');box(x+6,top-6,W-12,8,'#4b4f53')}if(b===4){box(x+20,120,80,34,'#ffffff');k.fillStyle='#b71c1c';k.font='bold 22px "Noto Sans TC",sans-serif';k.textAlign='center';k.fillText('店面出租',x+60,145)}}
  else if(b===6){fascia(x,'#283593','#ffb300');glass(x,['#f4f7ff','#d6dcee']);for(let i=0;i<3;i++){box(x+26+i*72,330,56,80,'#e9ecf2');for(let j=0;j<4;j++)box(x+32+i*72+(j%2)*24,290-Math.floor(j/2)*44,18,34,'#20242c')}box(x+20,120,W-40,60,'#1e88e5');frame(x)}
  else{fascia(x,'#1565c0');box(x+6,70,W-12,442,'#3a3c3f');box(x+12,80,W-24,432,'#55585c');for(let i=0;i<3;i++){const cx=x+50+i*70;box(cx-24,420,48,14,'#222');k.fillStyle='#222';k.beginPath();k.arc(cx-20,450,16,0,6.3);k.arc(cx+20,450,16,0,6.3);k.fill();box(cx-20,360,40,60,hue())}for(let i=0;i<14;i++)box(x+20+r()*200,120+r()*120,6,20+r()*30,'#9aa0a6')}
  box(x,0,3,512,'#5f6266');box(x+W-3,0,3,512,'#5f6266')}});
const SB=['#c62828','#1565c0','#2e7d32','#f9a825','#6a1b9a','#ef6c00','#00838f','#fafafa','#ad1457','#283593']; // shop colour palette (also used by the concourse shops)
// sign atlas (2048²): 16 vertical blade signs in the top half, 16 horizontal shop signs (2 × 8) in the bottom half — names, colours and styles from zones/shops.js
T.sign=ctex(2048,2048,(k)=>{k.textAlign='center';k.textBaseline='middle';const F=(s)=>`bold ${s}px "Noto Sans TC",sans-serif`,fit=(t,s,w)=>{k.font=F(s);while(k.measureText(t).width>w&&s>10){s-=2;k.font=F(s)}return s};
 SHOPS.v.forEach((s,i)=>{const x=i*128,W=128,H=1024;k.fillStyle=s.bg;k.fillRect(x,0,W,H);k.strokeStyle=s.neon?s.fg:'#ffffff';k.lineWidth=s.neon?6:5;k.strokeRect(x+7,7,W-14,H-14);
  const ch=[...s.name],st=(H-60)/ch.length,fs=Math.min(92,st*.86);k.font=F(fs);k.fillStyle=s.fg;if(s.neon){k.shadowColor=s.fg;k.shadowBlur=18}ch.forEach((c,j)=>k.fillText(c,x+W/2,34+st*(j+.5)));k.shadowBlur=0});
 SHOPS.h.forEach((s,i)=>{const x=(i%2)*1024,y=1024+Math.floor(i/2)*128,W=1024,H=128;k.fillStyle=s.bg;k.fillRect(x,y,W,H);
  if(s.style==='stripe')s.stripes.forEach((c,j)=>{k.fillStyle=c;k.fillRect(x,y+H-30+j*9,W,8)});
  if(s.style==='band'){k.fillStyle=s.bands[0];k.fillRect(x,y,W,14);k.fillStyle=s.bands[1];k.fillRect(x,y+H-14,W,14)}
  if(s.style==='classic'){k.strokeStyle=s.fg;k.lineWidth=4;k.strokeRect(x+10,y+10,W-20,H-20);k.fillStyle='#c62828';k.fillRect(x+W-110,y+28,72,72);k.fillStyle='#fff3e0';k.font=F(30);k.fillText(s.name[0],x+W-74,y+66)}
  const cl=s.style==='classic',nx=x+(cl?340:W/2-110),fs=fit(s.name,82,cl?520:560);k.fillStyle=s.fg;if(s.style==='neon'){k.shadowColor=s.fg;k.shadowBlur=22}k.font=F(fs);k.fillText(s.name,nx,y+62);k.shadowBlur=0;
  if(s.sub){k.font=F(fit(s.sub,34,cl?240:300));k.fillStyle=s.style==='neon'?'#ffffff':s.fg;k.globalAlpha=.85;k.fillText(s.sub,x+(cl?W-264:W-170),y+66);k.globalAlpha=1}
  if(s.style!=='classic'){k.fillStyle=s.fg;k.globalAlpha=.9;k.beginPath();k.arc(x+70,y+62,38,0,6.3);k.fill();k.globalAlpha=1;k.fillStyle=s.bg;k.font=F(40);k.fillText([...s.name][0],x+70,y+64)}})});
T.asph=ctex(256,256,(k)=>{k.fillStyle='#45484c';k.fillRect(0,0,256,256);for(let i=0;i<3000;i++){const v=50+rnd()*40;k.fillStyle=`rgb(${v},${v},${v+3})`;k.fillRect(rnd()*256,rnd()*256,2,2)}});
T.side=ctex(256,256,(k)=>{k.fillStyle='#cfc6bc';k.fillRect(0,0,256,256);for(let r=0;r<16;r++)for(let c=-1;c<9;c++){const l=34+rnd()*10;k.fillStyle=`hsl(${8+rnd()*8},${42+rnd()*14}%,${l}%)`;k.fillRect(c*32+(r%2)*16+1.5,r*16+1.5,29,13)}for(let i=0;i<500;i++){k.fillStyle=`rgba(0,0,0,${rnd()*.08})`;k.fillRect(rnd()*256,rnd()*256,3,3)}});
T.yard=ctex(256,256,(k)=>{k.fillStyle='#8f8c85';k.fillRect(0,0,256,256);for(let i=0;i<4000;i++){const v=110+rnd()*50;k.fillStyle=`rgba(${v},${v-3},${v-8},.5)`;k.fillRect(rnd()*256,rnd()*256,2,2)}k.strokeStyle='rgba(0,0,0,.12)';k.beginPath();k.moveTo(0,0);k.lineTo(256,0);k.moveTo(0,0);k.lineTo(0,256);k.stroke()});
T.gravel=ctex(256,256,(k)=>{k.fillStyle='#7d7770';k.fillRect(0,0,256,256);for(let i=0;i<6000;i++){const v=80+rnd()*90;k.fillStyle=`rgb(${v},${v-6},${v-12})`;k.beginPath();k.arc(rnd()*256,rnd()*256,1+rnd()*2,0,6.28);k.fill()}});
T.floor=ctex(256,256,(k)=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){const g=k.createLinearGradient(x*128,y*128,x*128+128,y*128+128);g.addColorStop(0,'#e9e5dc');g.addColorStop(1,'#dcd6ca');k.fillStyle=g;k.fillRect(x*128,y*128,128,128);for(let i=0;i<60;i++){k.fillStyle=`rgba(120,110,95,${rnd()*.12})`;k.fillRect(x*128+rnd()*128,y*128+rnd()*128,rnd()*14,1)}}k.strokeStyle='#c5bdb0';k.lineWidth=2;k.strokeRect(1,1,254,254);k.beginPath();k.moveTo(128,0);k.lineTo(128,256);k.moveTo(0,128);k.lineTo(256,128);k.stroke()});
T.plaza=ctex(256,256,(k)=>{k.fillStyle='#d8d5ce';k.fillRect(0,0,256,256);for(let i=0;i<900;i++){k.fillStyle=`rgba(0,0,0,${rnd()*.06})`;k.fillRect(rnd()*256,rnd()*256,3,3)}k.strokeStyle='rgba(0,0,0,.18)';k.lineWidth=2;for(let i=0;i<=256;i+=128){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.moveTo(0,i);k.lineTo(256,i);k.stroke()}});
T.grass=ctex(128,128,(k)=>{k.fillStyle='#6f8f4f';k.fillRect(0,0,128,128);for(let i=0;i<1500;i++){k.fillStyle=`hsl(${80+rnd()*30},40%,${28+rnd()*18}%)`;k.fillRect(rnd()*128,rnd()*128,2,2)}});
T.glass=ctex(256,256,(k)=>{k.fillStyle='rgba(170,205,225,.32)';k.fillRect(0,0,256,256);k.fillStyle='rgba(245,245,245,1)';k.fillRect(0,0,256,6);k.fillRect(0,0,6,256);k.fillRect(0,125,256,4)},true);
T.roofgrid=ctex(256,256,(k)=>{k.fillStyle='#f3f3f1';k.fillRect(0,0,256,256);k.fillStyle='#9fb7c6';k.fillRect(96,0,64,256);k.strokeStyle='#cfd3d6';k.lineWidth=3;for(let i=0;i<=256;i+=32){k.beginPath();k.moveTo(i,0);k.lineTo(i,256);k.stroke()}k.beginPath();k.moveTo(0,128);k.lineTo(256,128);k.stroke()});
T.plaza2=ctex(512,512,(k)=>{k.fillStyle='#dedbd4';k.fillRect(0,0,512,512);k.strokeStyle='rgba(0,0,0,.025)';for(let i=0;i<512;i+=16){k.beginPath();k.moveTo(i,0);k.lineTo(i,512);k.moveTo(0,i);k.lineTo(512,i);k.stroke()}k.save();k.translate(256,256);k.rotate(-.5);k.fillStyle='#a9aaa6';k.fillRect(-400,-14,800,28);k.fillStyle='#cfcdc6';k.fillRect(-400,120,800,16);k.fillRect(-400,-150,800,10);k.restore()});
T.pave=ctex(512,512,(k)=>{k.fillStyle='#8d8a85';k.fillRect(0,0,512,512);for(let r=0;r<16;r++)for(let c=0;c<16;c++){const l=58+zr()*9,h=30+zr()*20;k.fillStyle=`hsl(${h},${4+zr()*5}%,${l}%)`;k.fillRect(c*32+1,r*32+1,30,30);for(let i=0;i<14;i++){k.fillStyle=`rgba(0,0,0,${zr()*.08})`;k.fillRect(c*32+1+zr()*28,r*32+1+zr()*28,2,2)}}for(let i=0;i<40;i++){k.fillStyle=`rgba(40,35,30,${.04+zr()*.05})`;k.beginPath();k.arc(zr()*512,zr()*512,8+zr()*30,0,6.29);k.fill()}});
T.train=ctex(512,128,(k)=>{k.fillStyle='#f4f5f6';k.fillRect(0,0,512,128);k.fillStyle='#22303c';for(let i=0;i<6;i++)if(i!==2)k.fillRect(30+i*80,30,60,32);k.fillStyle='#1d4f9c';k.fillRect(0,74,512,14);k.fillStyle='#f2b705';k.fillRect(0,90,512,4);k.fillStyle='#c9ced2';k.fillRect(190,24,50,96);k.fillStyle='#22303c';k.fillRect(196,32,38,30);k.fillStyle='#7a8086';k.fillRect(0,118,512,10)});

// ---------- merged geometry builder ----------
const G={},TILE={roof:[8,8],fac:[1,1],water:[8,8],lit:[1,1],floor:[2.4,2.4],yard:[6,6],gravel:[4,4],plaza2:[36,36],pave:[4.8,4.8],fins:[4,3.6],res:[12,3.3],wall:[2,2],office:[4,3.6],brick:[1.5,1.5],plain:[1,1],asph:[8,8],side:[2,2],plaza:[4,4],grass:[6,6],glass:[3,3],roofgrid:[8,8],shop:[1,1],sign:[1,1]};
const GT=600;// merged-geometry tile size (m): bigger tiles = fewer draw calls
const gr=(n,p)=>{const k=n+'|'+(p?Math.floor(p[0]/GT)+','+Math.floor(p[2]/GT):'x');return G[k]||(G[k]={nm:n,p:[],n:[],u:[],c:[],i:[]})};
function nrm(a,b,d){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;return[x/l,y/l,z/l]}
let XF=null,YB=0;// YB: floor base height for the storey being built (new station 2F = L2)
const xfP=p=>XF?[XF.tx+((p[0]-XF.ox)*XF.c-(p[2]-XF.oz)*XF.s)*XF.k,p[1]*XF.k+YB,XF.tz+((p[0]-XF.ox)*XF.s+(p[2]-XF.oz)*XF.c)*XF.k]:p;
function beginXF(x){XF=x;S.add=function(...o){const g=new THREE.Group();g.position.set(x.tx,YB,x.tz);g.rotation.y=-Math.atan2(x.s,x.c);g.scale.setScalar(x.k);const inner=new THREE.Group();inner.position.set(-x.ox,0,-x.oz);inner.add(...o);g.add(inner);THREE.Object3D.prototype.add.call(S,g);return S}}
function endXF(){XF=null;delete S.add}
function triW(n,a,b,c,col){a=xfP(a);b=xfP(b);c=xfP(c);const g=gr(n,a),o=g.p.length/3,t=TILE[n]||[1,1];let nm=nrm(a,b,c);if(nm[1]<0){[b,c]=[c,b];nm=nrm(a,b,c)}for(const v of[a,b,c]){g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r,col.g,col.b);g.u.push(v[0]/t[0],v[2]/t[1])}g.i.push(o,o+1,o+2)}
function quad(n,a,b,c,d,uv,col){const tr=d===c;a=xfP(a);b=xfP(b);c=xfP(c);d=tr?c:xfP(d);const g=gr(n,a),o=g.p.length/3,nm=nrm(a,b,(tr?c:d));for(const v of[a,b,c,d]){g.p.push(v[0],v[1],v[2]);g.n.push(nm[0],nm[1],nm[2]);g.c.push(col.r,col.g,col.b)}const[u0,v0,u1,v1]=uv;g.u.push(u0,v0,u1,v0,u1,v1,u0,v1);g.i.push(o,o+1,o+2,o,o+2,o+3)}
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
// oriented walkable regions (floors/stairs in a rotated frame) and oriented colliders: frame {cx,cz,ax,az} = origin + unit axis; t along ax, o along (-az,ax)
const WALK=[],OCOL=[];const fLoc=(f,x,z)=>{const dx=x-f.cx,dz=z-f.cz;return[dx*f.ax+dz*f.az,-dx*f.az+dz*f.ax]};
const walkFloor=(f,t0,t1,o0,o1,y,holes,ceil)=>WALK.push({...f,t0,t1,o0,o1,y,holes,ceil}),walkStair=(f,t0,t1,o0,o1,y0,y1)=>WALK.push({...f,t0,t1,o0,o1,y0,y1,stair:true}),ocol=(f,t0,t1,o0,o1,y0,y1)=>OCOL.push({...f,t0,t1,o0,o1,y0,y1});
const COL=[];const col=(x0,x1,z0,z1,y0=0,y1=60)=>{if(XF){y0+=YB;y1+=YB;const q=[[x0,0,z0],[x1,0,z0],[x0,0,z1],[x1,0,z1]].map(xfP);x0=Math.min(...q.map(p=>p[0]));x1=Math.max(...q.map(p=>p[0]));z0=Math.min(...q.map(p=>p[2]));z1=Math.max(...q.map(p=>p[2]))}COL.push({x0,x1,z0,z1,y0,y1})};
const TREES=[],LAMPS=[],PARK=[],PCAR=[],DASH=[],ZEBRA=[],STRUT=[],BUS=[];
const RES=[[15,113,-118,-74],[7,243,202,298],[258,392,202,298],[258,392,312,420],[407,473,312,420],[-206,-176,-160,-134],[-126,-100,-160,-138]];
const hitRes=(a,b,c,d)=>RES.some(r=>a<r[1]&&b>r[0]&&c<r[3]&&d>r[2]);

const BCOL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8];
const OPP={nz:'pz',pz:'nz',nx:'px',px:'nx'};
function L(dir,R,a0,a1,b0,b1){if(dir==='nz')return[R.x0+a0,R.x0+a1,R.z0+b0,R.z0+b1];if(dir==='pz')return[R.x0+a0,R.x0+a1,R.z1-b1,R.z1-b0];if(dir==='nx')return[R.x0+b0,R.x0+b1,R.z0+a0,R.z0+a1];return[R.x1-b1,R.x1-b0,R.z0+a0,R.z0+a1]}
const along=d=>d==='nz'||d==='pz';
function textPlane(txt,w,h,bg,fg,x,y,z,ry,font=1){const c=document.createElement('canvas');c.width=Math.min(4096,Math.round(220*w/h));c.height=Math.round(c.width*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);k.fillStyle=fg;k.font=`bold ${Math.round(c.height*.62*font)}px "Noto Sans TC",sans-serif`;k.textAlign='center';k.textBaseline='middle';k.fillText(txt,c.width/2,c.height*.54);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const mt=new THREE.MeshLambertMaterial({map:t});TXTM.push(mt);const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mt);m.position.set(x,y,z);m.rotation.y=ry;S.add(m);return m}
// ---------- real map (OpenStreetMap © contributors, ODbL) ----------
const ROADY={primary:.09,trunk:.09,secondary:.085,tertiary:.08,unclassified:.075,residential:.075,living_street:.075,service:.07,pedestrian:.06,footway:.055,path:.055,cycleway:.055};
const CARROAD=new Set(['trunk','primary','secondary','tertiary','unclassified','residential','living_street']);
const segLen=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L};
function ribbon(p,w,y,g,col=WHITE,off=0){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz);if(L<.05)continue;const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,e=Math.min(w/2,L*.5)*(off?0:1);
 const ax=x0-ux*e+nx*(off+w/2),az=z0-uz*e+nz*(off+w/2),bx=x0-ux*e+nx*(off-w/2),bz=z0-uz*e+nz*(off-w/2),cx=x1+ux*e+nx*(off-w/2),cz=z1+uz*e+nz*(off-w/2),dx2=x1+ux*e+nx*(off+w/2),dz2=z1+uz*e+nz*(off+w/2);
 triW(g,[ax,y,az],[bx,y,bz],[cx,y,cz],col);triW(g,[ax,y,az],[cx,y,cz],[dx2,y,dz2],col)}}
function fillPoly(poly,y,g,col=WHITE){if(poly.length<3)return;const v=poly.map(p=>new THREE.Vector2(p[0],p[1]));let tris;try{tris=THREE.ShapeUtils.triangulateShape(v,[])}catch(e){return}tris.forEach(t=>triW(g,[poly[t[0]][0],y,poly[t[0]][1]],[poly[t[1]][0],y,poly[t[1]][1]],[poly[t[2]][0],y,poly[t[2]][1]],col))}
const inPoly=(x,z,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const[xi,zi]=poly[i],[xj,zj]=poly[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c}return c};
const cen=p=>[p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length];
const pArea=p=>{let a=0;for(let i=0,j=p.length-1;i<p.length;j=i++)a+=(p[j][0]*p[i][1]-p[i][0]*p[j][1]);return a/2};
// areas skipped because they are modelled by hand (station complex, old station + plaza)
const HAND=[[90,212,-22,78],[-560,705,13,75],[-66,60,-44,10]];
const inHand=(x,z)=>HAND.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]);
// ground layers
WORLD.railarea.forEach(p=>fillPoly(p,.03,'gravel'));
WORLD.plazas.forEach(p=>fillPoly(p,.08,'plaza'));
WORLD.parks.forEach(p=>{fillPoly(p,.1,'grass');const a=Math.abs(pArea(p)),n=Math.min(60,Math.floor(a/220));let xs=p.map(q=>q[0]),zs=p.map(q=>q[1]),mnx=Math.min(...xs),mxx=Math.max(...xs),mnz=Math.min(...zs),mxz=Math.max(...zs);for(let i=0,t=0;i<n&&t<n*6;t++){const x=mnx+rnd()*(mxx-mnx),z=mnz+rnd()*(mxz-mnz);if(inPoly(x,z,p)){TREES.push([x,z,.9+rnd()*.5]);i++}}});
// water
const waterM=new THREE.MeshPhongMaterial({color:0x3f7f86,shininess:90,specular:0x99bbcc});
{const W=G;const tmp={};WORLD.waterways.forEach(w=>{if(w.c)return;if(w.n==='旱溪'){const H=w.w/2+2;ribbon(w.p,2*H,.03,'grass',C(0x9fae7a));ribbon(w.p,w.w*.62,.035,'gravel',C(0xc9c2ad));ribbon(w.p,w.w*.38,.05,'plain',C(0x687e72));ribbon(w.p,w.w*.38+1,.045,'plain',C(0x7d8a70));
   for(const sd of[-1,1]){ribbon(w.p,3.2,.04,'plain',C(0x8e8d83),sd*(H+1.6));ribbon(w.p,.12,.95,'plain',C(0x777d7d),sd*(H+3.3));ribbon(w.p,.25,.3,'plain',C(0x8e8d83),sd*(H+3.3));ribbon(w.p,2.8,.06,'plain',C(0x9a5b4a),sd*(H+5.2));
    for(let i=1;i<w.p.length;i++){const a=w.p[i-1],b=w.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<1)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;for(let s2=0;s2<L;s2+=3){const t=s2/L,x=a[0]+(b[0]-a[0])*t+nx*sd*(H+3.3),z=a[1]+(b[1]-a[1])*t+nz*sd*(H+3.3);box(x-.05,x+.05,0,1.1,z-.05,z+.05,C(0x777d7d),'plain')}for(let s2=6;s2<L;s2+=13){const t=s2/L;TREES.push([a[0]+(b[0]-a[0])*t+nx*sd*(H+8),a[1]+(b[1]-a[1])*t+nz*sd*(H+8),.9])}}}return}
  ribbon(w.p,w.w,.04,'water');ribbon(w.p,1.2,.25,'plain',C(0x9a958a),w.w/2+.6);ribbon(w.p,1.2,.25,'plain',C(0x9a958a),-w.w/2-.6);ribbon(w.p,w.w+5,.02,'grass',WHITE)});
 const HANR=(WORLD.waterways.find(w=>w.n==='旱溪')||{p:[]}).p;WORLD.water.forEach(p=>{if(inPoly(600,200,p))return;if(HANR.filter(q=>inPoly(q[0],q[1],p)).length>3){fillPoly(p,.02,'grass',C(0x8f9e6a));return}fillPoly(p,.18,'water');ribbon([...p,p[0]],1,.22,'plain',C(0xcfc8b8))})}
// roads: real widths, junction-aware markings, raised curbs, medians (分隔島), crosswalks, scooter boxes
const RD=[],MAJOR=new Set(['primary','trunk','secondary','tertiary']);
const MKTP=(WORLD.buildings.find(b=>b.n==='臺中市公有建國零售市場')||{p:null}).p;
WORLD.roads.forEach(r=>{if(MKTP&&r.t==='service'&&r.p.filter(p=>inPoly(p[0],p[1],MKTP)).length*2>=r.p.length)return;// 建國市場 interior aisles are built with the market
 if(r.t==='footway'||r.t==='path'||r.t==='cycleway'){ribbon(r.p,r.w,ROADY[r.t],'side');return}
 if(r.t==='pedestrian'){ribbon(r.p,r.w,ROADY[r.t],'plaza');return}
 const ln=parseInt(r.l);if(ln&&CARROAD.has(r.t))r.w=Math.max(r.w*.6,ln*3.3+1.2);RD.push(r)});
// junctions = points shared by two or more drivable ways
const JN=new Map(),jk=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
RD.forEach(r=>{const seen=new Set();r.p.forEach(p=>{const k=jk(p);if(seen.has(k))return;seen.add(k);const j=JN.get(k)||{n:0,w:0,p,ways:[]};j.n++;j.w=Math.max(j.w,r.w);j.ways.push(r);JN.set(k,j)})});
const jR=p=>{const j=JN.get(jk(p));return j&&j.n>=2?j.w/2+2.5:0};
// split a path into pieces that stop short of junctions
function trimmed(p){const out=[];let cur=[];for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.1)continue;const ra=jR(a),rb=jR(b),ta=Math.min(1,ra/L),tb=Math.max(0,1-rb/L);
 if(ra>0&&cur.length){out.push(cur);cur=[]}if(ta<tb){const A=[a[0]+(b[0]-a[0])*ta,a[1]+(b[1]-a[1])*ta],B=[a[0]+(b[0]-a[0])*tb,a[1]+(b[1]-a[1])*tb];if(!cur.length)cur.push(A);cur.push(B)}if(rb>0&&cur.length){out.push(cur);cur=[]}}
 if(cur.length>1)out.push(cur);return out.filter(q=>q.length>1)}
function wall(p,off,y0,y1,col){for(let i=1;i<p.length;i++){const[x0,z0]=p[i-1],[x1,z1]=p[i],L=Math.hypot(x1-x0,z1-z0);if(L<.05)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;quad('plain',[x0+nx*off,y0,z0+nz*off],[x1+nx*off,y0,z1+nz*off],[x1+nx*off,y1,z1+nz*off],[x0+nx*off,y1,z0+nz*off],[0,0,1,1],col)}}
// dual carriageways: find the opposite one-way of the same street and the gap between them
const ONE=RD.filter(r=>r.o&&r.n&&CARROAD.has(r.t));
function partner(r,x,z){let best=null;ONE.forEach(q=>{if(q===r||q.n!==r.n)return;for(let i=1;i<q.p.length;i++){const a=q.p[i-1],b=q.p[i],dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1;let t=((x-a[0])*dx+(z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const px=a[0]+dx*t,pz=a[1]+dz*t,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,px,pz,w:q.w}}});return best}
const CURB=C(0xcfccc4),CURBW=C(0xb3afa6),MEDTREE=[],MANH=[];
RD.forEach(r=>{const y=ROADY[r.t]||.07,major=MAJOR.has(r.t),wide=r.w>=14&&!r.o&&['primary','trunk'].includes(r.t);
 ribbon(r.p,r.w,y,'asph');
 for(const q of trimmed(r.p)){
  // per-segment median side (+1 right / -1 left) and gap for dual carriageways
  for(let i=1;i<q.length;i++){const a=q[i-1],b=q[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L,mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,seg=[a,b];
   let med=0,gap=0;if(r.o&&r.n){const P=partner(r,mx,mz);if(P){const g=P.d-r.w/2-P.w/2;if(g>.8&&g<40){gap=g;med=((P.px-mx)*nx+(P.pz-mz)*nz)>0?1:-1}}}
   const pcol=['primary','trunk'].includes(r.t)?C(0xc8302a):C(0xe9b72a),kerb=(sd)=>{ribbon(seg,3.2,.16,'side',WHITE,sd*(r.w/2+1.6));ribbon(seg,.35,.17,'plain',CURB,sd*(r.w/2+.17));wall(seg,sd*r.w/2,0,.16,pcol);ribbon(seg,.13,.113,'plain',pcol,sd*(r.w/2-.12));if(rnd()<.35)MANH.push([mx+nx*sd*(r.w/2-1.6),mz+nz*sd*(r.w/2-1.6)])};
   if(major){for(const sd of[-1,1])if(sd!==med)kerb(sd)}
   if(med){const o=med*(r.w/2+gap/4),wM=gap/2;ribbon(seg,wM,.26,'grass',WHITE,o);ribbon(seg,.35,.27,'plain',CURB,med*(r.w/2+.17));wall(seg,med*r.w/2,0,.26,CURBW);
    if(gap>=2.5){const c=med*(r.w/2+gap/2),ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,ph=ux>0?6:12;for(let s=ph;s<L-2;s+=24){const x=a[0]+ux*s+nx*c,z=a[1]+uz*s+nz*c;MEDTREE.push([x,z,gap>=5?1.1:.8])}
     if(ux>0)for(let s=18;s<L-2;s+=36)LAMPS.push([a[0]+ux*s+nx*c,a[1]+uz*s+nz*c,Math.atan2(nx,nz)],[a[0]+ux*s+nx*c,a[1]+uz*s+nz*c,Math.atan2(-nx,-nz)])}}
   if(wide){{const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L;for(let s2=8;s2<L-4;s2+=16)MEDTREE.push([a[0]+ux*s2,a[1]+uz*s2,.75])}ribbon(seg,2.2,.3,'plain',CURB);wall(seg,1.1,0,.3,CURBW);wall(seg,-1.1,0,.3,CURBW);ribbon(seg,1.6,.75,'grass',C(0x6e8f4f));wall(seg,.8,.3,.75,C(0x58763f));wall(seg,-.8,.3,.75,C(0x58763f))}
   else if(['primary','trunk','secondary'].includes(r.t)&&!r.o){ribbon(seg,.14,.115,'plain',C(0xf2c230),.18);ribbon(seg,.14,.115,'plain',C(0xf2c230),-.18)}
   if(major){ribbon(seg,.15,.112,'plain',C(0xeeeeee),r.w/2-.5);ribbon(seg,.15,.112,'plain',C(0xeeeeee),-r.w/2+.5)}
   // lane dashes from the lane count
   const lanes=Math.max(1,Math.round((r.w-1.2)/3.3)),per=r.o?lanes:Math.max(1,Math.floor(lanes/2));
   if(r.w>=9){const a2=Math.atan2(b[0]-a[0],b[1]-a[1]),offs=[];if(r.o){for(let k=1;k<lanes;k++)offs.push(-r.w/2+.6+k*(r.w-1.2)/lanes)}else{const hw=wide?(r.w/2-1.1):r.w/2;for(let k=1;k<per;k++){const o=(wide?1.1:0)+k*(hw-.6)/per;offs.push(o,-o)}}
    for(let s=2;s<L-2;s+=8){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;offs.forEach(o=>DASH.push([x+nx*o,z+nz*o,.15,3,a2,0]))}}}}});
// crosswalks, stop lines and scooter waiting boxes at junctions
JN.forEach(j=>{if(j.n<2)return;const R=j.w/2+2.5;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));if(i<0)return;for(const k of[i-1,i+1]){const q=r.p[k];if(!q)continue;const dx=q[0]-j.p[0],dz=q[1]-j.p[1],L=Math.hypot(dx,dz);if(L<R+4)continue;const ux=dx/L,uz=dz/L,nx=-uz,nz=ux,a=Math.atan2(ux,uz),cx=j.p[0]+ux*(R+1.2),cz=j.p[1]+uz*(R+1.2);
 if(inHand(cx,cz))continue;for(let o=-r.w/2+.7;o<=r.w/2-.6;o+=1.1)ZEBRA.push([cx+nx*o,cz+nz*o,.55,3,a]);
 // stop line on the approaching (right-hand) half, 1 m behind the crosswalk
 const sx=j.p[0]+ux*(R+3.4),sz=j.p[1]+uz*(R+3.4),half=r.o?r.w-1:r.w/2-.6,side=r.o?0:-r.w/4;DASH.push([sx+nx*side,sz+nz*side,half,.4,a,0]);
 if(MAJOR.has(r.t)&&r.w>=12){const bx=j.p[0]+ux*(R+5.6),bz=j.p[1]+uz*(R+5.6),o=r.o?0:-r.w/4,w2=r.o?r.w/2-1:r.w/4-.6;for(const s2 of[-1,1])DASH.push([bx+nx*(o+s2*w2),bz+nz*(o+s2*w2),.15,3,a,0]);for(const t2 of[-1.5,1.5])DASH.push([bx+ux*t2+nx*o,bz+uz*t2+nz*o,w2*2,.15,a,0])}}})});
// rails at grade / viaducts beyond the hand-made deck
WORLD.rails.forEach(r=>{const el=+r.l>0||r.b;for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];const mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inHand(mid[0],mid[1]))continue;
 if(el){ribbon([a,b],6,14.4,'plain',C(0xbdb8ae));ribbon([a,b],3,14.6,'gravel');const L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=0;s<L;s+=28){const t=s/L,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;box(x-.9,x+.9,0,14.4,z-.9,z+.9,C(0xbdb8ae),'plain');col(x-.9,x+.9,z-.9,z+.9,0,14)}}
 else{ribbon([a,b],3,.12,'gravel');ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),.72);ribbon([a,b],.12,.3,'plain',C(0x9aa0a6),-.72)}}});
// street index used to find facades that face a road
const RSEG=new Map(),rkey=(x,z)=>Math.floor(x/30)+','+Math.floor(z/30),WTANK=[],ACU=[];
RD.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],seg={a,b,w:r.w},L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/15);const ks=new Set();for(let k=0;k<=n;k++)ks.add(rkey(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n));ks.forEach(k=>{if(!RSEG.has(k))RSEG.set(k,[]);RSEG.get(k).push(seg)})}});
function roadFacing(e){const mx=e.mx+e.nx,mz=e.mz+e.nz;for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){const L=RSEG.get((Math.floor(mx/30)+dx)+','+(Math.floor(mz/30)+dz));if(!L)continue;for(const s2 of L){const ex=s2.b[0]-s2.a[0],ez=s2.b[1]-s2.a[1],l2=ex*ex+ez*ez||1;let t=((mx-s2.a[0])*ex+(mz-s2.a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));const qx=s2.a[0]+ex*t,qz=s2.a[1]+ez*t,d=Math.hypot(qx-mx,qz-mz);if(d<s2.w/2+6&&(qx-e.mx)*e.nx+(qz-e.mz)*e.nz>0)return true}}return false}
// buildings
let PLATF=null,TRANSFER=null,TRF2=null,TRCOLS=[],BAKECTL=null;const BLD=[],BGRID=new Map(),gkey=(x,z)=>Math.floor(x/25)+','+Math.floor(z/25);
const BPAL=[0xf1ede4,0xe6dccb,0xd9d9d6,0xe8d4cc,0xcfd8cf,0xc9b6a0,0xdfe3e8,0xbfae99,0xe3d7c1,0xd4c7b8,0xeae3d2,0xc8ccd0];
function wallQuads(p,y0,y1,g,col,uvf){const[cx,cz]=cen(p);for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.2)continue;quadOut(g,[[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[cx,(y0+y1)/2,cz],uvf(L,i),col)}}
function edgeOut(p,i){const[cx,cz]=cen(p),a=p[i],b=p[(i+1)%p.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=-(b[1]-a[1])/L,nz=(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if((mx-cx)*nx+(mz-cz)*nz<0){nx=-nx;nz=-nz}return{a,b,L,nx,nz,mx,mz,ry:Math.atan2(nx,nz)}}
const longest=p=>{let bi=0,bl=0;for(let i=0;i<p.length;i++){const L=Math.hypot(p[(i+1)%p.length][0]-p[i][0],p[(i+1)%p.length][1]-p[i][1]);if(L>bl){bl=L;bi=i}}return bi};
const MALLSIGN={};
const TRP0=(WORLD.buildings.find(b=>b.k==='transfer')||{}).p;// OSM shophouses overlapping the transfer centre footprint sit inside its bus hall — drop them
const inTRP=(p,cx,cz)=>TRP0&&[[cx,cz],...p].some(([x,z])=>inPoly(x,z,TRP0));
WORLD.buildings.forEach(b=>{let p=b.p;const[cx,cz]=cen(p);if(inHand(cx,cz)||(b.k!=='transfer'&&inTRP(p,cx,cz))||b.n==='精武火車站'||b.n==='舊臺中後站'||b.n==='大魯閣新時代'||b.n==='臺中市公有建國零售市場'||b.n==='天幕空橋'||b.k==='brick'||(b.k==='mall'&&(b.n==='北館'||b.n==='南館')))return;const A=Math.abs(pArea(p));
 let H=3.6+(b.lv-1)*3.3;const col0=C(pick(BPAL)).offsetHSL(0,0,(rnd()-.5)*.05),roofC=C(0x9b9893),sty=b.lv>=8?pick([1,3,3,1,2,3]):pick([0,0,2,1,0,2,3]),ftint=col0.clone().lerp(WHITE,.6),fuv=(L,v0,v1)=>[sty*100,v0,sty*100+L/12,v1];
 if(b.k==='warehouse'){H=6.5;wallQuads(p,0,H,'wall',C(0xd8cfbf),L=>[0,0,L/2,H/2]);fillPoly(p,H,'plain',C(0x5f5a55))}
 else if(b.k==='mall'){H=Math.max(18,b.lv*4.2);wallQuads(p,0,6,'shop',WHITE,L=>[0,0,L/16,1]);wallQuads(p,6,H,'office',C(b.n?0xe4d8c4:0xf2f0eb),L=>[0,6/3.6,L/4,H/3.6]);fillPoly(p,H,'plain',C(0xb0b3b6));const i=longest(p);(MALLSIGN[b.n||'lala']=MALLSIGN[b.n||'lala']||[]).push({e:edgeOut(p,i),H,A})}
 else if(b.k==='transfer'){TRANSFER=p;return}
 else if(b.k==='temple'){H=7;wallQuads(p,0,H,'plain',C(0xa3261f),L=>[0,0,1,1]);fillPoly(p,H,'plain',C(0xc46a2c))}
 else if(b.k==='brick'){H=11;wallQuads(p,0,H,'brick',WHITE,L=>[0,0,L/1.5,H/1.5]);fillPoly(p,H,'plain',C(0x9c4a30));MALLSIGN['宮原眼科']=[{e:edgeOut(p,longest(p)),H,A}]}
 else{const FH=3.2,big=b.lv>=10&&A>800;H=Math.max(FH*2,b.h||b.lv*FH);
  const fronts=new Set();for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L>=3&&roadFacing(e))fronts.add(i)}
  const arc=!big&&fronts.size>0,D=2.6,ctr=cen(p),colC=col0.clone().offsetHSL(0,0,-.05),shift=p.map(()=>[0,0]);
  for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L<.2)continue;const a=e.a,bb2=e.b;
   if(arc&&fronts.has(i)){const ax=a[0]-e.nx*D,az=a[1]-e.nz*D,bx2=bb2[0]-e.nx*D,bz2=bb2[1]-e.nz*D,r=Math.floor(rnd()*4)/4;
    quadOut('shop',[[ax,0,az],[bx2,0,bz2],[bx2,FH,bz2],[ax,FH,az]],[ax-e.nx*5,1,az-e.nz*5],[r,0,r+e.L/16,1],WHITE);
    quad('plain',[a[0],FH,a[1]],[bb2[0],FH,bb2[1]],[bx2,FH,bz2],[ax,FH,az],[0,0,1,1],C(0xe2ded6));
    quadOut('side',[[a[0],.17,a[1]],[bb2[0],.17,bb2[1]],[bx2,.17,bz2],[ax,.17,az]],[e.mx,-5,e.mz],[0,0,e.L/2,D/2],WHITE);
    quadOut('wall',[[a[0],0,a[1]],[ax,0,az],[ax,FH,az],[a[0],FH,a[1]]],[e.mx,1,e.mz],[0,0,D/2,FH/2],col0);quadOut('wall',[[bb2[0],0,bb2[1]],[bx2,0,bz2],[bx2,FH,bz2],[bb2[0],FH,bb2[1]]],[e.mx,1,e.mz],[0,0,D/2,FH/2],col0);
    const nc=Math.max(1,Math.round(e.L/3.8));for(let k=0;k<=nc;k++){const t=k/nc,x=a[0]+(bb2[0]-a[0])*t-e.nx*.28,z=a[1]+(bb2[1]-a[1])*t-e.nz*.28;box(x-.24,x+.24,0,FH,z-.24,z+.24,colC,'plain');col(x-.26,x+.26,z-.26,z+.26,0,FH)}
    for(const k of[i,(i+1)%p.length]){shift[k][0]-=e.nx*D;shift[k][1]-=e.nz*D}}
   else{const sp=fronts.has(i)&&!big,r=Math.floor(rnd()*8)/8;quadOut(sp?'shop':big?'plain':'fac',[[a[0],0,a[1]],[bb2[0],0,bb2[1]],[bb2[0],FH,bb2[1]],[a[0],FH,a[1]]],[ctr[0],1,ctr[1]],sp?[r,0,r+e.L/32,1]:fuv(e.L,0,1),big?C(0xcfd3d6):sp?WHITE:ftint)}}
  if(big)wallQuads(p,FH,H,'office',C(pick([0xffffff,0xe8eef2,0xdfe6dc])),L=>[0,FH/3.6,L/4,H/3.6]);else wallQuads(p,FH,H,'fac',ftint,L=>fuv(L,1,H/FH));
  fillPoly(p,H,'roof',C(pick([0xffffff,0xf2f0ea,0xe6ece6,0xdcdad4])));
  {const pc=big?C(0xb8bcbf):ftint.clone().multiplyScalar(.92);wallQuads(p,H,H+1.05,'wall',pc,L=>[0,0,L/2,.5]);const[cx3,cz3]=cen(p);for(let i=0;i<p.length;i++){const a=p[i],q=p[(i+1)%p.length],L=Math.hypot(q[0]-a[0],q[1]-a[1]);if(L<.3)continue;const ix=(cx3-a[0]),iz=(cz3-a[1]),k=.18/Math.max(1,Math.hypot(ix,iz));
   quad('plain',[a[0],H+1.05,a[1]],[q[0],H+1.05,q[1]],[q[0]+(cx3-q[0])*k,H+1.05,q[1]+(cz3-q[1])*k],[a[0]+ix*k,H+1.05,a[1]+iz*k],[0,0,1,1],pc.clone().multiplyScalar(.85))}}
  if(arc)p=p.map((v,k)=>[v[0]+shift[k][0],v[1]+shift[k][1]]);
  // rooftop: stainless / blue water tanks, some sheet-metal additions
  if(A>40){const n=A>300?2:1;for(let k=0;k<n;k++){const x=ctr[0]+(rnd()-.5)*Math.min(6,Math.sqrt(A)*.4),z=ctr[1]+(rnd()-.5)*Math.min(6,Math.sqrt(A)*.4);WTANK.push([x,z,H,rnd()<.3?1:0])}}
  if(!big&&A<500&&rnd()<.3){const s2=Math.min(4,Math.sqrt(A)*.3);box(ctr[0]-s2,ctr[0]+s2,H,H+2.6,ctr[1]-s2,ctr[1]+s2,C(pick([0x3b6fa0,0x8a8f94,0xa65a3a,0x6f8a6a])),'plain')}
  // front facade: air-conditioner boxes, horizontal sign over the arcade, vertical blade sign on floors 2-3
  const fl=[...fronts].map(i=>edgeOut(p.length===b.p.length?b.p:p,i)).filter(e=>e.L>3);if(!fl.length&&!big&&A<1500)fl.push(edgeOut(b.p,longest(b.p)));
  if(!big)fl.forEach((e,fi)=>{const lv=Math.round(H/FH);for(let f=1;f<Math.min(lv,8);f++){const n=e.L>8?2:1;for(let k=0;k<n;k++){if(rnd()<.35)continue;const t=.15+rnd()*.7;ACU.push([e.a[0]+(e.b[0]-e.a[0])*t+e.nx*.2,e.a[1]+(e.b[1]-e.a[1])*t+e.nz*.2,f*FH+.25,Math.atan2(e.nx,e.nz)])}}
   if(fi>0&&rnd()<.5)return;const o=.24,ax=e.a[0]+e.nx*o,az=e.a[1]+e.nz*o,bx=e.b[0]+e.nx*o,bz=e.b[1]+e.nz*o,i=Math.floor(rnd()*16),cc=i%2,rr=Math.floor(i/2),v1=1-(512+rr*64)/1024;
   quadOut('sign',[[ax,FH+.15,az],[bx,FH+.15,bz],[bx,FH+1.3,bz],[ax,FH+1.3,az]],[e.mx-e.nx,FH,e.mz-e.nz],[cc*.5,v1-.0625,cc*.5+.5,v1],WHITE);
   if(H>FH*2.5){const t=rnd()<.5?.12:.88,sx=e.a[0]+(e.b[0]-e.a[0])*t,sz=e.a[1]+(e.b[1]-e.a[1])*t,k=Math.floor(rnd()*16),top=Math.min(H-.5,FH*3+.2),uv=[k/16,.5,(k+1)/16,1];const p0=[sx,FH+1.5,sz],p1=[sx+e.nx*1.3,FH+1.5,sz+e.nz*1.3],p2=[sx+e.nx*1.3,top,sz+e.nz*1.3],p3=[sx,top,sz];quad('sign',p0,p1,p2,p3,uv,WHITE);quad('sign',p1,p0,p3,p2,uv,WHITE)}});
}
 const poly=p,bb=[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))],rec={poly,bb,H};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}});
// building signs for named big buildings
{const put=(key,txt,h,bg,fg)=>{const L=MALLSIGN[key];if(!L)return;const s=L.reduce((a,b)=>b.A>a.A?b:a);const e=s.e;textPlane(txt,Math.min(e.L*.7,txt.length*h*.75),h,bg,fg,e.mx+e.nx*.3,Math.min(s.H-2,s.H*.8),e.mz+e.nz*.3,e.ry)};
 put('大魯閣新時代','iFG 遠雄台中店',3,'#8b1a1a','#ffffff');put('lala','LaLaport TAICHUNG',3.4,'#ffffff','#1d1d1d');put('transfer','臺中轉運中心 TAICHUNG TRANSFER CENTER',2,'#f4f4f2','#0b5d3b');put('宮原眼科','宮原眼科',1.6,'#2d1e16','#f3d9a4')}
// trees, lamps and parked scooters along the real streets
RD.forEach(r=>{const big=['primary','trunk','secondary'].includes(r.t),mid=r.t==='tertiary';for(const q of trimmed(r.p))for(let i=1;i<q.length;i++){const[x0,z0]=q[i-1],[x1,z1]=q[i],L=Math.hypot(x1-x0,z1-z0);if(L<1)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L;
 let med=0;if(r.o&&r.n){const P=partner(r,(x0+x1)/2,(z0+z1)/2);if(P&&P.d-r.w/2-P.w/2<40)med=((P.px-(x0+x1)/2)*nx+(P.pz-(z0+z1)/2)*nz)>0?1:-1}
 for(let s=4;s<L-3;s+=big?11:mid?15:40){const t=s/L,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;if(inHand(x,z))continue;const o=r.w/2+(big||mid?1.5:.8);
  if(big||mid||rnd()<.25)for(const sd of[-1,1])if(sd!==med)TREES.push([x+nx*o*sd,z+nz*o*sd,big?1.1:.9]);
  if((big||mid)&&Math.round(s/11)%3===0)for(const sd of[-1,1])if(sd!==med)LAMPS.push([x+nx*(o-.7)*sd,z+nz*(o-.7)*sd,Math.atan2(-nx*sd,-nz*sd)]);
  if(!big&&r.w>=6&&rnd()<(mid?.28:.18)){const cx=x-nx*(r.w/2-1.15),cz=z-nz*(r.w/2-1.15);if(!inHand(cx,cz))PCAR.push([cx,cz,Math.atan2(-(z1-z0),x1-x0)+(rnd()<.5?0:Math.PI)])}
  if(!big&&rnd()<.5)for(let k=0;k<3;k++)PARK.push([x+nx*(r.w/2+.6)+(x1-x0)/L*k*.9,z+nz*(r.w/2+.6)+(z1-z0)/L*k*.9,Math.atan2(nx,nz)])}}});
MEDTREE.forEach(t=>TREES.push(t));
// collision with real building footprints
function collideBld(pos,y,r){if(y>8)return;const k=gkey(pos.x,pos.z),L=BGRID.get(k);if(!L)return;for(const b of L){if(pos.x<b.bb[0]-r||pos.x>b.bb[1]+r||pos.z<b.bb[2]-r||pos.z>b.bb[3]+r)continue;const p=b.poly;let best=1e9,bx=0,bz=0;
 for(let i=0;i<p.length;i++){const a=p[i],c=p[(i+1)%p.length],dx=c[0]-a[0],dz=c[1]-a[1],L2=dx*dx+dz*dz||1;let t=((pos.x-a[0])*dx+(pos.z-a[1])*dz)/L2;t=Math.max(0,Math.min(1,t));const qx=a[0]+dx*t,qz=a[1]+dz*t,d=Math.hypot(pos.x-qx,pos.z-qz);if(d<best){best=d;bx=qx;bz=qz}}
 const ins=inPoly(pos.x,pos.z,p);if(ins||best<r){let nx=pos.x-bx,nz=pos.z-bz,l=Math.hypot(nx,nz)||1;nx/=l;nz/=l;if(ins){nx=-nx;nz=-nz}pos.x=bx+nx*r;pos.z=bz+nz*r}}}
// fit a hand-made model into a real footprint (oriented bounding box)
function fitXF(poly,mc,mw,md,scaleFit){let best=null;for(let a=0;a<180;a+=1){const r=a*Math.PI/180,c=Math.cos(r),s=Math.sin(r);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;poly.forEach(([x,z])=>{const u=x*c+z*s,v=-x*s+z*c;x0=Math.min(x0,u);x1=Math.max(x1,u);z0=Math.min(z0,v);z1=Math.max(z1,v)});const ar=(x1-x0)*(z1-z0);if(!best||ar<best.ar)best={ar,r,c,s,x0,x1,z0,z1}}
 let{r,c,s,x0,x1,z0,z1}=best;let w=x1-x0,d=z1-z0;if(w<d){r+=Math.PI/2;[w,d]=[d,w]}const[cx,cz]=cen(poly);const k=scaleFit?Math.min(w/mw,d/md):1;
 // choose the 180° flip that puts the model's front (-z) toward the nearest street
 let pick=r;{let bd=1e9;for(const rr of[r,r+Math.PI]){const fx=cx+Math.sin(rr)*d,fz=cz-Math.cos(rr)*d;let m=1e9;RD.forEach(q=>q.p.forEach(([x,z])=>{const dd=Math.hypot(x-fx,z-fz);if(dd<m)m=dd}));if(m<bd){bd=m;pick=rr}}}
 return{tx:cx,tz:cz,ox:mc[0],oz:mc[1],c:Math.cos(pick),s:Math.sin(pick),k}}

// ---------- old station 台中驛 (1917): photo-textured model built from orthographic elevations (refs/, scripts/oldstation_tex.py) ----------
// footprint = OSM outline (58 m x 16 m); 1 m = 36.55 px in the front/back elevations; front faces the plaza (-z)
{const M4=new THREE.Matrix4(),V=new THREE.Vector3(),SC=new THREE.Vector3(),Q4=new THREE.Quaternion(),XA=new THREE.Vector3(1,0,0),OX=-.15,OZ=-.2,PXM=36.55,IW=2172,IH=724,GY=716,TL=new THREE.TextureLoader();
 const tx=(n,srgb=true,rep=false)=>new Promise(res=>TL.load('tex/'+n+'.webp',t=>{if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;res(t)},undefined,()=>res(null)));
 const hi=QN!=='low',[fC,fN,bC,bN,sC,sN,tC,brC,brN,rfC,rfN,cuC]=await Promise.all([tx('os_front'),hi?tx('os_front_n',false):0,tx('os_back'),hi?tx('os_back_n',false):0,tx('os_side'),hi?tx('os_side_n',false):0,tx('os_tower'),tx('os_brick',true,true),hi?tx('os_brick_n',false,true):0,tx('os_roof',true,true),hi?tx('os_roof_n',false,true):0,tx('os_copper',true,true)]);
 const mk=(map,nm,o={})=>hi?new THREE.MeshStandardMaterial({map,normalMap:nm||null,roughness:.86,metalness:0,...o}):new THREE.MeshLambertMaterial({map,...o});
 const cut={alphaTest:.5,side:THREE.DoubleSide};
 const M={f:mk(fC,fN,cut),b:mk(bC,bN,cut),s:mk(sC,sN,cut),t:mk(tC,null),br:mk(brC,brN),rf:mk(rfC,rfN,{roughness:.82,color:new THREE.Color(1.35,1.35,1.4)}),cu:mk(cuC,null,{roughness:.6,metalness:hi?.25:0,side:THREE.DoubleSide,color:new THREE.Color(.95,1.25,1.08)}),
  un:new THREE.MeshLambertMaterial({color:0xcfc6b2,side:THREE.DoubleSide}),ir:hi?new THREE.MeshStandardMaterial({color:0xe8e0cc,roughness:.5,metalness:.3}):new THREE.MeshLambertMaterial({color:0xe8e0cc})};
 [M.f,M.b,M.s,M.t].forEach(m=>TXTM.push(m));
 const GG={},g=k=>GG[k]||(GG[k]={p:[],n:[],u:[],i:[]});
 // quad with explicit per-vertex uv; winding is fixed so the face points away from ctr
 function Q(k,V,U,ctr){V=V.map(v=>[v[0]+OX,v[1],v[2]+OZ]);const c=[ctr[0]+OX,ctr[1],ctr[2]+OZ];
  const e1=V[1].map((v,i)=>v-V[0][i]),e2=V[3].map((v,i)=>v-V[0][i]);let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  const m=V.reduce((s,v)=>s.map((a,i)=>a+v[i]/4),[0,0,0]);if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])+n[2]*(m[2]-c[2])<0){V=[V[0],V[3],V[2],V[1]];U=[U[0],U[3],U[2],U[1]];n=n.map(v=>-v)}
  const l=Math.hypot(...n)||1;n=n.map(v=>v/l);const G=g(k),o=G.p.length/3;V.forEach((v,i)=>{G.p.push(...v);G.n.push(...n);G.u.push(...U[i])});G.i.push(o,o+1,o+2,o,o+2,o+3)}
 // planar uv in the face's own basis (u along the horizontal edge, v up the face), tile in metres
 function QT(k,V,ctr,tile){const e1=V[1].map((v,i)=>v-V[0][i]),e2=V[3].map((v,i)=>v-V[0][i]);let n=[e1[1]*e2[2]-e1[2]*e2[1],e1[2]*e2[0]-e1[0]*e2[2],e1[0]*e2[1]-e1[1]*e2[0]];
  let t=[n[2],0,-n[0]];const lt=Math.hypot(...t);t=lt<1e-6?[1,0,0]:t.map(v=>v/lt);const ln=Math.hypot(...n)||1;n=n.map(v=>v/ln);let s=[n[1]*t[2]-n[2]*t[1],n[2]*t[0]-n[0]*t[2],n[0]*t[1]-n[1]*t[0]];if(s[1]<0||(Math.abs(s[1])<1e-6&&s[2]<0))s=s.map(v=>-v);
  Q(k,V,V.map(p=>[(p[0]*t[0]+p[1]*t[1]+p[2]*t[2])/tile,(p[0]*s[0]+p[1]*s[1]+p[2]*s[2])/tile]),ctr)}
 const XF_=px=>29-(px-28)/PXM, XB=px=>(px-28)/PXM-29, Y=py=>(GY-py)/PXM, U=px=>px/IW, Vv=py=>1-py/IH;
 const ZF=-8,ZB=8,ZP=8.8,cen=[0,4,0];
 // sections across the facade (front-image px): wing | middle | central pavilion | middle | wing
 const SEC=[[28,392,470],[392,806,400],[806,1356,300],[1356,1764,400],[1764,2148,470]];
 SEC.forEach(([p0,p1,top],si)=>{const H=Y(top),z0=si===2?-ZP:ZF,z1=si===2?ZP:ZB;
  Q('f',[[XF_(p0),0,z0],[XF_(p1),0,z0],[XF_(p1),H,z0],[XF_(p0),H,z0]],[[U(p0),Vv(GY)],[U(p1),Vv(GY)],[U(p1),Vv(top)],[U(p0),Vv(top)]],cen);
  Q('b',[[XB(p0),0,z1],[XB(p1),0,z1],[XB(p1),H,z1],[XB(p0),H,z1]],[[U(p0),Vv(GY)],[U(p1),Vv(GY)],[U(p1),Vv(top)],[U(p0),Vv(top)]],cen)});
 // wing end walls from the side elevation (wall spans px 708..1450, ground 710)
 {const H=Y(470),sp=(H/(710-368)),top=710-H/sp;for(const sx of[1,-1]){const x=29*sx,zA=sx>0?ZB:ZF,zB=-zA;
   Q('s',[[x,0,zA],[x,0,zB],[x,H,zB],[x,H,zA]],[[708/IW,1-710/IH],[1450/IW,1-710/IH],[1450/IW,1-top/IH],[708/IW,1-top/IH]],cen)}}
 // brick walls exposed where sections change height, and the pavilion's projection
 for(const[xm,xp]of[[XF_(392),XF_(806)],[XF_(1764),XF_(1356)]]){QT('br',[[xm,Y(470),ZF],[xm,Y(470),ZB],[xm,Y(400),ZB],[xm,Y(400),ZF]],[0,4,0],.9);
  QT('br',[[xp,Y(400),-ZP],[xp,Y(400),ZP],[xp,Y(300),ZP],[xp,Y(300),-ZP]],[0,4,0],.9);
  for(const zz of[[-ZP,ZF],[ZB,ZP]])QT('br',[[xp,0,zz[0]],[xp,0,zz[1]],[xp,Y(400),zz[1]],[xp,Y(400),zz[0]]],[0,4,0],.9)}
 // roofs (slate): hipped wings, the big hipped middle roof, the pavilion's gable roof
 function hipR(x0,x1,z0,z1,y0,y1,i0,i1){const zc=(z0+z1)/2,c=[(x0+x1)/2,y0-1,zc],a=[x0,y0,z0],b=[x1,y0,z0],cc=[x1,y0,z1],d=[x0,y0,z1],r0=[x0+i0,y1,zc],r1=[x1-i1,y1,zc];
  QT('rf',[a,b,r1,r0],c,2.4);QT('rf',[cc,d,r0,r1],c,2.4);QT('rf',[d,a,r0,r0],c,2.4);QT('rf',[b,cc,r1,r1],c,2.4)}
 const ov=.35;hipR(XF_(392),XF_(28)+ov,ZF-ov,ZB+ov,Y(470),Y(406),.2,3.3);hipR(XF_(2148)-ov,XF_(1764),ZF-ov,ZB+ov,Y(470),Y(406),3.3,.2);
 hipR(XF_(1764),XF_(392),ZF-ov,ZB+ov,Y(400),Y(222),5.2,5.2);
 {const y0=Y(300),y1=Y(190),x0=XF_(1356)-.2,x1=XF_(806)+.2,z0=-ZP-.3,z1=ZP+.3,c=[0,y0-1,0];
  QT('rf',[[x1,y0,z0],[x1,y0,z1],[0,y1,z1],[0,y1,z0]],c,2.4);QT('rf',[[x0,y0,z1],[x0,y0,z0],[0,y1,z0],[0,y1,z1]],c,2.4);
  // the carved gable itself as a cut-out above the pavilion walls, front and back
  Q('f',[[XF_(806),y0,-ZP-.02],[XF_(1356),y0,-ZP-.02],[XF_(1356),Y(196),-ZP-.02],[XF_(806),Y(196),-ZP-.02]],[[U(806),Vv(300)],[U(1356),Vv(300)],[U(1356),Vv(196)],[U(806),Vv(196)]],[0,y0,0]);
  Q('b',[[XB(806),y0,ZP+.02],[XB(1356),y0,ZP+.02],[XB(1356),Y(196),ZP+.02],[XB(806),Y(196),ZP+.02]],[[U(806),Vv(300)],[U(1356),Vv(300)],[U(1356),Vv(196)],[U(806),Vv(196)]],[0,y0,0])}
 // clock tower: clock stage textured from the close-up on all four sides (131 px/m), copper cap and spire as geometry
 {const w=400/131,hs=440/131,y0=Y(11)-770/131,y1=y0+hs,d=w/2;
  for(const[nx,nz]of[[0,-1],[0,1],[1,0],[-1,0]]){const cx=nx*d,cz=nz*d,tx2=-nz,tz2=nx;
   Q('t',[[cx-tx2*d,y0,cz-tz2*d],[cx+tx2*d,y0,cz+tz2*d],[cx+tx2*d,y1,cz+tz2*d],[cx-tx2*d,y1,cz-tz2*d]],[[nz<0||nx>0?0:1,0],[nz<0||nx>0?1:0,0],[nz<0||nx>0?1:0,1],[nz<0||nx>0?0:1,1]],[0,y0+1,0])}
  const cu2=hi?new THREE.MeshStandardMaterial({color:0x6f9c86,roughness:.5,metalness:.45}):new THREE.MeshLambertMaterial({color:0x6f9c86});
  const capG=new THREE.CylinderGeometry(.35,w*.78,1.3,4,1,true);capG.rotateY(Math.PI/4);const cap2=new THREE.Mesh(capG,cu2);cap2.position.set(OX,y1+.65,OZ);
  const eave=new THREE.Mesh(new THREE.BoxGeometry(w*1.12,.22,w*1.12),cu2);eave.position.set(OX,y1+.05,OZ);
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.32,12,8),cu2);ball.position.set(OX,y1+1.5,OZ);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(.03,.12,Y(11)-(y1+1.5),8),cu2);sp.position.set(OX,(Y(11)+y1+1.5)/2,OZ);
  [cap2,eave,ball,sp].forEach(o=>{o.castShadow=true;S.add(o)})}
 // verandas: copper-sheet canopies on cast-iron columns, front (plaza) and back (platforms)
 const COLS=[56,208,414,620,827,913,1264,1347,1553,1760,1961,2117],cyl=new THREE.CylinderGeometry(.1,.12,1,10),cap=new THREE.BoxGeometry(.5,.25,.5),bra=new THREE.BoxGeometry(.08,.08,1.3),IR=[];
 for(const sz of[-1,1]){const zw=sz*8,zo=sz*12.25,ya=Y(552),yb=Y(582),x0=-29.6,x1=29.6;
  QT('cu',[[x0,ya,zw],[x1,ya,zw],[x1,yb,zo],[x0,yb,zo]],[0,0,zw],2);QT('un',[[x0,ya-.12,zw],[x1,ya-.12,zw],[x1,yb-.12,zo],[x0,yb-.12,zo]],[0,99,zw],2);
  QT('cu',[[x0,yb-.28,zo],[x1,yb-.28,zo],[x1,yb,zo],[x0,yb,zo]],[0,yb,zw],2);
  for(const px of COLS){const x=(sz<0?XF_(px):XB(px)),z=zo-sz*.3;IR.push([x+OX,z+OZ,yb]);col(x+OX-.2,x+OX+.2,z+OZ-.2,z+OZ+.2,0,4)}}
 col(-29.2+OX,29.2+OX,-8.9+OZ,8.9+OZ,0,20);
 box(-29.8+OX,29.8+OX,0,.16,-12.6+OZ,-8+OZ,C(0xbdb6a8),'plain');box(-29.8+OX,29.8+OX,0,.16,8+OZ,12.6+OZ,C(0xbdb6a8),'plain');
 for(const k in GG){const G=GG[k],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(G.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(G.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(G.u,2));geo.setIndex(G.i);
  const m=new THREE.Mesh(geo,M[k]);m.castShadow=k!=='un';m.receiveShadow=true;S.add(m)}
 const im=(geo,mat,f)=>{const m=new THREE.InstancedMesh(geo,mat,IR.length);IR.forEach((p,i)=>{f(p,i,m)});m.castShadow=true;S.add(m)};
 im(cyl,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]/2,p[1]),Q4.identity(),SC.set(1,p[2],1));m.setMatrixAt(i,M4)});
 im(cap,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]-.1,p[1]),Q4.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)});
 im(bra,M.ir,(p,i,m)=>{M4.compose(V.set(p[0],p[2]-.45,p[1]+(p[1]>0?-.5:.5)),Q4.setFromAxisAngle(XA,(p[1]>0?1:-1)*.55),SC.set(1,1,1));m.setMatrixAt(i,M4)})}
beginXF({tx:10,tz:7.5,ox:0,oz:0,c:1,s:0,k:1});
// ---------- station plaza (站前廣場) ----------
flat(-75,48,-50,-19.4,.06,'plaza2');
for(const[x0,x1,z0,z1]of[[-70,-46,-46,-43],[-40,-20,-34,-31.5],[22,44,-46,-43],[0,18,-30,-27.5]])box(x0,x1,0,.25,z0,z1,WHITE,{s:'plain',t:'grass'});
{const red=new THREE.Mesh(new THREE.CircleGeometry(20,40,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0xb5553e}));red.rotation.x=-Math.PI/2;red.position.set(-58,.08,-50);red.receiveShadow=true;S.add(red);
 const gr2=new THREE.Mesh(new THREE.RingGeometry(20,23,40,1,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0x6f8f4f}));gr2.rotation.x=-Math.PI/2;gr2.position.set(-58,.09,-50);S.add(gr2)}
endXF();
function track(z,x0,x1,y){box(x0,x1,y,y+.25,z-1.6,z+1.6,C(0x77716a),'plain');for(const o of[-.72,.72])box(x0,x1,y+.25,y+.42,z+o-.05,z+o+.05,C(0x9aa0a6),'plain')}
// ---------- new station 臺中車站 (2016) ----------
let NSCON=null;const SKYB=[105.2,111.6],SKYZ=46.4,NSF=93.5,FASC=7.5,L2=8;// L2: 2F floor (train hall + shops; 1F = bus station, 3F = platforms)
// NSF: ground-floor glass line, set back so 臺中轉運中心南站 platforms C/D fit under the roof; FASC: underside of the front fascia (bus clearance)
const SDX=52.5,SDZ=-85,_st0=STRUT.length;beginXF({tx:SDX,tz:SDZ,ox:0,oz:0,c:1,s:0,k:1});
const WH=C(0xf4f4f2),CON=C(0xcfc9bc),RUST=C(0x7a4631);
box(-67,280,12.5,14.5,100,158,CON,{s:'wall',t:'plain'});for(const z of[100,157.4])box(-67,280,14.5,15.8,z,z+.6,CON,'plain');// east of local x 280 the deck follows the real line (東段高架)
for(let x=-50;x<280;x+=25){if(x>30&&x<165)continue;for(const z of[103,155]){box(x-1,x+1,0,12.5,z-1,z+1,CON,'plain');col(x-1,x+1,z-1,z+1,0,12.5)}}
[105,121.8,138.1,154.5].forEach(z=>track(z,-67,280,14.5));
for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]]){box(-67,272,14.5,15.3,z0,z1,WHITE,{s:'plain',t:'plaza'});for(const z of[z0+.3,z1-.6])box(-67,272,15.3,15.31,z,z+.3,C(0xf2c230),'plain');
 const zc=(z0+z1)/2;for(let x=-60;x<272;x+=30){if(x>40&&x<155)continue;STRUT.push([[x,15.3,zc],[x,18,zc],.35]);for(const[dx,dz]of[[-4,-5],[4,-5],[-4,5],[4,5]])STRUT.push([[x,18,zc],[x+dx,20.5,zc+dz],.16]);col(x-.5,x+.5,zc-.5,zc+.5,15,22)}
 for(let x=-60;x<260;x+=55)box(x,x+1.6,15.3,17.6,zc-.3,zc+.3,C(0x2f3c48),'plain')}
// curved surfaces
function surf(nu,nv,fn,top,under){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const r=fn(i/nu,j/nv);p.push(r[0],r[1],r[2]);uv.push(r[3],r[4])}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+(nu+1),c=a+1,d=b+1;ix.push(a,b,c,c,b,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 const m=new THREE.Mesh(g,top);m.castShadow=true;m.receiveShadow=true;S.add(m);const m2=new THREE.Mesh(g,under);S.add(m2);return g}
T.metal=ctex(256,256,(k)=>{k.fillStyle='#5a636c';k.fillRect(0,0,256,256);for(let i=0;i<256;i+=32){k.fillStyle='#6e7882';k.fillRect(0,i,256,3)}for(let i=0;i<256;i+=128){k.fillStyle='#4b535b';k.fillRect(i,0,3,256)}for(let i=0;i<500;i++){k.fillStyle=`rgba(255,255,255,${rnd()*.05})`;k.fillRect(rnd()*256,rnd()*256,6,2)}});
T.under=ctex(256,256,(k)=>{k.fillStyle='#e9ecee';k.fillRect(0,0,256,256);k.strokeStyle='#b9c0c6';k.lineWidth=4;for(let i=0;i<256;i+=32){k.beginPath();k.moveTo(0,i);k.lineTo(256,i);k.stroke()}k.lineWidth=2;for(let i=0;i<256;i+=64){k.beginPath();k.moveTo(i,0);k.lineTo(i+64,256);k.moveTo(i+64,0);k.lineTo(i,256);k.stroke()}});
T.solar=ctex(256,256,(k)=>{k.fillStyle='#c9cdd1';k.fillRect(0,0,256,256);for(let y=0;y<4;y++)for(let x=0;x<4;x++){k.fillStyle='#284a7c';k.fillRect(x*64+3,y*64+3,58,58);k.strokeStyle='#5a78a8';k.lineWidth=1;for(let i=1;i<4;i++){k.beginPath();k.moveTo(x*64+3+i*14.5,y*64+3);k.lineTo(x*64+3+i*14.5,y*64+61);k.stroke()}}k.fillStyle='#e8eaec';k.fillRect(0,0,256,8)});
const gt=T.glass.clone();gt.needsUpdate=true;gt.repeat.set(1/3,1/3);const MAT_GLASS=new THREE.MeshPhongMaterial({color:0x7d98a8,transparent:true,opacity:.55,depthWrite:false,side:THREE.DoubleSide,shininess:90,specular:0xffffff});
// vault shell: white steel lattice (main tubes + V bracing, as in refs/new_station_ceiling.jpg) with open bays, plus a faint glass skin
// vault shell: long aluminium slats running the length of the vault with open gaps between them (see-through, like the real roof), thin purlins across
T.lattice=ctex(512,512,(k)=>{k.clearRect(0,0,512,512);for(let i=0;i<6;i++){const x=i*85.33+18;const g=k.createLinearGradient(x,0,x+50,0);g.addColorStop(0,'#cfd5da');g.addColorStop(.5,'#f4f6f7');g.addColorStop(1,'#bfc6cc');k.fillStyle=g;k.fillRect(x,0,50,512)}
 k.fillStyle='#dfe3e6';k.fillRect(0,0,512,14);k.fillStyle='rgba(140,148,155,1)';k.fillRect(0,14,512,3)},true);
const latM=new THREE.MeshStandardMaterial({map:T.lattice,alphaTest:.5,side:THREE.DoubleSide,roughness:.55,metalness:.25}),vglassM=new THREE.MeshStandardMaterial({color:0xd8e8f0,transparent:true,opacity:.16,roughness:.05,metalness:.1,depthWrite:false,side:THREE.DoubleSide});
const metalM=new THREE.MeshPhongMaterial({map:T.metal,shininess:40,specular:0x556070}),underM=new THREE.MeshLambertMaterial({map:T.under,side:THREE.BackSide}),solarM=new THREE.MeshPhongMaterial({map:T.solar,shininess:70,specular:0x667788});
// main twin vaults (the station's signature roof)
const VZ0=70,VZ1=170,VH=11,HOOD=7,EAVE=21; // EAVE: outer spring line above the trains' pantographs (rail 14.65 + 4.8 m) so trains run under the vault edges // HOOD: the vaults run past both ends and flip up slightly into an open visor
const VAULTS=[{xa:42,xb:97.5,ea:EAVE,eb:24},{xa:97.5,xb:153,ea:24,eb:EAVE}];
const vy=(v,x)=>{const u=(x-v.xa)/(v.xb-v.xa)*2-1;return v.ea+(v.eb-v.ea)*(u+1)/2+VH*Math.pow(Math.max(0,1-u*u),.55)};
const vz0=VZ0-HOOD,vz1=VZ1+HOOD,lip=z=>{const d=Math.max(0,vz0+HOOD-z,z-(vz1-HOOD))/HOOD;return 1.8*d*d};
VAULTS.forEach(v=>{surf(40,28,(a,b)=>{const x=v.xa+(v.xb-v.xa)*a,z=vz0+(vz1-vz0)*b;return[x,vy(v,x)+lip(z),z,a*9,b*34]},latM,vglassM);
 for(const z of[vz0,vz1]){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x)+lip(z),z))}
  const tb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.55,6),new THREE.MeshLambertMaterial({color:0xf6f6f4}));tb.castShadow=true;S.add(tb);
  const s=z===vz0?1:-1,pts2=pts.map(p=>new THREE.Vector3(p.x,p.y-1.6,z+s*3.2));const tb2=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2),80,.3,6),tb.material);S.add(tb2);
  pts.forEach((p,i)=>{if(i%2)STRUT.push([[p.x,p.y,p.z],[pts2[i].x,pts2[i].y,pts2[i].z],.14])});
  const hx=(v.xa+v.xb)/2,hz=z+s*HOOD;pts.forEach((p,i)=>{if(i%4===2)STRUT.push([[hx,15.8,hz],[p.x,p.y-.2,p.z],.12])})}
 for(const[x,h]of[[v.xa,v.ea],[v.xb,v.eb]])box(x-.5,x+.5,h-.9,h+.2,VZ0,VZ1,WH,'plain');
 const ribM=new THREE.MeshLambertMaterial({color:0xf2f3f3});for(let z=vz0+4;z<vz1-2;z+=7.5){const pts=[];for(let i=0;i<=40;i++){const x=v.xa+(v.xb-v.xa)*i/40;pts.push(new THREE.Vector3(x,vy(v,x)+lip(z)+.35,z))}const rb=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),60,.32,5),ribM);rb.castShadow=true;S.add(rb)}});
box(42,153,11.4,12.4,VZ0-.5,VZ0+.5,WH,'plain');box(42,153,11.4,12.4,VZ1-.5,VZ1+.5,WH,'plain');
quad('glass',[95,25.5,vz0],[100,25.5,vz0],[100,25.5,vz1],[95,25.5,vz1],[0,0,2,34],WHITE);
// tree columns: rust stone pillar + white branching steel
function treeCol(x,z,top,dirs){box(x-1.2,x+1.2,0,6.5,z-1.2,z+1.2,RUST,{s:'wall',t:'plain'});col(x-1.3,x+1.3,z-1.3,z+1.3,0,7);const tk=Math.max(8,top-5);
 STRUT.push([[x,6.5,z],[x,tk,z],.5]);dirs.forEach(([dx,dz])=>STRUT.push([[x,tk,z],[x+dx,top,z+dz],.28]))}
for(const z of[VZ0,VZ1]){treeCol(42,z,EAVE+.2,[[0,0],[3,0],[0,z===VZ0?3:-3]]);treeCol(153,z,EAVE+.2,[[0,0],[-3,0],[0,z===VZ0?3:-3]]);treeCol(97.5,z,24,[[-4,0],[4,0],[-2,0],[2,0]])}
for(const z of[94,156]){treeCol(42,z,EAVE+.2,[[0,-4],[0,4],[0,0]]);treeCol(153,z,EAVE+.2,[[0,-4],[0,4],[0,0]])}
// side platform roofs with solar panels
for(const[xa,xb]of[[-67,42],[153,272]]){surf(30,16,(a,b)=>{const x=xa+(xb-xa)*a,z=98+62*b,w=b*2-1;return[x,18.8+3.6*Math.sqrt(Math.max(0,1-w*w)),z,a*(xb-xa)/12,b*4.7]},solarM,underM);
 box(xa,xb,18.2,19,97.6,98.6,WH,'plain');box(xa,xb,18.2,19,159.4,160.4,WH,'plain')}
// stairs: {x0,x1,z0,z1,y0,y1,ax:'x'|'z',rev} rise from y0 to y1 along ax (rev: rising toward the low end); walkable via groundAt
const STAIRS=[];const PX0=126-26*(15.3-L2)/15.3;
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
for(const[z0,z1]of[[111.5,115.5],[128.5,132.5],[143,147]])flight({x0:PX0,x1:126,z0,z1,y0:L2,y1:15.3,ax:'x'},C(0xa9acb0),false);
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
   c.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true;const mm=m.material;if(mm.transparent){mm.depthWrite=false;mm.side=THREE.DoubleSide}if(mm.map)mm.map.anisotropy=ANISO}});THREE.Object3D.prototype.add.call(S,c)};
   put('ns_front',153,70.9,Math.PI);put('ns_back',42,158.7,0);put('ns_end_w',41.4,71.5,-Math.PI/2);put('ns_end_e',153.6,158,Math.PI/2)})}
 textPlane('臺中車站  Taichung Station',13,1.25,'#eef0ef','#1f3f8f',97.5,14.95,70.22,Math.PI);
 // ends stop under the viaduct deck so trains run straight through the station
 // roof: standing-seam metal on top (seams run down the slope), white truss ceiling with skylights underneath
 if(mC){mC.center.set(.5,.5);mC.rotation=Math.PI/2;if(mN){mN.center.set(.5,.5);mN.rotation=Math.PI/2}metalM.map=mC;metalM.color.set(0xffffff);metalM.shininess=60;metalM.needsUpdate=true}
 if(ceC){ceC.repeat.set(.6,.6);underM.map=ceC;underM.needsUpdate=true}
 if(cC){const cm=mk(cC,cN);cC.repeat.set(1,1);NSCON=cm}}
box(42,153,3.3,3.6,NSF-.3,NSF+.3,WH,'plain');
// side & back walls
for(const[x,z0,z1]of[[42,71.5,78.7],[42,93.1,158],[153,71.5,122],[153,129.2,158]]){box(x-.4,x+.4,0,12.5,z0,z1,CON,{s:'wall'});col(x-.6,x+.6,z0,z1,0,12.5)}box(41.6,42.4,10.6,12.5,78.7,93.1,CON,'plain');box(152.6,153.4,4.5,12.5,122,129.2,CON,'plain');
for(const[a,b]of[[42,90],[105,153]]){box(a,b,0,12.5,158,158.3,CON,'plain');col(a,b,157.8,158.5,0,12.5)}
// deck front face seen from the atrium
box(42,153,L2+1.4,12.5,99.6,100,C(0xe7e2d8),'plain');
// ---------- floors: 1F bus station + entrance lobby, 2F train hall over the whole footprint, 3F platforms on the deck ----------
// 2F slab z 71→158 (covers the 1F bus bays C/D), open wells over the 1F→2F escalators
const H2=[[46,62,95,98.6],[133,149,95,98.6],[42,50.5,77,93.5]];// last: west entrance flights
{const xs=[...new Set([42,153,...H2.flatMap(h=>[h[0],h[1]])])].sort((a,b)=>a-b),zs=[...new Set([71,158,...H2.flatMap(h=>[h[2],h[3]])])].sort((a,b)=>a-b);
 for(let i=1;i<xs.length;i++)for(let j=1;j<zs.length;j++){const x0=xs[i-1],x1=xs[i],z0=zs[j-1],z1=zs[j];if(H2.some(h=>x0>=h[0]&&x1<=h[1]&&z0>=h[2]&&z1<=h[3]))continue;
  flat(x0,x1,z0,z1,L2+.09,'floor');flat(x0,x1,z0,z1,FASC-.02,'lit',C(0xe4e2dc))}
 box(42,153,FASC,L2,70.9,71.4,WH,'plain');
 // inside face of the 2F front: white lining behind the photo fascia (so the elevation isn't seen mirrored from the hall), open at the skybridge and the two plaza-stair entries
 for(const[a,b,y0]of[[42,44,L2],[61,SKYB[0],L2],[SKYB[1],134,L2],[151,153,L2],[44,61,11.8],[SKYB[0],SKYB[1],12.6],[134,151,11.8]])box(a,b,y0,15.8,71.15,71.3,C(0xeeece7),{s:'wall',t:'plain'});
 for(const[a,b]of[[42,44],[61,SKYB[0]],[SKYB[1],134],[151,153]])col(a,b,71,71.4,L2,15.8);
 // glass balustrades round the wells (open on the arrival side)
 for(const[x0,x1,z0,z1,open]of[[...H2[0],'px'],[...H2[1],'nx']]){const G2=(a,b,c,d)=>{box(a,b,L2,L2+1.1,c,d,WHITE,{s:'glass',k:'py'});box(a,b,L2+1.1,L2+1.18,c,d,C(0xb0b6bb),'plain');col(a,b,c,d,L2,L2+1.2)};
  G2(x0,x1,z0-.1,z0);G2(x0,x1,z1,z1+.1);if(open!=='nx')G2(x0-.1,x0,z0,z1);if(open!=='px')G2(x1,x1+.1,z0,z1)}}
// 1F lobby lights + back wall (behind it: station plant rooms under the tracks)
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide}),lg=new THREE.PlaneGeometry(3,.4),L=[];for(let x=48;x<150;x+=6)for(const z of[74,80,86,92,96.5])L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length),_m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,FASC-.05,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
box(42,153,0,FASC,100.2,100.5,CON,{s:'wall'});col(42,153,100,100.7,0,FASC);
textPlane('↑ 2F 火車大廳・售票・商店  Train Hall・Tickets・Shops',30,1.1,'#1c4f9c','#ffffff',97.5,4.2,100.15,Math.PI);
// 1F → 2F: escalator pair + stair in each well (west rises toward +x, east toward −x)
for(const[x0,x1,rev]of[[46,62,false],[133,149,true]]){escFlight({x0,x1,z0:95,z1:96.4,y0:0,y1:L2,ax:'x',rev});escFlight({x0,x1,z0:96.6,z1:98,y0:0,y1:L2,ax:'x',rev});flight({x0,x1,z0:98.1,z1:98.55,y0:0,y1:L2,ax:'x',rev},C(0xa9acb0),true,false);
 textPlane('2F 火車大廳 Train Hall ↑',6,.7,'#1c4f9c','#ffffff',rev?x1+.3:x0-.3,2.6,96.7,rev?Math.PI/2:-Math.PI/2)}
// 站前廣場 → 2F: grand stairs with escalators either side of the bus station (as in the photo: blue-and-white tiled pillars on the steps, green arch sculpture)
{const TILE2=ctex(128,256,(k)=>{k.fillStyle='#f4f6f8';k.fillRect(0,0,128,256);k.strokeStyle='#1f5fa8';k.lineWidth=5;for(let y=0;y<256;y+=32){k.beginPath();k.arc(32,y+16,12,0,6.3);k.arc(96,y+16,12,0,6.3);k.stroke();k.beginPath();k.moveTo(64,y);k.lineTo(64,y+32);k.moveTo(0,y+16);k.lineTo(128,y+16);k.stroke()}k.strokeStyle='#9cb4cc';k.lineWidth=1;for(let y=0;y<256;y+=32)k.strokeRect(0,y,128,32)});
 const tm=new THREE.MeshLambertMaterial({map:TILE2});
}
// interior tree columns rising to the vault
for(const x of[70,125]){box(x-1,x+1,0,2.2,84,86,WHITE,{s:'plain',t:'plain'});col(x-1.1,x+1.1,83.9,86.1,0,6);col(x-.6,x+.6,84.4,85.6,L2,L2+6);const v=VAULTS[x<97.5?0:1],tk=19;STRUT.push([[x,2.2,85],[x,tk,85],.55]);
 for(const[dx,dz]of[[-7,-6],[7,-6],[-7,6],[7,6],[0,-8],[0,8]]){const xx=x+dx;STRUT.push([[x,tk,85],[xx,vy(v,Math.min(v.xb,Math.max(v.xa,xx)))-.8,85+dz],.25])}}
// ---- 2F (L2): fare gates, ticketing, shops, lockers, seating — built at YB=L2 ----
YB=L2;
// fare gates under the deck edge + sign band
for(let x=72;x<124;x+=2.3){box(x,x+.4,0,1.05,98.6,101.4,C(0xbcc4cb),'plain');box(x,x+.4,1.05,1.12,98.6,101.4,C(0x2a3340),'plain');col(x,x+.4,98.6,101.4,0,1.2);box(x+.4,x+2.3,.7,.95,99.9,100.1,C(0xc04040),{s:'glass'})}
for(const[a,b]of[[43,72],[124,152]]){box(a,b,0,1.2,99.9,100.1,WHITE,{s:'glass',k:'py'});col(a,b,99.7,100.3,0,1.3)}
YB=0;
textPlane('臺 中 車 站   Taichung Station',34,1.6,'#efe7d4','#1c4f9c',97.5,11.1,99.45,Math.PI);
{const c=document.createElement('canvas');c.width=1024;c.height=320;const k=c.getContext('2d');k.fillStyle='#0b0b0b';k.fillRect(0,0,1024,320);k.font='bold 40px "Noto Sans TC",monospace';k.fillStyle='#7fd0ff';
 ['車次   車種   開往     時間   月台','2025  區間   彰化     20:12   1A','1531  自強   潮州     20:18   2B','2214  區間   新竹     20:25   2A','  151  莒光   花蓮     20:41   1B'].forEach((r,i)=>{k.fillStyle=i?'#ffb43a':'#7fd0ff';k.fillText(r,30,52+i*60)});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const bm=new THREE.MeshBasicMaterial({map:t});for(const x of[58,137]){const p=new THREE.Mesh(new THREE.PlaneGeometry(9,2.8),bm);p.position.set(x,11,99.4);p.rotation.y=Math.PI;S.add(p)}}
// ticket machines, service centre, benches (2F front hall)
YB=L2;
for(let z=74;z<94;z+=2.2){box(43,44,0,1.8,z,z+1.1,C(0x1d4f9c),'plain');quad('plain',[44.02,1,z+.15],[44.02,1,z+.95],[44.02,1.6,z+.95],[44.02,1.6,z+.15],[0,0,1,1],C(0x9fd3ff));col(43,44.2,z,z+1.1,0,2)}
box(132,148,0,1.1,90,92.5,C(0xf2f0ea),'plain');box(131.8,148.2,1.1,1.2,89.8,92.7,C(0x9a8f7e),'plain');col(132,148,90,92.5,0,1.2);textPlane('旅客服務中心  Service Center',12,.9,'#1c4f9c','#ffffff',140,3.4,92.6,Math.PI);
for(const x of[52,58,137,143])for(const z of[80,88]){box(x,x+4,.45,.55,z,z+.6,C(0xc9a26b),'plain');box(x+.2,x+.4,0,.45,z+.1,z+.5,C(0x555),'plain');box(x+3.6,x+3.8,0,.45,z+.1,z+.5,C(0x555),'plain');col(x,x+4,z,z+.6,0,.6)}
YB=0;
// concourse under the tracks: columns, ceiling lights, shops, platform signs
for(let x=52;x<150;x+=20)for(const z of[104,146]){if(x>98&&x<128&&z>140)continue;box(x-.7,x+.7,0,12.5,z-.7,z+.7,C(0xe9e6df),'plain');col(x-.8,x+.8,z-.8,z+.8,0,12.5)}
const lmat=c=>new THREE.MeshLambertMaterial({color:c});
// ---------- concourse interior: drop ceiling, shops, escalators, lockers, wayfinding ----------
const OPEN=[[99,127,111,118],[99,127,128,135],[99,127,142.5,149.5]];
{const cc=C(0xe9e9e6);for(const[x0,x1,z0,z1]of[[42.5,152.5,100.2,111],[42.5,152.5,118,128],[42.5,152.5,135,142.5],[42.5,152.5,149.5,158],[42.5,99,111,118],[127,152.5,111,118],[42.5,99,128,135],[127,152.5,128,135],[42.5,99,142.5,149.5],[127,152.5,142.5,149.5]])flat(x0,x1,z0,z1,L2+4.3,'lit',C(0xd9d9d5))}
{const lm=new THREE.MeshBasicMaterial({color:0xfffbea,side:THREE.DoubleSide});const lg=new THREE.PlaneGeometry(4,.5);const L=[];for(let x=60;x<150;x+=7.5)for(let z=103;z<147;z+=4.5)if(!OPEN.some(o=>x>o[0]-2&&x<o[1]+2&&z>o[2]-1&&z<o[3]+1))L.push([x,z]);
 const im=new THREE.InstancedMesh(lg,lm,L.length);const _m=new THREE.Matrix4(),_q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),Math.PI/2);L.forEach(([x,z],i)=>{_m.compose(new THREE.Vector3(x,L2+4.27,z),_q,new THREE.Vector3(1,1,1));im.setMatrixAt(i,_m)});S.add(im)}
// escalators beside the stairs (walkable like stairs), 2F → platforms
for(const[z0,z1]of[[115.7,117.3],[132.7,134.3],[147.2,148.8]])escFlight({x0:PX0,x1:126,z0,z1,y0:L2,y1:15.3,ax:'x'});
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
const SHOPLIST=[[{x0:43,x1:50,z0:103,z1:114},'px','便利商店','#0a7d3e','store'],[{x0:43,x1:50,z0:115,z1:126},'px','太陽餅 伴手禮','#b71c1c','gift'],[{x0:43,x1:50,z0:127,z1:138},'px','珍珠奶茶','#5d3a1a','drink'],[{x0:43,x1:50,z0:139,z1:147},'px','藥妝','#c2185b','store2'],
 [{x0:56,x1:68,z0:148.5,z1:157.7},'nz','咖啡','#2e5d34','cafe'],[{x0:69,x1:81,z0:148.5,z1:157.7},'nz','麵包坊','#8d5a2b','bakery'],[{x0:82,x1:94,z0:148.5,z1:157.7},'nz','鐵路便當','#1d4f9c','bento'],[{x0:129,x1:141,z0:148.5,z1:157.7},'nz','書報雜誌','#1d3f7a','books'],[{x0:142,x1:152.5,z0:148.5,z1:157.7},'nz','手機配件','#37474f','tech']];
YB=L2;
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
hang('↑ 月台 Platforms 1A/1B・2A/2B・3','↓ 出口 Exit　→ 置物櫃 Lockers',85,3.5,104,16,0);
hang('↑ 剪票口 Gates　→ 售票 Tickets','↓ 1F 公車・出口 Bus・Exit　↗ 轉運中心 Transfer Center',97.5,3.6,80,22,0);
// atrium: ticket windows, ad pillars, potted plants
for(let i=0;i<4;i++){const z=74+i*3.4;box(149.6,152.5,0,1.1,z,z+3,C(0xd8d2c4),'plain');box(149.6,149.7,1.1,2.6,z+.1,z+2.9,WHITE,{s:'glass'});col(149.6,152.5,z,z+3,0,2.6);textPlane(String(i+1),.6,.6,'#1c4f9c','#ffffff',149.55,2.9,z+1.5,-Math.PI/2);CLERKS.push([151.6,z+1.5,Math.PI/2,YB])}
textPlane('售票 Tickets',6,.9,'#1c4f9c','#ffffff',149.5,3.7,80.8,-Math.PI/2);box(149.6,152.5,3.2,4.2,74,87.6,C(0x2a2e33),'plain');
const ADS=[['台中 歡迎您','Welcome to Taichung','#0b5d3b'],['太陽餅之都','Sun Cake City','#c62828'],['綠空鐵道','Green Rail Trail','#1d4f9c']];
ADS.forEach(([a,b,c],i)=>{const x=62+i*35,z=92;box(x-.6,x+.6,0,2.8,z-.6,z+.6,C(0x2a2e33),'plain');col(x-.7,x+.7,z-.7,z+.7,0,3);for(const[ry,dz]of[[Math.PI,-.62],[0,.62]]){const cv2=document.createElement('canvas');cv2.width=256;cv2.height=512;const k=cv2.getContext('2d');const g=k.createLinearGradient(0,0,0,512);g.addColorStop(0,c);g.addColorStop(1,'#111');k.fillStyle=g;k.fillRect(0,0,256,512);k.fillStyle='#fff';k.font='bold 40px "Noto Sans TC",sans-serif';k.textAlign='center';k.fillText(a,128,210);k.font='22px sans-serif';k.fillText(b,128,260);const t=new THREE.CanvasTexture(cv2);t.colorSpace=THREE.SRGBColorSpace;boardAt(t,x,1.5,z+dz,1.05,2.2,ry)}});
for(const[x,z]of[[47,76],[47,92],[150.5,93],[80,74.5],[115,74.5]]){const p=new THREE.Mesh(new THREE.CylinderGeometry(.45,.35,.8,14),lmat(0x5b5f63));p.position.set(x,.4,z);S.add(p);const f=new THREE.Mesh(new THREE.IcosahedronGeometry(.75,1),lmat(0x3f7a35));f.position.set(x,1.4,z);f.scale.set(1,1.3,1);f.castShadow=true;S.add(f);col(x-.5,x+.5,z-.5,z+.5,0,2)}
YB=0;
// platform extras: vending machines, waiting rooms
for(const[zc,side]of[[113.5,1],[130.5,1],[145.25,1]]){for(const x of[40,180]){box(x,x+1,15.3,17.2,zc+side*2.2,zc+side*2.2+.8,C(0xc62828),'plain');quad('plain',[x+.1,16,zc+side*2.2-.01],[x+.9,16,zc+side*2.2-.01],[x+.9,17,zc+side*2.2-.01],[x+.1,17,zc+side*2.2-.01],[0,0,1,1],C(0xdfe9ef));col(x,x+1,zc+1.6,zc+3.2,15,18)}
 box(150,158,15.3,18,zc-2,zc+2,WHITE,{s:'glass'});box(150,158,18,18.15,zc-2,zc+2,C(0xdddddd),'plain');col(150,158,zc-2,zc+2,15,18);textPlane('候車室 Waiting Room',5,.6,'#1d3557','#fff',154,18.6,zc-2.05,Math.PI)}

for(const[i,s]of STAIRS.slice(0,3).entries())textPlane(`${['3','2A/2B','1A/1B'][i]}  月台  Platform`,8,1,'#1c4f9c','#ffffff',s.x0-.2,L2+3,(s.z0+s.z1)/2,-Math.PI/2);
// platform furniture: name boards, benches, signs
for(const[zc,ry]of[[109.7,Math.PI],[117.3,0],[126.7,Math.PI],[134.3,0],[141.2,Math.PI],[149.3,0]]){for(let x=-60;x<260;x+=60){if(x>90&&x<130)continue;
 const g=textPlane('臺中  Taichung',6,1.1,'#ffffff','#1d3557',x,18.2,zc,ry);box(x-3.1,x-2.95,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');box(x+2.95,x+3.1,15.3,18.8,zc-.08,zc+.08,C(0x777d83),'plain');
 const bz=zc+(ry?1.6:-1.6);box(x+8,x+12,15.75,15.85,bz-.3,bz+.3,C(0x2f6fb0),'plain');box(x+8.2,x+8.4,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain');box(x+11.6,x+11.8,15.3,15.75,bz-.2,bz+.2,C(0x666),'plain')}}
for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]])for(let x=-67;x<272;x+=1.2)box(x,x+.6,15.31,15.33,z0+.75,z0+1.05,C(0xf2c230),'plain'),box(x,x+.6,15.31,15.33,z1-1.05,z1-.75,C(0xf2c230),'plain');

endXF();
for(let i=_st0;i<STRUT.length;i++)for(const k of[0,1]){STRUT[i][k]=[STRUT[i][k][0]+SDX,STRUT[i][k][1],STRUT[i][k][2]+SDZ]}
// ---------- 新站西端入口：站前廣場 → 2F 大廳。Wide stairs, a glass lift and an outdoor escalator pair side by side (photos of the
// station; OSM escalators 1004874772 up / 1004874773 down), rising north-east through the opening in the west end into the 2F hall.
{const O=[89.2,-5.8],D=[0.911,0.413],FR={cx:O[0],cz:O[1],ax:D[0],az:D[1]},N=[-D[1],D[0]],RUN=8/Math.tan(Math.PI/6),H=L2;
 const g=new THREE.Group();g.position.set(O[0],0,O[1]);g.rotation.y=Math.atan2(-D[1],D[0]);S.add(g);// local x = t (up the flight), local z = o
 const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,...o}),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,rz=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.z=rz;o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const ang=Math.atan2(H,RUN),len=Math.hypot(RUN,H),seg=(a,b,r,m)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B),c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,L,10),m);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g.add(c)};
 const HR=M(0x1d1f22),steel=M(0x9aa1a6,{metalness:.6,roughness:.35}),stone=M(0xc9c5bc,{roughness:.85}),truss=M(0x7b8186,{metalness:.5,roughness:.45});
 // escalator pair (up at o 0, down at o -1.38): grey truss under the steps, glass balustrades, black handrails
 const steps=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});steps.wrapS=THREE.RepeatWrapping;steps.repeat.set(len/2,1);
 const SM=new THREE.MeshStandardMaterial({map:steps,roughness:.5,metalness:.5});
 for(const o of[0,-1.38]){add(new THREE.BoxGeometry(len,.06,1.0),SM,RUN/2,H/2+.25,o,ang);add(new THREE.BoxGeometry(len+1.2,.9,1.25),truss,RUN/2,H/2-.3,o,ang);walkStair(FR,0,RUN,o-.5,o+.5,0,H)}
 for(const o of[-2.05,.69]){add(new THREE.BoxGeometry(len,.85,.03),GL,RUN/2,H/2+.75,o,ang);seg([0,1.08,o],[RUN,H+1.08,o],.045,HR);ocol(FR,-.5,RUN+.5,o-.08,o+.08,0,H+1.2)}
 add(new THREE.BoxGeometry(len,.85,.03),GL,RUN/2,H/2+.75,-.69,ang);seg([0,1.08,-.69],[RUN,H+1.08,-.69],.045,HR);
 // glass lift between the escalators and the stairs
 add(new THREE.BoxGeometry(2.2,H+3.2,2.2),GL,5.5,(H+3.2)/2,2.1);add(new THREE.BoxGeometry(2.4,.3,2.4),steel,5.5,H+3.3,2.1);for(const[a,b]of[[-1.1,-1.1],[1.1,-1.1],[-1.1,1.1],[1.1,1.1]])add(new THREE.BoxGeometry(.1,H+3.2,.1),steel,5.5+a,(H+3.2)/2,2.1+b);
 ocol(FR,4.4,6.6,1.0,3.2,0,H+3.4);
 // wide stone stairs (o 3.4 .. 8.6) with a mid handrail and side cheek walls
 {const n=Math.round(H/.16),d=RUN/n;for(let i=0;i<n;i++){const y=(i+1)/n*H;add(new THREE.BoxGeometry(d+.02,.32,5.2),stone,(i+.5)*d,y-.16,6)}walkStair(FR,0,RUN,3.4,8.6,0,H);
  for(const o of[3.25,8.75]){add(new THREE.BoxGeometry(len,.9,.3),stone,RUN/2,H/2+.2,o,ang);ocol(FR,0,RUN,o-.15,o+.15,0,H+1.1)}seg([0,1,6],[RUN,H+1,6],.04,steel);for(const o of[3.25,8.75])seg([0,1.25,o],[RUN,H+1.25,o],.04,steel)}
 // landing slab into the hall (covers the part of the 2F opening beyond the flights)
 add(new THREE.BoxGeometry(5,.4,11.2),M(0xdedcd6,{roughness:.8}),RUN+2.5,H-.2,3.3);walkFloor(FR,RUN-.05,RUN+5,-2.3,8.9,H);}

CLERKS.forEach(c=>{c[0]+=SDX;c[1]+=SDZ});SHOPR.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});STAIRS.forEach(r=>{r.x0+=SDX;r.x1+=SDX;r.z0+=SDZ;r.z1+=SDZ});OPEN.forEach(r=>{r[0]+=SDX;r[1]+=SDX;r[2]+=SDZ;r[3]+=SDZ});
// skybridge from the transfer centre's north tip across 建國路, landing on the station's 2F hall through the fascia
{const bx0=SKYB[0]+SDX,bx1=SKYB[1]+SDX,z0=SKYZ+SDZ,z1=71+SDZ,G=C(0xdedcd6);box(bx0,bx1,L2-.5,L2+.09,z0,z1,G,{s:'plain',t:'floor'});box(bx0-.2,bx1+.2,12.1,12.6,z0,z1,C(0xf4f4f2),'plain');
 for(const x of[bx0,bx1-.15]){box(x,x+.15,L2+.09,12.1,z0,z1,WHITE,{s:'glass',k:'py'});box(x,x+.15,L2+.09,L2+1.1,z0,z1,C(0xc9ccce),'plain');col(x,x+.15,z0,z1,L2,12.1)}
 for(let z=z0+1;z<z1;z+=4)for(const x of[bx0,bx1-.15])box(x,x+.15,L2+.09,12.1,z-.06,z+.06,C(0xbfc3c6),'plain');
 for(const z of[z0+7,z1-7])for(const x of[bx0+.6,bx1-.6]){box(x-.45,x+.45,0,L2-.5,z-.45,z+.45,C(0xd9d7d0),'plain');col(x-.55,x+.55,z-.55,z+.55,0,L2-.5)}}
// ---------- 東段高架鐵路 + 精武車站: from the station the four tracks converge onto the two real mainlines (OSM rails 0/1) and run on a twin-track viaduct to 精武 and beyond ----------
const ELINE=(()=>{const R0=WORLD.rails[0].p,R1=WORLD.rails[1].p,XE=332,CONC=C(0xcfc9bc),TRK=C(0x77716a),RAIL=C(0x9aa0a6);
 const clip=P=>{const o=[];for(const p of P){o.push(p);if(p[0]>2300||p[1]<-1800)break}return o};
 const herm=(p0,d0,p1,d1,n=14)=>{const L=Math.hypot(p1[0]-p0[0],p1[1]-p0[1])*.55,o=[];for(let i=1;i<n;i++){const t=i/n,h1=2*t**3-3*t**2+1,h2=t**3-2*t**2+t,h3=-2*t**3+3*t**2,h4=t**3-t**2;o.push([h1*p0[0]+h2*d0[0]*L+h3*p1[0]+h4*d1[0]*L,h1*p0[1]+h2*d0[1]*L+h3*p1[1]+h4*d1[1]*L])}return o};
 const dir=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/L,(b[1]-a[1])/L]};
 const r0=clip(R0),r1=clip(R1);
 // track centrelines (world x,z): station straight → S-curve → mainline
 // west of the platforms (world x −14.5) the four tracks converge onto the two real mainlines (OSM rails 4 north / 5 south), clear of the 20號倉庫 row
 const XW=-14.5,R4=WORLD.rails[4].p.filter(p=>p[0]>-1400&&p[0]<=-149),R5=WORLD.rails[5].p.filter(p=>p[0]>-1400&&p[0]<=-102).reverse();
 const W1=[...R4,...herm(R4[R4.length-1],dir(R4[R4.length-2],R4[R4.length-1]),[XW,36.8],[1,0],16),[XW,36.8]],W2=[...R5,...herm(R5[R5.length-1],dir(R5[R5.length-2],R5[R5.length-1]),[XW,53.1],[1,0],12),[XW,53.1]];
 const zOn=(P,x)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0])}return null},mrg=(P,x)=>{const z=zOn(P,x),z2=zOn(P,x+1);return[[x,z],dir([x,z],[x+1,z2])]};
 const W0=(()=>{const[m,d]=mrg(W1,-110);return[m,...herm(m,d,[XW,20],[1,0],12),[XW,20]]})(),W3=(()=>{const[m,d]=mrg(W2,-96);return[m,...herm(m,d,[XW,69.5],[1,0],12),[XW,69.5]]})();
 const T1=[...W1,[XE,36.8],...herm([XE,36.8],[1,0],r0[0],dir(r0[0],r0[1])),...r0],T2=[...W2,[XE,53.1],...herm([XE,53.1],[1,0],r1[0],dir(r1[0],r1[1])),...r1];
 const cum=P=>{const c=[0];for(let i=1;i<P.length;i++)c.push(c[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));return c};
 const at=(P,c,s)=>{let i=1;while(i<P.length-1&&c[i]<s)i++;const a=P[i-1],b=P[i],seg=c[i]-c[i-1]||1,t=(s-c[i-1])/seg,dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,dx,dz]};
 // outer station tracks merge into the mainlines
 const c1=cum(T1),c2=cum(T2),s1=c1[W1.length]+60,s2=c2[W2.length]+60,m1=at(T1,c1,s1),m2=at(T2,c2,s2);
 const T0=[[-650,20],[XE,20],...herm([XE,20],[1,0],[m1[0],m1[1]],[m1[2],m1[3]],10)],T3=[[-650,69.5],[XE,69.5],...herm([XE,69.5],[1,0],[m2[0],m2[1]],[m2[2],m2[3]],10)];
 // ribbon helper: offset a polyline by d (left of travel direction = +normal)
 const norms=P=>P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L]});
 const strip=(P,o0,o1,y,mat,col,up=true)=>{const N=norms(P);for(let i=1;i<P.length;i++){const q=(k,o)=>[P[k][0]+N[k][0]*o,y,P[k][1]+N[k][1]*o];const pts=[q(i-1,o0),q(i,o0),q(i,o1),q(i-1,o1)];quadOut(mat,pts,[(pts[0][0]+pts[2][0])/2,y+(up?-5:5),(pts[0][2]+pts[2][2])/2],[0,0,1,1],col)}};
 const wallStrip=(P,o,y0,y1,mat,col,side)=>{const N=norms(P);for(let i=1;i<P.length;i++){const q=(k,y)=>[P[k][0]+N[k][0]*o,y,P[k][1]+N[k][1]*o];quadOut(mat,[q(i-1,y0),q(i,y0),q(i,y1),q(i-1,y1)],[P[i][0]+N[i][0]*(o-side*3),(y0+y1)/2,P[i][1]+N[i][1]*(o-side*3)],[0,0,1,1],col)}};
 const ptrack=P=>{if(P.length<2)return;strip(P,-1.6,1.6,14.75,'plain',TRK);wallStrip(P,-1.6,14.5,14.75,'plain',TRK,-1);wallStrip(P,1.6,14.5,14.75,'plain',TRK,1);for(const o of[-.72,.72]){strip(P,o-.05,o+.05,14.92,'plain',RAIL)}};
 // deck centreline: midpoint of the two mainlines, resampled every 8 m; station-side transition blends from the 4-track deck
 const mid=[];{const cA=cum(r0);for(let s=0;s<cA[cA.length-1];s+=8){const a=at(r0,cA,s);let best=null;for(let i=1;i<r1.length;i++){const p=r1[i-1],q=r1[i],ex=q[0]-p[0],ez=q[1]-p[1],l2=ex*ex+ez*ez||1,t=Math.max(0,Math.min(1,((a[0]-p[0])*ex+(a[1]-p[1])*ez)/l2)),x=p[0]+ex*t,z=p[1]+ez*t,d=Math.hypot(x-a[0],z-a[1]);if(!best||d<best[2])best=[x,z,d]}if(best[2]<8)mid.push([(a[0]+best[0])/2,(a[1]+best[1])/2])}}
 // 精武: platforms from OSM; the deck widens around them
 const JP=[[[1666.3,-639.1],[1762.9,-796.2],[1767.5,-793.4],[1670.9,-636.3]],[[1678.5,-631.4],[1775.2,-788.5],[1779.8,-785.7],[1683.1,-628.6]]],JC=[(1666.3+1779.8)/2,(-639.1+-785.7)/2];
 const JAX=dir(JP[0][0],JP[0][1]),JN=[-JAX[1],JAX[0]],tAt=p=>(p[0]-JC[0])*JAX[0]+(p[1]-JC[1])*JAX[1],JSK=[1e9,-1e9];
 const hwAt=p=>{const d=Math.hypot(p[0]-JC[0],p[1]-JC[1]);return d<95?13.5:d<125?13.5-(d-95)/30*7.5:6};
 const tr=[];for(let i=0;i<=8;i++){const t=i/8,x=XE+(mid[0][0]-XE)*t,z=44.75+(mid[0][1]-44.75)*t;tr.push([x,z,29-(29-6.5)*t])}
 const DK=[...tr.map(p=>[p[0],p[1]]),...mid.slice(1)],HW=[...tr.map(p=>p[2]),...mid.slice(1).map(hwAt)];
 {const N=norms(DK);for(let i=1;i<DK.length;i++){{const ta=tAt(DK[i-1]),tb=tAt(DK[i]);if(Math.abs(ta)<96&&Math.abs(tb)<96){JSK[0]=Math.min(JSK[0],ta,tb);JSK[1]=Math.max(JSK[1],ta,tb);continue}}const q=(k,s,y)=>[DK[k][0]+N[k][0]*HW[k]*s,y,DK[k][1]+N[k][1]*HW[k]*s];
   quadOut('plain',[q(i-1,-1,14.5),q(i,-1,14.5),q(i,1,14.5),q(i-1,1,14.5)],[DK[i][0],10,DK[i][1]],[0,0,1,1],CONC);
   quadOut('plain',[q(i-1,-1,12.5),q(i,-1,12.5),q(i,1,12.5),q(i-1,1,12.5)],[DK[i][0],20,DK[i][1]],[0,0,1,1],C(0xb9b4a9));
   for(const s of[-1,1]){quadOut('wall',[q(i-1,s,12.5),q(i,s,12.5),q(i,s,15.8),q(i-1,s,15.8)],[DK[i][0],13,DK[i][1]],[0,0,1,1],CONC);
    const r=(k,y)=>[DK[k][0]+N[k][0]*(HW[k]-.6)*s,y,DK[k][1]+N[k][1]*(HW[k]-.6)*s];quadOut('plain',[r(i-1,14.5),r(i,14.5),r(i,15.8),r(i-1,15.8)],[DK[i][0],15,DK[i][1]],[0,0,1,1],CONC);
    quadOut('plain',[q(i-1,s,15.8),q(i,s,15.8),r(i,15.8),r(i-1,15.8)],[DK[i][0],10,DK[i][1]],[0,0,1,1],CONC)}}
  // piers every ~24 m (two under the wide transition / station)
  for(let i=1;i<DK.length;i+=3){const p=DK[i],h=HW[i],offs=h>9?[-(h-3.5),h-3.5]:[0];if(Math.hypot(p[0]-JC[0],p[1]-JC[1])<102)continue;// 精武 has its own hammerhead piers
  for(const o of offs){const x=p[0]+N[i][0]*o,z=p[1]+N[i][1]*o;box(x-1.1,x+1.1,0,12.5,z-1.1,z+1.1,CONC,'plain');col(x-1.2,x+1.2,z-1.2,z+1.2,0,12.5)}}}
 [T0.slice(1),T1.slice(W1.length),T2.slice(W2.length),T3.slice(1)].forEach(ptrack);
 // west deck: spans the outermost tracks at each x, piers under it; beyond x −560 the generic OSM viaduct continues
 const deckZ=x=>{const zs=[W0,W1,W2,W3].map(P=>zOn(P,x)).filter(z=>z!==null),pad=x>-40?3.2+1.8*(x+40)/25.5:3.2;return zs.length?[Math.min(...zs)-pad,Math.max(...zs)+pad]:null};
 {let prev=null;for(let x=XW;x>=-566;x-=3){const d=deckZ(x);if(!d)continue;if(prev){const[x0,a]=prev,b=d,q=(xx,z,y)=>[xx,y,z];
   quadOut('plain',[q(x0,a[0],14.5),q(x,b[0],14.5),q(x,b[1],14.5),q(x0,a[1],14.5)],[x,10,(b[0]+b[1])/2],[0,0,1,1],CONC);quadOut('plain',[q(x0,a[0],12.5),q(x,b[0],12.5),q(x,b[1],12.5),q(x0,a[1],12.5)],[x,20,(b[0]+b[1])/2],[0,0,1,1],C(0xb9b4a9));
   for(const k of[0,1]){const sg=k?1:-1;quadOut('wall',[q(x0,a[k],12.5),q(x,b[k],12.5),q(x,b[k],15.8),q(x0,a[k],15.8)],[x,13,(b[0]+b[1])/2],[0,0,1,1],CONC);quadOut('plain',[q(x0,a[k]-sg*.6,14.5),q(x,b[k]-sg*.6,14.5),q(x,b[k]-sg*.6,15.8),q(x0,a[k]-sg*.6,15.8)],[x,15,(b[0]+b[1])/2],[0,0,1,1],CONC);quadOut('plain',[q(x0,a[k],15.8),q(x,b[k],15.8),q(x,b[k]-sg*.6,15.8),q(x0,a[k]-sg*.6,15.8)],[x,10,(b[0]+b[1])/2],[0,0,1,1],CONC)}}prev=[x,d]}
  for(let x=-40;x>-560;x-=24){const d=deckZ(x);if(!d)continue;const offs=d[1]-d[0]>15?[d[0]+3.5,d[1]-3.5]:[(d[0]+d[1])/2];for(const z of offs){box(x-1.1,x+1.1,0,12.5,z-1.1,z+1.1,CONC,'plain');col(x-1.2,x+1.2,z-1.2,z+1.2,0,12.5)}}}
 [W0,W1,W2,W3].forEach(P=>ptrack(P.filter(p=>p[0]>-570)));
 // 精武車站 (refs: real photos via ChatGPT search + refs/jingwu_gpt_street.jpg), walkable: 1F stair → 2F concourse (tickets, gates) → stairs → 3F side platforms.
 // Local frame: t along the line (JAX), o across (JN); platform A (o<0) beside the north line (eastbound T1), platform B (o>0) beside the south line (westbound T2).
 const ax=JAX,nx=JN,ry=Math.atan2(-ax[1],ax[0]),P2=(t,o,y)=>[JC[0]+ax[0]*t+nx[0]*o,y,JC[1]+ax[1]*t+nx[1]*o],JF={cx:JC[0],cz:JC[1],ax:ax[0],az:ax[1]};
 const Lp=184.4,SW2=11.1,HL=Lp/2+9,PA=[-9.95,-4.56],PB=[4.48,9.95],CY=8.9,CC=12.3,ST=[6,19],SA=[-8.6,-6.2],SB=[6.2,8.6],EH=[-14,2,-3,3];
 const g=new THREE.Group();g.position.set(JC[0],0,JC[1]);g.rotation.y=ry;S.add(g);
 const MC={};const mat=(c,o={})=>{const k=c+JSON.stringify(o);return MC[k]||(MC[k]=o.glass?new THREE.MeshStandardMaterial({color:c,transparent:true,opacity:.35,roughness:.1,metalness:.2,depthWrite:false}):new THREE.MeshLambertMaterial({color:c}))};
 const jb=(t0,t1,y0,y1,o0,o1,c,o={})=>{const m=new THREE.Mesh(new THREE.BoxGeometry(t1-t0,y1-y0,o1-o0),mat(c,o));m.position.set((t0+t1)/2,(y0+y1)/2,(o0+o1)/2);m.castShadow=!o.glass;m.receiveShadow=true;g.add(m);return m};
 // slab with rectangular holes: split into a grid at the hole edges
 const slab=(t0,t1,o0,o1,y0,y1,c,holes)=>{const ts=[...new Set([t0,t1,...holes.flatMap(h=>[h[0],h[1]])])].filter(v=>v>=t0&&v<=t1).sort((a,b)=>a-b),os=[...new Set([o0,o1,...holes.flatMap(h=>[h[2],h[3]])])].filter(v=>v>=o0&&v<=o1).sort((a,b)=>a-b);
  for(let i=1;i<ts.length;i++)for(let j=1;j<os.length;j++){const a=ts[i-1],b=ts[i],c0=os[j-1],c1=os[j];if(holes.some(h=>a>=h[0]&&b<=h[1]&&c0>=h[2]&&c1<=h[3]))continue;jb(a,b,y0,y1,c0,c1,c)}};
 const rail=(t0,t1,o0,o1,y)=>{jb(t0,t1,y,y+1.1,o0,o1,0xbfd3dd,{glass:true});jb(t0,t1,y+1.1,y+1.16,o0,o1,0x9aa1a7);ocol(JF,t0,t1,o0,o1,y,y+1.2)};
 const stairs=(t0,t1,o0,o1,y0,y1,c)=>{const n=Math.round((y1-y0)/.17),d=(t1-t0)/n;for(let i=0;i<n;i++){const y=y0+(i+1)/n*(y1-y0);jb(t0+i*d,t0+(i+1)*d,Math.max(y0,y-.35),y,o0,o1,c)}walkStair(JF,t0,t1,o0,o1,y0,y1)};
 const PH=[[ST[0],ST[1],SA[0],SA[1]],[ST[0],ST[1],SB[0],SB[1]]];
 // deck inside the station (replaces the ribbon there so it can have stair openings)
 slab(JSK[0],JSK[1],-13.5,13.5,12.5,14.5,0xcfc9bc,PH);for(const s of[-1,1]){jb(JSK[0],JSK[1],14.5,15.8,s>0?12.9:-13.5,s>0?13.5:-12.9,0xcfc9bc)}
 // platforms (slab 14.5–15.3) with the stair openings, yellow lines, name/direction boards
 slab(-92.2,92.2,-10.7,PA[1],14.5,15.3,0xd9d6cf,PH);slab(-92.2,92.2,PB[0],10.7,14.5,15.3,0xd9d6cf,PH);rail(-92.2,92.2,PA[0]-.1,PA[0],15.3);rail(-92.2,92.2,PB[1],PB[1]+.1,15.3);
 for(const[o,sd]of[[PA[1],-1],[PB[0],1]]){const a=o+sd*.6,b=o+sd*.9;jb(-91,91,15.3,15.31,Math.min(a,b),Math.max(a,b),0xf2c230)}
 for(const[o0,o1,sd,dirTxt]of[[PA[0],PA[1],-1,'往 太原・豐原'],[PB[0],PB[1],1,'往 臺中・彰化']]){const oc=(o0+o1)/2;
  for(let t=-70;t<80;t+=45){const P=P2(t,oc,17.4);textPlane('精武  Jingwu',5,1,'#ffffff','#1d3557',P[0],P[1],P[2],Math.atan2(-sd*nx[0],-sd*nx[1]));STRUT.push([P2(t-2.6,oc,15.3),P2(t-2.6,oc,16.9),.05]);STRUT.push([P2(t+2.6,oc,15.3),P2(t+2.6,oc,16.9),.05])}
  const Q=P2(ST[1]+3,oc,19.1);textPlane(dirTxt,4.2,.7,'#1d3557','#ffffff',Q[0],Q[1],Q[2],Math.atan2(-ax[0],-ax[1]));
  // railings round each platform stair opening (open toward the top of the stair, +t)
  const h=sd<0?SA:SB;rail(ST[0]-.1,ST[0],h[0],h[1],15.3);rail(ST[0],ST[1],h[0]-.1,h[0],15.3);rail(ST[0],ST[1],h[1],h[1]+.1,15.3);
  // benches
  for(let t=-60;t<70;t+=30){if(t>0&&t<25)continue;jb(t-1,t+1,.45+15.3,.53+15.3,oc-.25,oc+.25,0x2f6fb0);ocol(JF,t-1,t+1,oc-.3,oc+.3,15.3,15.9)}}
 walkFloor(JF,-92.2,92.2,PA[0],PA[1],15.3,PH);walkFloor(JF,-92.2,92.2,PB[0],PB[1],15.3,PH);walkFloor(JF,-92.2,92.2,PA[1],PB[0],14.65);
 // keep walkers on the station: louvre sides and platform ends
 for(const s of[-1,1]){ocol(JF,s>0?92.2:-92.8,s>0?92.8:-92.2,-11.6,11.6,14.5,20)}
 // 2F concourse: hollow box under the deck, glass band, floor opening for the street stair, gate line, ticketing
 slab(-28,28,-13,13,CY-.5,CY,0xd8d4cc,[EH]);slab(-28,28,-13,13,CC,CC+.12,0xe9e7e2,PH);
 for(const s of[-1,1]){jb(-28,28,CY,9.8,s*13-.2,s*13+.2,0xd2cfc8);jb(-28,28,9.8,11.6,s*13-.08,s*13+.08,0x8fb1c4,{glass:true});jb(-28,28,11.6,CC,s*13-.2,s*13+.2,0xd2cfc8);ocol(JF,-28,28,s*13-.3,s*13+.3,CY,CC);
  jb(s*28-.2,s*28+.2,CY,CC,-13,13,0xd2cfc8);ocol(JF,s*28-.3,s*28+.3,-13,13,CY,CC)}
 walkFloor(JF,-28,28,-13,13,CY,[EH],CC-.3);
 {const lm=new THREE.MeshBasicMaterial({color:0xfffbea});for(let t=-24;t<=24;t+=8)for(const o of[-8,0,8]){const l=new THREE.Mesh(new THREE.BoxGeometry(3,.04,.4),lm);l.position.set(t,CC-.03,o);g.add(l)}}
 // railings round the street-stair opening (open toward the top, +t)
 rail(EH[0]-.1,EH[0],EH[2],EH[3],CY);rail(EH[0],EH[1],EH[2]-.1,EH[2],CY);rail(EH[0],EH[1],EH[3],EH[3]+.1,CY);
 // fare gates at t=4: gate cabinets with gaps in the middle, glass barrier to the walls
 for(let o=-6;o<=6;o+=1.6){jb(3.8,4.6,CY,CY+1.05,o-.2,o+.2,0xbcc4cb);ocol(JF,3.8,4.6,o-.2,o+.2,CY,CY+1.2)}
 for(const s of[-1,1]){jb(4.1,4.3,CY,CY+1.2,s>0?6.4:-13,s>0?13:-6.4,0xbfd3dd,{glass:true});ocol(JF,4.0,4.4,s>0?6.4:-13,s>0?13:-6.4,CY,CY+1.3)}
 {const P=P2(4.5,0,CY+2.6);textPlane('剪票口 Gates  ←→  月台 Platforms',10,.8,'#1d3557','#ffffff',P[0],P[1],P[2],Math.atan2(-ax[0],-ax[1]))}
 // ticket machines along the -t wall and a ticket counter
 for(let o=-10;o<=-4;o+=1.5){jb(-27.8,-27,CY,CY+1.8,o-.5,o+.5,0x1d4f9c);ocol(JF,-27.9,-26.9,o-.5,o+.5,CY,CY+1.9)}
 jb(-27.6,-24,CY,CY+1.1,5,11,0xd8d2c4);ocol(JF,-27.6,-24,5,11,CY,CY+1.2);{const P=P2(-23.9,8,CY+2.3);textPlane('售票 Tickets',4,.7,'#1c4f9c','#ffffff',P[0],P[1],P[2],Math.atan2(ax[0],ax[1]))}
 {const P=P2(-27.7,-7,CY+2.5);textPlane('售票機 Ticket Machines',5,.6,'#1c4f9c','#ffffff',P[0],P[1],P[2],Math.atan2(ax[0],ax[1]))}
 // stairs: street → concourse (rising +t), concourse → each platform
 stairs(EH[0],EH[1],EH[2],EH[3],0,CY,0xa7a9ab);stairs(ST[0],ST[1],SA[0],SA[1],CY,15.3,0xa7a9ab);stairs(ST[0],ST[1],SB[0],SB[1],CY,15.3,0xa7a9ab);
 for(const[h,txt]of[[SA,'1 月台 往 太原・豐原'],[SB,'2 月台 往 臺中・彰化']]){const P=P2(ST[0]-.3,(h[0]+h[1])/2,CY+2.7);textPlane(txt,3.6,.55,'#1d3557','#ffffff',P[0],P[1],P[2],Math.atan2(-ax[0],-ax[1]))}
 // shell: arched section over both platforms, ends run past the platforms and curl upward into a rounded nose
 const shY=(w,t)=>{const u=Math.min(1,Math.max(0,(Math.abs(t)-(HL-11))/11));return 19.6+5.2*(1-w*w)+u*u*3.2},shW=t=>{const u=Math.min(1,Math.max(0,(Math.abs(t)-(HL-11))/11));return SW2*(1-.25*u*u)};
 const skyT=ctex(256,512,(k)=>{k.fillStyle='#7d8389';k.fillRect(0,0,256,512);k.fillStyle='#5f656b';for(let y=0;y<512;y+=64)k.fillRect(0,y,256,10);k.fillStyle='#eef4f8';for(let y=32;y<512;y+=128){k.beginPath();k.arc(128,y,34,0,6.3);k.fill()}});
 surf(28,48,(a,b)=>{const w=a*2-1,t=(b-.5)*2*HL;const P=P2(t,w*shW(t),shY(w,t));return[P[0],P[1],P[2],a,b*Math.round(HL*2/16)]},new THREE.MeshStandardMaterial({color:0xd4d8db,roughness:.5,metalness:.18,side:THREE.DoubleSide}),new THREE.MeshLambertMaterial({map:skyT,side:THREE.BackSide}));
 {const rib=new THREE.MeshLambertMaterial({color:0x4d5359});for(let t=-HL+6;t<=HL-6;t+=4.5){const pts=[];for(let i=0;i<=16;i++){const w=i/8-1;pts.push(new THREE.Vector3(t,shY(w,t)-.35,w*shW(t)))}g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.16,5),rib))}
  const lv=new THREE.MeshStandardMaterial({color:0xe2e5e7,roughness:.45,metalness:.2});for(const sd of[-1,1])for(let k=0;k<9;k++){const m=new THREE.Mesh(new THREE.BoxGeometry(HL*2-26,.2,.08),lv);m.position.set(0,16.2+k*.44,sd*(SW2+.15));m.castShadow=true;g.add(m)}
  for(const t of[-HL,HL]){const pts=[];for(let i=0;i<=20;i++){const w=i/10-1;pts.push(new THREE.Vector3(t,shY(w,t),w*shW(t)))}const m=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),30,.45,8),new THREE.MeshStandardMaterial({color:0xdfe3e6,roughness:.4,metalness:.5}));m.castShadow=true;g.add(m)}}
 // V-braces on the outer platform edges carrying the shell
 for(const sd of[-1,1])for(let t=-Lp/2+3,k=0;t<Lp/2-3;t+=6,k++){const b=P2(t,sd*10.4,15.3),top=P2(t+(k%2?3:-3),sd*(SW2-.2),shY(1,t)-.2);STRUT.push([b,top,.14])}
 // rust-orange girder band below the platforms (both faces, station length)
 for(const sd of[-1,1]){const o=sd*(13.5+.06);quadOut('plain',[P2(-Lp/2-6,o,11),P2(Lp/2+6,o,11),P2(Lp/2+6,o,14.6),P2(-Lp/2-6,o,14.6)],P2(0,0,13),[0,0,1,1],C(0x9b5a34))}
 // hammerhead piers + signage piers beside the street stair (vertical 精武車站 board, blue-white tiles)
 {const con=0xb9b6ae;for(let t=-Lp/2+8;t<Lp/2;t+=24){if(Math.abs(t)<30)continue;jb(t-1.3,t+1.3,0,9.2,-1.3,1.3,con);jb(t-1.3,t+1.3,9.2,12.5,-11,11,con);ocol(JF,t-1.4,t+1.4,-1.4,1.4,0,9)}
  const vt=document.createElement('canvas');vt.width=128;vt.height=512;{const k=vt.getContext('2d');k.fillStyle='#f6f7f8';k.fillRect(0,0,128,512);k.fillStyle='#1b8a9a';k.font='bold 92px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';[...'精武車站'].forEach((ch,i)=>k.fillText(ch,64,70+i*124))}
  const vtx=new THREE.CanvasTexture(vt);vtx.colorSpace=THREE.SRGBColorSpace;const vm=new THREE.MeshLambertMaterial({map:vtx,emissiveMap:vtx,side:THREE.DoubleSide});TXTM.push(vm);
  const tt=ctex(128,256,(k)=>{k.fillStyle='#1f5fa8';k.fillRect(0,0,128,256);k.fillStyle='#ffffff';for(let y=8;y<256;y+=24)for(let x=8;x<128;x+=24){k.beginPath();k.arc(x+6,y+6,5,0,6.3);k.fill()}});
  for(const[t,kind]of[[-17,'name'],[-17,'tile']])for(const s of(kind==='name'?[-1]:[1])){jb(t-1.2,t+1.2,0,CY-.5,s*4.5-1.2,s*4.5+1.2,con);ocol(JF,t-1.3,t+1.3,s*4.5-1.3,s*4.5+1.3,0,CY);
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(1.6,kind==='name'?5.2:4),kind==='name'?vm:new THREE.MeshLambertMaterial({map:tt}));pl.position.set(t-1.22,4.2,s*4.5);pl.rotation.y=-Math.PI/2;g.add(pl)}}
 // pedestrians: concourse, both platforms
 const npcPaths=[[P2(-24,-6,0),P2(2,-9,0),CY],[P2(-20,7,0),P2(24,9,0),CY],[P2(-80,(PA[0]+PA[1])/2,0),P2(80,(PA[0]+PA[1])/2,0),15.3],[P2(-70,(PB[0]+PB[1])/2,0),P2(85,(PB[0]+PB[1])/2,0),15.3]].map(([a,b,y])=>[a[0],a[2],b[0],b[2],y]);
 const stations=[{name:'臺中',stop:{T1:240.5,T2:84.5}},{name:'精武',frame:JF,platforms:[{id:1,o:PA,track:'T1',to:'太原・豐原'},{id:2,o:PB,track:'T2',to:'臺中・彰化'}],walk:[...P2(-24,0,0).filter((v,i)=>i!==1),Math.atan2(-ax[0],-ax[1])]}];
 return{T1,T2,cum,at,JC,stopT:[240.5,84.5],frame:JF,stations,npcPaths,deckZ}})();
// ---------- 後站: 20號倉庫群 (臺中驛第二貨物倉庫群, 1917–19)・綠空鐵道・舊臺中後站 (refs/houzhan_gpt_warehouse.png, 臺中市文化資產處 survey via ChatGPT) ----------
const HZP=[];{const NB=name=>WORLD.buildings.find(b=>b.n===name),bbx=p=>[Math.min(...p.map(q=>q[0])),Math.max(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[1]))];
 // textures: one 4 m brick bay (old red brick, mortar, pilaster, barred high window, whitewash patches), dark grey tiles, steel sliding door, cream plaster for the back station
 const brickT=ctex(256,256,(k)=>{k.fillStyle='#8f4f3a';k.fillRect(0,0,256,256);for(let y=0;y<256;y+=8){for(let x=(y/8%2)*8-8;x<256;x+=16){const v=(Math.sin(x*12.9+y*7.1)*43758)%1,c=130+Math.abs(v)*40|0;k.fillStyle=`rgb(${c+20},${c*.52|0},${c*.38|0})`;k.fillRect(x+1,y+1,14,6)}}
   k.fillStyle='rgba(225,220,205,.35)';k.fillRect(60,150,120,70);k.fillRect(30,40,40,60);k.fillStyle='#7a3f2e';k.fillRect(0,0,22,256);k.fillStyle='rgba(0,0,0,.25)';k.fillRect(22,0,4,256);
   k.fillStyle='#b7b2a6';k.fillRect(88,46,86,8);k.fillRect(88,108,86,8);k.fillStyle='#2b2f33';k.fillRect(94,54,74,54);k.fillStyle='#6d7276';for(let x=100;x<168;x+=10)k.fillRect(x,54,3,54);
   k.fillStyle='#7c7a74';k.fillRect(0,236,256,20)});
 const tileT=ctex(128,128,(k)=>{k.fillStyle='#57595a';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=16){k.fillStyle='#3f4142';k.fillRect(0,y,128,3);for(let x=(y/16%2)*10;x<128;x+=20){k.fillStyle='#4a4c4d';k.fillRect(x,y+3,2,13)}}});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#8a9096';k.fillRect(0,0,128,128);k.fillStyle='#6f757b';for(let x=4;x<128;x+=12)k.fillRect(x,0,3,128);k.fillStyle='rgba(120,70,40,.35)';k.fillRect(0,90,128,38);k.fillStyle='#55595d';k.fillRect(62,0,4,128)});
 const plasT=ctex(256,128,(k)=>{k.fillStyle='#ebe3cc';k.fillRect(0,0,256,128);k.fillStyle='#9a978f';k.fillRect(0,108,256,20);k.fillStyle='#868379';for(let y=112;y<128;y+=5)k.fillRect(0,y,256,1);
   k.fillStyle='#f6f2e4';k.fillRect(70,30,116,64);k.fillStyle='#4a5763';k.fillRect(76,36,50,52);k.fillRect(130,36,50,52);k.fillStyle='#dcd6c2';k.fillRect(126,36,4,52)});
 const MW=new THREE.MeshLambertMaterial({map:brickT,side:THREE.DoubleSide}),MR=new THREE.MeshLambertMaterial({map:tileT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),MP=new THREE.MeshLambertMaterial({map:plasT,side:THREE.DoubleSide}),MS=new THREE.MeshLambertMaterial({color:0x8e959b,side:THREE.DoubleSide});
 const B={},buf=m=>B[m.uuid]||(B[m.uuid]={m,p:[],u:[]});
 const q4=(m,a,b,c,d,U=1,V=1)=>{const o=buf(m);o.p.push(...a,...b,...c,...a,...c,...d);o.u.push(0,0,U,0,U,V,0,0,U,V,0,V)},tri=(m,a,b,c,U,V)=>{const o=buf(m);o.p.push(...a,...b,...c);o.u.push(0,0,U,0,U/2,V)};
 // walls of an axis-aligned block: brick bays every 4 m
 const walls=(m,x0,x1,z0,z1,y0,y1,bay=4)=>{const H=(y1-y0)/bay;for(const[a,b]of[[[x0,z0],[x1,z0]],[[x1,z0],[x1,z1]],[[x1,z1],[x0,z1]],[[x0,z1],[x0,z0]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]);q4(m,[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],L/bay,H)}};
 // gable roof along x or z with eave overhang; gable ends in the wall material
 const gable=(x0,x1,z0,z1,h,r,alongX,wm,rm=MR,ov=.6)=>{if(alongX){const zc=(z0+z1)/2;for(const[e,s]of[[z0-ov,-1],[z1+ov,1]]){const L=Math.hypot(r-h+ov*.6,(z1-z0)/2+ov);q4(rm,[x0-ov,h-ov*.6,e],[x1+ov,h-ov*.6,e],[x1+ov,r,zc],[x0-ov,r,zc],(x1-x0)/3,L/3)}for(const x of[x0,x1])tri(wm,[x,h,z0],[x,h,z1],[x,r,zc],(z1-z0)/4,(r-h)/4)}
  else{const xc=(x0+x1)/2;for(const e of[x0-ov,x1+ov]){const L=Math.hypot(r-h+ov*.6,(x1-x0)/2+ov);q4(rm,[e,h-ov*.6,z0-ov],[e,h-ov*.6,z1+ov],[xc,r,z1+ov],[xc,r,z0-ov],(z1-z0)/3,L/3)}for(const z of[z0,z1])tri(wm,[x0,h,z],[x1,h,z],[xc,r,z],(x1-x0)/4,(r-h)/4)}};
 // north (track-side) face: steel sliding doors, raised loading platform; collider
 const fittings=(x0,x1,z0,z1,doorStep=8)=>{for(let x=x0+3;x+3.2<x1-1;x+=doorStep)q4(MD,[x,.9,z0-.04],[x+3.2,.9,z0-.04],[x+3.2,3.6,z0-.04],[x,3.6,z0-.04]);
  box(x0,x1,0,.9,z0-1.3,z0,C(0xa8a49a),'plain');col(x0,x1,z0-1.3,z1,0,7);for(let x=x0+2;x<x1;x+=12)if(x+1.2<x1){q4(MD,[x,.9,z1+.04],[x+2.4,.9,z1+.04],[x+2.4,3.3,z1+.04],[x,3.3,z1+.04])}};
 const WHS=[];
 for(let n=20;n<=27;n++){const b=NB(n+'號倉庫');if(!b)continue;const[x0,x1,z0,z1]=bbx(b.p);
  if(n===20){// L-shaped: main hall along the track (steel trusses, ~40 m) + a shorter wing to the south-east
   walls(MW,-106.5,-65,56,73.5,0,4);gable(-106.5,-65,56,73.5,4,8.6,true,MW);fittings(-106.5,-65,56,73.5,7);walls(MW,-77.5,-65,73.5,84.4,0,3.6);gable(-77.5,-65,73.5,84.4,3.6,6.6,false,MW);col(-77.5,-65,73.5,84.4,0,7);WHS.push([-85.75,64.75]);continue}
  if(n===22){// rebuilt as a two-storey steel shed
   walls(MS,x0,x1,z0,z1,0,7.6);gable(x0,x1,z0,z1,7.6,9.4,true,MS,MS,.4);fittings(x0,x1,z0,z1,6);continue}
  const w=z1-z0,h=3.6,r=h+w/2*Math.tan(28*Math.PI/180);walls(MW,x0,x1,z0,z1,0,h);gable(x0,x1,z0,z1,h,r,true,MW);fittings(x0,x1,z0,z1,n===26||n===27?8:6.5);WHS.push([(x0+x1)/2,(z0+z1)/2])}
 // ornamental signs on the 20 號 hall front
 textPlane('20號倉庫',3.4,.9,'#3b2b22','#f1e6cf',-92,3.1,55.9,Math.PI);textPlane('Stock 20',2.6,.6,'#1f1f1f','#f4f0e6',-72,3.1,57.2,Math.PI);
 // 舊臺中後站 (中南驛): single storey, 22.4 × 8.2 m, walls 4.25 m, hipped dark-grey tile roof, front portico toward 復興路; additions to the west and north
 {const x0=-49.6,x1=-27.4,z0=88,z1=96.2,h=4.25,r=6.05,ov=.7;walls(MP,x0,x1,z0,z1,0,h,5.5);
  const hz=(z1-z0)/2+ov,zc=(z0+z1)/2,rx0=x0+hz,rx1=x1-hz,E=[[x0-ov,z0-ov],[x1+ov,z0-ov],[x1+ov,z1+ov],[x0-ov,z1+ov]],y=h-.4;
  q4(MR,[E[0][0],y,E[0][1]],[E[1][0],y,E[1][1]],[rx1,r,zc],[rx0,r,zc],8,2);q4(MR,[E[2][0],y,E[2][1]],[E[3][0],y,E[3][1]],[rx0,r,zc],[rx1,r,zc],8,2);tri(MR,[E[1][0],y,E[1][1]],[E[2][0],y,E[2][1]],[rx1,r,zc],3,2);tri(MR,[E[3][0],y,E[3][1]],[E[0][0],y,E[0][1]],[rx0,r,zc],3,2);
  col(x0,x1,z0,z1,0,7);
  // portico: posts + flat canopy, blue name board, entrance
  box(-46,-31,3.3,3.55,z1,z1+3,C(0xe6dfc9),'plain');for(let x=-45.6;x<=-31;x+=3.6){box(x-.18,x+.18,0,3.3,z1+2.7,z1+3.06,C(0xd8d0b8),'plain');col(x-.2,x+.2,z1+2.7,z1+3.1,0,3.3)}
  box(-41,-35.5,0,3,z1-.02,z1+.02,C(0x3a3f44),'plain');textPlane('臺中後站',5.2,.9,'#1f4e9c','#ffffff',-38.2,4.0,z1+3.08,0);
  // additions: west wing and north annex, flat roofs
  walls(MP,-56.9,-49.6,85,98,0,3.6,5.5);box(-57.2,-49.6,3.6,3.8,84.7,98.3,C(0x8b8c88),'plain');col(-56.9,-49.6,85,98,0,4);
  walls(MP,-39,-30.2,72.4,88,0,3.4,5.5);box(-39.3,-29.9,3.4,3.6,72.1,88,C(0x8b8c88),'plain');col(-39,-30.2,72.4,88,0,4);
  // forecourt: paving, bike racks
  fillPoly([[-58,98.5],[-26,98.5],[-26,108],[-58,108]],.07,'plaza');for(let x=-56;x<-48;x+=.9)box(x,x+.06,0,.8,101,102.6,C(0x6b7075),'plain')}
 // 綠空鐵道 strip between the viaduct and the warehouse lane: preserved track (ballast, sleepers, rails) half under the deck edge, grass with ornamental grasses, weathering-steel fence, lamps, benches
 {const P=[];for(let x=-250;x<=-62;x+=4){const d=ELINE.deckZ(x);if(d)P.push([x,d[1]-.8])}
  ribbon(P,3,.1,'gravel');for(const o of[-.54,.54])ribbon(P,.08,.24,'plain',C(0x8a7a6c),o);
  for(let i=0;i<P.length-1;i++){const[x,z]=P[i],[x2,z2]=P[i+1];for(let t=0;t<1;t+=.17){const sx=x+(x2-x)*t,sz=z+(z2-z)*t;box(sx-.1,sx+.1,.08,.18,sz-1,sz+1,C(0x5d4f43),'plain')}}
  const lane=x=>x>-214?51.6:60.2;
  for(let i=0;i<P.length-1;i++){const[x,z]=P[i],[x2,z2]=P[i+1],a=z+1.6,b=lane(x),a2=z2+1.6,b2=lane(x2);if(b-a>.5&&b2-a2>.5)quadOut('grass',[[x,.09,a],[x2,.09,a2],[x2,.09,b2],[x,.09,b]],[x,-5,a],[0,0,1,1],WHITE)}
  for(let x=-246;x<-64;x+=7){const d=ELINE.deckZ(x);if(!d)continue;const z=d[1]+1.2,b=lane(x);if(b-z<1)continue;TREES.push([x+1.5,z+(b-z)/2,.35+Math.abs(Math.sin(x))*.15])}
  for(let x=-240;x<-66;x+=26){const d=ELINE.deckZ(x);if(!d||lane(x)-d[1]<5)continue;LAMPS.push([x,lane(x)-1.2,Math.PI])}
  for(let x=-236;x<-70;x+=34){const z=lane(x)-.9;box(x-.9,x+.9,.42,.5,z-.25,z+.25,C(0x7b5a3c),'plain');for(const dx of[-.75,.75])box(x+dx-.05,x+dx+.05,0,.42,z-.2,z+.2,C(0x3d3f42),'plain');col(x-.9,x+.9,z-.3,z+.3,0,.6)}
  // low weathering-steel rail fence along the walk
  ribbon(P,.06,1,'plain',C(0x8a4b2a),1.7)}
 HZP.push(['舊臺中後站','2016 年新站啟用前的後站站房：一層樓、四坡灰瓦屋頂的戰後小車站，面向復興路，現在是歷史建築。',[-38,3,92],[25,18,45],26]);
 HZP.push(['綠空鐵道1908','鐵路高架化後，舊平面鐵道改造的線形公園，保留舊鐵軌與枕木，緊鄰 20 號倉庫群。',[-150,1,50],[-30,14,40],34]);
 for(const k in B){const o=B[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}}
// ---------- 宮原眼科 (1927, 中山路20號): two-storey red-brick shell with grey stone bands, arcade of brick arches toward 綠川東街, columned stone portico on 中山路,
// and the 2012 faceted dark-glass "crystal" volume on top (refs/miyahara_photos.png + ChatGPT survey). Walls are real extrusions with openings so they read up close.
{const PB=WORLD.buildings.find(b=>b.k==='brick');if(PB){const A=PB.p[1],B0=PB.p[0],LEN=Math.hypot(B0[0]-A[0],B0[1]-A[1]),u=[(B0[0]-A[0])/LEN,(B0[1]-A[1])/LEN],n=[-u[1],u[0]],DEP=12.4,D=.45;
 const g=new THREE.Group();g.position.set(A[0],0,A[1]);g.rotation.y=Math.atan2(-u[1],u[0]);S.add(g);const W2=(x,y,z)=>[A[0]+u[0]*x+n[0]*z,y,A[1]+u[1]*x+n[1]*z],FR={cx:A[0],cz:A[1],ax:u[0],az:u[1]};
 const rep=(t,r)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);return t};
 const brickT=rep(ctex(256,256,(k)=>{k.fillStyle='#b6a18d';k.fillRect(0,0,256,256);const cs=['#9d533f','#754338','#b76c52','#8e4a38','#a85d46'];for(let y=0,r=0;y<256;y+=11,r++)for(let x=(r%2)*12-24;x<256;x+=24){k.fillStyle=cs[Math.floor(Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1*5)];k.fillRect(x+1,y+1,22,9)}
   k.fillStyle='rgba(60,30,20,.10)';for(let i=0;i<30;i++)k.fillRect((i*73)%256,(i*41)%256,18,8)}),1/1.4);
 const stone=new THREE.MeshLambertMaterial({color:0xc5bbaa}),MB=new THREE.MeshLambertMaterial({map:brickT}),wood=new THREE.MeshLambertMaterial({color:0x48352a});
 const winT=ctex(64,128,(k)=>{k.fillStyle='#2a2622';k.fillRect(0,0,64,128);k.fillStyle='#3e4a50';k.fillRect(6,6,24,56);k.fillRect(34,6,24,56);k.fillRect(6,66,24,56);k.fillRect(34,66,24,56);k.fillStyle='rgba(255,220,160,.35)';k.fillRect(6,66,52,56)});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#48352a';k.fillRect(0,0,128,128);k.fillStyle='#e8c98e';k.fillRect(12,14,46,100);k.fillRect(70,14,46,100);k.fillStyle='#48352a';for(let y=14;y<114;y+=25){k.fillRect(12,y,46,3);k.fillRect(70,y,46,3)}});
 const shopT=ctex(512,128,(k)=>{k.fillStyle='#3b2a20';k.fillRect(0,0,512,128);for(let x=8;x<512;x+=84){k.fillStyle='#f3d9a4';k.fillRect(x,20,72,92);k.fillStyle='#b5562d';for(let y=30;y<108;y+=16)k.fillRect(x+4,y,64,4);k.fillStyle='#7a3b26';for(let y=34;y<108;y+=16)for(let i=0;i<8;i++)k.fillRect(x+6+i*8,y-6,5,6)}});
 const MW=new THREE.MeshLambertMaterial({map:winT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),MS=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MBp=new THREE.MeshLambertMaterial({color:0x8e4a38});TXTM.push(MS);
 const bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=o.receiveShadow=true;g.add(o);return o};
 // facade with openings: holes {c, y, w, h, arch, fill}; infill planes sit inside the reveal
 const facade=(len,h,holes,pos,ry)=>{const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(len,0),new THREE.Vector2(len,h),new THREE.Vector2(0,h)]);
  for(const o of holes){const x=o.c-o.w/2,p=new THREE.Path();p.moveTo(x,o.y);p.lineTo(x+o.w,o.y);if(o.arch){p.lineTo(x+o.w,o.y+o.h-o.w/2);p.absarc(o.c,o.y+o.h-o.w/2,o.w/2,0,Math.PI,false)}else p.lineTo(x+o.w,o.y+o.h),p.lineTo(x,o.y+o.h);p.lineTo(x,o.y);sh.holes.push(p)}
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),MB);m.position.set(...pos);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;g.add(m);
  for(const o of holes){if(!o.fill)continue;const f=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.arch?o.h-o.w/2:o.h),o.fill);f.position.set(o.c,o.y+(o.arch?o.h-o.w/2:o.h)/2,D*.6);m.add(f);
   if(o.sill){const s=new THREE.Mesh(new THREE.BoxGeometry(o.w+.3,.12,.3),stone);s.position.set(o.c,o.y-.06,-.08);m.add(s);const t=new THREE.Mesh(new THREE.BoxGeometry(o.w+.2,.16,.12),stone);t.position.set(o.c,o.y+o.h+.08,-.02);m.add(t)}}
  return m};
 const H=9.2,arc=[],win2=[];for(let i=0;i<7;i++)arc.push({c:2.9+i*4.17,y:0,w:2.6,h:3.7,arch:true});for(let i=0;i<13;i++)win2.push({c:1.6+i*2.3,y:5.7,w:1.0,h:2.1,fill:MW,sill:true});
 facade(LEN,H,[...arc,...win2],[0,0,0],0);
 // 中山路 face: portico door in the middle, an arch into the arcade, a shop arch, four windows upstairs around a stone plaque
 facade(DEP,H,[{c:2,y:0,w:2.2,h:3.5,arch:true},{c:6.2,y:0,w:2.8,h:3.6,fill:MD},{c:10.4,y:0,w:2.2,h:3.5,arch:true,fill:MS},...[1.6,3.8,8.6,10.8].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true}))],[D,0,0],-Math.PI/2);
 facade(LEN,H,[2,8,14,20,26].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true})),[0,0,DEP-D],0);facade(DEP,H,[3,9].map(c=>({c,y:5.7,w:1.0,h:2.1,fill:MW,sill:true})),[LEN,0,0],-Math.PI/2);
 // stone bands: plinth, floor band, cornice; brick parapet with stone coping
 for(const[y0,y1,p]of[[0,.55,.1],[4.55,4.85,.14],[8.75,9.25,.32],[9.95,10.1,.2]]){bx(-p,LEN+p,y0,y1,-p,.05,stone);bx(-p,LEN+p,y0,y1,DEP-.05,DEP+p,stone);bx(-p,.05,y0,y1,-p,DEP+p,stone);bx(LEN-.05,LEN+p,y0,y1,-p,DEP+p,stone)}
 for(const[z0,z1]of[[0,D],[DEP-D,DEP]])bx(0,LEN,9.25,9.95,z0,z1,MBp);for(const[x0,x1]of[[0,D],[LEN-D,LEN]])bx(x0,x1,9.25,9.95,0,DEP,MBp);
 for(let i=0;i<8;i++){const x=.8+i*4.17;bx(x-.35,x+.35,.55,8.75,-.14,0,MBp)}
 // arcade behind the arches: shop fronts, timber ceiling with warm lamps, stone floor
 {const s=new THREE.Mesh(new THREE.PlaneGeometry(LEN-1,3.9),MS);s.position.set(LEN/2,1.95,3.05);g.add(s);bx(D,LEN-D,4.1,4.3,D,3.1,wood);bx(D,LEN-D,0,.3,D,3.1,new THREE.MeshLambertMaterial({color:0xbdb2a0}));bx(D,LEN-D,0,9.2,3.1,DEP-D,new THREE.MeshLambertMaterial({color:0x6b4a36}));
  const lm=new THREE.MeshBasicMaterial({color:0xffd59a});for(let x=2.9;x<LEN;x+=4.17){const l=new THREE.Mesh(new THREE.SphereGeometry(.18,8,6),lm);l.position.set(x,3.8,1.7);g.add(l)}}
 // 中山路 portico: two stone columns, entablature with the name, steps; stone plaque above
 {for(const z of[4.6,7.8]){bx(-1.3,-.6,0,4,z-.35,z+.35,stone);bx(-1.45,-.45,3.75,4.05,z-.5,z+.5,stone)}bx(-1.6,0,4.05,5.1,3.7,8.7,stone);bx(-1.8,0,5.1,5.3,3.5,8.9,stone);for(let i=0;i<3;i++)bx(-1.6+i*.35,0,i*.15,(i+1)*.15,4,8.4,stone);
  bx(-.15,0,5.6,8.4,4.5,7.9,stone);const P=W2(-1.62,4.58,6.2);textPlane('宮原眼科',3.6,.75,'#c5bbaa','#3a2a1e',P[0],P[1],P[2],Math.atan2(-u[0],-u[1]));
  const Q=W2(-.18,7.0,6.2);textPlane('宮原眼科',2.4,.9,'#8f8676','#f4ead6',Q[0],Q[1],Q[2],Math.atan2(-u[0],-u[1]));for(const z of[4.6,7.8])ocol(FR,-1.35,-.55,z-.4,z+.4,0,4)}
 // 2012 crystal: faceted dark glass with a diamond steel lattice, bulging slightly at mid height, flat top
 {const latT=rep(ctex(256,256,(k)=>{const gr=k.createLinearGradient(0,0,256,256);gr.addColorStop(0,'#6f8590');gr.addColorStop(.5,'#53636b');gr.addColorStop(1,'#3f4d54');k.fillStyle=gr;k.fillRect(0,0,256,256);k.strokeStyle='#30383d';k.lineWidth=7;k.beginPath();k.moveTo(0,0);k.lineTo(256,256);k.moveTo(256,0);k.lineTo(0,256);k.stroke();k.strokeStyle='rgba(255,255,255,.18)';k.lineWidth=2;k.beginPath();k.moveTo(0,128);k.lineTo(256,128);k.stroke()}),1);
  const MG=new THREE.MeshStandardMaterial({map:latT,roughness:.18,metalness:.55,side:THREE.DoubleSide});TXTM.push(MG);const ring=(y,i)=>[[i,y,i],[LEN-i,y,i],[LEN-i,y,DEP-i],[i,y,DEP-i]],R=[ring(10.1,.35),ring(13.6,-.2),ring(17.2,3.1)];
  const pos=[],uv=[];for(let r=1;r<R.length;r++)for(let k=0;k<4;k++){const a=R[r-1][k],b=R[r-1][(k+1)%4],c=R[r][(k+1)%4],d=R[r][k],Lb=Math.hypot(b[0]-a[0],b[2]-a[2]),U=Lb/5,V=(r===1?3.5:4)/5;pos.push(...a,...b,...c,...a,...c,...d);uv.push(0,0,U,0,U,V,0,0,U,V,0,V)}
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.computeVertexNormals();const gm=new THREE.Mesh(gg,MG);gm.castShadow=true;g.add(gm);
  bx(3.1,LEN-3.1,17.15,17.35,3.1,DEP-3.1,new THREE.MeshLambertMaterial({color:0x30383d}));const st=new THREE.MeshLambertMaterial({color:0x30383d});
  for(let k=0;k<4;k++)for(let r=1;r<3;r++){const a=new THREE.Vector3(...R[r-1][k]),b=new THREE.Vector3(...R[r][k]);const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.09,5),st);g.add(t)}
  for(let k=0;k<4;k++){const a=new THREE.Vector3(...R[1][k]),b=new THREE.Vector3(...R[1][(k+1)%4]);g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(a,b),1,.08,5),st))}}
 // walkable arcade: only the brick piers and the shop line block you
 ocol(FR,D,LEN,3.05,DEP,0,10);ocol(FR,0,D,3.1,DEP,0,10);ocol(FR,LEN-D,LEN,0,DEP,0,10);
 for(let i=0;i<=7;i++){const a=i===0?0:2.9+(i-1)*4.17+1.3,b=i===7?LEN:2.9+i*4.17-1.3;if(b>a)ocol(FR,a,b,0,D,0,10)}ocol(FR,0,D,0,.9,0,10)}}
// ---------- 東區 East District: 帝國製糖廠・湧泉公園・LaLaport・iFG遠雄(原新時代)・樂成宮 ----------
// ---------- iFG 遠雄廣場台中店 (原 大魯閣新時代 TAROKO MALL, 復興路四段186號): 11 floors (~48 m), light-grey panel box, glass drum on the 復興路/大智路 corner,
// curved glass bulge over a recessed, column-lined entrance on 復興路 (refs/ifg_gpt_street.png + ChatGPT web survey). Same building: only the signage changed in 2026.
{const b=WORLD.buildings.find(b=>b.n==='大魯閣新時代');if(b){const P=b.p,HM=48,G1=6,EN=12;
 const panT=ctex(256,256,(k)=>{k.fillStyle='#c8cbcc';k.fillRect(0,0,256,256);for(let y=0;y<256;y+=32)for(let x=0;x<256;x+=64){const v=Math.abs(Math.sin(x*3.1+y*7.7)*43758)%1;k.fillStyle=`rgb(${196+v*14|0},${199+v*14|0},${200+v*14|0})`;k.fillRect(x+2,y+2,60,28)}k.fillStyle='rgba(0,0,0,.07)';for(let y=0;y<256;y+=32)k.fillRect(0,y+30,256,2);
   k.fillStyle='#626c73';k.fillRect(0,118,256,14);k.fillStyle='rgba(255,255,255,.08)';k.fillRect(0,0,256,40)});
 const glsT=ctex(256,256,(k)=>{const g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fb3c6');g.addColorStop(.5,'#4d8298');g.addColorStop(1,'#2f5e72');k.fillStyle=g;k.fillRect(0,0,256,256);
   k.fillStyle='rgba(255,255,255,.12)';k.beginPath();k.moveTo(0,40);k.lineTo(256,0);k.lineTo(256,30);k.lineTo(0,90);k.fill();k.fillStyle='#a5afb5';for(let x=0;x<256;x+=32)k.fillRect(x,0,3,256);for(let y=0;y<256;y+=64)k.fillRect(0,y,256,5)});
 // storefront bay (2.4 m × 6 m): aluminium mullions, transom, lit displays, kick plate
 const shopT=ctex(512,320,(k)=>{k.fillStyle='#a5afb5';k.fillRect(0,0,512,320);for(let b=0;b<4;b++){const x0=b*128;const g=k.createLinearGradient(0,8,0,64);g.addColorStop(0,'#58707c');g.addColorStop(1,'#33434b');k.fillStyle=g;k.fillRect(x0+6,8,116,56);
   const bg=['#efe6d6','#e9eef0','#f3e9e1','#e6e3da'][b];k.fillStyle=bg;k.fillRect(x0+6,72,116,220);k.fillStyle='rgba(255,230,180,.35)';k.fillRect(x0+6,72,116,220);
   if(b===0){for(const mx of[30,64,98]){k.fillStyle='#d8d2c8';k.beginPath();k.arc(x0+mx,120,9,0,6.3);k.fill();k.fillStyle=['#6d7f96','#b89a7a','#3d3d3d'][mx%3];k.fillRect(x0+mx-12,132,24,70);k.fillStyle='#555';k.fillRect(x0+mx-2,202,4,60)}}
   if(b===1){k.fillStyle='#bfc6ca';for(let y=110;y<280;y+=36)k.fillRect(x0+14,y,100,4);for(let y=110;y<280;y+=36)for(let x=18;x<110;x+=16){k.fillStyle=['#c9b38f','#9fb3c2','#d6a6a0','#8fa889'][(x+y)%4];k.fillRect(x0+x,y-22,11,22)}}
   if(b===2){k.fillStyle='#7d6a5a';k.fillRect(x0+20,180,88,8);k.fillStyle='#d9c4a7';k.fillRect(x0+26,130,76,50);k.fillStyle='#4a5b6b';k.font='bold 22px sans-serif';k.fillText('SALE',x0+36,164)}
   if(b===3){k.fillStyle='#c8b08a';k.fillRect(x0+18,200,92,60);k.fillStyle='#f6f2ea';for(let x=24;x<104;x+=20){k.beginPath();k.arc(x0+x,190,8,0,6.3);k.fill()}}
   k.fillStyle='rgba(255,255,255,.22)';k.beginPath();k.moveTo(x0+6,72);k.lineTo(x0+50,72);k.lineTo(x0+6,170);k.fill();k.fillStyle='#a5afb5';k.fillRect(x0,64,128,8);k.fillRect(x0+62,72,4,220);k.fillRect(x0,0,6,320);k.fillStyle='#5d666c';k.fillRect(x0,292,128,28)}});
 const MP=new THREE.MeshLambertMaterial({map:panT,side:THREE.DoubleSide}),MG=new THREE.MeshLambertMaterial({map:glsT,side:THREE.DoubleSide}),MSH=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MC=new THREE.MeshLambertMaterial({color:0xe4e5e4}),MR=new THREE.MeshLambertMaterial({color:0x9a9d9f,side:THREE.DoubleSide});TXTM.push(MG,MSH);
 const Bf={},buf=m=>Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]}),q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=buf(m);o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 // the corner drum replaces the rounded corner of the footprint; the 復興路 front is the two edges between x 159 and 189
 const DC=[203.4,169.4],DR=5.8,FR=[[159.3,161.7],[171.2,161.6],[188.7,166.6]],isFront=(a,b2)=>FR.some((p,i)=>i&&Math.hypot(p[0]-b2[0],p[1]-b2[1])<.5&&Math.hypot(FR[i-1][0]-a[0],FR[i-1][1]-a[1])<.5);
 const SL=[];const slab=(a,c,nx,nz,y0,y1,o0,o1,m)=>{const P4=(p,o,y)=>[p[0]+nx*o,y,p[1]+nz*o],L=Math.hypot(c[0]-a[0],c[1]-a[1]);q4(m,P4(a,o1,y0),P4(c,o1,y0),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y1),P4(c,o0,y1),P4(c,o1,y1),P4(a,o1,y1),L/4,1);q4(m,P4(a,o0,y0),P4(c,o0,y0),P4(c,o1,y0),P4(a,o1,y0),L/4,1);
  q4(m,P4(a,o0,y0),P4(a,o1,y0),P4(a,o1,y1),P4(a,o0,y1));q4(m,P4(c,o0,y0),P4(c,o1,y0),P4(c,o1,y1),P4(c,o0,y1))};
 const MBand=new THREE.MeshLambertMaterial({color:0x626c73,side:THREE.DoubleSide}),MSoff=new THREE.MeshLambertMaterial({color:0xe9ebec,side:THREE.DoubleSide});
 const nrmOut=(a,b2)=>{const L=Math.hypot(b2[0]-a[0],b2[1]-a[1]);let nx=(b2[1]-a[1])/L,nz=-(b2[0]-a[0])/L;const mx=(a[0]+b2[0])/2,mz=(a[1]+b2[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}return[nx,nz,L]};
 for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length];if(Math.hypot(a[0]-DC[0],a[1]-DC[1])<DR+.6&&Math.hypot(c[0]-DC[0],c[1]-DC[1])<DR+.6)continue;const[nx,nz,L]=nrmOut(a,c);
  const W=(y0,y1,m,du,dv,o=0)=>q4(m,[a[0]-nx*o,y0,a[1]-nz*o],[c[0]-nx*o,y0,c[1]-nz*o],[c[0]-nx*o,y1,c[1]-nz*o],[a[0]-nx*o,y1,a[1]-nz*o],L/du,(y1-y0)/dv,0,y0/dv);
  const street=nz<-.5||nx>.7,y1st=G1;
  if(isFront(a,c)){W(0,G1,MSH,9.6,G1,4);W(G1,EN,MG,4,4.4,4);q4(MSoff,[a[0],EN,a[1]],[c[0],EN,c[1]],[c[0]-nx*4,EN,c[1]-nz*4],[a[0]-nx*4,EN,a[1]-nz*4],1,1);slab(a,c,nx,nz,G1-.25,G1+.15,-4,-3.6,MBand);W(EN,HM,MP,16,8.8)}
  else if(street){W(0,G1,MSH,9.6,G1);W(G1,HM,MP,16,8.8);const mz=(a[1]+c[1])/2,mxx=(a[0]+c[0])/2;if(L>6&&!(mz<172&&mxx>150&&mxx<200))slab(a,c,nx,nz,G1-.9,G1-.55,0,2.2,MSoff)}else W(0,HM,MP,16,8.8);
  if(L>4)for(let y=G1+8.8;y<HM-2;y+=8.8)slab(a,c,nx,nz,y,y+.5,0,.35,MBand);slab(a,c,nx,nz,HM-.6,HM+1.2,0,.25,MBand)}
 // roof slab + parapet + plant rooms
 fillPoly(P,HM,'plain',C(0x9a9d9f));wallQuads(P,HM,HM+1.2,'plain',C(0xb7babc),L=>[0,0,1,1]);
 for(const[x0,x1,z0,z1,h]of[[140,170,205,235,5],[178,196,220,244,3.5],[130,150,240,250,2.5]]){box(x0,x1,HM,HM+h,z0,z1,C(0xa6a9ab),'plain')}
 // glass drum on the corner, taller than the box, with a ring cap
 {const g=new THREE.CylinderGeometry(DR,DR,HM+7,36,1,true);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*9,uv.getY(i)*12);const m=new THREE.Mesh(g,MG);m.position.set(DC[0],(HM+7)/2,DC[1]);m.castShadow=true;S.add(m);
  for(let y=G1;y<HM+6;y+=4.4){const r=new THREE.Mesh(new THREE.CylinderGeometry(DR+.18,DR+.18,.22,36,1,true),MBand);r.position.set(DC[0],y,DC[1]);S.add(r)}
  {const bs=new THREE.Mesh(new THREE.CylinderGeometry(DR+.25,DR+.25,G1,36,1,true),MSH);const uv2=bs.geometry.attributes.uv;for(let i=0;i<uv2.count;i++)uv2.setX(i,uv2.getX(i)*4);bs.position.set(DC[0],G1/2,DC[1]);S.add(bs)}
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(DR+.3,DR+.3,1.2,36),MC);cap.position.set(DC[0],HM+7.6,DC[1]);S.add(cap);const top=new THREE.Mesh(new THREE.CircleGeometry(DR,36),MR);top.rotation.x=-Math.PI/2;top.position.set(DC[0],HM+7,DC[1]);S.add(top);col(DC[0]-DR,DC[0]+DR,DC[1]-DR,DC[1]+DR,0,HM)}
 // curved glass bulge above the entrance (floors 3–7) with a white soffit and roof, big white columns below
 {const pts=[];let tot=0;const seg=[];for(let i=1;i<FR.length;i++){const L=Math.hypot(FR[i][0]-FR[i-1][0],FR[i][1]-FR[i-1][1]);seg.push([FR[i-1],FR[i],tot,L]);tot+=L}
  const at=s=>{for(const[a,c,t0,L]of seg)if(s<=t0+L+1e-6){const u=(s-t0)/L,[nx,nz]=nrmOut(a,c);return[a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u,nx,nz]}};
  const N=24,B=3,Y0=EN+.6,Y1=34;for(let i=0;i<=N;i++){const s=tot*i/N,[x,z,nx,nz]=at(Math.min(s,tot-1e-3)),bo=B*Math.sin(Math.PI*i/N)+.3;pts.push([x+nx*bo,z+nz*bo,x,z])}
  for(let i=1;i<pts.length;i++){const a=pts[i-1],c=pts[i],du=Math.hypot(c[0]-a[0],c[1]-a[1])/4;q4(MG,[a[0],Y0,a[1]],[c[0],Y0,c[1]],[c[0],Y1,c[1]],[a[0],Y1,a[1]],du,(Y1-Y0)/4.4,(i-1)*du);
   for(const y of[Y0,Y1])q4(MC,[a[2],y,a[3]],[c[2],y,c[3]],[c[0],y,c[1]],[a[0],y,a[1]],1,1);
   const ox=(p,k)=>{const dx=p[0]-p[2],dz=p[1]-p[3],l=Math.hypot(dx,dz)||1;return[p[0]+dx/l*k,p[1]+dz/l*k]};for(let y=Y0+4.4;y<Y1-1;y+=4.4){const a2=ox(a,.45),c2=ox(c,.45);q4(MBand,[a[0],y,a[1]],[c[0],y,c[1]],[c2[0],y,c2[1]],[a2[0],y,a2[1]]);q4(MBand,[a2[0],y,a2[1]],[c2[0],y,c2[1]],[c2[0],y-.18,c2[1]],[a2[0],y-.18,a2[1]])}}
  for(let s=3;s<tot-1;s+=5.6){const[x,z,nx,nz]=at(s),m=new THREE.Mesh(new THREE.CylinderGeometry(.65,.65,EN,16),MC);m.position.set(x+nx*.2,EN/2,z+nz*.2);m.castShadow=true;S.add(m);for(const[yy,h,r]of[[.25,.5,.95],[EN-.35,.7,.9]]){const k2=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,16),MC);k2.position.set(x+nx*.2,yy,z+nz*.2);S.add(k2)}
   {const dl=new THREE.Mesh(new THREE.CircleGeometry(.3,12),new THREE.MeshBasicMaterial({color:0xfff4d8}));dl.rotation.x=Math.PI/2;dl.position.set(x-nx*2,EN-.03,z-nz*2);S.add(dl)}
   if(Math.round(s/5.6)%2===0){const rd=new THREE.Mesh(new THREE.CylinderGeometry(1.3,1.3,2.6,20,1,true),new THREE.MeshStandardMaterial({color:0x9fc1cf,transparent:true,opacity:.45,roughness:.1,metalness:.3,side:THREE.DoubleSide}));rd.position.set(x-nx*3.3,1.3,z-nz*3.3);S.add(rd);const rt=new THREE.Mesh(new THREE.CylinderGeometry(1.4,1.4,.25,20),MBand);rt.position.set(x-nx*3.3,2.72,z-nz*3.3);S.add(rt)}col(x-.7,x+.7,z-.7,z+.7,0,EN)}
  const[mx,mz,nx,nz]=at(tot*.5);textPlane('iFG 遠雄廣場  台中店',16,1.9,'#8b1a1a','#ffffff',mx+nx*(B+.45),Y0+1.3,mz+nz*(B+.45),Math.atan2(nx,nz));
  const[sx,sz,snx,snz]=at(tot*.82);textPlane('iFG',6,2.6,'#8b1a1a','#ffffff',sx+snx*.6,42,sz+snz*.6,Math.atan2(snx,snz))}
 // tenants and services (generic, 2026 directory: cinema 4F, bowling 10F, batting 7F, skating 6F)
 const sb=(t,w,h,bg,fg,x,y,z,ry)=>{textPlane(t,w,h,bg,fg,x,y,z,ry);const nx2=Math.sin(ry),nz2=Math.cos(ry),f=new THREE.Mesh(new THREE.BoxGeometry(w+.35,h+.35,.3),MBand);f.position.set(x-nx2*.17,y,z-nz2*.17);f.rotation.y=ry;S.add(f)};
 sb('超市 MARKET  B1',10,1.6,'#0f4c9c','#ffffff',140,8.5,187.5,Math.PI);sb('FASHION',6,1.6,'#c8102e','#ffffff',128,8.5,187.5,Math.PI);
 sb('影城 CINEMA 4F',9,1.8,'#1b1b1b','#f2c230',211.75,22,200,Math.PI/2);sb('保齡球 BOWLING 10F・打擊場 7F',14,1.4,'#004a7c','#ffffff',211.75,26,226,Math.PI/2);
 {const rampT=ctex(128,128,(k)=>{const g=k.createLinearGradient(128,0,0,0);g.addColorStop(0,'#55595c');g.addColorStop(1,'#0c0d0e');k.fillStyle=g;k.fillRect(0,0,128,128);k.fillStyle='rgba(255,220,120,.5)';for(let x=10;x<120;x+=26)k.fillRect(x,8,10,4);k.fillStyle='rgba(255,255,255,.35)';k.fillRect(0,96,128,3)});
  const op=new THREE.Mesh(new THREE.PlaneGeometry(8,4.2),new THREE.MeshBasicMaterial({map:rampT}));op.position.set(211.65,2.1,240);op.rotation.y=Math.PI/2;S.add(op);
  const yb=ctex(64,16,(k)=>{for(let i=0;i<8;i++){k.fillStyle=i%2?'#1d1d1d':'#f2c230';k.fillRect(i*8,0,8,16)}}),YB2=new THREE.MeshLambertMaterial({map:yb});
  for(const[z0,z1,y0,y1]of[[235.6,236,0,4.6],[244,244.4,0,4.6],[235.6,244.4,4.2,4.6]]){const f=new THREE.Mesh(new THREE.BoxGeometry(.3,y1-y0,z1-z0),YB2);f.position.set(211.8,(y0+y1)/2,(z0+z1)/2);S.add(f)}
  const bm=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,3.6),new THREE.MeshLambertMaterial({map:yb}));bm.position.set(213,1.05,241.6);S.add(bm);const bp=new THREE.Mesh(new THREE.BoxGeometry(.4,1.1,.4),MBand);bp.position.set(213,.55,243.6);S.add(bp);col(212.8,213.2,243.4,243.8,0,1.1);
  sb('P 停車場入口  B3–B6',6,1,'#0b4f9e','#ffffff',211.95,5.3,240,Math.PI/2)}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}
 // collision footprint like the generic buildings
 const bb=[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))],rec={poly:P,bb,H:HM};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}}}
// ---------- 三井 LaLaport 台中 (2023, Buchan): 北館 (7F, ~40.6 m) green pixel facade after 湧泉公園, 南館 (4F + roof parking, ~31 m) orange pixel facade after 建國市場's brick,
// two-level skybridge over 樂業二路 (2F enclosed with the LED ceiling, 3F open walk). refs/lalaport_photos.png + ChatGPT survey (colours are the survey's suggested swatches).
{const BN=WORLD.buildings.find(b=>b.n==='北館'),BS=WORLD.buildings.find(b=>b.n==='南館');if(BN&&BS){
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy);
  return (hsh(i,j,s)*(1-u)+hsh(i+1,j,s)*u)*(1-w)+(hsh(i,j+1,s)*(1-u)+hsh(i+1,j+1,s)*u)*w},fbm=(x,y,s)=>vn(x,y,s)*.6+vn(x*2.1,y*2.1,s+9)*.3+vn(x*4.3,y*4.3,s+3)*.1;
 // pixel facade tile: 64 m wide × H m tall at 16 px/m; rule(c,r) → colour or null (base)
 const PX=16,pixT=(W,H,base,rule)=>{const t=ctex(W*PX,Math.round(H*PX),(k)=>{k.fillStyle=base;k.fillRect(0,0,W*PX,H*PX);for(let r=0;r<H;r++)for(let c=0;c<W;c++){const col=rule(c,r);if(!col)continue;k.fillStyle=col;k.fillRect(c*PX+1,(H-1-r)*PX+1,PX-2,PX-2)}
   k.fillStyle='rgba(0,0,0,.06)';for(let r=0;r<H;r++)k.fillRect(0,(H-1-r)*PX,W*PX,1);for(let c=0;c<W;c++)k.fillRect(c*PX,0,1,H*PX)});t.wrapT=THREE.ClampToEdgeWrapping;return t};
 const HN=40.6,HS=31,G1N=6.5,G1S=6,GRN=['#c6d96a','#a3c64c','#79a64b','#527a3c','#a9bda0'],ORG=['#f2c391','#eca04f','#da8037','#bd6537'];
 const nT=pixT(64,HN,'#dde0dc',(c,r)=>{if(r<G1N-.5)return null;if(r>=27){const rr=r-27;if(rr%5===1||rr%5===2)return (c%2?'#4b5151':'#5d6363');return hsh(c,r,4)>.93?GRN[(c+r)%5]:null}
   if((r===13||r===19)&&Math.floor(c/7)%2===0)return '#667e83';const n=fbm(c/10,r/6,1)+(1-(r-6)/21)*.22;if(n<.43)return null;return GRN[Math.min(4,Math.floor(hsh(c,r,2)*3+(n-.5)*4))%4]});
 const sT=pixT(64,HS,'#e9e5de',(c,r)=>{if(r<G1S-.5)return null;if(r>=24){const rr=r-24;return rr%3===1?(c%2?'#5d6363':'#4b5151'):null}
   if(fbm(c/5,r/3,7)>.72&&r>9)return '#5a5f63';const n=fbm(c/12,r/5,5)+(1-(r-6)/18)*.55;if(n<.62)return null;const lvl=Math.min(3,Math.max(0,Math.floor((n-.62)*6+hsh(c,r,8)*1.4)));return ORG[lvl]});
 const shopT=ctex(512,208,(k)=>{k.fillStyle='#555b5b';k.fillRect(0,0,512,208);for(let b=0;b<4;b++){const x0=b*128;k.fillStyle=['#efe9dc','#e8eef0','#f4eadf','#e9e6dc'][b];k.fillRect(x0+5,40,118,150);k.fillStyle='rgba(255,226,170,.45)';k.fillRect(x0+5,40,118,150);
   k.fillStyle=['#b9c7a8','#d9bfa0','#aebccb','#cdb0b2'][b];for(let i=0;i<4;i++)k.fillRect(x0+14+i*26,120+(i%2)*14,18,40);k.fillStyle='#ffffff';k.fillRect(x0+18,60,92,8);k.fillStyle='#667e83';k.fillRect(x0+5,6,118,28);k.fillStyle='rgba(255,255,255,.25)';k.beginPath();k.moveTo(x0+5,40);k.lineTo(x0+46,40);k.lineTo(x0+5,120);k.fill();k.fillStyle='#555b5b';k.fillRect(x0+62,40,4,150)}});
 const MN=new THREE.MeshLambertMaterial({map:nT,side:THREE.DoubleSide}),MSo=new THREE.MeshLambertMaterial({map:sT,side:THREE.DoubleSide}),MSH=new THREE.MeshLambertMaterial({map:shopT,side:THREE.DoubleSide}),MW=new THREE.MeshLambertMaterial({color:0xf1f2f0,side:THREE.DoubleSide}),MG=new THREE.MeshLambertMaterial({color:0x555b5b,side:THREE.DoubleSide});TXTM.push(MSH);
 const Bf={},q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]});o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 const ctr=P=>[P.reduce((s,p)=>s+p[0],0)/P.length,P.reduce((s,p)=>s+p[1],0)/P.length];
 const edgesOf=P=>{const[cx,cz]=ctr(P),E=[];let acc=0;for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.05)continue;let nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if((mx+nx-cx)**2+(mz+nz-cz)**2<(mx-cx)**2+(mz-cz)**2){nx=-nx;nz=-nz}E.push({a,c,L,nx,nz,u0:acc});acc+=L}return E};
 const mass=(P,H,G1,M)=>{const E=edgesOf(P);for(const e of E){const{a,c,L,u0}=e;q4(MSH,[a[0],0,a[1]],[c[0],0,c[1]],[c[0],G1,c[1]],[a[0],G1,a[1]],L/9.6,1);q4(M,[a[0],G1,a[1]],[c[0],G1,c[1]],[c[0],H,c[1]],[a[0],H,a[1]],L/64,(H-G1)/H,u0/64,G1/H);
   const o=.5;q4(MW,[a[0],H,a[1]],[c[0],H,c[1]],[c[0]+e.nx*.3,H+1.2,c[1]+e.nz*.3],[a[0]+e.nx*.3,H+1.2,a[1]+e.nz*.3]);q4(MG,[a[0]+e.nx*o,G1-.1,a[1]+e.nz*o],[c[0]+e.nx*o,G1-.1,c[1]+e.nz*o],[c[0],G1-.1,c[1]],[a[0],G1-.1,a[1]])}
  fillPoly(P,H,'plain',C(0x8d8f8c));const bb=[Math.min(...P.map(q=>q[0])),Math.max(...P.map(q=>q[0])),Math.min(...P.map(q=>q[1])),Math.max(...P.map(q=>q[1]))],rec={poly:P,bb,H};BLD.push(rec);
  for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;if(!BGRID.has(k))BGRID.set(k,[]);BGRID.get(k).push(rec)}
  // roof parking: stall lines, ramp housings, lift cores
  const[cx,cz]=ctr(P);for(let i=-6;i<=6;i++)box(cx-30,cx+30,H+.02,H+.05,cz+i*5.5,cz+i*5.5+.15,WHITE,'plain');box(cx-8,cx+8,H,H+4,cz-4,cz+4,C(0xcfd2cf),'plain');box(cx+22,cx+28,H,H+5.5,cz+8,cz+14,C(0xcfd2cf),'plain');return E};
 const EN=mass(BN.p,HN,G1N,MN),ES=mass(BS.p,HS,G1S,MSo);
 // 南館 roof screen: rust-red vertical fins along the parapet (as in the photo)
 {const fin=new THREE.BoxGeometry(.12,2.8,.5),fm=new THREE.MeshLambertMaterial({color:0x9c4a2e}),pts=[];for(const e of ES){const n=Math.floor(e.L/1.4);for(let i=0;i<n;i++){const t=(i+.5)/n;pts.push([e.a[0]+(e.c[0]-e.a[0])*t+e.nx*.2,e.a[1]+(e.c[1]-e.a[1])*t+e.nz*.2,Math.atan2(e.c[0]-e.a[0],e.c[1]-e.a[1])])}}
  const im=new THREE.InstancedMesh(fin,fm,pts.length),M4=new THREE.Matrix4(),Qq=new THREE.Quaternion(),Y=new THREE.Vector3(0,1,0);pts.forEach(([x,z,r],i)=>{M4.compose(new THREE.Vector3(x,HS+2.6,z),Qq.setFromAxisAngle(Y,r),new THREE.Vector3(1,1,1));im.setMatrixAt(i,M4)});S.add(im);
  for(const e of ES)q4(fm,[e.a[0]+e.nx*.2,HS+4,e.a[1]+e.nz*.2],[e.c[0]+e.nx*.2,HS+4,e.c[1]+e.nz*.2],[e.c[0]+e.nx*.2,HS+4.25,e.c[1]+e.nz*.2],[e.a[0]+e.nx*.2,HS+4.25,e.a[1]+e.nz*.2])}
 // logo: blue "l·l·" mark with LaLaport wordmark
 const logo=(x,y,z,ry,s=1)=>{const c=document.createElement('canvas');c.width=512;c.height=384;const k=c.getContext('2d');k.fillStyle='#1d5fb4';k.fillRect(150,40,42,190);k.fillRect(300,40,42,190);k.beginPath();k.arc(236,206,24,0,6.3);k.arc(386,206,24,0,6.3);k.fill();
  k.font='bold 92px sans-serif';k.textAlign='center';k.fillText('LaLaport',256,340);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshLambertMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,emissiveMap:t});TXTM.push(m);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(8*s,6*s),m);p.position.set(x,y,z);p.rotation.y=ry;S.add(p)};
 const onEdge=(E,x,z)=>{let best=null,bd=1e9;for(const e of E){const ex=e.c[0]-e.a[0],ez=e.c[1]-e.a[1],t=Math.max(0,Math.min(1,((x-e.a[0])*ex+(z-e.a[1])*ez)/(e.L*e.L))),px=e.a[0]+ex*t,pz=e.a[1]+ez*t,d=Math.hypot(px-x,pz-z);if(d<bd){bd=d;best={x:px,z:pz,nx:e.nx,nz:e.nz,tx:ex/e.L,tz:ez/e.L}}}return best};
 // entrance portals: protruding frame, glass doors, soffit lights, sign
 const portal=(E,x,z,w,h,txt)=>{const p=onEdge(E,x,z),ry=Math.atan2(p.nx,p.nz),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=ry;S.add(g);const bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=true;g.add(o)};
  bx(-w/2-.8,-w/2,0,h+1,0,3,MW);bx(w/2,w/2+.8,0,h+1,0,3,MW);bx(-w/2-.8,w/2+.8,h,h+1.4,0,3,MW);const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({color:0x7896a3,roughness:.1,metalness:.3,transparent:true,opacity:.55}));gl.position.set(0,h/2,.3);g.add(gl);
  for(let i=-1;i<=1;i++){const d=new THREE.Mesh(new THREE.PlaneGeometry(.06,h),MG);d.position.set(i*w/4,h/2,.32);g.add(d)}const dl=new THREE.MeshBasicMaterial({color:0xfff4d8});for(let x2=-w/2+1;x2<w/2;x2+=2){const l=new THREE.Mesh(new THREE.CircleGeometry(.18,10),dl);l.rotation.x=Math.PI/2;l.position.set(x2,h-.02,1.8);g.add(l)}
  const soff=new THREE.Mesh(new THREE.PlaneGeometry(w,3),new THREE.MeshLambertMaterial({color:0xa68763,side:THREE.DoubleSide}));soff.rotation.x=Math.PI/2;soff.position.set(0,h-.01,1.5);g.add(soff);
  if(txt){const sx=p.x+p.nx*3.05,sz=p.z+p.nz*3.05;textPlane(txt,Math.min(w,txt.length*.9),1,'#f1f2f0','#1d5fb4',sx,h+.7,sz,ry)}
  for(const s of[-1,1]){const cx=p.x+p.tx*s*(w/2+.4)+p.nx*1.5,cz=p.z+p.tz*s*(w/2+.4)+p.nz*1.5;col(cx-.5,cx+.5,cz-.5,cz+.5,0,h)}return p};
 // 北館: 進德路 entrance (station side), north entrance toward 湧泉公園; 南館: tall 進德路 portal with the logo above, plaza in front
 {const a=portal(EN,640,430,12,7,'LaLaport  北館 NORTH');logo(a.x+a.nx*.3,30,a.z+a.nz*.3,Math.atan2(a.nx,a.nz),1.3);const b=portal(EN,560,346,10,6.5,'北館 入口');
  const c=portal(ES,592,560,10,12,'LaLaport  南館 SOUTH');logo(c.x+c.nx*.3,21,c.z+c.nz*.3,Math.atan2(c.nx,c.nz),1.4);const d=onEdge(ES,520,512);logo(d.x+d.nx*.3,24,d.z+d.nz*.3,Math.atan2(d.nx,d.nz),1.2);
  // tenant boards on the 南館 street face (generic names)
  const t=onEdge(ES,586,600),ry=Math.atan2(t.nx,t.nz);[['超市 MARKET','#c8102e'],['家居 HOME','#0b6e4f'],['書店 BOOKS','#1d1d1d']].forEach(([s2,bg],i)=>textPlane(s2,5,1.1,bg,'#ffffff',t.x+t.nx*.3,17-i*1.8,t.z+t.nz*.3,ry))}
 // 北館 white canopy along 樂業二路 at the 2F line, on slim columns
 {const P0=[497.7,467.7],P1=[553.1,490.9],L=Math.hypot(P1[0]-P0[0],P1[1]-P0[1]),tx=(P1[0]-P0[0])/L,tz=(P1[1]-P0[1])/L,nx=tz,nz=-tx,sg=((P0[0]+P1[0])/2+nx-ctr(BN.p)[0])**2+((P0[1]+P1[1])/2+nz-ctr(BN.p)[1])**2<((P0[0]+P1[0])/2-ctr(BN.p)[0])**2+((P0[1]+P1[1])/2-ctr(BN.p)[1])**2?-1:1,ox=nx*sg,oz=nz*sg;
  const A=(t,o,y)=>[P0[0]+tx*t+ox*o,y,P0[1]+tz*t+oz*o];q4(MW,A(0,0,G1N+.6),A(L,0,G1N+.6),A(L,5,G1N+.6),A(0,5,G1N+.6));q4(MW,A(0,0,G1N+1.4),A(L,0,G1N+1.4),A(L,5.6,G1N+1.4),A(0,5.6,G1N+1.4));q4(MW,A(0,5,G1N+.6),A(L,5,G1N+.6),A(L,5.6,G1N+1.4),A(0,5.6,G1N+1.4));
  for(let t=4;t<L;t+=9){const p=A(t,4.4,0),m=new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,G1N+.6,10),MW);m.position.set(p[0],(G1N+.6)/2,p[2]);S.add(m);col(p[0]-.3,p[0]+.3,p[2]-.3,p[2]+.3,0,G1N)}}
 // skybridge over 樂業二路: 2F enclosed (glass band, pixel panels green→orange, lit LED ceiling seen through the glass), 3F open walk with glass railings
 {const N0=[560.1,491.2],S0=[546.2,525.7],L=Math.hypot(S0[0]-N0[0],S0[1]-N0[1]),tx=(S0[0]-N0[0])/L,tz=(S0[1]-N0[1])/L,nx=-tz,nz=tx,W=3.2,A=(t,o,y)=>[N0[0]+tx*t+nx*o,y,N0[1]+tz*t+nz*o];
  const bT=ctex(1024,64,(k)=>{for(let c=0;c<64;c++)for(let r=0;r<4;r++){const f=c/63,pal=f<.5?GRN:ORG,base=hsh(c,r,11);k.fillStyle=base<.35?'#d8dad8':pal[Math.floor(hsh(c,r,12)*pal.length)];k.fillRect(c*16+1,r*16+1,14,14)}}),bM=new THREE.MeshLambertMaterial({map:bT,side:THREE.DoubleSide});
  const glM=new THREE.MeshStandardMaterial({color:0x7896a3,roughness:.1,metalness:.3,transparent:true,opacity:.5,side:THREE.DoubleSide});
  for(const s of[-1,1]){q4(bM,A(0,s*W,6),A(L,s*W,6),A(L,s*W,7.6),A(0,s*W,7.6));q4(glM,A(0,s*W,7.6),A(L,s*W,7.6),A(L,s*W,10),A(0,s*W,10));q4(MW,A(0,s*W,10),A(L,s*W,10),A(L,s*W,11),A(0,s*W,11));q4(glM,A(0,s*W,11),A(L,s*W,11),A(L,s*W,12.1),A(0,s*W,12.1))}
  q4(MW,A(0,-W,6),A(L,-W,6),A(L,W,6),A(0,W,6));q4(new THREE.MeshLambertMaterial({color:0xb8b9b6,side:THREE.DoubleSide}),A(0,-W,11),A(L,-W,11),A(L,W,11),A(0,W,11));q4(MW,A(0,-W,7.4),A(L,-W,7.4),A(L,W,7.4),A(0,W,7.4));
  const led=ctex(512,64,(k)=>{const g2=k.createLinearGradient(0,0,512,0);g2.addColorStop(0,'#9fd3ff');g2.addColorStop(.5,'#ffd6e8');g2.addColorStop(1,'#bfe9c8');k.fillStyle=g2;k.fillRect(0,0,512,64);k.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<40;i++){k.beginPath();k.arc(hsh(i,1,3)*512,hsh(i,2,3)*64,3+hsh(i,3,3)*4,0,6.3);k.fill()}});
  q4(new THREE.MeshBasicMaterial({map:led,side:THREE.DoubleSide}),A(0,-W+.2,9.9),A(L,-W+.2,9.9),A(L,W-.2,9.9),A(0,W-.2,9.9));
  for(const t of[L*.3,L*.7])for(const s of[-1,1]){const p=A(t,s*(W-.6),0),m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.45,6,12),new THREE.MeshLambertMaterial({color:0x979d9f}));m.position.set(p[0],3,p[2]);m.castShadow=true;S.add(m);col(p[0]-.5,p[0]+.5,p[2]-.5,p[2]+.5,0,6)}}
 // plazas: warm patterned tiles in front of the 南館 portal, light grey forecourt at the 北館 進德路 entrance
 {const tT=ctex(256,256,(k)=>{const cs=['#e9d6c2','#d7b59a','#c98f6e','#e4cbb8','#b8b6ae','#f0e6da'];for(let y=0;y<256;y+=16)for(let x=0;x<256;x+=32){k.fillStyle=cs[Math.floor(hsh(x,y,21)*cs.length)];k.fillRect(x+1,y+1,30,14)}});tT.repeat.set(1/8,1/8);
  const pm=new THREE.MeshLambertMaterial({map:tT});for(const P of[[[586,548],[606,552],[598,600],[580,596]],[[628,412],[648,420],[640,446],[620,440]]]){const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1])));const g2=new THREE.ShapeGeometry(sh);g2.rotateX(-Math.PI/2);const m=new THREE.Mesh(g2,pm);m.position.y=.12;m.receiveShadow=true;S.add(m)}
  for(const[x,z]of[[590,584],[600,562],[630,418],[636,438],[586,596]])TREES.push([x,z,.8])}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}}}
// 帝國製糖廠台中營業所 (1935) + 湧泉公園
beginXF(fitXF(WORLD.landmarks['帝國製糖廠臺中營業所'],[60,226],52,19,false));
// refined (refs/sugar_photos.png + ChatGPT survey): one storey on a beige stone plinth, khaki-olive glazed tile walls (#A69D76), tall paired timber windows between
// continuous sill and lintel bands, deep beige cornice, big hipped cement-tile roof with four green ridge ventilators; Art-Deco porte-cochère with stepped attic and TSC medallion
{const X0=34,X1=86,Z0=222,Z1=240,PL=1.0,WH=5.7,D=.4,rep=(t,r)=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(r,r);return t};
 const tileT=rep(ctex(256,256,(k)=>{k.fillStyle='#c1b99f';k.fillRect(0,0,256,256);const cs=['#a69d76','#b8a57a','#a7ab8c','#9c9470','#ada382'];for(let y=0,r=0;y<256;y+=8,r++)for(let x=(r%2)*8-16;x<256;x+=16){k.fillStyle=cs[Math.floor(Math.abs(Math.sin(x*12.9898+y*78.233)*43758.5453)%1*5)];k.fillRect(x+.5,y+.5,15,7)}}),1/1.6);
 const roofT=rep(ctex(128,128,(k)=>{k.fillStyle='#7a7872';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=12){k.fillStyle='#55534e';k.fillRect(0,y,128,2);for(let x=(y/12%2)*8;x<128;x+=16){k.fillStyle='#6a6862';k.fillRect(x,y+2,2,10)}}}),1/2.4);
 const winT=ctex(64,160,(k)=>{k.fillStyle='#6b3f2a';k.fillRect(0,0,64,160);k.fillStyle='#3d4448';for(let r=0;r<4;r++)for(let c=0;c<2;c++)k.fillRect(6+c*28,6+r*38,24,33);k.fillStyle='rgba(255,255,255,.15)';k.fillRect(6,6,24,33)});
 const doorT=ctex(128,128,(k)=>{k.fillStyle='#584a39';k.fillRect(0,0,128,128);k.fillStyle='#6c7a80';for(let c=0;c<4;c++)for(let r=0;r<3;r++)k.fillRect(8+c*30,10+r*38,24,32)});
 const MT=new THREE.MeshLambertMaterial({map:tileT}),MRf=new THREE.MeshLambertMaterial({map:roofT,side:THREE.DoubleSide}),MW=new THREE.MeshLambertMaterial({map:winT,side:THREE.DoubleSide}),MD=new THREE.MeshLambertMaterial({map:doorT,side:THREE.DoubleSide}),ST=new THREE.MeshLambertMaterial({color:0xc9bda8}),ST2=new THREE.MeshLambertMaterial({color:0xd0c8b7}),TL=new THREE.MeshLambertMaterial({color:0xa69d76});
 const G=new THREE.Group(),bx=(x0,x1,y0,y1,z0,z1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const facade=(len,h,holes,pos,ry)=>{const sh=new THREE.Shape([new THREE.Vector2(0,0),new THREE.Vector2(len,0),new THREE.Vector2(len,h),new THREE.Vector2(0,h)]);for(const o of holes){const p=new THREE.Path();p.moveTo(o.c-o.w/2,o.y);p.lineTo(o.c+o.w/2,o.y);p.lineTo(o.c+o.w/2,o.y+o.h);p.lineTo(o.c-o.w/2,o.y+o.h);p.lineTo(o.c-o.w/2,o.y);sh.holes.push(p)}
  const m=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:D,bevelEnabled:false}),MT);m.position.set(...pos);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;G.add(m);
  for(const o of holes){const f=new THREE.Mesh(new THREE.PlaneGeometry(o.w,o.h),o.m||MW);f.position.set(o.c,o.y+o.h/2,D*.65);m.add(f)}return m};
 // windows in pairs; sills at 1.9 m, heads at 4.6 m (above the 1.0 m plinth → wall-local y 0.9..3.6)
 const pairs=(len,skip)=>{const o=[];for(let c=2.4;c<len-1.5;c+=3.6){if(skip&&skip(c))continue;o.push({c:c-.58,y:.9,w:.92,h:2.7},{c:c+.58,y:.9,w:.92,h:2.7})}return o};
 const FW=X1-X0,FD=Z1-Z0;
 facade(FW,WH-PL,[...pairs(FW,c=>c>16&&c<36),{c:26,y:0,w:3.6,h:3.4,m:MD}],[X0,PL,Z0],0);facade(FW,WH-PL,pairs(FW),[X1,PL,Z1],Math.PI);
 facade(FD,WH-PL,pairs(FD),[X0,PL,Z1],Math.PI/2);facade(FD,WH-PL,pairs(FD),[X1,PL,Z0],-Math.PI/2);
 // plinth, sill band, lintel band, cornice (two steps), all wrapping the four sides
 const ring=(y0,y1,p,m)=>{bx(X0-p,X1+p,y0,y1,Z0-p,Z0+.05,m);bx(X0-p,X1+p,y0,y1,Z1-.05,Z1+p,m);bx(X0-p,X0+.05,y0,y1,Z0-p,Z1+p,m);bx(X1-.05,X1+p,y0,y1,Z0-p,Z1+p,m)};
 ring(0,PL,.18,ST);ring(PL+.82,PL+.95,.12,ST2);ring(PL+3.6,PL+3.9,.14,ST2);ring(WH,WH+.35,.35,ST2);ring(WH+.35,WH+.6,.6,ST);bx(X0+.3,X1-.3,0,WH,Z0+.3,Z1-.3,new THREE.MeshLambertMaterial({color:0x5b5246}));
 // hipped roof with a 1.1 m eave, tile texture, ridge capping and four green ventilators
 {const y0=WH+.6,o=1.1,a=[X0-o,y0,Z0-o],b=[X1+o,y0,Z0-o],c=[X1+o,y0,Z1+o],d=[X0-o,y0,Z1+o],zc=(Z0+Z1)/2,hz=(Z1-Z0)/2+o,yr=y0+hz*.52,r0=[X0-o+hz,yr,zc],r1=[X1+o-hz,yr,zc];
  const pos=[],uv=[],T=(p,q,r,U,V)=>{pos.push(...p,...q,...r);uv.push(0,0,U,0,U/2,V)},Q=(p,q,r,s,U,V)=>{pos.push(...p,...q,...r,...p,...r,...s);uv.push(0,0,U,0,U,V,0,0,U,V,0,V)};
  const sl=Math.hypot(hz,yr-y0);Q(a,b,r1,r0,FW+2*o,sl);Q(c,d,r0,r1,FW+2*o,sl);T(b,c,r1,FD+2*o,sl);T(d,a,r0,FD+2*o,sl);
  const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));gg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));gg.computeVertexNormals();const rm=new THREE.Mesh(gg,MRf);rm.castShadow=rm.receiveShadow=true;G.add(rm);
  const cap=new THREE.MeshLambertMaterial({color:0x3f3c37});bx(r0[0],r1[0],yr-.05,yr+.25,zc-.22,zc+.22,cap);for(const[p,q]of[[a,r0],[b,r1],[c,r1],[d,r0]]){const t=new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(...p),new THREE.Vector3(...q)),1,.14,5),cap);G.add(t)}
  const gm=new THREE.MeshLambertMaterial({color:0x4f7d6a});for(const x of[42,53.5,66.5,78]){bx(x-.45,x+.45,yr,yr+.7,zc-.45,zc+.45,ST2);const v=new THREE.Mesh(new THREE.CylinderGeometry(.55,.6,.6,14),gm);v.position.set(x,yr+1,zc);G.add(v);const dm=new THREE.Mesh(new THREE.SphereGeometry(.62,14,8,0,Math.PI*2,0,Math.PI/2),gm);dm.position.set(x,yr+1.3,zc);G.add(dm)}}
 // central bay: raised stepped attic with its own small hipped roof and louvre
 bx(52,68,WH+.6,WH+1.9,Z0-.3,Z0+.6,TL);for(let i=0;i<3;i++)bx(53.5+i*1.6,66.5-i*1.6,WH+1.9+i*.32,WH+2.22+i*.32,Z0-.25,Z0+.55,ST2);
 bx(58.6,61.4,WH+2.9,WH+3.7,Z0-.2,Z0+.5,new THREE.MeshLambertMaterial({color:0x4a463f}));for(let i=0;i<4;i++)bx(58.8,61.2,WH+3+i*.18,WH+3.06+i*.18,Z0-.24,Z0-.2,ST2);
 // porte-cochère: tile-clad square piers with beige capitals, flat roof slab in two steps, stepped Art-Deco attic with the TSC medallion, three steps
 {const PZ0=213,PX0=53,PX1=67;for(const x of[PX0+.8,PX1-.8])for(const z of[PZ0+.8]){bx(x-.65,x+.65,PL,4.5,z-.65,z+.65,TL);bx(x-.8,x+.8,0,PL,z-.8,z+.8,ST);bx(x-.8,x+.8,4.5,4.8,z-.8,z+.8,ST2);col(x-.85,x+.85,z-.85,z+.85,0,5)}
  for(const z of[PZ0+.8])for(const x of[PX0+.8,PX1-.8])for(const zz of[z+3.5])bx(x-.5,x+.5,PL,4.5,zz-.5,zz+.5,TL);
  bx(PX0,PX1,4.8,5.5,PZ0,Z0,ST2);bx(PX0-.3,PX1+.3,5.5,5.75,PZ0-.3,Z0,ST);for(let i=0;i<3;i++)bx(PX0+1.5+i*1.5,PX1-1.5-i*1.5,5.75+i*.35,6.1+i*.35,PZ0+.1,PZ0+1.2,i%2?ST:TL);
  const md=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.12,24),ST2);md.rotation.x=Math.PI/2;md.position.set(60,6.75,PZ0-.02);G.add(md);
  bx(PX0,PX1,0,.35,PZ0,Z0,ST);for(let i=0;i<3;i++)bx(PX0+.5,PX1-.5,0,PL-i*.33,PZ0-.9-i*.45,PZ0-.45-i*.45+.45,ST);bx(PX0,PX1,PL-.02,PL,PZ0,Z0,new THREE.MeshLambertMaterial({color:0xb9ada0}))}
 S.add(G);col(X0,X1,Z0,Z1,0,10);
 // TSC lettering on the medallion band, name board on the canopy, vertical stone name pillar, two clipped conical evergreens
 textPlane('TSC',1.4,.5,'#d0c8b7','#4a463f',60,6.75,212.85,Math.PI);textPlane('帝國製糖廠臺中營業所',9,.62,'#d0c8b7','#3a3424',60,5.15,212.95,Math.PI);
 {const vt=document.createElement('canvas');vt.width=96;vt.height=384;const k=vt.getContext('2d');k.fillStyle='#e6dccb';k.fillRect(0,0,96,384);k.fillStyle='#4a3b2c';k.font='bold 54px "Noto Sans TC",sans-serif';k.textAlign='center';[...'帝國製糖廠'].forEach((ch,i)=>k.fillText(ch,48,62+i*66));const tx=new THREE.CanvasTexture(vt);tx.colorSpace=THREE.SRGBColorSpace;
  bx(48.2,49.4,0,2.6,207.2,207.8,ST2);const p=new THREE.Mesh(new THREE.PlaneGeometry(1.1,2.4),new THREE.MeshLambertMaterial({map:tx}));p.position.set(48.8,1.35,207.18);p.rotation.y=Math.PI;G.add(p);col(48.2,49.4,207.2,207.8,0,3)}
 {const tm=new THREE.MeshLambertMaterial({color:0x2f5a34});for(const x of[51.2,68.8]){bx(x-.9,x+.9,0,.6,209.4,211.2,ST);const c=new THREE.Mesh(new THREE.ConeGeometry(1.5,4.2,12),tm);c.position.set(x,2.7,210.3);c.castShadow=true;G.add(c);const s2=new THREE.Mesh(new THREE.SphereGeometry(1.35,12,8),tm);s2.position.set(x,1.6,210.3);G.add(s2);col(x-.9,x+.9,209.4,211.2,0,4)}}}
endXF();
// ---------- 湧泉公園・星泉湖 (臺糖湖濱生態園區): grey-green spring-fed lake (~3 ha) with aquatic-plant islands, the 滿月指環 ring walk out on the water,
// boardwalks with railings, 1 km lakeside path, rolling lawns and willows, the rust-steel 文明之基 lookout tower toward LaLaport (refs/park_photos.png, refs/park_gpt_lake.png)
const LAKEP=(()=>{const WL=WORLD.water.find(p=>inPoly(600,200,p)),PP=[[462,298],[463,204],[466,191],[490,119],[506,99],[534,85],[566,72],[593,66],[634,83],[735,125],[739,134],[726,185],[713,226],[695,282],[680,320],[657,382],[628,376],[600,362],[548,338],[518,336],[482,340],[462,320]];// park area inside the street-side paving band (OSM)if(!WL||!PP)return null;
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)},vn=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j,u=fx*fx*(3-2*fx),w=fy*fy*(3-2*fy);return (hsh(i,j,s)*(1-u)+hsh(i+1,j,s)*u)*(1-w)+(hsh(i,j+1,s)*(1-u)+hsh(i+1,j+1,s)*u)*w};
 const segD=(x,z,P)=>{let d=1e9;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1;let t=((x-a[0])*ex+(z-a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));d=Math.min(d,Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z))}return d};
 const SUG=WORLD.landmarks['帝國製糖廠臺中營業所'],sugD=(x,z)=>inPoly(x,z,SUG)?0:segD(x,z,SUG);
 // closed polygon offset (positive = outward from the lake)
 const area=WL.reduce((s,p,i)=>{const q=WL[(i+1)%WL.length];return s+p[0]*q[1]-q[0]*p[1]},0)/2,sg=area>0?-1:1;
 const offP=(P,d)=>P.map((p,i)=>{const a=P[(i-1+P.length)%P.length],b=P[(i+1)%P.length];let nx=-(b[1]-a[1]),nz=b[0]-a[0];const l=Math.hypot(nx,nz)||1;return[p[0]+nx/l*d*sg,p[1]+nz/l*d*sg]});
 // features on the water
 const RC=[575,168],RR=16,BR=[[575,RC[1]-RR],[575,104]];// 滿月指環 ring + bridge to the north shore
 const BW=(()=>{let i0=0,bd=1e9;WL.forEach((p,i)=>{const d=Math.hypot(p[0]-501,p[1]-268);if(d<bd){bd=d;i0=i}});const out=[];for(let k=0;k<6;k++)out.push(WL[(i0+k)%WL.length]);return offP(out.length?out:[],-1.6)})();// boardwalk along the south-west shore, 1.6 m out over the water
 const onRing=(x,z)=>{const r=Math.hypot(x-RC[0],z-RC[1]);return r>RR-1.3&&r<RR+1.3},onBridge=(x,z)=>Math.abs(x-575)<1.2&&z<BR[0][1]+.5&&z>BR[1][1]-2,polyD=(x,z,P)=>{let d=1e9;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],ex=b[0]-a[0],ez=b[1]-a[1],l2=ex*ex+ez*ez||1;let t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/l2));d=Math.min(d,Math.hypot(a[0]+ex*t-x,a[1]+ez*t-z))}return d};
 const DECK=.6,mound=(x,z)=>.95*(vn(x/38,z/38,3)*.7+vn(x/15,z/15,5)*.3);
 const ht=(x,z,dl,db,ds)=>{const k=Math.min(1,Math.max(0,(dl-9)/10))*Math.min(1,Math.max(0,(db-5)/10))*Math.min(1,Math.max(0,(ds-12)/8));return .12+k*mound(x,z)};
 const isGrass=(x,z,dl,db,ds)=>inPoly(x,z,PP)&&!inPoly(x,z,WL)&&ds>12&&((dl<4.3)||(dl>7.7&&db>5));
 // terrain: lawns with gentle mounds (also used for walking)
 {const xs=PP.map(p=>p[0]),zs=PP.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),z0=Math.min(...zs),z1=Math.max(...zs),S2=2.5,nx=Math.ceil((x1-x0)/S2),nz=Math.ceil((z1-z0)/S2),V=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*S2,z=z0+j*S2,dl=inPoly(x,z,WL)?0:segD(x,z,WL),db=inPoly(x,z,PP)?segD(x,z,PP):0,ds=sugD(x,z);V.push({x,z,ok:isGrass(x,z,dl,db,ds),y:ht(x,z,dl,db,ds)})}
  const at=(i,j)=>V[j*(nx+1)+i];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);for(const t of[[a,b,c],[a,c,d]])if(t.every(v=>v.ok)){triW('grass',[t[0].x,t[0].y,t[0].z],[t[1].x,t[1].y,t[1].z],[t[2].x,t[2].y,t[2].z],WHITE)}}}
 // shared procedural textures
 const tex=(w,h,f,rx=1,ry=1)=>{const t=ctex(w,h,f);t.repeat.set(rx,ry);return t};
 const leafT=(cols,n,alpha=true)=>ctex(128,128,(k)=>{if(!alpha){k.fillStyle=cols[0];k.fillRect(0,0,128,128)}else k.clearRect(0,0,128,128);for(let i=0;i<n;i++){const x=hsh(i,1,41)*128,y=hsh(i,2,41)*128,r=3+hsh(i,3,41)*6,a=hsh(i,4,41)*6.3;k.fillStyle=cols[i%cols.length];k.beginPath();k.ellipse(x,y,r,r*.45,a,0,6.3);k.fill()}});
 const woodT=(rep)=>tex(64,256,(k)=>{k.fillStyle='#8d7965';k.fillRect(0,0,64,256);for(let y=0;y<256;y+=16){k.fillStyle=['#8a7462','#94806c','#837061','#9a8470'][y/16%4];k.fillRect(0,y+1,64,14);k.fillStyle='#4d4034';k.fillRect(0,y,64,1.5);k.fillStyle='rgba(0,0,0,.08)';for(let x=0;x<64;x+=9)k.fillRect(x+(y%32?3:0),y+3,6,1)}},1,rep);
 const MRail=new THREE.MeshStandardMaterial({color:0x3f4241,roughness:.5,metalness:.6}),MPile=new THREE.MeshLambertMaterial({color:0x5e5146});
 const inst=(geo,mat,arr,f,shadow=true)=>{if(!arr.length)return;const im=new THREE.InstancedMesh(geo,mat,arr.length),M4=new THREE.Matrix4(),Qq=new THREE.Quaternion(),E=new THREE.Euler(),V3=new THREE.Vector3(),SC=new THREE.Vector3();arr.forEach((a,i)=>{f(a,V3,E,SC);M4.compose(V3,Qq.setFromEuler(E),SC);im.setMatrixAt(i,M4)});im.castShadow=shadow;im.receiveShadow=true;S.add(im);return im};
 // lake: mirror water with ripples on high quality (reflects LaLaport, willows and sky), env-reflective water elsewhere; stone bank, brick lakeside path, gabion steps, stones
 {const nT=ctex(256,256,(k)=>{const img=k.createImageData(256,256),H=(x,y)=>Math.sin(x*.098+y*.031)*.5+Math.sin(x*.041-y*.083)*.6+Math.sin((x+y)*.151)*.25+vn(x/22,y/22,4)*1.2;
   for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=H(x+1,y)-H(x-1,y),dy=H(x,y+1)-H(x,y-1),n=Math.hypot(dx,dy,1),i=(y*256+x)*4;img.data[i]=(dx/n*.5+.5)*255;img.data[i+1]=(dy/n*.5+.5)*255;img.data[i+2]=(1/n*.5+.5)*255;img.data[i+3]=255}k.putImageData(img,0,0)},false);
  const sh=new THREE.Shape(WL.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh,4);let w;
  if(QN==='high'){w=new Water(g,{textureWidth:512,textureHeight:512,waterNormals:nT,sunDirection:new THREE.Vector3(.4,.8,.45).normalize(),sunColor:0xfff4e0,waterColor:0x2e5244,distortionScale:1.6,fog:!!S.fog,alpha:1});w.material.uniforms.size.value=2.2;const ob=w.onBeforeRender.bind(w);w.onBeforeRender=(...a)=>{w.material.uniforms.time.value=performance.now()/1000*.35;ob(...a)}}
  else{nT.repeat.set(1/14,1/14);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,g.attributes.position.getX(i),g.attributes.position.getY(i));w=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:0x5c766a,roughness:.08,metalness:.15,normalMap:nT,normalScale:new THREE.Vector2(.35,.35)}))}
  w.rotation.x=-Math.PI/2;w.position.y=.05;S.add(w);
  for(let i=0;i<WL.length;i++){const a=WL[i],b=WL[(i+1)%WL.length];quadOut('plain',[[a[0],-.6,a[1]],[b[0],-.6,b[1]],[b[0],.12,b[1]],[a[0],.12,a[1]]],[(a[0]+b[0])/2+(RC[0]-a[0])*.01,0,(a[1]+b[1])/2+(RC[1]-a[1])*.01],[0,0,1,1],C(0x6f716b))}
  // lakeside path: grey brick strip with granite kerbs on both sides
  {const brT=tex(256,256,(k)=>{k.fillStyle='#8f8e88';k.fillRect(0,0,256,256);for(let y=0,r=0;y<256;y+=16,r++)for(let x=(r%2)*16-32;x<256;x+=32){const v=hsh(x,y,51);k.fillStyle=`rgb(${150+v*30|0},${149+v*30|0},${143+v*28|0})`;k.fillRect(x+1,y+1,30,14)}}),A=offP(WL,4.6),B=offP(WL,7.4),pos=[],uv=[];let u=0;
   for(let i=0;i<=A.length;i++){const k2=i%A.length,j=(i+1)%A.length;if(i===A.length)break;const L=Math.hypot(A[j][0]-A[k2][0],A[j][1]-A[k2][1]);pos.push(A[k2][0],.14,A[k2][1],A[j][0],.14,A[j][1],B[j][0],.14,B[j][1],A[k2][0],.14,A[k2][1],B[j][0],.14,B[j][1],B[k2][0],.14,B[k2][1]);uv.push(u,0,u+L/2,0,u+L/2,1.4,u,0,u+L/2,1.4,u,1.4);u+=L/2}
   const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));pg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));pg.computeVertexNormals();const pm=new THREE.Mesh(pg,new THREE.MeshLambertMaterial({map:brT,side:THREE.DoubleSide}));pm.receiveShadow=true;S.add(pm);
   ribbon([...A,A[0]],.2,.2,'plain',C(0xb1b0a8));ribbon([...B,B[0]],.2,.2,'plain',C(0xb1b0a8))}
  // shore: natural stones with moss on most stretches, stepped gabion walls on every third
  const SP=[],GB=[];for(let i=0;i<WL.length;i++){const a=WL[i],b=WL[(i+1)%WL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(polyD((a[0]+b[0])/2,(a[1]+b[1])/2,BW)<3)continue;if(i%3===1){GB.push([a,b,L]);continue}for(let s=0;s<L;s+=.8){const t=s/L;SP.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.35+hsh(i,s,9)*.55,hsh(s,i,10)])}}
  const stM=new THREE.MeshLambertMaterial({map:tex(64,64,(k)=>{k.fillStyle='#7d7f78';k.fillRect(0,0,64,64);for(let i=0;i<60;i++){k.fillStyle=['#6b6d66','#8c8e86','#5f6e4d'][i%3];k.fillRect(hsh(i,1,53)*64,hsh(i,2,53)*64,5,4)}})});
  inst(new THREE.DodecahedronGeometry(.5,1),stM,SP,([x,z,s,r],V,E,SC)=>{V.set(x+(r-.5)*.6,.0,z+(hsh(x,z,3)-.5)*.6);E.set(r*3,r*7,r*5);SC.set(s*1.5,s*.75,s*1.2)});
  {const gT=tex(128,128,(k)=>{k.fillStyle='#55574f';k.fillRect(0,0,128,128);for(let i=0;i<140;i++){const v=hsh(i,1,57);k.fillStyle=`rgb(${110+v*60|0},${108+v*55|0},${100+v*50|0})`;k.beginPath();k.ellipse(hsh(i,2,57)*128,hsh(i,3,57)*128,5+v*5,3+v*3,v*3,0,6.3);k.fill()}k.strokeStyle='rgba(200,205,205,.7)';k.lineWidth=1;for(let x=0;x<=128;x+=16){k.beginPath();k.moveTo(x,0);k.lineTo(x,128);k.moveTo(0,x);k.lineTo(128,x);k.stroke()}});
   for(const[a,b,L]of GB){const ry=Math.atan2(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L*sg,nz=(b[0]-a[0])/L*sg;for(const[off,h,w2]of[[-.35,.55,.7]]){const t2=gT.clone();t2.needsUpdate=true;t2.repeat.set(L/1,h/1);const m=new THREE.Mesh(new THREE.BoxGeometry(w2,h,L),new THREE.MeshLambertMaterial({map:t2}));m.position.set((a[0]+b[0])/2-nx*off,h/2-.45,(a[1]+b[1])/2-nz*off);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;S.add(m)}}}}
 // aquatic-plant islands: leafy mats, 水竹芋 clumps (crossed leaf cards), 水金英 floating leaves with yellow flowers
 {const matT=leafT(['#4d793b','#5f8a44','#3f6631','#6d9a4c'],420,false),gm=new THREE.MeshLambertMaterial({map:matT}),isl=[],thalia=[],lily=[];matT.repeat.set(.25,.25);
  const cardT=ctex(128,256,(k)=>{k.clearRect(0,0,128,256);for(let i=0;i<9;i++){const x=20+hsh(i,1,61)*88,top=20+hsh(i,2,61)*90;k.strokeStyle='#3f6a30';k.lineWidth=3;k.beginPath();k.moveTo(64,256);k.lineTo(x,top+40);k.stroke();k.fillStyle=['#5d8f43','#6fa24e','#4f7f39'][i%3];k.beginPath();k.ellipse(x,top+20,11,30,(x-64)/200,0,6.3);k.fill()}}),cardM=new THREE.MeshLambertMaterial({map:cardT,alphaTest:.45,side:THREE.DoubleSide});
  const cardG=(()=>{const a=new THREE.PlaneGeometry(1,1.6),b=a.clone(),c=a.clone();b.rotateY(Math.PI/3);c.rotateY(-Math.PI/3);const m=mergeGeometries([a,b,c]);m.translate(0,.8,0);return m})();
  const lilyT=ctex(64,64,(k)=>{k.clearRect(0,0,64,64);k.fillStyle='#5b8c3e';k.beginPath();k.moveTo(32,32);k.arc(32,32,28,.35,6.1);k.closePath();k.fill();k.fillStyle='#f2cf3a';k.beginPath();k.arc(40,24,6,0,6.3);k.fill()}),lilyM=new THREE.MeshLambertMaterial({map:lilyT,alphaTest:.4,side:THREE.DoubleSide});
  for(let n=0,t=0;n<26&&t<400;t++){const x=480+hsh(t,1,13)*230,z=105+hsh(t,2,13)*200,r=3+hsh(t,3,13)*6;if(!inPoly(x,z,WL)||segD(x,z,WL)<r+2||Math.hypot(x-RC[0],z-RC[1])<RR+r+3||Math.abs(x-575)<r+3&&z<RC[1]||polyD(x,z,BW)<r+3)continue;isl.push([x,z,r]);n++}
  for(const[x,z,r]of isl){const pts=[];for(let i=0;i<20;i++){const a=i/20*Math.PI*2,rr=r*(.7+vn(x+i*.7,z,17)*.55);pts.push(new THREE.Vector2(x+Math.cos(a)*rr,-(z+Math.sin(a)*rr*.8)))}const g=new THREE.ShapeGeometry(new THREE.Shape(pts));const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,g.attributes.position.getX(i),g.attributes.position.getY(i));g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,gm);m.position.y=.09;m.receiveShadow=true;S.add(m);
   for(let k=0;k<r*4;k++){const a=hsh(k,x,19)*6.3,d=Math.sqrt(hsh(k,z,19))*r*.7;thalia.push([x+Math.cos(a)*d,z+Math.sin(a)*d*.8,.7+hsh(k,r,19)*.8,hsh(k,1,20)*6.3])}
   for(let k=0;k<r*6;k++){const a=hsh(k,x,23)*6.3,d=r*(.8+hsh(k,z,23)*.5);lily.push([x+Math.cos(a)*d,z+Math.sin(a)*d*.8,.35+hsh(k,2,23)*.3,hsh(k,3,23)*6.3])}}
  inst(cardG,cardM,thalia,([x,z,h,r],V,E,SC)=>{V.set(x,.09,z);E.set(0,r,0);SC.set(h,h,h)},false);
  inst(new THREE.CircleGeometry(1,8).rotateX(-Math.PI/2),lilyM,lily,([x,z,s,r],V,E,SC)=>{V.set(x,.075,z);E.set(0,r,0);SC.set(s,1,s)},false)}
 // 滿月指環 ring walk (plank deck on piles, balustrade with handrail and mid rail, tall dark posts) + timber bridge + gate frame; boardwalk on piles
 {const ringT=woodT(1);ringT.repeat.set(1,1);const ringG=new THREE.RingGeometry(RR-1.25,RR+1.25,96,1),uv=ringG.attributes.uv,P3=ringG.attributes.position;for(let i=0;i<uv.count;i++){const x=P3.getX(i),y=P3.getY(i);uv.setXY(i,(Math.hypot(x,y)-RR+1.25)/2.5,Math.atan2(y,x)/(Math.PI*2)*(RR*6.28/2.5))}
  const ring=new THREE.Mesh(ringG,new THREE.MeshLambertMaterial({map:ringT,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(RC[0],DECK,RC[1]);ring.receiveShadow=true;S.add(ring);
  for(const r of[RR-1.25,RR+1.25]){for(const[y,rad]of[[DECK+1.1,.05],[DECK+.55,.025]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,rad,5,120),MRail);t.rotation.x=Math.PI/2;t.position.set(RC[0],y,RC[1]);S.add(t)}const e=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.32,96,1,true),new THREE.MeshLambertMaterial({color:0x6f5e4d,side:THREE.DoubleSide}));e.position.set(RC[0],DECK-.16,RC[1]);S.add(e)}
  const posts=[],piles=[],tall=[];for(let i=0;i<120;i++){const a=i/120*Math.PI*2;for(const r of[RR-1.22,RR+1.22])posts.push([RC[0]+Math.cos(a)*r,RC[1]+Math.sin(a)*r])}for(let i=0;i<24;i++){const a=i/24*Math.PI*2;for(const r of[RR-.9,RR+.9])piles.push([RC[0]+Math.cos(a)*r,RC[1]+Math.sin(a)*r])}for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;tall.push([RC[0]+Math.cos(a)*(RR+1.35),RC[1]+Math.sin(a)*(RR+1.35)])}
  const BZ0=BR[1][1],BZ1=BR[0][1];for(let z=BZ0;z<=BZ1;z+=.5)for(const s of[-1,1])posts.push([575+s*1.17,z]);for(let z=BZ0+1.5;z<BZ1;z+=3)for(const s of[-1,1])piles.push([575+s*.9,z]);
  for(let i=1;i<BW.length;i++){const a=BW[i-1],b=BW[i],L2=Math.hypot(b[0]-a[0],b[1]-a[1]),nx2=-(b[1]-a[1])/L2*sg,nz2=(b[0]-a[0])/L2*sg;for(let s=0;s<=L2;s+=.5)posts.push([a[0]+(b[0]-a[0])*s/L2-nx2*1.25,a[1]+(b[1]-a[1])*s/L2-nz2*1.25]);for(let s=1;s<L2;s+=3)for(const o of[-1,1])piles.push([a[0]+(b[0]-a[0])*s/L2+nx2*o,a[1]+(b[1]-a[1])*s/L2+nz2*o])}
  inst(new THREE.BoxGeometry(.04,1.1,.04),MRail,posts,([x,z],V,E,SC)=>{V.set(x,DECK+.55,z);E.set(0,0,0);SC.set(1,1,1)},false);
  inst(new THREE.CylinderGeometry(.12,.12,1.2,8),MPile,piles,([x,z],V,E,SC)=>{V.set(x,DECK-.6,z);E.set(0,0,0);SC.set(1,1,1)});
  inst(new THREE.BoxGeometry(.12,3.2,.12),new THREE.MeshLambertMaterial({color:0x2e3030}),tall,([x,z],V,E,SC)=>{V.set(x,DECK+1.6,z);E.set(0,0,0);SC.set(1,1,1)});
  const L=BZ1-BZ0,bt=woodT(L/2.4);const bg=new THREE.Mesh(new THREE.BoxGeometry(2.4,.25,L),new THREE.MeshLambertMaterial({map:bt}));bg.position.set(575,DECK-.12,(BZ0+BZ1)/2);bg.receiveShadow=true;S.add(bg);
  for(const s of[-1,1])for(const[y,h]of[[DECK+1.1,.07],[DECK+.55,.035]]){const rl=new THREE.Mesh(new THREE.BoxGeometry(h,h,L),MRail);rl.position.set(575+s*1.17,y,(BZ0+BZ1)/2);S.add(rl)}
  const fm=new THREE.MeshStandardMaterial({color:0x34373a,roughness:.6,metalness:.4}),gz=BZ1-6;for(const dx of[-1.35,1.35]){const b2=new THREE.Mesh(new THREE.BoxGeometry(.3,4.4,.6),fm);b2.position.set(575+dx,DECK+2.2,gz);b2.castShadow=true;S.add(b2)}
  for(const[y,h,w2]of[[DECK+4.4,.4,3.2],[DECK+4.85,.12,3.6]]){const tb=new THREE.Mesh(new THREE.BoxGeometry(w2,h,.6),fm);tb.position.set(575,y,gz);S.add(tb)}for(let i=0;i<5;i++){const sl=new THREE.Mesh(new THREE.BoxGeometry(.05,.4,.6),fm);sl.position.set(575-1+i*.5,DECK+4,gz);S.add(sl)}
  for(let i=1;i<BW.length;i++){const a=BW[i-1],b=BW[i],L2=Math.hypot(b[0]-a[0],b[1]-a[1]),m=new THREE.Mesh(new THREE.BoxGeometry(2.6,.22,L2+.3),new THREE.MeshLambertMaterial({map:woodT(L2/2.6)}));m.position.set((a[0]+b[0])/2,DECK-.11,(a[1]+b[1])/2);m.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);m.receiveShadow=true;S.add(m);
   const nx2=-(b[1]-a[1])/L2*sg,nz2=(b[0]-a[0])/L2*sg;for(const[y,h]of[[DECK+1.1,.07],[DECK+.55,.035]]){const rl=new THREE.Mesh(new THREE.BoxGeometry(h,h,L2),MRail);rl.position.set((a[0]+b[0])/2-nx2*1.25,y,(a[1]+b[1])/2-nz2*1.25);rl.rotation.y=m.rotation.y;S.add(rl)}}}
 // 文明之基: angular tower of vertical dark-grey and rust perforated panels on a steel frame, open landings, stair inside, roof plate, lightning rod
 {const TX=604,TZ=307,H=14.5,perf=(c1,c2)=>{const t=ctex(128,256,(k)=>{k.clearRect(0,0,128,256);for(let x=0;x<128;x+=32){k.fillStyle=(x/32)%2?c1:c2;k.fillRect(x+1,0,30,256)}k.globalCompositeOperation='destination-out';for(let y=4;y<256;y+=6)for(let x=3+(y/6%2)*3;x<128;x+=6){k.beginPath();k.arc(x,y,1.5,0,6.3);k.fill()}k.fillRect(0,70,128,26);k.fillRect(0,180,128,22)});return t};
  const PM=new THREE.MeshLambertMaterial({map:perf('#826b53','#5a5a53'),alphaTest:.5,side:THREE.DoubleSide}),sm=new THREE.MeshStandardMaterial({color:0x444744,roughness:.6,metalness:.5});
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(2.3,3,H,7,1,true),PM);const uvt=tw.geometry.attributes.uv;for(let i=0;i<uvt.count;i++)uvt.setX(i,uvt.getX(i)*4);tw.position.set(TX,H/2,TZ);tw.rotation.y=.3;tw.castShadow=true;S.add(tw);
  for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3,c=new THREE.Mesh(new THREE.BoxGeometry(.18,H+.6,.18),sm);c.position.set(TX+Math.cos(a)*2.68,(H+.6)/2,TZ+Math.sin(a)*2.68);c.rotation.z=Math.cos(a)*.05;c.rotation.x=-Math.sin(a)*.05;S.add(c)}
  for(let i=0;i<44;i++){const a=i*.5,y=.3+i*.31,st=new THREE.Mesh(new THREE.BoxGeometry(1.1,.07,.45),sm);st.position.set(TX+Math.cos(a)*1.05,y,TZ+Math.sin(a)*1.05);st.rotation.y=-a;S.add(st)}
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.14,.14,H,8),sm);core.position.set(TX,H/2,TZ);S.add(core);for(const y of[4.8,9.6,H]){const pl=new THREE.Mesh(new THREE.CylinderGeometry(2.55,2.55,.14,7),sm);pl.position.set(TX,y,TZ);pl.rotation.y=.3;S.add(pl);const rl=new THREE.Mesh(new THREE.TorusGeometry(2.45,.035,4,7),MRail);rl.rotation.x=Math.PI/2;rl.position.set(TX,y+1.05,TZ);S.add(rl)}
  const rf=new THREE.Mesh(new THREE.CylinderGeometry(3.2,2.9,.3,7),sm);rf.position.set(TX,H+2.6,TZ);rf.rotation.y=.3;S.add(rf);for(let i=0;i<7;i+=2){const a=i/7*Math.PI*2+.3,p=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.6,6),sm);p.position.set(TX+Math.cos(a)*2.5,H+1.3,TZ+Math.sin(a)*2.5);S.add(p)}
  const rod=new THREE.Mesh(new THREE.CylinderGeometry(.03,.05,4,6),sm);rod.position.set(TX,H+4.7,TZ);S.add(rod);col(TX-2.8,TX+2.8,TZ-2.8,TZ+2.8,0,14);
  // bald cypresses: slim layered crowns
  const cyT=leafT(['#71894d','#5f7840','#83995a'],300,false),cyM=new THREE.MeshLambertMaterial({map:cyT}),cy=[];for(let i=0;i<9;i++){const a=i/9*6.3+.4,d=6.5+hsh(i,2,23)*2.5;cy.push([TX+Math.cos(a)*d,TZ+Math.sin(a)*d*.85,7+hsh(i,1,23)*4])}
  const cyG=(()=>{const parts=[];for(let k=0;k<4;k++){const c=new THREE.ConeGeometry(1.25-k*.25,2.2,8);c.translate(0,.25+k*.24+.5,0);c.scale(1,.45,1);parts.push(c)}return mergeGeometries(parts)})();
  inst(new THREE.CylinderGeometry(.12,.22,1,6),MPile,cy,([x,z,h],V,E,SC)=>{V.set(x,h*.25,z);E.set(0,0,0);SC.set(1,h*.5,1)});inst(cyG,cyM,cy,([x,z,h],V,E,SC)=>{V.set(x,h*.18,z);E.set(0,x,0);SC.set(h*.15,h,h*.15)});cy.forEach(([x,z])=>col(x-.3,x+.3,z-.3,z+.3,0,3))}
 // weeping willows: leafy crown + radial curtains of hanging strands; broadleaf trees, shrubs and ornamental grass on the lawns; lamps and benches on the path
 {const strT=ctex(128,256,(k)=>{k.clearRect(0,0,128,256);for(let i=0;i<70;i++){const x=hsh(i,1,29)*128,l=90+hsh(i,2,29)*166;k.strokeStyle=['#6f9447','#86a956','#5b7d3a'][i%3];k.lineWidth=1.6;k.beginPath();k.moveTo(x,0);k.quadraticCurveTo(x+(hsh(i,3,29)-.5)*16,l*.6,x+(hsh(i,4,29)-.5)*10,l);k.stroke();for(let y=8;y<l;y+=9){k.fillStyle=k.strokeStyle;k.fillRect(x+(hsh(i,y,30)-.5)*4,y,3,2)}}});
  const strM=new THREE.MeshLambertMaterial({map:strT,alphaTest:.35,side:THREE.DoubleSide}),crT=leafT(['#6b8f45','#7fa152','#587a39','#8fb062'],520),crM=new THREE.MeshLambertMaterial({map:crT,alphaTest:.4,side:THREE.DoubleSide});
  const curG=(()=>{const parts=[];for(let i=0;i<7;i++){const p=new THREE.PlaneGeometry(2.4,4.6);p.translate(0,-2.3,0);p.rotateX(.18);p.translate(0,0,1.9);p.rotateY(i/7*Math.PI*2);parts.push(p)}return mergeGeometries(parts)})();
  const crG=(()=>{const parts=[];for(let i=0;i<5;i++){const s=new THREE.IcosahedronGeometry(1.4+hsh(i,1,33)*.5,1);s.translate((hsh(i,2,33)-.5)*2.2,(hsh(i,3,33)-.5)*.6,(hsh(i,4,33)-.5)*2.2);parts.push(s)}return mergeGeometries(parts)})();
  const W2=[];const PR=offP(WL,3.2);for(let i=0;i<PR.length;i++){const a=PR[i],b=PR[(i+1)%PR.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let s=4;s<L;s+=15){const x=a[0]+(b[0]-a[0])*s/L,z=a[1]+(b[1]-a[1])*s/L;if(sugD(x,z)<8||polyD(x,z,BW)<4||Math.abs(x-575)<4&&z<115)continue;W2.push([x,z,.85+hsh(x,z,35)*.35,hsh(z,x,35)*6.3])}}
  inst(new THREE.CylinderGeometry(.2,.32,4.2,7),MPile,W2,([x,z,s,r],V,E,SC)=>{V.set(x,2.1*s,z);E.set(0,r,.06);SC.set(s,s,s)});inst(crG,crM,W2,([x,z,s,r],V,E,SC)=>{V.set(x,5*s,z);E.set(0,r,0);SC.set(s,s*.7,s)});inst(curG,strM,W2,([x,z,s,r],V,E,SC)=>{V.set(x,5.4*s,z);E.set(0,r,0);SC.set(s,s,s)},false);
  W2.forEach(([x,z])=>col(x-.3,x+.3,z-.3,z+.3,0,3));
  for(let t=0;t<220;t++){const x=470+hsh(t,5,31)*270,z=70+hsh(t,6,31)*300,dl=inPoly(x,z,WL)?0:segD(x,z,WL);if(!inPoly(x,z,PP)||dl<12||segD(x,z,PP)<18||sugD(x,z)<16)continue;TREES.push([x,z,.8+hsh(t,7,31)*.5])}
  const shr=[],grs=[];for(let t=0;t<900;t++){const x=465+hsh(t,8,39)*280,z=68+hsh(t,9,39)*310;if(!inPoly(x,z,PP)||inPoly(x,z,WL))continue;const dl=segD(x,z,WL),db=segD(x,z,PP),ds=sugD(x,z);if(!isGrass(x,z,dl,db,ds)||(dl>4.3&&dl<8.5))continue;const y=ht(x,z,dl,db,ds);if(dl<4.3){if(hsh(t,1,40)<.6)grs.push([x,z,y,.6+hsh(t,2,40)*.6])}else if(vn(x/9,z/9,44)>.55)shr.push([x,z,y,.5+hsh(t,3,40)*.6])}
  const shT=leafT(['#3f6a32','#4f7c3c','#365c2b','#5e8a45'],480,false),shM=new THREE.MeshLambertMaterial({map:shT});inst(new THREE.IcosahedronGeometry(1,1),shM,shr,([x,z,y,s],V,E,SC)=>{V.set(x,y+s*.45,z);E.set(0,x,0);SC.set(s*1.3,s*.75,s*1.1)});
  const grT=ctex(64,64,(k)=>{k.clearRect(0,0,64,64);for(let i=0;i<40;i++){const x=hsh(i,1,47)*64;k.strokeStyle=['#8fae5a','#a1a365','#6f8f44'][i%3];k.lineWidth=1.4;k.beginPath();k.moveTo(32,64);k.quadraticCurveTo((x+32)/2,30,x,4+hsh(i,2,47)*20);k.stroke()}}),grM=new THREE.MeshLambertMaterial({map:grT,alphaTest:.4,side:THREE.DoubleSide});
  const grG=(()=>{const a=new THREE.PlaneGeometry(1,1),b=a.clone();b.rotateY(Math.PI/2);const m=mergeGeometries([a,b]);m.translate(0,.5,0);return m})();inst(grG,grM,grs,([x,z,y,s],V,E,SC)=>{V.set(x,y,z);E.set(0,x,0);SC.set(s,s,s)},false);
  const PR2=offP(WL,6);for(let i=0;i<PR2.length;i++){const a=PR2[i],b=PR2[(i+1)%PR2.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<12)continue;const nx=-(b[1]-a[1])/L*sg,nz=(b[0]-a[0])/L*sg,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;LAMPS.push([x+nx*2,z+nz*2,Math.atan2(-nx,-nz)]);
   if(i%2){const bx2=x+nx*2.1+(b[0]-a[0])/L*4,bz2=z+nz*2.1+(b[1]-a[1])/L*4,ry=Math.atan2(b[0]-a[0],b[1]-a[1])+Math.PI/2,g=new THREE.Group();g.position.set(bx2,0,bz2);g.rotation.y=ry;S.add(g);const wm=new THREE.MeshLambertMaterial({map:woodT(1)});
    for(let k=0;k<4;k++){const sl=new THREE.Mesh(new THREE.BoxGeometry(1.8,.04,.11),wm);sl.position.set(0,.46,-.2+k*.13);g.add(sl)}for(const dx of[-.75,.75]){const lg=new THREE.Mesh(new THREE.BoxGeometry(.08,.46,.5),new THREE.MeshLambertMaterial({color:0x3a3c3c}));lg.position.set(dx,.23,0);g.add(lg)}col(bx2-.6,bx2+.6,bz2-.6,bz2+.6,0,.6)}}}
 // sugarcane patch by the west entrance (甘蔗田 landscape)
 {const cs=[],x0=482,z0=286;for(let i=0;i<180;i++)cs.push([x0+hsh(i,1,37)*14,z0+hsh(i,2,37)*7,2.2+hsh(i,3,37)*1]);const g=new THREE.CylinderGeometry(.03,.04,1,4),m=new THREE.MeshLambertMaterial({color:0x8fae5a}),im=new THREE.InstancedMesh(g,m,cs.length),M4=new THREE.Matrix4(),Qq=new THREE.Quaternion();cs.forEach(([x,z,h],i)=>{M4.compose(new THREE.Vector3(x,h/2+.12,z),Qq,new THREE.Vector3(1,h,1));im.setMatrixAt(i,M4)});S.add(im);
  textPlane('甘蔗田 Sugarcane',3,.5,'#6b4f2a','#f3e6c8',x0+7,1.1,z0-.6,Math.PI)}
 // walking: decks on the water, lawn mounds; wading elsewhere in the lake
 return{WL,PP,RC,RR,ground:(x,z)=>{if(x<450||x>760||z<55||z>395)return null;if(onRing(x,z)||onBridge(x,z)||polyD(x,z,BW)<1.3)return DECK;if(inPoly(x,z,WL))return -.35;if(!inPoly(x,z,PP))return null;const dl=segD(x,z,WL),db=segD(x,z,PP),ds=sugD(x,z);return isGrass(x,z,dl,db,ds)?ht(x,z,dl,db,ds):null}}})();
// ---------- 建國市場 (臺中市公有建國零售市場, 2016, 余曉嵐建築師事務所): 4 floors (1F market 8 m clear, parking above), red-brick "shophouse" facades
// with grey-white mouldings, arcades of arches, numbered gable gates, dark-grey sloped roof bands with dormers, corner tower with a copper-red dome;
// inside, aisles (OSM 1街・7街・三路・六路・九路) lined with stalls under hanging lights (refs/jianguo_photos.png, refs/jianguo_gpt_inside.png)
{const MB=WORLD.buildings.find(b=>b.n==='臺中市公有建國零售市場');if(MB){const P=MB.p,H1=8,HT=18,cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const Bf={},q4=(m,a,b2,c,d,U=1,V=1,u0=0,v0=0)=>{const o=Bf[m.uuid]||(Bf[m.uuid]={m,p:[],u:[]});o.p.push(...a,...b2,...c,...a,...c,...d);o.u.push(u0,v0,u0+U,v0,u0+U,v0+V,u0,v0,u0+U,v0+V,u0,v0+V)};
 // facade bays: ground-floor arcade (6 m bay: brick piers, arch, dark arcade) and upper floors (brick, grey-white bands, windows and louvres)
 const brick=(k,x0,y0,w,h)=>{for(let y=y0,r=0;y<y0+h;y+=5,r++)for(let x=x0+(r%2)*6-12;x<x0+w;x+=12){const v=hsh(x,y,61);k.fillStyle=v<.33?'#9c5847':v<.66?'#b16c55':'#874c3d';k.fillRect(Math.max(x0,x)+.5,y+.5,Math.min(11,x0+w-x)-1,4)}};
 const gfT=ctex(192,256,(k)=>{k.fillStyle='#a89d91';k.fillRect(0,0,192,256);brick(k,0,0,192,256);k.fillStyle='#1f1b19';k.beginPath();k.moveTo(36,256);k.lineTo(36,104);k.arc(96,104,60,Math.PI,0);k.lineTo(156,256);k.fill();
   k.fillStyle='#3a3230';k.fillRect(44,150,104,106);k.fillStyle='rgba(255,226,170,.35)';k.fillRect(44,170,104,86);k.fillStyle='#d1cdc1';k.lineWidth=8;k.strokeStyle='#d1cdc1';k.beginPath();k.arc(96,104,64,Math.PI,0);k.stroke();k.fillRect(0,0,192,14);k.fillRect(26,96,10,10);k.fillRect(156,96,10,10)});
 const upT=ctex(192,320,(k)=>{k.fillStyle='#a89d91';k.fillRect(0,0,192,320);brick(k,0,0,192,320);k.fillStyle='#d1cdc1';for(const y of[0,104,208])k.fillRect(0,y,192,12);k.fillRect(0,300,192,20);k.fillRect(0,0,12,320);k.fillRect(180,0,12,320);
   for(const y of[28,132,236]){k.fillStyle='#d1cdc1';k.fillRect(42,y-6,108,62);k.fillStyle='#536068';k.fillRect(50,y,92,50);k.fillStyle='#858b8c';for(let i=0;i<7;i++)k.fillRect(50,y+4+i*7,92,3)}});
 const roofT=ctex(128,128,(k)=>{k.fillStyle='#4d5357';k.fillRect(0,0,128,128);k.fillStyle='#5d6468';for(let x=0;x<128;x+=8)k.fillRect(x,0,3,128)});
 const M=(t,o={})=>new THREE.MeshLambertMaterial({map:t,side:THREE.DoubleSide,...o}),MG=M(gfT),MU=M(upT),MR=M(roofT),MW=new THREE.MeshLambertMaterial({color:0xd1cdc1,side:THREE.DoubleSide}),MK=new THREE.MeshLambertMaterial({color:0x9c5847,side:THREE.DoubleSide});TXTM.push(MG);
 const E=[];for(let i=0;i<P.length;i++){const a=P[i],c=P[(i+1)%P.length],L=Math.hypot(c[0]-a[0],c[1]-a[1]);if(L<.3)continue;let nx=(c[1]-a[1])/L,nz=-(c[0]-a[0])/L;const mx=(a[0]+c[0])/2,mz=(a[1]+c[1])/2;if(inPoly(mx+nx*.5,mz+nz*.5,P)){nx=-nx;nz=-nz}E.push({a,c,L,nx,nz})}
 // gates: the longest street edges get numbered gable gates (walk-in openings); everything else is wall with an arcade texture
 const gates=E.map((e,i)=>({e,i})).filter(o=>o.e.L>24).sort((a,b)=>b.e.L-a.e.L).slice(0,6).map((o,k)=>({...o,n:k+1}));const gateOf=i=>gates.find(g=>g.i===i);
 for(let i=0;i<E.length;i++){const e=E[i],{a,c,L}=e,g=gateOf(i);const W=(t0,t1,y0,y1,m,du,dv,v0=0)=>{const A=[a[0]+(c[0]-a[0])*t0/L,a[1]+(c[1]-a[1])*t0/L],B=[a[0]+(c[0]-a[0])*t1/L,a[1]+(c[1]-a[1])*t1/L];q4(m,[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]],(t1-t0)/du,(y1-y0)/dv,t0/du,v0)};
  const fr={cx:a[0],cz:a[1],ax:(c[0]-a[0])/L,az:(c[1]-a[1])/L},so=(-(c[1]-a[1])/L*e.nx+(c[0]-a[0])/L*e.nz)>0?1:-1;// sign of the outward normal in the edge frame
  if(g){const m=L/2,hw=3.2;W(0,m-hw,0,H1,MG,6,H1);W(m+hw,L,0,H1,MG,6,H1);W(m-hw,m+hw,6.8,H1,MK,6,1);ocol(fr,0,m-hw,so>0?-.4:0,so>0?0:.4,0,H1);ocol(fr,m+hw,L,so>0?-.4:0,so>0?0:.4,0,H1);g.m=m;g.fr=fr;g.so=so}
  else{W(0,L,0,H1,MG,6,H1);if(L>.5)ocol(fr,0,L,so>0?-.4:0,so>0?0:.4,0,H1)}
  W(0,L,H1,HT,MU,6,HT-H1);
  // eaves cornice and the sloped dark-grey roof band (mansard) leaning inward, dormers on long edges
  const o=(t,off,y)=>[a[0]+(c[0]-a[0])*t/L+e.nx*off,y,a[1]+(c[1]-a[1])*t/L+e.nz*off];q4(MW,o(0,.5,HT),o(L,.5,HT),o(L,.5,HT+.6),o(0,.5,HT+.6));q4(MW,o(0,0,HT+.6),o(L,0,HT+.6),o(L,.5,HT+.6),o(0,.5,HT+.6));
  q4(MR,o(0,.3,HT+.6),o(L,.3,HT+.6),o(L,-3.2,HT+3.4),o(0,-3.2,HT+3.4),L/3,1.5);
  if(L>20)for(let t=6;t<L-4;t+=12){const g2=new THREE.Group(),p=o(t,-1.2,HT+1.5);g2.position.set(p[0],p[1],p[2]);g2.rotation.y=Math.atan2(e.nx,e.nz);S.add(g2);const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,2,1.6),MW);g2.add(b);const r=new THREE.Mesh(new THREE.ConeGeometry(1.7,1.1,4),MR);r.position.y=1.5;r.rotation.y=Math.PI/4;r.scale.set(1,1,.7);g2.add(r);const w=new THREE.Mesh(new THREE.PlaneGeometry(1.2,1.2),new THREE.MeshLambertMaterial({color:0x536068}));w.position.set(0,0,.81);g2.add(w)}}
 // numbered gable gates: protruding brick portal taller than the eaves, round arch opening, grey-white mouldings, big number, sign board
 for(const g of gates){const{e}=g,m=g.m,A=[g.e.a[0]+(g.e.c[0]-g.e.a[0])*m/e.L,g.e.a[1]+(g.e.c[1]-g.e.a[1])*m/e.L],ry=Math.atan2(e.nx,e.nz),G=new THREE.Group();G.position.set(A[0],0,A[1]);G.rotation.y=ry;S.add(G);
  const bx=(x0,x1,y0,y1,z0,z1,mm)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),mm);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.castShadow=true;G.add(o)};
  for(const s of[-1,1]){bx(s*3.2-(s>0?0:1.4),s*3.2+(s>0?1.4:0),0,HT+4,-.2,1.2,MK);bx(s*3.2-(s>0?0:1.6),s*3.2+(s>0?1.6:0),HT+4,HT+4.5,-.3,1.3,MW);for(const y of[H1,13])bx(s*3.2-(s>0?0:1.5),s*3.2+(s>0?1.5:0),y,y+.35,-.25,1.25,MW)}
  const sh=new THREE.Shape([new THREE.Vector2(-3.2,6.8),new THREE.Vector2(3.2,6.8),new THREE.Vector2(3.2,HT+2.5),new THREE.Vector2(0,HT+5),new THREE.Vector2(-3.2,HT+2.5)]);const arch=new THREE.Path();arch.absarc(0,4.4,3,0,Math.PI,false);
  const fg=new THREE.ExtrudeGeometry(sh,{depth:.5,bevelEnabled:false});const f=new THREE.Mesh(fg,MK);f.position.z=.7;G.add(f);bx(-3.4,3.4,6.6,7,.6,1.3,MW);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.05,.18,6,24,Math.PI),MW);ring.position.set(0,4.4+.0,1.25);G.add(ring);bx(-3.3,-2.9,0,4.4,.9,1.3,MW);bx(2.9,3.3,0,4.4,.9,1.3,MW);
  const num=document.createElement('canvas');num.width=num.height=128;{const k=num.getContext('2d');k.fillStyle='#d1cdc1';k.beginPath();k.arc(64,64,60,0,6.3);k.fill();k.fillStyle='#3a3a3a';k.font='bold 92px sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(String(g.n),64,70)}
  const nt=new THREE.CanvasTexture(num);nt.colorSpace=THREE.SRGBColorSpace;const nm=new THREE.Mesh(new THREE.CircleGeometry(.8,24),new THREE.MeshLambertMaterial({map:nt}));nm.position.set(0,HT+.8,1.22);G.add(nm);const nm2=nm.clone();nm2.position.set(0,7.6,1.31);nm2.scale.setScalar(.6);G.add(nm2);
  const P2=(x,y,z)=>{const c=Math.cos(ry),s=Math.sin(ry);return[A[0]+x*c+z*s,y,A[1]-x*s+z*c]},sp=P2(0,HT-2,1.25);textPlane('建 國 市 場',5.6,1.4,'#e8e2d0','#7a2e22',sp[0],sp[1],sp[2],ry)}
 // corner tower with copper-red dome and lantern at the vertex nearest the 進德路 / 樂業二路 corner
 {let tv=P[0],bd=1e9;for(const p of P){const d=Math.hypot(p[0]-618,p[1]-541);if(d<bd){bd=d;tv=p}}const tx=tv[0]+(cx-tv[0])*.05,tz=tv[1]+(cz-tv[1])*.05,G=new THREE.Group();G.position.set(tx,0,tz);S.add(G);
  const tw=new THREE.Mesh(new THREE.CylinderGeometry(5,5,HT+4,8,1),MU);tw.position.y=(HT+4)/2;tw.rotation.y=Math.PI/8;const uv=tw.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*5,uv.getY(i)*1.3);G.add(tw);
  for(const y of[H1,HT,HT+4]){const r=new THREE.Mesh(new THREE.CylinderGeometry(5.35,5.35,.45,8),MW);r.position.y=y;r.rotation.y=Math.PI/8;G.add(r)}
  const dm=new THREE.Mesh(new THREE.SphereGeometry(4.6,20,10,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0x8a4a3a,roughness:.55,metalness:.25}));dm.position.y=HT+4.2;dm.scale.y=.75;G.add(dm);
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,rb=new THREE.Mesh(new THREE.TorusGeometry(4.6,.08,4,20,Math.PI/2),MW);rb.position.y=HT+4.2;rb.rotation.set(0,a,Math.PI/2);rb.scale.set(.75,1,1);G.add(rb)}
  const ln=new THREE.Mesh(new THREE.CylinderGeometry(.8,.9,1.6,8),MW);ln.position.y=HT+8.4;G.add(ln);const lc=new THREE.Mesh(new THREE.ConeGeometry(1,1.2,8),new THREE.MeshStandardMaterial({color:0x8a4a3a,roughness:.55,metalness:.25}));lc.position.y=HT+9.8;G.add(lc);col(tx-5,tx+5,tz-5,tz+5,0,HT)}
 // roof parking deck, interior floor and ceiling
 fillPoly(P,HT+.55,'plain',C(0x8f9090));fillPoly(P,.12,'plain',C(0xeceae4));{const sh=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ShapeGeometry(sh);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshLambertMaterial({color:0xd8d9d4,emissive:0x6a6b68,side:THREE.DoubleSide}));m.position.y=H1;S.add(m)}
 // interior: aisles along the OSM market streets, stalls both sides, columns, hanging lights and yellow street signs
 {const AIS=WORLD.roads.filter(r=>['1 街','7 街','三路','六路','九路'].includes(r.n)&&r.p.some(p=>inPoly(p[0],p[1],P))),cats=[['蔬菜','#2e7d32',[0x5fa040,0x86c25a,0x3f7f2f]],['水果','#ef6c00',[0xf29a2e,0xe0452a,0xf2c230]],['豬肉','#c62828',[0xe8a39a,0xd9817a,0xf0c0b5]],['海鮮','#1565c0',[0xdfe8ee,0x9fb7c7,0x7c8f9c]],['熟食','#6d4c41',[0xc58b4a,0xe0b070,0x9a5a2a]],['南北貨','#4e342e',[0xb08a5a,0x8a6a3a,0xd8c49a]],['五金','#455a64',[0x9aa0a6,0x5c6670,0xc0c6cc]]];
  const cv=document.createElement('canvas');cv.width=1024;cv.height=128;{const k=cv.getContext('2d');cats.forEach(([n,bg],i)=>{const x=i*146;k.fillStyle=bg;k.fillRect(x,0,146,128);k.fillStyle='#fff';k.font='bold 54px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+73,66)})}const ct=new THREE.CanvasTexture(cv);ct.colorSpace=THREE.SRGBColorSpace;const SM=new THREE.MeshLambertMaterial({map:ct,side:THREE.DoubleSide});TXTM.push(SM);
  const sp=[],su=[],lights=[],cols2=[];let si=0;
  for(const r of AIS){const name={'1 街':'建國一街','7 街':'建國七街','三路':'建國三路','六路':'建國六路','九路':'建國九路'}[r.n];
   for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<6)continue;const ux=(b[0]-a[0])/L,uz=(b[1]-a[1])/L,nx=-uz,nz=ux,fr={cx:a[0],cz:a[1],ax:ux,az:uz};
    for(let t=4;t<L-3;t+=2.6){for(const sd of[-1,1]){const x=a[0]+ux*t+nx*sd*4.3,z=a[1]+uz*t+nz*sd*4.3;if(!inPoly(x,z,P)||!inPoly(x+nx*sd*2,z+nz*sd*2,P))continue;const cat=cats[Math.floor(hsh(Math.round(x/8),Math.round(z/8),71)*cats.length)],ci=cats.indexOf(cat);
      box(x-.05,x+.05,0,0,z-.05,z+.05,WHITE,'plain');// keep bucket alive
      const o=(dt,dn,y)=>[x+ux*dt+nx*sd*dn,y,z+uz*dt+nz*sd*dn];quadOut('plain',[o(-1.2,-1,.9),o(1.2,-1,.9),o(1.2,1,.9),o(-1.2,1,.9)],[x,0,z],[0,0,1,1],C(0xf2f5f7));for(const[dn0,dn1]of[[-1,-1],[1,1]])quadOut('plain',[o(-1.2,dn0,0),o(1.2,dn0,0),o(1.2,dn1,.9),o(-1.2,dn1,.9)],[x+nx*sd*(dn0>0?-3:3),.4,z+nz*sd*(dn0>0?-3:3)],[0,0,1,1],C(0xdfe4e7));
      for(let k2=0;k2<4;k2++){const cc=cat[2][k2%3],dt=-.9+k2*.6;const p0=o(dt-.25,-.6,.92),p1=o(dt+.25,.4,1.15);box(Math.min(p0[0],p1[0]),Math.max(p0[0],p1[0]),.92,1.05+hsh(t,k2,73)*.2,Math.min(p0[2],p1[2]),Math.max(p0[2],p1[2]),C(cc),'plain')}
      for(const dt of[-.7,.7]){const q0=o(dt-.3,-1.45,0),q1=o(dt+.3,-1.05,.35);box(Math.min(q0[0],q1[0]),Math.max(q0[0],q1[0]),0,.35,Math.min(q0[2],q1[2]),Math.max(q0[2],q1[2]),C(hsh(t,dt,79)>.5?0xc62828:0x2e7d32),'plain')}
      quadOut('plain',[o(-1.3,1.25,0),o(1.3,1.25,0),o(1.3,1.25,2.3),o(-1.3,1.25,2.3)],[x+nx*sd*-2,1,z+nz*sd*-2],[0,0,1,1],C(0x8d9396));
      const A2=o(-1,-1.05,2.9),B2=o(1,-1.05,2.9),f=sd>0;const u0=ci/7,u1=(ci+1)/7-.003;const AA=f?B2:A2,BB=f?A2:B2;sp.push(AA[0],2.9,AA[2],BB[0],2.9,BB[2],BB[0],2.4,BB[2],AA[0],2.9,AA[2],BB[0],2.4,BB[2],AA[0],2.4,AA[2]);su.push(u0,1,u1,1,u1,0,u0,1,u1,0,u0,0);
      lights.push(o(0,-.2,3.6));ocol(fr,t-1.3,t+1.3,sd>0?3.2:-5.6,sd>0?5.6:-3.2,0,2.3);si++}
     if(Math.round(t/2.6)%4===0)for(const sd of[-1,1]){const x=a[0]+ux*t+nx*sd*7,z=a[1]+uz*t+nz*sd*7;if(inPoly(x,z,P))cols2.push([x,z])}}
    const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inPoly(mx,mz,P))textPlane(name+'  ↑',4,.7,'#f2c230','#1a1a1a',mx,5,mz,Math.atan2(ux,uz))}}
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.computeVertexNormals();S.add(new THREE.Mesh(g,SM))}
  {const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1.4,.06,.18),new THREE.MeshBasicMaterial({color:0xf4f8ff}),lights.length),M4=new THREE.Matrix4();lights.forEach((p,k)=>{M4.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(k,M4)});S.add(im)}
  {const im=new THREE.InstancedMesh(new THREE.BoxGeometry(.8,H1,.8),new THREE.MeshLambertMaterial({color:0xa9aaa5}),cols2.length),M4=new THREE.Matrix4();cols2.forEach((p,k)=>{M4.makeTranslation(p[0],H1/2,p[1]);im.setMatrixAt(k,M4);col(p[0]-.4,p[0]+.4,p[1]-.4,p[1]+.4,0,H1)});S.add(im)}}
 for(const k in Bf){const o=Bf[k],g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.u,2));g.computeVertexNormals();const m=new THREE.Mesh(g,o.m);m.castShadow=m.receiveShadow=true;S.add(m)}
 HZP.push(['建國市場','2016 年遷到東區的建國市場：外觀仿日治時期紅磚街屋，有拱廊、編號山牆門和轉角圓頂塔；一樓挑高 8 公尺的傳統市場有七百多個攤位，可以從各號門走進去逛。',[cx,4,cz],[-90,45,-60],110])}}
// 旱溪觀光夜市 (旱溪東路一段 × 振興路 lot; Tue/Thu/Fri/Sat 16:00–24:00, ~220 stalls): stall rows with stainless carts, coloured tarps on poles, glowing signboards,
// warm bulbs, a dining area with tables and stools, aisles 4–5 m wide (ChatGPT survey: layout is a game-design arrangement, not the official stall plan)
const NMPATHS=[];{const O=[1468,960],U=[86,41],V=[-6,37],LU=Math.hypot(...U),LV=Math.hypot(...V),u=[U[0]/LU,U[1]/LU],v=[V[0]/LV,V[1]/LV],P=(a,b)=>[O[0]+u[0]*a+v[0]*b,O[1]+u[1]*a+v[1]*b],ry=Math.atan2(u[0],u[1]);
 const hsh=(i,j,s)=>{const x=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return x-Math.floor(x)};
 // lot surface
 {const c=[P(0,0),P(LU,0),P(LU,LV),P(0,LV)];fillPoly(c,.1,'plain',C(0x55585a))}
 const NAMES=['雞排','臭豆腐','烤玉米','珍珠奶茶','蚵仔煎','大腸包小腸','鹽酥雞','章魚燒','地瓜球','滷味','碳烤','水煎包','綿綿冰','車輪餅','套圈圈','射氣球','撈金魚','彈珠台','襪子三雙','手機殼','烤魷魚','木瓜牛奶','雞蛋糕','炸湯圓'];
 const BG=['#c8102e','#f2c230','#0b6e4f','#1d4f9c','#e36414','#6a1b9a','#111111','#d81b60'];
 // sign atlas: 4 × 6 cells
 const cv=document.createElement('canvas');cv.width=1024;cv.height=768;{const k=cv.getContext('2d');NAMES.forEach((n,i)=>{const x=(i%4)*256,y=Math.floor(i/4)*128;k.fillStyle=BG[i%BG.length];k.fillRect(x,y,256,128);k.fillStyle=i%8===1?'#1a1a1a':'#ffffff';k.font='bold 56px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(n,x+128,y+66,236);k.strokeStyle='#ffffff';k.lineWidth=6;k.strokeRect(x+5,y+5,246,118)})}
 const st=new THREE.CanvasTexture(cv);st.colorSpace=THREE.SRGBColorSpace;const SM=new THREE.MeshLambertMaterial({map:st,side:THREE.DoubleSide});TXTM.push(SM);
 const sp=[],su=[],bulbs=[],TARP=[0xc62828,0xf5f5f5,0x1565c0,0xf9a825,0x2e7d32,0xef6c00];
 // stall: a = along-row position (m), b = across, face = +1/−1 (side facing the aisle)
 const stall=(a,b,face,w,i)=>{const fb=b+face*1.2;const c0=P(a-w/2+.1,b-1.25),c1=P(a+w/2-.1,b+1.25);
  const q=(da,db,y0,y1,dda,ddb,col)=>{const p=P(a+da,b+db);const g=[[-dda/2,-ddb/2],[dda/2,-ddb/2],[dda/2,ddb/2],[-dda/2,ddb/2]].map(([x,z])=>[p[0]+u[0]*x+v[0]*z,p[1]+u[1]*x+v[1]*z]);for(let k=0;k<4;k++){const A=g[k],B=g[(k+1)%4];quadOut('plain',[[A[0],y0,A[1]],[B[0],y0,B[1]],[B[0],y1,B[1]],[A[0],y1,A[1]]],[p[0],(y0+y1)/2,p[1]],[0,0,1,1],col)}quadOut('plain',[[g[0][0],y1,g[0][1]],[g[1][0],y1,g[1][1]],[g[2][0],y1,g[2][1]],[g[3][0],y1,g[3][1]]],[p[0],y1-1,p[1]],[0,0,1,1],col);quadOut('plain',[[g[0][0],y0,g[0][1]],[g[1][0],y0,g[1][1]],[g[2][0],y0,g[2][1]],[g[3][0],y0,g[3][1]]],[p[0],y0+1,p[1]],[0,0,1,1],col)};
  q(0,face*.3,0,.95,w-.4,1.4,C(0xb9c0c4));q(0,face*.3,.95,1.0,w-.3,1.5,C(0xd9dde0));q(0,face*.95,1.0,1.45,w-.5,.06,C(0xe9f2f5));// cart, counter, sneeze glass
  q(0,0,2.75,2.85,w,3.1,C(TARP[(i*7)%TARP.length]));for(const da of[-w/2+.1,w/2-.1])for(const db of[-1.45,1.45])q(da,db,0,2.75,.06,.06,C(0x8d9396));
  if(i%3===0)q(0,-face*.6,0,1.6,w-.6,.6,C(0x3a4044));// back shelf / grill
  // sign over the front edge, facing the aisle
  const n=i%NAMES.length,cu=(n%4)/4,cv0=1-Math.floor(n/4)/6,p0=P(a-w/2+.15,b+face*1.58),p1=P(a+w/2-.15,b+face*1.58);const A=face>0?p0:p1,B=face>0?p1:p0;
  sp.push(A[0],3.45,A[1],B[0],3.45,B[1],B[0],2.85,B[1],A[0],3.45,A[1],B[0],2.85,B[1],A[0],2.85,A[1]);su.push(cu,cv0,cu+.25,cv0,cu+.25,cv0-1/6,cu,cv0,cu+.25,cv0-1/6,cu,cv0-1/6);
  for(const da of[-w/4,w/4]){const p=P(a+da,b+face*.9);bulbs.push([p[0],2.55,p[1]])}col(Math.min(c0[0],c1[0]),Math.max(c0[0],c1[0]),Math.min(c0[1],c1[1]),Math.max(c0[1],c1[1]),0,1)};
 // rows: back-to-back double rows separated by aisles; the first row along the lot edge is the 100 m food street
 let i=0;const rows=[[2.2,1],[10.5,-1],[13.3,1],[21.8,-1],[24.6,1],[33.4,-1]];for(const[b,f]of rows)for(let a=3;a<LU-3;a+=3.1){if(b>12&&b<26&&a>LU*.62&&a<LU*.82)continue;stall(a,b,f,2.9,i++)}
 // dining area: folding tables and plastic stools in the gap of the middle rows
 for(let a=LU*.64;a<LU*.8;a+=2.6)for(const b of[15.5,19.5]){const p=P(a,b);box(p[0]-.45,p[0]+.45,.72,.76,p[1]-.45,p[1]+.45,C(0xe8e8e8),'plain');box(p[0]-.04,p[0]+.04,0,.72,p[1]-.04,p[1]+.04,C(0x999999),'plain');for(const[dx,dz]of[[.8,0],[-.8,0],[0,.8],[0,-.8]])box(p[0]+dx-.17,p[0]+dx+.17,0,.45,p[1]+dz-.17,p[1]+dz+.17,C(hsh(a,b+dx,3)>.5?0xd32f2f:0x1976d2),'plain')}
 {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(su,2));g.computeVertexNormals();S.add(new THREE.Mesh(g,SM))}
 {const bm=new THREE.MeshBasicMaterial({color:0xffd98a}),im=new THREE.InstancedMesh(new THREE.SphereGeometry(.09,6,4),bm,bulbs.length),M4=new THREE.Matrix4();bulbs.forEach((p,k)=>{M4.makeTranslation(p[0],p[1],p[2]);im.setMatrixAt(k,M4)});S.add(im)}
 // entrance arch with the market name, string lights over the main aisles
 {const a0=P(-1,6.4),a1=P(-1,8.4+4);for(const p of[P(-1,5.9),P(-1,12.9)]){box(p[0]-.25,p[0]+.25,0,5.2,p[1]-.25,p[1]+.25,C(0xc62828),'plain');col(p[0]-.3,p[0]+.3,p[1]-.3,p[1]+.3,0,5)}const m=P(-1.1,9.4);textPlane('旱溪觀光夜市',7,1.2,'#c62828','#ffe082',m[0],4.6,m[1],ry+Math.PI)}
 {const lights=[];for(const b of[6.3,17.6,29])for(let a=2;a<LU-2;a+=1.2){const p=P(a,b);lights.push([p[0],3.9+Math.sin(a*.8)*.15,p[1],a])}const cols=[0xffd54f,0xff7043,0x4fc3f7,0xaed581,0xf06292];
  const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,5,4),new THREE.MeshBasicMaterial({color:0xffffff}),lights.length),M4=new THREE.Matrix4(),cc=new THREE.Color();lights.forEach(([x,y,z,a],k)=>{M4.makeTranslation(x,y,z);im.setMatrixAt(k,M4);im.setColorAt(k,cc.setHex(cols[k%cols.length]))});S.add(im)}
 // shoppers walk the aisles
 for(const b of[6.3,17.6,29]){const a=P(2,b),c=P(LU-2,b);NMPATHS.push([a[0],a[1],c[0],c[1],0],[a[0],a[1],c[0],c[1],0])}
 HZP.push(['旱溪觀光夜市','旱溪東路一段與振興路口的露天夜市，週二、四、五、六傍晚到午夜，約 220 攤：雞排、臭豆腐、烤玉米、套圈圈⋯⋯',P(LU/2,LV/2).concat([]).length?[P(LU/2,LV/2)[0],2,P(LU/2,LV/2)[1]]:[0,0,0],[-40,30,-40],45])}
// 樂成宮 旱溪媽祖廟 (1753; 正殿 1924, 三川殿 1928 by 陳應彬; 後殿・護龍 1991): three courts, nine bays; 三川殿 with the raised centre roof (升庵假四垂),
// 正殿 double-eaved 歇山, two-storey 後殿 and 護龍; orange-red barrel tiles, swallowtail ridges, twin dragons and 剪黏 on the ridges, octagonal stone dragon columns,
// 青斗石 lions, painted door gods, red lanterns; 廟埕 with the bronze incense burner and a stage opposite (refs/lecheng_photos.png + ChatGPT survey). Faces south-west.
{const fx=fitXF(WORLD.landmarks['樂成宮'],[0,2],40,40,false);if(fx.s>0){fx.s=-fx.s;fx.c=-fx.c}beginXF(fx);// front toward the 廟埕 on the west (the temple faces south-west)
 const hsh=(i,j,s)=>{const v=Math.sin(i*127.1+j*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const L=c=>new THREE.MeshLambertMaterial({color:c}),RED=L(0xa3261f),DRED=L(0x7c1a14),STN=L(0x9a958a),GRAN=L(0x7d7a72),GOLD=new THREE.MeshStandardMaterial({color:0xd9a520,metalness:.6,roughness:.35}),GRN=L(0x2f7a4f),BLU=L(0x1d4f8c),WOOD=L(0x5b3a24);
 const tileT=ctex(128,128,(k)=>{k.fillStyle='#b8552c';k.fillRect(0,0,128,128);for(let x=0;x<128;x+=16){const g=k.createLinearGradient(x,0,x+16,0);g.addColorStop(0,'#8a3a1e');g.addColorStop(.5,'#d97a43');g.addColorStop(1,'#8a3a1e');k.fillStyle=g;k.fillRect(x+3,0,10,128)}k.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<128;y+=32)k.fillRect(0,y,128,3)});tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping;
 const TM=new THREE.MeshLambertMaterial({map:tileT,side:THREE.DoubleSide});
 const G=new THREE.Group();const add=(geo,mat,x,y,z,ry=0,sh=true)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=sh;m.receiveShadow=true;G.add(m);return m},bx=(x0,x1,y0,y1,z0,z1,m)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 // curved roof: ridge along x, concave slopes, eaves and ridge ends lift (swallowtail line)
 const roof=(x0,x1,z0,z1,ye,yr,lift=1.1,hipEnds=false)=>{const nu=20,nv=8,pos=[],uv=[],ix=[],xc=(x0+x1)/2,zc=(z0+z1)/2,hw=(x1-x0)/2;
  for(const side of[-1,1]){const base=pos.length/3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,x=x0+(x1-x0)*u,e=Math.pow(Math.abs(2*u-1),4)*lift,z=zc+side*v*((z1-z0)/2),y=yr+(ye-yr)*Math.pow(v,1.35)+e*(.35+.65*v);pos.push(x,y,z);uv.push(u*(x1-x0)/1.6,v*(z1-z0)/2.4)}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=base+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,c,b,b,c,d)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();add(g,TM,0,0,0);
  // gable ends (red with gold edging) and eave fascia
  for(const x of[x0+.05,x1-.05]){const sh=new THREE.Shape([new THREE.Vector2(z0+.4,ye+.1),new THREE.Vector2(z1-.4,ye+.1),new THREE.Vector2(zc,yr-.1)]);const gg=new THREE.ShapeGeometry(sh);gg.rotateY(-Math.PI/2);add(gg,RED,x,0,0,0,false).scale.set(1,1,1)}
  // ridge: green-glazed band, jiannian floral strip, swallowtails at both ends
  const yl=yr+lift*.35;bx(x0+.6,x1-.6,yr-.05,yr+.55,zc-.28,zc+.28,GRN);bx(x0+.8,x1-.8,yr+.2,yr+.5,zc-.31,zc+.31,L(0xd8c79a));
  for(let x=x0+1.2;x<x1-1.1;x+=.7)bx(x-.18,x+.18,yr+.55,yr+.8,zc-.12,zc+.12,[GOLD,BLU,GRN,RED][Math.floor(hsh(x,yr,3)*4)]);
  for(const s of[-1,1]){const xe=s<0?x0+.3:x1-.3;for(const dz of[-.16,.16]){const c=new THREE.CatmullRomCurve3([new THREE.Vector3(xe-s*1.6,yr+.25,zc+dz),new THREE.Vector3(xe-s*.6,yr+.5,zc+dz),new THREE.Vector3(xe+s*.3,yr+.85+lift*.3,zc+dz*1.6),new THREE.Vector3(xe+s*.75,yr+1.35+lift*.3,zc+dz*2.6)]);add(new THREE.TubeGeometry(c,12,.11,6),L(0x7c2a16),0,0,0)}add(new THREE.SphereGeometry(.16,6,5),GOLD,xe+s*.75,yr+1.4+lift*.3,zc);{}}
  // eave edge: gold-tipped tile ends
  for(const s of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const u=i/20;pts.push(new THREE.Vector3(x0+(x1-x0)*u,ye+Math.pow(Math.abs(2*u-1),4)*lift,zc+s*(z1-z0)/2))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.12,5),L(0x6d2a16),0,0,0)}
  return{yr,zc,xc}};
 // twin dragons chasing the pearl on a ridge
 const dragons=(xc,y,zc,span)=>{const pearl=add(new THREE.SphereGeometry(.38,12,10),GOLD,xc,y+1.3,zc);add(new THREE.CylinderGeometry(.08,.12,.8,6),GOLD,xc,y+.6,zc);
  for(const s of[-1,1]){const pts=[];for(let i=0;i<=16;i++){const t=i/16;pts.push(new THREE.Vector3(xc+s*(span*(1-t)+.9),y+.4+Math.sin(t*Math.PI*2.5)*.45+t*.6,zc+Math.sin(t*Math.PI*3)*.12))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.17,7),L(0x2f8a5a),0,0,0);
   const hd=add(new THREE.SphereGeometry(.34,10,8),L(0x2f8a5a),xc+s*.95,y+1.1,zc);hd.scale.set(1.4,.9,.9);for(let i=1;i<6;i++){const p=pts[i*3];add(new THREE.ConeGeometry(.12,.35,5),L(0xd9a520),p.x,p.y+.22,p.z)}}};
 // jiannian figures cluster (牌頭) at ridge corners
 const figures=(x,y,z,n=5)=>{for(let i=0;i<n;i++){const c=[0xd94a3a,0x2f6fb0,0xe8c24a,0x3f9a55,0xf0e6d2][i%5];add(new THREE.CylinderGeometry(.09,.15,.55,6),L(c),x+(i-n/2)*.28,y+.28,z+(hsh(i,x,5)-.5)*.3);add(new THREE.SphereGeometry(.1,6,5),L(0xe8c8a0),x+(i-n/2)*.28,y+.62,z+(hsh(i,x,5)-.5)*.3)}};
 // brackets (斗栱) row under an eave
 const brackets=(x0,x1,y,z)=>{for(let x=x0;x<=x1;x+=.6){bx(x-.14,x+.14,y-.55,y-.3,z-.2,z+.2,[BLU,GRN,RED,L(0xe8c24a)][Math.floor(hsh(x,y,7)*4)]);bx(x-.24,x+.24,y-.3,y-.12,z-.3,z+.3,DRED)}};
 const doorGod=()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const k=c.getContext('2d');k.fillStyle='#8c1c16';k.fillRect(0,0,128,256);k.fillStyle='#d9a520';k.fillRect(6,6,116,244);k.fillStyle='#8c1c16';k.fillRect(10,10,108,236);
  k.fillStyle='#e0b48a';k.beginPath();k.arc(64,58,20,0,6.3);k.fill();k.fillStyle='#1a1a1a';k.fillRect(46,40,36,8);k.fillStyle='#2f6fb0';k.fillRect(36,80,56,90);k.fillStyle='#d9a520';for(let y=86;y<170;y+=12)k.fillRect(38,y,52,4);k.fillStyle='#3f9a55';k.fillRect(30,170,68,60);k.fillStyle='#e8c24a';k.fillRect(90,70,6,120);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshLambertMaterial({map:t})},DG=doorGod();
 const stoneT=ctex(128,128,(k)=>{k.fillStyle='#8f8b82';k.fillRect(0,0,128,128);k.strokeStyle='#6f6b63';k.lineWidth=2;k.strokeRect(8,8,112,112);k.strokeRect(20,20,88,88);k.fillStyle='#7a766e';for(let i=0;i<5;i++){k.beginPath();k.arc(64,64,10+i*7,0,6.3);k.stroke()}}),SW=new THREE.MeshLambertMaterial({map:stoneT});
 // octagonal stone dragon column
 const dcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.34,.38,h,8),STN,x,h/2,z);const pts=[];for(let i=0;i<=40;i++){const t=i/40,a=t*Math.PI*5;pts.push(new THREE.Vector3(x+Math.cos(a)*.42,.4+t*(h-1),z+Math.sin(a)*.42))}add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),80,.12,6),L(0x6f7a72),0,0,0);bx(x-.5,x+.5,0,.4,z-.5,z+.5,GRAN);bx(x-.45,x+.45,h-.2,h,z-.45,z+.45,GRAN);col(x-.45,x+.45,z-.45,z+.45,0,h)};
 const redcol=(x,z,h)=>{add(new THREE.CylinderGeometry(.26,.3,h,12),RED,x,h/2,z);bx(x-.38,x+.38,0,.35,z-.38,z+.38,GRAN);col(x-.35,x+.35,z-.35,z+.35,0,h)};
 const lion=(x,z,ry)=>{const lm=L(0x5d6a6a);bx(x-.9,x+.9,0,1.1,z-.9,z+.9,GRAN);const b=add(new THREE.SphereGeometry(.7,10,8),lm,x,1.8,z);b.scale.set(.9,1.2,.8);const h=add(new THREE.SphereGeometry(.55,10,8),lm,x+Math.sin(ry)*.2,2.75,z+Math.cos(ry)*.2);add(new THREE.SphereGeometry(.3,8,6),lm,x+Math.sin(ry)*.55,2.6,z+Math.cos(ry)*.55);for(const s of[-1,1])add(new THREE.CylinderGeometry(.16,.2,.9,6),lm,x+s*.35,1.35,z+Math.cos(ry)*.45);col(x-.9,x+.9,z-.9,z+.9,0,3)};
 const lantern=(x,y,z)=>{const m=add(new THREE.SphereGeometry(.32,12,10),new THREE.MeshLambertMaterial({color:0xe02a1f,emissive:0x5a0a06}),x,y,z,0,false);m.scale.set(1,1.25,1);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y+.42,z);add(new THREE.CylinderGeometry(.14,.14,.1,8),GOLD,x,y-.42,z)};
 const ZF=-18;// front line of the 三川殿 platform
 // platform & 廟埕 (granite slabs), steps
 {const pT=ctex(128,128,(k)=>{k.fillStyle='#a9a398';k.fillRect(0,0,128,128);for(let y=0;y<128;y+=32)for(let x=(y/32%2)*32;x<128;x+=64){k.fillStyle=`rgb(${160+hsh(x,y,9)*25|0},${154+hsh(x,y,9)*25|0},${144+hsh(x,y,9)*25|0})`;k.fillRect(x+1,y+1,62,30)}});pT.wrapS=pT.wrapT=THREE.RepeatWrapping;pT.repeat.set(12,8);
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(48,30),new THREE.MeshLambertMaterial({map:pT}));pl.rotation.x=-Math.PI/2;pl.position.set(0,.13,ZF-15.5);pl.receiveShadow=true;G.add(pl)}
 bx(-19.5,19.5,0,.75,ZF,20,GRAN);for(let i=0;i<3;i++)bx(-9+i*.4,9-i*.4,0,.75-i*.25,ZF-1.2+i*.4,ZF-.8+i*.4,GRAN);
 // 三川殿 (centre 3 bays) + 龍虎門 side halls; front porch with dragon columns and red columns
 {const y0=.75;bx(-8.5,8.5,y0,y0+5.6,ZF+2.6,ZF+9,STN);for(const s of[-1,1])bx(s>0?8.5:-18.5,s>0?18.5:-8.5,y0,y0+4.6,ZF+2.4,ZF+8.6,STN);
  // stone wall panels, central door with door gods, side doors
  for(const x of[-6.2,6.2])add(new THREE.PlaneGeometry(2.6,3.4),SW,x,y0+2.2,ZF+2.58).rotation.y=Math.PI;
  for(const[x,w]of[[-1.35,2.2],[1.35,2.2]])add(new THREE.PlaneGeometry(w,4.2),DG,x,y0+2.1,ZF+2.57).rotation.y=Math.PI;for(const[x,w]of[[-12,2],[12,2],[-16,1.6],[16,1.6]])add(new THREE.PlaneGeometry(w,3.4),DG,x,y0+1.7,ZF+2.37).rotation.y=Math.PI;
  for(const x of[-3,3])dcol(x,ZF+.6,y0+5.6);for(const x of[-7.8,7.8,-10.5,10.5,-14,14,-17.6,17.6])redcol(x,ZF+.6,y0+(Math.abs(x)>8.5?4.6:5.6));
  bx(-8.6,8.6,y0+5.6,y0+6.1,ZF+.2,ZF+9.2,DRED);for(const s of[-1,1])bx(s>0?8.5:-18.6,s>0?18.6:-8.5,y0+4.6,y0+5,ZF+.3,ZF+8.8,DRED);brackets(-8.2,8.2,y0+6.1,ZF+.35);
  // 升庵假四垂: high central roof, lower flanking roofs, a skirt eave in front
  const r1=roof(-4.6,4.6,ZF-.9,ZF+10.4,y0+8.1,y0+11.6,1.3);dragons(0,r1.yr+.55,r1.zc,3);figures(-4.4,y0+8.3,ZF-.6);figures(4.4,y0+8.3,ZF-.6);
  for(const s of[-1,1]){const r2=roof(s>0?3.8:-9.2,s>0?9.2:-3.8,ZF-.6,ZF+10,y0+6.3,y0+9.3,.9);figures(s*8.9,y0+6.5,ZF-.3,4)}
  roof(-9.4,9.4,ZF-1.2,ZF+2.6,y0+5.9,y0+7.2,.6);
  for(const s of[-1,1]){const r3=roof(s>0?8.4:-18.9,s>0?18.9:-8.4,ZF-.4,ZF+9.4,y0+5.1,y0+8.1,1);figures(s*18.4,y0+5.3,ZF-.1,4);const a=add(new THREE.SphereGeometry(.3,8,6),GOLD,s*13.6,r3.yr+.9,r3.zc)}
  for(let x=-7.5;x<=7.5;x+=1.5)lantern(x,y0+4.9,ZF+.3);for(const x of[-13,-11,11,13])lantern(x,y0+3.9,ZF+.5);
  lion(-5.2,ZF-2.4,0);lion(5.2,ZF-2.4,0)}
 // 拜亭 courtyard & 正殿 (double-eaved hip-gable), side corridors
 {const y0=.75,Z0=ZF+12,Z1=ZF+27;bx(-10,10,y0,y0+6.4,Z0+1.5,Z1,STN);for(const x of[-9.2,-5.6,-1.9,1.9,5.6,9.2])(Math.abs(x)<3?dcol:redcol)(x,Z0+.6,y0+6.4);
  bx(-10.4,10.4,y0+6.4,y0+6.9,Z0,Z1+.3,DRED);brackets(-10,10,y0+6.9,Z0+.15);
  for(const[x,w]of[[-1.2,2],[1.2,2]])add(new THREE.PlaneGeometry(w,4.4),DG,x,y0+2.2,Z0+1.47).rotation.y=Math.PI;
  // lower skirt eave all round, then the upper hip-gable roof
  for(const[a,b,c,d]of[[-11.6,11.6,Z0-1.4,Z0+1.4],[-11.6,11.6,Z1-1.4,Z1+1.4]])roof(a,b,c,d,y0+6.4,y0+7.9,.8);
  const r=roof(-9.6,9.6,Z0+.2,Z1-.2,y0+9.4,y0+14,1.4);bx(-8.6,8.6,y0+6.9,y0+9.5,Z0+1.6,Z1-1.6,RED);dragons(0,r.yr+.55,r.zc,4);figures(-9.3,y0+9.6,Z0+.5);figures(9.3,y0+9.6,Z0+.5);
  for(let x=-9;x<=9;x+=1.8)lantern(x,y0+5.6,Z0+.3);
  // corridors (過水廊) linking the courts
  for(const s of[-1,1]){bx(s*10.6-1.2,s*10.6+1.2,y0,y0+4.2,ZF+9,Z1,STN);roof(s*10.6-1.6,s*10.6+1.6,ZF+9,Z1,y0+4.2,y0+5.4,.2)}
  // incense burner in front of the main hall
  add(new THREE.CylinderGeometry(.9,1.1,1.2,8),L(0x3a3530),0,y0+.6,Z0-3.5);add(new THREE.ConeGeometry(1.3,.9,8),L(0x3a3530),0,y0+1.65,Z0-3.5);add(new THREE.CylinderGeometry(.35,.35,.7,8),L(0x3a3530),0,y0+2.45,Z0-3.5);col(-1.1,1.1,Z0-4.6,Z0-2.4,0,3)}
 // 後殿 and 護龍 (1991, two storeys)
 {const y0=.75;bx(-14,14,y0,y0+9.5,ZF+29,ZF+38,L(0xc9b9a3));for(const y of[y0+4.4,y0+8.8])bx(-14.4,14.4,y,y+.5,ZF+28.6,ZF+38.4,DRED);roof(-14.5,14.5,ZF+28.4,ZF+38.6,y0+9.6,y0+13.2,1.1);
  for(let x=-12;x<=12;x+=4)redcol(x,ZF+28.2,y0+4.4);for(const s of[-1,1]){bx(s*15.5-3.5,s*15.5+3.5,y0,y0+7.6,ZF+10,ZF+29,L(0xc9b9a3));roof(s*15.5-3.9,s*15.5+3.9,ZF+10,ZF+29,y0+7.6,y0+10,.5);
   for(let z=ZF+12;z<ZF+28;z+=3.2){const w=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.8),L(0x3a2a20));w.position.set(s*(15.5-3.52),y0+5.2,z);w.rotation.y=s>0?-Math.PI/2:Math.PI/2;G.add(w)}}}
 // 戲台 stage across the 廟埕, the 天公爐 and gold-paper furnace (金爐)
 {const zs=ZF-28;bx(-5,5,0,1.4,zs-3,zs+3,GRAN);for(const x of[-4.4,4.4])for(const z of[zs+2.4])redcol(x,z,5.6);bx(-5,5,1.4,5.6,zs-3,zs-2.6,RED);roof(-5.6,5.6,zs-3.6,zs+3.6,5.6,8,1);col(-5,5,zs-3,zs+3,0,1.4);}
 {const zb=ZF-7;add(new THREE.CylinderGeometry(1.1,1.4,1.3,8),L(0x2f2b27),0,.75,zb);for(let i=0;i<3;i++){add(new THREE.CylinderGeometry(1-i*.25,1.2-i*.25,.18,8),L(0x2f2b27),0,1.6+i*.75,zb);add(new THREE.CylinderGeometry(.5-i*.1,.5-i*.1,.6,8),L(0x2f2b27),0,1.95+i*.75,zb)}add(new THREE.SphereGeometry(.25,8,6),GOLD,0,4.2,zb);col(-1.4,1.4,zb-1.4,zb+1.4,0,4);
  const xf=-14,zf=ZF-9;bx(xf-1.4,xf+1.4,0,3.2,zf-1.4,zf+1.4,RED);bx(xf-.6,xf+.6,.8,1.9,zf-1.42,zf-1.4,L(0x1a1a1a));roof(xf-1.9,xf+1.9,zf-1.9,zf+1.9,3.2,4.6,.6);add(new THREE.CylinderGeometry(.35,.4,2,8),RED,xf,5.4,zf);col(xf-1.4,xf+1.4,zf-1.4,zf+1.4,0,4)}
 S.add(G);col(-19.5,19.5,ZF+2.4,20,0,14);
 endXF();
 // name plaque and stage sign in world space
 {const P=(x,y,z)=>{const c=fx.c,s=fx.s,k=fx.k;const xr=(x-0)*k,zr=(z-2)*k;return[fx.tx+xr*c-zr*s,y,fx.tz+xr*s+zr*c]},ry=-Math.atan2(fx.s,fx.c)+Math.PI;
  const a=P(0,.75+5.05,ZF+2.52);textPlane('樂成宮',3.4,1.05,'#1d2a5c','#e8c24a',a[0],a[1],a[2],ry);const b=P(0,.75+7.5,ZF+11.9);textPlane('天上聖母',3,.8,'#1d2a5c','#e8c24a',b[0],b[1],b[2],ry)}}
// ---------- 臺中轉運中心: open bus floor on columns, GPT elevation (refs/transfer_front.jpg) above the deck, opening for the skybridge ----------
// ---------- 鐵鹿大街：新站東段高架下的冷氣美食街（Google 地圖標記換算位置；入口在新民街側，B1 停車場上來就是）。
// Food-court stalls with red name boards along the north wall, shops (MINISO, 7-ELEVEN, souvenirs, drinks) along the south wall,
// a large brand-directory wall at the west entrance, rows of tables in the middle, glass fronts east/west, escalator to the B1 car park.
{const X0=208,X1=258,Z0=18,Z1=62,H=6,M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.05,...o}),g=new THREE.Group();S.add(g);
 const add=(geo,m,x,y,z,sh=false)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
 const TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const floor=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/1.2),color:0xf3efe8,roughness:.35,metalness:.05}),wall=M(0xe9e6df),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false});
 {const f=new THREE.PlaneGeometry(X1-X0,Z1-Z0);f.rotateX(-Math.PI/2);const uv=f.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(X1-X0),uv.getY(i)*(Z1-Z0));add(f,floor,(X0+X1)/2,.24,(Z0+Z1)/2);add(new THREE.BoxGeometry(X1-X0,.24,Z1-Z0),M(0xd8d4cc),(X0+X1)/2,.11,(Z0+Z1)/2);walkFloor({cx:X0,cz:Z0,ax:1,az:0},0,X1-X0,0,Z1-Z0,.24)}// raised slab hides the road/plaza meshes underneath
 add(new THREE.BoxGeometry(X1-X0,.2,Z1-Z0),M(0xf4f4f2,{side:THREE.DoubleSide}),(X0+X1)/2,H+.1,(Z0+Z1)/2);
 {const L=[];for(let x=X0+3;x<X1-2;x+=4)for(let z=Z0+4;z<Z1-3;z+=5)L.push([x,z]);const im=new THREE.InstancedMesh(new THREE.BoxGeometry(2.6,.05,.25),new THREE.MeshBasicMaterial({color:0xfffaf0}),L.length),M4=new THREE.Matrix4();L.forEach(([x,z],i)=>{M4.makeTranslation(x,H-.03,z);im.setMatrixAt(i,M4)});g.add(im)}
 // long walls (north, south) and glass fronts (west, east) with door gaps
 for(const z of[Z0,Z1]){add(new THREE.BoxGeometry(X1-X0,H,.3),wall,(X0+X1)/2,H/2,z);col(X0,X1,z-.3,z+.3,0,H)}
 for(const x of[X0,X1]){for(const[a,b]of[[Z0,34],[44,Z1]]){add(new THREE.BoxGeometry(.06,H,b-a),GL,x,H/2,(a+b)/2);col(x-.2,x+.2,a,b,0,H);for(let z=a;z<=b;z+=1.6)add(new THREE.BoxGeometry(.1,H,.1),M(0x8d959b,{metalness:.6}),x,H/2,z)}
  add(new THREE.BoxGeometry(.3,H-3.2,10),wall,x,3.2+(H-3.2)/2,39);add(new THREE.BoxGeometry(2.2,.15,12),M(0xb5121b),x+(x===X0?-1:1),3.25,39,true)}
 textPlane('鐵鹿大街',8,1.8,'#b5121b','#ffffff',X0-.2,4.6,39,-Math.PI/2);textPlane('鐵鹿大街',8,1.8,'#b5121b','#ffffff',X1+.2,4.6,39,Math.PI/2);
 // food-court stalls (north wall): counter, back kitchen panel, red name board
 const FOOD=['時懿花雕雞米飯','炸雞洋行','成功牛排','小林煎餅豆燒本舖','台式便當','日式拉麵','牛肉麵','滷肉飯・小吃','港式燒臘','義大利麵'];
 FOOD.forEach((n,i)=>{const x=X0+3+i*4.6,z=Z1-.15;add(new THREE.BoxGeometry(4.4,1.05,1.0),M(0xf2ede4),x+2.2,.53,z-3.2);add(new THREE.BoxGeometry(4.4,.06,1.1),M(0x2f2a26,{roughness:.3}),x+2.2,1.08,z-3.2);
  add(new THREE.BoxGeometry(4.4,3.4,.1),M([0xd9c7a8,0xc9b79b,0xe4d6bf][i%3]),x+2.2,1.7,z-.3);add(new THREE.BoxGeometry(.12,3.6,2.8),wall,x+4.4,1.8,z-1.6);col(x,x+4.4,z-3.75,z-2.65,0,1.1);
  textPlane(n,4.1,.75,'#b5121b','#ffffff',x+2.2,3.4,z-2.68,Math.PI);add(new THREE.BoxGeometry(3.6,.5,.04),M(0x101010,{emissive:0x202020}),x+2.2,2.55,z-.36)});
 // shops (south wall)
 [['MINISO 名創優品','#d71920',8],['7-ELEVEN','#00754a',8],['伴手禮 Souvenirs','#6d4c41',10],['甜品・飲料 Drinks','#f57c00',8],['麵包・咖啡','#8d6e63',8]].reduce((x,[n,c,w])=>{const z=Z0+.15;
  add(new THREE.BoxGeometry(w-.2,3.2,.08),GL,x+w/2,1.6,z+4);add(new THREE.BoxGeometry(w,.8,.3),M(0xf4f4f2),x+w/2,3.6,z+4);textPlane(n,Math.min(w-.8,n.length*.62),.7,c,'#ffffff',x+w/2,3.6,z+4.17,0);
  for(let k=0;k<3;k++)add(new THREE.BoxGeometry(w-1.4,1.6,.45),M([0xe8e2d6,0xdfe6ea,0xf0e4cf][k]),x+w/2,.8,z+1+k*1.1);add(new THREE.BoxGeometry(.12,H,4),wall,x+w,H/2,z+2);col(x+.1,x+w-.1,z+3.9,z+4.1,0,3.2);return x+w},X0+2);
 // brand directory wall at the west entrance (four rows: food court in red, own shops, souvenirs, sweets & drinks)
 {const c=document.createElement('canvas');c.width=1024;c.height=512;const k=c.getContext('2d');k.fillStyle='#f6f3ee';k.fillRect(0,0,1024,512);const rows=[['#b5121b',10],['#333a40',8],['#6d4c41',9],['#f57c00',10]];
  rows.forEach(([cc,n],r)=>{for(let i=0;i<n;i++){k.fillStyle=cc;const w=(1024-40)/n-8;k.fillRect(20+i*(w+8),30+r*118,w,96);k.fillStyle='#fff';k.font='bold 22px sans-serif';k.textAlign='center';k.fillText(['美食','店家','伴手禮','甜品'][r],20+i*(w+8)+w/2,30+r*118+58)}});
  k.fillStyle='#b5121b';k.font='bold 26px sans-serif';k.textAlign='left';const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});
  add(new THREE.PlaneGeometry(9,4.5),m,X0+.4,3.2,52).rotation.y=Math.PI/2}
 // tables and chairs
 {const T=[],Cs=[];for(let x=X0+6;x<X1-6;x+=3.2)for(let z=Z0+9;z<Z1-8;z+=2.8){if(x>X1-14&&z>Z1-16)continue;T.push([x,z]);Cs.push([x,z-.75],[x,z+.75])}
  const it=(geo,m,L,y)=>{const im=new THREE.InstancedMesh(geo,m,L.length),M4=new THREE.Matrix4();L.forEach(([x,z],i)=>{M4.makeTranslation(x,y,z);im.setMatrixAt(i,M4)});im.castShadow=true;g.add(im)};
  it(new THREE.BoxGeometry(1.2,.05,.8),M(0xc9a27a,{roughness:.5}),T,.75);it(new THREE.CylinderGeometry(.05,.05,.72,8),M(0x333333,{metalness:.6}),T,.37);it(new THREE.BoxGeometry(.45,.45,.45),M(0x2f4d7a),Cs,.23)}
 // escalator pair down to the B1 car park (north-east corner) inside a glass-railed opening
 {const ex=X1-12,ez=Z1-9;add(new THREE.BoxGeometry(9,.1,4.4),M(0x0d0f12),ex,-.05,ez);for(const o of[-1,1]){const t=ESCSTEP.clone();t.needsUpdate=true;t.repeat.set(4,1);const s=add(new THREE.BoxGeometry(8.5,.06,1.1),new THREE.MeshStandardMaterial({map:t,metalness:.5,roughness:.5}),ex,-1.6,ez+o*.75);s.rotation.z=-.5}
  for(const z of[ez-2.3,ez+2.3]){add(new THREE.BoxGeometry(9,1.1,.05),GL,ex,.55,z);col(ex-4.5,ex+4.5,z-.15,z+.15,0,1.1)}add(new THREE.BoxGeometry(.05,1.1,4.6),GL,ex+4.5,.55,ez);col(ex+4.4,ex+4.6,ez-2.3,ez+2.3,0,1.1);col(ex-4.6,ex-4.4,ez-2.3,ez+2.3,0,1.1);
  textPlane('B1 停車場 Parking ↓',4.2,.6,'#0b4f9c','#ffffff',ex,2.6,ez-2.4,0)}}
// ---------- 站前平台：新站西端前方的抬高平台（鋼之巨蜻蜓、玻璃方塊天窗），西南側一整片與花台交錯的大階梯接站前廣場。
// Corners from the satellite view (calibrated on the OSM escalators): D(81.3,-23.2) → C(111.5,-14.2) along the station front,
// A(89.3,-48.9) / B(119.6,-37.5) along the bus road. Height estimated from photos.
{const D=[81.3,-23.2],U=[0.958,0.286],V=[-U[1],U[0]],LT=31.5,LO=26.9,HP=4.5,FP={cx:D[0],cz:D[1],ax:U[0],az:U[1]};// t along D→C, o: 0 at D-C edge, -LO at A-B edge
 const W=(t,o)=>[D[0]+U[0]*t+V[0]*o,D[1]+U[1]*t+V[1]*o];PLATF=[W(-12.5,1),W(LT+.5,1),W(LT+.5,-LO-.5),W(-12.5,-LO-.5)];
 const g=new THREE.Group();g.position.set(D[0],0,D[1]);g.rotation.y=Math.atan2(-U[1],U[0]);S.add(g);// local x=t, z=o
 const MS=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.8,metalness:0,...o}),TL=new THREE.TextureLoader(),tx=(n,rep)=>{const t=TL.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;return t};
 const pave=new THREE.MeshStandardMaterial({map:tx('tc_pave_c',1/2.4),normalMap:tx('tc_pave_n',1/2.4),color:0xe9e5dc,roughness:.85}),conc=new THREE.MeshStandardMaterial({map:tx('tc_conc_c',1/2.4),normalMap:tx('tc_conc_n',1/2.4),roughness:.9}),
  stone=MS(0xcdc8bf),edge=MS(0x8e9196),soil=MS(0x4a3a28),GL=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 const add=(geo,m,x,y,z,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;g.add(o);return o};
 const uvm=(geo,s=1)=>{const p=geo.attributes.position,n=geo.attributes.normal,uv=geo.attributes.uv;for(let i=0;i<p.count;i++){const ax=Math.abs(n.getX(i)),ay=Math.abs(n.getY(i));uv.setXY(i,(ay>.5?p.getX(i):ax>.5?p.getZ(i):p.getX(i))*s,(ay>.5?p.getZ(i):p.getY(i))*s)}return geo};
 // podium + paved top
 {const b=new THREE.BoxGeometry(LT,HP,LO);b.translate(LT/2,HP/2,-LO/2);uvm(b);add(b,[conc,conc,pave,conc,conc,conc],0,0,0);walkFloor(FP,0,LT,-LO,0,HP);
  ocol(FP,0,LT,-LO-.2,-LO,0,HP+1.1);ocol(FP,LT,LT+.2,-LO,0,0,HP+1.1);ocol(FP,0,LT,0,.2,0,HP+1.1);
  for(const[a,b2,o]of[[0,LT,-LO+.1],[0,LT,-.1]]){add(new THREE.BoxGeometry(b2-a,1.05,.03),GL,(a+b2)/2,HP+.55,o,false);add(new THREE.BoxGeometry(b2-a,.06,.08),edge,(a+b2)/2,HP+1.08,o)}
  add(new THREE.BoxGeometry(.03,1.05,LO),GL,LT-.1,HP+.55,-LO/2,false);add(new THREE.BoxGeometry(.08,.06,LO),edge,LT-.1,HP+1.08,-LO/2)}
 // glass skylight cubes over the space below (patterned glass, as in the photos)
 {const pat=ctex(128,128,k=>{k.fillStyle='#5f8a96';k.fillRect(0,0,128,128);k.strokeStyle='#cfe3e8';k.lineWidth=2;for(let i=0;i<14;i++){k.beginPath();k.moveTo(Math.random()*128,Math.random()*128);for(let j=0;j<5;j++)k.lineTo(Math.random()*128,Math.random()*128);k.stroke()}});
  const cm=new THREE.MeshStandardMaterial({map:pat,roughness:.1,metalness:.2,transparent:true,opacity:.82});for(const[t,o]of[[16,-6],[21,-6],[26,-6]]){add(new THREE.BoxGeometry(3.6,4.2,3.6),cm,t,HP+2.1,o);ocol(FP,t-1.9,t+1.9,o-1.9,o+1.9,HP,HP+4.2)}}
 // planters with trees on the platform
 for(const[t,o]of[[8,-20],[18,-20],[28,-14]]){add(new THREE.BoxGeometry(5,.7,2.4),stone,t,HP+.35,o);add(new THREE.BoxGeometry(4.6,.05,2),soil,t,HP+.68,o,false);ocol(FP,t-2.6,t+2.6,o-1.3,o+1.3,HP,HP+.8);TREES.push([...W(t,o),.8])}
 // the grand stairs down to the plaza on the south-west side: three stair lanes split by stepped planter strips
 {const F2_={cx:D[0],cz:D[1],ax:-U[0],az:-U[1]},RUNS=12,n=30,d=RUNS/n,lanes=[[1,7.2],[10.6,16.8],[20.2,26.4]];// t outward, o toward A
  const g2=new THREE.Group();g2.position.set(D[0],0,D[1]);g2.rotation.y=Math.atan2(U[1],-U[0]);S.add(g2);const add2=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;g2.add(o);return o};
  for(const[o0,o1]of lanes){for(let i=0;i<n;i++){const y=HP*(1-i/n);add2(new THREE.BoxGeometry(d+.02,y,o1-o0),stone,(i+.5)*d,y/2,(o0+o1)/2)}walkStair(F2_,0,RUNS,o0,o1,HP,0);
   add2(new THREE.BoxGeometry(RUNS,.05,.06),edge,RUNS/2,0,(o0+o1)/2).visible=false}
  // stepped planter strips between and beside the lanes (top ~0.6 m above the steps), with shrubs
  const shrub=new THREE.MeshStandardMaterial({color:0x4f7d3a,roughness:.9});
  for(const[o0,o1]of[[-.2,1],[7.2,10.6],[16.8,20.2],[26.4,27.6]]){for(let k=0;k<4;k++){const t0=k*3,t1=t0+3,y=HP*(1-(t0+1.5)/RUNS)+.6;add2(new THREE.BoxGeometry(3,Math.max(.6,y),o1-o0),stone,(t0+t1)/2,Math.max(.6,y)/2,(o0+o1)/2);
    if(o1-o0>2){add2(new THREE.BoxGeometry(2.8,.05,o1-o0-.3),soil,(t0+t1)/2,Math.max(.6,y)+.01,(o0+o1)/2);for(let j=0;j<3;j++){const s=add2(new THREE.IcosahedronGeometry(.55,1),shrub,t0+.6+j*.9,Math.max(.6,y)+.35,(o0+o1)/2+(j%2?.6:-.6));s.scale.y=.7}}}
   ocol(F2_,0,RUNS,o0,o1,0,HP+.8)}
  // handrails down the middle of each lane
  for(const[o0,o1]of lanes){const oc=(o0+o1)/2,A=new THREE.Vector3(0,HP+.95,oc),B=new THREE.Vector3(RUNS,.95,oc),c=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,A.distanceTo(B),8),edge);c.position.copy(A).add(B).multiplyScalar(.5);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());g2.add(c)}}
 // 鋼之巨蜻蜓: a giant steel dragonfly perched on a tall bending green stem at the top of the stairs
 {const[sx,sz]=W(1.5,-1.5),stem=new THREE.CatmullRomCurve3([[0,HP,0],[.4,HP+6,.2],[1.6,HP+12,.6],[3.6,HP+16.5,1.2],[6.2,HP+18.5,1.8]].map(p=>new THREE.Vector3(...p)));
  const sg=new THREE.Group();sg.position.set(sx,0,sz);sg.rotation.y=Math.atan2(-U[1],U[0])+Math.PI*.15;S.add(sg);
  const st=new THREE.Mesh(new THREE.TubeGeometry(stem,60,.35,12),new THREE.MeshStandardMaterial({color:0x5fd13a,roughness:.35,metalness:.2}));st.castShadow=true;sg.add(st);col(sx-.6,sx+.6,sz-.6,sz+.6,HP,HP+6);
  const steel=new THREE.MeshStandardMaterial({color:0x3a3f44,roughness:.4,metalness:.8}),wing=new THREE.MeshStandardMaterial({color:0xb8d4e0,roughness:.2,metalness:.5,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});
  const df=new THREE.Group();df.position.set(-2,HP+19.5,-1);df.rotation.set(0,.4,-.25);sg.add(df);
  for(let i=0;i<9;i++){const r=i<2?.55:.32-.015*i,s=new THREE.Mesh(new THREE.SphereGeometry(r,12,8),steel);s.position.set(1.4-i*.75,0,0);s.scale.set(1.2,1,1);df.add(s)}
  for(const e of[-1,1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.4,12,8),new THREE.MeshStandardMaterial({color:0x2b3a1f,roughness:.2,metalness:.6}));eye.position.set(2,.2,e*.4);df.add(eye)}
  for(const[x,sx2]of[[.9,1],[.1,.9]])for(const e of[-1,1]){const w=new THREE.Mesh(new THREE.CircleGeometry(1,24),wing);w.scale.set(.9*sx2,4.2*sx2,1);w.rotation.x=Math.PI/2;w.position.set(x,.3,e*3.9*sx2);df.add(w);
   const vein=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,8*sx2,6),steel);vein.rotation.x=Math.PI/2;vein.position.set(x,.3,e*3.9*sx2);df.add(vein)}
  for(const e of[-1,1])for(const x of[1.4,.7,0]){const l=new THREE.Mesh(new THREE.CylinderGeometry(.06,.05,2.2,6),steel);l.position.set(x,-1,e*.6);l.rotation.x=e*.5;df.add(l)}}}
// ---------- 臺中轉運中心 (建國路 300 號, opened 2026-11-04). Modelled from photos taken after opening (refs/transfer_real_photos.jpg):
// 2 storeys. 1F: bus hall south of 八德街 (dark exposed ceiling with downlights, grey columns, glass waiting hall, boarding islands);
// 八德街 and 新民街 run straight under the 2F deck at grade. 2F: open pedestrian deck (thick dark-grey slab edge, steel bar railings,
// shops) under a low white folded-plate steel canopy (exposed trusses, translucent skylight bands) on round white Y-columns;
// a tall leaning white pylon sign stands at the 建國路 corner.
if(TRANSFER){const P=TRANSFER,F2=8.2,O=[156.5,-40],U=[0.44891,-0.89357],V=[-U[1],U[0]],FR={cx:O[0],cz:O[1],ax:U[0],az:U[1]};
 const toL=([x,z])=>{const dx=x-O[0],dz=z-O[1];return[dx*U[0]+dz*U[1],dx*V[0]+dz*V[1]]},toW=(s,o)=>[O[0]+U[0]*s+V[0]*o,O[1]+U[1]*s+V[1]*o];
 const PL=P.map(toL),inL=(s,o)=>{let c=false;for(let i=0,j=PL.length-1;i<PL.length;j=i++){const[xi,zi]=PL[i],[xj,zj]=PL[j];if((zi>o)!==(zj>o)&&s<(xj-xi)*(o-zi)/(zj-zi)+xi)c=!c}return c};
 const area=PL.reduce((a,p,i)=>{const q=PL[(i+1)%PL.length];return a+p[0]*q[1]-q[0]*p[1]},0),sg=area>0?1:-1;
 const offL=d=>PL.map((p,i)=>{const a=PL[(i-1+PL.length)%PL.length],b=PL[(i+1)%PL.length];let nx=b[1]-a[1],nz=-(b[0]-a[0]);const l=Math.hypot(nx,nz)||1;return[p[0]+nx/l*d*sg,p[1]+nz/l*d*sg]});
 const oRange=(poly,s)=>{let lo=1e9,hi=-1e9;for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((a[0]-s)*(b[0]-s)<=0&&a[0]!==b[0]){const o=a[1]+(b[1]-a[1])*(s-a[0])/(b[0]-a[0]);lo=Math.min(lo,o);hi=Math.max(hi,o)}}return lo<hi?[lo,hi]:null};
 // roads that pass under the deck (八德街, 新民街, parking aisles): keep columns, walls and bus bays out of them
 const RSG=[];RD.forEach(r=>{for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i];if([a,b].some(([x,z])=>x>120&&x<320&&z>-280&&z<-10))RSG.push([a,b,r.w/2])}});
 const roadD=(x,z)=>{let d=1e9;for(const[a,b,h]of RSG){const dx=b[0]-a[0],dz=b[1]-a[1],L2=dx*dx+dz*dz||1,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/L2)),e=Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)-h;if(e<d)d=e}return d},roadL=(s,o)=>roadD(...toW(s,o));
 const MAIN0=136;// s where the 1F bus hall starts (south of 八德街)
 const MAT=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.6,metalness:.1,...o});
 const TLx=new THREE.TextureLoader(),hiQ=QN!=='low',tx=(n,srgb,rep)=>{const t=TLx.load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(rep,rep);return t};
 const pbrT=(n,rep,o={})=>new THREE.MeshStandardMaterial({map:tx(n+'_c',true,rep),normalMap:hiQ?tx(n+'_n',false,rep):null,roughnessMap:hiQ?tx(n+'_r',false,rep):null,roughness:1,metalness:0,...o});
 const MRoof=pbrT('tc_roof',1/4,{color:0xffffff,metalness:.35,side:THREE.DoubleSide}),MSteel=MAT(0xf1f3f4,{roughness:.35,metalness:.2}),MConc=pbrT('tc_conc',1/2.4),
  MFasc=MAT(0x50565c,{roughness:.5,metalness:.4,side:THREE.DoubleSide}),MCeil=MAT(0x2c2f33,{roughness:.8,side:THREE.DoubleSide}),MBeam=MAT(0x3a3e43,{roughness:.6,metalness:.3}),
  MGlass=new THREE.MeshStandardMaterial({color:0x9bb3bd,roughness:.05,metalness:.1,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false}),MFrame=MAT(0x8d959b,{roughness:.4,metalness:.6}),MPanel=MAT(0xc9cdcf,{roughness:.45,metalness:.4}),
  MDeck=pbrT('tc_pave',1/2.4,{side:THREE.DoubleSide,color:0xf4efe6,emissive:0x5e5a53,envMapIntensity:.5}),MSky=new THREE.MeshStandardMaterial({color:0xeaf2f5,roughness:.2,metalness:0,transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false});MDeck.emissiveMap=MDeck.map;
 const G=new THREE.Group();G.position.set(O[0],0,O[1]);G.rotation.y=Math.atan2(-U[1],U[0]);S.add(G);// local x = s, local z = o
 const add=(geo,m,x=0,y=0,z=0,sh=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;G.add(o);return o};
 const inst=(geo,m,list,fn,sh=true)=>{if(!list.length)return;const im=new THREE.InstancedMesh(geo,m,list.length),M4=new THREE.Matrix4();list.forEach((v,i)=>{fn(M4,v);im.setMatrixAt(i,M4)});im.castShadow=sh;im.receiveShadow=true;G.add(im);return im};
 const seg=(a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),L=D.length();return[A.add(B).multiplyScalar(.5),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()),new THREE.Vector3(r,L,r)]};
 // --- folded-plate canopy over the deck: ridges and valleys every 13 m along s, thin white edge, translucent bands in the valleys
 const RP=offL(1.6),FOLD=13,SL=2.6,tri=s=>{const t=((s/FOLD)%2+2)%2;return t<1?t:2-t},roofY=(s,o)=>F2+5.2+1.4*tri(s)+.025*o;
 {const clip=(poly,x0,x1,z0,z1)=>{let out=poly;for(const[ax,v,keep]of[[0,x0,1],[0,x1,-1],[1,z0,1],[1,z1,-1]]){const inp=out;out=[];for(let i=0;i<inp.length;i++){const a=inp[i],b=inp[(i+1)%inp.length],ia=(a[ax]-v)*keep>=0,ib=(b[ax]-v)*keep>=0;if(ia)out.push(a);if(ia!==ib){const t=(v-a[ax])/(b[ax]-a[ax]);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}if(!out.length)break}return out};
  const xs=RP.map(p=>p[0]),zs=RP.map(p=>p[1]),pos=[],uv=[],spos=[];for(let x=Math.floor(Math.min(...xs)/SL)*SL;x<Math.max(...xs);x+=SL)for(let z=Math.floor(Math.min(...zs)/SL)*SL;z<Math.max(...zs);z+=SL){const c=clip(RP,x,x+SL,z,z+SL);if(c.length<3)continue;
   const sky=Math.abs(((x+SL/2)%FOLD+FOLD)%FOLD-FOLD/2)>FOLD/2-SL&&Math.floor((x+SL/2)/FOLD)%2===0&&Math.abs(z)<24,dst=sky?spos:pos;// a translucent band along every other valley
   const tri2=THREE.ShapeUtils.triangulateShape(c.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const t of tri2){const[i0,i1,i2]=t,A=c[i0],B=c[i1],Cc=c[i2],up=((B[1]-A[1])*(Cc[0]-A[0])-(B[0]-A[0])*(Cc[1]-A[1]))>0;for(const k of up?[i0,i1,i2]:[i0,i2,i1]){const[s,o]=c[k];dst.push(s,roofY(s,o),o);if(!sky)uv.push(o,s)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,MRoof);
  const sg2=new THREE.BufferGeometry();sg2.setAttribute('position',new THREE.Float32BufferAttribute(spos,3));sg2.computeVertexNormals();add(sg2,MSky,0,0,0,false);
  // edge: thin white folded fascia following the roof outline
  const fp=[];for(let i=0;i<RP.length;i++){const a=RP[i],b=RP[(i+1)%RP.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/1.3));for(let k=0;k<n;k++){const p=[a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n],q=[a[0]+(b[0]-a[0])*(k+1)/n,a[1]+(b[1]-a[1])*(k+1)/n],yp=roofY(...p),yq=roofY(...q);fp.push(p[0],yp+.1,p[1],q[0],yq+.1,q[1],q[0],yq-.35,q[1],p[0],yp+.1,p[1],q[0],yq-.35,q[1],p[0],yp-.35,p[1])}}
  const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));fg.computeVertexNormals();add(fg,MAT(0xf6f7f7,{roughness:.35,metalness:.3,side:THREE.DoubleSide}))}
 // --- exposed white steel under the canopy: a truss under every ridge and valley (across o), purlins along s
 {const T=[],tr=(a,b,r)=>T.push(seg(a,b,r));for(let s=0;s<244;s+=FOLD/2){const r=oRange(RP,s);if(!r)continue;const o0=r[0]+.5,o1=r[1]-.5,n=Math.max(2,Math.round((o1-o0)/2.4));let pt=null,pb=null;
   for(let k=0;k<=n;k++){const o=o0+(o1-o0)*k/n,y=roofY(s,o)-.25,t=[s,y,o],b=[s,y-.9,o];if(pt){tr(pt,t,.09);tr(pb,b,.08);tr(k%2?pt:pb,k%2?b:t,.045)}tr(t,b,.04);pt=t;pb=b}}
  for(let o=-24;o<=28;o+=3.2){let prev=null;for(let s=0;s<244;s+=SL){const r=oRange(RP,s);if(!r||o<r[0]+.4||o>r[1]-.4){prev=null;continue}const p=[s,roofY(s,o)-.2,o];if(prev)tr(prev,p,.05);prev=p}}
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?8:5,1,true),MSteel,T,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // --- columns: round white steel Y-columns from the deck to the canopy, round grey concrete columns below the deck; none in a road
 const COLS=[];{const br=[],trunk=[],cc=[];for(let s=6.5;s<240;s+=FOLD){const r=oRange(PL,s);if(!r)continue;const w=r[1]-r[0],os=s>150&&s<175?[]:s>MAIN0+10&&s<212?[4.5,-7]:w>26?[r[0]+w*.27,r[0]+w*.73]:[(r[0]+r[1])/2];
  for(const o of os){const[x,z]=toW(s,o);if(roadD(x,z)<1.4||(s>9&&s<31&&Math.abs(o+1)<4))continue;COLS.push([x,z]);trunk.push([s,o]);col(x-.5,x+.5,z-.5,z+.5,0,F2+4);
   for(const d of[-1,1])br.push(seg([s,F2+3,o],[s+d*3.2,roofY(s+d*3.2,o)-1.1,o],.16));}}
  inst(new THREE.CylinderGeometry(.42,.42,F2-1.2,hiQ?20:10),MConc,trunk,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o));
  inst(new THREE.CylinderGeometry(.26,.32,3.1,hiQ?20:10),MSteel,trunk,(M,[s,o])=>M.makeTranslation(s,F2+1.55,o));
  inst(new THREE.CylinderGeometry(1,1,1,hiQ?12:6),MSteel,br,(M,[p,q,sc])=>M.compose(p,q,sc))}
 // edge columns under the slab, every ~9 m along the outline (skipped in roads)
 {const pc=[];for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3)continue;const n=Math.max(1,Math.round(L/9));for(let k=0;k<n;k++){const t=k/n,s=a[0]+(b[0]-a[0])*t,o=a[1]+(b[1]-a[1])*t,[x,z]=toW(s,o);if(roadD(x,z)<1)continue;pc.push([s,o]);COLS.push([x,z]);col(x-.4,x+.4,z-.4,z+.4,0,F2)}}
  inst(new THREE.CylinderGeometry(.38,.38,F2-1.2,hiQ?18:9),MConc,pc,(M,[s,o])=>M.makeTranslation(s,(F2-1.2)/2,o))}
 TRCOLS=COLS;
 // --- 2F slab: paving on top, dark exposed ceiling with beams and downlights below, thick dark-grey edge band, steel bar railing
 const HOLE=(()=>{for(let s=40;s<110;s+=2){const r=oRange(PL,s);if(!r)continue;for(let o=r[0]+3;o<r[1]-7;o+=1){let ok=true;for(let ss=s;ss<=s+16&&ok;ss+=2)for(let oo=o;oo<=o+4&&ok;oo+=1){if(!inL(ss,oo)||roadL(ss,oo)<1.5)ok=false}if(ok)return[s,s+16,o,o+4]}}return[44,60,-2,2]})();
 const HOLES=[HOLE],hrE=[];let BAYS=null;
 // --- 1F bus hall, laid out after the station's own platform map (月台路線一覽表) and photos:
 // across the hall from 大智北路 (o+) to 建國路 (o-): service strip (ticket counters, waiting hall, departure board, parking ramps at both ends),
 // E platform along it, then lanes and the F and G island platforms (each with an escalator pair up to 2F), H kerb on the 建國路 side.
 // The lanes follow OSM's covered busways (o ≈ 10, -1, -12.5); buses enter from 建國路 across the 八德街 end (s ≈ 142).
 {const sh=new THREE.Shape();const pts=[];for(let s=MAIN0;s<=242;s+=2){const r=oRange(PL,s);if(r)pts.push([s,r[0]+.4,r[1]-.4])}
  const ring=[...pts.map(p=>[p[0],p[1]]),...pts.reverse().map(p=>[p[0],p[2]])];sh.setFromPoints(ring.map(p=>new THREE.Vector2(p[0],-p[1])));const ag=new THREE.ShapeGeometry(sh);ag.rotateX(-Math.PI/2);
  const at=ctex(256,256,k=>{k.fillStyle='#46484a';k.fillRect(0,0,256,256);for(let i=0;i<2500;i++){const v=55+Math.random()*30|0;k.fillStyle=`rgb(${v},${v},${v+2})`;k.fillRect(Math.random()*256,Math.random()*256,2,2)}});at.wrapS=at.wrapT=THREE.RepeatWrapping;at.repeat.set(.25,.25);
  const auv=ag.attributes.uv,ap=ag.attributes.position;for(let i=0;i<auv.count;i++)auv.setXY(i,ap.getX(i),ap.getZ(i));add(ag,new THREE.MeshStandardMaterial({map:at,emissiveMap:at,emissive:0x3a3a3a,roughness:.75,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4}),0,.07,0,false);
  const MKerb=MAT(0xb9bab6,{roughness:.85,emissive:0x2c2c2a}),MTop=pbrT('tc_pave',1/2.4,{color:0xe8e6e0,emissive:0x4a4844}),MYel=new THREE.MeshBasicMaterial({color:0xe2b21a}),MWhite=new THREE.MeshBasicMaterial({color:0xf2f2ee});
  MTop.emissiveMap=MTop.map;
  const slab=(s0,s1,o0,o1,h=.2)=>{add(new THREE.BoxGeometry(s1-s0,h,o1-o0),[MKerb,MKerb,MTop,MKerb,MKerb,MKerb],(s0+s1)/2,h/2,(o0+o1)/2,false);for(const o of[o0+.15,o1-.15])add(new THREE.BoxGeometry(s1-s0,.01,.12),MYel,(s0+s1)/2,h+.006,o,false)};
  const line=(s0,s1,o,w=.15)=>add(new THREE.BoxGeometry(s1-s0,.01,w),MWhite,(s0+s1)/2,.08,o,false);
  // platforms
  const PF={E:[146,214,13,15.6],F:[150,210,2.5,6.5],G:[150,210,-9,-5],H:[150,214,-22,-16]};
  slab(146,214,13,15.6);slab(...PF.F);slab(...PF.G);slab(150,214,-22.3,-16);
  for(const o of[9.8,-1,-12.5]){line(150,210,o+3.3,.12);line(150,210,o-3.3,.12)}for(let s=152;s<210;s+=14)for(const o of[9.8,-1,-12.5])line(s,s+.25,o,6.4);// lane edges + stop lines
  // escalator pairs on F and G (rising toward 南京路), plus one at the 八德街 end of the service strip; each needs an opening in the deck
  const ESC=[[156,4.5],[156,-7],[138.5,19.5,-1]],RUN=F2/Math.tan(Math.PI/6),EW=2.7;
  ESC.forEach(([s0,o,dir=1])=>{const s1=s0+RUN,H2=F2,ang=Math.atan2(H2,RUN),len=Math.hypot(RUN,H2);// dir -1: rises toward 八德街 (top at s0)
   const eg=new THREE.Group();eg.position.set(dir>0?s0:s1,0,o);eg.scale.x=dir;G.add(eg);const ad=(geo,m,x,y,z,sh=false)=>{const q=new THREE.Mesh(geo,m);q.position.set(x,y,z);q.castShadow=sh;q.receiveShadow=true;eg.add(q);return q};
   const steps=ctex(256,64,k=>{k.fillStyle='#3b3e42';k.fillRect(0,0,256,64);k.fillStyle='#6d7176';for(let x=0;x<256;x+=8)k.fillRect(x,0,2,64);k.fillStyle='#e2b21a';k.fillRect(0,0,256,3);k.fillRect(0,61,256,3)});steps.wrapS=THREE.RepeatWrapping;steps.repeat.set(len/2,1);
   const SM=new THREE.MeshStandardMaterial({map:steps,roughness:.5,metalness:.5,side:THREE.DoubleSide});for(const d of[-.68,.68]){const tr=ad(new THREE.BoxGeometry(len,.06,1.05),SM,RUN/2,H2/2+.25,d);tr.rotation.z=ang}
   const enc=new THREE.Shape([new THREE.Vector2(-1.2,-.05),new THREE.Vector2(1.6,-.05),new THREE.Vector2(RUN+1.2,H2-1.15),new THREE.Vector2(RUN+1.2,H2-.4),new THREE.Vector2(RUN,H2-.4),new THREE.Vector2(0,.12),new THREE.Vector2(-1.2,.12)]);
   const EM=MAT(0x6f747a,{roughness:.5,metalness:.5,side:THREE.DoubleSide});
   for(const d of[-EW/2,EW/2]){ad(new THREE.ExtrudeGeometry(enc,{depth:.12,bevelEnabled:false}),EM,0,0,d-.06,true);
    ad(new THREE.ShapeGeometry(new THREE.Shape([new THREE.Vector2(-.8,.25),new THREE.Vector2(0,.25),new THREE.Vector2(RUN,H2+.25),new THREE.Vector2(RUN+.6,H2+.25),new THREE.Vector2(RUN+.6,H2+1.05),new THREE.Vector2(RUN,H2+1.05),new THREE.Vector2(0,1.05),new THREE.Vector2(-.8,1.05)])),MGlass,0,0,d*.97);
    const a2=dir>0?s0:s1,b2=dir>0?s1:s0;hrE.push(seg([a2,1.08,o+d*.97],[b2,H2+1.08,o+d*.97],.045))}
   ad(new THREE.BoxGeometry(len*.98,.8,.04),MGlass,RUN/2,H2/2+.65,0).rotation.z=ang;hrE.push(seg([dir>0?s0:s1,1.08,o],[dir>0?s1:s0,H2+1.08,o],.045));
   walkStair(FR,s0,s1,o-EW/2,o+EW/2,dir>0?.2:F2,dir>0?F2:.2);ocol(FR,s0-1.3,s1+1.3,o-EW/2-.15,o-EW/2,0,F2+1.2);ocol(FR,s0-1.3,s1+1.3,o+EW/2,o+EW/2+.15,0,F2+1.2);
   HOLES.push(dir>0?[s0+RUN-9,s1-.05,o-EW/2-.1,o+EW/2+.1,s0+RUN-9]:[s0+.05,s1-RUN+9,o-EW/2-.1,o+EW/2+.1,s1-RUN+9]);
   if(o<15){const es=dir>0?s0-4.2:s1+4.2;add(new THREE.BoxGeometry(2.2,F2+2.6,2.2),MGlass,es,(F2+2.6)/2,o,false);add(new THREE.BoxGeometry(2.3,.3,2.3),MAT(0x8d959b,{metalness:.6}),es,F2+2.7,o);const[x,z]=toW(es,o);col(x-1.2,x+1.2,z-1.2,z+1.2,0,F2+2.8)}});
  // island furniture: seat rows, route totems, hanging platform signs, fire hydrant boxes
  const seats=[];for(const k of['F','G'])for(let s=PF[k][0]+RUN+12;s<PF[k][1]-4;s+=7)seats.push([s,(PF[k][2]+PF[k][3])/2]);for(let s=189;s<211;s+=5)for(const o of[18.5,21])seats.push([s,o]);
  inst(new THREE.BoxGeometry(4.2,.45,.55),MAT(0x2f4d7a,{roughness:.6}),seats,(M,[s,o])=>M.makeTranslation(s,.65,o));inst(new THREE.BoxGeometry(4.2,.5,.08),MAT(0x2f4d7a,{roughness:.6}),seats,(M,[s,o])=>M.makeTranslation(s,1.05,o+.25));
  const tot=[];for(const k of['E','F','G','H']){const p=PF[k];for(let s=p[0]+(k==='F'||k==='G'?RUN+8:6);s<p[1]-3;s+=16)tot.push([s,k==='E'?p[2]+.6:k==='H'?p[3]-.6:(p[2]+p[3])/2+1.3])}
  inst(new THREE.BoxGeometry(.9,2.2,.25),MAT(0x6f757b,{metalness:.5,roughness:.4}),tot,(M,[s,o])=>M.makeTranslation(s,1.3,o));inst(new THREE.PlaneGeometry(.7,1.8),MAT(0xf7f7f5,{emissive:0x2a2a2a}),tot,(M,[s,o])=>M.makeTranslation(s+.46,1.3,o).multiply(new THREE.Matrix4().makeRotationY(Math.PI/2)),false);
  for(const k of['E','F','G','H']){const p=PF[k],c=(p[2]+p[3])/2,sTop=k==='F'||k==='G'?p[0]+RUN+4:p[0]+4;for(const s of[sTop,(p[0]+p[1])/2+12]){const[x,z]=toW(s,c);textPlane(k+'  月台 Platform',3.2,.75,'#1d2b38','#ffffff',x,F2-2.3,z,Math.atan2(U[0],U[1])+Math.PI);textPlane(k+'  月台 Platform',3.2,.75,'#1d2b38','#ffffff',x,F2-2.3,z,Math.atan2(U[0],U[1]))}}
  // service strip (o 15.6 → edge): grey ribbed metal wall, ticket counters, waiting hall, departure board
  const rib=ctex(128,64,k=>{k.fillStyle='#a9adb0';k.fillRect(0,0,128,64);for(let x=0;x<128;x+=8){k.fillStyle='#c4c8cb';k.fillRect(x,0,4,64);k.fillStyle='#8f9397';k.fillRect(x+4,0,1,64)}});rib.wrapS=rib.wrapT=THREE.RepeatWrapping;
  const MRib=new THREE.MeshStandardMaterial({map:rib,roughness:.45,metalness:.5,side:THREE.DoubleSide}),WALLO=16.2,CH=F2-1.15;
  const wall=(s0,s1,y0,y1)=>{const g=new THREE.PlaneGeometry(s1-s0,y1-y0);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(s1-s0)/1.2,uv.getY(i)*(y1-y0)/2);const m=add(g,MRib,(s0+s1)/2,(y0+y1)/2,WALLO,false);m.rotation.y=Math.PI;ocol(FR,s0,s1,WALLO,WALLO+.3,0,y1>3?y1:0)};
  {const a=[146,oRange(PL,146)[1]-.3],b=[214,oRange(PL,214)[1]-.3],L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=new THREE.PlaneGeometry(L,CH),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*L/1.2,uv.getY(i)*CH/2);const m=add(g,MRib,(a[0]+b[0])/2,CH/2,(a[1]+b[1])/2,false);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);const[wa,wb]=[toW(...a),toW(...b)];ocol({cx:wa[0],cz:wa[1],ax:(wb[0]-wa[0])/L,az:(wb[1]-wa[1])/L},0,L,-.2,.2,0,CH);
   add(new THREE.BoxGeometry(26,.12,8),pbrT('tc_pave',1/2.4,{color:0xf1efe9}),199,.13,20.2,false)}// outer wall on 大智北路 + waiting-hall floor
  wall(148,160,0,CH);wall(160,186,4.2,CH);wall(186,212,4.6,CH);wall(212,214,0,CH);
  // ticket counters (white frames, wood-slat aprons, company boards) s 160-186
  const CO=[['國光客運','#1c3f94'],['台中客運','#c2185b'],['統聯客運','#1b8a3a'],['南投客運','#0d5c8c']],wood=ctex(64,64,k=>{k.fillStyle='#8a7562';k.fillRect(0,0,64,64);for(let x=0;x<64;x+=6){k.fillStyle='#6f5b49';k.fillRect(x,0,2,64)}});wood.wrapS=THREE.RepeatWrapping;wood.repeat.set(4,1);
  CO.forEach(([n,c],i)=>{const s0=160+i*6.5,s1=s0+6.1,sc=(s0+s1)/2;add(new THREE.BoxGeometry(s1-s0,4.2,.35),MAT(0xf6f6f4,{roughness:.4}),sc,2.1,WALLO-.18,false);
   add(new THREE.BoxGeometry(s1-s0-.6,1.05,.05),new THREE.MeshStandardMaterial({map:wood,roughness:.7}),sc,.55,WALLO-.38,false);
   for(let w=0;w<3;w++){const wx=s0+.5+w*1.75;add(new THREE.BoxGeometry(1.5,1.1,.04),MAT(0xfaf3dc,{emissive:0x5a5440}),wx+.75,1.75,WALLO-.37,false);add(new THREE.BoxGeometry(1.6,.05,.4),MAT(0xeeeeec),wx+.75,1.12,WALLO-.55,false)}
   const[x,z]=toW(sc,WALLO-.4);textPlane(n,4.6,.75,'#f6f6f4',c,x,3.4,z,Math.atan2(-V[0],-V[1]))});
  for(const s of[158.5,186.5])add(new THREE.BoxGeometry(.7,1.6,.6),MAT(0xf2f2f2),s,.8,WALLO-.6,false);// ticket machines
  // waiting hall (glass, air-conditioned) s 186-212
  add(new THREE.PlaneGeometry(26,4.6),MGlass,199,2.3,WALLO-.05,false).rotation.y=Math.PI;for(let s=186;s<=212;s+=1.6)add(new THREE.BoxGeometry(.07,4.6,.07),MFrame,s,2.3,WALLO-.05,false);ocol(FR,186,197.5,WALLO-.1,WALLO,0,4.6);ocol(FR,200.5,212,WALLO-.1,WALLO,0,4.6);
  {const[x,z]=toW(199,WALLO-.1);textPlane('候車大廳 Waiting Hall',5,.55,'#1f2a33','#ffffff',x,5.1,z,Math.atan2(-V[0],-V[1]))}
  // departure board on the wall near the escalator
  {const c=document.createElement('canvas');c.width=512;c.height=256;const k=c.getContext('2d');k.fillStyle='#0c1630';k.fillRect(0,0,512,256);k.font='bold 20px sans-serif';k.fillStyle='#ffd54f';k.fillText('時刻 Time   路線 Route   目的地 To   月台',14,30);
   const rows=[['14:10','1619','臺北','E'],['14:15','1827','臺北','F'],['14:20','6670','日月潭','G'],['14:25','1620','臺北','E'],['14:30','1871','臺北','F'],['14:40','6871','埔里','G'],['14:45','1621','高雄','E']];rows.forEach((r,i)=>{k.fillStyle=i%2?'#e0e6f0':'#9fd3ff';k.fillText(r[0]+'      '+r[1]+'        '+r[2]+'           '+r[3],14,64+i*28)});
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.MeshBasicMaterial({map:t});add(new THREE.PlaneGeometry(4.2,2.1),m,153,4.6,WALLO-.06,false).rotation.y=Math.PI}
  // parking ramps down to B1-B3 at both ends of the strip (P sign, barrier, dark portal)
  for(const[s0,s1,lab]of[[138,147,'停車場入口 P'],[213,221,'停車場出入口 P']]){const r=oRange(PL,(s0+s1)/2);if(!r)continue;const o0=r[1]-8.2,o1=r[1]-1.2,sc=(s0+s1)/2,oc=(o0+o1)/2;
   for(const o of[o0,o1])add(new THREE.BoxGeometry(s1-s0,1.1,.3),MConc,sc,.55,o);add(new THREE.BoxGeometry(s1-s0,2.6,o1-o0),MAT(0x0b0c0e,{roughness:1}),sc,-1.25,oc,false);
   const port=add(new THREE.PlaneGeometry(o1-o0-.4,2.6),MAT(0x07080a,{roughness:1}),s0+.02,1.3,oc,false);port.rotation.y=-Math.PI/2;
   add(new THREE.BoxGeometry(.25,.25,o1-o0-1),MAT(0xffd400),s0-.6,1.05,oc,false);add(new THREE.BoxGeometry(.5,1.1,.5),MAT(0xd0d3d6,{metalness:.5}),s0-.6,.55,o0+.4,false);
   const[x,z]=toW(s0-.1,oc);textPlane(lab,4.2,.9,'#0b4f9c','#ffffff',x,3.2,z,Math.atan2(U[0],U[1])+Math.PI);for(const o of[o0,o1]){const[a,b]=toW(sc,o);col(a-1,a+1,b-1,b+1,0,1.1)}}
  // tactile warning strips along every platform edge, kerb noses
  {const tt=ctex(128,32,k=>{k.fillStyle='#d9a91a';k.fillRect(0,0,128,32);for(let x=4;x<128;x+=8)for(let y=4;y<32;y+=8){k.fillStyle='#f0c43a';k.beginPath();k.arc(x,y,2.6,0,6.3);k.fill();k.fillStyle='#a27c10';k.fillRect(x-1,y+2,3,1)}});tt.wrapS=THREE.RepeatWrapping;const TM=new THREE.MeshStandardMaterial({map:tt,roughness:.6});
   const strip=(s0,s1,o,h=.2)=>{const g=new THREE.BoxGeometry(s1-s0,.012,.4);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*(s1-s0)/1.6);add(g,TM,(s0+s1)/2,h+.007,o,false);add(new THREE.BoxGeometry(s1-s0,.06,.08),MAT(0x6d7175),(s0+s1)/2,h-.03,o+(o>0?-.38:.38)*0,false)};
   strip(146,214,13.55);strip(150,156,2.95);strip(150,210,6.05);strip(150,156,-5.45);strip(150,210,-8.55);strip(150,214,-16.45);
   strip(156+RUN+.5,210,2.95);strip(156+RUN+.5,210,-5.45)}
  // exposed services under the slab, as in the photos: secondary joists, red sprinkler mains, round grey ducts, cable trays, ringed downlights
  {const jo=[],pipes=[],ducts=[],trays=[];for(let s=MAIN0+1;s<216;s+=1.5){const r=oRange(PL,s);if(r)jo.push([s,(r[0]+r[1])/2,r[1]-r[0]-.5])}
   inst(new THREE.BoxGeometry(.12,.28,1),MBeam,jo,(M,[s,o,w])=>M.compose(new THREE.Vector3(s,F2-1.25,o),new THREE.Quaternion(),new THREE.Vector3(1,1,w)),false);
   for(const o of[-18,-9,0,9,18])pipes.push(o);for(const o of[-3.5,12])ducts.push(o);for(const o of[-14,6])trays.push(o);const L=216-MAIN0;
   pipes.forEach(o=>add(new THREE.CylinderGeometry(.06,.06,L,8).rotateZ(Math.PI/2),MAT(0xb3261e,{roughness:.5}),MAIN0+L/2,F2-1.55,o,false));
   ducts.forEach(o=>add(new THREE.CylinderGeometry(.32,.32,L,16).rotateZ(Math.PI/2),MAT(0x9ea4a8,{metalness:.6,roughness:.4}),MAIN0+L/2,F2-1.75,o,false));
   trays.forEach(o=>add(new THREE.BoxGeometry(L,.08,.5),MAT(0x7b8185,{metalness:.5,roughness:.5}),MAIN0+L/2,F2-1.5,o,false));
   const rings=[];for(let s=MAIN0+3;s<214;s+=6){const r=oRange(PL,s);if(!r)continue;for(let o=r[0]+2;o<r[1]-1.5;o+=4)rings.push([s,o])}
   const rg=new THREE.CylinderGeometry(.34,.3,.14,20,1,true);inst(rg,MAT(0xd9dcde,{metalness:.5,roughness:.3,side:THREE.DoubleSide}),rings,(M,[s,o])=>M.makeTranslation(s,F2-1.2,o),false)}
  // column bases (steel collars) and litter bins on the islands
  {const bs=COLS.map(([x,z])=>toL([x,z])).filter(([a])=>a>MAIN0);inst(new THREE.CylinderGeometry(.5,.52,.35,20),MAT(0x6f757b,{metalness:.6,roughness:.35}),bs,(M,[a,b])=>M.makeTranslation(a,.18,b),false);
   const bins=[];for(const o of[4.5,-7])for(const s of[186,204])bins.push([s,o+1.4]);inst(new THREE.CylinderGeometry(.25,.25,.9,14),MAT(0x8a9096,{metalness:.6,roughness:.3}),bins,(M,[a,b])=>M.makeTranslation(a,.65,b),false)}
  // buses waiting at the platforms (rendered with the city's bus fleet)
  const ry=Math.atan2(U[0],U[1]);BAYS=[[160,10.6],[178,10.6],[198,10.6],[170,1.2],[194,1.2],[172,-10.3],[192,-10.3],[180,-14.8]].map(([s,o])=>{const[x,z]=toW(s,o);return[x,z,ry]})}
 inst(new THREE.CylinderGeometry(1,1,1,8),MAT(0x1d1f22),hrE,(M,[p,q,sc])=>M.compose(p,q,sc),false);
 {const sh=new THREE.Shape(PL.map(p=>new THREE.Vector2(p[0],-p[1]))),h=new THREE.Path();h.moveTo(HOLE[0],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[2]);h.lineTo(HOLE[1],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[3]);h.lineTo(HOLE[0],-HOLE[2]);sh.holes.push(h);HOLES.slice(1).forEach(([a,b,c,d])=>{const q=new THREE.Path();q.moveTo(a,-c);q.lineTo(b,-c);q.lineTo(b,-d);q.lineTo(a,-d);q.lineTo(a,-c);sh.holes.push(q)});
  const ex=new THREE.ExtrudeGeometry(sh,{depth:1.1,bevelEnabled:false});ex.rotateX(-Math.PI/2);ex.translate(0,F2-1.1,0);add(ex,[MDeck,MFasc]);
  const ce=new THREE.ShapeGeometry(sh);ce.rotateX(-Math.PI/2);ce.translate(0,F2-1.12,0);add(ce,MCeil,0,0,0,false);
  const bm=[],dl=[];for(let s=3;s<242;s+=6){const r=oRange(PL,s);if(!r)continue;bm.push([s,(r[0]+r[1])/2,r[1]-r[0]-.6]);for(let o=r[0]+2;o<r[1]-1.5;o+=4)if(!HOLES.some(H=>s+3>H[0]-1&&s+3<H[1]+1&&o>H[2]-1&&o<H[3]+1))dl.push([s+3,o])}
  inst(new THREE.BoxGeometry(.35,.55,1),MBeam,bm,(M,[s,o,w])=>M.compose(new THREE.Vector3(s,F2-1.38,o),new THREE.Quaternion(),new THREE.Vector3(1,1,w)),false);
  const lm=new THREE.MeshBasicMaterial({color:0xfff8ea});const dg=new THREE.CircleGeometry(.22,14);dg.rotateX(Math.PI/2);inst(dg,lm,dl,(M,[s,o])=>M.makeTranslation(s,F2-1.15,o),false);
  // railing: steel bars (alpha texture) + handrail, colliders; open where the skybridge lands at the north tip
  const bars=ctex(256,64,k=>{k.clearRect(0,0,256,64);k.fillStyle='#b9bfc3';for(let x=0;x<256;x+=16)k.fillRect(x,0,3,64);k.fillRect(0,0,256,5);k.fillRect(0,58,256,6)});bars.wrapS=THREE.RepeatWrapping;
  const MBar=new THREE.MeshStandardMaterial({map:bars,alphaTest:.5,side:THREE.DoubleSide,metalness:.6,roughness:.4}),hr=[];
  for(let i=0;i<PL.length;i++){const a=PL[i],b=PL[(i+1)%PL.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.3||Math.max(a[0],b[0])<3)continue;
   const g=new THREE.PlaneGeometry(L,1.15);const uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*L/1.3);const m=add(g,MBar,(a[0]+b[0])/2,F2+.58,(a[1]+b[1])/2,false);m.rotation.y=-Math.atan2(b[1]-a[1],b[0]-a[0]);
   hr.push(seg([a[0],F2+1.15,a[1]],[b[0],F2+1.15,b[1]],.035));const[wa,wb]=[toW(...a),toW(...b)];ocol({cx:wa[0],cz:wa[1],ax:(wb[0]-wa[0])/L,az:(wb[1]-wa[1])/L},0,L,-.25,.25,F2,F2+1.2)}
  inst(new THREE.CylinderGeometry(1,1,1,8),MFrame,hr,(M,[p,q,sc])=>M.compose(p,q,sc),false);
  // stair from the ground to the deck (away from the roads) with railings around its opening
  for(const[o0,o1]of[[HOLE[2]-.1,HOLE[2]],[HOLE[3],HOLE[3]+.1]]){ocol(FR,HOLE[0],HOLE[1],o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(HOLE[1]-HOLE[0],1.15),MBar,(HOLE[0]+HOLE[1])/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(HOLE[1]-HOLE[0])/1.3)}
  ocol(FR,HOLE[0]-.1,HOLE[0],HOLE[2],HOLE[3],F2,F2+1.2);
  HOLES.slice(1).forEach(([a,b,c,d,cap])=>{for(const[o0,o1]of[[c-.1,c],[d,d+.1]]){ocol(FR,a,b,o0,o1,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(b-a,1.15),MBar,(a+b)/2,F2+.58,(o0+o1)/2,false);const uv=m.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*(b-a)/1.3)}ocol(FR,cap-.1,cap+.1,c,d,F2,F2+1.2);const m=add(new THREE.PlaneGeometry(d-c,1.15),MBar,cap,F2+.58,(c+d)/2,false);m.rotation.y=Math.PI/2});
  const n=Math.round(F2/.17),d=(HOLE[1]-HOLE[0])/n;for(let i=0;i<n;i++){const y=(i+1)/n*F2;add(new THREE.BoxGeometry(d,.3,HOLE[3]-HOLE[2]),MConc,HOLE[0]+(i+.5)*d,y-.15,(HOLE[2]+HOLE[3])/2,false)}walkStair(FR,HOLE[0],HOLE[1],HOLE[2],HOLE[3],0,F2)}
 // --- 2F shops: the OSM shop footprints on the deck become glass kiosks with white roofs and name boards
 {const SHN=[['伴手禮 SOUVENIRS','#b71c1c'],['咖啡 CAFÉ','#6d4c41'],['市集 MARKET','#ef6c00'],['便利商店','#1f8a4c']];let k=0;
  WORLD.buildings.filter(b=>b.k!=='transfer'&&b.p.every(([x,z])=>inPoly(x,z,P))&&Math.abs(pArea(b.p))<500).forEach(b=>{const lp=b.p.map(toL),cs=lp.reduce((a,p)=>a+p[0],0)/lp.length,co=lp.reduce((a,p)=>a+p[1],0)/lp.length;
   const s0=Math.min(...lp.map(p=>p[0]))+.3,s1=Math.max(...lp.map(p=>p[0]))-.3,o0=Math.min(...lp.map(p=>p[1]))+.3,o1=Math.max(...lp.map(p=>p[1]))-.3;if(s1-s0<2||o1-o0<2)return;
   const[name,c]=SHN[k++%SHN.length];add(new THREE.BoxGeometry(s1-s0,3.6,o1-o0),MGlass,cs,F2+1.8,co,false);add(new THREE.BoxGeometry(s1-s0+.5,.35,o1-o0+.5),MAT(0xf4f5f5),cs,F2+3.75,co);
   add(new THREE.BoxGeometry(s1-s0-.8,2.2,o1-o0-.8),MAT(0xf3ead8),cs,F2+1.1,co,false);ocol(FR,s0,s1,o0,o1,F2,F2+3.6);
   const face=co>0?o0-.3:o1+.3,[x,z]=toW(cs,face);textPlane(name,Math.min(s1-s0-.6,name.length*.75),.65,c,'#ffffff',x,F2+3.2,z,Math.atan2(co>0?-V[0]:V[0],co>0?-V[1]:V[1]))})}
 // --- planters and benches on the deck
 {const sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),soil=MAT(0x3e3022,{roughness:1});
  const shrubG=(()=>{const parts=[];let seed=3;const rr=()=>(seed=(seed*16807)%2147483647)/2147483647;const pal=[0x3d6b2a,0x4f7d3a,0x5d8c3e,0x2f5a24,0x6a9a46];
   for(let i=0;i<9;i++){const r=.22+rr()*.22,g=mergeVertices(new THREE.IcosahedronGeometry(r,3)),p=g.attributes.position,c=new THREE.Color(pal[i%5]),cs=[];for(let k=0;k<p.count;k++){const j=1+(rr()-.5)*.35;p.setXYZ(k,p.getX(k)*j,p.getY(k)*j*.8,p.getZ(k)*j);const t=.8+rr()*.35;cs.push(c.r*t,c.g*t,c.b*t)}
    g.setAttribute('color',new THREE.Float32BufferAttribute(cs,3));g.translate((rr()-.5)*1.1,.15+rr()*.25,(rr()-.5)*.6);g.computeVertexNormals();parts.push(g)}return mergeGeometries(parts)})();
  const SH=[],PB=[];for(let s=20;s<236;s+=17){const r=oRange(PL,s);if(!r||r[1]-r[0]<12)continue;for(const o of[r[0]+4,r[1]-4]){if(!inL(s,o)||(s>HOLE[0]-3&&s<HOLE[1]+3))continue;if(COLS.some(([x,z])=>{const[a,b]=toL([x,z]);return Math.abs(a-s)<4&&Math.abs(b-o)<2}))continue;PB.push([s,o]);for(let k=-2;k<=2;k++)SH.push([s+k*1.15,F2+.58,o,k]);const[x,z]=toW(s,o);col(x-1,x+1,z-1,z+1,F2,F2+.7)}}
  inst(new THREE.BoxGeometry(6,.62,1.4),MConc,PB,(M,[s,o])=>M.makeTranslation(s,F2+.31,o));inst(new THREE.BoxGeometry(5.7,.04,1.1),soil,PB,(M,[s,o])=>M.makeTranslation(s,F2+.6,o),false);
  inst(shrubG,sm,SH,(M,[x,y,z,k])=>M.compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,k,0)),new THREE.Vector3(1,1,1)));
  const bn=[];PB.forEach(([s,o])=>bn.push([s,o+(o>0?-1.4:1.4)]));inst(new THREE.BoxGeometry(3.6,.12,.5),MAT(0x9a7b5a,{roughness:.8}),bn,(M,[s,o])=>M.makeTranslation(s,F2+.45,o))}
 // --- the leaning white pylon sign at the 建國路 corner (vertical 臺中轉運中心)
 {const s=MAIN0+4,r=oRange(PL,s),o=r[0]-4.5,[px,pz]=toW(s,o);if(roadD(px,pz)>1){const c=document.createElement('canvas');c.width=128;c.height=1024;const k=c.getContext('2d');k.fillStyle='#eceeef';k.fillRect(0,0,128,1024);k.fillStyle='#3a3f44';k.font='bold 120px "Noto Sans TC",sans-serif';k.textAlign='center';[...'臺中轉運中心'].forEach((ch,i)=>k.fillText(ch,64,150+i*140));
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const mm=new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.3});TXTM.push(mm);
  const g=new THREE.Group();g.position.set(s,0,o);g.rotation.y=Math.PI/2;G.add(g);const slab=new THREE.Group();slab.rotation.z=.12;g.add(slab);
  const b=new THREE.Mesh(new THREE.BoxGeometry(2.2,16,.9),[MAT(0x8f979d,{metalness:.6,roughness:.35}),MAT(0x8f979d,{metalness:.6,roughness:.35}),MSteel,MSteel,mm,mm]);b.position.y=8;b.castShadow=true;slab.add(b);
  const ft=new THREE.Mesh(new THREE.BoxGeometry(3.4,.5,1.8),MConc);ft.position.y=.25;g.add(ft);col(px-1.4,px+1.4,pz-1.4,pz+1.4,0,16)}}
 window.__TRG={G,toL,toW,F2,MAIN0};
 // baked lighting (Blender/Cycles, scripts/bake_transfer.py): full diffuse shading of the 1F hall stored in one atlas; drawn over the live-lit surfaces
 // The baked mesh replaces the opaque live surfaces inside the baked box (s BK0..BK1, below the deck top): those are clipped away with
 // clipIntersection planes (polygonOffset does nothing with the logarithmic depth buffer). Daytime only; dusk/night fall back to live light.
 const BK0=136,BK1=216,BKY=F2+.05,Uo=U[0]*O[0]+U[1]*O[1];
 if(QN!=='low'&&!new URLSearchParams(location.search).has('nobake')){const TL=new THREE.TextureLoader(),tl=(n,cs)=>new Promise(r=>TL.load(n,t=>{t.flipY=false;t.colorSpace=cs;t.anisotropy=ANISO;r(t)},undefined,()=>r(null)));
  const planes=[new THREE.Plane(new THREE.Vector3(-U[0],0,-U[1]),Uo+BK0),new THREE.Plane(new THREE.Vector3(U[0],0,U[1]),-Uo-BK1),new THREE.Plane(new THREE.Vector3(0,1,0),-BKY)];
  const isLight=m=>m.isMeshBasicMaterial&&[0xfff8ea,0xfffaf0].includes(m.color.getHex()),baked=[];
  new GLTFLoader().load('bake/transfer_1f.glb',async gl=>{const[al,li]=await Promise.all([tl('bake/transfer_1f_albedo.jpg',THREE.SRGBColorSpace),tl('bake/transfer_1f_light.png',THREE.SRGBColorSpace)]);if(!al||!li)return;
   const m=new THREE.MeshBasicMaterial({map:al,lightMap:li,lightMapIntensity:2*Math.PI});gl.scene.traverse(o=>{if(o.isMesh){o.material=m;o.receiveShadow=o.castShadow=false}});gl.scene.position.y=.012;// lift 12 mm above coplanar city ground/kerb meshes that are not clipped
   THREE.Object3D.prototype.add.call(S,gl.scene);
   G.traverse(o=>{if(!o.isMesh)return;for(const mm of(Array.isArray(o.material)?o.material:[o.material]))if(!mm.transparent&&!mm.alphaTest&&!isLight(mm)&&!baked.includes(mm))baked.push(mm)});
   R.localClippingEnabled=true;BAKECTL={set(on){gl.scene.visible=on;baked.forEach(mm=>{mm.clippingPlanes=on?planes:null;mm.clipIntersection=true;mm.needsUpdate=true})}};BAKECTL.set(TOD==='day');window.__BAKE=gl.scene},undefined,()=>{})}
 TRF2={on:(x,z)=>{if(x>SKYB[0]+SDX&&x<SKYB[1]+SDX&&z>SKYZ+SDZ-3&&z<SKYZ+SDZ+.6)return true;const[s,o]=toL([x,z]);return inL(s,o)&&!HOLES.some(H=>s>H[0]&&s<H[1]&&o>H[2]&&o<H[3])},y:F2,bays:BAYS,hole:HOLE.map(v=>+v.toFixed(1)),toW,hall:(x,z)=>toL([x,z])[0]>MAIN0+3}}

// ---------- 街景佈置 street dressing, Taipei-Rush style: data in zones/station.js, built here as parametric/instanced props ----------
const ZB={bollard:[],bench:[],planter:[],pit:[],dock:[],bike:[],island:[],bus:[],totem:[]};
{const Z={...ZONE,busStops:[...ZONE.busStops,...EAST.busStops],youbike:[...ZONE.youbike,...EAST.youbike],totems:[...(ZONE.totems||[]),...EAST.totems]};
 // nearest drivable road to a point: curb point on that side, normal toward the point, tangent along the road
 const curb=(px,pz)=>{let best=null;for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++){const L=RSEG.get((Math.floor(px/30)+dx)+','+(Math.floor(pz/30)+dz));if(!L)continue;
   for(const s of L){const ex=s.b[0]-s.a[0],ez=s.b[1]-s.a[1],l2=ex*ex+ez*ez||1;let t=((px-s.a[0])*ex+(pz-s.a[1])*ez)/l2;t=Math.max(0,Math.min(1,t));const qx=s.a[0]+ex*t,qz=s.a[1]+ez*t,d=Math.hypot(px-qx,pz-qz);
    if(!best||d-s.w/2<best.e){const l=Math.sqrt(l2),tx=ex/l,tz=ez/l;let nx=-tz,nz=tx;if((px-qx)*nx+(pz-qz)*nz<0){nx=-nx;nz=-nz}best={e:d-s.w/2,x:qx+nx*s.w/2,z:qz+nz*s.w/2,nx,nz,tx,tz,w:s.w}}}}return best};
 const curbGap=(x,z)=>{const c=curb(x,z);return c?c.e:1e9};
 const inBld=(x,z)=>{const L=BGRID.get(gkey(x,z));return!!L&&L.some(b=>x>b.bb[0]&&x<b.bb[1]&&z>b.bb[2]&&z<b.bb[3]&&inPoly(x,z,b.poly))};
 const inTr=(x,z)=>!!TRANSFER&&inPoly(x,z,TRANSFER);
 const free=(x,z,r=.6)=>curbGap(x,z)>r&&!inBld(x,z);
 const BLK=[Z.busStation&&Z.busStation.poly,Z.taxiLane&&Z.taxiLane.poly].filter(Boolean),blocked=(x,z)=>BLK.some(P=>inPoly(x,z,P));
 // walk a curb from a snapped point: k-th slot along the road, `off` metres onto the sidewalk (negative = into the road)
 const along=(c,k,gap,off)=>[c.x+c.tx*k*gap+c.nx*off,c.z+c.tz*k*gap+c.nz*off];
 const rowSlots=(c,n,gap)=>{const out=[];for(let k=0;k<n;k++)out.push(k-(n-1)/2);return out.map(k=>k*gap)};
 // ground: sidewalk paving under the whole zone, granite forecourt in front of the new station
 Z.pave.forEach(([x0,x1,z0,z1])=>flat(x0,x1,z0,z1,.035,'pave'));
 Z.forecourt.forEach(([x0,x1,z0,z1])=>flat(x0,x1,z0,z1,.058,'plaza2'));
 // tactile paving (導盲磚)
 Z.tactile.forEach(pl=>{for(let i=1;i<pl.length;i++){const[a,b]=[pl[i-1],pl[i]],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz);DASH.push([(a[0]+b[0])/2,(a[1]+b[1])/2,.6,L+.6,Math.atan2(dx,dz),1])}});
 // bollards along the forecourt edge
 Z.bollards.forEach(pl=>{for(let i=1;i<pl.length;i++){const[a,b]=[pl[i-1],pl[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/Z.bollardGap);for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(!inTr(x,z)&&!blocked(x,z)&&curbGap(x,z)>.3){ZB.bollard.push([x,z]);col(x-.13,x+.13,z-.13,z+.13,0,1)}}}});
 Z.treePits.forEach(([x,z])=>{if(blocked(x,z))return;TREES.push([x,z,1.05]);ZB.pit.push([x,z]);col(x-1.4,x+1.4,z-1.4,z+1.4,0,.5)});
 Z.planters.forEach(([x,z,r])=>{if(!free(x,z)||blocked(x,z))return;ZB.planter.push([x,z,r]);col(x-1.3,x+1.3,z-.7,z+.7,0,.6)});
 Z.benches.forEach(p=>{if(!blocked(p[0],p[1]))ZB.bench.push(p)});
 Z.lamps.forEach(([x,z])=>{if(blocked(x,z))return;LAMPS.push([x,z,0]);col(x-.2,x+.2,z-.2,z+.2,0,8)});
 // signs: multi-line canvas panels that light up at night (TXTM)
 const panel=(lines,w,h,bg,fg,big=1)=>{const c=document.createElement('canvas');c.width=Math.min(2048,Math.round(256*w/h*Math.max(1,lines.length/2)));c.height=Math.round(c.width*h/w);const k=c.getContext('2d');k.fillStyle=bg;k.fillRect(0,0,c.width,c.height);k.fillStyle=fg;k.textAlign='center';k.textBaseline='middle';
   const lh=c.height/lines.length;lines.forEach((t,i)=>{let fs=lh*(i===0?.62*big:.5);k.font=`bold ${fs}px "Noto Sans TC",sans-serif`;while(k.measureText(t).width>c.width*.92&&fs>8){fs*=.92;k.font=`bold ${fs}px "Noto Sans TC",sans-serif`}k.fillText(t,c.width/2,lh*(i+.54))});
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const m=new THREE.MeshLambertMaterial({map:t,emissiveMap:t,side:THREE.DoubleSide});TXTM.push(m);return new THREE.Mesh(new THREE.PlaneGeometry(w,h),m)};
 const steel=new THREE.MeshStandardMaterial({color:0x6c7378,metalness:.6,roughness:.45}),dark=new THREE.MeshStandardMaterial({color:0x2d3236,metalness:.4,roughness:.6}),
   glassM=new THREE.MeshStandardMaterial({color:0xbfd8e4,metalness:.1,roughness:.08,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide});
 const mesh=(g,m,x,y,z,par)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;par.add(o);return o};
 const placeGroup=(g,x,z,ry)=>{g.position.set(x,0,z);g.rotation.y=ry;S.add(g)};
 const sidePost=(lines,bg,fg,w,h,top,par,x,z)=>{mesh(new THREE.CylinderGeometry(.05,.05,top),steel,x,top/2,z,par);const p=panel(lines,w,h,bg,fg);p.position.set(x,top-h/2,z+.06);par.add(p);return p};
 // bus stops (Taichung style: steel frame, glass roof and back wall, bench, blue stop sign, route board on the end panel)
 Z.busStops.forEach(s=>{const c=curb(...s.near);if(!c)return;const[x,z]=along(c,0,0,1.4),ry=Math.atan2(-c.nx,-c.nz),g=new THREE.Group();
  mesh(new THREE.BoxGeometry(6.4,.12,2.2),glassM,0,2.72,-.15,g);mesh(new THREE.BoxGeometry(6.6,.16,.12),steel,0,2.68,.95,g);mesh(new THREE.BoxGeometry(6.6,.16,.12),steel,0,2.68,-1.25,g);
  for(const px of[-3.1,3.1]){mesh(new THREE.BoxGeometry(.12,2.7,.12),steel,px,1.35,-1.2,g);mesh(new THREE.BoxGeometry(.1,.1,2.2),steel,px,2.62,-.15,g)}
  mesh(new THREE.BoxGeometry(6.2,2.1,.04),glassM,0,1.25,-1.22,g);mesh(new THREE.BoxGeometry(3.6,.08,.45),new THREE.MeshStandardMaterial({color:0xb7bcc0,metalness:.7,roughness:.3}),-.6,.48,-.9,g);
  for(const bx2 of[-2.2,1])mesh(new THREE.BoxGeometry(.06,.45,.4),steel,bx2,.24,-.9,g);
  const rb=panel(s.routes.length?[s.name,'路線 Routes  '+s.routes.join('・'),'下一班 Next  '+s.routes[0]+' 號  3 分']:[s.name,'公車站 Bus Stop','路線請見站牌 See stop sign'],1.4,1.9,'#0f3a6e','#ffffff');rb.position.set(3.16,1.45,-.3);rb.rotation.y=Math.PI/2;g.add(rb);
  sidePost(['公車站 BUS',s.name],'#1d5fa8','#ffffff',1.1,.75,3.3,g,-3.9,.5);
  placeGroup(g,x,z,ry);col(x-3.3,x+3.3,z-1.3,z+1.3,0,3)});
 // 臺中轉運中心南站 + taxi lane (OSM): asphalt bus and taxi lanes, raised island platforms with canopies, benches, letter signs, buses at the bays, queued taxis
 if(Z.taxiLane){const T2=Z.taxiLane;fillPoly(T2.poly,.064,'asph');T2.queue.forEach(([x,z,ry])=>PCAR.push([x,z,ry,'taxi']));
  const g=new THREE.Group();sidePost(['計程車排班','TAXI'],'#f5c518','#111111',.9,.7,2.9,g,0,0);placeGroup(g,T2.sign[0],T2.sign[1],0)}
 if(Z.busStation){const BS=Z.busStation;fillPoly(BS.poly,.064,'asph');const roofM=new THREE.MeshStandardMaterial({color:0xe8eaec,metalness:.3,roughness:.5,side:THREE.DoubleSide}),wood=new THREE.MeshStandardMaterial({color:0x9c6b3f,roughness:.8});
  BS.platforms.forEach(pf=>{const P=pf.poly;fillPoly(P,.2,'plaza2');wallQuads(P,0,.2,'plain',C(0xb9b5ad),()=>[0,0,1,1]);
   // long axis from the polygon's longest edge
   let L=0,ax=0,az=0,ex=0,ez=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;ax=a[0];az=a[1];ex=(b[0]-a[0])/l;ez=(b[1]-a[1])/l}}
   const[cx,cz]=cen(P),ry=Math.atan2(ex,ez),wd=Math.min(...P.map(q=>Math.abs((q[0]-cx)*-ez+(q[1]-cz)*ex)))*2||3;
   // yellow safety lines along both long edges
   const nx=-ez,nz=ex,yl=C(0xf2c230);for(const sd of[-1,1]){const o=sd*(wd/2-.3),h=L/2-1.2,P0=[cx+nx*(o-.08)-ex*h,.205,cz+nz*(o-.08)-ez*h],P1=[cx+nx*(o-.08)+ex*h,.205,cz+nz*(o-.08)+ez*h],P2=[cx+nx*(o+.08)+ex*h,.205,cz+nz*(o+.08)+ez*h],P3=[cx+nx*(o+.08)-ex*h,.205,cz+nz*(o+.08)-ez*h];quad('plain',P0,P1,P2,P3,[0,0,1,1],yl)}
   const g=new THREE.Group(),cl=L-4;mesh(new THREE.BoxGeometry(Math.max(2.4,wd+.8),.14,cl),roofM,0,3.1,0,g);for(let t=-cl/2+2;t<=cl/2-2;t+=7){mesh(new THREE.BoxGeometry(.16,3.1,.16),steel,0,1.55,t,g);if(t+3.5<cl/2){mesh(new THREE.BoxGeometry(.44,.07,1.8),wood,0,.46,t+3.5,g);mesh(new THREE.BoxGeometry(.06,.4,1.8),wood,-.2,.7,t+3.5,g);mesh(new THREE.BoxGeometry(.4,.44,.06),steel,0,.22,t+2.75,g);mesh(new THREE.BoxGeometry(.4,.44,.06),steel,0,.22,t+4.25,g)}}
   const sg=panel([pf.ref+' 月台',BS.name,(pf.routes||[]).join('・')],1.3,1.3,'#0b5d3b','#ffffff');sg.position.set(0,2.2,-cl/2-.4);g.add(sg);
   g.position.set(cx,.2,cz);g.rotation.y=ry;S.add(g);
   pf.axis={cx,cz,ex,ez,ry,wd,L}});
  // buses: in each lane between consecutive platforms, docked on the first platform's side facing the next one
  const NB=[].concat(BS.buses||0);BS.platforms.forEach((pf,i)=>{const A=pf.axis,B2=BS.platforms[i+1]&&BS.platforms[i+1].axis,n=NB[i]||0;if(!A||!B2||!n)return;const sg=Math.sign((B2.cx-A.cx)*-A.ez+(B2.cz-A.cz)*A.ex)||1,off=(A.wd/2+1.7)*sg,gap=n>2?15:32;
   for(let k=0;k<n;k++){const t=(k-(n-1)/2)*gap;ZB.bus.push([A.cx+A.ex*t-A.ez*off,A.cz+A.ez*t+A.ex*off,A.ry+(zr()<.5?0:Math.PI)])}})}
 // YouBike 2.0 docks: a row of posts along the curb, ~70% occupied, kiosk sign at the end
 Z.youbike.forEach(s=>{const pt=s.at||s.near,c=curb(...pt);if(!c)return;const ry=Math.atan2(-c.nx,-c.nz),[x,z]=s.at?(c.e<2.2?[pt[0]+c.nx*(2.2-c.e),pt[1]+c.nz*(2.2-c.e)]:[pt[0],pt[1]]):along(c,0,0,2.9);rowSlots(c,s.n,.8).forEach(o=>{const px=x+c.tx*o,pz=z+c.tz*o;if(inBld(px,pz)||curbGap(px,pz)<.8)return;ZB.dock.push([px,pz,ry]);if(zr()<.7)ZB.bike.push([px-c.nx*.75,pz-c.nz*.75,ry+Math.PI])});
  const g=new THREE.Group();sidePost(['YouBike 2.0',s.name],'#f39c12','#ffffff',1.2,.7,2.4,g,0,0);placeGroup(g,x+c.tx*(s.n*.4+.8),z+c.tz*(s.n*.4+.8),ry)});
 // motorcycle parks (OSM): rows of 0.9 m bays along the lot's longest edge, white bay lines, ~80% occupied
 (Z.scooterParks||[]).forEach(lot=>{const P=lot.poly;let L=0,ex=1,ez=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>L){L=l;ex=(b[0]-a[0])/l;ez=(b[1]-a[1])/l}}
  const nx=-ez,nz=ex,us=P.map(q=>q[0]*ex+q[1]*ez),vs=P.map(q=>q[0]*nx+q[1]*nz),u0=Math.min(...us),u1=Math.max(...us),v0=Math.min(...vs),v1=Math.max(...vs),ry=Math.atan2(nx,nz);
  for(let v=v0+1.3;v<v1-1;v+=4.6)for(const row of[0,1])for(let u=u0+.6;u<u1-.5;u+=.9){const vv=v+row*2.1,x=u*ex+vv*nx,z=u*ez+vv*nz;if(!inPoly(x,z,P)||inBld(x,z))continue;DASH.push([x+ex*.45,z+ez*.45,.06,1.9,ry,0]);if(zr()<.8)PARK.push([x,z,ry+(row?Math.PI:0)])}});
 // wayfinding totems (double sided)
 Z.totems.forEach(t=>{const[x,z,ry]=t.at,g=new THREE.Group();mesh(new THREE.BoxGeometry(.9,2.6,.24),new THREE.MeshStandardMaterial({color:0x1b4f8f,roughness:.6}),0,1.3,0,g);
  for(const sd of[-1,1]){const p=panel(t.lines,.8,1.5,'#1b4f8f','#ffffff');p.position.set(0,1.65,sd*.125);g.add(p)}placeGroup(g,x,z,ry);col(x-.5,x+.5,z-.2,z+.2,0,2.6)});
 // 轉運中心 bus floor: island platforms laid out along the building's long axis, numbered bays, parked buses
 if(TRF2&&TRF2.bays)TRF2.bays.forEach(b=>ZB.bus.push(b));
 else if(TRANSFER&&Z.busBays){const B=Z.busBays;let best=null;for(let a=0;a<180;a+=1){const r=a*Math.PI/180,cs=Math.cos(r),sn=Math.sin(r);let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;TRANSFER.forEach(([x,z])=>{const u=x*cs+z*sn,v=-x*sn+z*cs;u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v)});const ar=(u1-u0)*(v1-v0);if(!best||ar<best.ar)best={ar,cs,sn,u0,u1,v0,v1}}
  const{cs,sn,u0,u1,v0,v1}=best,W=(u,v)=>[u*cs-v*sn,u*sn+v*cs],ry=Math.atan2(-sn,cs),ok=(u,v,hw,hl)=>[[-hw,-hl],[hw,-hl],[hw,hl],[-hw,hl],[0,0]].every(([du,dv])=>{const[x,z]=W(u+du,v+dv);return inTr(x,z)&&(!TRF2||TRF2.hall(x,z))&&curbGap(x,z)>.5&&!TRCOLS.some(([cx,cz])=>Math.hypot(x-cx,z-cz)<1.2)});
  let n=0;for(let v=v1-B.islandL/2-6;v>v0+B.islandL/2+6;v-=B.spacing)for(let u=u0+8;u<u1-8;u+=B.islandW+7.6){if(!ok(u,v,B.islandW/2+4,B.islandL/2+.5))continue;const[x,z]=W(u,v);n++;ZB.island.push([x,z,ry,B.islandW,B.islandL]);
   const g=new THREE.Group();sidePost([String(n),'月台 Bay '+n],'#0b5d3b','#ffffff',.8,.8,3.0,g,0,-B.islandL/2+.8);placeGroup(g,x,z,ry);
   for(const sd of[-1,1])if(zr()<B.fill){const[bx3,bz3]=W(u+sd*(B.islandW/2+1.75),v);ZB.bus.push([bx3,bz3,ry+(zr()<.5?0:Math.PI)])}}}
}
// ---------- build merged meshes ----------
const lam=(map,o={})=>new THREE.MeshLambertMaterial({map,vertexColors:true,...o});
// ---------- photo-like PBR textures generated by scripts/gentex.py ----------
const TLD=new THREE.TextureLoader(),SFX=QN==='high'?'':'_s',PX={};
const ldt=(n,srgb)=>new Promise(res=>TLD.load('tex/'+n+'.jpg',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,()=>res(null)));
{const L=[['fac_c'+SFX,1],['fac_e'+SFX,1],['shop_c',1],['shop_e',1],['asph_c',1],['side_c',1],['roof_c',1],['office_c',1],['office_e',1]];
 if(QN!=='low')L.push(['fac_n'+SFX],['fac_r'+SFX],['shop_n'],['shop_r'],['asph_n'],['asph_r'],['side_n'],['side_r'],['roof_n'],['roof_r'],['office_n'],['office_r']);
 await Promise.all(L.map(async([n,sg])=>{PX[n.replace(/_s$/,'')]=await ldt(n,!!sg)}))}
const ATLAS_GLSL='vec4 ATL(sampler2D t,vec2 uv){float st=floor(uv.x/100.);vec2 u=vec2(uv.x-st*100.,uv.y);vec2 f=vec2(fract(u.x),(fract(u.y)+st)*.25);return textureGrad(t,f,dFdx(u)*vec2(1.,.25),dFdy(u)*vec2(1.,.25));}\n';
function atlasify(m){m.onBeforeCompile=sh=>{let f=sh.fragmentShader;const sub=(inc,a)=>{f=f.replace('#include <'+inc+'>',THREE.ShaderChunk[inc].split('texture2D( '+a+', ').join('ATL( '+a+', '))};
 sub('map_fragment','map');sub('normal_fragment_maps','normalMap');sub('roughnessmap_fragment','roughnessMap');sub('metalnessmap_fragment','metalnessMap');sub('emissivemap_fragment','emissiveMap');
 sh.fragmentShader=f.replace('void main() {',ATLAS_GLSL+'void main() {')};m.customProgramCacheKey=()=>'atlas';return m}
const pbr=(n,o={})=>QN==='low'||!PX[n+'_n']?new THREE.MeshLambertMaterial({map:PX[n+'_c'],vertexColors:true,...o}):new THREE.MeshStandardMaterial({map:PX[n+'_c'],normalMap:PX[n+'_n'],roughnessMap:PX[n+'_r'],metalnessMap:PX[n+'_r'],roughness:1,metalness:1,vertexColors:true,...o});
const MAT={water:new THREE.MeshPhongMaterial({color:0x3f7f86,vertexColors:true,shininess:90,specular:0x99bbcc}),res:lam(T.res),wall:lam(T.wall),office:new THREE.MeshPhongMaterial({map:T.office,vertexColors:true,shininess:60,specular:0x445566}),brick:lam(T.brick),plain:lam(null),asph:lam(T.asph),side:lam(T.side),plaza:lam(T.plaza),pave:lam(T.pave),grass:lam(T.grass),glass:lam(T.glass,{transparent:true,depthWrite:false,side:THREE.DoubleSide}),roofgrid:lam(T.roofgrid),lit:new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}),goods:lam(T.goods),fridge:lam(T.fridge),books:lam(T.books),plaza2:lam(T.plaza2),floor:new THREE.MeshPhongMaterial({map:T.floor,vertexColors:true,shininess:90,specular:0x666666}),yard:lam(T.yard),gravel:lam(T.gravel),fins:lam(T.fins),shop:lam(T.shop),sign:lam(T.sign)};
MAT.plain.side=THREE.DoubleSide;
MAT.fac=atlasify(pbr('fac'));MAT.shop=pbr('shop');MAT.asph=pbr('asph');MAT.side=pbr('side');MAT.roof=pbr('roof');MAT.office=pbr('office');
if(MAT.asph.normalScale){MAT.asph.normalScale.set(.6,.6);MAT.side.normalScale.set(.8,.8)}
const TILES=[];for(const key in G){const g=G[key],n=g.nm,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(g.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(g.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(g.u,2));geo.setAttribute('color',new THREE.Float32BufferAttribute(g.c,3));geo.setIndex(g.i);geo.computeBoundingSphere();
 const m=new THREE.Mesh(geo,MAT[n]);if(!key.endsWith('|x'))TILES.push({m,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius});if(n!=='glass'){m.castShadow=!['asph','side','plaza','pave','grass','plaza2','floor','yard','gravel','water'].includes(n);m.receiveShadow=true}else m.renderOrder=2;S.add(m)}
// ground
{const gm=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000),new THREE.MeshLambertMaterial({map:(()=>{const t=T.pave.clone();t.needsUpdate=true;t.repeat.set(7000/4.8,7000/4.8);return t})(),color:0xffffff}));gm.rotation.x=-Math.PI/2;gm.position.y=-.01;gm.receiveShadow=true;S.add(gm)}

// ---------- instanced details ----------
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),SC=new THREE.Vector3(),UP=new THREE.Vector3(0,1,0);
const WIN=[];function inst(geo,mat,list,set,shadow=true,win){const m=new THREE.InstancedMesh(geo,mat,Math.max(1,list.length));list.forEach((it,i)=>{set(it,i,m)});m.count=list.length;if(win||list.length>200&&typeof list[0][0]==='number')WIN.push({m,list,set,r0:(win&&win.r0)||0,r1:(win&&win.r1)||1e9});m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;m.castShadow=shadow;m.receiveShadow=true;S.add(m);return m}
// street trees along big roads
// ---------- trees: lumpy multi-blob canopies + leaf cards ----------
function mergeG(list,attrs){const out={};attrs.forEach(a=>out[a]=[]);list.forEach(g=>{g=g.index?g.toNonIndexed():g;attrs.forEach(a=>{const at=g.getAttribute(a);if(at)out[a].push(...at.array)})});const r=new THREE.BufferGeometry();attrs.forEach(a=>{if(out[a].length)r.setAttribute(a,new THREE.Float32BufferAttribute(out[a],a==='uv'?2:3))});return r}
const leafTex=(()=>{const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');
 for(let i=0;i<900;i++){const a=rnd()*6.28,d=Math.pow(rnd(),.6)*230,x=256+Math.cos(a)*d,y=256+Math.sin(a)*d*.95;k.save();k.translate(x,y);k.rotate(a+(rnd()-.5)*1.6);const L=9+rnd()*9,W=L*(.32+rnd()*.12),li=18+rnd()*28+(d<150?0:8);
  k.fillStyle=`hsl(${86+rnd()*28},${40+rnd()*25}%,${li}%)`;k.beginPath();k.moveTo(-L,0);k.quadraticCurveTo(0,-W*1.6,L,0);k.quadraticCurveTo(0,W*1.6,-L,0);k.fill();k.strokeStyle=`rgba(255,255,220,${.08+rnd()*.12})`;k.lineWidth=.8;k.beginPath();k.moveTo(-L*.8,0);k.lineTo(L*.8,0);k.stroke();k.restore()}
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
function treeVariant(sd){seed=sd;const blobs=[],cards=[],trunk=[];const H=3.0+rnd()*1.0,lean=(rnd()-.5)*.25;
 // trunk: three slightly bending tapered segments
 let base=new THREE.Vector3(0,0,0),dir=new THREE.Vector3(lean,1,(rnd()-.5)*.2).normalize(),r0=.3;const seg=(a,b,ra,rb,sides=8)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(rb,ra,L,sides,1);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize()));g.translate(a.x,a.y,a.z);trunk.push(g)};
 for(let i=0;i<3;i++){const nb=base.clone().addScaledVector(dir,H/3+(i===2?.5:0));seg(base,nb,r0,r0*.8);base=nb;r0*=.8;dir.add(new THREE.Vector3((rnd()-.5)*.25,0,(rnd()-.5)*.25)).normalize()}
 const top=base.clone(),tips=[];
 // primary branches with one fork each; leaf clusters at every tip
 const NB=5+Math.floor(rnd()*3);for(let i=0;i<NB;i++){const az=i/NB*6.28+rnd()*.6,el=.55+rnd()*.45,st=top.clone().addScaledVector(dir,-(.2+rnd()*1.2)),bd=new THREE.Vector3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),L=1.8+rnd()*1.2,e=st.clone().addScaledVector(bd,L);
  seg(st,e,.12,.06,6);for(const s of[-1,1]){const fd=bd.clone().applyAxisAngle(new THREE.Vector3(0,1,0),s*(.5+rnd()*.4)).add(new THREE.Vector3(0,.35,0)).normalize(),fe=e.clone().addScaledVector(fd,.9+rnd()*.9);seg(e,fe,.06,.03,5);tips.push(fe)}tips.push(e.clone().addScaledVector(bd,.5))}
 tips.push(top.clone().add(new THREE.Vector3(0,1.1,0)));
 const ctr=tips.reduce((a,t)=>a.add(t),new THREE.Vector3()).multiplyScalar(1/tips.length);
 tips.forEach((c,i)=>{const r=1.05+rnd()*.45,ph=rnd()*9;
  // dark inner volume so the canopy reads full through the gaps between cards
  const g=new THREE.IcosahedronGeometry(1,1),p=g.getAttribute('position'),nm=g.getAttribute('normal'),col=[];
  for(let j=0;j<p.count;j++){const d=new THREE.Vector3(p.getX(j),p.getY(j),p.getZ(j)).normalize(),f=.8+.14*Math.sin(d.x*5+ph)*Math.sin(d.y*6+ph*2);p.setXYZ(j,c.x+d.x*r*f,c.y+d.y*r*f*.8,c.z+d.z*r*f);const o=new THREE.Vector3(c.x+d.x-ctr.x,c.y+d.y-ctr.y,c.z+d.z-ctr.z).normalize();nm.setXYZ(j,o.x,o.y,o.z);
   const t=Math.max(0,Math.min(1,(d.y+1)/2*.8+(c.y-H)*.08)),h=(Math.sin(j*.7+ph)*.5+.5)*.25+.85;col.push((.03+.10*t)*h,(.07+.19*t)*h,(.02+.05*t)*h)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));blobs.push(g);
  // leaf cards around each tip, normals pointing out of the canopy (soft, bright edges like real foliage)
  for(let k=0;k<14;k++){const d=new THREE.Vector3(rnd()*2-1,rnd()*1.5-.35,rnd()*2-1).normalize(),sz=1.2+rnd()*.7,pl=new THREE.PlaneGeometry(sz,sz);
   pl.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rnd()*3.1,rnd()*3.1,rnd()*3.1)));const px=c.x+d.x*r*1.02,py=c.y+d.y*r*.85,pz=c.z+d.z*r*1.02;pl.translate(px,py,pz);
   const o=new THREE.Vector3(px-ctr.x,(py-ctr.y)*1.4+.6,pz-ctr.z).normalize(),n2=pl.getAttribute('normal');for(let j=0;j<n2.count;j++)n2.setXYZ(j,o.x,o.y,o.z);cards.push(pl)}});
 return{trunk:mergeG(trunk,['position','normal']),crown:mergeG(blobs,['position','normal','color']),cards:mergeG(cards,['position','normal','uv'])}}
function vcolT(g,c){g=g.toNonIndexed();const P=g.getAttribute('position'),a=[],cc=new THREE.Color(c);for(let i=0;i<P.count;i++){const k=.75+.08*(P.getY(i)-4);a.push(cc.r*k,cc.g*k,cc.b*k)}g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g}
{const VAR=[treeVariant(11),treeVariant(23),treeVariant(37)];seed=99;
 const trM=new THREE.MeshLambertMaterial({color:0x4e3b2c}),crM=new THREE.MeshLambertMaterial({vertexColors:true}),lfM=new THREE.MeshLambertMaterial({map:leafTex,alphaTest:.5,side:THREE.DoubleSide});
 if(PLATF){const k=TREES.filter(t=>!inPoly(t[0],t[1],PLATF)||t[2]===.8);TREES.length=0;TREES.push(...k)}
 if(TRANSFER){const k=TREES.filter(t=>![[0,0],[4,0],[-4,0],[0,4],[0,-4]].some(([a,b])=>inPoly(t[0]+a,t[1]+b,TRANSFER)));TREES.length=0;TREES.push(...k)}// nothing grows through the transfer centre deck
 const per=[[],[],[]];TREES.forEach((t,i)=>per[i%3].push([t[0],t[1],t[2]*(.8+rnd()*.4),rnd()*6.28,C(0xffffff).offsetHSL((rnd()-.5)*.04,(rnd()-.5)*.1,(rnd()-.5)*.1)]));
 const NEAR=QN==='high'?260:150,set=(t,i,m)=>{Q.setFromAxisAngle(UP,t[3]);M4.compose(V.set(t[0],0,t[1]),Q,SC.set(t[2],t[2],t[2]));m.setMatrixAt(i,M4)};
 VAR.forEach((v,k)=>{const L=per[k];if(!L.length)return;
  inst(v.trunk,trM,L,set,true,{r1:NEAR});inst(v.crown,crM,L,(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])},true,{r1:NEAR});if(QP.cards)inst(v.cards,lfM,L,(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])},false,{r1:Math.min(NEAR,180)})});
 const ft=new THREE.CylinderGeometry(.14,.28,4,5);ft.translate(0,2,0);const fb=[];[[0,5.4,0,2.2],[1.4,4.9,.5,1.6],[-1.2,5,-.6,1.6]].forEach(([x,y,z,r])=>{const g=new THREE.IcosahedronGeometry(r,0);g.scale(1,.85,1);g.translate(x,y,z);fb.push(vcolT(g,0x3f6a2c))});
 const far=[];per.forEach(L=>L.forEach(t=>far.push(t)));inst(ft,trM,far,set,false,{r0:NEAR});inst(mergeG(fb,['position','normal','color']),crM,far,(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])},false,{r0:NEAR})}
// lamps
// road markings
const dashG=new THREE.BoxGeometry(1,.04,1);
inst(dashG,new THREE.MeshLambertMaterial({color:0xffffff}),DASH,(d,i,m)=>{M4.compose(V.set(d[0],.13,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false,{r1:QN==='high'?500:280});
inst(dashG,new THREE.MeshLambertMaterial({color:0xeeeeee}),ZEBRA,(d,i,m)=>{M4.compose(V.set(d[0],.125,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4)},false,{r1:QN==='high'?500:280});
// parked scooters
const scG=new THREE.BoxGeometry(.6,1,1.75);scG.translate(0,.5,0);const SCC=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa];
inst(scG,new THREE.MeshLambertMaterial({color:0xffffff}),PARK,(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]+(rnd()-.5)*.3);M4.compose(V.set(p[0],.15,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick(SCC)))});
const busG=new THREE.BoxGeometry(2.5,3.3,11.5);busG.translate(0,1.65,0);inst(busG,new THREE.MeshLambertMaterial({color:0xffffff}),BUS,(b,i,m)=>{Q.setFromAxisAngle(UP,b[2]);M4.compose(V.set(b[0],0,b[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick([0x2e7d4f,0xf4f4f4,0x1f5fa8,0xe9a23b])))});
// white struts (tree columns)
const stG=new THREE.CylinderGeometry(1,1,1,10);
inst(stG,new THREE.MeshLambertMaterial({color:0xf6f6f4}),STRUT,(s,i,m)=>{const a=new THREE.Vector3(...s[0]),b=new THREE.Vector3(...s[1]),d=b.clone().sub(a),l=d.length();Q.setFromUnitVectors(UP,d.normalize());M4.compose(a.add(b).multiplyScalar(.5),Q,SC.set(s[2],l,s[2]));m.setMatrixAt(i,M4)});

// ---------- moving traffic ----------
const MOV=[];
RD.forEach(r=>{if(!CARROAD.has(r.t))return;const[cx,cz]=cen(r.p);if(Math.hypot(cx-150,cz)>1300)return;const L=segLen(r.p);if(L<40)return;const big=r.w>=14;
 const n=Math.max(1,Math.round(L/(r.w>=20?16:big?24:r.t==='tertiary'?40:90)));for(let i=0;i<n;i++){const d=r.o?1:rnd()<.5?1:-1,sc=rnd()<.45,path=d>0?r.p:(r.rev=r.rev||[...r.p].reverse());
  const cum=[0];for(let k=1;k<path.length;k++)cum.push(cum[k-1]+Math.hypot(path[k][0]-path[k-1][0],path[k][1]-path[k-1][1]));
  MOV.push({path,cum,L,s:rnd()*L,v:sc?8+rnd()*4:9+rnd()*6,off:r.o?(sc?r.w/2-1.2:(rnd()-.5)*r.w*.4):(sc?r.w/2-1.2:Math.max(1.6,r.w/4)),sc,big})}});
function movePos(m){let k=1;while(k<m.cum.length-1&&m.cum[k]<m.s)k++;const a=m.path[k-1],b=m.path[k],seg=(m.cum[k]-m.cum[k-1])||1,t=Math.min(1,(m.s-m.cum[k-1])/seg),dx=(b[0]-a[0])/seg,dz=(b[1]-a[1])/seg;
 V.set(a[0]+(b[0]-a[0])*t-dz*m.off,0,a[1]+(b[1]-a[1])*t+dx*m.off);Q.setFromAxisAngle(UP,Math.atan2(dx,dz))}
const cars=MOV.filter(m=>!m.sc),scs=MOV.filter(m=>m.sc);
// ---- vehicle geometry (local +z = forward) ----
function vcol(g,c){g=g.index?g.toNonIndexed():g;const n=g.getAttribute('position').count,a=[],cc=new THREE.Color(c);for(let i=0;i<n;i++)a.push(cc.r,cc.g,cc.b);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g}
function prof(pts,width,bev=.06){const sh=new THREE.Shape();sh.moveTo(pts[0][0],pts[0][1]);pts.slice(1).forEach(p=>sh.lineTo(p[0],p[1]));const g=new THREE.ExtrudeGeometry(sh,{depth:width-2*bev,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:1,curveSegments:2});g.translate(0,0,-(width-2*bev)/2);g.rotateY(-Math.PI/2);return g}
const bx=(w,h,d,x,y,z,c)=>{const g=new THREE.BoxGeometry(w,h,d);g.translate(x,y,z);return vcol(g,c)};
function wheels(xo,zf,zr,r,w=.24){const out=[];for(const x of[-xo,xo])for(const z of[zf,zr]){const g=new THREE.CylinderGeometry(r,r,w,16);g.rotateZ(Math.PI/2);g.translate(x,r,z);out.push(vcol(g,0x151515));const h=new THREE.CylinderGeometry(r*.55,r*.55,w+.02,12);h.rotateZ(Math.PI/2);h.translate(x,r,z);out.push(vcol(h,0x9aa0a6))}return out}
const LITE=0xfff3c4,TAIL=0xc81e1e,GLS=0x1b242c,VDK=0x202326;
// ---- vehicle geometry v2 (local +z = forward, y up, units = metres) ----
function lathe(prof,seg=12){return new THREE.LatheGeometry(prof.map(([r,y])=>new THREE.Vector2(r,y)),seg)}
function sideShape(pts,width,x0=0,c=null,bev=0){const g=prof(pts,width,bev);if(x0)g.translate(x0,0,0);return c===null?g:vcol(g,c)}
const VGLS=0x18222b,VCHR=0xb8bec4,VBLK=0x1b1d20,VPLT=0xf2f2ee;
function shadowBlob(w,l){const g=new THREE.PlaneGeometry(w,l);g.rotateX(-Math.PI/2);g.translate(0,.03,0);return vcol(g,0x2a2c2e)}
function carType(kind){const suv=kind==='suv',hl=suv?2.32:2.28,W=suv?1.86:1.78,yb=suv?.42:.3,r=suv?.37:.33;
 const P=suv?[[-2.32,.42],[2.32,.42],[2.4,.62],[2.38,.9],[2.2,1.04],[1.45,1.12],[.95,1.76],[-1.9,1.82],[-2.3,1.62],[-2.4,1.1],[-2.42,.6]]
  :[[-2.28,.3],[2.28,.3],[2.36,.5],[2.34,.74],[2.15,.88],[1.1,1.0],[.45,1.44],[-.95,1.48],[-1.62,1.08],[-2.25,1.0],[-2.36,.78],[-2.38,.45]];
 const parts=[prof(P,W,.09)];
 // door pillars & roof rails share the paint colour, so they live in the body
 if(suv){for(const z of[.05,-.95]){const g=new THREE.BoxGeometry(W+.04,.6,.12);g.translate(0,1.42,z);parts.push(g)}}else{const g=new THREE.BoxGeometry(W+.04,.42,.12);g.translate(0,1.2,-.25);parts.push(g)}
 for(const s of[-1,1]){const m=new THREE.BoxGeometry(.18,.12,.24);m.translate(s*(W/2+.07),suv?1.12:.98,suv?1.2:.95);parts.push(m)}
 const body=mergeG(parts.map(g=>vcol(g,0xffffff)),['position','normal','color']);
 const G=suv?[[1.42,1.14],[.95,1.7],[-1.85,1.76],[-2.24,1.58],[-2.25,1.14]]:[[1.08,1.02],[.46,1.4],[-.93,1.44],[-1.56,1.1]];
 const det=[sideShape(G,W+.03,0,VGLS),...wheels(W/2-.06,1.42,-1.42,r,.26),shadowBlob(W+.3,4.9)];
 det.push(bx(W-.1,.24,.12,0,yb+.22,hl+.06,VBLK),bx(W-.1,.24,.12,0,yb+.22,-hl-.08,VBLK),bx(.9,.18,.04,0,yb+.5,hl+.1,0x2b2f33),bx(.52,.14,.03,0,yb+.2,-hl-.15,VPLT),bx(.52,.14,.03,0,yb+.2,hl+.13,VPLT));
 for(const s of[-1,1]){det.push(bx(.42,.13,.06,s*(W/2-.32),yb+.55,hl+.06,LITE),bx(.38,.16,.06,s*(W/2-.3),yb+.62,-hl-.09,TAIL),bx(.04,.04,.18,s*(W/2+.02),yb+.62,.25,VCHR),bx(.04,.04,.18,s*(W/2+.02),yb+.62,-.85,VCHR))}
 if(kind==='taxi')det.push(bx(.62,.22,.3,0,1.6,-.3,0xffffff),bx(.64,.08,.32,0,1.52,-.3,0x1d4f9c),bx(.03,.25,1.4,W/2+.02,.85,-.3,0x222222));
 return{body,det:mergeG(det,['position','normal','color'])}}
function busType(){// intercity coach (國道客運 style): rounded body, big raked windscreen, window band with pillars, "rabbit-ear" mirrors, luggage bays, LED destination board
 const P=[[-5.9,.42],[-5.98,.8],[-5.98,2.95],[-5.9,3.28],[-5.65,3.45],[5.2,3.45],[5.6,3.38],[5.85,3.15],[5.97,2.7],[6.02,1.9],[6.02,1.0],[5.97,.62],[5.82,.42]];
 const sh=new THREE.Shape();sh.moveTo(...P[0]);P.slice(1).forEach(p=>sh.lineTo(...p));const bg=new THREE.ExtrudeGeometry(sh,{depth:2.5-.24,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,bevelSegments:3,curveSegments:4});bg.translate(0,0,-(2.5-.24)/2);bg.rotateY(-Math.PI/2);const body=vcol(bg,0xffffff);
 const det=[],B=(w,h,d,x,y,z,c)=>det.push(bx(w,h,d,x,y,z,c)),cyl=(r,h,x,y,z,c,seg=20,rz=true)=>{const g=new THREE.CylinderGeometry(r,r,h,seg);if(rz)g.rotateZ(Math.PI/2);g.translate(x,y,z);det.push(vcol(g,c))};
 for(const sd of[-1,1]){const x=sd*1.27;
  B(.05,1.22,10.2,x,2.42,-.35,VGLS);// side window band
  for(let z=-5.2;z<=4.4;z+=1.35)B(.06,1.22,.09,x,2.42,z,0x2a2f35);// window pillars
  B(.055,.1,10.6,x,1.76,-.2,VCHR);B(.055,.05,10.6,x,3.08,-.2,0x2a2f35);// chrome sill, rain gutter
  for(const z of[-3.6,-1.9,-.2,1.5])B(.05,.68,1.55,x,.98,z,0xdadcdf);// luggage bay doors (lighter panels)
  for(const z of[-4.4,-2.75,-1.05,.65,2.35])B(.052,.68,.03,x,.98,z,0x3b3f44);
  for(const z of[4.15,-3.95]){B(.08,.62,1.5,x*1.005,.62,z,0x121416);cyl(.52,.32,sd*1.12,.52,z,0x141414,24);cyl(.34,.34,sd*1.12,.52,z,0xb8bec4,16);cyl(.1,.36,sd*1.12,.52,z,0x555b60,10)}// arches, tyres, rims, hubs
  B(.08,.35,9.6,x*1.01,.52,-.1,0x2a2d31);// skirt
  // rabbit-ear mirror: arm forward and down, mirror head in front of the windscreen pillar
  B(.06,.06,.7,sd*1.2,3.05,6.15,0x1b1d20);B(.06,.5,.06,sd*1.22,2.8,6.48,0x1b1d20);B(.12,.62,.32,sd*1.2,2.45,6.5,0x1b1d20)}
 B(2.36,1.85,.05,0,2.18,6.04,VGLS);B(2.4,.08,.07,0,1.24,6.05,0x2a2f35);// windscreen + lower frame
 B(2.0,.32,.06,0,3.15,5.92,0x0b0b0b);B(1.7,.16,.07,0,3.15,5.95,0xff9a1f);// LED destination board
 B(1.0,2.45,.05,1.28,1.62,4.75,0x1e2a33);// front door (right side)
 B(2.46,.42,.12,0,.62,6.0,0x2a2d31);B(.42,.16,.06,-.88,.92,6.05,LITE);B(.42,.16,.06,.88,.92,6.05,LITE);B(.42,.08,.06,-.88,.78,6.05,0xffb347);B(.42,.08,.06,.88,.78,6.05,0xffb347);B(.52,.14,.05,0,.6,6.08,0xf2f2ee);// bumper, lamps, plate
 B(2.3,.55,.06,0,2.65,-6.04,0x2a2f35);B(.28,.5,.06,-1.0,1.25,-6.04,TAIL);B(.28,.5,.06,1.0,1.25,-6.04,TAIL);B(2.46,.4,.12,0,.6,-6.0,0x2a2d31);B(.52,.14,.05,0,.95,-6.08,0xf2f2ee);// rear window, tail lamps, bumper, plate
 B(1.6,.32,3.2,0,3.62,-1.4,0xd8dcdf);B(1.4,.05,2.9,0,3.79,-1.4,0xc4c8cc);// roof A/C pod
 det.push(shadowBlob(2.9,12.2));return{body,det:mergeG(det,['position','normal','color'])}}
function truckType(){const cab=vcol(prof([[1.0,.42],[2.55,.42],[2.62,.8],[2.55,1.9],[2.15,2.5],[1.0,2.52]],1.9,.08),0xffffff);
 const det=[sideShape([[2.12,1.92],[2.5,1.86],[2.2,2.42],[1.95,2.44]],1.93,0,VGLS),bx(1.95,2.3,3.4,0,1.75,-.85,0xe9e9e4),bx(1.98,.12,3.45,0,.62,-.85,0x3b3f44),...wheels(.86,1.9,-1.75,.38,.28),shadowBlob(2.2,5.4),bx(1.8,.22,.1,0,.6,2.64,VBLK),bx(.36,.14,.06,-.68,.95,2.63,LITE),bx(.36,.14,.06,.68,.95,2.63,LITE),bx(.3,.18,.06,-.75,.85,-2.58,TAIL),bx(.3,.18,.06,.75,.85,-2.58,TAIL)];
 return{body:cab,det:mergeG(det,['position','normal','color'])}}
function scootType(){// step-through scooter: rear shell, floorboard, front apron, fork, bars
 const shell=prof([[-.92,.38],[-.25,.36],[-.12,.55],[-.12,.72],[-.35,.86],[-.95,.86],[-1.0,.62]],.46,.06),apron=prof([[.36,.36],[.62,.42],[.7,.62],[.66,1.12],[.54,1.16],[.44,.7],[.36,.46]],.44,.05),floor=new THREE.BoxGeometry(.34,.06,.55);floor.translate(0,.36,.1);
 const body=mergeG([vcol(shell,0xffffff),vcol(apron,0xffffff),vcol(floor,0xdddddd)],['position','normal','color']);
 const fork=new THREE.CylinderGeometry(.03,.03,.6,6);fork.rotateX(-.35);fork.translate(0,.5,.64);const tw=[];for(const z of[.66,-.62]){const t=new THREE.TorusGeometry(.2,.07,6,14);t.rotateY(Math.PI/2);t.translate(0,.25,z);tw.push(vcol(t,0x141414));const h=new THREE.CylinderGeometry(.13,.13,.1,10);h.rotateZ(Math.PI/2);h.translate(0,.25,z);tw.push(vcol(h,0xa8adb2))}
 const det=[...tw,vcol(fork,0x8e9398),bx(.4,.12,.62,0,.92,-.55,0x1a1a1a),bx(.66,.05,.05,0,1.2,.56,0x2a2a2a),bx(.16,.11,.05,0,1.04,.72,LITE),bx(.3,.06,.28,0,.88,-1.02,0x5c6166),bx(.16,.08,.04,0,.72,-1.03,TAIL),bx(.2,.12,.02,0,.55,-1.03,VPLT),shadowBlob(.6,1.9)];
 for(const s of[-1,1]){det.push(bx(.02,.25,.02,s*.27,1.32,.52,0x222222),bx(.1,.06,.02,s*.29,1.45,.52,0x333333))}
 return{body,det:mergeG(det,['position','normal','color'])}}
function riderParts(){const sk=0xd8a882,pn=0x2a2d33;const base=[];
 for(const s of[-1,1]){const th=new THREE.CylinderGeometry(.085,.075,.48,8);th.rotateX(1.25);th.translate(s*.12,.86,-.05);base.push(vcol(th,pn));const sh=new THREE.CylinderGeometry(.07,.055,.44,8);sh.rotateX(-.25);sh.translate(s*.12,.6,.2);base.push(vcol(sh,pn));base.push(bx(.11,.08,.25,s*.12,.42,.26,0x111111))}
 const hd=new THREE.SphereGeometry(.12,12,10);hd.scale(1,1.1,1);hd.translate(0,1.66,-.1);base.push(vcol(hd,sk));const nk=new THREE.CylinderGeometry(.05,.055,.12,8);nk.translate(0,1.52,-.12);base.push(vcol(nk,sk));
 const tor=lathe([[.001,.88],[.15,.9],[.165,1.0],[.145,1.12],[.17,1.3],[.19,1.42],[.1,1.5],[.04,1.52]],10);tor.scale(1,1,.65);tor.rotateX(.15);tor.translate(0,.02,-.2);const arms=[];
 for(const s of[-1,1]){const a=new THREE.CylinderGeometry(.055,.045,.6,8);a.rotateX(-1.05);a.translate(s*.23,1.24,.12);arms.push(vcol(a,0xffffff));const hnd=new THREE.SphereGeometry(.05,8,6);hnd.translate(s*.26,1.14,.4);base.push(vcol(hnd,sk))}
 const helmet=new THREE.SphereGeometry(.155,14,10,0,Math.PI*2,0,Math.PI*.58);helmet.scale(1,1.02,1.12);helmet.translate(0,1.68,-.1);
 const visor=bx(.24,.07,.03,0,1.66,.02,0x101418);base.push(visor);
 return{base:mergeG(base,['position','normal','color']),torso:mergeG([vcol(tor,0xffffff),...arms],['position','normal','color']),helmet}}
// ---- street lamp v2: base, tapered pole, curved arm, flat LED head (arm toward +z) ----
const LAMPG=(()=>{const base=bx(.36,.5,.36,0,.25,0,0x6f777e),pole=vcol((()=>{const g=new THREE.CylinderGeometry(.075,.13,8.2,10);g.translate(0,4.35,0);return g})(),0x80888f);
 const arm=vcol(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,8.2,0),new THREE.Vector3(0,9.1,.4),new THREE.Vector3(0,8.95,1.9)),10,.055,6),0x80888f);
 const head=bx(.34,.12,.85,0,8.92,2.15,0x6f777e),lens=bx(.28,.02,.7,0,8.85,2.15,0xfff4d6);return mergeG([base,pole,arm,head,lens],['position','normal','color'])})();
// ---- assign types & build instanced meshes ----
const CC=[0xf5f5f5,0xc0c0c0,0x1c1c1c,0x8b0000,0x1e3a8a,0x9e9e9e,0x2f4f4f,0x6b7a8f];
cars.forEach(c=>{const r=rnd();c.type=c.big&&r<.12?'bus':r<.2?'truck':r<.36?'taxi':r<.6?'suv':'sedan'});
const VT={sedan:carType('sedan'),suv:carType('suv'),taxi:carType('taxi'),bus:busType(),truck:truckType()},vmBody=new THREE.MeshPhongMaterial({color:0xffffff,shininess:80,specular:0x666666}),vmDet=QN==='low'?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.25});
const FLEET=Object.entries(VT).map(([k,t])=>{const list=cars.filter(c=>c.type===k);if(!list.length)return null;const b=new THREE.InstancedMesh(t.body,vmBody,list.length),d=new THREE.InstancedMesh(t.det,vmDet,list.length);
 list.forEach((c,i)=>{c.type=k;c.col=C(k==='taxi'?0xf5c518:k==='bus'?pick([0x2e8b57,0xf4f4f4,0x1f5fa8]):pick(CC));b.setColorAt(i,c.col)});[b,d].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});return{list,act:list,meshes:[b,d],cols:[[b,'col']]}}).filter(Boolean);
const ST=scootType(),RP=riderParts(),SCC2=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa,0xf48fb1];
const scB=new THREE.InstancedMesh(ST.body,vmBody,scs.length),scD=new THREE.InstancedMesh(ST.det,vmDet,scs.length),rB=new THREE.InstancedMesh(RP.base,vmDet,scs.length),rT=new THREE.InstancedMesh(RP.torso,new THREE.MeshLambertMaterial({vertexColors:true}),scs.length),rH=new THREE.InstancedMesh(RP.helmet,new THREE.MeshPhongMaterial({color:0xffffff,shininess:90}),scs.length);
scs.forEach((c,i)=>{c.col=C(pick(SCC2));c.shirt=C(pick([0xffffff,0x263238,0x1e88e5,0xe53935,0x8d6e63,0x43a047]));c.helm=C(pick([0xffffff,0xfdd835,0xe53935,0x212121,0x1e88e5,0xf48fb1]));scB.setColorAt(i,c.col);rT.setColorAt(i,c.shirt);rH.setColorAt(i,c.helm)});
const SCF={list:scs,act:scs,meshes:[scB,scD,rB,rT,rH],cols:[[scB,'col'],[rT,'shirt'],[rH,'helm']]};
[scB,scD,rB,rT,rH].forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
// parked scooters use the same model
{const pb=new THREE.InstancedMesh(ST.body,vmBody,PARK.length),pd=new THREE.InstancedMesh(ST.det,vmDet,PARK.length);PARK.forEach(p=>{p[3]=p[2]+(rnd()-.5)*.3;p[4]=C(pick(SCC2))});const pset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],.16,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);if(m===pb)m.setColorAt(i,p[4])};PARK.forEach((p,i)=>{pset(p,i,pb);pset(p,i,pd)});[pb,pd].forEach(m=>{m.castShadow=true;S.add(m)});WIN.push({m:pb,list:PARK,set:pset,r0:0,r1:QN==='high'?400:200},{m:pd,list:PARK,set:pset,r0:0,r1:QN==='high'?400:200})}
{const mt=ctex(128,128,(k)=>{k.fillStyle='#3c3b39';k.fillRect(0,0,128,128);k.fillStyle='#5a5853';k.beginPath();k.arc(64,64,60,0,6.29);k.fill();k.strokeStyle='#2a2928';k.lineWidth=3;for(let i=20;i<110;i+=12){k.beginPath();k.moveTo(i,10);k.lineTo(i,118);k.stroke();k.beginPath();k.moveTo(10,i);k.lineTo(118,i);k.stroke()}k.lineWidth=5;k.beginPath();k.arc(64,64,58,0,6.29);k.stroke()});
 const mg=new THREE.CircleGeometry(.36,18);mg.rotateX(-Math.PI/2);inst(mg,new THREE.MeshStandardMaterial({map:mt,metalness:.7,roughness:.45,polygonOffset:true,polygonOffsetFactor:-2}),MANH,(p,i,m)=>{M4.makeTranslation(p[0],.1,p[1]);m.setMatrixAt(i,M4)},false,{r1:QN==='low'?90:160})}
// parked cars, rooftop water tanks and wall-mounted air-conditioner units
{const kinds=['sedan','sedan','suv','sedan','taxi'],CC=[0xf2f2f2,0x1d1d1f,0x9aa0a6,0xc62828,0x1565c0,0x8d6e63,0xe0e0e0,0x37474f];PCAR.forEach(p=>{p[3]=p[3]||pick(kinds);p[4]=C(p[3]==='taxi'?0xfdd835:pick(CC))});
 for(const kd of['sedan','suv','taxi']){const L=PCAR.filter(p=>p[3]===kd);if(!L.length)continue;const set=(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]);M4.compose(V.set(p[0],.06,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);if(m.material===vmBody)m.setColorAt(i,p[4])};
  const r1=QN==='high'?420:QN==='mid'?260:170;inst(VT[kd].body,vmBody,L,set,QP.sh>0,{r1});inst(VT[kd].det,vmDet,L,set,false,{r1})}}
{const tg=new THREE.CylinderGeometry(.62,.62,1.5,12);tg.translate(0,1.25,0);const sg=new THREE.BoxGeometry(1.4,.5,1.4);sg.translate(0,.25,0);
 const tm=new THREE.MeshPhongMaterial({color:0xffffff,shininess:90,specular:0x888888});
 const set=(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4);if(m.geometry===tg)m.setColorAt(i,C(p[3]?0x2f6fb0:0xd6dade))};
 inst(tg,tm,WTANK,set,QP.sh>0,{r1:QN==='low'?300:600});inst(sg,new THREE.MeshLambertMaterial({color:0x6d6f72}),WTANK,set,false,{r1:QN==='low'?300:600});
 const ag=new THREE.BoxGeometry(.85,.6,.32);ag.translate(0,.3,.16);const fan=new THREE.CircleGeometry(.21,10);fan.translate(.12,.3,.33);
 const acM=new THREE.MeshLambertMaterial({color:0xe9e7e1}),fanM=new THREE.MeshBasicMaterial({color:0x3a3d40});
 const aset=(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],p[2],p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)};
 const r1=QN==='high'?260:QN==='mid'?170:110;inst(ag,acM,ACU,aset,false,{r1});inst(fan,fanM,ACU,aset,false,{r1})}
// traffic LOD: full models (with shadows) only near the camera; farther cars are 12-triangle boxes without shadows; farther scooters are not drawn
const LODR={high:[260,200],mid:[170,130],low:[120,90]}[QN];
const FARC=(()=>{const g=new THREE.BoxGeometry(1.9,1.45,4.4);g.translate(0,.78,0);const m=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial(),Math.max(1,cars.length));m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;S.add(m);return m})();
function moveTraffic(dt){const t=performance.now()/1000,grp=new Map();
 [...FLEET,SCF].forEach(f=>[f.act,f.far||[]].forEach(L=>L.forEach(m=>{const k=m.path;let g=grp.get(k);if(!g)grp.set(k,g=[]);g.push(m)})));
 grp.forEach(g=>{g.sort((a,b)=>b.s-a.s);let lc=null,ls=null;g.forEach(m=>{const ah=m.sc?ls:lc;m.lim=ah&&ah.s>m.s?ah.s-m.s-(m.sc?2.6:7.5):1e9;if(m.sc)ls=m;else lc=m})});
 const step=m=>{let tv=m.v;for(const st of m.stops){const d=st.s-m.s;if(d<-.5)continue;if(d<55){const c=sigState(st.j,st.g,t);if(c==='R'||(c==='Y'&&d>9))tv=Math.min(tv,Math.max(0,d-.3)*.7)}break}
  tv=Math.min(tv,Math.max(0,m.lim)*.9);m.cv+=(tv-m.cv)*Math.min(1,dt*(tv<m.cv?3.5:1.1));m.s+=m.cv*dt;if(m.s>m.L)m.s-=m.L;movePos(m)};
 [...FLEET,SCF].forEach(f=>{f.act.forEach((m,i)=>{step(m);M4.compose(V,Q,SC.set(1,1,1));f.meshes.forEach(ms=>ms.setMatrixAt(i,M4))});f.meshes.forEach(m=>{m.count=f.act.length;m.instanceMatrix.needsUpdate=true})});
 let n=0;FLEET.forEach(f=>(f.far||[]).forEach(m=>{step(m);M4.compose(V,Q,SC.set(1,1,m.type==='bus'?2.6:1));FARC.setMatrixAt(n,M4);FARC.setColorAt(n,m.col);n++}));FARC.count=n;FARC.instanceMatrix.needsUpdate=true;if(FARC.instanceColor)FARC.instanceColor.needsUpdate=true}
function trafficWindow(fx,fz,Rr){[...FLEET,SCF].forEach(f=>{const nr=f===SCF?LODR[1]:LODR[0];f.act=[];f.far=[];f.list.forEach(m=>{movePos(m);const d=Math.max(Math.abs(V.x-fx),Math.abs(V.z-fz));if(d<nr)f.act.push(m);else if(d<Rr&&f!==SCF)f.far.push(m)});f.act.forEach((m,i)=>f.cols.forEach(([ms,k])=>ms.setColorAt(i,m[k])));f.cols.forEach(([ms])=>{if(ms.instanceColor)ms.instanceColor.needsUpdate=true})})}
// trains
// ---- street dressing instances (zones/station.js) ----
{const lm=new THREE.MeshLambertMaterial({vertexColors:true}),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.15});
 const put=(geo,mat,list,f,shadow=true)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{f(p);m.setMatrixAt(i,M4)});m.castShadow=shadow;m.receiveShadow=true;S.add(m);return m};
 const at=(x,z,ry=0,sx=1,sy=1,sz=1)=>M4.compose(V.set(x,0,z),Q.setFromAxisAngle(UP,ry),SC.set(sx,sy,sz));
 const cyl=(r0,r1,h,y,c,n=10)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n);g.translate(0,y,0);return vcol(g,c)};
 // 護欄柱: dark steel with a reflective band
 put(mergeG([cyl(.1,.12,.9,.45,0x34383c),cyl(.105,.105,.08,.74,0xe8e8e8),cyl(.06,.1,.06,.93,0x34383c)],['position','normal','color']),pm,ZB.bollard,p=>at(p[0],p[1]));
 // 長椅: wooden slats on steel legs
 put(mergeG([bx(1.8,.07,.46,0,.46,0,0x9c6b3f),bx(1.8,.36,.05,0,.72,-.22,0x9c6b3f),bx(.07,.46,.42,-.75,.23,0,0x3a3f44),bx(.07,.46,.42,.75,.23,0,0x3a3f44),bx(.07,.4,.05,-.75,.7,-.22,0x3a3f44),bx(.07,.4,.05,.75,.7,-.22,0x3a3f44)],['position','normal','color']),pm,ZB.bench,p=>at(p[0],p[1],p[2]));
 // 花台: concrete box with clipped shrubs
 const shrub=(x)=>{const g=new THREE.IcosahedronGeometry(.42,1);g.scale(1,.7,1);g.translate(x,.78,0);return vcol(g,0x4f7a3a)};
 put(mergeG([bx(2.4,.55,1.2,0,.275,0,0xb9b4aa),bx(2.2,.04,1.0,0,.56,0,0x4a3a2c),shrub(-.7),shrub(0),shrub(.7)],['position','normal','color']),pm,ZB.planter,p=>at(p[0],p[1],p[2]));
 // 樹穴座椅: round granite seat around the street tree
 put(mergeG([cyl(1.4,1.45,.45,.225,0xa9a49b,28),cyl(1.0,1.0,.02,.46,0x5a4632,20)],['position','normal','color']),pm,ZB.pit,p=>at(p[0],p[1]));
 // YouBike 2.0: dock posts + bikes (yellow step-through frame, white fenders, basket)
 put(mergeG([bx(.14,.95,.14,0,.475,0,0x9aa3aa),bx(.22,.3,.12,0,.95,0,0xf39c12),bx(.16,.12,.02,0,.98,.065,0x1c1f22)],['position','normal','color']),pm,ZB.dock,p=>at(p[0],p[1],p[2]));
 {const wh=z=>{const g=new THREE.TorusGeometry(.32,.035,6,18);g.rotateY(Math.PI/2);g.translate(0,.35,z);return vcol(g,0x1b1b1b)},Y=0xf2b705;
  put(mergeG([wh(-.52),wh(.52),bx(.05,.05,.7,0,.38,0,Y),bx(.05,.5,.05,0,.62,-.22,Y),bx(.05,.55,.06,0,.66,.4,Y),bx(.05,.05,.5,0,.6,.16,Y),bx(.15,.05,.26,0,.9,-.24,0x222222),bx(.56,.04,.04,0,.98,.38,0x333333),bx(.36,.24,.3,0,.86,.62,0xf4f4f4),bx(.1,.04,.5,0,.7,-.5,0xf4f4f4),bx(.1,.04,.4,0,.7,.55,0xf4f4f4)],['position','normal','color']),pm,ZB.bike,p=>at(p[0],p[1],p[2]))}
 // 島式月台: raised granite islands with yellow safety edges
 put(mergeG([bx(1,.18,1,0,.09,0,0xc4c0b8),bx(.06,.005,1,-.44,.182,0,0xf2c230),bx(.06,.005,1,.44,.182,0,0xf2c230)],['position','normal','color']),pm,ZB.island,p=>at(p[0],p[1],p[2],p[3],1,p[4]));
 // parked coaches / city buses at the bays (same model as moving buses)
 if(ZB.bus.length){const bb=new THREE.InstancedMesh(VT.bus.body,vmBody,ZB.bus.length),bd=new THREE.InstancedMesh(VT.bus.det,vmDet,ZB.bus.length),BC=[0x2e8b57,0xf4f4f4,0x1f5fa8,0xe9a23b,0xc62828];
  ZB.bus.forEach((p,i)=>{at(p[0],p[1],p[2]);bb.setMatrixAt(i,M4);bd.setMatrixAt(i,M4);bb.setColorAt(i,C(BC[Math.floor(zr()*BC.length)]))});[bb,bd].forEach(m=>{m.castShadow=true;m.receiveShadow=true;S.add(m)})}
}
// ---- street lamps v2 ----
inst(LAMPG,new THREE.MeshLambertMaterial({vertexColors:true}),LAMPS,(l,i,m)=>{Q.setFromAxisAngle(UP,l[2]);M4.compose(V.set(l[0],0,l[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},true,{r1:QN==='high'?700:350});
LAMPS.forEach(l=>{if(Math.hypot(l[0],l[1])<1400)col(l[0]-.2,l[0]+.2,l[1]-.2,l[1]+.2,0,8)});
// ---- traffic signals at junctions of major streets (Taiwan style: horizontal red-yellow-green on a mast arm) ----
const SIGJ=[],SIGH=[],SIGP=[];const CYC=34;
function sigState(j,g,t){const tt=((t+j.sig.off)%CYC+CYC)%CYC;if(g===0)return tt<13?'G':tt<16?'Y':'R';return tt<17?'R':tt<30?'G':tt<33?'Y':'R'}
const sigGroup=(j,ux,uz)=>Math.abs(Math.cos(Math.atan2(ux,uz)-j.sig.axis))>.7?0:1;
JN.forEach(j=>{if(j.n<3||!j.ways.some(r=>MAJOR.has(r.t))||inHand(j.p[0],j.p[1])||Math.hypot(j.p[0]-150,j.p[1])>1300)return;
 const wide=j.ways.reduce((a,b)=>b.w>a.w?b:a),wi=wide.p.findIndex(p=>jk(p)===jk(j.p)),q=wide.p[wi+1]||wide.p[wi-1];j.sig={off:rnd()*CYC,axis:Math.atan2(q[0]-j.p[0],q[1]-j.p[1])};SIGJ.push(j);
 const R=j.w/2+2.5;j.ways.forEach(r=>{if(r.w<6.5)return;const i=r.p.findIndex(p=>jk(p)===jk(j.p));for(const k of[i-1,i+1]){const p=r.p[k];if(!p)continue;if(r.o&&k===i+1)continue;const L=Math.hypot(j.p[0]-p[0],j.p[1]-p[1]);if(L<R+5)continue;
  const ux=(j.p[0]-p[0])/L,uz=(j.p[1]-p[1])/L,nx=-uz,nz=ux,hw=r.w/2,g=sigGroup(j,ux,uz);
  const px=j.p[0]-ux*(R+3.6)+nx*(hw+1.1),pz=j.p[1]-uz*(R+3.6)+nz*(hw+1.1),La=Math.min(r.o?r.w*.55:hw*.85,7.5),hx=px-nx*La,hz=pz-nz*La;
  SIGH.push({j,g,pole:[px,pz],arm:[Math.atan2(-nx,-nz),La],head:[hx,hz,Math.atan2(-ux,-uz)],st:''});
  SIGP.push({j,g:1-g,pos:[px-nx*.2,pz-nz*.2],face:Math.atan2(-nx,-nz),st:''});col(px-.2,px+.2,pz-.2,pz+.2,0,7)}})});
{const poleG2=mergeG([bx(.3,.4,.3,0,.2,0,0x5d646b),vcol((()=>{const g=new THREE.CylinderGeometry(.1,.13,6.8,10);g.translate(0,3.4,0);return g})(),0x6d757c)],['position','normal','color']);
 const armG=bx(.12,.12,1,0,6.45,.5,0x6d757c),houseG=mergeG([bx(1.32,.44,.3,0,0,0,0x1c1e21),bx(1.4,.06,.3,0,.25,.05,0x1c1e21),...[-.42,0,.42].map(x=>bx(.3,.05,.2,x,.2,.22,0x111111))],['position','normal','color']);
 const lampG=new THREE.CircleGeometry(.13,16),pedG=mergeG([bx(.3,.62,.24,0,0,0,0x2a2d31)],['position','normal','color']),pedL=new THREE.PlaneGeometry(.2,.2);
 const vm=new THREE.MeshLambertMaterial({vertexColors:true}),pole=SIGH.map(h=>h.pole);
 inst(poleG2,vm,pole,(p,i,m)=>{M4.compose(V.set(p[0],0,p[1]),Q.identity(),SC.set(1,1,1));m.setMatrixAt(i,M4)},true,{r1:600});
 const ARM=new THREE.InstancedMesh(armG,vm,Math.max(1,SIGH.length)),HOU=new THREE.InstancedMesh(houseG,vm,Math.max(1,SIGH.length));
 SIGH.forEach((h,i)=>{Q.setFromAxisAngle(UP,h.arm[0]);M4.compose(V.set(h.pole[0],0,h.pole[1]),Q,SC.set(1,1,h.arm[1]));ARM.setMatrixAt(i,M4);Q.setFromAxisAngle(UP,h.head[2]);M4.compose(V.set(h.head[0],6.2,h.head[1]),Q,SC.set(1,1,1));HOU.setMatrixAt(i,M4)});
 [ARM,HOU].forEach(m=>{m.castShadow=true;S.add(m)});
 window.SIGL=['R','Y','G'].map((c,ci)=>{const m=new THREE.InstancedMesh(lampG,new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(1,SIGH.length));const lx=[-.42,0,.42][ci];
  SIGH.forEach((h,i)=>{Q.setFromAxisAngle(UP,h.head[2]);const ox=Math.cos(h.head[2])*lx,oz=-Math.sin(h.head[2])*lx;M4.compose(V.set(h.head[0]+ox+Math.sin(h.head[2])*.16,6.2,h.head[1]+oz+Math.cos(h.head[2])*.16),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(0x222222))});S.add(m);return m});
 const PED=new THREE.InstancedMesh(pedG,vm,Math.max(1,SIGP.length));SIGP.forEach((p,i)=>{Q.setFromAxisAngle(UP,p.face);M4.compose(V.set(p.pos[0],2.7,p.pos[1]),Q,SC.set(1,1,1));PED.setMatrixAt(i,M4)});S.add(PED);
 window.PEDL=[0,1].map(k=>{const m=new THREE.InstancedMesh(pedL,new THREE.MeshBasicMaterial({color:0xffffff}),Math.max(1,SIGP.length));SIGP.forEach((p,i)=>{Q.setFromAxisAngle(UP,p.face);M4.compose(V.set(p.pos[0]+Math.sin(p.face)*.13,2.85-k*.3,p.pos[1]+Math.cos(p.face)*.13),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(0x222222))});S.add(m);return m})}
const LAMPCOL={R:[C(0xff2a1a),C(0x3a2a10),C(0x10301a)],Y:[C(0x3a1210),C(0xffb21a),C(0x10301a)],G:[C(0x3a1210),C(0x3a2a10),C(0x22ff66)]};
function updateSignals(t){let ch=false;SIGH.forEach((h,i)=>{const s=sigState(h.j,h.g,t);if(s===h.st)return;h.st=s;ch=true;SIGL.forEach((m,k)=>m.setColorAt(i,LAMPCOL[s][k]))});
 if(ch)SIGL.forEach(m=>m.instanceColor.needsUpdate=true);let cp=false;SIGP.forEach((p,i)=>{const s=sigState(p.j,p.g,t)==='G'?'G':'R';if(s===p.st)return;p.st=s;cp=true;PEDL[0].setColorAt(i,s==='R'?C(0xff3322):C(0x331111));PEDL[1].setColorAt(i,s==='G'?C(0x33ff77):C(0x113311))});if(cp)PEDL.forEach(m=>m.instanceColor.needsUpdate=true)}
// stop points along each vehicle path
MOV.forEach(m=>{m.stops=[];m.cv=m.v;for(let k=1;k<m.path.length;k++){const j=JN.get(jk(m.path[k]));if(!j||!j.sig)continue;const a=m.path[k-1],b=m.path[k],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;m.stops.push({s:m.cum[k]-(j.w/2+2.5+4.2),j,g:sigGroup(j,(b[0]-a[0])/L,(b[1]-a[1])/L)})}});
// ---- train v2: rounded body, side panels, cab noses, bogies, pantographs, gangways ----
T.train=ctex(1024,256,(k)=>{k.fillStyle='#f3f4f5';k.fillRect(0,0,1024,256);k.fillStyle='#d9dde0';k.fillRect(0,0,1024,14);
 for(let i=0;i<9;i++){const x=24+i*112;if(i===2||i===6)continue;k.fillStyle='#1d2833';k.beginPath();k.roundRect?k.roundRect(x,58,92,70,10):k.rect(x,58,92,70);k.fill();k.fillStyle='rgba(255,255,255,.18)';k.fillRect(x+8,62,20,62)}
 for(const x of[248,700]){k.fillStyle='#c4cacf';k.fillRect(x,40,70,200);k.strokeStyle='#8a9399';k.lineWidth=3;k.strokeRect(x,40,70,200);k.beginPath();k.moveTo(x+35,40);k.lineTo(x+35,240);k.stroke();k.fillStyle='#1d2833';k.fillRect(x+8,62,20,70);k.fillRect(x+42,62,20,70)}
 k.fillStyle='#1d4f9c';k.fillRect(0,150,1024,26);k.fillStyle='#f2b705';k.fillRect(0,180,1024,7);k.fillStyle='#9aa1a7';k.fillRect(0,236,1024,20)});
const trBodyM=new THREE.MeshPhongMaterial({color:0xf0f1f2,shininess:60}),trPanelM=new THREE.MeshLambertMaterial({map:T.train}),trDetM=new THREE.MeshLambertMaterial({vertexColors:true});
const TRAING=(()=>{const Lc=20,sec=new THREE.Shape();[[-1.52,.35],[1.52,.35],[1.56,2.95],[1.38,3.48],[.65,3.76],[-.65,3.76],[-1.38,3.48],[-1.56,2.95]].forEach(([z,y],i)=>sec[i?'lineTo':'moveTo'](z,y));
 const mid=new THREE.ExtrudeGeometry(sec,{depth:Lc,bevelEnabled:false});mid.translate(0,0,-Lc/2);mid.rotateY(Math.PI/2);
 const shortB=new THREE.ExtrudeGeometry(sec,{depth:Lc-2.6,bevelEnabled:false});shortB.translate(0,0,-(Lc-2.6)/2-1.3);shortB.rotateY(Math.PI/2);
 const nose=prof([[0,.35],[2.3,.35],[2.62,.85],[2.62,1.65],[2.2,3.15],[1.6,3.62],[0,3.76]],3.1,.08);nose.rotateY(Math.PI/2);nose.translate(Lc/2-2.62,0,0);
 const det=[];for(const x of[-Lc/2+3.2,Lc/2-3.2]){det.push(bx(2.6,.55,2.3,0,.42,0,0x2b2e31).translate(x,0,0));for(const dx of[-1,1])for(const dz of[-.72,.72]){const w=new THREE.CylinderGeometry(.43,.43,.14,14);w.rotateX(Math.PI/2);w.translate(x+dx*.9,.43,dz);det.push(vcol(w,0x3a3d40))}}
 det.push(bx(Lc-1,.35,2.6,0,.2,0,0x44484c),bx(.7,2.9,2.0,Lc/2+.35,1.85,0,0x2a2d30));
 const cabDet=[...det,vcol((()=>{const g=prof([[2.24,3.05],[2.58,1.78],[2.66,1.8],[2.32,3.1]],2.7,0);g.rotateY(Math.PI/2);g.translate(Lc/2-2.62,0,0);return g})(),0x141b22),bx(.06,.16,.4,Lc/2+.02,1.15,-1.05,LITE),bx(.06,.16,.4,Lc/2+.02,1.15,1.05,LITE),bx(.08,.3,3.0,Lc/2-.02,.62,0,0x1d4f9c)];
 const panto=[];for(const s of[-1,1]){const a=new THREE.CylinderGeometry(.03,.03,1.4,5);a.rotateZ(s*.9);a.translate(s*.45,4.25,0);panto.push(vcol(a,0x333333))}panto.push(bx(.08,.06,1.6,0,4.75,0,0x333333),bx(1.4,.12,.8,0,3.85,0,0x5a5f63));
 return{mid,short:mergeG([vcol(shortB,0xffffff),vcol(nose,0xffffff)],['position','normal','color']),det:mergeG(det,['position','normal','color']),cabDet:mergeG(cabDet,['position','normal','color']),panto:mergeG(panto,['position','normal','color'])}})();
const panelG=new THREE.PlaneGeometry(17.4,2.4);
function mkTrain(z){const g=new THREE.Group();for(let i=0;i<8;i++){const cab=i===0||i===7,c=new THREE.Group();c.position.set(-i*20.7,0,0);if(i===7)c.rotation.y=Math.PI;
  const b=new THREE.Mesh(cab?TRAING.short:TRAING.mid,cab?new THREE.MeshPhongMaterial({color:0xf0f1f2,vertexColors:true,shininess:60}):trBodyM);b.castShadow=true;c.add(b);c.add(new THREE.Mesh(cab?TRAING.cabDet:TRAING.det,trDetM));
  for(const s of[-1,1]){const p=new THREE.Mesh(panelG,trPanelM);p.position.set(cab?-1.2:0,1.95,s*1.565);p.rotation.y=s>0?0:Math.PI;c.add(p)}
  if(i===2||i===5)c.add(new THREE.Mesh(TRAING.panto,trDetM));g.add(c)}
 g.position.set(0,14.65,z);S.add(g);return g}
// trains follow the track centrelines (ELINE): eastbound on the north line (station track 121.8 → rail 0), westbound on the south line (rail 1 → station track 138.1);
// both stop at 臺中 and 精武: cruise 25 m/s, brake/accelerate 0.9 m/s², each car placed and turned along the curve
const trains=(()=>{const VM=25,AC=.9,DB=VM*VM/(2*AC),CARL=20.7;
 const mk=(P,stops,ph)=>{const c=ELINE.cum(P),L=c[c.length-1],ss=stops.map(f=>f(P,c)).sort((a,b)=>a-b),ph2=[];let t=0,s=0;
  for(const st of ss){const cr=Math.max(0,st-DB-s);ph2.push({t,s,v:VM,a:0,d:cr/VM});t+=cr/VM;s+=cr;ph2.push({t,s,v:VM,a:-AC,d:VM/AC});t+=VM/AC;s=st;ph2.push({t,s,v:0,a:0,d:16});t+=16;ph2.push({t,s,v:0,a:AC,d:VM/AC});t+=VM/AC;s+=DB}
  const end=L+CARL*8+20;ph2.push({t,s,v:VM,a:0,d:(end-s)/VM});t+=(end-s)/VM;
  const g=mkTrain(0);g.position.z=0;return{g,P,c,L,ph:ph2,T:t+25,off:ph}};
 // stop where the front car's centre sits at the given world x on the straight station section, or nearest 精武's centre
 const atX=x=>(P,c)=>{for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i];if((a[0]-x)*(b[0]-x)<=0&&a[0]!==b[0])return c[i-1]+Math.abs(x-a[0])/Math.abs(b[0]-a[0])*(c[i]-c[i-1])}return 0};
 const atJ=(P,c)=>{let best=0,bd=1e9;for(let i=0;i<P.length;i++){const d=Math.hypot(P[i][0]-ELINE.JC[0],P[i][1]-ELINE.JC[1]);if(d<bd){bd=d;best=c[i]}}return best+60};
 const T2r=[...ELINE.T2].reverse();
 return[mk(ELINE.T1,[atX(240.5),atJ],0),mk(T2r,[atJ,(P,c)=>atX(84.5)(P,c)-0],90)]})();
const ease=t=>t<0?0:t>1?1:1-(1-t)**2,easeIn=t=>t<0?0:t>1?1:t*t;
function moveTrains(time){trains.forEach(tr=>{const t=(time+tr.off)%tr.T;let s=-1e9;for(const p of tr.ph)if(t>=p.t&&t<p.t+p.d){const u=t-p.t;s=p.s+p.v*u+.5*p.a*u*u;break}
 tr.g.visible=s>-1e8;if(!tr.g.visible)return;tr.g.position.set(0,14.65,0);tr.g.rotation.y=0;
 tr.g.children.forEach((car,i)=>{const r=ELINE.at(tr.P,tr.c,s-i*CARL_);car.position.set(r[0],0,r[1]);car.rotation.y=Math.atan2(-r[3],r[2])+(i===7?Math.PI:0)})})}
const CARL_=20.7;
// ---------- lights ----------
const hemi=new THREE.HemisphereLight(0xffd6b0,0x5b4a50,1.7);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffb46b,3.6);sun.shadow.radius=QN==='high'?4:2.5;sun.castShadow=QP.sh>0;sun.shadow.mapSize.set(QP.sh||512,QP.sh||512);
Object.assign(sun.shadow.camera,{left:-180,right:180,top:180,bottom:-180,near:1,far:900});sun.shadow.bias=-.0004;S.add(sun,sun.target);
const SUN=new THREE.Vector3(-400,105,-20);

// ---------- POIs ----------
const _bc=(f)=>{const L=WORLD.buildings.filter(f);if(!L.length)return null;const b=L.reduce((a,c)=>Math.abs(pArea(c.p))>Math.abs(pArea(a.p))?c:a);return cen(b.p)};
const _near=(list,x,z)=>{let best=null,bd=1e9;list.forEach(p=>p.forEach(q=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;best=q}}));return best};
function poi(n,t,look,off,D=22){const[lx,ly,lz]=look,h=Math.hypot(off[0],off[2])||1,wx=lx+off[0]/h*D,wz=lz+off[2]/h*D;return{n,t,cam:[lx+off[0],ly+off[1],lz+off[2]],look,walk:[wx,0,wz,Math.atan2(-(lx-wx),-(lz-wz))]}}
const POIS=[];{
 const stc=cen(WORLD.landmarks['臺中車站']),old=[0,0],tr=_bc(b=>b.k==='transfer')||[220,-150],ifg=_bc(b=>b.n==='大魯閣新時代')||[166,212],lala=_bc(b=>b.n==='北館'),wh=_bc(b=>b.k==='warehouse')||[-137,70],sug=cen(WORLD.landmarks['帝國製糖廠臺中營業所']),tem=cen(WORLD.landmarks['樂成宮']),mi=WORLD.pois['宮原眼科'];
 const tw=_near(WORLD.roads.filter(r=>r.n==='臺灣大道一段').map(r=>r.p),0,-40)||[-40,-60],gr=_near(WORLD.waterways.filter(w=>w.n==='綠川'&&!w.c).map(w=>w.p),WORLD.pois['宮原眼科'][0],WORLD.pois['宮原眼科'][1])||[-100,-150],pond=_near(WORLD.water,sug[0],sug[1]);
 POIS.push(
  poi('臺中車站（新站）','2016 年啟用的高架車站。兩座並排的大拱頂是最大特色，拱頂邊緣是白色鋼構，底下由紅褐色石柱加白色樹狀鋼柱撐起；兩側月台屋頂鋪滿太陽能板。',[150,18,15],[-80,32,-95],45),
  {n:'高架月台',t:'三座島式月台都在高架層，站在大拱頂下可以看到白色鋼構和天光，不時有列車進站。',cam:[20+SDX,19,130.5+SDZ],look:[120+SDX,22,128+SDZ],walk:[8+SDX,15.3,113.5+SDZ,-Math.PI/2]},
  poi('台中驛（舊站）','1917 年落成的紅磚站房，是國定古蹟。紅磚牆配上一道道白色飾帶，中央是荷蘭式山牆和時鐘塔，兩翼是很大片的深灰色屋頂，正面有長長的雨庇。',[0,9,0],[45,18,-70],38),
  poi('站前廣場','舊站前開闊的廣場，淺灰色鋪面加上斜向的深色帶和草帶，轉角是紅磚鋪成的扇形區。',[-5,0,-28],[-55,32,-70],30),
  poi('台中轉運中心','2026 年 11 月啟用，就在車站對面，整合台鐵、國道客運、市區公車與未來的捷運藍線，出站可以走空橋直接過去。',[tr[0],12,tr[1]],[60,40,110],70),
  poi('台灣大道起點','台中最重要的主幹道，從車站前開始一路往西北延伸到台中港。',[tw[0],0,tw[1]],[30,40,40],30),
  poi('綠川水岸','整治後的綠川，兩岸有步道與行道樹，是舊城散步的主軸線。',[gr[0],0,gr[1]],[18,12,26],10),
  poi('宮原眼科','日治時期的眼科醫院，紅磚老建築改成的冰淇淋與伴手禮店。',[mi[0],6,mi[1]],[35,15,25],22),
  poi('20 號倉庫','鐵道旁的舊貨運倉庫群改成的藝術村。',[wh[0],4,wh[1]],[30,24,-45],32),
  poi('大魯閣新時代 / iFG 遠雄台中店','台中人熟悉的「新時代」購物中心，就在車站後站，2026 年改由遠雄經營。',[ifg[0],15,ifg[1]],[-60,40,-60],60),
  poi('帝國製糖廠台中營業所','1935 年落成，原是帝國製糖株式會社的營業所，現在是歷史建築。外牆是國防色面磚加米色洗石子基座，屋頂是五脊四披，車寄上有幾何形飾帶。',[sug[0],5,sug[1]],[-30,18,-40],30)
 );
 if(pond)POIS.push(poi('湧泉公園・星泉湖','糖廠旁的湧泉生態湖，約 3 公頃的灰綠色湖面上有水生植物島，可以環湖一公里散步、走上木棧道和湖中的「滿月指環」。',[590,1,190],[-60,30,-70],60));
 if(lala)POIS.push(poi('LaLaport 台中','2023 年開幕的三井購物中心：北館綠色像素立面取自湧泉公園，南館橘色像素立面呼應建國市場紅磚，兩館以雙層空橋相連。',[555,14,505],[110,45,-40],95));
 HZP.forEach(a=>POIS.push(poi(...a)));POIS.push(poi('精武車站','2018 年啟用的高架車站，在東區南京東路與富貴路口。兩座側式月台夾著雙線軌道，列車從臺中車站往東出發，沿高架橋向東北轉彎後在這裡停靠。',[ELINE.JC[0],16,ELINE.JC[1]],[-95,42,55],40));
 POIS.push(poi('樂成宮（旱溪媽祖）','清乾隆 18 年（1753）創建的旱溪媽祖廟：三川殿是名匠陳應彬的「升庵假四垂」，正殿重簷歇山、八角石雕龍柱、剪黏雙龍搶珠；以遶境十八庄和月老聞名。',[1360,7,154.5],[-40,12,-12],34));
}
function label(txt,x,y,z){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=112;k.fillStyle='rgba(20,24,28,.85)';k.fillRect(4,4,504,104);k.fillStyle='#fff';k.font='bold 50px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(txt,256,58);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));s.scale.set(26,5.7,1);s.position.set(x,y,z);s.renderOrder=9;S.add(s);return s}
const labs=POIS.map(p=>label(p.n.replace(/（.*）/,''),p.look[0],p.look[1]+14,p.look[2]));

// ---------- camera & modes ----------
let mode='fly',yaw=0,pitch=0,idx=0,auto=null,tween=null;const pos=new THREE.Vector3();
const orbit={th:Math.PI+.55,ph:.95,r:520,tx:120,tz:20};
const keys={};let joy={x:0,y:0};
function setOrbitCam(){const o=orbit;cam.position.set(o.tx+o.r*Math.sin(o.ph)*Math.sin(o.th),o.r*Math.cos(o.ph),o.tz+o.r*Math.sin(o.ph)*Math.cos(o.th));cam.lookAt(o.tx,0,o.tz)}
function flyTo(p,l,dur=2.6){const o=new THREE.PerspectiveCamera();o.position.set(...p);o.lookAt(...l);tween={fp:cam.position.clone(),fq:cam.quaternion.clone(),tp:o.position.clone(),tq:o.quaternion.clone(),t0:performance.now(),d:dur*1000}}
function setMode(m){mode=m;$('bTour').classList.toggle('on',m==='tour');$('bWalk').classList.toggle('on',m==='walk');$('bFly').classList.toggle('on',m==='fly');
 stopAuto();$('card').hidden=m!=='tour';$('help').hidden=m!=='walk';clearTimeout(window._ht);if(m==='walk')window._ht=setTimeout(()=>{$('help').hidden=true},6000);$('stick').hidden=!(m==='walk'&&mobile);$('gbar').hidden=$('mini').hidden=m!=='walk';labs.forEach(l=>l.visible=m==='fly');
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
const PLAT=[[109.5,117.5],[126.5,134.5],[141,149.5]].map(([a,b])=>[-67+SDX,272+SDX,a+SDZ,b+SDZ]);
const inR=(r,x,z)=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3];
const L2R=[[42+SDX,153+SDX,71+SDZ,158+SDZ],[SKYB[0]+SDX,SKYB[1]+SDX,SKYZ+SDZ,71.5+SDZ]],L2H=H2.map(h=>[h[0]+SDX,h[1]+SDX,h[2]+SDZ,h[3]+SDZ]);
function groundAt(x,z,cy){let best=-1e9;for(const w of WALK){const[t,o]=fLoc(w,x,z);if(t<w.t0||t>w.t1||o<w.o0||o>w.o1)continue;
  if(w.stair){const h=w.y0+(t-w.t0)/(w.t1-w.t0)*(w.y1-w.y0);if(Math.abs(h-cy)<1.6)return h;continue}
  if(w.holes&&w.holes.some(h=>t>h[0]&&t<h[1]&&o>h[2]&&o<h[3]))continue;if(w.y<=cy+1&&w.y>best)best=w.y}
 if(best>-1e9)return best;
 for(const s of STAIRS)if(x>s.x0&&x<s.x1&&z>s.z0&&z<s.z1){let t=s.ax==='z'?(z-s.z0)/(s.z1-s.z0):(x-s.x0)/(s.x1-s.x0);if(s.rev)t=1-t;const h=(s.y0||0)+t*(s.y1-(s.y0||0));if(Math.abs(h-cy)<1.6)return h}
 if(cy>11.5&&x<340){if(PLAT.some(r=>inR(r,x,z)))return 15.3;return 14.65}
 if(TRF2&&cy>4&&cy<12&&TRF2.on(x,z))return TRF2.y;
 if(cy>4&&L2R.some(r=>inR(r,x,z))&&!L2H.some(r=>inR(r,x,z)))return L2;
 if(LAKEP&&cy<3){const g=LAKEP.ground(x,z);if(g!==null)return g}
 return 0}
function collide(y){const r=.35;for(const c of OCOL){if(y+1.6<c.y0||y+.3>c.y1)continue;const[t,o]=fLoc(c,pos.x,pos.z);if(t<c.t0-r||t>c.t1+r||o<c.o0-r||o>c.o1+r)continue;
  const nt=Math.max(c.t0,Math.min(t,c.t1)),no=Math.max(c.o0,Math.min(o,c.o1));let dt=t-nt,dd=o-no,d=Math.hypot(dt,dd),T=t,O=o;
  if(d>1e-6){if(d<r){T=nt+dt/d*r;O=no+dd/d*r}}else{const e=[t-c.t0,c.t1-t,o-c.o0,c.o1-o],m=Math.min(...e);if(m===e[0])T=c.t0-r;else if(m===e[1])T=c.t1+r;else if(m===e[2])O=c.o0-r;else O=c.o1+r}
  pos.x=c.cx+T*c.ax-O*c.az;pos.z=c.cz+T*c.az+O*c.ax}
 for(const c of COL){if(y+1.6<c.y0||y+.3>c.y1)continue;const nx=Math.max(c.x0,Math.min(pos.x,c.x1)),nz=Math.max(c.z0,Math.min(pos.z,c.z1));let dx=pos.x-nx,dz=pos.z-nz;const d=Math.hypot(dx,dz);
 if(d<r){if(d>1e-6){pos.x=nx+dx/d*r;pos.z=nz+dz/d*r}else{const e=[pos.x-c.x0,c.x1-pos.x,pos.z-c.z0,c.z1-pos.z],m=Math.min(...e);if(m===e[0])pos.x=c.x0-r;else if(m===e[1])pos.x=c.x1+r;else if(m===e[2])pos.z=c.z0-r;else pos.z=c.z1+r}}}}
function walk(dt){const f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy.y,r=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy.x;
 if(keys.ArrowLeft)yaw+=1.6*dt;if(keys.ArrowRight)yaw-=1.6*dt;
 const jm=Math.hypot(joy.x,joy.y),run=keys.ShiftLeft||keys.ShiftRight||jm>.95,v=riding?(run?24:15):(run?7.5:4.2),sp=v*dt;
 const mvx=-Math.sin(yaw)*f+Math.cos(yaw)*r,mvz=-Math.cos(yaw)*f-Math.sin(yaw)*r,mv=Math.min(1,Math.hypot(mvx,mvz)),moving=mv>.05;spd=moving?v*mv:0;
 const ox=pos.x,oz=pos.z;pos.x+=mvx*sp;pos.z+=mvz*sp;
 collide(pos.y);collideBld(pos,pos.y,riding?.6:.35);if(pos.y>11.5&&pos.x<340){pos.z=Math.max(101+SDZ,Math.min(157+SDZ,pos.z));pos.x=Math.max(-66+SDX,Math.min(645+SDX,pos.x))}
 pos.x=Math.max(-1300,Math.min(1800,pos.x));pos.z=Math.max(-1300,Math.min(1300,pos.z));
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
let COMP=null;if(QN==='high'){COMP=new EffectComposer(R,new THREE.WebGLRenderTarget(1,1,{type:THREE.HalfFloatType,samples:4}));COMP.addPass(new RenderPass(S,cam));/* GTAO removed: it reads the logarithmic depth buffer as linear and blackens large surfaces; baked AO covers the transfer hall */COMP.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.22,.4,1.05));COMP.addPass(new OutputPass());COMP.setPixelRatio(PR);COMP.setSize(innerWidth,innerHeight)}
addEventListener('resize',()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);if(COMP)COMP.setSize(innerWidth,innerHeight)});

// ---------- game layer: player character, scooter, pedestrians, minimap, night ----------
let tp=true,riding=false,heading=0,phase=0,spd=0;
const lm=c=>new THREE.MeshLambertMaterial({color:c});
const HG=(()=>{
 const tor=lathe([[.001,.86],[.165,.88],[.18,.98],[.15,1.1],[.172,1.28],[.205,1.42],[.18,1.5],[.1,1.55],[.05,1.57]],10);tor.scale(1,1,.62);
 const hip=lathe([[.001,.84],[.17,.85],[.18,.92],[.17,.98],[.001,.99]],12);hip.scale(1,1,.66);
 const torso=mergeG([vcol(tor,0xffffff),vcol(hip,0x4a4a4a)],['position','normal','color']);
 const hd=new THREE.SphereGeometry(.118,12,9);hd.scale(1,1.13,1.06);hd.translate(0,1.735,0);const jaw=new THREE.SphereGeometry(.085,8,5);jaw.scale(1,.8,1);jaw.translate(0,1.66,-.03);
 const nk=new THREE.CylinderGeometry(.052,.058,.12,10);nk.translate(0,1.6,0);const nose=new THREE.ConeGeometry(.022,.05,6);nose.rotateX(-Math.PI/2);nose.translate(0,1.72,-.13);
 const ears=[-1,1].map(s=>{const e=new THREE.SphereGeometry(.028,8,6);e.scale(.5,1,.8);e.translate(s*.118,1.73,0);return vcol(e,0xffffff)});
 const eyes=[-1,1].map(s=>{const e=new THREE.SphereGeometry(.016,8,6);e.translate(s*.042,1.755,-.112);return vcol(e,0x1a1412)});
 const brows=[-1,1].map(s=>bx(.045,.009,.01,s*.042,1.79,-.118,0x2a2018));
 const hr=new THREE.SphereGeometry(.128,12,6,0,Math.PI*2,0,Math.PI*.5);hr.scale(1,1.08,1.08);hr.translate(0,1.758,.008);const fr=new THREE.SphereGeometry(.126,8,4,Math.PI*.15,Math.PI*.7,Math.PI*.35,Math.PI*.25);fr.rotateY(Math.PI);fr.translate(0,1.74,.02);
 const head=mergeG([vcol(hd,0xffffff),vcol(jaw,0xffffff),vcol(nk,0xffffff),vcol(nose,0xffffff),...ears,...eyes,...brows,vcol(hr,0x141210),vcol(fr,0x141210)],['position','normal','color']);
 const lh=new THREE.CylinderGeometry(.13,.15,.36,14,1,true,Math.PI*.15,Math.PI*1.7);lh.rotateY(Math.PI/2+Math.PI);lh.translate(0,1.6,.03);const lb=new THREE.SphereGeometry(.135,14,8,0,Math.PI*2,0,Math.PI*.5);lb.scale(1.05,1,1.12);lb.translate(0,1.77,.01);
 const hairLong=mergeG([vcol(lh,0x15110f),vcol(lb,0x15110f)],['position','normal','color']);
 const lg=lathe([[.001,0],[.088,-.02],[.082,-.2],[.066,-.44],[.064,-.5],[.06,-.66],[.042,-.84],[.001,-.86]],10);const sho=new THREE.BoxGeometry(.11,.08,.26);sho.translate(0,-.885,-.045);const toe=new THREE.SphereGeometry(.058,8,6);toe.scale(1,.7,1.2);toe.translate(0,-.88,-.15);
 const leg=mergeG([vcol(lg,0xffffff),vcol(sho,0x1a1a1a),vcol(toe,0x1a1a1a)],['position','normal','color']);
 const ar=lathe([[.001,0],[.05,-.02],[.048,-.28],[.04,-.32],[.036,-.56],[.001,-.58]],8);const hn=new THREE.SphereGeometry(.048,8,6);hn.scale(.8,1.1,1);hn.translate(0,-.62,0);
 const arm=mergeG([vcol(ar,0xffffff),vcol(hn,0xffffff)],['position','normal','color']);
 const sl=new THREE.CylinderGeometry(.068,.062,.24,10);sl.translate(0,-.1,0);const sleeve=mergeG([vcol(sl,0xffffff)],['position','normal','color']);
 const bag=new THREE.BoxGeometry(.3,.38,.14);bag.translate(0,1.25,.19);
 return{torso,head,hairLong,leg,arm,sleeve,bag}})();
function makeHuman(shirt,pants,skin=0xe0b48f,longHair=false){const g=new THREE.Group(),legs=[],arms=[],mat=c=>new THREE.MeshLambertMaterial({color:c,vertexColors:true});
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.095,.93,0);p.add(new THREE.Mesh(HG.leg,mat(pants)));g.add(p);legs.push(p)}
 g.add(new THREE.Mesh(HG.torso,mat(shirt)));g.add(new THREE.Mesh(HG.head,mat(skin)));if(longHair)g.add(new THREE.Mesh(HG.hairLong,mat(0xffffff)));
 for(const s of[-1,1]){const p=new THREE.Group();p.position.set(s*.25,1.46,0);p.rotation.z=s*.07;p.add(new THREE.Mesh(HG.arm,mat(skin)),new THREE.Mesh(HG.sleeve,mat(shirt)));g.add(p);arms.push(p)}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true});return{g,legs,arms}}

const PL=makeHuman(0x2f6fb0,0x30343a);S.add(PL.g);PL.g.visible=false;
const SCOOT=new THREE.Group();{const b=new THREE.Mesh(ST.body,new THREE.MeshPhongMaterial({color:0xc62828,shininess:80}));const d=new THREE.Mesh(ST.det,vmDet);b.castShadow=d.castShadow=true;SCOOT.add(b,d);SCOOT.visible=false;S.add(SCOOT)}

// pedestrians (instanced, 4 parts each)
const NPC=[],PATHS=[[50+SDX,75+SDZ,145+SDX,92+SDZ,L2],[52+SDX,92+SDZ,140+SDX,78+SDZ,L2],[64+SDX,93.5+SDZ,130+SDX,93.5+SDZ,L2],[0+SDX,113.5+SDZ,200+SDX,113.5+SDZ,15.3],[10+SDX,130.5+SDZ,210+SDX,130.5+SDZ,15.3],[-20+SDX,145+SDZ,200+SDX,145+SDZ,15.3],[55+SDX,106+SDZ,95+SDX,106+SDZ,L2],[60+SDX,140+SDZ,135+SDX,140+SDZ,L2],[-60,-25,55,-25,0],[-50,-38,40,-15,0],[-40,-12,30,-12,0]];
PATHS.push(...(ELINE.npcPaths||[]),...NMPATHS);
RD.forEach(r=>{if(!['primary','trunk','secondary','tertiary'].includes(r.t))return;for(let k=1;k<r.p.length;k++){const[x0,z0]=r.p[k-1],[x1,z1]=r.p[k],L=Math.hypot(x1-x0,z1-z0);if(L<25||Math.hypot((x0+x1)/2-100,(z0+z1)/2)>800||PATHS.length>70)continue;const nx=-(z1-z0)/L,nz=(x1-x0)/L,o=r.w/2+1.6;for(const sd of[-1,1])PATHS.push([x0+nx*o*sd,z0+nz*o*sd,x1+nx*o*sd,z1+nz*o*sd,0])}});
for(let i=0;i<140;i++){const p=PATHS[i%PATHS.length];NPC.push({p,t:rnd(),dir:rnd()<.5?1:-1,v:(1.1+rnd()*.6)/Math.hypot(p[2]-p[0],p[3]-p[1]),side:(rnd()-.5)*1.6,ph:rnd()*6})}
const NN=NPC.length,hm=()=>new THREE.MeshLambertMaterial({vertexColors:true});
const torsoIM=new THREE.InstancedMesh(HG.torso,hm(),NN),headIM=new THREE.InstancedMesh(HG.head,hm(),NN),hairIM=new THREE.InstancedMesh(HG.hairLong,hm(),NN),legIM=new THREE.InstancedMesh(HG.leg,hm(),NN*2),armIM=new THREE.InstancedMesh(HG.arm,hm(),NN*2),slvIM=new THREE.InstancedMesh(HG.sleeve,hm(),NN*2),bagIM=new THREE.InstancedMesh(HG.bag,new THREE.MeshLambertMaterial({color:0xffffff}),NN);
const SHIRT=[0xffffff,0xe53935,0x1e88e5,0x43a047,0xfdd835,0x212121,0x8e24aa,0xff7043,0x90a4ae,0xf8bbd0,0xbcaaa4,0x4db6ac,0xf5f0e6,0x37474f],PANTS=[0x263238,0x1a237e,0x3e2723,0x37474f,0xd7ccc8,0x111111,0x5d4037,0x455a64,0x2f4f6f],SKIN=[0xe8c0a0,0xd9a77f,0xc68d64,0xf0cdb0,0xe2b48c];
NPC.forEach((n,i)=>{n.sc=.9+rnd()*.16;n.bag=rnd()<.35;n.long=rnd()<.4;const sh=C(pick(SHIRT));torsoIM.setColorAt(i,sh);slvIM.setColorAt(i*2,sh);slvIM.setColorAt(i*2+1,sh);const sk=C(pick(SKIN));headIM.setColorAt(i,sk);hairIM.setColorAt(i,C(pick([0xffffff,0xffffff,0xb08060,0x8a5a3a])));armIM.setColorAt(i*2,sk);armIM.setColorAt(i*2+1,sk);const pc=C(pick(PANTS));legIM.setColorAt(i*2,pc);legIM.setColorAt(i*2+1,pc);bagIM.setColorAt(i,C(pick([0x212121,0x5d4037,0x1565c0,0xc62828,0x9e9e9e])))});
const NIMS=[torsoIM,headIM,hairIM,legIM,armIM,slvIM,bagIM];NIMS.forEach(m=>{m.castShadow=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);S.add(m)});
const _A=new THREE.Matrix4(),_B=new THREE.Matrix4(),_R=new THREE.Matrix4(),_T=new THREE.Matrix4(),_Q=new THREE.Quaternion(),_V=new THREE.Vector3(),_S=new THREE.Vector3(),ZERO=new THREE.Matrix4().makeScale(0,0,0);
function moveNPC(dt){NPC.forEach((n,i)=>{const p=n.p;n.t+=n.dir*n.v*dt;if(n.t>1){n.t=1;n.dir=-1}if(n.t<0){n.t=0;n.dir=1}
 const dx=(p[2]-p[0])*n.dir,dz=(p[3]-p[1])*n.dir,L=Math.hypot(dx,dz)||1,h=Math.atan2(-dx,-dz),ox=-dz/L*n.side,oz=dx/L*n.side;
 const x=p[0]+(p[2]-p[0])*n.t+ox,z=p[1]+(p[3]-p[1])*n.t+oz,y=p[4];n.ph+=dt*6.2;const sw=Math.sin(n.ph)*.45,bob=Math.abs(Math.cos(n.ph))*.025;
 _Q.setFromAxisAngle(UP,h);_A.compose(_V.set(x,y+bob,z),_Q,_S.set(n.sc,n.sc,n.sc));
 torsoIM.setMatrixAt(i,_A);headIM.setMatrixAt(i,_A);hairIM.setMatrixAt(i,n.long?_A:ZERO);bagIM.setMatrixAt(i,n.bag?_A:ZERO);
 for(const[s,k]of[[-1,0],[1,1]]){_B.copy(_A).multiply(_T.makeTranslation(s*.095,.93,0)).multiply(_R.makeRotationX(sw*s));legIM.setMatrixAt(i*2+k,_B);
  _B.copy(_A).multiply(_T.makeTranslation(s*.25,1.46,0)).multiply(_R.makeRotationX(-sw*s*.8)).multiply(_T.makeRotationZ(s*.07));armIM.setMatrixAt(i*2+k,_B);slvIM.setMatrixAt(i*2+k,_B)}});
 NIMS.forEach(m=>m.instanceMatrix.needsUpdate=true)}

// minimap (pre-rendered, north = up)
const MM={x0:-1300,z0:-1300,s:.25},mapC=document.createElement('canvas');mapC.width=Math.round(3100*MM.s);mapC.height=Math.round(2600*MM.s);
{const k=mapC.getContext('2d'),X=x=>(x-MM.x0)*MM.s,Z=z=>(z-MM.z0)*MM.s,path=(p,close)=>{k.beginPath();p.forEach(([x,z],i)=>k[i?'lineTo':'moveTo'](X(x),Z(z)));if(close)k.closePath()};
 k.fillStyle='#e9e6dc';k.fillRect(0,0,mapC.width,mapC.height);k.fillStyle='#bfe0a8';WORLD.parks.forEach(p=>{path(p,1);k.fill()});
 k.strokeStyle='#8ec5e8';k.lineCap='round';WORLD.waterways.forEach(w=>{k.lineWidth=Math.max(2,w.w*MM.s);path(w.p);k.stroke()});k.fillStyle='#8ec5e8';WORLD.water.forEach(p=>{path(p,1);k.fill()});
 k.fillStyle='#d4d0c8';WORLD.buildings.forEach(b=>{path(b.p,1);k.fill()});
 RD.forEach(r=>{k.strokeStyle=r.w>=14?'#f5c86a':'#ffffff';k.lineWidth=Math.max(1.5,r.w*MM.s);path(r.p);k.stroke()});
 k.strokeStyle='#888';k.lineWidth=3;WORLD.rails.forEach(r=>{path(r.p);k.stroke()});
 const lm=[['臺中驛','#b5553e'],['臺中車站','#9fb3c8'],['帝國製糖廠臺中營業所','#9c9168'],['樂成宮','#c0532d']];lm.forEach(([n,c])=>{const p=WORLD.landmarks[n];if(p){k.fillStyle=c;path(p,1);k.fill()}});
 k.font='bold 13px sans-serif';k.fillStyle='#333';const lab=(t,x,z)=>k.fillText(t,X(x),Z(z));lab('舊站',-20,-20);lab('新站',130,20);lab('轉運中心',190,-160);lab('帝國糖廠',650,180);lab('樂成宮',1340,120);lab('大魯閣/iFG',120,230);}
const mini=$('mini'),mk=mini.getContext('2d');
function drawMini(){const W=mini.width,H=mini.height,cx=(pos.x-MM.x0)*MM.s,cz=(pos.z-MM.z0)*MM.s;mk.save();mk.clearRect(0,0,W,H);mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.clip();mk.fillStyle='#2b2f33';mk.fillRect(0,0,W,H);
 mk.translate(W/2,H/2);mk.rotate(yaw);mk.drawImage(mapC,-cx,-cz);mk.restore();
 mk.save();mk.translate(W/2,H/2);mk.rotate(yaw-(tp?heading:yaw));mk.fillStyle='#ffcc33';mk.beginPath();mk.moveTo(0,-9);mk.lineTo(6,7);mk.lineTo(0,3);mk.lineTo(-6,7);mk.closePath();mk.fill();mk.restore();
 mk.strokeStyle='rgba(255,255,255,.8)';mk.lineWidth=3;mk.beginPath();mk.arc(W/2,H/2,W/2-2,0,6.28);mk.stroke();mk.fillStyle='#fff';mk.font='bold 12px sans-serif';mk.textAlign='center';const th=WORLD.theta*Math.PI/180,vx=Math.sin(th),vz=-Math.cos(th),rx=vx*Math.cos(yaw)-vz*Math.sin(yaw),rz=vx*Math.sin(yaw)+vz*Math.cos(yaw);mk.fillText('N',W/2+rx*(W/2-12),H/2+rz*(W/2-12)+4)}

// night mode
T.resN=ctex(1024,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,1024,256);for(let b=0;b<4;b++)if(b!==2){k.fillStyle=['#ffd28a','#fff1c9','#000','#ffc27a'][b];k.fillRect(b*256+40,56,176,128)}});
T.officeN=ctex(256,256,(k)=>{k.fillStyle='#000';k.fillRect(0,0,256,256);for(let i=0;i<4;i++)if(rnd()<.7){k.fillStyle='#dfeaff';k.fillRect(i*64+6,6,56,190)}});
const glowTex=ctex(64,64,(k)=>{const g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.3,'rgba(255,210,140,.6)');g.addColorStop(1,'rgba(255,200,120,0)');k.fillStyle=g;k.fillRect(0,0,64,64)});
const glowPts=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(LAMPS.flatMap(l=>[l[0]+Math.sin(l[2])*2.15,8.75,l[1]+Math.cos(l[2])*2.15]),3)),new THREE.PointsMaterial({map:glowTex,size:9,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));glowPts.visible=false;S.add(glowPts);
let night=false,TOD='dusk';
const TODS={dusk:{hi:1.45,hc:0xc9c8d2,hg:0x5d5048,si:4.3,sc:0xffb46b,sun:[-400,105,-20],lamps:true,win:.3,lab:'黃昏'},
 night:{hi:.85,hc:0x8aa0d0,hg:0x2a2630,si:.35,sc:0x9fb4ff,sun:[-220,380,-160],lamps:true,win:1,lab:'夜晚'},
 day:{hi:1.25,hc:0xe8f1ff,hg:0x6f6a5e,si:2.4,sc:0xfff0d6,sun:[-220,380,-160],lamps:false,win:0,lab:'白天'}};
const pmrem=new THREE.PMREMGenerator(R),envS=new THREE.Scene();envS.add(new THREE.Mesh(skyDome.geometry,new THREE.ShaderMaterial({uniforms:{...skyU,rad:{value:50}},vertexShader:skyDome.material.vertexShader,fragmentShader:skyDome.material.fragmentShader,side:THREE.BackSide,depthWrite:false})));
let envRT=null;function updEnv(t){if(QN==='low')return;const rt=pmrem.fromScene(envS,0,.1,200);if(envRT)envRT.dispose();envRT=rt;S.environment=rt.texture;S.environmentIntensity={dusk:.55,night:.2,day:.4}[t]}
function setTime(t){TOD=t;if(BAKECTL)BAKECTL.set(t==='day');const P=TODS[t],K=SKY[t];night=t==='night';$('bNight').textContent=P.lab;
 skyU.top.value.set(K.top);skyU.mid.value.set(K.mid);skyU.hor.value.set(K.hor);skyU.gnd.value.set(K.gnd);skyU.sunC.value.set(K.sun);skyU.glow.value=K.glow;skyU.sunD.value.set(...P.sun).normalize();
 S.background=new THREE.Color(K.fog);S.fog.color.set(K.fog);hemi.intensity=P.hi;hemi.color.set(P.hc);hemi.groundColor.set(P.hg);sun.intensity=P.si;sun.color.set(P.sc);SUN.set(...P.sun);glowPts.visible=P.lamps;
 const on=P.win>0,w=P.win,em=(m,map,c)=>{m.emissive.set(on?c:0x000000).multiplyScalar(w);m.emissiveMap=on?map:null;m.needsUpdate=true};em(MAT.sign,T.sign,0xffffff);em(MAT.shop,PX.shop_e,0xcccccc);em(MAT.res,T.resN,0xffffff);em(MAT.office,PX.office_e,0xcccccc);em(MAT.fac,PX.fac_e,0xffffff);
 underM.emissive.set(on?0x555a60:0).multiplyScalar(w);em(MAT.fins,T.fins,0x556677);TXTM.forEach(m=>{m.emissive.set(on?0x999999:0).multiplyScalar(w);m.emissiveMap=on?m.map:null;m.needsUpdate=true});if(R.shadowMap.autoUpdate===false)R.shadowMap.needsUpdate=true;updEnv(t)}
function setNight(on){setTime(on?'night':'dusk')}
$('bNight').onclick=()=>setTime({dusk:'night',night:'day',day:'dusk'}[TOD]);setTime('dusk');

{const lab={high:'畫質:高',mid:'畫質:中',low:'畫質:低'};$('bQ').textContent=lab[QN];$('bQ').onclick=()=>{const nx={high:'mid',mid:'low',low:'high'}[QN];try{localStorage.setItem('tc3dQ',nx)}catch(e){}location.reload()}}
$('bView').onclick=()=>{tp=!tp;$('bView').textContent=tp?'第一人稱':'第三人稱'};
$('bRide').onclick=()=>{riding=!riding;$('bRide').textContent=riding?'下車':'騎機車';$('bRide').classList.toggle('on',riding)};
function ceilAt(x,z,y=0){for(const w of WALK){if(!w.ceil||Math.abs(w.y-y)>2)continue;const[t,o]=fLoc(w,x,z);if(t>w.t0&&t<w.t1&&o>w.o0&&o<w.o1)return w.ceil}const sh=SHOPR.find(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3]&&Math.abs((r[4]||0)-y)<3);if(sh)return (sh[4]||0)+3.9;const inS=x>42.5+SDX&&x<152.5+SDX;
 if(inS&&y<4&&z>71+SDZ&&z<158+SDZ&&!L2H.some(r=>inR(r,x,z)))return FASC-.4;
 if(inS&&y>4&&y<11.5&&z>100.3+SDZ&&z<158+SDZ&&!OPEN.some(o=>x>o[0]&&x<o[1]&&z>o[2]&&z<o[3]))return L2+4.1;return 1e9}
function updatePlayer(dt,moving,mvx,mvz,speed){
 if(moving){const th=Math.atan2(-mvx,-mvz);let d=th-heading;d=Math.atan2(Math.sin(d),Math.cos(d));heading+=d*Math.min(1,dt*(riding?4:10))}
 PL.g.visible=tp;SCOOT.visible=tp&&riding;PL.g.position.set(pos.x,pos.y+(riding?.42:0),pos.z);PL.g.rotation.y=heading;SCOOT.position.set(pos.x,pos.y,pos.z);SCOOT.rotation.y=heading;
 if(riding){PL.legs.forEach(l=>l.rotation.x=1.25);PL.arms.forEach(a=>a.rotation.x=1.05)}else{phase+=dt*speed*2.2;const sw=moving?Math.sin(phase)*.65:0;PL.legs[0].rotation.x=sw;PL.legs[1].rotation.x=-sw;PL.arms[0].rotation.x=-sw*.8;PL.arms[1].rotation.x=sw*.8}
 const indoor=pos.y<11.5&&ceilAt(pos.x,pos.z,pos.y)<pos.y+6;
 if(tp){const D=indoor?3.2:riding?7.5:5,cp=Math.max(-.15,Math.min(1.2,.28-pitch)),tx=pos.x,ty=pos.y+1.6,tz=pos.z;cam.position.set(tx+Math.sin(yaw)*Math.cos(cp)*D,ty+Math.sin(cp)*D,tz+Math.cos(yaw)*Math.cos(cp)*D);if(cam.position.y<pos.y+.4)cam.position.y=pos.y+.4;if(pos.y<11.5){const c=ceilAt(cam.position.x,cam.position.z,pos.y);if(cam.position.y>c)cam.position.y=c}cam.lookAt(tx,ty,tz)}
 else{cam.position.set(pos.x,pos.y+1.65,pos.z);cam.rotation.set(pitch,yaw,0,'YXZ')}}

// ---------- loop ----------
CLERKS.forEach(([x,z,h,y])=>{const c=makeHuman(pick([0x0a7d3e,0xffffff,0x1d4f9c,0xc62828,0xf2c230]),0x222222);c.g.position.set(x,y||0,z);c.g.rotation.y=h;S.add(c.g)});
// ---- static merge: untextured, opaque, non-moving meshes are baked into one mesh per material per 600 m cell (hundreds of draw calls → a few dozen)
// materials are matched by appearance, not identity (many props create their own copy of the same colour); night mode only edits textured/tile materials, so untextured ones are safe to share
{const keep=new Set([PL.g,SCOOT,skyDome,glowPts,...trains.map(t=>t.g)]),tileSet=new Set(TILES.map(t=>t.m)),buckets=new Map(),drop=[],hx=c=>c&&c.getHex?c.getHex():'',sig=m=>[m.type,hx(m.color),hx(m.emissive),m.vertexColors,m.side,m.flatShading,m.roughness,m.metalness,m.shininess,hx(m.specular),m.wireframe,m.opacity].join(',');S.updateMatrixWorld(true);
 S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||tileSet.has(o)||o.isSkinnedMesh)return;for(let q=o;q;q=q.parent)if(keep.has(q)||q.userData.dynamic)return;
  const m=o.material;if(Array.isArray(m)||m.map||m.transparent||m.isShaderMaterial||!o.geometry.attributes.normal)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const a of Object.keys(g.attributes))if(!['position','normal','color'].includes(a))g.deleteAttribute(a);
  if(m.vertexColors&&!g.attributes.color){const n=g.attributes.position.count;g.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(n*3).fill(1),3))}if(!m.vertexColors&&g.attributes.color)g.deleteAttribute('color');
  g.applyMatrix4(o.matrixWorld);g.computeBoundingSphere();const c=g.boundingSphere.center,k=sig(m)+'|'+Math.floor(c.x/GT)+','+Math.floor(c.z/GT)+'|'+(o.castShadow?1:0);
  let b=buckets.get(k);if(!b)buckets.set(k,b={m,list:[],cast:o.castShadow,recv:o.receiveShadow});b.list.push(g);drop.push(o)});
 drop.forEach(o=>o.parent.remove(o));
 buckets.forEach(b=>{const n=b.list.reduce((a,g)=>a+g.attributes.position.count,0),hasC=!!b.list[0].attributes.color,P=new Float32Array(n*3),N=new Float32Array(n*3),Cc=hasC?new Float32Array(n*3):null;let o=0;
  b.list.forEach(g=>{P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(Cc)Cc.set(g.attributes.color.array,o*3);o+=g.attributes.position.count});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));if(Cc)geo.setAttribute('color',new THREE.BufferAttribute(Cc,3));geo.computeBoundingSphere();
  const mm=new THREE.Mesh(geo,b.m);mm.castShadow=b.cast;mm.receiveShadow=b.recv;S.add(mm);TILES.push({m:mm,c:geo.boundingSphere.center.clone(),r:geo.boundingSphere.radius})});
 window.__merged=[drop.length,buckets.size]}
const SMALL=[];function buildSmall(){S.updateMatrixWorld(true);const skip=new Set(TILES.map(t=>t.m));const keep=[PL.g,SCOOT,...trains.map(t=>t.g)];S.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||skip.has(o))return;for(let p=o;p;p=p.parent)if(keep.includes(p))return;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const sp=o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld);if(sp.radius>45)return;SMALL.push({o,c:sp.center,r:sp.radius,sign:o.geometry.type==='PlaneGeometry'&&!!o.material.map})})}
let last=performance.now();const t0=last;let winT=-1e9,winX=1e9,winZ=1e9,winV=0,shT=0,fpsN=0,fpsT=0;setOrbitCam();
function loop(now){const dt=Math.min(.1,(now-last)/1000);last=now;
 if(tween){const k=Math.min(1,(now-tween.t0)/tween.d),e=k<.5?2*k*k:1-(-2*k+2)**2/2;cam.position.lerpVectors(tween.fp,tween.tp,e);cam.quaternion.copy(tween.fq).slerp(tween.tq,e);if(k>=1)tween=null}
 else if(mode==='fly')setOrbitCam();
 if(mode==='walk')walk(dt);
 moveTraffic(dt);updateSignals(performance.now()/1000);moveTrains(window.__ft??(now-t0)/1000);moveNPC(dt);if(mode==='walk')drawMini();else{PL.g.visible=SCOOT.visible=false}
 const fx=mode==='fly'?orbit.tx:cam.position.x,fz=mode==='fly'?orbit.tz:cam.position.z;sun.target.position.set(fx,0,fz);skyDome.position.copy(cam.position);S.fog.density=FOGD*(mode==='fly'?.55:1);sun.position.set(fx+SUN.x,SUN.y,fz+SUN.z);
 if(now-winT>700){winT=now;const view=mode==='fly'?Math.max(QP.view,orbit.r*(QN==='high'?1.4:1.05)):QP.view;
  if(Math.hypot(fx-winX,fz-winZ)>25||Math.abs(view-winV)>60){winX=fx;winZ=fz;winV=view;WIN.forEach(w=>{let n=0;const r1=Math.min(view,w.r1);for(const it of w.list){const d=Math.max(Math.abs(it[0]-fx),Math.abs(it[1]-fz));if(d<r1&&d>=w.r0)w.set(it,n++,w.m)}w.m.count=n;w.m.instanceMatrix.needsUpdate=true;if(w.m.instanceColor)w.m.instanceColor.needsUpdate=true})}
  if(!SMALL.length)buildSmall();{const base=QN==='high'?320:QN==='mid'?170:110,sb=QN==='high'?140:QN==='mid'?100:70;SMALL.forEach(s=>{const d=cam.position.distanceTo(s.c);s.o.visible=s.sign?d<sb+s.r*6:d<base+s.r*35})}// signs are unreadable beyond ~100 m
  TILES.forEach(t=>{t.m.visible=Math.hypot(t.c.x-cam.position.x,t.c.z-cam.position.z)-t.r<view+150});trafficWindow(fx,fz,Math.min(view,QP.traffic))}
 if(QP.shEvery&&now-shT>QP.shEvery*1000){shT=now;R.shadowMap.needsUpdate=true}
 fpsN++;fpsT+=dt;if(fpsT>2.5){const fps=fpsN/fpsT;fpsN=0;fpsT=0;
  // still slow at the lowest resolution: shorten the view distance, then drop shadows (no reload needed)
  if(fps<26&&PR<=.75){if(QP.view>360){QP.view=Math.round(QP.view*.75);QP.traffic=Math.min(QP.traffic,QP.view);winV=0}else if(R.shadowMap.enabled){R.shadowMap.enabled=false;sun.castShadow=false;S.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}}
  if(fps<28&&PR>.75){PR=Math.max(.75,PR-.2);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}else if(fps>55&&PR<Math.min(devicePixelRatio,QP.pr)){PR=Math.min(Math.min(devicePixelRatio,QP.pr),PR+.1);R.setPixelRatio(PR);if(COMP)COMP.setPixelRatio(PR)}}
 if(COMP)COMP.render();else R.render(S,cam);requestAnimationFrame(loop)}
requestAnimationFrame(loop);

// test hook used by test.mjs
window.__t={R,S,get NPCPOS(){const m=new THREE.Matrix4(),v=new THREE.Vector3();torsoIM.getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.y,v.z]},get CAR(){const f=FLEET.find(f=>f.act.length);const m=new THREE.Matrix4(),v=new THREE.Vector3();f.meshes[0].getMatrixAt(0,m);v.setFromMatrixPosition(m);return[v.x,v.z]},get SCO(){const m=SCF.act.find(m=>m.cv>3)||SCF.act[0];movePos(m);return[V.x,V.z,Math.atan2(Q.y,Q.w)*2]},get SIGH(){return SIGH},tour:i=>{setMode('tour');go(i)},walk:i=>{setMode('walk');walkAt(POIS[i].walk)},night:setNight,setMode,cam,view:(p,l)=>{setMode('shot');tween=null;cam.position.set(...p);cam.lookAt(...l)},get POIS(){return POIS},get TRF2(){return TRF2&&{hole:TRF2.hole,w:[TRF2.toW(TRF2.hole[0]-3,(TRF2.hole[2]+TRF2.hole[3])/2),TRF2.toW(TRF2.hole[1],(TRF2.hole[2]+TRF2.hole[3])/2)]}},walkTo:(x,y,z,yw)=>{setMode('walk');walkAt([x,y,z,yw])},get POS(){return[pos.x,pos.y,pos.z]},get TR(){return trains.map(t=>({vis:t.g.visible,T:+t.T.toFixed(0),head:[t.g.children[0].position.x,t.g.children[0].position.z].map(v=>+v.toFixed(1)),tail:[t.g.children[7].position.x,t.g.children[7].position.z].map(v=>+v.toFixed(1))}))},sim:(n,dt=1/30)=>{keys.KeyW=true;const tr=[];for(let i=0;i<n;i++){walk(dt);if(i%15===14)tr.push([pos.x,pos.y,pos.z].map(v=>+v.toFixed(1)))}keys.KeyW=false;return tr}}
