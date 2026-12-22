// ---------- 臺中車站 2F 站內：售票大廳、剪票口、付費區、三個月台的樓梯／電扶梯／電梯、2 號出口 ----------
// Layout from the TRA floor plans (2F plan and the 12 m column grid drawing) checked against on-site photos; sources: refs/station_hall_SOURCES.md.
// World coordinates. The gate line runs ACROSS the tracks at x 164: ticket hall on the 太原 side (x 164–194), paid area on the 五權 side (x 114–164),
// small south gates at x 114. Each platform has one lift (x 137) with a flight rising away from it on either side.
// Everything is merged into one mesh per material and hidden beyond 230 m (LOD), so the whole interior costs about a dozen draw calls.
{const Y=L2+.09,CH=L2+4.3,PY=15.3,X0=94.9,X1=205.1,Z0=15,Z1=73,GX=164,WX=114,HX=194,hi=QN==='high';
 // ---- geometry collector: one buffer per material
 const ACC={},acc=n=>ACC[n]||(ACC[n]={p:[],n:[],u:[],i:[]});
 const Q4=(n,a,b,c,d,uv)=>{const g=acc(n),o=g.p.length/3,m=nrm(a,b,d);for(const v of[a,b,c,d]){g.p.push(...v);g.n.push(...m)}g.u.push(...(uv||[0,0,1,0,1,1,0,1]));g.i.push(o,o+1,o+2,o,o+2,o+3)};
 // axis-aligned box, uv in metres (materials set their own repeat); skip: faces left out, e.g. 'ny'
 const B=(n,x0,x1,y0,y1,z0,z1,skip='')=>{const U=(a,b,c,d)=>[a,c,b,c,b,d,a,d],s=k=>!skip.includes(k);
  if(s('px'))Q4(n,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],U(-z1,-z0,y0,y1));if(s('nx'))Q4(n,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],U(z0,z1,y0,y1));
  if(s('pz'))Q4(n,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],U(x0,x1,y0,y1));if(s('nz'))Q4(n,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],U(-x1,-x0,y0,y1));
  if(s('py'))Q4(n,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],U(x0,x1,-z1,-z0));if(s('ny'))Q4(n,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],U(x0,x1,z0,z1))};
 const up=(n,x0,x1,z0,z1,y)=>Q4(n,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[x0,-z1,x1,-z1,x1,-z0,x0,-z0]),down=(n,x0,x1,z0,z1,y)=>Q4(n,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[x0,z0,x1,z0,x1,z1,x0,z1]);
 // straight bar of square section between two points of the same z
 const bar=(n,xa,ya,xb,yb,z,h,w)=>{const L=Math.hypot(xb-xa,yb-ya),nx=-(yb-ya)/L*h/2,ny=(xb-xa)/L*h/2,A=[xa+nx,ya+ny],Bp=[xb+nx,yb+ny],C2=[xb-nx,yb-ny],D=[xa-nx,ya-ny],z0=z-w/2,z1=z+w/2,V3=(p,q)=>[p[0],p[1],q],f=xb>xa;
  const q=(a,b,c,d)=>f?Q4(n,a,b,c,d):Q4(n,b,a,d,c);q(V3(A,z1),V3(Bp,z1),V3(Bp,z0),V3(A,z0));q(V3(D,z0),V3(C2,z0),V3(C2,z1),V3(D,z1));q(V3(D,z1),V3(C2,z1),V3(Bp,z1),V3(A,z1));q(V3(C2,z0),V3(D,z0),V3(A,z0),V3(Bp,z0))};
 const uprightQuad=(n,a,b,c,d)=>{Q4(n,a,b,c,d,[a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1]])};
 // ---- textures
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 let sd=20161016;const rr=()=>{sd=Math.imul(sd,1664525)+1013904223|0;return(sd>>>0)/4294967296};// own PRNG: never touch the shared rnd()
 const speck=(k,w,h,n,a)=>{for(let i=0;i<n;i++){k.fillStyle=`rgba(${rr()<.5?'70,60,45':'255,250,238'},${rr()*a})`;k.fillRect(rr()*w,rr()*h,1+rr()*2,1+rr()*2)}};
 const TS=hi?1024:512;
 const tFloor=cv(TS,TS,(k,w)=>{const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rr()*10;k.fillStyle=`rgb(${190+v},${181+v},${163+v})`;k.fillRect(i*s,j*s,s,s)}speck(k,w,w,5000,.16);k.fillStyle='rgba(116,106,90,.8)';for(let i=0;i<4;i++){k.fillRect(i*s,0,Math.max(1,w/512),w);k.fillRect(0,i*s,w,Math.max(1,w/512))}});tFloor.repeat.set(1/2.4,1/2.4);
 const tTile=cv(512,512,(k,w)=>{for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=rr()*9;k.fillStyle=`rgb(${212+v},${201+v},${181+v})`;k.fillRect(i*256,j*128,256,128)}speck(k,w,w,1800,.12);k.fillStyle='#978b77';for(let j=0;j<4;j++)k.fillRect(0,j*128,w,2);for(let i=0;i<2;i++)k.fillRect(i*256,0,2,w)});tTile.repeat.set(1/2.4,1/2.4);
 const tPanel=cv(256,256,(k,w)=>{k.fillStyle='#e9e2d3';k.fillRect(0,0,w,w);k.fillStyle='#b9b1a1';k.fillRect(0,0,w,2);k.fillRect(0,0,2,w)});tPanel.repeat.set(1/2.4,1/1.2);
 const tGran=cv(256,256,(k,w)=>{k.fillStyle='#8f8b84';k.fillRect(0,0,w,w);speck(k,w,w,5000,.35)});tGran.repeat.set(1,1);
 const tTread=cv(128,64,(k,w,h)=>{k.fillStyle='#34373b';k.fillRect(0,0,w,h);k.fillStyle='#74797e';for(let x=0;x<w;x+=6)k.fillRect(x,0,2,h);k.fillStyle='#e2b21a';k.fillRect(0,0,w,4);k.fillRect(0,0,4,h);k.fillRect(w-4,0,4,h)});
 // light pooled on the polished floor under the lamp rows (rows run along x every 3.2 m in the ticket hall)
 const tGlow=cv(64,256,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a0906');g.addColorStop(.36,'#1d1911');g.addColorStop(.5,'#6e6450');g.addColorStop(.64,'#1d1911');g.addColorStop(1,'#0a0906');k.fillStyle=g;k.fillRect(0,0,w,h)});tGlow.repeat.set(1/8,1/3.2);
 const tConc=new THREE.TextureLoader().load('tex/tc_conc_c.jpg');tConc.wrapS=tConc.wrapT=THREE.RepeatWrapping;tConc.colorSpace=THREE.SRGBColorSpace;tConc.anisotropy=ANISO;tConc.repeat.set(1/2.4,1/2.4);
 // ---- materials. `glow` stands in for the hall's own lamps (no real lights: they would cost every material in the city)
 // Indoor image-based light: scene.environment is the open sky, which turns a windowless hall blue, so these materials reflect a small lamp-lit room instead.
 const ROOM=QN==='low'?null:(()=>{const rs=new THREE.Scene(),bx=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);rs.add(m)};
  bx(new THREE.Color(.42,.37,.3),0,-2,0,40,.1,40);bx(new THREE.Color(.1,.1,.1),0,3,0,40,.1,40);for(const s of[-1,1]){bx(new THREE.Color(.5,.45,.37),s*20,.5,0,.1,5,40);bx(new THREE.Color(.9,.95,1),0,.5,s*20,40,5,.1)}for(let z=-16;z<=16;z+=4)bx(new THREE.Color(5,4.6,3.8),0,2.9,z,38,.1,.5);
  const pg=new THREE.PMREMGenerator(R),t=pg.fromScene(rs,.02).texture;pg.dispose();rs.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});return t})();
 const M=(c,o={},glow=.3)=>{const m=QN==='low'?new THREE.MeshLambertMaterial({color:c,...(o.map?{map:o.map}:{}),side:o.side||0}):new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:0,envMap:ROOM,envMapIntensity:.7,...o});
  m.emissive.set(glow?0xffe9c8:0).multiply(new THREE.Color(o.map?0xffffff:c)).multiplyScalar(glow);if(o.map&&glow)m.emissiveMap=o.map;return m};
 const MT={floor:M(0xffffff,{map:tFloor,roughness:.24,envMapIntensity:.55},.17),hfloor:M(0xffffff,{map:tFloor,roughness:.24,envMapIntensity:.55},.17),tile:M(0xffffff,{map:tTile,roughness:.5},.26),conc:M(0xe9e5dc,{map:tConc,roughness:.9},.2),panel:M(0xffffff,{map:tPanel},.5),
  gran:M(0xffffff,{map:tGran,roughness:.75},.16),steel:M(0xb9bec2,{roughness:.3,metalness:.75,envMapIntensity:1},.1),dark:M(0x565c58,{roughness:.55,envMapIntensity:.6},.14),black:M(0x15171a,{roughness:.5,envMapIntensity:.3},.05),white:M(0xf1f1ed,{roughness:.5},.28),
  mint:M(0xb9ddd6,{roughness:.6},.3),yellow:M(0xf2b705,{roughness:.45},.3),blue:M(0x1f8fd0,{roughness:.4},.35),red:M(0xc42a22,{roughness:.5},.3),navy:M(0x1c4687,{roughness:.45},.3),leaf:M(0x3d7434,{roughness:.8},.15),
  tread:M(0xffffff,{map:tTread,roughness:.5,metalness:.4},.12),rubber:M(0x17191b,{roughness:.55},.05),
  lamp:new THREE.MeshBasicMaterial({color:0xfff6df}),cove:new THREE.MeshBasicMaterial({color:0xffc65a}),
  glass:new THREE.MeshStandardMaterial({color:0xa9c4c8,roughness:.06,metalness:0,transparent:true,opacity:.26,side:THREE.DoubleSide,depthWrite:false})};
 MT.hfloor.emissiveMap=tGlow;MT.hfloor.emissive.set(0xffffff);
 // ---- sign atlas: every sign, board and screen shares one texture
 const AW=hi?4096:2048,AH=2048,PPM=hi?150:75,ac=document.createElement('canvas');ac.width=AW;ac.height=AH;const ak=ac.getContext('2d');let ax=0,ay=0,ah=0;const FNT='"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
 const patch=(w,h,draw)=>{const pw=Math.ceil(w*PPM),ph=Math.ceil(h*PPM);if(ax+pw+4>AW){ax=0;ay+=ah+4;ah=0}if(ay+ph>AH){console.warn('station_hall: sign atlas full');return[0,0,0,0]}
  ak.save();ak.translate(ax,ay);ak.beginPath();ak.rect(0,0,pw,ph);ak.clip();ak.scale(PPM,PPM);draw(ak,w,h);ak.restore();const r=[(ax+.5)/AW,1-(ay+ph-.5)/AH,(ax+pw-.5)/AW,1-(ay+.5)/AH];ax+=pw+4;ah=Math.max(ah,ph);return r};
 const T1=(k,t,x,y,s,c,al='left',mw)=>{k.font=`bold ${s}px ${FNT}`;k.fillStyle=c;k.textAlign=al;k.textBaseline='middle';mw?k.fillText(t,x,y,mw):k.fillText(t,x,y)};
 // face centre (x,y,z), size w×h, dir = the way it faces ('px','nx','pz','nz')
 const put=(r,x,y,z,w,h,dir)=>{const a=w/2,b=h/2,[u0,v0,u1,v1]=r,uv=[u0,v0,u1,v0,u1,v1,u0,v1];
  const P={pz:[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],nz:[[x+a,y-b,z],[x-a,y-b,z],[x-a,y+b,z],[x+a,y+b,z]],px:[[x,y-b,z+a],[x,y-b,z-a],[x,y+b,z-a],[x,y+b,z+a]],nx:[[x,y-b,z-a],[x,y-b,z+a],[x,y+b,z+a],[x,y+b,z-a]]}[dir];Q4('sign',...P,uv)};
 const WHT=['#f5f6f4','#1b2126'],BLK=['#14181b','#ffffff'],YEL=['#f7b500','#14181b'];
 // hanging light-box: segments [[zh,en,colours,share]…]
 const segs=(S0,w,h)=>patch(w,h,k=>{const tot=S0.reduce((s,a)=>s+(a[3]||1),0);let x=0;for(const[zh,en,[bg,fg],f=1]of S0){const sw=w*f/tot;k.fillStyle=bg;k.fillRect(x,0,sw+.02,h);T1(k,zh,x+sw/2,en?h*.38:h*.53,en?h*.46:h*.6,fg,'center',sw*.92);if(en)T1(k,en,x+sw/2,h*.8,h*.21,fg,'center',sw*.92);x+=sw}});
 const hang=(front,back,x,y,z,w,h,dir,top=CH)=>{const alongZ=dir[1]==='x',t=.09,o=dir[0]==='p'?1:-1,opp=(o>0?'n':'p')+dir[1];
  if(alongZ)B('steel',x-t,x+t,y-h/2-.03,y+h/2+.03,z-w/2-.03,z+w/2+.03);else B('steel',x-w/2-.03,x+w/2+.03,y-h/2-.03,y+h/2+.03,z-t,z+t);
  const e=(t+.012)*o;put(segs(front,w,h),x+(alongZ?e:0),y,z+(alongZ?0:e),w,h,dir);if(back)put(segs(back,w,h),x-(alongZ?e:0),y,z-(alongZ?0:e),w,h,opp);
  for(const s of[-.38,.38])alongZ?B('steel',x-.025,x+.025,y+h/2,top,z+s*w-.025,z+s*w+.025):B('steel',x+s*w-.025,x+s*w+.025,y+h/2,top,z-.025,z+.025)};
 const plate=(s,x,y,z,w,h,dir)=>put(segs(s,w,h),x,y,z,w,h,dir);
 // LED departures board as in the photos: white cabinet, black windows, red/green/amber dots
 const RW={s:[['125','潮州','山線','自強','12:15','1B'],['2163','新營','山線','區間','12:18','1A'],['3217','潮州','山線','區間快','12:42','1B'],['2612','大甲','成追線','區間','13:02','1A']],n:[['3148','后里','山線','區間','12:35','2A'],['2184','苗栗','山線','區間','12:38','2A'],['118','七堵','山線','自強','12:56','2B'],['2190','豐原','山線','區間','13:05','2A']]};
 const led=(title,rows,w,h)=>patch(w,h,k=>{k.fillStyle='#eceae2';k.fillRect(0,0,w,h);const n=rows.length+1.6,rh=h/n,tw=w*.09;T1(k,title[0],tw/2,h*.3,rh*.95,'#1b2126','center',tw);T1(k,title[1]||'',tw/2,h*.52,rh*.95,'#1b2126','center',tw);const cw=(w-tw)/6;['車次','開往','經由','車種','時間','月台'].forEach((t,i)=>T1(k,t,tw+cw*(i+.5),rh*.55,rh*.6,'#1b2126','center',cw*.9));
  rows.forEach((r,j)=>{const y=rh*(1.05+j);k.fillStyle='#0a0c0b';k.fillRect(tw,y,w-tw-w*.015,rh*.9);r.forEach((t,i)=>T1(k,t,tw+cw*(i+.5),y+rh*.47,rh*.72,['#ff5a3c','#5fe37a','#5fe37a','#ff5a3c','#ffc13a','#5fe37a'][i],'center',cw*.9))});k.fillStyle='#0a0c0b';k.fillRect(tw,rh*(rows.length+1.05),w-tw-w*.015,rh*.45);T1(k,'請旅客注意列車與月台間隙，小心上下車',tw+.1,rh*(rows.length+1.28),rh*.36,'#ff5a3c')});
 const board=(tex,x,y,z,w,h,dir,top)=>{const o=dir[0]==='p'?1:-1,t=.1;if(dir[1]==='x')B('white',x-t,x+t,y-h/2-.04,y+h/2+.04,z-w/2-.04,z+w/2+.04);else B('white',x-w/2-.04,x+w/2+.04,y-h/2-.04,y+h/2+.04,z-t,z+t);const e=(t+.012)*o;put(tex,x+(dir[1]==='x'?e:0),y,z+(dir[1]==='x'?0:e),w,h,dir);
  if(top)for(const s of[-.4,.4])dir[1]==='x'?B('steel',x-.03,x+.03,y+h/2,top,z+s*w-.03,z+s*w+.03):B('steel',x+s*w-.03,x+s*w+.03,y+h/2,top,z-.03,z+.03)};

 // ---- floors, ceiling
 const WL=OPEN,EX=[H2[4][0]+SDX,H2[4][1]+SDX,H2[4][2]+SDZ,H2[4][3]+SDZ];// OPEN is already in world coordinates here (see west_entrance.js)
 const cut=(x0,x1,z0,z1,H,f)=>{const xs=[...new Set([x0,x1,...H.flatMap(h=>[h[0],h[1]])])].filter(x=>x>=x0&&x<=x1).sort((a,b)=>a-b);for(let i=1;i<xs.length;i++){const a=xs[i-1],b=xs[i];let z=z0;for(const h of H.filter(h=>h[0]<=a&&h[1]>=b&&h[3]>z0&&h[2]<z1).sort((p,q)=>p[2]-q[2])){if(h[2]>z)f(a,b,z,h[2]);z=Math.max(z,h[3])}if(z<z1)f(a,b,z,z1)}};
 cut(X0,GX,Z0,Z1,[EX],(a,b,c,d)=>up('floor',a,b,c,d,Y));up('hfloor',GX,HX+3.5,Z0,Z1,Y);
 // ticket hall: dark metal baffles with rows of tube lamps, all running along the tracks
 down('black',GX,HX+3.5,Z0,Z1,CH+.13);for(let z=Z0+.25;z<Z1;z+=hi?.4:.8)B('dark',GX,HX+3.5,CH-.05,CH+.12,z-.035,z+(hi?.035:.1),'pypxnx');
 for(let z=Z0+1.6;z<Z1;z+=3.2){B('white',GX,HX,CH-.02,CH+.1,z-.34,z+.34,'py');for(let x=GX+.6;x<HX-2;x+=3.3)down('lamp',x,x+2.7,z-.2,z+.2,CH-.035)}
 // paid area and the south lobby: light panels, dark beams with downlights, warm coves along the beams
 cut(X0,GX,Z0,Z1,WL,(a,b,c,d)=>down('panel',a,b,c,d,CH));
 for(let z=Z0+3.2;z<Z1;z+=4.6){let x=X0;const end=GX,blk=WL.filter(w=>w[2]<z+.65&&w[3]>z-.65).sort((a,b)=>a[0]-b[0]);const run=(a,b)=>{if(b-a<.5)return;B('dark',a,b,CH-.28,CH,z-.55,z+.55,'py');for(const s of[-1,1])down('cove',a,b,z+s*.72-.1,z+s*.72+.1,CH-.01);for(let q=a+1.2;q<b-.4;q+=3.4)down('lamp',q,q+.24,z-.12,z+.12,CH-.29)};
  for(const w of blk){run(x,w[0]);x=w[1]}run(x,end)}
 // concrete columns on the 12 m grid
 for(const x of[101,125,149,161,173,185])for(const z of[17.9,33.6,40.8,49,57.2,66.4]){if((x===161&&z>50)||(x===101&&(z===40.8||z>57))||(x<164&&z>60&&x!==125&&x!==149))continue;const r=x>GX?.62:.55;B('conc',x-r,x+r,Y,CH+.1,z-r,z+r,'pyny');col(x-r,x+r,z-r,z+r,L2,CH)}

 // ---- walls
 const wall=(n,x0,x1,z0,z1,y0=Y,y1=CH+.12)=>{B(n,x0,x1,y0,y1,z0,z1,'ny');if(y0<L2+1.9)col(x0,x1,z0,z1,y0,y1)};
 const rail=(x0,x1,z0,z1,y=Y,h=1.15)=>{const ax=x1-x0>z1-z0;B('glass',x0+(ax?0:.04),x1-(ax?0:.04),y+.08,y+h-.05,z0+(ax?.04:0),z1-(ax?.04:0),'pyny');B('steel',x0,x1,y+h-.05,y+h,z0,z1);B('steel',x0,x1,y,y+.08,z0,z1);const L=ax?x1-x0:z1-z0,n=Math.max(1,Math.round(L/1.8));for(let i=0;i<=n;i++){const t=i/n*(L-.06);ax?B('steel',x0+t,x0+t+.06,y,y+h,z0,z1):B('steel',x0,x1,y,y+h,z0+t,z0+t+.06)}col(x0,x1,z0-(ax?.05:0),z1+(ax?.05:0),y-.3,y+h+.1)};
 // gate line x 164
 wall('tile',GX-.15,GX+.15,17.4,41);wall('tile',GX-.15,GX+.15,57.4,67.6);B('steel',GX-.2,GX+.2,L2+3.15,CH+.1,41,57.4);
 for(const z of[41,57.25])B('steel',GX-.24,GX+.24,Y,L2+3.2,z-.12,z+.12);
 rail(WX,GX,17.4,17.5);// forecourt side of the paid area: open above a glass balustrade (platform 3 is seen from the forecourt)
 // 復興路 side: glazed above a low rail, exit 2 runs behind it
 B('glass',117,157.6,Y,CH,67.5,67.56,'pyny');for(let x=117;x<=157.7;x+=2.9)B('steel',x-.05,x+.05,Y,CH,67.44,67.62);for(const y of[Y+.05,L2+1.1,L2+3])B('steel',117,157.6,y,y+.08,67.45,67.61);col(X0,GX,67.4,67.7,L2,CH);wall('tile',X0,117,67.45,67.6);
 wall('tile',X0,142.4,Z1-.12,Z1,Y);wall('tile',142.3,142.45,67.6,Z1-.1);
 rail(142.5,HX,72.72,72.8);rail(159.95,160.05,67.6,69.1);
 // ---- main gates: four gate lanes beside the fare office, then card pillars, wheelchair lane by the wall
 const gate=(x,z)=>{B('steel',x-.75,x+.75,Y,Y+.18,z-.13,z+.13);B('navy',x-.75,x+.75,Y+.18,Y+.86,z-.13,z+.13);B('black',x-.72,x+.72,Y+.86,Y+1.02,z-.14,z+.14);for(const s of[-1,1]){B('yellow',x+s*.62-.13,x+s*.62+.13,Y+.5,Y+1.0,z-.145,z+.145);B('lamp',x+s*.4-.07,x+s*.4+.07,Y+1.02,Y+1.05,z-.07,z+.07)}col(x-.75,x+.75,z-.13,z+.13,L2,Y+1)};
 const flap=(x,z)=>{for(const s of[-1,1])B('yellow',x-.03,x+.03,Y+.55,Y+.85,z+s*.36-.14,z+s*.36+.14)};
 const pillar=(x,z)=>{B('blue',x-.14,x+.14,Y,Y+1.5,z-.17,z+.17);B('black',x-.15,x+.15,Y+1.02,Y+1.2,z-.12,z+.12);B('yellow',x-.147,x+.147,Y+.72,Y+.86,z-.1,z+.1);col(x-.14,x+.14,z-.17,z+.17,L2,Y+1.4)};
 for(let i=0;i<5;i++)gate(GX,57-i*1.14);for(let i=0;i<4;i++)if(i%2)flap(GX,56.43-i*1.14);for(let i=0;i<4;i++)pillar(GX,50.7-i*1.75);rail(GX-.05,GX+.05,41.1,43.6);
 for(let i=0;i<5;i++)gate(WX,56.6-i*1.14);pillar(WX,50.4);pillar(WX,48.75);flap(WX,55);
 hang([['剪票口','Ticket Gate',WHT,1.2],['無障礙專用通道','Wheelchair Passageway',WHT,1.3]],[['← 出口 臺灣大道・轉運中心','Taiwan Blvd. / Transfer Center',YEL,1.6],['無障礙通道','',WHT,.8],['出口 復興路 →','Exit  Fuxing Rd.',YEL,1.2]],GX,L2+2.85,49.2,9,.5,'px',CH);
 board(led(['南','下'],RW.s,4.4,1.35),GX+.32,L2+3.62,54.2,4.4,1.35,'px');board(led(['北','上'],RW.n,4.4,1.35),GX+.32,L2+3.62,46.2,4.4,1.35,'px');
 // ---- fare office (補票處) beside the main gates, windows to the gates and to the paid area
 wall('tile',157.6,GX-.15,57.4,57.6);wall('tile',157.6,157.8,57.6,67.45);
 const win=(axis,p,a,b,o,sh=1.02)=>{// staffed window: dark opening with lit interior, black counter; o = outward sign
  const N=o>0?'p':'n',e=.02*o;if(axis==='z'){B('cove',a,b,Y+sh+.05,Y+2.1,p+(o>0?.005:-.02),p+(o>0?.02:-.005));B('glass',a,b,Y+sh,Y+2.15,p+e*2,p+e*2+.01);B('black',a-.15,b+.15,Y+sh-.12,Y+sh,p+Math.min(0,o*.42),p+Math.max(0,o*.42));for(let x=a;x<=b+.01;x+=(b-a)/Math.max(1,Math.round((b-a)/1.6)))B('steel',x-.03,x+.03,Y+sh,Y+2.18,p+Math.min(0,o*.08),p+Math.max(0,o*.08));B('steel',a-.05,b+.05,Y+2.12,Y+2.22,p+Math.min(0,o*.1),p+Math.max(0,o*.1))}
  else{B('cove',p+(o>0?.005:-.02),p+(o>0?.02:-.005),Y+sh+.05,Y+2.1,a,b);B('glass',p+e*2,p+e*2+.01,Y+sh,Y+2.15,a,b);B('black',p+Math.min(0,o*.42),p+Math.max(0,o*.42),Y+sh-.12,Y+sh,a-.15,b+.15);for(let z=a;z<=b+.01;z+=(b-a)/Math.max(1,Math.round((b-a)/1.6)))B('steel',p+Math.min(0,o*.08),p+Math.max(0,o*.08),Y+sh,Y+2.18,z-.03,z+.03);B('steel',p+Math.min(0,o*.1),p+Math.max(0,o*.1),Y+2.12,Y+2.22,a-.05,b+.05)}};
 win('z',57.4,158.4,161.6,-1);plate([['補票處','Fare Adjustment',WHT]],160,L2+2.85,57.36,2.6,.55,'nz');B('steel',162.3,163.2,Y,Y+2.1,57.36,57.4);
 // south fare office + south ticket windows
 wall('tile',109.6,116.6,57.4,57.6);wall('tile',109.6,109.8,57.6,67.45);wall('tile',116.4,116.6,57.6,67.45);win('z',57.4,112.6,115.6,-1);plate([['補票處','Fare Adjustment',WHT]],114.1,L2+2.85,57.36,2.4,.5,'nz');win('x',109.6,59.2,62.4,-1);plate([['售票處','Tickets',WHT]],109.56,L2+2.9,60.8,2.8,.55,'nx');
 wall('tile',WX-.15,WX+.15,17.4,47.6);B('steel',WX-.2,WX+.2,L2+3.15,CH+.1,47.6,57.4);board(led(['往','北'],RW.n,3.6,1.1),WX-.32,L2+3.6,52.5,3.6,1.1,'nx');
 hang([['↑ 出口 1','Exit 1',YEL,1.4],['無障礙專用通道','Wheelchair Passageway',WHT,1]],[['剪票口','Ticket Gate',WHT]],WX,L2+2.85,52.5,6,.5,'px',CH);
 // restrooms on the paid side, next to platform 2's south flight
 for(const[z,t,en,c]of[[37.2,'男','Men','navy'],[39.6,'無障礙','Accessible','white'],[42,'女','Women','red']]){B('steel',WX+.15,WX+.2,Y,Y+2.15,z-.55,z+.55);plate([[t,en,[c==='navy'?'#1c4687':c==='red'?'#c42a22':'#2b7f6d','#fff']]],WX+.23,L2+2.5,z,.9,.42,'px')}
 // ---- ticket hall fittings. +x side: ticket counter with the big screens, service counter in mint green, reserved-seat machines in an alcove
 wall('white',HX,HX+.3,30.3,49.6);win('x',HX,31.6,48.3,-1,1.05);B('black',HX-.24,HX,L2+2.45,L2+4.05,31.2,48.6);
 const scr=(t,rows)=>patch(5.6,1.4,(k,w,h)=>{k.fillStyle='#0c1c3c';k.fillRect(0,0,w,h);const g=k.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#8fd0ee');k.fillStyle=g;k.fillRect(0,0,w,h*.24);T1(k,'臺中車站  '+t,.15,h*.125,h*.15,'#17355f');rows.forEach((r,j)=>{k.fillStyle=j%2?'#122a55':'#0c1c3c';k.fillRect(0,h*(.25+j*.185),w,h*.185);r.forEach((v,i)=>T1(k,v,w*(.08+i*.165),h*(.345+j*.185),h*.125,i===5?'#8be28b':'#fff','center'))})});
 put(scr('南下 Southbound',RW.s),HX-.255,L2+3.25,35.2,5.6,1.4,'nx');put(scr('北上 Northbound',RW.n),HX-.255,L2+3.25,44.6,5.6,1.4,'nx');
 put(patch(1.5,1.4,(k,w,h)=>{k.fillStyle='#15181c';k.fillRect(0,0,w,h);k.fillStyle='#f7f7f2';k.beginPath();k.arc(w/2,h/2,.58,0,7);k.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;k.fillStyle='#222';k.fillRect(w/2+Math.cos(a)*.5-.02,h/2+Math.sin(a)*.5-.02,.04,.04)}k.strokeStyle='#222';k.lineWidth=.045;k.beginPath();k.moveTo(w/2-.26,h/2-.18);k.lineTo(w/2,h/2);k.lineTo(w/2+.12,h/2-.42);k.stroke()}),HX-.255,L2+3.25,39.9,1.5,1.4,'nx');
 for(let i=0;i<8;i++){plate([[String(i+1),'',['#1c4f9c','#fff']]],HX-.09,L2+2.28,32.6+i*2.08,.3,.3,'nx');if(i%2===0)CLERKS.push([HX+.9,32.6+i*2.08,Math.PI/2,L2])}
 // queue rails
 for(const z of[34.6,38.8,43,47.2]){for(const x of[HX-1.6,HX-3.2]){B('steel',x-.04,x+.04,Y,Y+.95,z-.04,z+.04);B('steel',x-.16,x+.16,Y,Y+.03,z-.16,z+.16)}B('red',HX-3.2,HX-1.6,Y+.86,Y+.92,z-.012,z+.012)}
 wall('mint',HX,HX+.3,49.6,55.4);win('x',HX,50.8,54.2,-1);plate([['旅客服務中心','Information Center',WHT]],HX-.03,L2+2.75,52.5,3.4,.55,'nx');plate([['無障礙專用窗口','Disabled Only',WHT]],HX-.03,L2+3.45,52.5,3.4,.5,'nx');CLERKS.push([HX+.9,52.5,Math.PI/2,L2]);
 const kiosk=(x,z,o)=>{B('white',x-.42,x+.42,Y,Y+1.95,z-.5,z+.5);const f=x+o*.42,b=(n,y0,y1,z0,z1,t=.02)=>B(n,Math.min(f,f+o*t),Math.max(f,f+o*t),Y+y0,Y+y1,z+z0,z+z1);b('navy',0,.75,-.5,.5,.03);b('black',1.15,1.55,-.36,.12);b('steel',.86,1.05,-.3,.3,.05);b('blue',1.15,1.5,.2,.4,.04);b('lamp',1.2,1.5,-.32,.08,.026);col(x-.42,x+.42,z-.5,z+.5,L2,Y+1.9)};
 wall('tile',HX+3.2,HX+3.4,55.4,67.6);wall('tile',HX,HX+3.4,55.2,55.4);wall('tile',HX,HX+3.4,67.6,67.8);B('panel',HX-.05,HX+3.2,L2+2.5,CH+.1,55.4,67.6);plate([['對號列車自動售票機','Reserved Ticket Vending Machine',WHT]],HX-.08,L2+2.95,61.5,6,.62,'nx');for(let i=0;i<5;i++)kiosk(HX+2.6,57.3+i*2.1,-1);
 wall('tile',HX,HX+.3,67.8,72.7);
 // booth face to the hall: pale blue mural wall with six ticket machines (left of the gates when facing them)
 put(patch(9.8,3.3,(k,w,h)=>{k.fillStyle='#bfe0ea';k.fillRect(0,0,w,h);T1(k,'自動售票機  Ticket Vending Machine',w/2,.24,.26,'#1b3a63','center');
  k.strokeStyle='#3d5f80';k.lineWidth=.03;k.beginPath();k.moveTo(.5,.62);k.lineTo(w-.5,.62);k.stroke();['基隆','臺北','桃園','新竹','苗栗','豐原','臺中','彰化','嘉義','臺南','高雄','屏東'].forEach((s,i)=>{const x=.6+i*(w-1.2)/11;k.fillStyle=s==='臺中'?'#d33':'#fff';k.beginPath();k.arc(x,.62,.07,0,7);k.fill();k.stroke();T1(k,s,x,.84,.14,'#1b3a63','center')});
  k.fillStyle='#7db75a';k.beginPath();k.moveTo(0,h);for(let i=0;i<=20;i++)k.lineTo(w*i/20,h-.42-.16*Math.sin(i*1.1)-.1*Math.sin(i*2.7));k.lineTo(w,h);k.fill();k.fillStyle='#4e8f43';for(let i=0;i<9;i++){k.beginPath();k.arc(.6+i*1.1,h-.42,.2,0,7);k.fill()}k.fillStyle='#a8543a';k.fillRect(6.6,h-.62,1.5,.4);k.fillStyle='#4a5158';k.beginPath();k.moveTo(6.45,h-.62);k.lineTo(7.35,h-.98);k.lineTo(8.25,h-.62);k.fill();T1(k,'TAICHUNG STATION',4.2,h-.2,.22,'#fff','center')}),GX+.17,Y+1.65,62.5,9.8,3.3,'px');
 for(let i=0;i<6;i++){const z=58.9+i*1.2;B('steel',GX+.16,GX+.3,Y+.82,Y+2.02,z-.56,z+.56);B('white',GX+.3,GX+.33,Y+.9,Y+1.92,z-.48,z+.48);B('black',GX+.33,GX+.34,Y+1.42,Y+1.8,z-.4,z+.06);B('navy',GX+.33,GX+.34,Y+.95,Y+1.3,z-.4,z+.4);for(let q=0;q<4;q++)B(q%2?'red':'lamp',GX+.33,GX+.345,Y+1.45+q*.09,Y+1.5+q*.09,z+.14,z+.38)}B('black',GX+.16,GX+.62,Y+.74,Y+.82,58.2,65.6);
 // timetable stands and full-height posters on the wall right of the gates
 const poster=(t,s,c1,c2)=>patch(1.3,1.9,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(1,c2);k.fillStyle=g;k.fillRect(0,0,w,h);k.fillStyle='rgba(255,255,255,.16)';for(let i=0;i<5;i++){k.beginPath();k.arc(w*(.1+i*.22),h*(.9-.06*(i%2)),.34,0,7);k.fill()}T1(k,t,w/2,h*.3,.24,'#fff','center',w*.9);T1(k,s,w/2,h*.43,.1,'#fff','center',w*.9)});
 const tt=patch(1.3,1.9,(k,w,h)=>{k.fillStyle='#143a72';k.fillRect(0,0,w,h);T1(k,'臺中站列車時刻表',w/2,.16,.13,'#ffd75a','center');k.fillStyle='#fbfbf6';k.fillRect(.06,.3,w-.12,h-.36);for(let c=0;c<2;c++)for(let r=0;r<22;r++){const x=.09+c*.58,y=.34+r*.068;k.fillStyle=r===0?(c?'#d8782c':'#2f8f5b'):r%2?'#e3ecdf':'#f7f1df';k.fillRect(x,y,.54,.06);if(r)for(let q=0;q<4;q++){k.fillStyle=rr()<.2?'#c22':'#333';k.fillRect(x+.03+q*.13,y+.02,.08,.02)}}});
 const PO=[poster('臺中公園 湖心亭','Taichung Park','#e58a4b','#5a3b78'),poster('高美濕地','Gaomei Wetlands','#f3b04c','#a33b52'),poster('綠空鐵道','Green Rail Trail','#4da06a','#1f4f58')];
 [[22,PO[0]],[25.2,PO[1]],[28.4,PO[2]],[36.2,tt],[38.2,tt]].forEach(([z,p])=>{B('steel',GX+.15,GX+.2,Y+.55,Y+2.6,z-.72,z+.72);put(p,GX+.215,Y+1.57,z,1.3,1.9,'px')});plate([['1・2・3 月台','Platforms 1 / 2 / 3',BLK],['↓ 剪票口','Ticket Gate',WHT]],GX+.18,L2+3.3,32,4.4,.55,'px');
 for(const[x,z,p]of[[173,33.6,PO[1]],[185,49,PO[0]],[173,57.2,PO[2]],[185,33.6,tt]]){put(p,x-.64,Y+1.35,z,1.1,1.7,'nx');put(p,x+.64,Y+1.35,z,1.1,1.7,'px')}
 // hanging signs over the hall
 hang([['1出口 ↑','',YEL,.6],['↑ 剪票口','Ticket Gate',WHT,1],['↑ 月台','Platform',BLK,1],['售票處','Tickets',WHT,.9]].slice(1),[['售票處 ↑','Tickets',WHT],['出口 5・7 ←','Exit  Taiwan Blvd.',YEL],['出口 2 →','Exit  Fuxing Rd.',YEL]],181,L2+3.05,49,8.4,.62,'px');
 hang([['↑ 售票大廳','Ticket Hall',WHT,1],['↑ 剪票口','Ticket Gate',WHT,1],['↑ 出口 2 復興路','Exit 2  Fuxing Rd.',YEL,1.2]],[['↑ 臺中轉運中心','Transfer Center',BLK,1.3],['出口 5・7 ↑','Exit 5 / 7',YEL,1]],179,L2+3.05,20.2,8.4,.62,'nz');
 hang([['出口 2 復興路 ↑','Exit 2  Fuxing Rd.',YEL]],null,166,L2+3.05,67,4.2,.6,'nz');
 // convenience: bento shop in the corner by the forecourt (臺鐵便當本舖), planters
 beginXF({tx:0,tz:0,ox:0,oz:0,c:1,s:0,k:1});YB=L2;shop({x0:HX,x1:205,z0:18,z1:30.2},'nx','臺鐵便當本舖','#1d4f9c','bento');YB=0;endXF();
 const plant=(x,z)=>{B('conc',x-.42,x+.42,Y,Y+.55,z-.42,z+.42,'ny');for(let i=0;i<14;i++){const a=i*2.4,r=.5+rr()*.35,h=.9+rr()*.6,dx=Math.cos(a),dz=Math.sin(a),w=.09;Q4('leaf',[x-dz*w,Y+.5,z+dx*w],[x+dz*w,Y+.5,z-dx*w],[x+dx*r+dz*w*.3,Y+h,z+dz*r-dx*w*.3],[x+dx*r-dz*w*.3,Y+h,z+dz*r+dx*w*.3])}col(x-.42,x+.42,z-.42,z+.42,L2,Y+1)};
 plant(171.6,20);plant(187,20);plant(129.2,49);plant(144.8,49);

 // ---- stairs and escalators. s=+1 rises toward +x, −1 toward −x; st/es = z ranges
 const esc=(xa,ya,s,z0,z1,run,H)=>{const w=z1-z0,P=t=>[xa+s*t*run,ya+t*H],n=Math.round(H/.2),cz=(z0+z1)/2;
  for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n),x0=a[0],x1=b[0],y=b[1]-H/n*.5+.02,yb=y-H/n;// grooved tread + riser
   Q4('tread',...(s>0?[[x0,y,z0+.14],[x0,y,z1-.14],[x1,y,z1-.14],[x1,y,z0+.14]].map(v=>v):[[x0,y,z1-.14],[x0,y,z0+.14],[x1,y,z0+.14],[x1,y,z1-.14]]));Q4('rubber',...(s>0?[[x0,yb,z0+.14],[x0,yb,z1-.14],[x0,y,z1-.14],[x0,y,z0+.14]]:[[x0,yb,z1-.14],[x0,yb,z0+.14],[x0,y,z0+.14],[x0,y,z1-.14]]))}
  const a=P(0),b=P(1),e=.75*s;
  for(const z of[z0+.07,z1-.07]){bar('steel',a[0],a[1]+.12,b[0],b[1]+.12,z,.34,.14);uprightQuad('glass',[a[0]-e,a[1]+.1,z],[b[0]+e,b[1]+.1,z],[b[0]+e,b[1]+.92,z],[a[0]-e,a[1]+.92,z]);
   bar('rubber',a[0],a[1]+.98,b[0],b[1]+.98,z,.07,.09);bar('rubber',a[0]-e*1.2,a[1]+.98,a[0],a[1]+.98,z,.07,.09);bar('rubber',b[0],b[1]+.98,b[0]+e*1.2,b[1]+.98,z,.07,.09);
   for(const[p,d]of[[a,-1],[b,1]]){const X=p[0]+d*e*1.2;B('rubber',X-.045,X+.045,p[1]+.25,p[1]+1.01,z-.045,z+.045);B('steel',Math.min(p[0],X),Math.max(p[0],X),p[1],p[1]+.28,z-.07,z+.07)}}
  for(const[p,d]of[[a,-1],[b,1]]){const X=p[0]+d*s*1.05;up('steel',Math.min(p[0],X),Math.max(p[0],X),z0+.14,z1-.14,p[1]+.012)}return cz&&w};
 const steps=(xa,ya,s,z0,z1,run,H)=>{const n=Math.round(H/.166),d=run/n,h=H/n;for(let i=0;i<n;i++){const x0=xa+s*i*d,x1=x0+s*d,y=ya+i*h;Q4('gran',...(s>0?[[x0,y,z0],[x0,y,z1],[x0,y+h,z1],[x0,y+h,z0]]:[[x0,y,z1],[x0,y,z0],[x0,y+h,z0],[x0,y+h,z1]]),[0,0,z1-z0,0,z1-z0,h,0,h]);
   up('gran',Math.min(x0,x1),Math.max(x0,x1),z0,z1,y+h);const e=x0+s*.05;up('dark',Math.min(x0,e),Math.max(x0,e),z0,z1,y+h+.004)}
  for(const z of[z0+.05,z1-.05]){for(const o of[.55,.9])bar('steel',xa,ya+o,xa+s*run,ya+H+o,z,.045,.045);for(let i=0;i<=6;i++){const x=xa+s*run*i/6,y=ya+H*i/6;B('steel',x-.02,x+.02,y,y+.9,z-.02,z+.02)}}};
 // one bank (stairs + escalators side by side): soffit, clad flanks, colliders, walkable strip
 const bank=(xa,ya,s,run,H,parts,{soffit='white',flank='tile',yb=null}={})=>{const zs=parts.flatMap(p=>[p[1],p[2]]),z0=Math.min(...zs),z1=Math.max(...zs),xb=xa+s*run;
  parts.forEach(([k,a,b])=>(k==='e'?esc:steps)(xa,ya,s,a,b,run,H));
  const lo=[xa+s*.9,ya],hiP=[xb,ya+H-.45];{const a=[lo[0],lo[1],z0],b=[hiP[0],hiP[1],z0],c=[hiP[0],hiP[1],z1],d=[lo[0],lo[1],z1];s>0?Q4(soffit,a,b,c,d,[0,0,run,0,run,z1-z0,0,z1-z0]):Q4(soffit,b,a,d,c,[0,0,run,0,run,z1-z0,0,z1-z0])}
  for(const[z,o]of[[z0-.06,-1],[z1+.06,1]]){// flank: solid cheek from the soffit to the string, closed down to the floor where headroom is under 2.1 m
   const xs=xa+s*run*Math.min(1,2.55/H),q=(a,b,c,d)=>(o>0)===(s>0)?uprightQuad(flank,a,b,c,d):uprightQuad(flank,b,a,d,c);const f=(x,dy)=>[x,ya+(x-xa)/(xb-xa)*H+dy,z];
   q([xa,ya,z],[xs,ya,z],f(xs,.1),f(xa,.1));q(f(xs,-.55),f(xb,-.55),f(xb,.1),f(xs,.1));
   for(let i=0;i<Math.ceil(run);i++){const a=xa+s*i,b=xa+s*Math.min(run,i+1),y=ya+Math.min(run,i+1)/run*H;col(Math.min(a,b),Math.max(a,b),z-.07,z+.07,Math.max(ya-.2,y-H/run-1.1),y+.9)}}
  {const xs=xa+s*run*Math.min(1,2.55/H),e=s*.05;B(flank,Math.min(xs,xs+e),Math.max(xs,xs+e),ya,ya+2.05,z0,z1);const p=.25;for(let i=1;i<parts.length;i++){const zc=(parts[i-1][2]+parts[i][1])/2;for(let j=0;j<Math.ceil(run);j++){const a=xa+s*j,b=xa+s*Math.min(run,j+1),y=ya+Math.min(run,j+1)/run*H;col(Math.min(a,b),Math.max(a,b),zc-.04,zc+.04,y-H/run-1.1,y+p+.4)}bar('steel',xa,ya+.1,xb,ya+H+.1,zc,.3,Math.max(.06,parts[i][1]-parts[i-1][2]))}
   col(Math.min(xs,xs+e*4),Math.max(xs,xs+e*4),z0,z1,ya-.1,ya+1.3)}
  STAIRS.push({x0:Math.min(xa,xb),x1:Math.max(xa,xb),z0,z1,y0:ya-.09,y1:ya+H,ax:'x',rev:s<0})};
 const HP=PY-Y,RUN=14;
 // platform k: z centre, stair z range, escalator z range (escalators on the outer side of the aisle, as in the photos)
 const PF=[{n:'1',zc:60.25,st:[58.1,60.6],es:[60.8,62.4],dir:'南下月台',en:'Southbound',dest:'彰化・嘉義・臺南・高雄方向',a:'1A',b:'1B'},{n:'2',zc:45.5,st:[45.1,47.7],es:[43.4,44.9],dir:'北上月台',en:'Northbound',dest:'豐原・苗栗・新竹・臺北方向',a:'2A',b:'2B'},{n:'3',zc:28.5,st:[28.1,30.7],es:[26.4,27.9],dir:'第3月台',en:'Platform 3',dest:'依現場公告',a:'3',b:''}];
 for(const p of PF)for(const s of[-1,1]){const foot=137+s*5.5,one=p.n==='3'&&s<0,parts=[['s',...p.st]];if(!one)parts.push(['e',...p.es]);parts.sort((a,b)=>a[1]-b[1]);
  bank(foot,Y,s,RUN,HP,parts);const top=foot+s*RUN,W=WL.find(w=>w[2]<p.zc&&w[3]>p.zc&&(s>0?w[1]>140:w[0]<130));
  // well: lining through the deck, balustrade on the platform
  const[wx0,wx1,wz0,wz1]=W,xo=s>0?wx0:wx1;B('white',wx0,wx1,CH-.02,PY-.02,wz0-.02,wz0+.02,'pyny');B('white',wx0,wx1,CH-.02,PY-.02,wz1-.02,wz1+.02,'pyny');B('white',xo-.02,xo+.02,CH-.02,PY-.02,wz0,wz1,'pyny');{const xt=s>0?wx1:wx0;B('white',xt-.03,xt+.03,CH-.02,PY-.02,wz0,wz1,'pyny')}
  if(one){rail(wx0,wx1,26.2,27.95,PY-.02,1.1);col(wx0,wx1,26.2,28,PY-1,PY+1.2)}
  rail(wx0,wx1,wz0-.09,wz0,PY);rail(wx0,wx1,wz1,wz1+.09,PY);rail(xo-.05,xo+.05,wz0,wz1,PY);
  // 2F: hanging sign at the foot (black, as built), direction plates and an LED strip on the column beside the stair
  hang([[`↑ ${p.n} 月台`,`Platform ${p.n}`,BLK,1],[p.dest,p.en,BLK,1.5]],[['剪票口・出口','Ticket Gate / Exit',YEL]],foot-s*.6,L2+3.05,p.zc,4.4,.62,s>0?'nx':'px');
  // platform: frame with the exit sign and the departures boards for both tracks
  const xf=top+s*2.2,d=s>0?'px':'nx',nd=s>0?'nx':'px';for(const z of[p.zc-2.6,p.zc+2.6]){B('white',xf-.09,xf+.09,PY,PY+3.7,z-.09,z+.09);col(xf-.12,xf+.12,z-.12,z+.12,PY,PY+3.6)}B('white',xf-.1,xf+.1,PY+3.55,PY+3.75,p.zc-3.6,p.zc+3.6);
  hang([['電梯 ↑','Elevator',WHT,1],['↓ 出口','Exit',YEL,1.1],['電梯 ↑','Elevator',WHT,1]],[['臺中','Taichung',WHT]],xf,PY+2.75,p.zc,4.2,.46,d,PY+3.55);
  const R1=p.n==='2'?RW.n:RW.s;if(p.b)for(const[z,t]of[[p.zc+2.1,p.a],[p.zc-2.1,p.b]]){const tex=led([t,''],R1.filter(r=>r[5]===t).slice(0,2),2.7,.72);board(tex,xf,PY+4.2,z,2.7,.72,d)}}
 // lifts: tiled shaft on 2F, glass and white steel on the platform, stainless doors both ways
 for(const p of PF){const z0=p.zc-1.35,z1=p.zc+1.35;B('tile',135.6,138.4,Y,CH+.1,z0,z1,'pyny');col(135.6,138.4,z0,z1,L2,PY+3);B('glass',135.7,138.3,PY,PY+2.9,z0+.1,z1-.1,'pyny');for(const x of[135.6,138.26])for(const z of[z0,z1-.14])B('white',x,x+.14,PY,PY+2.95,z,z+.14);B('white',135.5,138.5,PY+2.9,PY+3.1,z0-.1,z1+.1);B('dark',135.9,138.1,PY,PY+2.4,z0+.4,z1-.4);
  for(const[y,h]of[[Y,2.25],[PY,2.25]])for(const[x,o]of[[135.6,-1],[138.4,1]]){B('steel',x+Math.min(0,o*.06),x+Math.max(0,o*.06),y,y+h,p.zc-.62,p.zc+.62);B('black',x+Math.min(.0,o*.07),x+Math.max(.0,o*.07),y,y+h,p.zc-.008,p.zc+.008)}
  for(const[x,d]of[[135.52,'nx'],[138.48,'px']])plate([[`${p.n} 月台 電梯`,'Elevator',BLK]],x,L2+2.75,p.zc,2.1,.5,d)}
 // waiting area: perforated steel seats, charging counter by platform 1 (yellow/blue, photo), bins
 const seat=(x,z,n)=>{B('steel',x,x+n*.62,Y+.36,Y+.4,z-.03,z+.03);for(let i=0;i<n;i++){B('red',x+i*.62+.04,x+i*.62+.56,Y+.42,Y+.46,z-.22,z+.22);B('steel',x+i*.62+.04,x+i*.62+.56,Y+.5,Y+.92,z+.2,z+.23)}for(const e of[.3,n*.62-.3])B('steel',x+e-.03,x+e+.03,Y,Y+.4,z-.2,z+.2);col(x,x+n*.62,z-.25,z+.27,L2,Y+.9)};
 for(const x of[119,132.5,144])seat(x,66.6,5);for(const x of[126,139,150])for(const z of[36.4,38])seat(x,z,5);for(const x of[120,152])seat(x,20,5);
 B('yellow',131.5,138.5,Y,Y+.95,64.7,65.2);B('blue',131.4,138.6,Y+.95,Y+1.02,64.5,65.4);col(131.4,138.6,64.5,65.4,L2,Y+1);for(let i=0;i<6;i++){const x=132.1+i*1.16;B(i%2?'blue':'red',x-.2,x+.2,Y,Y+.62,63.7,64.1)}col(131.8,138.2,63.7,64.1,L2,Y+.6);
 for(const[x,z]of[[156.2,40.6],[121,49]]){B('steel',x-.55,x+.55,Y,Y+.95,z-.25,z+.25);B('black',x-.4,x-.1,Y+.65,Y+.8,z-.26,z+.26);B('black',x+.1,x+.4,Y+.65,Y+.8,z-.26,z+.26);col(x-.55,x+.55,z-.25,z+.25,L2,Y+.9)}
 hang([['↑ 剪票口・出口 2・5・7','Main Gates',YEL,1.6],['售票大廳','Ticket Hall',WHT,1]],[['↑ 1・2 月台','Platforms 1 / 2',BLK,1.1],['3 月台 →','Platform 3',BLK,.9],['↑ 洗手間','Restrooms',WHT,.9]],157,L2+3.05,52.8,7,.6,'nx');
 hang([['↑ 1 出口','Exit 1',YEL,1],['↑ 洗手間','Restrooms',WHT,1]],[['↑ 售票大廳','Main Gates',YEL,1.2],['電梯 ↑','Elevator',WHT,.8]],121,L2+3.05,52.8,5.6,.55,'px');

 // ---- south lobby (outside the small gates): two ticket windows, three machines, way out to the forecourt
 for(let i=0;i<3;i++)kiosk(109.1,64+i*1.15,-1);hang([['← 往站前平台・轉運中心','To Forecourt / Transfer Center',YEL,1.6],['售票處','Tickets',WHT,.8]],[['↑ 剪票口','Ticket Gate',WHT]],106,L2+3.05,52.5,5.6,.55,'px');
 // ---- exit 2: two escalators and a narrow stair down to 復興路
 bank(145,0,1,15,Y,[['e',69.35,70.5],['s',70.6,71.45],['e',71.55,72.6]],{soffit:'conc',flank:'conc'});rail(145,160,69.1,69.2);
 {const s=STAIRS[STAIRS.length-1];s.y0=0;s.y1=L2;plate([['2F 售票大廳・月台 ↑','Ticket Hall / Platforms',BLK]],144.6,3.1,71,3.2,.6,'nx');hang([['↓ 出口 2 復興路','Exit 2  Fuxing Rd.',YEL]],null,160.6,L2+3,71,3.2,.55,'px')}

 // ---- build
 const SG=new THREE.CanvasTexture(ac);SG.colorSpace=THREE.SRGBColorSpace;SG.anisotropy=ANISO;MT.sign=new THREE.MeshBasicMaterial({map:SG});
 const lod=new THREE.LOD(),g=new THREE.Group();lod.position.set(150,L2,44);lod.addLevel(g,0);lod.addLevel(new THREE.Object3D(),QN==='low'?150:230);S.add(lod);
 for(const n in ACC){const a=ACC[n],geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));geo.setIndex(a.i);geo.translate(-150,-L2,-44);
  const m=new THREE.Mesh(geo,MT[n]);m.name='station_hall_'+n;m.receiveShadow=!['lamp','cove','sign','glass'].includes(n);m.castShadow=['conc','tile'].includes(n);if(n==='glass')m.renderOrder=2;g.add(m)}}
