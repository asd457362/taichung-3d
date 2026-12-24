// ---------- 臺中車站 1F：鐵鹿大街、前後站通道、1 號出口門廳、東側外圍店面 ----------
// Called by station_hall.js with its geometry collector (K): same materials, sign atlas and baked light map as the 2F hall.
// Known from the 2020 blog posts and the operator's floor guide: a long block with ways in on all four sides, the main gate on the station's
// front–back passage, stalls along the edges, two dining areas with lattice screens in the middle (a tree in one of them), souvenir shops that open to
// the 建國路 side, an escalator and stairs straight up to the 2F hall. Unit order and sizes are estimates. World coordinates:
//   exit 1 lobby x 95–110 · mall x 110–164 · passage x 164–194 · east side x 194–205 · 復興路 corridor z 67.7–73
function stationMall(K){const{Y,CH,M,MT,cv,speck,rr,Q4,B,up,down,post,prism,rrect,spot,put,print,patch,T1,plate,hang,rail,bank,exS,COLS,WHT,BLK,YEL,lowQ,shaft,liftFace,segs,led,RW,props}=K;
 const F=.2,C1=4.5,CP=5.2,SL2=L2-.02,XA=94.9,XB=205,ZN=15.2,ZM=67.7,ZB=73,W0=110,PX=164,PE=194,MW=MALLW;
 // ---- materials
 const tCon=cv(512,512,(k,w)=>{k.fillStyle='#9c9b96';k.fillRect(0,0,w,w);for(let i=0;i<60;i++){const x=rr()*w,y=rr()*w,q=30+rr()*110,g=k.createRadialGradient(x,y,0,x,y,q);g.addColorStop(0,`rgba(${rr()<.5?'128,126,120':'178,176,170'},.09)`);g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(x-q,y-q,q*2,q*2)}speck(k,w,w,6000,.14);k.fillStyle='rgba(84,82,78,.7)';for(let i=0;i<4;i++){k.fillRect(0,i*w/4,w,1);k.fillRect(i*w/4,0,1,w)}});tCon.repeat.set(1/4.8,1/4.8);
 MT.mfloor=M(0xffffff,{map:tCon,roughness:.24,envMapIntensity:.75});
 // small patterned wall tiles on the counter fronts (photo), expanded-metal ceiling of the dining areas
 const tMos=cv(256,256,(k,w)=>{k.fillStyle='#cfccc4';k.fillRect(0,0,w,w);const a=w/8;for(let j=0;j<8;j++)for(let i=0;i<8;i++){const g=['#8d9291','#b9bab5','#e6e4dd','#6f7675','#a4a8a5'][(rr()*5)|0];k.fillStyle=g;k.beginPath();if(rr()<.5){k.moveTo(i*a+1,j*a+1);k.lineTo(i*a+a-1,j*a+1);k.lineTo(i*a+1,j*a+a-1)}else{k.moveTo(i*a+a-1,j*a+1);k.lineTo(i*a+a-1,j*a+a-1);k.lineTo(i*a+1,j*a+a-1)}k.fill()}});tMos.repeat.set(1/.8,1/.8);MT.mosaic=M(0xffffff,{map:tMos,roughness:.3});
 const tWhT=cv(256,256,(k,w)=>{k.fillStyle='#e9e7e0';k.fillRect(0,0,w,w);k.fillStyle='#bdbab0';for(let j=0;j<8;j++){k.fillRect(0,j*32,w,2);for(let i=0;i<3;i++)k.fillRect(((i*w/3+(j%2)*w/6)|0),j*32,2,32)}});tWhT.repeat.set(1/.6,1/.6);MT.subway=M(0xffffff,{map:tWhT,roughness:.25});
 const tMesh=cv(256,256,(k,w)=>{k.fillStyle='#8f8576';k.fillRect(0,0,w,w);k.strokeStyle='rgba(52,46,38,.55)';k.lineWidth=1.2;for(let i=-w;i<w*2;i+=9){k.beginPath();k.moveTo(i,0);k.lineTo(i+w/2,w);k.moveTo(i,0);k.lineTo(i-w/2,w);k.stroke()}k.fillStyle='#5d5548';k.fillRect(0,0,w,3);k.fillRect(0,0,3,w)});tMesh.repeat.set(1/1.2,1/1.2);MT.mesh=M(0xffffff,{map:tMesh,roughness:.9});MT.char=M(0x2b2d2f,{roughness:.6});MT.stone3=M(0xe4e1da,{roughness:.25});
 const tOak=cv(256,256,(k,w)=>{for(let i=0;i<4;i++){const v=rr()*18;k.fillStyle=`rgb(${176+v},${128+v},${82+v*.8})`;k.fillRect(i*64,0,64,w);for(let j=0;j<16;j++){k.fillStyle=`rgba(${rr()<.6?'110,70,38':'226,184,134'},${.06+rr()*.12})`;k.fillRect(i*64+rr()*62,rr()*w*.3,1+rr()*1.5,w*(.3+rr()*.7))}k.fillStyle='rgba(70,42,22,.6)';k.fillRect(i*64,0,1.5,w)}});tOak.repeat.set(1/.8,1/1.6);
 MT.oak=M(0xffffff,{map:tOak,roughness:.55});MT.plank=M(0xfff0d8,{map:tOak,roughness:.45});MT.cloth=M(0x9e2a22,{roughness:.9,side:THREE.DoubleSide});
 const box=(n,x0,x1,y0,y1,z0,z1,skip='ny')=>B(n,x0,x1,y0,y1,z0,z1,skip),solid=(x0,x1,z0,z1,y1=C1)=>col(x0,x1,z0,z1,0,y1);
 // ---- floor and walking
 {const wf=(x0,x1,z0,z1,y,ceil,holes)=>{walkFloor({cx:0,cz:0,ax:1,az:0},x0,x1,z0,z1,y,holes,ceil);WALK[WALK.length-1].ymax=4},bankHole=[MW[0]-.05,MW[1],MW[2],MW[3]];
  wf(XA,PX,ZN,ZM,F,C1-.1);wf(PX,PE,ZN,ZB,F,CP-.1,[bankHole]);wf(PE,XB+.3,ZN,ZB,F,C1-.1)}
 const slabs=(n,x0,x1,z0,z1,y,s=9)=>{const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)up(n,x0+(x1-x0)*i/nx-.004,x0+(x1-x0)*(i+1)/nx+.004,z0+(z1-z0)*j/nz-.004,z0+(z1-z0)*(j+1)/nz+.004,y)};
 const lids=(n,x0,x1,z0,z1,y,s=11)=>{const nx=Math.ceil((x1-x0)/s),nz=Math.ceil((z1-z0)/s);for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)down(n,x0+(x1-x0)*i/nx,x0+(x1-x0)*(i+1)/nx,z0+(z1-z0)*j/nz,z0+(z1-z0)*(j+1)/nz,y)};
 slabs('mfloor',XA,PX,ZN,ZM,F);slabs('mfloor',PX,PE,ZN,ZB,F);slabs('mfloor',PE,XB,ZN,ZB,F);slabs('gran',W0,PX-3.2,ZM,ZB,.12);
 const ramp=(x0,x1,z0,z1,y0,y1)=>Q4('gran',...(y1>y0?[[x0,y1,z1],[x1,y1,z1],[x1,y0,z0],[x0,y0,z0]]:[[x0,y1,z1],[x1,y1,z1],[x1,y0,z0],[x0,y0,z0]]),[x0,-z1,x1,-z1,x1,-z0,x0,-z0]);
 // ---- ceilings: dark and open over the mall with lamp strips, light panels over the passage and the exit 1 lobby
 for(const[a,b,c,d,n]of[[W0,115.5,ZN,ZM,'black'],[133,141,ZN,ZM,'black'],[158.5,PX,ZN,ZM,'black'],[115.5,133,ZN,31.6,'black'],[115.5,133,54.6,ZM,'black'],[141,158.5,ZN,31.6,'black'],[141,158.5,54.6,ZM,'black'],[115.5,133,31.6,54.6,'mesh'],[141,158.5,31.6,54.6,'mesh']])lids(n,a,b,c,d,C1);lids('black',PE,XB,ZN,ZB,C1);lids('panel',XA,W0,ZN,ZM,C1);lids('panel',W0,PX-3.2,ZM,ZB,C1);
 for(const[a,b,c,d]of[[PX,PE,ZN,MW[2]],[PX,PE,MW[3],ZB],[PX,MW[0],MW[2],MW[3]],[MW[1],PE,MW[2],MW[3]],[PX-3.2,PX,ZM,ZB]])lids('panel',a,b,c,d,CP);
 for(const z of[29,57.1])for(let i=0;i<9;i++)for(let k=0;k<4;k++)box('oak',W0+.2+k*13.4,W0+13.5+k*13.4,C1-.34,C1-.16,z-2+i*.5-.035,z-2+i*.5+.035,'pypxnx');for(let x=134;x<140.4;x+=.5)for(let k=0;k<2;k++)box('oak',x-.035,x+.035,C1-.34,C1-.16,31.7+k*11.5,43.2+k*11.5,'pypznz');
 {const tb=(x0,x1,z0,z1)=>{down('lamp',x0,x1,z0,z1,C1-.12);box('dark',x0-.04,x1+.04,C1-.12,C1-.04,z0-.04,z1+.04,'pyny')};for(const z of[18.6,21.6,24.6])for(const x of[153.2,157,160.8])tb(x,x+1.6,z-.07,z+.07);for(const x of[135.25,138.75])for(let z=33;z<53;z+=3)tb(x-.06,x+.06,z,z+1.7)}
 for(const z of[28.25,30.25,56.35,58.35])for(let x=W0+2;x<PX-2;x+=3.3)down('lamp',x,x+1.5,z-.06,z+.06,C1-.12),box('dark',x-.05,x+1.55,C1-.12,C1-.04,z-.09,z+.09,'pyny');
 for(let x=PX+2.2;x<PE;x+=4.3)for(let z=17.2;z<72;z+=4.4){if(x<MW[1]+.6&&x>MW[0]-2&&z<MW[3]+.4&&z>MW[2]-2)continue;down('lamp',x-.1,x+.1,z,z+2.4,CP-.01);box('dark',x-.16,x-.1,CP-.05,CP,z-.05,z+2.45,'py');box('dark',x+.1,x+.16,CP-.05,CP,z-.05,z+2.45,'py')}
 for(let x=97.5;x<109;x+=3.6)for(let z=39.5;z<66;z+=4)down('lamp',x,x+1.4,z-.1,z+.1,C1-.01);for(let x=112;x<143;x+=4)down('lamp',x,x+1.6,70.3,70.5,C1-.01);
 for(const z of[20,26,32,40.5,49,55,61,69])down('lamp',198,199.6,z-.08,z+.08,C1-.01);
 // ---- walls
 const wall=(n,x0,x1,z0,z1,y1=C1,y0=F-.2)=>{B(n,x0,x1,y0,y1,z0,z1,'nypy');if(y0<1.8)solid(x0,x1,z0,z1,y1)};
 // bus lobby side (z 15.2): walls between the shops and the doors, plain above
 for(const[a,b]of[[XA,118],[150,152],[158,170],[190,XB]])wall('tile',a,b,ZN,ZN+.25,FASC);for(const[a,b]of[[118,150],[152,158],[170,190]])B('tile',a,b,C1-.6,FASC,ZN,ZN+.25,'nypy');
 wall('tile',W0,133-.1-6,ZM-.15,ZM);wall('tile',133,PX,ZM-.15,ZM);B('tile',126.9,133,3.1,C1,ZM-.15,ZM,'py');
 wall('tile',W0-.12,W0+.12,ZN,40.5);wall('tile',W0-.12,W0+.12,45.5,ZM);B('tile',W0-.12,W0+.12,3.1,C1,40.5,45.5,'py');
 wall('tile',PX-3.2,PX-3.05,ZM,ZB,CP);wall('tile',PE,PE+.12,64.4,ZB,CP);wall('tile',PE,XB,64.3,64.45);wall('tile',XA,W0,38,38.15);wall('tile',XA,XA+.1,38,WBAY[0]);wall('tile',XA,XA+.1,WBAY[1],ZB);B('tile',XA,XA+.1,3.1,C1,...WBAY);
 for(const[a,b]of[[XA,BAYS[0][0]],[BAYS[0][1],BAYS[1][0]],[BAYS[1][1],PX-3.2],[PX-3.2,BAYS[2][0]],[BAYS[2][1],PE]])wall('tile',a,b,ZB-.12,ZB,a>=PX-3.3?CP:C1);
 B('tile',XB-.12,XB,0,C1,ZN,37,'nxny');B('tile',XB-.12,XB,0,C1,44.2,ZB,'ny');B('tile',XB-.12,XB,3.1,C1,37,44.2,'py');wall('tile',PE,XB,36.2,36.4);wall('tile',PE,XB,44.9,45.1);
 // passage sides above the shop heads, and the band that hides the change of ceiling height
 for(const[a,b]of[[ZN,ZB]]){B('panel',PX-.06,PX,C1-.02,CP,a,b,'pypznz');B('panel',PE,PE+.06,C1-.02,CP,a,b,'pypznz')}
 // ---- doorways in the glazed bays: steel frame, glass above and beside, leaves slid open
 const portal=(ax,p,a,b,top,o,d0=a+1.5,d1=b-1.5)=>{const q=(n,u0,u1,y0,y1,e=.06,off=0)=>ax==='z'?B(n,u0,u1,y0,y1,p+off-e,p+off+e):B(n,p+off-e,p+off+e,y0,y1,u0,u1),pn=(u0,u1,y0,y1,off=0)=>Q4('glass',...(ax==='z'?[[u0,y0,p+off],[u1,y0,p+off],[u1,y1,p+off],[u0,y1,p+off]]:[[p+off,y0,u0],[p+off,y0,u1],[p+off,y1,u1],[p+off,y1,u0]])),c=(u0,u1)=>ax==='z'?col(u0,u1,p-.12,p+.12,0,3):col(p-.12,p+.12,u0,u1,0,3);
  q('steel',a,b,2.75,2.95,.09);q('steel',a,b,top-.12,top);for(const u of[a+.05,b-.05])q('steel',u-.05,u+.05,0,top);const n=Math.max(2,Math.round((b-a)/1.55));for(let i=1;i<n;i++){const u=a+(b-a)*i/n;q('steel',u-.03,u+.03,2.95,top,.05)}pn(a,b,2.95,top);
  for(const[u0,u1]of[[a,d0],[d1,b]]){q('steel',u0,u1,0,.12);pn(u0,u1,.12,2.75);pn(u0+.05,u1-.05,.05,2.72,o*.1);for(const u of[u0+.03,u1-.03])q('steel',u-.03,u+.03,0,2.75,.07);q('steel',u0+.1,u1-.1,1.02,1.07,.02,o*.14);c(u0,u1)}q('black',(d0+d1)/2-.25,(d0+d1)/2+.25,2.8,2.9,.12)};
 for(const[a,b]of BAYS){portal('z',ZB-.35,a,b,6.2,-1);B('steel',a-.3,b+.3,3.0,3.12,ZB,ZB+2.2);B('dark',a-.3,b+.3,2.97,3.0,ZB,ZB+2.2)}
 portal('x',XA-.3,...WBAY,5.6,1);B('steel',XA-2.8,XA-.4,3.0,3.12,WBAY[0]-.3,WBAY[1]+.3);portal('z',ZN+.12,170,190,FASC-.1,1,176,184);portal('z',ZN+.12,152,158,C1-.6,1,153.2,156.8);portal('x',XB+.2,37.05,44.15,4.5,-1,38.2,43);
 ramp(153.2,156.8,ZN-1,ZN+.1,.1,F);ramp(176,184,ZN-1,ZN+.1,.1,F);ramp(BAYS[2][0]+1.5,BAYS[2][1]-1.5,ZB,ZB+1.2,F,.02);ramp(127,133,ZM-.02,ZM+1,F,.125);
 for(const[z0,z1,x0,x1,ya,yb]of[[38.2,43,XB+.1,XB+1.3,F,.02],[WBAY[0]+1.5,WBAY[1]-1.5,XA-1.4,XA-.2,.02,F],[ZM,ZB-.1,W0-.02,W0+1,F,.125]])Q4('gran',[x0,ya,z1],[x1,yb,z1],[x1,yb,z0],[x0,ya,z0],[x0,-z1,x1,-z1,x1,-z0,x0,-z0]);
 // ---- columns on the 12 m grid (concrete in the passage, timber boxes in the mall)
 for(const[x,z]of[[173,17.9],[185,17.9],[173,33.6],[185,33.6],[173,49],[185,49],[173,66.4],[185,66.4]]){B('conc',x-.55,x+.55,F,CP,z-.55,z+.55,'pyny');B('steel',x-.562,x+.562,F,F+.1,z-.562,z+.562,'ny');solid(x-.55,x+.55,z-.55,z+.55,CP)}
 for(const x of[113,125,137,149,161])for(const z of[33.6,49]){B('oak',x-.5,x+.5,F,C1,z-.5,z+.5,'pyny');B('dark',x-.515,x+.515,F,F+.15,z-.515,z+.515,'ny');solid(x-.5,x+.5,z-.5,z+.5)}
 for(const z of[40.8,57.2]){B('conc',101-.5,101+.5,F,C1,z-.5,z+.5,'pyny');solid(100.5,101.5,z-.5,z+.5)}

 // ---- shops. fr(dir, front line p) gives a box in shop coordinates: u along the front (world x or z), d = depth into the shop
 const fr=(dir,p)=>{const z=dir[1]==='z',s=dir[0]==='p'?-1:1;return{b:(n,u0,u1,y0,y1,d0,d1,skip='ny')=>{const a=p+s*d0,b=p+s*d1,l=Math.min(a,b),h=Math.max(a,b);z?B(n,u0,u1,y0,y1,l,h,skip):B(n,l,h,y0,y1,u0,u1,skip)},c:(u0,u1,d0,d1,y=C1)=>{const a=p+s*d0,b=p+s*d1,l=Math.min(a,b),h=Math.max(a,b);z?solid(u0,u1,l,h,y):solid(l,h,u0,u1,y)},
  s:(r,u,y,d,w,h,m='sign')=>z?put(r,u,y,p+s*d,w,h,dir,m):put(r,p+s*d,y,u,w,h,dir,m),l:(u0,u1,d0,d1,y)=>{const a=p+s*d0,b=p+s*d1,l=Math.min(a,b),h=Math.max(a,b);z?down('lamp',u0,u1,l,h,y):down('lamp',l,h,u0,u1,y)},at:(u,d)=>z?[u,p+s*d]:[p+s*d,u],yaw:{pz:Math.PI,nz:0,px:-Math.PI/2,nx:Math.PI/2}[dir]}};
 const sign=(zh,en,bg,fg,w,h)=>patch(w,h,(k)=>{k.fillStyle=bg;k.fillRect(0,0,w,h);T1(k,zh,w/2,en?h*.4:h*.53,en?h*.52:h*.66,fg,'center',w*.92);if(en)T1(k,en,w/2,h*.8,h*.2,fg,'center',w*.9)});
 // menu light boxes: dishes as coloured bowls with a price list
 const menuT=[['#f3ead8','#5a2d1a'],['#26221f','#f7e7c4'],['#8f1f1a','#fff3dc']].map(([bg,fg],q)=>patch(2.6,.8,(k,w,h)=>{k.fillStyle=bg;k.fillRect(0,0,w,h);for(let i=0;i<5;i++){const x=.28+i*.51,y=.3;k.fillStyle='#fff';k.beginPath();k.arc(x,y,.2,0,7);k.fill();k.fillStyle=['#b5652a','#7a3a1c','#d8a23a','#9c2f22','#5f7d34'][(i+q)%5];k.beginPath();k.arc(x,y,.165,0,7);k.fill();for(let j=0;j<9;j++){k.fillStyle=['#f2d9a0','#4f8a3a','#d8482f','#f6f0e2'][(rr()*4)|0];k.beginPath();k.arc(x+(rr()-.5)*.22,y+(rr()-.5)*.22,.018+rr()*.03,0,7);k.fill()}
  k.fillStyle=fg;k.fillRect(x-.17,.56,.34,.035);k.fillRect(x-.12,.62,.24,.025);T1(k,String(90+((i*37+q*20)%9)*10),x,.715,.09,fg,'center')}}));
 const kitT=patch(4.6,2.2,(k,w,h)=>{k.fillStyle='#c9cdcc';k.fillRect(0,0,w,h);k.strokeStyle='#a7acab';k.lineWidth=.01;for(let y=0;y<h;y+=.2){k.beginPath();k.moveTo(0,y);k.lineTo(w,y);k.stroke()}for(let x=0;x<w;x+=.2){k.beginPath();k.moveTo(x,0);k.lineTo(x,h);k.stroke()}k.fillStyle='#8d9395';k.fillRect(.3,.05,w-.6,.42);k.fillStyle='#5c6264';k.fillRect(.3,.44,w-.6,.05);k.fillStyle='#9ea4a6';k.fillRect(0,1.3,w,.06);k.fillRect(0,.86,w,.04);
  for(let i=0;i<14;i++){const x=.2+i*.32,t=i%4;k.fillStyle=['#6b7174','#b8472e','#e8e4da','#3f4548'][t];t<2?k.fillRect(x,1.02,.2,.28):(k.beginPath(),k.arc(x+.1,1.2,.1,0,7),k.fill());k.fillStyle=['#e9e5dc','#d9b36a','#7d8488'][i%3];k.fillRect(x+.02,.68+rr()*.06,.13,.14)}});
 // food stall: counter, till and glass case in front, kitchen behind, short curtain and a lit sign above
 const letters=(zh,en,c,w,h)=>patch(w,h,k=>{T1(k,zh,w/2,en?h*.38:h*.53,en?h*.54:h*.66,c,'center',w*.7);if(en)T1(k,en,w/2,h*.8,h*.17,c,'center',w*.8)});
 const lum=c=>{const v=parseInt(c.slice(1),16);return((v>>16)*.3+(v>>8&255)*.59+(v&255)*.11)/255},hx=c=>parseInt(c.slice(1),16);const paint=c=>{const n='p'+c.slice(1);if(!MT[n]){const q=new THREE.Color(hx(c)),l={};q.getHSL(l);q.setHSL(l.h,l.s*.72,l.l*.72);MT[n]=M(q.getHex(),{roughness:.6})}return n};
 // round shop sign on an arm (photo: white globes along the aisle)
 const stall=(dir,p,a,b,depth,i,zh,en,bg,fg='#ffffff')=>{const q=fr(dir,p),w=b-a,m=(a+b)/2,dk=lum(bg)<.62?bg:'#2b2d2f',lt=lum(bg)<.62?fg:bg,P=(n,u,y,d,yaw=0,s=1,c=null)=>{const t=q.at(u,d),g=q.at(u,-.8);props.add(n,t[0],y,t[1],q.yaw+Math.PI+yaw,s,c,[g[0],F+.1,g[1]])};
  for(const[u0,u1]of[[a,a+.16],[b-.16,b]])q.b('plank',u0,u1,F,C1,-.05,depth,'nypy');q.b('subway',a+.16,b-.16,F,3.3,depth-.12,depth,'nypy');
  // head: painted board with lit letters, a light line under it, a globe sign on the pier
  q.b(paint(dk),a+.16,b-.16,2.7,C1,-.02,.16,'py');q.s(letters(zh,en,lt,w-1.1,.92),m,3.45,-.032,w-1.1,.92,'cut');q.b('cove',a+.3,b-.3,2.66,2.7,.02,.08);if(i%2===0){P('globe',a+.08,2.75,-.42);q.b('black',a+.06,a+.1,2.73,2.77,-.4,0)}
  // counter: stone top, tiled or timber front, light under the lip and at the foot
  const cf=['mosaic','plank','subway','mosaic','plank'][i%5];q.b(cf,a+.16,b-.16,F+.1,F+.98,.12,.72);q.b('char',a+.16,b-.16,F,F+.1,.18,.7);q.b('cove',a+.2,b-.2,F+.02,F+.06,.14,.175);q.b('stone3',a+.16,b-.16,F+.98,F+1.04,.02,.8,'');q.b('cove',a+.2,b-.2,F+.955,F+.98,.085,.115);
  // food case: curved glass on a steel tray, bowls inside
  {const u0=a+.45,u1=a+2.05;q.b('steel',u0,u1,F+1.04,F+1.1,.14,.66,'');q.b('glass',u0,u1,F+1.1,F+1.46,.14,.15);q.b('glass',u0,u1,F+1.46,F+1.47,.14,.6);for(const u of[u0,u1])q.b('ss',u-.01,u+.01,F+1.1,F+1.47,.14,.6);q.b('lamp',u0+.05,u1-.05,F+1.44,F+1.455,.18,.21);for(let j=0;j<5;j++)for(let k=0;k<2;k++)P(i%4===2?'loaf':'bowl',u0+.2+j*.3,F+1.1,.28+k*.22,j+k)}
  P('pos',b-.75,F+1.04,.42);for(let j=0;j<3;j++)P(j%2?'drink':'cup',b-1.35-j*.13,F+1.04,.36+(j%2)*.12);for(let j=0;j<(i%2?3:2);j++){const u=a+2.5+j*.62;if(u<b-1.7)P('bowl',u,F+1.04,.34,j)}
  // kitchen: steel range with pots under a hood, shelf of bowls, menu screens hung over the counter
  q.b('ss',a+.3,b-.3,F,F+.9,depth-.95,depth-.14);q.b('char',a+.4,b-.4,F+.9,F+.93,depth-.9,depth-.2);q.b('ss',a+.4,b-.4,2.35,2.75,depth-1.05,depth-.14,'py');q.b('lamp',m-.6,m+.6,2.345,2.352,depth-.7,depth-.6);q.b('ss',a+.4,b-.4,1.78,1.81,depth-.42,depth-.13,'');
  for(let u=a+.8;u<b-.6;u+=.55)P((u*7|0)%3?'pot':'brew',u,F+.93,depth-.55,0,(u*7|0)%3?.9:.8);for(let u=a+.65;u<b-.5;u+=.24)P('bowl',u,1.81,depth-.28,u);
  const mw=Math.min(3.4,w-1.1);q.s(menuT[i%3],m,2.3,1.42,mw,mw*.24);q.b('black',m-mw/2-.03,m+mw/2+.03,2.3-mw*.12-.03,2.3+mw*.12+.03,1.43,1.5);for(const u of[m-mw*.35,m+mw*.35])q.b('black',u-.012,u+.012,2.3+mw*.12,3.3,1.45,1.475);
  for(const u of[a+w*.25,m,b-w*.25]){P('shade',u,1.98,.45,0,.9);P('bulb',u,1.98,.45,0,.9)}
  q.b('white',a+.16,b-.16,3.3,3.36,.16,depth);q.l(a+.7,b-.7,1.7,1.9,3.295);q.l(a+.7,b-.7,3.4,3.62,3.295);q.c(a,b,0,depth);if(i%2===0){const c=q.at(b-1.2,1.35);CLERKS.push([c[0],c[1],q.yaw,F])}};
 // souvenir shop: open front, printed shelves on the walls, tables of gift boxes; you can walk in
 const gift=[0,1].map(q=>patch(2.6,1.9,(k,w,h)=>{k.fillStyle='#efe6d6';k.fillRect(0,0,w,h);for(let r=0;r<5;r++){const y=r*.38;k.fillStyle='rgba(60,35,15,.25)';k.fillRect(0,y,w,.05);let x=.04;while(x<w-.2){const bw=.18+rr()*.16,bh=.18+rr()*.12,hue=q?[8,38,350,28][(rr()*4)|0]:[45,120,10,200][(rr()*4)|0],l=36+rr()*36|0;for(let j=0;j<2&&x<w-.2;j++){k.fillStyle=`hsl(${hue},${50+rr()*30|0}%,${l}%)`;k.fillRect(x,y+.36-bh,bw,bh);k.fillStyle='rgba(255,250,235,.85)';k.fillRect(x+bw*.2,y+.36-bh*.72,bw*.6,bh*.4);x+=bw+.02}}k.fillStyle='#8a5b34';k.fillRect(0,y+.36,w,.02)}}));
 // goods on a shelf: rows of boxes and bottles in believable packaging colours. u0..u1 along the front, at depth d
 const PK=[0xe8e2d2,0xb23a2c,0xd9b24a,0x2f5d46,0xf2efe8,0x8a5a34,0xc97a4a,0x34507a,0xd8c7a4,0x5b2f2a,0xe3dfe0,0x7d8f5a];
 const row=(P,u0,u1,y,d,h,k,yaw=0)=>{let u=u0;while(u<u1-.08){const c=PK[(rr()*PK.length)|0],n=2+(rr()*3|0),bt=rr()<k,w=bt?.075:.11+rr()*.1,hh=h*(.62+rr()*.36);for(let j=0;j<n&&u+w<=u1;j++){P(bt?'bott':'pack',u+w/2,y,d,yaw,[w*.92,hh,bt?w*.92:.13],c);u+=w+.008}u+=.02}};
 const giftShop=(dir,p,a,b,depth,i,zh,en,bg,fg='#ffffff')=>{const q=fr(dir,p),w=b-a,m=(a+b)/2,dk=lum(bg)<.62?bg:'#3a2a20',lt=lum(bg)<.62?fg:bg,P=(n,u,y,d,yaw=0,s=1,c=null)=>{const t=q.at(u,d),g=q.at(Math.min(b-.6,Math.max(a+.6,u)),Math.min(depth-.9,Math.max(.6,d-.5)));props.add(n,t[0],y,t[1],q.yaw+Math.PI+yaw,s,c,[g[0],F+.1,g[1]])};
  for(const[u0,u1]of[[a,a+.16],[b-.16,b]]){q.b('wood',u0,u1,F,C1,-.04,depth,'nypy');q.c(u0,u1,0,depth)}q.b('panel',a+.16,b-.16,F,3.3,depth-.12,depth,'nypy');q.c(a,b,depth-.5,depth);
  // dark timber head with the shop's lit box, black portal frame (photo of the B zone shops)
  q.b('wood',a+.16,b-.16,2.8,C1,0,.16,'py');q.b('black',a+.16,b-.16,2.72,2.8,-.03,.18,'');for(const u of[a+.16,b-.22])q.b('black',u,u+.06,F,2.72,-.03,.18);q.b(paint(dk),a+.8,b-.8,3.05,3.85,-.09,0,'');q.s(letters(zh,en,lt,w-1.9,.72),m,3.45,-.096,w-1.9,.72,'cut');
  q.b('white',a+.16,b-.16,3.3,3.36,.16,depth);for(const d of[1.1,depth*.55,depth-1.2])q.l(a+.7,b-.7,d,d+.14,3.295);
  // back wall shelving with real depth, a bay of print behind it closes the gaps
  q.b('plank',a+.25,b-.25,F,F+.35,depth-.52,depth-.12);for(let r=0;r<5;r++){const y=F+.35+r*.4;q.b('plank',a+.25,b-.25,y,y+.025,depth-.5,depth-.12);q.b('cove',a+.3,b-.3,y+.385,y+.395,depth-.47,depth-.45);row(P,a+.32,b-.32,y+.025,depth-.33,.33,.25)}for(let u=a+.25;u<=b-.2;u+=(w-.5)/3)q.b('plank',u-.02,u+.02,F,F+2.4,depth-.5,depth-.12);q.b('plank',a+.25,b-.25,F+2.35,F+2.4,depth-.5,depth-.12);
  // tables: stepped display of gift boxes
  const tn=Math.max(1,Math.floor((w-2)/2.6));for(let j=0;j<tn;j++){const u=m+(j-(tn-1)/2)*2.6;q.b('plank',u-.75,u+.75,F+.7,F+.76,1.0,2.1,'');for(const e of[-.7,.66])for(const d of[1.04,2.0])q.b('black',u+e,u+e+.04,F,F+.7,d,d+.05);q.b('plank',u-.5,u+.5,F+.76,F+.94,1.35,1.8);for(let k=0;k<3;k++){row(P,u-.7+k*.48,u-.26+k*.48,F+.76,1.16,.14,0);row(P,u-.7+k*.48,u-.26+k*.48,F+.76,1.96,.14,0,Math.PI)}row(P,u-.46,u+.46,F+.94,1.5,.2,.2);row(P,u-.46,u+.46,F+.94,1.68,.2,.2,Math.PI);q.c(u-.75,u+.75,1.0,2.1,1.2)}
  q.b('plank',b-1.75,b-.3,F,F+.96,2.45,2.95);q.b('stone3',b-1.8,b-.25,F+.96,F+1,2.4,3,'');P('pos',b-.8,F+1,2.7);P('cup',b-1.4,F+1,2.6);q.c(b-1.75,b-.3,2.4,3,1.3);if(i%2===0){const c=q.at(b-1,3.45);CLERKS.push([c[0],c[1],q.yaw,F])}};
 // north side: souvenir shops that open to the bus lobby, stalls behind them facing the mall
 [['陳允寶泉','CHEN YUN PAO CHUAN','#7a1f1c','#f6dfa4'],['太陽堂','SUN CAKE','#b3271e'],['阿心手工麻糬','HANDMADE MOCHI','#f3ead8','#7a3b1e'],['萬味軒','PORK JERKY','#1f3a2c','#f2d38a']].forEach((s,i)=>giftShop('nz',ZN,118+i*8,126+i*8,5,i,...s));
 [['越新旺','VIETNAMESE','#2f6b45'],['想想咖哩','THINK CURRY','#e0a51f','#3a2212'],['泰金饌 泰味小館','THAI KITCHEN','#5b2a6e'],['一騰食堂','YITENG','#23201e','#f3ddb0'],['時懿花雕雞米飯','HUADIAO CHICKEN RICE','#a3231c'],['原牛牛肉麵','BEEF NOODLES','#7a2a17','#ffe9c2'],['韓石食堂','KOREAN','#1f3f63'],['遇見廚房','MEET KITCHEN','#3d5a40']].forEach((s,i)=>stall('pz',26.4,112+i*5,117+i*5,6,i,...s));
 wall('oak',W0+.1,112,26.2,26.4);wall('panel',W0,152,20.2,20.35);wall('oak',151.9,152.05,ZN,26.4);wall('oak',158,158.15,ZN,26.4);wall('oak',158,PX,26.2,26.4);
 // south side
 [['成功牛排','STEAK','#8c1d18'],['炸雞洋行','FRIED CHICKEN','#e2b11c','#2a1a10'],['玉軒居茶水棧','TEA HOUSE','#30473a','#efe2b8']].forEach((s,i)=>stall('nz',59.6,112+i*5,117+i*5,6,i+1,...s));
 [['小林煎餅','KOBAYASHI SENBEI','#f4efe4','#a3231c'],['天子舒芙蕾','SOUFFLE PANCAKE','#e7c7a0','#4a2a18'],['幸福烘焙','BAKERY','#6b4226','#ffe9c4'],['星野銅鑼燒','DORAYAKI','#1d2f4d','#f4d58a'],['稻村麵包','BREAD','#c98d3a','#2f1c0e'],['國王你好','HELLO KING','#c0392b']].forEach((s,i)=>stall('nz',59.6,133.4+i*5,138.4+i*5,6,i,...s));
 for(const[a,b]of[[W0+.1,112],[163.4,PX]])wall('oak',a,b,59.6,59.8);wall('oak',126.9,127.05,59.6,ZM);wall('oak',133,133.4,59.6,ZM);for(let k=0;k<2;k++)B('dark',127.05,133,C1-.35,C1-.25,61+k*3,61.2+k*3);
 // ---- mall front on the passage: timber gate with the name, lattice glass either side
 const lattice=(ax,p,a,b,y0,y1,st=.42)=>{const q=(u0,u1,v0,v1,e)=>ax==='z'?B('oak',u0,u1,v0,v1,p-e,p+e,'nypy'):B('oak',p-e,p+e,v0,v1,u0,u1,'nypy'),n=Math.round((b-a)/st);for(let i=0;i<=n;i++){const u=a+(b-a)*i/n,e=i%4?.022:.05;q(u-e,u+e,y0,y1,e)}for(const y of[y0+.04,(y0+y1)/2,y1-.04])ax==='z'?B('oak',a,b,y-.04,y+.04,p-.03,p+.03):B('oak',p-.03,p+.03,y-.04,y+.04,a,b)};
 {const G0=37.6,G1=48.4;for(const[a,b]of[[26.4,31],[56,59.6]])wall('oak',PX-.12,PX,a,b);for(const[a,b]of[[31,G0],[G1,56]]){B('oak',PX-.12,PX,F,F+.7,a,b);lattice('x',PX-.06,a,b,F+.7,3.1);Q4('glass',[PX-.06,F+.7,b],[PX-.06,F+.7,a],[PX-.06,3.1,a],[PX-.06,3.1,b]);solid(PX-.15,PX+.02,a,b)}
  B('oak',PX-.12,PX,3.1,C1,31,56,'py');for(const z of[G0,G1]){B('oak',PX-.5,PX+.5,F,3.7,z-.4,z+.4,'ny');solid(PX-.5,PX+.5,z-.4,z+.4)}B('oak',PX-.35,PX+.35,3.0,3.95,G0,G1);B('dark',PX+.35,PX+.4,3.05,3.9,G0+.6,G1-.6);
  const nm=patch(8.8,.8,(k,w,h)=>{k.fillStyle='#3a3d40';k.fillRect(0,0,w,h);k.strokeStyle='#fff';k.lineWidth=.07;for(const s of[-1,1]){const x=w/2+s*2.1;k.beginPath();k.moveTo(x-s*.22,.08);k.lineTo(x,.08);k.lineTo(x,h-.08);k.lineTo(x-s*.22,h-.08);k.stroke()}T1(k,'鐵鹿大街',w/2,h*.4,.5,'#ffffff','center');T1(k,'TIELU AVENUE',w/2,h*.82,.15,'#ffffff','center')});put(nm,PX+.405,3.47,43,8.8,.8,'px');put(nm,PX-.355,3.47,43,8.8,.8,'nx')}
 // west gate toward exit 1
 {for(const x of[W0-.13,W0+.13]){B('oak',x-.05,x+.05,3.05,3.9,40.3,45.7);put(sign('鐵鹿大街','TIELU AVENUE','#17120e','#ffd9a0',4.6,.7),x+(x<W0?-.055:.055),3.48,43,4.6,.7,x<W0?'nx':'px')}for(const z of[40.4,45.6]){B('oak',W0-.25,W0+.25,F,3.05,z-.15,z+.15);solid(W0-.25,W0+.25,z-.15,z+.15)}}
 // ---- dining areas: lattice screens with ways in from every side, tables, hanging lanterns
 const table=(x,z,w=0)=>{props.add('table',x,F+.02,z);for(const u of[-.3,.3])for(const o of[-1,1])props.add('chair',x+u+(rr()-.5)*.06,F+.02,z+o*(.56+rr()*.1),(o<0?0:Math.PI)+(rr()-.5)*.24);solid(x-.6,x+.6,z-.75,z+.75,F+.8)};
 const lantern=(x,z,y=2.2)=>{props.add('shade',x,y,z);props.add('bulb',x,y,z);post('black',x,z,.006,y+1.2,C1)};
 // a run of bar counter with stools on one side: k = side of the stools
 const bar=(ax,p,a,b,k)=>{const q=(n,u0,u1,y0,y1,d0,d1,sk='ny')=>ax==='z'?B(n,u0,u1,y0,y1,p+d0,p+d1,sk):B(n,p+d0,p+d1,y0,y1,u0,u1,sk);q('plank',a,b,F,F+1.02,-.09,.09);q('stone3',a-.04,b+.04,F+1.02,F+1.07,-.3,.3,'');q('dark',a,b,F,F+.1,-.1,.1);ax==='z'?solid(a,b,p-.3,p+.3,F+1):solid(p-.3,p+.3,a,b,F+1);for(let u=a+.5;u<b-.2;u+=.82)props.add('stool',ax==='z'?u:p+k*.55,F+.02,ax==='z'?p+k*.55:u,rr()*.4)};
// dining areas (photos): timber floor, mesh ceiling with track spots, white shell chairs, bar counters with yellow stools along the aisles, one lit paper-screen wall
 for(const[x0,x1,tree]of[[115.5,133,0],[141,158.5,1]]){const z0=31.6,z1=54.6,xm=(x0+x1)/2,zm=(z0+z1)/2;slabs('plank',x0,x1,z0,z1,F+.02);
  for(const z of[z0+.35,z1-.35]){const o=z<zm?-1:1;bar('z',z,x0+.4,xm-2.4,o);bar('z',z,xm+2.4,x1-.4,o);// black fascia with the name in white letters
   B('black',x0,x1,3.55,C1,z-.12,z+.12,'py');B('ss',x0,x1,3.52,3.55,z-.13,z+.13);put(patch(7.4,.86,(k,w,h)=>{k.fillStyle='#ffffff';k.font='bold .8px "Segoe UI","Helvetica Neue",Arial,sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText('DINING  AREA',w/2,h*.54,w*.96)}),xm,3.98,z+o*.135,7.4,.86,o<0?'nz':'pz','cut');
   for(let x=x0+1.2;x<x1;x+=2.2)down('lamp',x-.3,x+.3,z-.05,z+.05,3.515)}
  // paper screens with lamps behind on the outer side, open to the middle aisle on the other
  {const xs=tree?x1:x0,o=tree?-1:1;for(const[a,b]of[[z0+1.2,zm-2],[zm+2,z1-1.2]]){B('plank',xs-.08,xs+.08,F,F+1.1,a,b,'ny');B('oak',xs-.1,xs+.1,F+1.1,F+1.16,a,b);B('oak',xs-.1,xs+.1,2.95,3.06,a,b);const n=Math.round((b-a)/1.0);for(let i=0;i<n;i++)props.add('shoji',xs,F+1.16,a+(b-a)*(i+.5)/n,Math.PI/2,[(b-a)/n,1.6,1]);for(let i=0;i<=n*3;i++){const z=a+(b-a)*i/(n*3),e=i%3?.012:.035;B('oak',xs-.05,xs+.05,F+1.16,2.95,z-e,z+e,'nypy')}for(let y=F+1.5;y<2.9;y+=.36)B('oak',xs-.045,xs+.045,y-.012,y+.012,a,b);solid(xs-.1,xs+.1,a,b,3);
     for(let z=a+.7;z<b-.4;z+=1.5){props.add('round',xs+o*.62,F+.02,z);props.add('low',xs+o*1.3,F+.02,z);solid(xs+o*.62-.35,xs+o*.62+.35,z-.35,z+.35,F+.8)}}}
  // track lights
  for(let x=x0+2.2;x<x1;x+=4.4){B('black',x-.02,x+.02,C1-.1,C1-.05,z0+1,z1-1);for(let z=z0+2;z<z1-1;z+=2.4){post('black',x,z,.05,C1-.28,C1-.1);down('lamp',x-.045,x+.045,z-.045,z+.045,C1-.285)}}
  for(let i=0;i<4;i++)for(let j=0;j<6;j++){const x=x0+2.9+i*(x1-x0-5.8)/3,z=z0+2.9+j*(z1-z0-5.8)/5;if(tree&&Math.abs(x-xm)<4&&Math.abs(z-zm)<3.4)continue;if([[125,33.6],[125,49],[149,33.6],[149,49]].some(c=>Math.abs(c[0]-x)<1.3&&Math.abs(c[1]-z)<1.4))continue;table(x,z);if((i+j)%2===0)lantern(x,z)}
  if(!tree){B('white',xm-1.6,xm+1.6,C1-.12,C1,zm-6,zm+6);down('lamp',xm-1.45,xm+1.45,zm-5.8,zm+5.8,C1-.125)}
  else{// the tree in the middle (photo): slatted planter drum in a ring counter, under a large light ceiling
   B('oak',xm-3.7,xm+3.7,C1-.5,C1,zm-3.7,zm+3.7,'pyny');for(let i=0;i<4;i++)for(const s of[-1,1]){const a=2.75+i*.25;B('oak',xm-a-.03,xm+a+.03,C1-.5+i*.02,C1-.4+i*.02,zm+s*a-.04,zm+s*a+.04);B('oak',xm+s*a-.04,xm+s*a+.04,C1-.5+i*.02,C1-.4+i*.02,zm-a,zm+a)}down('lamp',xm-2.6,xm+2.6,zm-2.6,zm+2.6,C1-.06);
   for(let i=0;i<32;i++){const a=i*Math.PI/16,b=a+Math.PI/16*.92,P=(q,r,y)=>[xm+Math.cos(q)*r,y,zm+Math.sin(q)*r];Q4('plank',P(b,1.0,F),P(a,1.0,F),P(a,1.05,F+1.18),P(b,1.05,F+1.18));const c=a+Math.PI/16;Q4('plank',P(c,1.75,F+1.0),P(a,1.75,F+1.0),P(a,1.75,F+1.06),P(c,1.75,F+1.06));Q4('plank',P(a,1.3,F+1.06),P(c,1.3,F+1.06),P(c,1.75,F+1.06).map(v=>v),P(a,1.75,F+1.06).map(v=>v),null);Q4('plank',P(c,1.3,F+1.06),P(a,1.3,F+1.06),P(a,1.75,F+1.06),P(c,1.75,F+1.06));if(i%2===0){Q4('plank',P(c,1.45,F),P(a,1.45,F),P(a,1.45,F+1.0),P(c,1.45,F+1.0))}}
   for(let i=0;i<12;i++){const a=i*Math.PI/6+.2;props.add('stool',xm+Math.cos(a)*2.1,F+.02,zm+Math.sin(a)*2.1,-a)}
   prism('dark',rrect(xm-.98,xm+.98,zm-.98,zm+.98,.97,6),F+1.0,F+1.12);solid(xm-1.75,xm+1.75,zm-1.75,zm+1.75,F+1.1);
   // trunk forks, sprays of leaves round the ends of the branches
   const limb=(a,b,r0,r1)=>{const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),u=Math.abs(d[1])/l>.95?[1,0,0]:(()=>{const h=Math.hypot(d[0],d[2]);return[-d[2]/h,0,d[0]/h]})(),v=[(d[1]*u[2]-d[2]*u[1])/l,(d[2]*u[0]-d[0]*u[2])/l,(d[0]*u[1]-d[1]*u[0])/l];for(let i=0;i<5;i++){const p=(k,c,r)=>[0,1,2].map(q=>c[q]+(u[q]*Math.cos(k*1.2566)+v[q]*Math.sin(k*1.2566))*r);Q4('wood',p(i,a,r0),p(i+1,a,r0),p(i+1,b,r1),p(i,b,r1));Q4('wood',p(i+1,a,r0),p(i,a,r0),p(i,b,r1),p(i+1,b,r1))}};
   const T0=[xm,F+1.1,zm],T1_=[xm+.12,F+1.9,zm-.06];limb(T0,T1_,.13,.1);for(let i=0;i<6;i++){const a=i*1.047+.3,q=[T1_[0]+Math.cos(a)*.75,F+2.5+(i%2)*.2,T1_[2]+Math.sin(a)*.75];limb(T1_,q,.07,.04);for(let j=0;j<3;j++){const b=a+(j-1)*.6,e=[q[0]+Math.cos(b)*.7,F+2.95+rr()*.45,q[2]+Math.sin(b)*.7];limb(q,e,.035,.012);for(let n=0;n<5;n++)props.add('spray',e[0]+(rr()-.5)*.75,e[1]+(rr()-.35)*.6,e[2]+(rr()-.5)*.75,rr()*6,.9+rr()*.5,null,[xm,F+.1,zm+2.6])}}
   for(let i=0;i<14;i++){const a=i*2.4,q=.35+rr()*.5;props.add('spray',xm+Math.cos(a)*q,F+1.22,zm+Math.sin(a)*q,a,.55,null,[xm,F+.1,zm+2.6])}}
  for(const[x,z]of[[x0+.7,z0+1.4],[x1-.7,z1-1.4]]){props.add('plant',x,F+.02,z,x,1.3);solid(x-.35,x+.35,z-.35,z+.35,F+1)}}
 // counter seats along the middle aisle, tray return, service desk
 for(const[x,s]of[[134.1,1],[139.9,-1]]){B('oak',x-.25,x+.25,F+1.02,F+1.08,33,41);B('oak',x-.25,x+.25,F+1.02,F+1.08,45,53);for(const[a,b]of[[33,41],[45,53]]){B('dark',x-.04,x+.04,F,F+1.02,a+.3,a+.4);B('dark',x-.04,x+.04,F,F+1.02,b-.4,b-.3);solid(x-.25,x+.25,a,b,F+1);for(let z=a+.7;z<b;z+=1.1)props.add(s>0?'stool':'metal',x+s*.55,F,z,rr()*.5)}}
 {const x=111.2;B('steel',x-.35,x+.35,F,F+.9,48,51.4);B('oak',x-.4,x+.4,F+.9,F+.95,47.9,51.5);for(const z of[48.5,49.7,50.9])B('black',x+.3,x+.36,F+.35,F+.7,z-.3,z+.3);B('oak',x-.4,x-.3,F+.95,2.5,47.9,51.5);put(sign('菜尾亭','TRAY RETURN','#7a1f1c','#ffe6b8',2.4,.55),x-.29,2.15,49.7,2.4,.55,'px');solid(x-.4,x+.4,47.9,51.5,F+1)}
 {B('oak',159.6,160.3,F,F+1.05,50.4,53.6);B('black',159.55,160.35,F+1.05,F+1.1,50.3,53.7);B('white',160.3,160.31,F+.25,F+.85,50.7,53.3);solid(159.5,160.4,50.3,53.7,F+1);CLERKS.push([159,52,-Math.PI/2,F]);hang([['服務台','Service Desk',BLK]],[['服務台','Service Desk',BLK]],160,2.95,52,2.2,.45,'px',C1)}
 // old photographs of the 1917 station (drawn, sepia)
 const oldP=[0,1,2].map(q=>patch(1.5,1,(k,w,h)=>{k.fillStyle='#2b1d12';k.fillRect(0,0,w,h);k.fillStyle=['#cdb48a','#c2a67c','#d6c09a'][q];k.fillRect(.06,.06,w-.12,h-.12);k.fillStyle='#7d6142';const y=.72;if(q===0){k.fillRect(.25,.45,1,.27);k.beginPath();k.moveTo(.55,.45);k.lineTo(.75,.28);k.lineTo(.95,.45);k.fill();k.fillRect(.7,.16,.1,.2);k.beginPath();k.moveTo(.68,.17);k.lineTo(.75,.08);k.lineTo(.82,.17);k.fill();k.fillStyle='#cdb48a';for(let i=0;i<8;i++)k.fillRect(.3+i*.115,.53,.05,.12)}
  else if(q===1){k.fillRect(.15,.46,.95,.2);k.fillRect(1.02,.36,.2,.3);k.fillRect(.28,.34,.06,.13);for(let i=0;i<4;i++){k.beginPath();k.arc(.3+i*.24,.69,.07,0,7);k.fill()}k.fillStyle='rgba(255,248,230,.5)';for(let i=0;i<5;i++){k.beginPath();k.arc(.36+i*.13,.28-i*.03,.05+i*.015,0,7);k.fill()}}else{for(let i=0;i<9;i++){const x=.2+i*.13;k.beginPath();k.arc(x,.5+rr()*.05,.03,0,7);k.fill();k.fillRect(x-.03,.54,.06,.2)}k.fillRect(.1,.2,w-.2,.05);for(let i=0;i<4;i++)k.fillRect(.2+i*.36,.24,.03,.5)}
  k.fillStyle='rgba(90,64,38,.55)';k.fillRect(.06,y,w-.12,h-.06-y);for(let i=0;i<200;i++){k.fillStyle=`rgba(${rr()<.5?'60,40,20':'250,236,205'},.12)`;k.fillRect(.06+rr()*(w-.14),.06+rr()*(h-.14),.02,.012)}}));
 for(const[x,o]of[[127.06,1],[132.99,-1]])[61.6,63.6,65.6].forEach((z,i)=>print(oldP[(i+(o>0?0:1))%3],x+o*.01,2,z,1.5,1,o>0?'px':'nx'));for(let i=0;i<2;i++)for(const[x,o]of[[152.06,1],[157.99,-1]])print(oldP[(i+(o>0?1:2))%3],x+o*.012,2,18.5+i*4,1.5,1,o>0?'px':'nx');

 // ---- escalators and stairs straight up to the 2F hall
 bank(MW[0],F,1,14,Y-F,[['e',22.5,23.95],['s',24.05,25.55],['e',25.65,27.1]],{soffit:'panel',flank:'tile'});{const s=STAIRS[STAIRS.length-1];s.y0=F;s.y1=L2}
 {const[a,b,c,d]=MW;B('tile',a,b,CP-.02,SL2+.1,c-.12,c,'pyny');B('tile',a,b,CP-.02,SL2+.1,d,d+.12,'pyny');B('tile',a-.12,a,CP-.02,SL2+.1,c-.12,d+.12,'pyny');B('tile',b,b+.12,CP-.02,SL2+.1,c-.12,d+.12,'pyny');rail(a-.1,b,c-.1,c);rail(a-.1,b,d,d+.1);rail(a-.1,a,c,d);
  hang([['↑ 2F 售票大廳・剪票口','Ticket Hall / Ticket Gate',WHT,1.5],['↑ 月台','Platforms',BLK,1]],null,MW[0]-1.2,3.75,24.8,4.6,.56,'nx',CP);hang([['↓ 1F 鐵鹿大街','Tielu Avenue',WHT,1.2],['↓ 建國路・復興路','Exits',YEL,1.2]],null,MW[1]+.7,L2+3.05,24.8,4.4,.56,'px')}
 // ---- passage: way-finding, floor guide, seats
 hang([['↑ 復興路','Fuxing Rd.',YEL,1],['鐵鹿大街 →','Tielu Avenue',WHT,1.2],['↑ 2F 售票大廳','Ticket Hall',BLK,1.2]],[['↑ 公車月台・轉運中心','Bus / Transfer Center',YEL,1.4],['建國路','Jianguo Rd.',YEL,.8]],180,3.9,20.2,7.4,.56,'nz',CP);
 hang([['↑ 復興路','Fuxing Rd.',YEL,1],['大智北路 ←','Dazhi N. Rd.',YEL,1]],[['↑ 建國路・公車','Jianguo Rd. / Bus',YEL,1.2],['↖ 鐵鹿大街','Tielu Avenue',WHT,1],['大智北路 →','Dazhi N. Rd.',YEL,1]],180,3.9,58,7.4,.56,'nz',CP);
 {const gd=patch(2.6,1.7,(k,w,h)=>{k.fillStyle='#17120e';k.fillRect(0,0,w,h);T1(k,'鐵鹿大街 1F 樓層導覽',.12,.16,.13,'#ffd9a0');k.fillStyle='#f5ead4';k.fillRect(.12,.3,w-.24,h-.42);const X=x=>.2+(x-95)/110*(w-.4),Z=z=>.36+(z-15)/58*(h-.56),r=(a,b,c,d,f)=>{k.fillStyle=f;k.fillRect(X(a),Z(c),X(b)-X(a),Z(d)-Z(c))};r(110,164,15,68,'#e9d6b0');r(164,194,15,73,'#d5dcdf');r(95,110,38,73,'#d5dcdf');for(let i=0;i<4;i++)r(118.3+i*8,125.7+i*8,15.5,20,'#d8872e');for(let i=0;i<8;i++)r(112.3+i*5,116.7+i*5,20.6,26.4,'#b3372c');for(let i=0;i<3;i++)r(112.3+i*5,116.7+i*5,59.8,65.4,'#b3372c');for(let i=0;i<6;i++)r(133.7+i*5,138.1+i*5,59.8,65.4,'#b3372c');r(115.5,133,31.6,54.6,'#8fae6a');r(141,158.5,31.6,54.6,'#8fae6a');r(168,182,22.5,27.1,'#2f6fb0');for(const[a,b]of[[17,23],[23,29],[29,35.5],[46,52],[52,58],[58,64]])r(194.3,199,a+.2,b-.2,'#d8872e');
   [['共食區',124,43],['共食區',150,43],['↑2F',175,25],['出口1',102,55]].forEach(([t,x,z])=>T1(k,t,X(x),Z(z),.075,'#fff','center'));k.fillStyle='#c4231c';k.beginPath();k.arc(X(188),Z(33.6),.035,0,7);k.fill()});for(const[x,z]of[[173,33.6],[185,33.6],[173,49],[185,49]]){B('dark',x+.55,x+.6,F+.75,F+2.5,z-1.32*.4,z+1.32*.4);print(gd,x+.606,F+1.75,z,1.02,.67,'px')}}
 {const seat=(x,z)=>{for(const u of[-1,0,1])SITP.push({x:x+u,y:F,z,yaw:0,sh:.47,free:1});B('oak',x-1.5,x+1.5,F+.4,F+.47,z-.25,z+.25);for(const u of[-1.1,1.1])B('dark',x+u-.04,x+u+.04,F,F+.4,z-.2,z+.2,'nypy');solid(x-1.5,x+1.5,z-.25,z+.25,F+.5)};for(const z of[38,42.5,54])for(const x of[179,187])seat(x,z);for(const z of[46,61])seat(105,z)}
 // ---- east side: souvenir shops either side of the way out to 大智北路
 [['MINISO 名創優品','','#d71920'],['台中名產館','TAICHUNG GIFTS','#5a3320','#ffdf9e'],['微景設計','DESIGN GOODS','#e9e4da','#34302b']].forEach((s,i)=>giftShop('nx',PE,17+i*6.4,23.4+i*6.4,5.4,i,...s));
 [['大甲芋頭酥','TARO PASTRY','#6d4a86'],['鐵道文創','RAILWAY GOODS','#1d3f63','#ffd98f'],['手搖茶飲','TEA & DRINKS','#2f6b4f']].forEach((s,i)=>giftShop('nx',PE,45.1+i*6.4,51.5+i*6.4,5.4,i+1,...s));wall('tile',PE,PE+.12,ZN,17);
 hang([['← 大智北路・3 號出口','Exit 3  Dazhi N. Rd.',YEL]],null,PE+.3,3.6,40.6,4.6,.56,'nx',C1);

 // ---- exit 1: lobby on the 五權 side, lift up to the small gates on 2F
 {const x0=96,x1=98.8,z0=58.6,z1=61.3,zc=(z0+z1)/2;lift({cx:(x0+x1)/2,cz:zc,ax:1,az:0},1.4,1.35,[{y:F,v:0,side:1},{y:L2,v:.09,side:1}]);shaft('tile',x0,x1,z0,z1,0,CH+.1,[[F,1],[Y,1]]);for(const y of[F,Y])liftFace(x1,zc,y,1);
  plate([['電梯 ↑ 2F 剪票口','Elevator to Ticket Gate',WHT]],x1+.02,3,zc,2.5,.45,'px');plate([['1 出口 電梯 ↓','Exit 1  Elevator',YEL]],x1+.02,L2+2.85,zc,2.4,.45,'px');hang([['↑ 1 出口 電梯','Exit 1  Elevator',YEL]],null,103,L2+3.05,60,3,.5,'px')}
 plate([['1 出口','Exit 1',YEL,1],['建國路・復興路','Jianguo Rd. / Fuxing Rd.',WHT,1.6]],XA+.12,3.55,54.9,4.4,.62,'px');plate([['1 出口','Exit 1',YEL,1],['臺中車站・鐵鹿大街','Taichung Station',WHT,1.8]],XA-.42,3.5,54.9,4.8,.62,'nx');
 hang([['↑ 鐵鹿大街','Tielu Avenue',WHT,1.2],['↑ 前後站通道','Passage',WHT,1]],[['1 出口 ↑','Exit 1',YEL,1],['電梯 ↙ 2F 剪票口','Elevator',WHT,1.3]],106.5,3.6,49.5,4.6,.5,'nx',C1);
 for(let i=0;i<4;i++)print(oldP[i%3],W0-.13,2,48.6+i*2.4,1.5,1,'nx');put(exS,XA+.12,3.98,54.9,.6,.22,'px');
 // 復興路 corridor and the outside of the entrances
 hang([['↑ 2 出口 2F 售票大廳','Exit 2  Ticket Hall',YEL,1.4],['← 鐵鹿大街','Tielu Avenue',WHT,1]],[['↑ 1 出口','Exit 1',YEL,1],['鐵鹿大街 →','Tielu Avenue',WHT,1]],136,3.6,70.4,4.4,.5,'nx',C1);
 for(const[i,t]of[[0,[['1 出口','Exit 1',YEL,1],['鐵鹿大街・臺中車站','Tielu Avenue',WHT,1.6]]],[1,[['2 出口','Exit 2',YEL,1],['2F 售票大廳・鐵鹿大街','Ticket Hall / Tielu Avenue',WHT,1.8]]],[2,[['臺中車站・鐵鹿大街','Taichung Station',WHT,1.6],['往前站・公車月台','To Bus Station',YEL,1.2]]]]){const[a,b]=BAYS[i];plate(t,(a+b)/2,3.55,ZB+.1,5.2,.66,'pz')}
 plate([['鐵鹿大街','Tielu Avenue',BLK,1],['大智北路入口','Dazhi N. Rd.',WHT,1]],XB+.72,3.6,40.6,4.4,.62,'px');plate([['鐵鹿大街・往復興路','Tielu Avenue / Fuxing Rd.',BLK]],155,3.55,ZN-.02,4.6,.6,'nz');plate([['鐵鹿大街','Tielu Avenue',BLK,1],['往復興路・2F 售票大廳','Fuxing Rd. / Ticket Hall',WHT,1.6]],180,3.4,ZN-.03,6.4,.7,'nz');

 // ---- 2F edges that had no balustrade: round the exit 7 flights and at the start of the shop walkway
 {const a=94.55,b=103,c=-8,d=8.5;rail(a,b,c-.1,c);rail(a,b,d,d+.1);rail(b,b+.1,c-.1,-3.2);rail(b,b+.1,7.4,d+.1);rail(205.05,205.15,26.6,27.5);rail(205.05,206.05,27.5,27.6)}

 // ---- lift by exit 3 (2F ↔ street), door on the lift bay beside 7-ELEVEN
 {const x0=219.4,x1=222.1,zc=48.3,z0=47,z1=49.6;lift({cx:(x0+x1)/2,cz:zc,ax:1,az:0},1.35,1.3,[{y:L2,v:.09,side:1},{y:0,v:.05,side:1}]);shaft('tile',x0,x1,z0,z1,0,CH,[[0,1],[Y,1]]);liftFace(x1,zc,.02,1);plate([['電梯 ↑ 2F 售票大廳','Elevator to Ticket Hall',WHT]],x1+.02,2.85,zc,2.5,.45,'px')}
 // ---- outside row under the 2F shops (units open to the covered walk from the mall's east door)
 {const gz=.06,z0=28.2,p=35.4;slabs('gran',209.6,237,z0,45.4,.05);lids('panel',209.6,237,z0,p-.03,3.7);
  [['大判燒','OBANYAKI','#f2e3c4','#8c2a1a'],['藤記甜品','DESSERT','#234a3a','#f6e3ae'],['CHAME','DRINKS','#e58fa0','#ffffff'],['王媽媽廚房',"MAMA WANG'S KITCHEN",'#b3271e']].forEach((s,i)=>{const a=210+i*6+.1,b=a+5.9;stall('pz',p,a,b,6.6,i,...s)});
  B('tile',209.9,234.2,0,3.75,z0+.4,z0+.55);solid(209.9,234.2,z0+.3,z0+.6);for(const x of[209.9,234.05])B('tile',x,x+.15,0,3.75,z0+.4,p);}
}
