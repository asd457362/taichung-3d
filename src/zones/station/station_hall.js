await LOAD.step(.4,'布置車站大廳');
// ---------- 臺中車站 2F 站內：售票大廳、剪票口、付費區、三個月台的樓梯／電扶梯／電梯、2 號出口 ----------
// Layout from the TRA floor plans (2F plan and the 12 m column grid drawing) checked against on-site photos; sources: refs/station_hall_SOURCES.md.
// World coordinates. The gate line runs ACROSS the tracks at x 164: ticket hall on the 太原 side (x 164–194), paid area on the 五權 side (x 114–164),
// small south gates at x 114. Each platform has one lift (x 137) with a flight rising away from it on either side.
// Light and soft shadow are baked (scripts/bake_hall.mjs) into public/bake/station_hall_lm.jpg: after changing any geometry here, bake again.
// Everything is merged into one mesh per material and hidden beyond 230 m (LOD), so the whole interior costs about a dozen draw calls.
{const Y=L2+.09,CH=L2+4.3,PY=15.3,X0=94.9,X1=205.1,Z0=15,Z1=73,GX=164,WX=114,HX=194,lowQ=QN==='low';
 // ---- geometry collector: one buffer per material
 const ACC={},acc=n=>ACC[n]||(ACC[n]={p:[],n:[],u:[],i:[],l:[]}),UNLIT=new Set(['lamp','cove','sign','cut','glass']),QL=[];let ZN8='';// ZN8: suffix that puts pieces into another building's meshes ('~old' rooms of the old station, '~out' its platforms). QL: every quad that gets a patch of the light map
 // `@o` = out on the platforms: daylight and sun like the rest of the city, no light map
 const Q4=(n,a,b,c,d,uv,nn)=>{const lit=!UNLIT.has(n);if(lit&&(ZN8==='~out'||ZN8==='~fr'||Math.min(a[1],b[1],c[1],d[1])>PY-.6))n+='@o';const lm=lit&&!n.endsWith('@o');n+=ZN8;const g=acc(n),o=g.p.length/3,m=[nrm(a,b,d),nrm(b,c,a),nrm(c,d,b)].find(v=>v[0]*v[0]+v[1]*v[1]+v[2]*v[2]>.5)||[0,1,0];let k=0;for(const v of[a,b,c,d]){g.p.push(...v);g.n.push(...(nn?nn[k++]:m))}g.u.push(...(uv||[0,0,1,0,1,1,0,1]));g.i.push(o,o+1,o+2,o,o+2,o+3);if(lm)QL.push([n,o,a,b,c,d])};
 // upright prism over a rounded outline (smooth sides), optional lid
 const rrect=(x0,x1,z0,z1,r,seg=3)=>{const P=[];for(const[cx,cz,a0]of[[x1-r,z1-r,0],[x0+r,z1-r,1],[x0+r,z0+r,2],[x1-r,z0+r,3]])for(let i=0;i<=seg;i++){const a=(a0+i/seg)*Math.PI/2;P.push([cx+Math.cos(a)*r,cz+Math.sin(a)*r,Math.cos(a),Math.sin(a)])}return P};
 const prism=(n,P,y0,y1,lid=true)=>{for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];Q4(n,[b[0],y0,b[1]],[a[0],y0,a[1]],[a[0],y1,a[1]],[b[0],y1,b[1]],[0,y0,.2,y0,.2,y1,0,y1],[[b[2],0,b[3]],[a[2],0,a[3]],[a[2],0,a[3]],[b[2],0,b[3]]])}
  if(lid)for(let i=1;i<P.length-1;i+=2){const o=P[0],a=P[i],b=P[i+1],c=P[Math.min(i+2,P.length-1)];Q4(n,[o[0],y1,o[1]],[c[0],y1,c[1]],[b[0],y1,b[1]],[a[0],y1,a[1]])}};
 const post=(n,x,z,r,y0,y1,seg=2)=>prism(n,rrect(x-r,x+r,z-r,z+r,r,seg),y0,y1);
 // round downlight in the ceiling: bright disc in a white rim
 const spot=(x,z,y,r=.13)=>{const O=[];for(let i=0;i<8;i++){const a=i*Math.PI/4;O.push([Math.cos(a),Math.sin(a)])}for(let i=0;i<8;i+=2){const p=O[i],q=O[(i+1)%8],t=O[(i+2)%8];Q4('lamp',[x,y,z],[x+p[0]*r,y,z+p[1]*r],[x+q[0]*r,y,z+q[1]*r],[x+t[0]*r,y,z+t[1]*r]);for(const[u,v]of[[p,q],[q,t]])Q4('white',[x+u[0]*r,y-.004,z+u[1]*r],[x+u[0]*r*1.3,y-.004,z+u[1]*r*1.3],[x+v[0]*r*1.3,y-.004,z+v[1]*r*1.3],[x+v[0]*r,y-.004,z+v[1]*r])}};
 // axis-aligned box, uv in metres (materials set their own repeat); skip: faces left out, e.g. 'ny'
 const B=(n,x0,x1,y0,y1,z0,z1,skip='')=>{const U=(a,b,c,d)=>[a,c,b,c,b,d,a,d],s=k=>!skip.includes(k);
  if(s('px'))Q4(n,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],U(-z1,-z0,y0,y1));if(s('nx'))Q4(n,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],U(z0,z1,y0,y1));
  if(s('pz'))Q4(n,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],U(x0,x1,y0,y1));if(s('nz'))Q4(n,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],U(-x1,-x0,y0,y1));
  if(s('py'))Q4(n,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],U(x0,x1,-z1,-z0));if(s('ny'))Q4(n,[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],U(x0,x1,z0,z1))};
 const up=(n,x0,x1,z0,z1,y)=>Q4(n,[x0,y,z1],[x1,y,z1],[x1,y,z0],[x0,y,z0],[x0,-z1,x1,-z1,x1,-z0,x0,-z0]),down=(n,x0,x1,z0,z1,y)=>Q4(n,[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1],[x0,z0,x1,z0,x1,z1,x0,z1]);
 // straight bar of square section between two points of the same z
 const bar=(n,xa,ya,xb,yb,z,h,w)=>{const L=Math.hypot(xb-xa,yb-ya),nx=-(yb-ya)/L*h/2,ny=(xb-xa)/L*h/2,A=[xa+nx,ya+ny],Bp=[xb+nx,yb+ny],C2=[xb-nx,yb-ny],D=[xa-nx,ya-ny],z0=z-w/2,z1=z+w/2,V3=(p,q)=>[p[0],p[1],q],f=xb>xa;
  const q=(a,b,c,d)=>f?Q4(n,a,b,c,d):Q4(n,b,a,d,c);q(V3(A,z1),V3(Bp,z1),V3(Bp,z0),V3(A,z0));q(V3(D,z0),V3(C2,z0),V3(C2,z1),V3(D,z1));q(V3(D,z1),V3(C2,z1),V3(Bp,z1),V3(A,z1));q(V3(C2,z0),V3(D,z0),V3(A,z0),V3(Bp,z0))};
 // one continuous strip of rectangular section along a path of [x,y] points at depth z (handrails)
 const tube=(n,P,z,h,w)=>{const S=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=-(b[1]-a[1])/l*h/2,y=(b[0]-a[0])/l*h/2;return[[p[0]+x,p[1]+y],[p[0]-x,p[1]-y]]}),z0=z-w/2,z1=z+w/2;for(let i=1;i<S.length;i++){const[a,b]=S[i-1],[c,d]=S[i];Q4(n,[a[0],a[1],z1],[c[0],c[1],z1],[c[0],c[1],z0],[a[0],a[1],z0]);Q4(n,[b[0],b[1],z0],[d[0],d[1],z0],[d[0],d[1],z1],[b[0],b[1],z1]);Q4(n,[b[0],b[1],z1],[d[0],d[1],z1],[c[0],c[1],z1],[a[0],a[1],z1]);Q4(n,[a[0],a[1],z0],[c[0],c[1],z0],[d[0],d[1],z0],[b[0],b[1],z0])}};
 const uprightQuad=(n,a,b,c,d)=>{Q4(n,a,b,c,d,[a[0],a[1],b[0],b[1],c[0],c[1],d[0],d[1]])};
 // ---- textures
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
 let sd=20161016;const rr=()=>{sd=Math.imul(sd,1664525)+1013904223|0;return(sd>>>0)/4294967296};// own PRNG: never touch the shared rnd()
 const speck=(k,w,h,n,a)=>{for(let i=0;i<n;i++){k.fillStyle=`rgba(${rr()<.5?'70,60,45':'255,250,238'},${rr()*a})`;k.fillRect(rr()*w,rr()*h,1+rr()*2,1+rr()*2)}};
 const TS=lowQ?512:1024;
 const tFloor=cv(TS,TS,(k,w)=>{const s=w/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rr()*10;k.fillStyle=`rgb(${190+v},${181+v},${163+v})`;k.fillRect(i*s,j*s,s,s)}speck(k,w,w,9000,.13);for(let i=0;i<26;i++){const x=rr()*w,y=rr()*w,r=30+rr()*90,g=k.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rr()<.5?'120,108,88':'240,232,214'},.07)`);g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(x-r,y-r,r*2,r*2)}k.fillStyle='rgba(116,106,90,.8)';for(let i=0;i<4;i++){k.fillRect(i*s,0,Math.max(1,w/512),w);k.fillRect(0,i*s,w,Math.max(1,w/512))}});tFloor.repeat.set(1/2.4,1/2.4);
 const tTile=cv(512,512,(k,w)=>{for(let j=0;j<4;j++)for(let i=0;i<2;i++){const v=rr()*9;k.fillStyle=`rgb(${212+v},${201+v},${181+v})`;k.fillRect(i*256,j*128,256,128)}speck(k,w,w,1800,.12);k.fillStyle='#978b77';for(let j=0;j<4;j++)k.fillRect(0,j*128,w,2);for(let i=0;i<2;i++)k.fillRect(i*256,0,2,w)});tTile.repeat.set(1/2.4,1/2.4);
 const tPanel=cv(256,256,(k,w)=>{k.fillStyle='#e9e2d3';k.fillRect(0,0,w,w);k.fillStyle='#b9b1a1';k.fillRect(0,0,w,2);k.fillRect(0,0,2,w)});tPanel.repeat.set(1/2.4,1/1.2);
 const tGran=cv(256,256,(k,w)=>{k.fillStyle='#8f8b84';k.fillRect(0,0,w,w);speck(k,w,w,5000,.35)});tGran.repeat.set(1,1);
 const tTact=cv(128,128,(k,w)=>{k.fillStyle='#c99b3c';k.fillRect(0,0,w,w);speck(k,w,w,700,.12);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=16+i*32,y=16+j*32;k.fillStyle='#8f6a20';k.beginPath();k.arc(x+1.5,y+1.5,8,0,7);k.fill();k.fillStyle='#e0b452';k.beginPath();k.arc(x,y,7,0,7);k.fill()}k.strokeStyle='#7d6126';k.strokeRect(0,0,w,w)});tTact.repeat.set(1/.3,1/.3);
 const tTread=cv(128,64,(k,w,h)=>{k.fillStyle='#34373b';k.fillRect(0,0,w,h);k.fillStyle='#74797e';for(let x=0;x<w;x+=6)k.fillRect(x,0,2,h);k.fillStyle='#e2b21a';k.fillRect(0,0,w,4);k.fillRect(0,0,4,h);k.fillRect(w-4,0,4,h)});
 const tConc=new THREE.TextureLoader().load('tex/tc_conc_c.jpg');tConc.wrapS=tConc.wrapT=THREE.RepeatWrapping;tConc.colorSpace=THREE.SRGBColorSpace;tConc.anisotropy=ANISO;tConc.repeat.set(1/2.4,1/2.4);
 await LOAD.breathe();
 // ---- materials. `glow` stands in for the hall's own lamps (no real lights: they would cost every material in the city)
 // Indoor image-based light: scene.environment is the open sky, which turns a windowless hall blue, so these materials reflect a small lamp-lit room instead.
 const ROOM=QN==='low'?null:(()=>{const rs=new THREE.Scene(),bx=(c,x,y,z,sx,sy,sz)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));m.position.set(x,y,z);rs.add(m)};
  bx(new THREE.Color(.42,.37,.3),0,-2,0,40,.1,40);bx(new THREE.Color(.1,.1,.1),0,3,0,40,.1,40);for(const s of[-1,1]){bx(new THREE.Color(.5,.45,.37),s*20,.5,0,.1,5,40);bx(new THREE.Color(.9,.95,1),0,.5,s*20,40,5,.1)}for(let z=-16;z<=16;z+=4)bx(new THREE.Color(5,4.6,3.8),0,2.9,z,38,.1,.5);
  const pg=new THREE.PMREMGenerator(R),t=pg.fromScene(rs,.02).texture;pg.dispose();rs.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});return t})();
 // Baked light: r = lamps, g = daylight through the openings, b = warm coves, each stored as sqrt(v/4). Daylight follows the time of day, the lamps are always on.
 const flat1=new THREE.DataTexture(new Uint8Array([118,50,60,255]),1,1);flat1.needsUpdate=true;const LMU={tLM:{value:flat1},lmSky:{value:new THREE.Vector3(1,1,1)}};
 const COLS=[];// columns, for the floor's mirror image: [x,z,half width]
 // the 1F mall has fewer, weaker lamps than the hall: the eye adapts, so its light map is shown brighter
 const lit=(m,floor)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,LMU);if(floor)s.uniforms.cols={value:COLS.filter(c=>floor==='hall'?c[0]>GX&&c[0]<196:floor==='north'?c[0]>196:c[0]<GX).map(c=>new THREE.Vector3(...c))};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 lmuv;varying vec2 vLm;varying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLm=lmuv;\n#ifdef USE_INSTANCING\nvWp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;\n#else\nvWp=(modelMatrix*vec4(position,1.)).xyz;\n#endif\n');
  const nc=floor?s.uniforms.cols.value.length:0;
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D tLM;uniform vec3 lmSky;varying vec2 vLm;varying vec3 vWp;${floor?`uniform vec3 cols[${nc}];`:''}`)
   .replace('#include <lights_fragment_maps>',`vec3 lmT=texture2D(tLM,vLm).rgb;lmT*=lmT*4.;vec3 lmL=lmT.r*vec3(1.,.965,.89)+lmT.b*vec3(1.,.89,.7)+lmT.g*lmSky;lmL*=vWp.x>90.?mix(1.6,1.,smoothstep(4.6,8.,vWp.y)):1.;
#include <lights_fragment_maps>
irradiance=lmL*PI;
#ifdef STANDARD
iblIrradiance=vec3(0.);radiance*=min(1.,dot(lmL,vec3(.45)));
#endif`);
  // polished floor: mirror image of the lamp rows and of the columns, worked out per pixel from the known layout (no second render)
  if(floor)s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`{vec3 vv=normalize(vWp-cameraPosition);vec2 tl=floor(vWp.xz/.6);vec2 jt=(fract(sin(vec2(dot(tl,vec2(12.98,78.2)),dot(tl,vec2(39.3,11.1))))*43758.5)-.5)*.006;vec3 rv=normalize(vec3(vv.x+jt.x,abs(vv.y),vv.z+jt.y));
float th=${(CH-Y-.1).toFixed(3)}/max(rv.y,.02);vec3 hp=vWp+rv*th;float bl=.1+.05*th,fr=.012+.4*pow(1.-rv.y,5.);
${floor==='hall'?`float dz=abs(mod(hp.z-${Z0.toFixed(1)},3.2)-1.6);vec3 rc=vec3(.2,.2,.18)+vec3(1.5,1.42,1.25)*(1.-smoothstep(.22-bl*.6,.22+bl,dz))*(1.-smoothstep(30.,31.,abs(hp.x-164.)));`
   :floor==='north'?`float dz=abs(mod(hp.z-50.05,2.5)-1.25);vec3 rc=mix(vec3(.5,.48,.43),vec3(.1),1.-smoothstep(.3,.34+bl,dz));`
   :`float dz=abs(abs(mod(hp.z-${(Z0+.9).toFixed(1)},4.6)-2.3)-.72);vec3 rc=vec3(.5,.46,.38)+vec3(.5,.43,.3)*(1.-smoothstep(.1,.12+bl,dz));rc=mix(rc,vec3(.1),1.-smoothstep(.5,.55+bl,abs(mod(hp.z-${(Z0+.9).toFixed(1)},4.6)-2.3)));`}
float best=1e3;for(int i=0;i<${nc};i++){vec2 q=cols[i].xy-vWp.xz,iv=1./(rv.xz+vec2(1e-4)),a=q*iv,b=abs(iv)*cols[i].z;float n=max(a.x-b.x,a.y-b.y),f=min(a.x+b.x,a.y+b.y);if(f>n&&n>0.&&n<min(th,best))best=n;}
if(best<999.)rc=mix(vec3(.3,.28,.24),rc,smoothstep(2.,24.,best)*.5);
outgoingLight+=rc*fr*min(1.,dot(lmL,vec3(.5)));}
#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'hall-lit-'+(floor||'')+nc0();return m},nc0=()=>COLS.length;
 const M=(c,o={},floor)=>{const m=lowQ?new THREE.MeshLambertMaterial({color:c,...(o.map?{map:o.map}:{}),side:o.side||0}):new THREE.MeshStandardMaterial({color:c,roughness:.7,metalness:0,envMap:ROOM,envMapIntensity:.7,...o});return lit(m,floor)};
 const MT={floor:M(0xe4e0d8,{map:tFloor,roughness:.4,envMapIntensity:0},lowQ?null:'paid'),hfloor:M(0xe4e0d8,{map:tFloor,roughness:.4,envMapIntensity:0},lowQ?null:'hall'),tile:M(0xffffff,{map:tTile,roughness:.35,envMapIntensity:.8}),conc:M(0xe9e5dc,{map:tConc,roughness:.9}),panel:M(0xffffff,{map:tPanel}),
  gran:M(0xffffff,{map:tGran,roughness:.75}),steel:M(0xb4b8bb,{roughness:.32,metalness:.7,envMapIntensity:1.5}),dark:M(0x4a4f52,{roughness:.55,envMapIntensity:.6}),black:M(0x15171a,{roughness:.35,envMapIntensity:.6}),white:M(0xeeeeea,{roughness:.5}),soff:M(0x8b968f,{roughness:.35}),
  mint:M(0xb9ddd6,{roughness:.25}),yellow:M(0xf2b705,{roughness:.4}),blue:M(0x1f8fd0,{roughness:.35}),red:M(0xc42a22,{roughness:.45}),navy:M(0x1d5fae,{roughness:.35}),leaf:M(0x4c8038,{roughness:.55,side:THREE.DoubleSide}),
  tact:M(0xffffff,{map:tTact,roughness:.8}),nose:M(0x6f2f2c,{roughness:.8}),tread:M(0xffffff,{map:tTread,roughness:.5,metalness:.4}),rubber:M(0x17191b,{roughness:.45}),
  lamp:new THREE.MeshBasicMaterial({color:0xfff6df}),cove:new THREE.MeshBasicMaterial({color:0xffd27a}),
  glass:new THREE.MeshStandardMaterial({color:0xa9c4c8,roughness:.06,metalness:0,envMap:ROOM,transparent:true,opacity:.2,side:THREE.DoubleSide,depthWrite:false})};
 const PROPS=stationProps({M,lowQ});
 await LOAD.breathe();
 // ---- sign atlas: every sign, board and screen shares one texture
 const AW=lowQ?2048:4096,AH=lowQ?2560:5120,PPM=lowQ?60:120,ac=document.createElement('canvas');ac.width=AW;ac.height=AH;const ak=ac.getContext('2d');let ah=0;const FNT='"Noto Sans TC","Microsoft JhengHei","PingFang TC",sans-serif';
 const SHF=[];// shelves already opened in the atlas: [y, height, x used]
 const patch=(w,h,draw)=>{const Q=PPM*(ZN8?.7:1),pw=Math.ceil(w*Q),ph=Math.ceil(h*Q);let s=SHF.filter(s=>s[1]>=ph&&s[1]<=ph*1.5+6&&s[2]+pw+4<=AW).sort((a,b)=>a[1]-b[1])[0];if(!s){if(ah+ph>AH){console.warn('station_hall: sign atlas full');return[0,0,0,0]}SHF.push(s=[ah,ph,0]);ah+=ph+4}
  const ax=s[2],ay=s[0];s[2]+=pw+4;ak.save();ak.translate(ax,ay);ak.beginPath();ak.rect(0,0,pw,ph);ak.clip();ak.scale(Q,Q);draw(ak,w,h);ak.restore();return[(ax+.5)/AW,1-(ay+ph-.5)/AH,(ax+pw-.5)/AW,1-(ay+.5)/AH]};
 const T1=(k,t,x,y,s,c,al='left',mw)=>{k.font=`bold ${s}px ${FNT}`;k.fillStyle=c;k.textAlign=al;k.textBaseline='middle';mw?k.fillText(t,x,y,mw):k.fillText(t,x,y)};
 // face centre (x,y,z), size w×h, dir = the way it faces ('px','nx','pz','nz')
 const put=(r,x,y,z,w,h,dir,mat='sign')=>{const a=w/2,b=h/2,[u0,v0,u1,v1]=r,uv=[u0,v0,u1,v0,u1,v1,u0,v1];
  const P={pz:[[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z]],nz:[[x+a,y-b,z],[x-a,y-b,z],[x-a,y+b,z],[x+a,y+b,z]],px:[[x,y-b,z+a],[x,y-b,z-a],[x,y+b,z-a],[x,y+b,z+a]],nx:[[x,y-b,z-a],[x,y-b,z+a],[x,y+b,z+a],[x,y+b,z-a]]}[dir];Q4(mat,...P,uv)};
 const print=(r,x,y,z,w,h,dir)=>put(r,x,y,z,w,h,dir,'print');// printed things (posters, machine fronts) take the hall's light; 'sign' glows by itself
 const WHT=['#f5f6f4','#1b2126'],BLK=['#14181b','#ffffff'],YEL=['#f7b500','#14181b'];
 // hanging light-box: segments [[zh,en,colours,share]…]
 const segs=(S0,w,h)=>patch(w,h,k=>{const tot=S0.reduce((s,a)=>s+(a[3]||1),0);let x=0;for(const[zh,en,[bg,fg],f=1]of S0){const sw=w*f/tot;k.fillStyle=bg;k.fillRect(x,0,sw+.02,h);T1(k,zh,x+sw/2,en?h*.38:h*.53,en?h*.46:h*.6,fg,'center',sw*.92);if(en)T1(k,en,x+sw/2,h*.8,h*.21,fg,'center',sw*.92);x+=sw}});
 const hang=(front,back,x,y,z,w,h,dir,top=CH)=>{const alongZ=dir[1]==='x',t=.09,o=dir[0]==='p'?1:-1,opp=(o>0?'n':'p')+dir[1];
  {const R=(n,e,y0,y1)=>prism(n,alongZ?rrect(x-t-e,x+t+e,z-w/2-.05-e,z+w/2+.05+e,.05):rrect(x-w/2-.05-e,x+w/2+.05+e,z-t-e,z+t+e,.05),y0,y1);R('white',0,y-h/2-.05,y+h/2+.05);R('steel',.004,y-h/2-.055,y-h/2-.035)}
  const e=(t+.012)*o;put(segs(front,w,h),x+(alongZ?e:0),y,z+(alongZ?0:e),w,h,dir);if(back)put(segs(back,w,h),x-(alongZ?e:0),y,z-(alongZ?0:e),w,h,opp);
  for(const s of[-.38,.38])post('white',alongZ?x:x+s*w,alongZ?z+s*w:z,.028,y+h/2,top)};
 const plate=(s,x,y,z,w,h,dir)=>put(segs(s,w,h),x,y,z,w,h,dir);
 // LED departures board as in the photos: white cabinet, black windows, red/green/amber dots
 const RW={s:[['125','潮州','山線','自強','12:15','1B'],['2163','新營','山線','區間','12:18','1A'],['3217','潮州','山線','區間快','12:42','1B'],['2612','大甲','成追線','區間','13:02','1A']],n:[['3148','后里','山線','區間','12:35','2A'],['2184','苗栗','山線','區間','12:38','2A'],['118','七堵','山線','自強','12:56','2B'],['2190','豐原','山線','區間','13:05','2A']]};
 const led=(title,rows,w,h)=>patch(w,h,k=>{k.fillStyle='#eceae2';k.fillRect(0,0,w,h);const n=rows.length+1.6,rh=h/n,tw=w*.09;T1(k,title[0],tw/2,h*.3,rh*.95,'#1b2126','center',tw);T1(k,title[1]||'',tw/2,h*.52,rh*.95,'#1b2126','center',tw);const cw=(w-tw)/6;['車次','開往','經由','車種','時間','月台'].forEach((t,i)=>T1(k,t,tw+cw*(i+.5),rh*.55,rh*.6,'#1b2126','center',cw*.9));
  rows.forEach((r,j)=>{const y=rh*(1.05+j);k.fillStyle='#0a0c0b';k.fillRect(tw,y,w-tw-w*.015,rh*.9);r.forEach((t,i)=>T1(k,t,tw+cw*(i+.5),y+rh*.47,rh*.72,['#ff5a3c','#5fe37a','#5fe37a','#ff5a3c','#ffc13a','#5fe37a'][i],'center',cw*.9))});k.fillStyle='#0a0c0b';k.fillRect(tw,rh*(rows.length+1.05),w-tw-w*.015,rh*.45);T1(k,'請旅客注意列車與月台間隙，小心上下車',tw+.1,rh*(rows.length+1.28),rh*.36,'#ff5a3c')});
 const board=(tex,x,y,z,w,h,dir,top)=>{const o=dir[0]==='p'?1:-1,t=.1;if(dir[1]==='x')B('white',x-t,x+t,y-h/2-.04,y+h/2+.04,z-w/2-.04,z+w/2+.04);else B('white',x-w/2-.04,x+w/2+.04,y-h/2-.04,y+h/2+.04,z-t,z+t);const e=(t+.012)*o;put(tex,x+(dir[1]==='x'?e:0),y,z+(dir[1]==='x'?0:e),w,h,dir);
  if(top)for(const s of[-.4,.4])dir[1]==='x'?B('steel',x-.03,x+.03,y+h/2,top,z+s*w-.03,z+s*w+.03):B('steel',x+s*w-.03,x+s*w+.03,y+h/2,top,z-.03,z+.03)};

 await LOAD.breathe();
 // ---- floors, ceiling
 const MW=MALLW,WL=OPEN,EX=[H2[4][0]+SDX,H2[4][1]+SDX,H2[4][2]+SDZ,H2[4][3]+SDZ];// OPEN is already in world coordinates here (see west_entrance.js)
 const SE=.004;// neighbouring pieces overlap by a few mm: exact butt joints show as dotted cracks
 const cut=(x0,x1,z0,z1,H,f)=>{const xs=[...new Set([x0,x1,...H.flatMap(h=>[h[0],h[1]])])].filter(x=>x>=x0&&x<=x1).sort((a,b)=>a-b);for(let i=1;i<xs.length;i++){const a=xs[i-1],b=xs[i];let z=z0;for(const h of H.filter(h=>h[0]<=a&&h[1]>=b&&h[3]>z0&&h[2]<z1).sort((p,q)=>p[2]-q[2])){if(h[2]>z)f(a,b,z,h[2]);z=Math.max(z,h[3])}if(z<z1)f(a,b,z,z1)}};
 cut(X0,GX,Z0,Z1,[EX],(a,b,c,d)=>up('floor',a-SE,b+SE,c-SE,d+SE,Y));cut(GX,HX+3.5,Z0,Z1,[MW],(a,b,c,d)=>up('hfloor',a-SE,b+SE,c-SE,d+SE,Y));
 // ticket hall: grey-green panels, dark strips and warm lamp troughs, all running along the tracks
 down('soff',GX,HX+4,Z0,Z1,CH+.13);
 for(let z=Z0+1.6;z<Z1+1;z+=3.2){for(const o of[-1.6,-.98,.98])if(z+o>Z0&&z+o<Z1)B('dark',GX,HX,CH-.09,CH+.13,z+o-.13,z+o+.13,'pypxnx');if(z>Z1)continue;
  for(const o of[-1,1])B('white',GX,HX,CH-.02,CH+.12,z+o*.36-.03,z+o*.36+.03,'pypxnx');for(let x=GX+.5;x<HX-1.5;x+=1.65){down('lamp',x,x+1.42,z-.2,z+.2,CH+.06);B('white',x+1.42,x+1.65,CH+.04,CH+.12,z-.33,z+.33,'pypznz')}}
 for(let x=GX+4;x<HX;x+=8)for(let z=Z0+3.2;z<Z1;z+=6.4){post('steel',x,z+.45,.035,CH-.06,CH+.13);post('white',x+2.4,z-.45,.09,CH+.05,CH+.13)}// sprinklers, smoke detectors
 // paid area and the south lobby: light panels, dark beams with downlights, warm coves along the beams
 cut(X0,GX,Z0,Z1,WL,(a,b,c,d)=>down('panel',a-SE,b+SE,c-SE,d+SE,CH));
 for(let z=Z0+3.2;z<Z1;z+=4.6){let x=X0;const end=GX,blk=WL.filter(w=>w[2]<z+.65&&w[3]>z-.65).sort((a,b)=>a[0]-b[0]);const run=(a,b)=>{if(b-a<.5)return;B('dark',a,b,CH-.28,CH-.1,z-.62,z+.62,'');B('white',a,b,CH-.1,CH,z-.3,z+.3,'pyny');for(const s of[-1,1])Q4('cove',...(s>0?[[a,CH-.1,z+.31],[b,CH-.1,z+.31],[b,CH-.02,z+.31],[a,CH-.02,z+.31]]:[[b,CH-.1,z-.31],[a,CH-.1,z-.31],[a,CH-.02,z-.31],[b,CH-.02,z-.31]]));for(let q=a+1.2;q<b-.4;q+=2.4)spot(q,z,CH-.285);if(b-a>6){post('white',a+3,z+.42,.07,CH-.33,CH-.28);post('steel',a+5,z-.42,.03,CH-.36,CH-.28)}};
  for(const w of blk){run(x,w[0]);x=w[1]}run(x,end)}
 // concrete columns on the 12 m grid
 for(const x of[101,125,149,161,173,185])for(const z of[17.9,33.6,40.8,49,57.2,66.4]){if((x===161&&z>50)||(x===101&&(z===40.8||z>57))||(x<164&&z>60&&x!==125&&x!==149))continue;const r=x>GX?.62:.55;B('conc',x-r,x+r,Y,CH+.1,z-r,z+r,'pyny');B('steel',x-r-.012,x+r+.012,Y,Y+.1,z-r-.012,z+r+.012,'ny');COLS.push([x,z,r]);col(x-r,x+r,z-r,z+r,L2,CH)}

 await LOAD.breathe();
 // ---- walls
 const wall=(n,x0,x1,z0,z1,y0=Y,y1=CH+.12)=>{B(n,x0,x1,y0,y1,z0,z1,'ny');if(y0<L2+1.9){col(x0,x1,z0,z1,y0,y1);if(n!=='white')B('steel',x0-.012,x1+.012,Y,Y+.12,z0-.012,z1+.012,'ny')}};
 // wall with staffed windows: openings [a,b] along its length from the sill to the head
 const wallW=(n,x0,x1,z0,z1,ops,sill=1.05,head=2.2)=>{const ax=x1-x0>z1-z0,seg=(a,b,y0,y1)=>ax?B(n,a-SE,b+SE,y0,y1,z0,z1):B(n,x0,x1,y0,y1,a-SE,b+SE);let p=ax?x0:z0;for(const[a,b]of ops){seg(p,a,Y,CH+.12);seg(a,b,Y,Y+sill);seg(a,b,Y+head,CH+.12);p=b}seg(p,ax?x1:z1,Y,CH+.12);col(x0,x1,z0,z1,Y,CH);B('steel',x0-.012,x1+.012,Y,Y+.12,z0-.012,z1+.012,'ny')};
 const rail=(x0,x1,z0,z1,y=Y,h=1.15)=>{const ax=x1-x0>z1-z0;B('glass',x0+(ax?0:.04),x1-(ax?0:.04),y+.08,y+h-.05,z0+(ax?.04:0),z1-(ax?.04:0),'pyny');B('steel',x0,x1,y+h-.05,y+h,z0,z1);B('steel',x0,x1,y,y+.08,z0,z1);const L=ax?x1-x0:z1-z0,n=Math.max(1,Math.round(L/1.8));for(let i=0;i<=n;i++){const t=i/n*(L-.06);ax?B('steel',x0+t,x0+t+.06,y,y+h,z0,z1):B('steel',x0,x1,y,y+h,z0+t,z0+t+.06)}col(x0,x1,z0-(ax?.05:0),z1+(ax?.05:0),y-.3,y+h+.1)};
 // gate line x 164
 wall('tile',GX-.15,GX+.15,17.4,41);B('steel',GX-.2,GX+.2,L2+3.15,CH+.1,41,57.4);
 for(const z of[41,57.25])B('steel',GX-.24,GX+.24,Y,L2+3.2,z-.12,z+.12);
 // 復興路 side: glazed above a low rail, exit 2 runs behind it
 B('glass',117,157.6,Y,CH,67.5,67.56,'pyny');for(let x=117;x<=157.7;x+=2.9)B('steel',x-.05,x+.05,Y,CH,67.44,67.62);for(const y of[Y+.05,L2+1.1,L2+3])B('steel',117,157.6,y,y+.08,67.45,67.61);col(X0,GX,67.4,67.7,L2,CH);wall('tile',X0,117,67.45,67.6);
 wall('tile',X0,142.4,Z1-.12,Z1,Y);wall('tile',142.3,142.45,67.6,Z1-.1);
 rail(142.5,HX,72.72,72.8);rail(159.95,160.05,67.6,69.1);
 await LOAD.breathe();
 // ---- main gates: four gate lanes beside the fare office, then card pillars, wheelchair lane by the wall
 // gate cabinet (photo): stainless body with rounded ends, blue upper band, black top with the card pad and the round go/stop light on each end
 const gEnd=on=>patch(.26,.5,(k,w,h)=>{k.fillStyle='#14171a';k.fillRect(0,0,w,h);k.fillStyle='#2c3238';k.fillRect(.03,.03,w-.06,h-.06);k.lineWidth=.022;k.strokeStyle=on?'#31e06b':'#ff3b30';k.beginPath();k.arc(w/2,.17,.07,0,7);k.stroke();k.beginPath();if(on){k.moveTo(w/2,.21);k.lineTo(w/2,.13);k.moveTo(w/2-.03,.16);k.lineTo(w/2,.125);k.lineTo(w/2+.03,.16)}else{k.moveTo(w/2-.03,.14);k.lineTo(w/2+.03,.2);k.moveTo(w/2+.03,.14);k.lineTo(w/2-.03,.2)}k.stroke();k.fillStyle='#d8a400';k.fillRect(.05,.33,w-.1,.09);T1(k,'票卡',w/2,.375,.06,'#14171a','center')}),gG=gEnd(true),gR=gEnd(false);
 const gPad=patch(.24,.3,(k,w,h)=>{k.fillStyle='#0c0e10';k.fillRect(0,0,w,h);k.fillStyle='#1d6fd0';k.beginPath();k.arc(w/2,h*.45,.085,0,7);k.fill();k.fillStyle='#fff';k.fillRect(w/2-.045,h*.45-.03,.09,.06);T1(k,'感應區',w/2,h*.88,.045,'#fff','center')});
 const gate=(x,z)=>{const O=(e,g)=>rrect(x-.78+e,x+.78-e,z-.14+g,z+.14-g,.1);prism('steel',O(0,0),Y,Y+.62,false);prism('navy',O(.005,.005),Y+.62,Y+.93,false);prism('black',O(-.01,-.01),Y+.93,Y+1.02);prism('steel',O(-.02,-.012),Y,Y+.07,false);
  for(const s of[-1,1]){const X=x+s*.795;put(s>0===(Math.round(z*10)%2===0)?gG:gR,X,Y+.74,z,.2,.36,s>0?'px':'nx');const[u0,v0,u1,v1]=gPad,px=x+s*.42;Q4('sign',...(s>0?[[px+.13,Y+1.024,z+.1],[px+.13,Y+1.024,z-.1],[px-.13,Y+1.024,z-.1],[px-.13,Y+1.024,z+.1]]:[[px-.13,Y+1.024,z-.1],[px-.13,Y+1.024,z+.1],[px+.13,Y+1.024,z+.1],[px+.13,Y+1.024,z-.1]]),[u0,v0,u1,v0,u1,v1,u0,v1])
   ;B('steel',x-.5,x+.5,Y+.2,Y+.52,z+s*.142-.002,z+s*.142+.002,'pxnxpyny')}col(x-.78,x+.78,z-.14,z+.14,L2,Y+1)};
 // yellow flap doors, a tapered fin on each side of the lane
 const flap=(x,z,w=.43)=>{for(const s of[-1,1]){const a=z+s*w,b=z+s*(w-.36);for(const o of[-1,1]){const X=x+o*.02,q=[[X,Y+.5,a],[X,Y+.58,b],[X,Y+.82,b],[X,Y+.9,a]];(o>0)===(s>0)?Q4('yellow',...q):Q4('yellow',q[1],q[0],q[3],q[2])}Q4('yellow',[x-.02,Y+.82,b],[x+.02,Y+.82,b],[x+.02,Y+.9,a],[x-.02,Y+.9,a])}};
 const cardP=patch(.26,1.5,(k,w,h)=>{const g=k.createLinearGradient(0,0,w,0);g.addColorStop(0,'#1786c8');g.addColorStop(.5,'#2aa5e6');g.addColorStop(1,'#1786c8');k.fillStyle=g;k.fillRect(0,0,w,h);k.fillStyle='#eef3f6';k.fillRect(.035,.09,w-.07,.24);k.fillStyle='#1b2b3a';k.fillRect(.055,.11,w-.11,.13);T1(k,'悠遊卡 一卡通',w/2,.285,.032,'#16406a','center',w-.09);k.fillStyle='#f08a24';k.fillRect(0,.62,w,.24);T1(k,'電子票證',w/2,.7,.05,'#fff','center');T1(k,'請刷卡',w/2,.79,.05,'#fff','center');T1(k,'Tap card here',w/2,1.0,.034,'#fff','center');k.fillStyle='#fff';k.beginPath();k.arc(w/2,.47,.075,0,7);k.fill();k.fillStyle='#1d6fd0';k.fillRect(w/2-.04,.445,.08,.05)});
 const pillar=(x,z)=>{prism('blue',rrect(x-.13,x+.13,z-.16,z+.16,.05),Y,Y+1.5);print(cardP,x+.134,Y+.75,z,.24,1.46,'px');print(cardP,x-.134,Y+.75,z,.24,1.46,'nx');prism('steel',rrect(x-.16,x+.16,z-.19,z+.19,.05),Y,Y+.02);col(x-.14,x+.14,z-.17,z+.17,L2,Y+1.4)};
 for(let i=0;i<5;i++)gate(GX,57-i*1.14);for(let i=0;i<4;i++){const z=56.43-i*1.14;if(i%2)flap(GX,z);else for(const o of[-1,1])prism('yellow',rrect(GX-.17,GX+.17,z+o*.4-.025,z+o*.4+.025,.02),Y+.52,Y+.88)}for(let i=0;i<4;i++)pillar(GX,50.7-i*1.75);rail(GX-.05,GX+.05,41.1,43.6);
 for(let i=0;i<5;i++)gate(WX,56.6-i*1.14);pillar(WX,50.4);pillar(WX,48.75);flap(WX,55);
 hang([['剪票口','Ticket Gate',WHT,1.2],['無障礙專用通道','Wheelchair Passageway',WHT,1.3]],[['← 出口 臺灣大道・轉運中心','Taiwan Blvd. / Transfer Center',YEL,1.6],['無障礙通道','',WHT,.8],['出口 復興路 →','Exit  Fuxing Rd.',YEL,1.2]],GX,L2+2.85,49.2,9,.5,'px',CH);
 board(led(['南','下'],RW.s,4.4,1.35),GX+.32,L2+3.62,54.2,4.4,1.35,'px');board(led(['北','上'],RW.n,4.4,1.35),GX+.32,L2+3.62,46.2,4.4,1.35,'px');
 await LOAD.breathe();
 // ---- fare office (補票處) beside the main gates, windows to the gates and to the paid area
 wall('tile',157.6,157.8,57.6,67.45);
 // staffed window in a wallW opening: stainless frame, glass with a pass-through slot, black counter; o = outward sign
 const win=(axis,p,a,b,o,sh=1.05,hd=2.2)=>{const W=(n,q0,q1,y0,y1,a0,a1)=>{const l=p+Math.min(o*q0,o*q1),h=p+Math.max(o*q0,o*q1);axis==='z'?B(n,a0,a1,Y+y0,Y+y1,l,h):B(n,l,h,Y+y0,Y+y1,a0,a1)};
  W('black',-.5,.42,sh-.13,sh,a-.15,b+.15);W('steel',-.02,.05,hd-.06,hd+.04,a-.05,b+.05);const n=Math.max(1,Math.round((b-a)/2.08));for(let i=0;i<=n;i++){const t=a+(b-a)*i/n;W('steel',-.02,.05,sh,hd,t-.025,t+.025)}W('steel',-.01,.03,sh+.2,sh+.23,a,b);W('glass',.005,.01,sh+.23,hd-.06,a,b);
  // staff side: desk, screen, keyboard, card reader; one set per window
  for(let i=0;i<n;i++){const t=a+(b-a)*(i+.5)/n;W('white',-1.15,-.5,.68,.74,t-.8,t+.8);W('dark',-1.1,-1.06,0,.68,t-.8,t+.8);W('black',-.78,-.74,.95,1.3,t+.16,t+.68);W('steel',-.8,-.72,.74,.95,t+.38,t+.46);W('dark',-1.02,-.86,.74,.77,t+.12,t+.6);W('white',-.72,-.55,.74,.98,t-.62,t-.3);W('navy',.12,.3,sh,sh+.05,t-.12,t+.12)}};
 // lit back office: shelves, notice boards and a lamp panel on the ceiling
 const office=(x0,x1,z0,z1,back)=>{for(let x=x0+.9;x<x1-.6;x+=2.4)for(let z=z0+.9;z<z1-.6;z+=2.4)down('lamp',x,x+.6,z,z+1.2,CH-.31);down('panel',x0,x1,z0,z1,CH-.3);if(back==='px')for(let z=z0+.6;z<z1-1.2;z+=2.9){B('white',x1-.5,x1,Y,Y+1.9,z,z+1.1);for(let q=0;q<4;q++)for(let r=0;r<5;r++)B(['navy','red','mint','dark'][(q+r*3)%4],x1-.52,x1-.5,Y+.15+q*.44,Y+.42+q*.44,z+.06+r*.2,z+.2+r*.2);B('mint',x1-.03,x1,Y+1.1,Y+2,z+1.4,z+2.6)}else for(let x=x0+.5;x<x1-1.2;x+=2.6){B('white',x,x+1.1,Y,Y+1.9,z1-.5,z1);B('mint',x+1.35,x+2.4,Y+1.1,Y+2,z1-.03,z1)}};
 wallW('tile',157.6,GX-.15,57.4,57.6,[[158.4,161.6]]);office(157.8,GX-.75,57.6,67.4,'pz');CLERKS.push([160,58.7,Math.PI,L2]);
 win('z',57.4,158.4,161.6,-1);plate([['補票處','Fare Adjustment',WHT]],160,L2+2.85,57.36,2.6,.55,'nz');B('steel',162.3,163.2,Y,Y+2.1,57.36,57.4);
 // south fare office + south ticket windows
 wallW('tile',109.6,116.6,57.4,57.6,[[112.6,115.6]]);wallW('tile',109.6,109.8,57.6,67.45,[[59.2,62.4]]);office(109.8,116.4,57.6,67.4,'pz');CLERKS.push([114,58.7,Math.PI,L2],[110.9,60.8,-Math.PI/2,L2]);wall('tile',116.4,116.6,57.6,67.45);win('z',57.4,112.6,115.6,-1);plate([['補票處','Fare Adjustment',WHT]],114.1,L2+2.85,57.36,2.4,.5,'nz');win('x',109.6,59.2,62.4,-1);plate([['售票處','Tickets',WHT]],109.56,L2+2.9,60.8,2.8,.55,'nx');
 wall('tile',WX-.15,WX+.15,17.4,37.4);wall('tile',WX-.15,WX+.15,42,47.6);B('steel',WX-.2,WX+.2,L2+3.15,CH+.1,47.6,57.4);board(led(['往','北'],RW.n,3.6,1.1),WX-.32,L2+3.6,52.5,3.6,1.1,'nx');
 hang([['↑ 出口 1','Exit 1',YEL,1.4],['無障礙專用通道','Wheelchair Passageway',WHT,1]],[['剪票口','Ticket Gate',WHT]],WX,L2+2.85,52.5,6,.5,'px',CH);
 // restrooms on the paid side: station_front.js
 await LOAD.breathe();
 // ---- ticket hall fittings. +x side: ticket counter with the big screens, service counter in mint green, reserved-seat machines in an alcove
 wallW('tile',HX,HX+.3,30.3,49.8,[[31.6,48.24]]);win('x',HX,31.6,48.24,-1);wall('tile',HX+3.3,HX+3.5,30.3,50);wall('tile',HX,HX+3.5,49.8,50);wall('tile',HX+.3,HX+3.3,30.3,30.4);office(HX+.3,HX+3.3,30.4,49.8,'px');for(const[a,b]of[[31.2,39.4],[40.4,48.6]]){B('black',HX-.26,HX,L2+2.5,L2+4.1,a,b);B('steel',HX-.27,HX-.26,L2+2.5,L2+2.53,a,b)}
 const scr=(t,rows)=>patch(3.2,1.4,(k,w,h)=>{k.fillStyle='#0c1c3c';k.fillRect(0,0,w,h);const g=k.createLinearGradient(0,0,w,0);g.addColorStop(0,'#ffe9a8');g.addColorStop(1,'#8fd0ee');k.fillStyle=g;k.fillRect(0,0,w,h*.24);T1(k,'臺中車站  '+t,.15,h*.125,h*.15,'#17355f');k.fillStyle='#1c4c9c';k.fillRect(0,h*.24,w,h*.09);['車次','終點站','經由','車種','時間','月台'].forEach((v,i)=>T1(k,v,w*(.08+i*.168),h*.287,h*.06,'#cfe2ff','center'));[...rows,...rows].slice(0,7).forEach((r,j)=>{k.fillStyle=j%2?'#0f2348':'#091630';k.fillRect(0,h*(.33+j*.095),w,h*.095);r.forEach((v,i)=>T1(k,v,w*(.08+i*.168),h*(.378+j*.095),h*.072,['#fff','#fff','#9fd3ff','#ffb04a','#ffe27a','#8be28b'][i],'center'))})});
 // two banks of screens, each board · clock · board (photo)
 const clk=patch(1.3,1.4,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#16365f');g.addColorStop(1,'#7cc4e8');k.fillStyle=g;k.fillRect(0,0,w,h);const cy=h*.42;k.fillStyle='#c9a24a';k.beginPath();k.arc(w/2,cy,.5,0,7);k.fill();k.fillStyle='#fdfdf8';k.beginPath();k.arc(w/2,cy,.46,0,7);k.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;T1(k,String(i||12),w/2+Math.sin(a)*.37,cy-Math.cos(a)*.37,.085,'#222','center')}k.strokeStyle='#222';k.lineCap='round';k.lineWidth=.035;k.beginPath();k.moveTo(w/2-.02,cy+.02);k.lineTo(w/2+.06,cy-.24);k.stroke();k.lineWidth=.024;k.beginPath();k.moveTo(w/2,cy);k.lineTo(w/2+.3,cy-.14);k.stroke();T1(k,'臺中車站  歡迎您',w/2,h*.9,.12,'#fff','center')});
 {const sS=scr('南下 Southbound',RW.s),sN=scr('北上 Northbound',RW.n);for(const c of[35.3,44.5]){put(sS,HX-.265,L2+3.3,c-2.38,3.2,1.4,'nx');put(clk,HX-.265,L2+3.3,c,1.3,1.4,'nx');put(sN,HX-.265,L2+3.3,c+2.38,3.2,1.4,'nx')}}
 for(let i=0;i<8;i++){plate([[String(i+1),'',['#1c4f9c','#fff']]],HX-.09,L2+2.28,32.6+i*2.08,.3,.3,'nx');if(i%2===0)CLERKS.push([HX+.9,32.6+i*2.08,Math.PI/2,L2])}
 // queue rails
 for(const z of[34.6,38.8,43,47.2]){for(const x of[HX-1.6,HX-3.2]){post('steel',x,z,.032,Y,Y+.95);post('steel',x,z,.16,Y,Y+.03,3);post('black',x,z,.04,Y+.84,Y+.94)}B('red',HX-3.2,HX-1.6,Y+.86,Y+.91,z-.004,z+.004)}
 // reserved-ticket machine (photo): white cabinet, blue side bar with the card slots, blue swoosh at the foot
 const kF=patch(.94,1.9,(k,w,h)=>{k.fillStyle='#f1f2ef';k.fillRect(0,0,w,h);T1(k,'對號列車自動售票機',w/2,.12,.085,'#1b2126','center',w-.1);T1(k,'TICKETS VENDING MACHINE',w/2,.2,.042,'#444','center');k.fillStyle='#1f6fc4';k.fillRect(.62,.27,.28,.8);k.fillStyle='#d9dcdc';k.fillRect(.08,.33,.5,.4);k.fillStyle='#10161c';k.fillRect(.12,.37,.42,.32);const g=k.createLinearGradient(0,.37,0,.69);g.addColorStop(0,'#7db8e8');g.addColorStop(1,'#e9f3fa');k.fillStyle=g;k.fillRect(.13,.38,.4,.3);k.fillStyle='#1f6fc4';k.fillRect(.13,.38,.4,.05);for(let i=0;i<6;i++){k.fillStyle=['#e8553a','#f2b233','#4aa564','#3a7fd0','#8a5fc0','#e07aa0'][i];k.fillRect(.15+(i%3)*.125,.46+(i>>1>1?1:i/3|0)*.1,.11,.08)}
  k.fillStyle='#e9ecec';k.fillRect(.67,.36,.18,.26);k.fillStyle='#22282d';k.fillRect(.7,.4,.12,.05);k.fillRect(.7,.5,.12,.08);k.fillStyle='#c9cdcf';k.fillRect(.68,.72,.16,.12);k.fillStyle='#111';k.fillRect(.7,.77,.12,.02);T1(k,'2 信用卡',.76,.315,.055,'#fff','center');T1(k,'▶1 點選螢幕購票',.08,.295,.04,'#c0281e');T1(k,'▶3 取票口',.08,.83,.045,'#c0281e');k.fillStyle='#2a2f33';k.fillRect(.1,.89,.36,.13);k.fillStyle='#5a6268';k.fillRect(.13,.92,.3,.05);T1(k,'臺灣鐵路',.1,1.12,.05,'#1b3a63');k.strokeStyle='#a8adaf';k.lineWidth=.006;k.beginPath();k.moveTo(0,1.2);k.lineTo(w,1.2);k.stroke();k.fillStyle='#1c4fae';k.beginPath();k.moveTo(0,h);k.lineTo(0,1.62);k.bezierCurveTo(.4,1.66,.6,1.6,.66,1.22);k.lineTo(w,1.22);k.lineTo(w,h);k.fill()});
 const kiosk=(x,z,o)=>{B('white',x-.4,x+.4,Y+.04,Y+1.97,z-.49,z+.49);B('dark',x-.38,x+.38,Y,Y+.05,z-.46,z+.46);print(kF,x+o*.405,Y+1.005,z,.94,1.9,o>0?'px':'nx');col(x-.42,x+.42,z-.5,z+.5,L2,Y+1.9)};
 const kioskZ=(x,z)=>{B('white',x-.49,x+.49,Y+.04,Y+1.97,z-.4,z+.4);B('dark',x-.46,x+.46,Y,Y+.05,z-.38,z+.38);print(kF,x,Y+1.005,z-.405,.94,1.9,'nz');col(x-.5,x+.5,z-.42,z+.42,L2,Y+1.9)};
 // reserved-seat machines in a row on the 復興路 side, clear of the passage to exits 3 and 4
 wall('tile',186.6,HX+3.5,68.3,68.5);wall('tile',186.6,186.8,66.9,68.4);B('panel',186.6,HX+3.5,L2+2.5,CH+.1,67.2,68.3);plate([['對號列車自動售票機','Reserved Ticket Vending Machine',WHT]],191.8,L2+2.95,67.17,6,.62,'nz');for(let i=0;i<5;i++)kioskZ(188+i*2,67.85);
 wall('tile',HX,HX+.3,68.4,72.7);
 let tt;const tt0=()=>tN;const tN=patch(.4,.84,(k,w,h)=>{k.fillStyle='#fbfbf7';k.fillRect(0,0,w,h);k.fillStyle='#c9352a';k.fillRect(0,0,w,.1);T1(k,'購票說明',w/2,.05,.065,'#fff','center');for(let i=0;i<13;i++){k.fillStyle=i%4?'#8a8f92':'#2a5aa8';k.fillRect(.04,.15+i*.05,.32-(i*7%5)*.03,.014)}});
 // booth face to the hall (photo): pale blue mural over the whole wall, seven machines set back in a stainless recess behind a black ledge, red LED strip above them
 const TZ0=58.3,TZ1=66.6,TY0=Y+.82,TY1=Y+2.12;wallW('white',GX-.15,GX+.15,57.4,67.6,[[TZ0,TZ1]],.82,2.12);B('steel',GX-.62,GX-.58,TY0,TY1,TZ0,TZ1);for(const z of[TZ0,TZ1])B('steel',GX-.6,GX+.17,TY0,TY1,z-.02,z+.02);B('steel',GX-.6,GX+.17,TY1,TY1+.03,TZ0,TZ1);B('black',GX-.6,GX+.5,TY0-.07,TY0,TZ0-.12,TZ1+.12);
 for(const[y0,y1,z0,z1]of[[TY0,TY1,TZ0-.07,TZ0],[TY0,TY1,TZ1,TZ1+.07],[TY1,TY1+.07,TZ0-.07,TZ1+.07]])B('steel',GX+.15,GX+.19,y0,y1,z0,z1);
 {const MH=CH+.1-Y,mu=patch(10.2,MH,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#a9d3e2');g.addColorStop(1,'#c4e2ec');k.fillStyle=g;k.fillRect(0,0,w,h);const X=i=>.5+i*(w-1)/23,y=.95;// route diagram: sea line above, mountain line below
   k.lineWidth=.05;k.strokeStyle='#3f9a58';k.beginPath();k.moveTo(.35,y);k.lineTo(w-.35,y);k.stroke();k.strokeStyle='#27407a';k.setLineDash([.1,.05]);k.beginPath();k.moveTo(X(8),y);k.lineTo(X(8),.42);k.lineTo(X(15),.42);k.lineTo(X(15),y);k.stroke();k.setLineDash([]);
   ['基隆','八堵','七堵','南港','松山','臺北','板橋','桃園','竹南','苗栗','三義','豐原','潭子','臺中','新烏日','彰化','員林','斗六','嘉義','新營','臺南','高雄','屏東','潮州'].forEach((n,i)=>{const c=n==='臺中';k.fillStyle=c?'#d8382c':'#fff';k.strokeStyle='#27407a';k.lineWidth=.015;k.beginPath();k.arc(X(i),y,c?.075:.045,0,7);k.fill();k.stroke();T1(k,n,X(i),y+.17,.11,c?'#d8382c':'#1b3a63','center',.4)});['大甲','沙鹿','清水','通霄','苑裡'].forEach((n,i)=>{const x=X(9.2+i*1.2);k.fillStyle='#fff';k.beginPath();k.arc(x,.42,.04,0,7);k.fill();k.stroke();T1(k,n,x,.27,.1,'#1b3a63','center')});k.fillStyle='#fff';k.fillRect(w-1.95,.14,1.5,.46);k.fillStyle='#27407a';k.fillRect(w-1.95,.14,1.5,.13);T1(k,'西部幹線 Western Line',w-1.2,.205,.08,'#fff','center');T1(k,'━ 山線　╍ 海線',w-1.2,.44,.1,'#333','center');
   // landscape along the foot
   const b=h-.02;k.fillStyle='#8cc7dd';k.fillRect(0,b-.32,1.6,.32);const hill=(x,r,ry,c)=>{k.fillStyle=c;k.beginPath();k.ellipse(x,b,r,ry,0,Math.PI,0);k.fill()};hill(3.2,2.4,.34,'#9ccb58');hill(6.4,2.8,.38,'#86bd4c');hill(9.2,2.2,.33,'#9ccb58');hill(4.6,.55,.68,'#4f9a4a');hill(5.3,.45,.52,'#63ab52');k.fillStyle='#6d7278';k.fillRect(2.4,b-.55,.62,.3);k.fillStyle='#3f454b';k.beginPath();k.moveTo(2.32,b-.55);k.lineTo(2.71,b-.72);k.lineTo(3.1,b-.55);k.fill();k.fillStyle='#8fb9c9';k.beginPath();k.moveTo(3.25,b-.25);k.quadraticCurveTo(3.32,b-.75,3.6,b-.72);k.quadraticCurveTo(3.85,b-.7,3.9,b-.25);k.fill();
   for(let i=0;i<4;i++){k.fillStyle='#b9bfc0';k.fillRect(5.9+i*.36,b-.5,.34,.26);k.fillStyle='#565c62';k.beginPath();k.moveTo(5.88+i*.36,b-.5);k.lineTo(6.07+i*.36,b-.64);k.lineTo(6.26+i*.36,b-.5);k.fill()}for(const x of[.95,1.95,4.05,7.6,8.0,9.7]){k.fillStyle='#7a5a3a';k.fillRect(x-.02,b-.42,.04,.18);k.fillStyle='#3f8f47';k.beginPath();k.arc(x,b-.5,.14,0,7);k.arc(x+.09,b-.44,.1,0,7);k.fill()}k.fillStyle='#d23c30';k.fillRect(4.9,b-.2,.42,.09);k.fillRect(4.99,b-.27,.24,.08);k.fillStyle='#222';for(const x of[5,5.22]){k.beginPath();k.arc(x,b-.1,.045,0,7);k.fill()}k.fillStyle='#a5352c';k.fillRect(.35,b-.3,.7,.12);k.fillStyle='#e9e4d8';k.fillRect(.5,b-.42,.3,.12);
   k.fillStyle='#f4f4f0';k.fillRect(8.35,b-.36,1.2,.2);k.fillStyle='#cc2f28';k.fillRect(8.35,b-.24,1.2,.05);k.fillStyle='#24313c';for(let i=0;i<6;i++)k.fillRect(8.42+i*.18,b-.33,.12,.07);T1(k,'TAICHUNG STATION',6.9,b-.78,.22,'#7f9aa6','center')});
  const[u0,v0,u1,v1]=mu,zc=62.5,W=10.2,uz=z=>u0+(zc+W/2-z)/W*(u1-u0),vy=y=>v0+(y-Y)/MH*(v1-v0),pc=(a,b,c,d)=>Q4('print',[GX+.156,c,b],[GX+.156,c,a],[GX+.156,d,a],[GX+.156,d,b],[uz(b),vy(c),uz(a),vy(c),uz(a),vy(d),uz(b),vy(d)]);const e0=57.42,e1=67.58,T=Y+MH;pc(e0,e1,Y,TY0);pc(e0,e1,TY1,T);pc(e0,TZ0,TY0,TY1);pc(TZ1,e1,TY0,TY1)}
 const mF=patch(.86,1.02,(k,w,h)=>{k.fillStyle='#c9ced1';k.fillRect(0,0,w,h);k.fillStyle='#1d4f9e';k.fillRect(.03,.74,w-.06,.25);k.fillRect(.03,.03,w-.06,.05);k.fillStyle='#0b1710';k.fillRect(.08,.12,.3,.12);T1(k,'25',.23,.18,.09,'#56e070','center');k.fillStyle='#f3f3ee';k.fillRect(.44,.12,.34,.2);for(let i=0;i<5;i++){k.fillStyle=i?'#777':'#c33';k.fillRect(.47,.145+i*.034,.26-(i%3)*.05,.012)}for(let r=0;r<5;r++)for(let c=0;c<11;c++){k.fillStyle=r<4?(c%4===3?'#f0c94c':'#fafaf6'):'#e06a4a';k.fillRect(.08+c*.064,.37+r*.062,.054,.046);k.fillStyle='#555';k.fillRect(.09+c*.064,.388+r*.062,.03,.008)}k.fillStyle='#14181b';k.fillRect(.33,.8,.22,.13);k.fillStyle='#e8eaea';k.fillRect(.1,.8,.12,.09);k.fillRect(.64,.8,.1,.13);k.fillStyle='#14181b';k.fillRect(.13,.84,.06,.012);k.fillRect(.66,.83,.06,.02)});
 for(let i=0;i<7;i++){const z=TZ0+.62+i*1.17;B('white',GX-.58,GX-.36,TY0,TY0+1.04,z-.45,z+.45);print(mF,GX-.355,TY0+.52,z,.86,1.02,'px');if(i<6){B('steel',GX-.58,GX-.4,TY0,TY0+1.04,z+.47,z+.7);print(tt0(),GX-.395,TY0+.62,z+.585,.2,.42,'px')}}
 put(patch(8.2,.2,(k,w,h)=>{k.fillStyle='#160402';k.fillRect(0,0,w,h);T1(k,'搭乘對號列車請先購票劃位　　出口2 往復興路　　臺中車站關心您的旅途平安　　請勿跨越月台黃線',w/2,h*.53,.135,'#ff4a2e','center')}),GX-.3,TY1-.12,(TZ0+TZ1)/2,8.2,.2,'px');B('black',GX-.36,GX-.31,TY1-.23,TY1,TZ0,TZ1);for(let q=TZ0+.5;q<TZ1;q+=1.4)down('lamp',GX-.28,GX-.2,q,q+.9,TY1-.004);
 board(led(['南','下'],RW.s.slice(0,3),2.3,.7),GX+.3,Y+2.62,60.6,2.3,.7,'px');board(led(['北','上'],RW.n.slice(0,3),2.3,.7),GX+.3,Y+2.62,64.6,2.3,.7,'px');
 // timetable stands and full-height posters on the wall right of the gates
 const poster=(t,s,c1,c2,kind)=>patch(1.3,1.9,(k,w,h)=>{const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,c1);g.addColorStop(.62,c2);k.fillStyle=g;k.fillRect(0,0,w,h);const H0=h*.62;
  if(kind===0){k.fillStyle='#2f5a4c';for(let i=0;i<14;i++){k.beginPath();k.arc(i*.1,H0-.03-rr()*.08,.1+rr()*.05,0,7);k.fill()}k.fillStyle='#4d7f86';k.fillRect(0,H0,w,h-H0);for(const x of[.42,.86]){k.fillStyle='#b5402e';k.beginPath();k.moveTo(x-.26,H0-.12);k.lineTo(x,H0-.44);k.lineTo(x+.26,H0-.12);k.fill();k.fillStyle='#f0e6d2';k.fillRect(x-.18,H0-.12,.36,.14);k.fillStyle='rgba(181,64,46,.35)';k.beginPath();k.moveTo(x-.24,H0+.14);k.lineTo(x,H0+.42);k.lineTo(x+.24,H0+.14);k.fill()}}
  else if(kind===1){k.fillStyle='#fff3c4';k.beginPath();k.arc(w*.68,H0-.1,.13,0,7);k.fill();k.fillStyle='#5d4a63';k.fillRect(0,H0,w,h-H0);for(let i=0;i<26;i++){k.fillStyle=`rgba(255,${190+rr()*50|0},140,${.15+rr()*.35})`;k.fillRect(rr()*w,H0+rr()*(h-H0),.1+rr()*.4,.008)}k.strokeStyle='#fdfaf2';k.lineWidth=.014;for(const x of[.2,.42,.95]){k.beginPath();k.moveTo(x,H0);k.lineTo(x,H0-.42);for(let a=0;a<3;a++){k.moveTo(x,H0-.42);k.lineTo(x+Math.cos(a*2.1+x*3)*.2,H0-.42+Math.sin(a*2.1+x*3)*.2)}k.stroke()}}
  else{k.fillStyle='#7a5b3e';k.beginPath();k.moveTo(w*.42,H0);k.lineTo(w*.58,H0);k.lineTo(w*1.05,h);k.lineTo(-.05,h);k.fill();k.strokeStyle='#d9d4c4';k.lineWidth=.02;k.beginPath();k.moveTo(w*.46,H0);k.lineTo(w*.2,h);k.moveTo(w*.54,H0);k.lineTo(w*.8,h);k.stroke();for(let i=0;i<34;i++){k.fillStyle=['#2f6e3c','#46904a','#6bae55'][i%3];const l=i%2;k.beginPath();k.arc(l?rr()*.42:w-rr()*.42,H0-.35+rr()*.75,.07+rr()*.1,0,7);k.fill()}}
  T1(k,t,w/2,h*.13,.21,'#fff','center',w*.9);T1(k,s,w/2,h*.215,.085,'#fff','center',w*.9);k.fillStyle='rgba(255,255,255,.92)';k.fillRect(0,h-.14,w,.14);T1(k,'臺中市 Taichung City',.06,h-.07,.06,'#333')});
 tt=patch(1.3,1.9,(k,w,h)=>{k.fillStyle='#143a72';k.fillRect(0,0,w,h);T1(k,'臺中站列車時刻表',w/2,.16,.13,'#ffd75a','center');k.fillStyle='#fbfbf6';k.fillRect(.06,.3,w-.12,h-.36);for(let c=0;c<2;c++)for(let r=0;r<22;r++){const x=.09+c*.58,y=.34+r*.068;k.fillStyle=r===0?(c?'#d8782c':'#2f8f5b'):r%2?'#e3ecdf':'#f7f1df';k.fillRect(x,y,.54,.06);if(r)for(let q=0;q<4;q++){k.fillStyle=rr()<.2?'#c22':'#333';k.fillRect(x+.03+q*.13,y+.02,.08,.02)}}});
 const PO=[poster('臺中公園 湖心亭','Taichung Park','#2f6fa8','#f2d9b0',0),poster('高美濕地','Gaomei Wetlands','#f0a040','#d8604c',1),poster('綠空鐵道','Green Rail Trail','#2f7fae','#d5e6c8',2)];
 [[22,PO[0]],[25.2,PO[1]],[28.4,PO[2]],[36.2,tt],[38.2,tt]].forEach(([z,p])=>{B('steel',GX+.15,GX+.2,Y+.55,Y+2.6,z-.72,z+.72);print(p,GX+.215,Y+1.57,z,1.3,1.9,'px');B('glass',GX+.225,GX+.23,Y+.6,Y+2.55,z-.67,z+.67,'pypxny')});
 for(let i=0;i<3;i++){const z=59+i*1.02,x=189.4;/* free-standing timetables by the counter */B('white',x-.09,x+.09,Y+.12,Y+2.12,z-.5,z+.5);B('white',x-.26,x+.26,Y,Y+.12,z-.5,z+.5);for(const o of[-1,1])print(tt,x+o*.095,Y+1.16,z,.9,1.7,o>0?'px':'nx');col(x-.2,x+.2,z-.5,z+.5,L2,Y+2)}plate([['1・2・3 月台','Platforms 1 / 2 / 3',BLK],['↓ 剪票口','Ticket Gate',WHT]],GX+.18,L2+3.3,32,4.4,.55,'px');
 for(const[x,z,p]of[[173,33.6,PO[1]],[185,49,PO[0]],[173,57.2,PO[2]],[185,33.6,tt]]){for(const o of[-1,1]){B('white',x+Math.min(o*.62,o*.645),x+Math.max(o*.62,o*.645),Y+.42,Y+2.28,z-.6,z+.6);print(p,x+o*.65,Y+1.35,z,1.14,1.78,o>0?'px':'nx')}}
 // hanging signs over the hall
 hang([['1出口 ↑','',YEL,.6],['↑ 剪票口','Ticket Gate',WHT,1],['↑ 月台','Platform',BLK,1],['售票處','Tickets',WHT,.9]].slice(1),[['售票處 ↑','Tickets',WHT,.8],['出口 3・4 ↑','Exit  Dazhi Rd.',YEL],['出口 5・7 ←','Exit  Taiwan Blvd.',YEL],['出口 2 →','Exit  Fuxing Rd.',YEL]],181,L2+3.05,49,8.4,.62,'px');
 hang([['↑ 售票大廳','Ticket Hall',WHT,1],['↑ 剪票口','Ticket Gate',WHT,1],['↑ 出口 2 復興路','Exit 2  Fuxing Rd.',YEL,1.2]],[['↑ 臺中轉運中心','Transfer Center',BLK,1.3],['出口 5・7 ↑','Exit 5 / 7',YEL,1]],179,L2+3.05,20.2,8.4,.62,'nz');
 hang([['出口 2 復興路 ↑','Exit 2  Fuxing Rd.',YEL]],null,166,L2+3.05,67,4.2,.6,'nz');
 // convenience: bento shop in the corner by the forecourt (臺鐵便當本舖), planters
 beginXF({tx:0,tz:0,ox:0,oz:0,c:1,s:0,k:1});YB=L2;shop({x0:HX,x1:205,z0:18,z1:26.6},'nx','臺鐵便當本舖','#1d4f9c','bento');YB=0;endXF();
 const plant=(x,z)=>{PROPS.add('plant',x,Y,z,x*1.7,1.25);PROPS.add('plant',x+.5,Y,z+.35,x*2.9,.85);col(x-.35,x+.75,z-.35,z+.6,L2,Y+1)};
 plant(171.6,20);plant(187,20);plant(129.2,49);plant(144.8,49);

 const escS=patch(.24,.76,(k,w,h)=>{k.fillStyle='#fbfbf6';k.fillRect(0,0,w,h);k.fillStyle='#d2342a';k.fillRect(0,0,w,.16);T1(k,'注意安全',w/2,.08,.05,'#fff','center');k.fillStyle='#1d5fae';for(let i=0;i<4;i++){k.beginPath();k.arc(w/2,.25+i*.135,.052,0,7);k.fill()}}),stepS=patch(1.5,.13,(k,w,h)=>{k.fillStyle='#f7f4ee';k.fillRect(0,0,w,h);T1(k,'上下階梯請小心行走  Watch Your Step',w/2,h*.55,.078,'#c0302a','center',w*.95)});
 await LOAD.breathe();
 // ---- stairs and escalators. s=+1 rises toward +x, −1 toward −x; st/es = z ranges
 const esc=(xa,ya,s,z0,z1,run,H)=>{const w=z1-z0,P=t=>[xa+s*t*run,ya+t*H],n=Math.round(H/.2),cz=(z0+z1)/2;
  for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n),x0=a[0],x1=b[0],y=b[1]-H/n*.5+.02,yb=y-H/n;// grooved tread + riser
   Q4('tread',...(s>0?[[x0,y,z0+.14],[x0,y,z1-.14],[x1,y,z1-.14],[x1,y,z0+.14]].map(v=>v):[[x0,y,z1-.14],[x0,y,z0+.14],[x1,y,z0+.14],[x1,y,z1-.14]]));Q4('rubber',...(s>0?[[x0,yb,z0+.14],[x0,yb,z1-.14],[x0,y,z1-.14],[x0,y,z0+.14]]:[[x0,yb,z1-.14],[x0,yb,z0+.14],[x0,y,z0+.14],[x0,y,z1-.14]]))}
  const a=P(0),b=P(1),e=.75*s;
  for(const z of[z0+.07,z1-.07]){bar('steel',a[0],a[1]+.12,b[0],b[1]+.12,z,.34,.14);uprightQuad('glass',[a[0]-e,a[1]+.1,z],[b[0]+e,b[1]+.1,z],[b[0]+e,b[1]+.92,z],[a[0]-e,a[1]+.92,z]);
   {const R=.36,lo=a[0]-e*1.2,hi2=b[0]+e*1.2,pts=[],D=Math.sign(e);for(let i=9;i>=0;i--){const t=i/9*Math.PI;pts.push([lo-D*Math.sin(t)*R,a[1]+.98-R+Math.cos(t)*R])}pts.push(a.map((v,i)=>v+i*.98),b.map((v,i)=>v+i*.98));for(let i=0;i<=9;i++){const t=i/9*Math.PI;pts.push([hi2+D*Math.sin(t)*R,b[1]+.98-R+Math.cos(t)*R])}if(s<0)pts.reverse();tube('rubber',pts,z,.055,.085)}bar('steel',a[0],a[1]+.93,b[0],b[1]+.93,z,.03,.05);bar('lamp',a[0],a[1]+.315,b[0],b[1]+.315,z,.03,.03);
   for(const[p,d]of[[a,-1],[b,1]]){const X=p[0]+d*e*1.2,R=.36,D=Math.sign(d*e);
    Q4('glass',[X,p[1]+.3,z],[X+D*R*.8,p[1]+.42,z],[X+D*R*.8,p[1]+.82,z],[X,p[1]+.94,z]);B('steel',Math.min(p[0],X+D*.2),Math.max(p[0],X+D*.2),p[1],p[1]+.3,z-.09,z+.09);B('steel',Math.min(p[0],X),Math.max(p[0],X),p[1]+.3,p[1]+.33,z-.03,z+.03)}}
  for(const[p,d]of[[a,-1],[b,1]]){const X=p[0]+d*s*1.05;up('steel',Math.min(p[0],X),Math.max(p[0],X),z0+.14,z1-.14,p[1]+.012);const X2=p[0]+d*s*.16;up('yellow',Math.min(p[0],X2),Math.max(p[0],X2),z0+.14,z1-.14,p[1]+.018)}
  for(const z of[z0-.02,z1+.02]){const x=a[0]-s*2.1;B('steel',x-.07,x+.07,a[1],a[1]+1.08,z-.07,z+.07);B('yellow',x-.072,x+.072,a[1]+.35,a[1]+.75,z-.05,z+.05);col(x-.08,x+.08,z-.08,z+.08,a[1]-.1,a[1]+1.1)}print(escS,a[0]-s*2.175,a[1]+.55,z0-.02,.12,.38,s>0?'nx':'px');return cz&&w};
 const steps=(xa,ya,s,z0,z1,run,H)=>{const n=Math.round(H/.166),d=run/n,h=H/n;for(let i=0;i<n;i++){const x0=xa+s*i*d,x1=x0+s*d,y=ya+i*h;Q4('gran',...(s>0?[[x0,y,z0],[x0,y,z1],[x0,y+h,z1],[x0,y+h,z0]]:[[x0,y,z1],[x0,y,z0],[x0,y+h,z0],[x0,y+h,z1]]),[0,0,z1-z0,0,z1-z0,h,0,h]);
   up('gran',Math.min(x0,x1),Math.max(x0,x1),z0,z1,y+h);const e0=x0+s*.025,e=x0+s*.085;up('nose',Math.min(e0,e),Math.max(e0,e),z0+.06,z1-.06,y+h+.006);if(i%9===4)print(stepS,x0-s*.006,y+h*.5,(z0+z1)/2,Math.min(1.5,(z1-z0)*.7),.12,s>0?'nx':'px')}
  if(z1-z0>3.4){const zc=(z0+z1)/2;for(const z of[zc-.09,zc+.09]){bar('steel',xa,ya+.88,xa+s*run,ya+H+.88,z,.04,.04);bar('steel',xa-s*.35,ya+.88,xa,ya+.88,z,.04,.04)}const N=Math.round(run/2.4);for(let i=0;i<=N;i++)post('steel',xa+s*run*i/N,zc,.022,ya+H*i/N,ya+H*i/N+.86);for(let i=0;i<run;i++)col(Math.min(xa+s*i,xa+s*(i+1)),Math.max(xa+s*i,xa+s*(i+1)),zc-.09,zc+.09,ya+i/run*H-1,ya+(i+1)/run*H+.6)}
  for(const z of[z0+.05,z1-.05]){for(const o of[.62,.92]){bar('steel',xa,ya+o,xa+s*run,ya+H+o,z,.045,.045);bar('steel',xa-s*.32,ya+o,xa,ya+o,z,.045,.045)}B('steel',xa-s*.32-.022,xa-s*.32+.022,ya,ya+.94,z-.022,z+.022);const N=Math.round(run/1.4);for(let i=0;i<=N;i++){const x=xa+s*run*i/N,y=ya+H*i/N;B('steel',x-.02,x+.02,y,y+.92,z-.02,z+.02)}uprightQuad('glass',[xa,ya+.16,z],[xa+s*run,ya+H+.16,z],[xa+s*run,ya+H+.58,z],[xa,ya+.58,z])}};
 // one bank (stairs + escalators side by side): soffit, clad flanks, colliders, walkable strip
 const bank=(xa,ya,s,run,H,parts,{soffit='panel',flank='tile',yb=null}={})=>{const zs=parts.flatMap(p=>[p[1],p[2]]),z0=Math.min(...zs),z1=Math.max(...zs),xb=xa+s*run;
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
  const[wx0,wx1,wz0,wz1]=W,xo=s>0?wx0:wx1;B('tile',wx0,wx1,CH-.02,PY-.02,wz0-.02,wz0+.02,'pyny');B('tile',wx0,wx1,CH-.02,PY-.02,wz1-.02,wz1+.02,'pyny');B('tile',xo-.02,xo+.02,CH-.02,PY-.02,wz0,wz1,'pyny');{const xt=s>0?wx1:wx0;B('tile',xt-.03,xt+.03,CH-.02,PY-.02,wz0,wz1,'pyny')}
  if(one){rail(wx0,wx1,26.2,27.95,PY-.02,1.1);col(wx0,wx1,26.2,28,PY-1,PY+1.2)}
  rail(wx0,wx1,wz0-.09,wz0,PY);rail(wx0,wx1,wz1,wz1+.09,PY);rail(xo-.05,xo+.05,wz0,wz1,PY);
  // 2F: hanging sign at the foot (black, as built), direction plates and an LED strip on the column beside the stair
  hang([[`↑ ${p.n} 月台`,`Platform ${p.n}`,BLK,1],[p.dest,p.en,BLK,1.5]],[['剪票口・出口','Ticket Gate / Exit',YEL]],foot-s*.6,L2+3.05,p.zc,4.4,.62,s>0?'nx':'px');
  // platform: frame with the exit sign and the departures boards for both tracks
  const xf=top+s*2.2,d=s>0?'px':'nx',nd=s>0?'nx':'px';for(const z of[p.zc-2.6,p.zc+2.6]){B('white',xf-.09,xf+.09,PY,PY+3.7,z-.09,z+.09);col(xf-.12,xf+.12,z-.12,z+.12,PY,PY+3.6)}B('white',xf-.1,xf+.1,PY+3.55,PY+3.75,p.zc-3.6,p.zc+3.6);
  hang([['電梯 ↑','Elevator',WHT,1],['↓ 出口','Exit',YEL,1.1],['電梯 ↑','Elevator',WHT,1]],[['臺中','Taichung',WHT]],xf,PY+2.75,p.zc,4.2,.46,d,PY+3.55);
  const R1=p.n==='2'?RW.n:RW.s;if(p.b)for(const[z,t]of[[p.zc+2.1,p.a],[p.zc-2.1,p.b]]){const tex=led([t,''],R1.filter(r=>r[5]===t).slice(0,2),2.7,.72);board(tex,xf,PY+4.2,z,2.7,.72,d)}}
 // shaft walls round a working lift (core/lifts.js): doors = [[floor y, side −1|1|0 = both x ends]…]
 const shaft=(n,x0,x1,z0,z1,y0,y1,doors)=>{const zc=(z0+z1)/2,W=LWT;for(const[a,b]of[[z0,z0+W],[z1-W,z1]])B(n,x0,x1,y0,y1,a,b,'pyny');for(const e of[-1,1]){const a=e>0?x1-W:x0,b=a+W,D=doors.filter(d=>!d[1]||d[1]===e).sort((p,q)=>p[0]-q[0]);if(!D.length){B(n,a,b,y0,y1,z0+W,z1-W,'pypznz');continue}
   B(n,a,b,y0,y1,z0+W,zc-LDW,'pyny');B(n,a,b,y0,y1,zc+LDW,z1-W,'pyny');let y=y0;for(const[f]of D){if(f>y+.01)B(n,a,b,y,f,zc-LDW,zc+LDW,'pznz');y=f+LDH}if(y<y1)B(n,a,b,y,y1,zc-LDW,zc+LDW,'pypznz')}};
 // door frame, call panel and position lamp on the outside of a shaft whose wall face is at x, looking along o
 const liftFace=(x,z,y,o,h=LDH)=>{const F=(q,a,b,c,d,e=.1)=>B(q,x+Math.min(0,o*e),x+Math.max(0,o*e),a,b,c,d);F('white',y,y+h+.14,z-LDW-.14,z-LDW);F('white',y,y+h+.14,z+LDW,z+LDW+.14);F('white',y+h,y+h+.14,z-LDW,z+LDW);F('steel',y+.95,y+1.35,z+.88,z+1.02,.03);F('lamp',y+1.2,y+1.25,z+.925,z+.975,.036);F('black',y+h+.03,y+h+.11,z-.2,z+.2,.12);up('steel',x+Math.min(0,o*.35),x+Math.max(0,o*.35),z-LDW,z+LDW,y+.008)};
 // lifts: tiled shaft on 2F, glass and white steel on the platform, stainless doors both ways
 for(const p of PF){const z0=p.zc-1.35,z1=p.zc+1.35;lift({cx:137,cz:p.zc,ax:1,az:0},1.4,1.35,[{y:L2,v:.09,side:0},{y:PY,v:.02,side:0}]);shaft('tile',135.6,138.4,z0,z1,Y,CH+.1,[[Y,0]]);for(const z of[z0+.1,z1-.1])B('glass',135.7,138.3,PY,PY+2.9,z-.01,z+.01,'pynypxnx');for(const x of[135.7,138.3]){for(const[a,b]of[[z0+.1,p.zc-.62],[p.zc+.62,z1-.1]])B('glass',x-.01,x+.01,PY,PY+2.9,a,b,'pynypznz');B('glass',x-.01,x+.01,PY+2.3,PY+2.9,p.zc-.62,p.zc+.62,'pynypznz')}for(const x of[135.6,138.26])for(const z of[z0,z1-.14])B('white',x,x+.14,PY,PY+2.95,z,z+.14);B('white',135.5,138.5,PY+2.9,PY+3.1,z0-.1,z1+.1);B('steel',135.55,138.45,Y,Y+.12,z0-.012,z1+.012,'ny');
  for(const[y,h]of[[Y,2.25],[PY,2.25]])for(const[x,o]of[[135.6,-1],[138.4,1]]){const F=(q,a,b,c,d)=>B(q,x+Math.min(0,o*.1),x+Math.max(0,o*.1),a,b,c,d);F('white',y,y+h+.12,p.zc-.76,p.zc-.62);F('white',y,y+h+.12,p.zc+.62,p.zc+.76);F('white',y+h,y+h+.12,p.zc-.62,p.zc+.62);B('steel',x+Math.min(0,o*.03),x+Math.max(0,o*.03),y+.95,y+1.35,p.zc+.88,p.zc+1.02);B('lamp',x+Math.min(0,o*.036),x+Math.max(0,o*.036),y+1.2,y+1.25,p.zc+.925,p.zc+.975);B('black',x+Math.min(0,o*.12),x+Math.max(0,o*.12),y+h+.02,y+h+.1,p.zc-.2,p.zc+.2);up('steel',x+Math.min(0,o*.35),x+Math.max(0,o*.35),p.zc-.62,p.zc+.62,y+.008)}
  for(const[x,d]of[[135.52,'nx'],[138.48,'px']])plate([[`${p.n} 月台 電梯`,'Elevator',BLK]],x,L2+2.75,p.zc,2.1,.5,d)}
 // waiting area: perforated steel seats, charging counter by platform 1 (yellow/blue, photo), bins
 const seat=(x,z,n,red=0)=>{B('dark',x,x+n*.62,Y+.33,Y+.38,z-.03,z+.03);for(let i=0;i<n;i++)PROPS.add(i<red?'seatR':'seatG',x+(i+.5)*.62,Y,z,Math.PI);for(let i=0;i<=n;i++)PROPS.add('arm',x+i*.62,Y,z,Math.PI);for(const e of[.31,n*.62-.31]){post('dark',x+e,z,.03,Y,Y+.35);prism('dark',rrect(x+e-.035,x+e+.035,z-.3,z+.3,.03,1),Y,Y+.035)}col(x,x+n*.62,z-.25,z+.33,L2,Y+.9)};
 for(const x of[119,132.5,144])seat(x,66.6,5);for(const x of[126,139,150])for(const z of[36.4,38])seat(x,z,5,z>37?2:0);for(const x of[120,152])seat(x,20,5);for(const z of[21.4,23.2,25])for(const x of[167.2,170.9])if(!(x>169&&z>24))seat(x,z,5,z<22?3:0);
 B('yellow',131.5,138.5,Y,Y+.95,64.7,65.2);B('blue',131.4,138.6,Y+.95,Y+1.02,64.5,65.4);col(131.4,138.6,64.5,65.4,L2,Y+1);for(let i=0;i<6;i++){const x=132.1+i*1.16;prism('dark',rrect(x-.17,x+.17,63.73,64.07,.17),Y,Y+.05);post('steel',x,63.9,.04,Y+.05,Y+.52);prism(['blue','yellow','red'][i%3],rrect(x-.2,x+.2,63.7,64.1,.19),Y+.52,Y+.62)}col(131.8,138.2,63.7,64.1,L2,Y+.6);
 for(const[x,z]of[[156.2,40.6],[121,49]]){B('steel',x-.55,x+.55,Y,Y+.95,z-.25,z+.25);B('black',x-.4,x-.1,Y+.65,Y+.8,z-.26,z+.26);B('black',x+.1,x+.4,Y+.65,Y+.8,z-.26,z+.26);col(x-.55,x+.55,z-.25,z+.25,L2,Y+.9)}
 hang([['↑ 剪票口・出口 2・5・7','Main Gates',YEL,1.6],['售票大廳','Ticket Hall',WHT,1]],[['↑ 1・2 月台','Platforms 1 / 2',BLK,1.1],['3 月台 →','Platform 3',BLK,.9],['↑ 洗手間','Restrooms',WHT,.9]],157,L2+3.05,52.8,7,.6,'nx');
 hang([['↑ 1 出口','Exit 1',YEL,1],['↑ 洗手間','Restrooms',WHT,1]],[['↑ 售票大廳','Main Gates',YEL,1.2],['電梯 ↑','Elevator',WHT,.8]],121,L2+3.05,52.8,5.6,.55,'px');

 await LOAD.breathe();
 // ---- small fittings seen in the photos: cameras, extinguisher cabinets, green exit lights, steel lockers
 const cam2=(x,y,z,dx,dz)=>{post('white',x,z,.05,y,y+.1);const a=Math.atan2(dz,dx),c=Math.cos(a),q=Math.sin(a),P=(u,v,w)=>[x+u*c-v*q,y-.02+w,z+u*q+v*c],bx=(n,u0,u1,r)=>{const k=[[-r,-r],[r,-r],[r,r],[-r,r]];for(let i=0;i<4;i++){const[p0,p1]=[k[i],k[(i+1)%4]];Q4(n,P(u0,p0[0],p0[1]),P(u1,p0[0],p0[1]),P(u1,p1[0],p1[1]),P(u0,p1[0],p1[1]))}Q4(n,P(u1,-r,-r),P(u1,r,-r),P(u1,r,r),P(u1,-r,r))};bx('white',-.08,.26,.05);bx('black',.255,.263,.036)};
 cam2(GX+.3,L2+3.1,41.6,1,.6);cam2(GX+.3,L2+3.1,57,1,-.6);cam2(GX-.3,L2+3.1,56.8,-1,-.6);cam2(HX-.3,L2+3.9,49.4,-1,.3);cam2(WX+.3,L2+3.1,47,1,.6);cam2(142.6,L2+3.2,71.5,1,-.4);
 const exS=patch(.6,.22,(k,w,h)=>{k.fillStyle='#0d8a4a';k.fillRect(0,0,w,h);T1(k,'出口 EXIT',w/2,h*.55,.12,'#eafff0','center')}),fhS=patch(.6,.8,(k,w,h)=>{k.fillStyle='#c4231c';k.fillRect(0,0,w,h);k.strokeStyle='#8d1510';k.lineWidth=.015;k.strokeRect(.03,.03,w-.06,h-.06);T1(k,'消防栓',w/2,.2,.13,'#fff','center');k.fillStyle='#e9ecec';k.fillRect(w-.12,.4,.03,.14)});
 const hyd=(x,z,d)=>{const o=d[0]==='p'?1:-1;B('red',Math.min(x,x+o*.14),Math.max(x,x+o*.14),Y+.5,Y+1.5,z-.36,z+.36);print(fhS,x+o*.146,Y+1,z,.68,.94,d)};hyd(GX+.15,19.2,'px');hyd(WX+.15,24,'px');hyd(HX,30.3-.01,'nx');hyd(109.6,66.6,'nx');
 for(const[x,y,z,d]of[[GX+.17,L2+2.7,18.6,'px'],[HX-.03,L2+2.6,70.5,'nx'],[WX+.17,L2+2.7,26,'px']])put(exS,x,y,z,.6,.22,d);
 for(const[x,z]of[[161.56,34.3],[125.56,40.2],[149.56,57.6]])for(let i=0;i<2;i++){B('steel',x,x+.42,Y+.06,Y+1.05,z-1.0+i*.62,z-.42+i*.62);B('glass',x+.421,x+.424,Y+.2,Y+.95,z-.94+i*.62,z-.48+i*.62,'pypxny');B('dark',x+.4,x+.43,Y+.5,Y+.62,z-.47+i*.62,z-.44+i*.62);col(x,x+.42,z-1+i*.62,z-.4+i*.62,L2,Y+1)}
 await LOAD.breathe();
 // ---- south lobby (outside the small gates): two ticket windows, three machines, way out to the forecourt
 for(let i=0;i<3;i++)kiosk(109.1,64+i*1.15,-1);hang([['← 往站前平台・轉運中心','To Forecourt / Transfer Center',YEL,1.6],['售票處','Tickets',WHT,.8]],[['↑ 剪票口','Ticket Gate',WHT]],106,L2+3.05,52.5,5.6,.55,'px');
 await LOAD.breathe();
 // ---- exit 2: two escalators and a narrow stair down to 復興路
 bank(145,0,1,15,Y,[['e',69.35,70.5],['s',70.6,71.45],['e',71.55,72.6]],{soffit:'conc',flank:'conc'});rail(145,160,69.1,69.2);rail(144.9,145,69.1,72.7);
 {const s=STAIRS[STAIRS.length-1];s.y0=0;s.y1=L2;plate([['2F 售票大廳・月台 ↑','Ticket Hall / Platforms',BLK]],144.6,3.1,71,3.2,.6,'nx');hang([['↓ 出口 2 復興路','Exit 2  Fuxing Rd.',YEL]],null,160.6,L2+3,71,3.2,.55,'px')}

 // tactile paving along both edges of every platform: one continuous strip of studded tiles (photo), cut at the lifts and wells by keeping to the edge
 for(const[z0,z1]of[[109.5,117.5],[126.5,134.5],[141,149.5]])for(const z of[z0+.7,z1-1.3])up('tact',-67+SDX,272+SDX,z+SDZ,z+.6+SDZ,PY+.014);
 const KIT={Y,CH,M,MT,UNLIT,cv,speck,rr,Q4,B,up,down,post,prism,rrect,spot,put,print,patch,T1,plate,hang,wall,wallW,win,rail,bank,hyd,cam2,seat,exS,COLS,WHT,BLK,YEL,lowQ,SE,shaft,liftFace,segs,led,RW,board,kiosk,plant,cut,props:PROPS,zone:z=>{ZN8=z}};stationNorth(KIT);stationMall(KIT);stationFront(KIT);stationOld(KIT);
 await LOAD.breathe();
 // ---- light map: every lit quad gets a w×h patch (LMD texels per metre), shelf-packed tallest first; scripts/bake_hall.mjs reads the same list from __hallBake
 const LMW=2048,LMD=8;const LQ=QL.map((q,i)=>{const L=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]),t=v=>Math.min(LMW,Math.max(2,Math.ceil(v*LMD)+1));return{i,w:t(Math.max(L(q[2],q[3]),L(q[4],q[5]))),h:t(Math.max(L(q[2],q[5]),L(q[3],q[4]))),q}}).sort((a,b)=>b.h-a.h||b.w-a.w||a.i-b.i);
 let lx=0,ly=0,lh=0;for(const r of LQ){if(lx+r.w>LMW){lx=0;ly+=lh;lh=0}r.x=lx;r.y=ly;lx+=r.w;lh=Math.max(lh,r.h)}const LMH=Math.ceil((ly+lh)/64)*64;
 for(const r of LQ){const[n,o]=r.q,l=ACC[n].l,u0=(r.x+.5)/LMW,u1=(r.x+r.w-.5)/LMW,v0=(r.y+.5)/LMH,v1=(r.y+r.h-.5)/LMH;[u0,v0,u1,v0,u1,v1,u0,v1].forEach((v,k)=>l[o*2+k]=v)}
 let key=LQ.length;for(const r of LQ)for(const p of r.q.slice(2))for(const v of p)key=Math.imul(key,31)+Math.round(v*1000)|0;key=(key>>>0).toString(16);// changes with the geometry, so an outdated bake is noticed
 if(new URLSearchParams(location.search).has('hallbake'))window.__hallBake={w:LMW,h:LMH,key,cols:Object.fromEntries(Object.keys(MT).map(n=>[n,MT[n].color.toArray()])),quads:LQ.map(r=>[r.q[0].split('~')[0],r.x,r.y,r.w,r.h,...r.q.slice(2).flat()]),emit:['lamp','cove'].map(n=>{const o=[];for(const m of[n,n+'~old']){const a=ACC[m];for(let i=0;a&&i<a.p.length;i+=12)o.push(a.p.slice(i,i+12))}return[n,o]})};
 LOAD.track(fetch('bake/station_hall_lm.json')).then(r=>r.json()).then(j=>{if(j.key!==key||j.h!==LMH){console.warn('station_hall: light map is out of date, run scripts/bake_hall.mjs');window.__hallLM='old';return}
  new THREE.TextureLoader().load('bake/station_hall_lm.jpg?'+key,t=>{t.flipY=false;t.generateMipmaps=false;t.minFilter=t.magFilter=THREE.LinearFilter;LMU.tLM.value=t;window.__hallLM='ok'})}).catch(()=>{});
 if(new URLSearchParams(location.search).has('hallbake'))console.log('sign atlas used',ah,'of',AH);
 await LOAD.breathe();
 // ---- build
 const SG=new THREE.CanvasTexture(ac);SG.colorSpace=THREE.SRGBColorSpace;SG.anisotropy=ANISO;MT.sign=new THREE.MeshBasicMaterial({map:SG});MT.cut=new THREE.MeshBasicMaterial({map:SG,alphaTest:.5});MT.print=M(0xffffff,{map:SG,roughness:.45,envMapIntensity:.4});
 const SKYL={day:[1,1.04,1.1],dusk:[.6,.42,.34],night:[.03,.035,.05]};
 // outdoor copies for the parts up on the platforms
 const outM=n=>{const b=MT[n];return lowQ?new THREE.MeshLambertMaterial({color:b.color,map:b.map,side:b.side}):new THREE.MeshStandardMaterial({color:b.color,map:b.map,roughness:b.roughness,metalness:b.metalness*.4,side:b.side})};
 const lod=new THREE.LOD(),g=new THREE.Group();lod.position.set(190,L2,44);lod.addLevel(g,0);lod.addLevel(new THREE.Object3D(),lowQ?180:260);S.add(lod);
 const ZS8=['~old','~out','~fr'],lodO=ZS8.map((z,i)=>{const l=new THREE.LOD(),h=new THREE.Group();l.position.set([0,24,160][i],0,[0,26,20][i]);l.addLevel(h,0);l.addLevel(new THREE.Object3D(),[lowQ?70:110,lowQ?170:260,lowQ?400:700][i]);S.add(l);return{h,l}});
 for(const n in ACC){const a=ACC[n],zi=ZS8.indexOf(n.slice(n.indexOf('~'))),out=n.includes('@o'),bn=n.split(/[@~]/)[0],at=zi<0?lod.position:lodO[zi].l.position,geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(a.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(a.n,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(a.u,2));if(a.l.length)geo.setAttribute('lmuv',new THREE.Float32BufferAttribute(a.l,2));geo.setIndex(a.i);geo.translate(-at.x,-at.y,-at.z);
  const m=new THREE.Mesh(geo,out?outM(bn):MT[bn]);if(n==='floor'||n==='ofloor~old')m.onBeforeRender=()=>LMU.lmSky.value.set(...SKYL[TOD]);m.name='station_hall_'+n;m.receiveShadow=!UNLIT.has(n);m.castShadow=['conc','tile'].includes(n)||zi>0&&!UNLIT.has(bn)&&bn!=='pline';if(bn==='glass')m.renderOrder=2;(zi<0?g:lodO[zi].h).add(m)}
 {const pg=new THREE.Group();pg.userData.dynamic=true;g.add(pg);const at=(r,s,t)=>[(r.x+.5+(r.w-1)*s)/LMW,(r.y+.5+(r.h-1)*t)/LMH],f0=LQ.find(r=>r.q[0]==='hfloor');PROPS.build(pg,lod.position,LQ,{at,none:at(f0,.5,.5)})}
 for(const n in ACC)delete ACC[n];QL.length=LQ.length=0}// the closures above live on: let go of the build arrays
