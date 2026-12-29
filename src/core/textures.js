// ---------- textures ----------
let FULLT=true;// while the small T tiles below are drawn: other parts copy them, so they keep their full size and their canvas
function ctex(w,h,draw,srgb=true){const[c,k]=cvNew(w,h,FULLT&&w<=512);draw(k,w,h);const t=cvTex(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
// loops over map data that was added later (`late`, always at the end of the list): the shared sequence goes on afterwards as if they were not there
const lateSeed=()=>{let s=null;return{at:q=>{if(q.late&&s===null)s=seed},end:()=>{if(s!==null)seed=s}}};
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
T.sign=ctex(2048,2048,(k)=>{k.textAlign='center';k.textBaseline='middle';const F=(s)=>`bold ${s}px "Noto Sans TC",sans-serif`,fit=(t,s,w)=>{k.font=F(s);const m=k.measureText(t).width/s;if(m*s>w&&s>10){while(m*s>w&&s>10)s-=2;k.font=F(s)}return s};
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
FULLT=false;for(const k in T)if(T[k].image.width<=512)T[k].source.shared=true;// small tiles that other parts copy with a repeat of their own: their canvases stay (setup.js, cvTex)

