// ---------- 臺中捷運綠線電聯車（川崎重工，兩節一列，無人駕駛）：車殼、車門、內裝 ----------
// Known: car 22.17 × 2.98 × 3.78 m, five doors a side, 82 seats a train. Looks after films of 2021–2026 (docs/quality/refs/SOURCES.md): white U round a black front, green gradient on the shoulders, navy window band over
// stainless steel, two thin green bands, bright green floor, lime bench seats with pink ones by some doors, white panels, a pole with an oval rail in each door bay, open gangway, a big windscreen with a low console to stand at.
// Estimated: door spacing, window sizes, bogies, all interior measures.
// Both cars are the same mesh, the second one turned round. +x forward, +z right, y = 0 at rail top (as VEH.train). Magenta in the atlas is cut out close up (VEH.material 'metro').
const METC=MRT&&(()=>{const{Geo,loft,curve,cell,poly,line,rect,text,own}=VEH.kit,LO=QN==='low',L=22.17,HL=L/2,W=2.98,H=3.78,F=1,DW=.65,DT=2.98,WY=[1.82,2.76],D=[7.6,3.6,-.4,-4.4,-8.4],KEY='#ff00ff',GRN='#76b82a',NAVY='#17212c',STEEL='#b4b9bc',WHT='#eceeee',
  WIN=[...D.slice(1).map(d=>[d+DW+.3,d+4-DW-.3]),[-HL+.45,-8.4-DW-.3]];
 const shell=own(1536,1400,{pan:'#c9cdce',grn:GRN,steel:'#8f9598'},()=>{
  const mark=(k,x,y,s)=>{for(const[a,c]of[[1,'#7ac142'],[-1,'#2b8fd0']]){k.strokeStyle=c;k.lineWidth=s*.24;k.lineCap='round';k.beginPath();k.moveTo(x+a*s*.62,y+a*s*.42);k.quadraticCurveTo(x-a*s*.5,y+a*s*.72,x-a*s*.42,y+a*s*.12);k.quadraticCurveTo(x,y-a*s*.02,x+a*s*.3,y+a*s*.06);k.stroke()}};
  const side=near=>k=>{const G=near?KEY:'#121c26';rect(k,-HL-.2,.3,L+.4,3.6,STEEL);rect(k,-HL-.2,.3,L+.4,.52,'#3a3e41');rect(k,-HL-.2,.82,L+.4,.05,'#8b9194');rect(k,-HL-.2,1.02,L+.4,.17,GRN);rect(k,-HL-.2,1.72,L+.4,1.18,NAVY);rect(k,-HL-.2,1.695,L+.4,.03,'#7c8488');
    rect(k,-HL-.2,2.9,L+.4,.06,'#90979a');rect(k,-HL-.2,2.96,L+.4,.27,GRN);rect(k,-HL-.2,3.23,L+.4,.7,'#d3d6d6');for(let z=-HL+1.2;z<8;z+=2)line(k,[[z,1.2],[z,1.7]],.008,'rgba(0,0,0,.22)');for(let y=1.26;y<1.68;y+=.07)line(k,[[-HL,y],[HL,y]],.006,'rgba(255,255,255,.16)');
    // shoulders: green running up into the white front
    {const g=k.createLinearGradient(8.7,0,HL-.1,0);g.addColorStop(0,'rgba(118,184,42,0)');g.addColorStop(.35,'rgba(118,184,42,1)');g.addColorStop(.62,'#4f8f22');g.addColorStop(.8,WHT);k.fillStyle=g;k.beginPath();k.moveTo(8.6,3.4);k.lineTo(8.9,1.02);k.lineTo(HL+.2,.82);k.lineTo(HL+.2,3.9);k.lineTo(8.6,3.9);k.fill();rect(k,8.35,1.72,.62,1.18,NAVY,.2);rect(k,HL-1.1,.3,1.3,.6,'#e3e6e6',.1);poly(k,[[HL-.62,1.1],[HL+.1,1.02],[HL+.1,1.72],[HL-.42,1.62]],'#1b222b')}
    mark(k,8.72,2.32,.3);
    for(const[a,b]of WIN){rect(k,a-.05,WY[0]-.05,b-a+.1,WY[1]-WY[0]+.1,'#0a0d10',.12);rect(k,a,WY[0],b-a,WY[1]-WY[0],G,.09);}
    for(const d of D){if(near)rect(k,d-DW,F-.02,DW*2,DT-F+.02,KEY);else{rect(k,d-DW,F-.02,DW*2,DT-F+.02,'#a7acaf');for(const s of[-1,1])rect(k,d+s*DW/2-.21,1.72,.42,1.06,'#121c26',.06);line(k,[[d,F],[d,DT]],.02,'#22272b')}
     line(k,[[d-DW-.03,F-.06],[d-DW-.03,DT+.03],[d+DW+.03,DT+.03],[d+DW+.03,F-.06]],.055,'#14181b');rect(k,d-DW-.05,F-.1,DW*2+.1,.07,'#d2d6d7');rect(k,d-.06,DT+.05,.12,.05,'#5a2a12',.02)}
    text(k,'2',8.62,1.95,.2,'#cfd6da');rect(k,-9.6,1.3,.3,.3,'#1f65ae',.03);text(k,'♿',-9.45,1.45,.2,'#fff')};
  const UV={};for(const near of[0,1])for(const s of['R','L'])UV[s+near]=cell(L+.3,3.6,64,-HL-.15,.25,side(near),s==='L');
  const front=near=>k=>{rect(k,-1.6,.2,3.2,3.9,WHT);for(const s of[-1,1]){const g=k.createLinearGradient(s*1.49,0,s*1.2,0);g.addColorStop(0,GRN);g.addColorStop(1,WHT);k.fillStyle=g;k.fillRect(Math.min(s*1.49,s*1.2),1.7,.29,1.6)}
    // black mask, a U that narrows downward
    const U=(w,t,b,q)=>{k.beginPath();k.moveTo(-w,t);k.lineTo(w,t);k.bezierCurveTo(w,q+.5,w-.22,b,w*.34,b);k.lineTo(-w*.34,b);k.bezierCurveTo(-w+.22,b,-w,q+.5,-w,t);k.closePath()};
    k.fillStyle='#0c1014';U(1.24,3.62,1.3,1.62);k.fill();const pane=c=>{k.fillStyle=c;k.beginPath();k.moveTo(-1.08,3.2);k.quadraticCurveTo(-1.08,3.28,-1,3.28);k.lineTo(1,3.28);k.quadraticCurveTo(1.08,3.28,1.08,3.2);k.lineTo(.93,2.06);k.quadraticCurveTo(.9,1.96,.8,1.96);k.lineTo(-.8,1.96);k.quadraticCurveTo(-.9,1.96,-.93,2.06);k.closePath();k.fill()};
    pane(near?KEY:'#16222e');line(k,[[.1,1.9],[.62,1.99]],.03,'#050505');mark(k,0,1.62,.17);text(k,'16',-.82,3.42,.17,'#e8f0f4');
    for(const s of[-1,1]){poly(k,[[s*.86,1.0],[s*1.42,1.06],[s*1.46,1.82],[s*1.2,1.74],[s*.98,1.36]],'#10161d');for(const[x,y,c]of[[1.22,1.56,'#fff3c0'],[1.2,1.36,'#fff3c0'],[1.12,1.17,'#c81414']]){k.fillStyle='#39424a';k.beginPath();k.arc(s*x,y,.1,0,7);k.fill();k.fillStyle=c;k.beginPath();k.arc(s*x,y,.072,0,7);k.fill()}}
    rect(k,-1.6,.2,3.2,.56,'#2f3437');poly(k,[[-1.02,.94],[1.02,.94],[.8,.74],[-.8,.74]],'#2b3033')};
  for(const near of[0,1])UV['F'+near]=cell(3.2,3.75,74,-1.6,.25,front(near));
  UV.D=cell(DW,2.1,150,0,F-.05,k=>{rect(k,-.1,F-.1,DW+.2,2.2,'#a9aeb1');for(let y=F;y<DT;y+=.05)line(k,[[0,y],[DW,y]],.005,'rgba(255,255,255,.18)');rect(k,.09,1.7,.47,1.1,'#15191c',.08);rect(k,.115,1.725,.42,1.05,KEY,.06);rect(k,0,F-.05,.03,2.1,'#15181a');rect(k,0,1.02,DW,.17,GRN)});
  const kuv=cell(.1,.1,120,0,0,k=>rect(k,-.1,-.1,.4,.4,KEY)),hw=W/2,c=v=>()=>v,S0=VEH.kit.solid;
  const car=near=>{const G=new Geo(),e=near?1:0,nose=curve([[HL,.84],[HL-.2,.91],[HL-.6,.965],[HL-1.4,.995],[HL-2.2,1],[-HL,1]]),end=near?()=>kuv(.05,.05):()=>S0.dark(.05,.05);
   loft(G,{z0:-HL+.03,z1:HL-.12,ends:[0,.1,.25,.5,.9],step:1,stepFar:5,axles:[],ry:.5,ra:.1,top:curve([[HL,3.42],[HL-.35,3.62],[HL-1,H],[-HL,H]]),belt:c(2.92),bot:curve([[HL,.62],[HL-.8,.55],[HL-2,.72],[-HL,.72]]),half:z=>hw*nose(z),roofIn:.2,roofH:.62,sill:.03,exp:2.7,bulge:.2,lean:y=>-.4*Math.max(0,y-1.5)**1.35,fz:.8,uv:{R:UV['R'+e],L:UV['L'+e],F:UV['F'+e],B:end,T:()=>S0.pan(.05,.05)}},near||!LO?0:1);
   // bogies with third-rail shoes, equipment boxes, coupler
   for(const bz of[-7.3,7.1]){for(const s of[-1,1]){G.box(.16,.2,2.7,s*.92,.44,bz,'grey');G.box(.1,.1,1.1,s*1.18,.2,bz,'dark');const a=new THREE.CylinderGeometry(.16,.16,.26,10);a.translate(s*.9,.66,bz);G.add(a,'blk')}G.box(1.7,.24,.7,0,.5,bz,'dark');for(const d of[-1.05,1.05])for(const s of[-1,1]){const g=new THREE.CylinderGeometry(.42,.42,.13,LO?10:18);g.rotateZ(Math.PI/2);g.translate(s*.75,.42,bz+d);G.add(g,'steel');G.box(.2,.26,.28,s*.92,.42,bz+d,'dark')}}
   for(const[z,l,h]of[[-4.6,1.7,.42],[-2.3,2.2,.36],[.4,2.4,.42],[3,1.8,.34]])for(const s of[-1,1])G.box(.8,h,l,s*.9,.72-h/2,z,'dark');G.box(.34,.28,.7,0,.58,HL-.15,'dark');for(const s of[-1,1])G.box(.05,.4,.05,s*.4,.42,HL-.2,'blk');
   for(const s of[-1,1]){const g=new THREE.BoxGeometry(.5,.34,.9);g.rotateY(s*.35);g.translate(s*1.12,.62,HL-.5);G.add(g,'wht')}
   // open gangway: bellows round the passage
   if(near){for(const s of[-1,1])G.box(.12,2.3,.3,s*.98,2.1,-HL,'blk');G.box(2.1,.16,.3,0,3.3,-HL,'blk');G.box(2.1,.1,.3,0,.92,-HL,'blk');for(const s of[-1,1])G.box(.44,2.4,.03,s*1.24,2.1,-HL+.05,'dark');G.box(2.9,.4,.03,0,3.42,-HL+.05,'dark')}else G.box(2.2,2.5,.3,0,2.05,-HL,'blk');
   for(const z of[-5.6,3.6]){G.add(new THREE.BoxGeometry(1.9,.2,3.6).translate(0,H+.04,z),'pan');for(const d of[-1,0,1]){const g=new THREE.CylinderGeometry(.34,.34,.02,14);g.translate(0,H+.15,z+d);G.add(g,'grey')}}for(const s of[-1,1])G.box(.07,.05,17,s*1.05,H-.05,-1.5,'grey');
   const g=G.build();g.rotateY(Math.PI/2);return g};
  const leaf=()=>{const G=new Geo(),y0=F,h=DT-F+.02,n=[0,0,1],q=(x,y)=>UV.D(x,y);G.tri([0,y0,.015],[DW,y0,.015],[DW,y0+h,.015],n,n,n,q(0,y0),q(DW,y0),q(DW,y0+h));G.tri([0,y0,.015],[DW,y0+h,.015],[0,y0+h,.015],n,n,n,q(0,y0),q(DW,y0+h),q(0,y0+h));return G.build()};
  return{near:car(1),far:car(0),leaf:leaf()}});
 // ==== inside
 const AW=1024,AH=512,sc=LO?.5:1,[cv,K]=cvNew(AW*sc,AH*sc);K.scale(sc,sc);let sx=0,sy=0,sh=0;
 const cel=(w,h,ppm,draw)=>{const pw=Math.ceil(w*ppm),ph=Math.ceil(h*ppm);if(sx+pw+4>AW){sx=0;sy+=sh;sh=0}const x=sx+2,y=sy+2;sx+=pw+4;sh=Math.max(sh,ph+4);if(sy+sh>AH)console.warn('metro atlas full',sy+sh);K.save();K.beginPath();K.rect(x-1,y-1,pw+2,ph+2);K.clip();K.translate(x,y);K.scale(ppm,ppm);draw(K,w,h);K.restore();return[(x+.5)/AW,1-(y+ph-.5)/AH,(x+pw-.5)/AW,1-(y+.5)/AH]};
 const R=(k,x,y,w,h,c,r=0)=>{k.fillStyle=c;k.beginPath();k.roundRect(x,y,w,h,r);k.fill()},T=(k,s,x,y,h,c,al='center')=>{k.save();k.translate(x,y);k.scale(.01,.01);k.fillStyle=c;k.font=`bold ${h*100}px "Noto Sans TC","Microsoft JhengHei",Arial,sans-serif`;k.textAlign=al;k.textBaseline='middle';k.fillText(s,0,0);k.restore()};let q0=9;const rr=()=>(q0=q0*16807%2147483647)/2147483647;
 const LINE=['北屯總站','舊社','松竹','四維國小','文心崇德','文心中清','文華高中','文心櫻花','市政府','水安宮','文心森林公園','南屯','豐樂公園','大慶','九張犁','九德','烏日','高鐵臺中站'];
 const U={w:cel(.05,.05,200,k=>R(k,-1,-1,3,3,'#fff')),
  floor:cel(1.4,1.4,100,(k,w,h)=>{R(k,0,0,w,h,'#2fbf5c');for(let i=0;i<700;i++)R(k,rr()*w,rr()*h,.014,.014,['#3fd06c','#25a94e','#6fe08f'][i%3])}),
  door:cel(DW,2,120,(k,w,h)=>{R(k,0,0,w,h,'#bfc4c6');for(let i=0;i<130;i++)R(k,0,rr()*h,w,.004,'rgba(255,255,255,.16)');R(k,0,0,.02,h,'#1d2022');k.strokeStyle='#c4231c';k.lineWidth=.02;k.fillStyle='#fff';k.beginPath();k.arc(w/2,1.5,.075,0,7);k.fill();k.stroke();R(k,0,h-.07,w,.07,'#e4b91f')}),
  map:cel(1.5,.24,190,(k,w,h)=>{R(k,0,0,w,h,'#f8f9f7');R(k,0,0,w,.045,'#6fae2c');T(k,'綠線 Green Line',.04,.024,.032,'#fff','left');R(k,.05,.105,w-.1,.013,'#6fae2c');LINE.forEach((n,i)=>{const x=.07+i*(w-.14)/17,hot=n==='大慶';k.fillStyle=hot?'#d23a2a':'#fff';k.strokeStyle='#4d8a1c';k.lineWidth=.006;k.beginPath();k.arc(x,.111,hot?.017:.012,0,7);k.fill();k.stroke();k.save();k.translate(x,.14);k.rotate(.6);T(k,n,0,.012,.023,hot?'#d23a2a':'#222','left');k.restore()})}),
  ad1:cel(.5,.72,130,(k,w,h)=>{R(k,0,0,w,h,'#dfe3e0');const g=k.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9fd3e8');g.addColorStop(1,'#e9f3d9');R(k,.02,.02,w-.04,h-.04,g);k.fillStyle='#5d9a4a';k.beginPath();k.moveTo(.02,.55);k.quadraticCurveTo(.16,.36,.27,.48);k.quadraticCurveTo(.38,.36,.48,.5);k.lineTo(.48,.7);k.lineTo(.02,.7);k.fill();T(k,'搭捷運',w/2,.14,.1,'#1f5a35');T(k,'遊臺中',w/2,.26,.1,'#1f5a35')}),
  ad2:cel(.5,.72,130,(k,w,h)=>{R(k,0,0,w,h,'#dfe3e0');R(k,.02,.02,w-.04,h-.04,'#fff');R(k,.02,.02,w-.04,.14,'#c2417a');T(k,'博愛座',w/2,.09,.08,'#fff');for(let i=0;i<3;i++){const x=.12+i*.13;k.fillStyle=['#c2417a','#7b57a5','#c2417a'][i];k.beginPath();k.arc(x,.28,.035,0,7);k.fill();R(k,x-.04,.33,.08,.17,k.fillStyle,.03)}T(k,'請優先禮讓',w/2,.58,.065,'#444')}),
  arch:cel(.86,.24,130,(k,w,h)=>{R(k,0,0,w,h,'#eeeeea');const g=k.createLinearGradient(0,0,w,0);g.addColorStop(0,'#3f8f5a');g.addColorStop(1,'#b7d36a');k.fillStyle=g;k.beginPath();k.moveTo(.02,h);k.quadraticCurveTo(w/2,-.2,w-.02,h);k.fill();T(k,'臺中 Taichung',w/2,.16,.08,'#fff')}),
  stick:cel(.12,.42,190,(k,w,h)=>{R(k,0,0,w,h,'#f4f4f1');for(const y of[.07,.2,.33]){k.strokeStyle='#c4231c';k.lineWidth=.011;k.beginPath();k.arc(.06,y,.042,0,7);k.stroke();k.beginPath();k.moveTo(.03,y-.03);k.lineTo(.09,y+.03);k.stroke();R(k,.045,y-.02,.03,.04,'#333',.006)}}),
  wheel:cel(.36,.36,130,(k,w,h)=>{R(k,0,0,w,h,'#1f65ae',.02);T(k,'♿',w/2,h/2+.01,.28,'#fff')}),
  sos:cel(.22,.5,130,(k,w,h)=>{R(k,0,0,w,h,'#e9e9e6',.02);R(k,.015,.015,w-.03,.24,'#d2261c',.01);T(k,'緊急',w/2,.08,.07,'#fff');T(k,'對講機',w/2,.17,.055,'#fff');R(k,.05,.29,.12,.08,'#333',.01);k.fillStyle='#d2261c';k.beginPath();k.arc(w/2,.43,.035,0,7);k.fill()}),
  warn:cel(.3,.4,130,(k,w,h)=>{R(k,0,0,w,h,'#fff',.01);R(k,.01,.01,w-.02,.08,'#d2261c');T(k,'緊急逃生操作',w/2,.052,.042,'#fff');for(let i=0;i<5;i++)R(k,.03,.13+i*.05,.24-(i%2)*.06,.016,'#c97a74')}),
  ac:cel(1.2,.42,80,(k,w,h)=>{R(k,0,0,w,h,'#dfe5e0');for(let x=.03;x<w;x+=.04)R(k,x,.05,.014,h-.1,'#9fb0a5')}),
  bar:cel(1.3,.12,110,(k,w,h)=>{R(k,0,0,w,h,'#b9bec1');for(let x=.02;x<w;x+=.04)R(k,x,0,.012,h,'#8f9598')})};
 const tex=cvTex(cv);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=Math.min(8,ANISO);
 const G=TRIN.collector(U.w,F),WX=1.38,CE=3.16,OW=1.47,X0=-HL,X1=10,PAN=0xeceee9,ST=0xc5cacc,LIME=0xa9d62c,PINK=0xdc8db4,GR=0x8d9497,seats=[];
 const g=new G(),pic=(s,x,y,w,h,uv,z=WX-.012,lit=0)=>{const e=s*w/2;g.quad([x+e,y-h/2,s*z],[x-e,y-h/2,s*z],[x-e,y+h/2,s*z],[x+e,y+h/2,s*z],0xffffff,uv,lit)},tube=(P,r,c,n=12)=>g.geo(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(...p))),LO?6:n,r,LO?4:6),c),
  bxs=(a,b,y0,y1,u,v,s,c,l)=>g.box(a,b,y0,y1,Math.min(s*u,s*v),Math.max(s*u,s*v),c,l);
 for(let x=X0;x<X1-.01;){const b=Math.min(X1,x+1.4);for(const[z0,z1,l]of[[-WX,-1.02,.62],[-1.02,-.8,.86],[-.8,-.36,1.1],[-.36,.36,1],[.36,.8,1.1],[.8,1.02,.86],[1.02,WX,.62]]){const u=U.floor,v=z=>u[1]+(u[3]-u[1])*((z+WX)/2.8);/* lighter under the lamps, dark below the benches */g.quad([x,F,z1],[b,F,z1],[b,F,z0],[x,F,z0],0xffffff,[u[0],v(z1),u[2],v(z0)],l)}x=b}
 g.quad([X0,F-.015,OW],[X1+1,F-.015,OW],[X1+1,F-.015,-OW],[X0,F-.015,-OW],0x6a7073);
 const cols=[...new Set([X0,X1,...WIN.flat(),...D.flatMap(d=>[d-DW,d+DW])])].sort((a,b)=>a-b);
 for(const s of[-1,1]){const pan=(a,b,y0,y1,c=PAN)=>{if(b-a<.005)return;const e=s>0?[b,a]:[a,b];g.quad([e[0],y0,s*WX],[e[1],y0,s*WX],[e[1],y1,s*WX],[e[0],y1,s*WX],c);g.quad([e[1],y0,s*(OW-.03)],[e[0],y0,s*(OW-.03)],[e[0],y1,s*(OW-.03)],[e[1],y1,s*(OW-.03)],0x15181a)};
  for(let i=1;i<cols.length;i++){const a=cols[i-1],b=cols[i],m=(a+b)/2;if(D.some(d=>Math.abs(m-d)<DW)){pan(a,b,DT,3.02);continue}pan(a,b,F,F+.1,GR);if(WIN.some(v=>m>v[0]&&m<v[1])){pan(a,b,F+.1,WY[0]);pan(a,b,WY[1],3.02)}else pan(a,b,F+.1,3.02)}
  const rim=(a,b,y0,y1,c,bot=true)=>{const z0=Math.min(s*WX,s*OW),z1=Math.max(s*WX,s*OW),q=(...v)=>g.quad(...v,c);q([a,y0,z1],[a,y0,z0],[a,y1,z0],[a,y1,z1]);q([b,y0,z0],[b,y0,z1],[b,y1,z1],[b,y1,z0]);q([a,y1,z0],[b,y1,z0],[b,y1,z1],[a,y1,z1]);if(bot)q([a,y0,z1],[b,y0,z1],[b,y0,z0],[a,y0,z0])};
  for(const[a,b]of WIN){rim(a,b,...WY,0x24292c);for(const[y0,y1]of[[WY[0]-.05,WY[0]],[WY[1],WY[1]+.05]])bxs(a-.05,b+.05,y0,y1,WX-.015,WX,s,0x2a2f32);for(const[x0,x1]of[[a-.05,a],[b,b+.05]])bxs(x0,x1,WY[0]-.05,WY[1]+.05,WX-.015,WX,s,0x2a2f32)}
  for(const d of D){rim(d-DW,d+DW,F,DT,0x3a4043,false);const e=s>0?[d+DW,d-DW]:[d-DW,d+DW];g.quad([d-DW,F+.003,s>0?1.49:-WX+.1],[d+DW,F+.003,s>0?1.49:-WX+.1],[d+DW,F+.003,s>0?WX-.1:-1.49],[d-DW,F+.003,s>0?WX-.1:-1.49],0xffffff,U.bar);
   // display box, route map, stickers, bent grab rails at the door
   bxs(d-.5,d+.5,2.99,3.12,1.12,1.3,s,0x23272a);pic(s,d+s*1.02,2.86,.78,.17,U.arch,WX-.02);pic(s,d-DW-.15,2.45,.1,.36,U.stick);for(const q of[-1,1])tube([[d+q*(DW+.09),F+.62,s*(WX-.02)],[d+q*(DW+.1),F+.75,s*(WX-.1)],[d+q*(DW+.1),F+1.5,s*(WX-.1)],[d+q*(DW+.09),F+1.63,s*(WX-.02)]],.014,ST)}
  // cove from the wall to the light strip
  for(let i=0;i<6;i++){const a=X0+(X1-X0)*i/6,b=X0+(X1-X0)*(i+1)/6,e=s>0?[b,a]:[a,b];g.quad([e[0],3.02,s*WX],[e[1],3.02,s*WX],[e[1],CE,s*1.1],[e[0],CE,s*1.1],PAN,U.w,.93)}
  // benches of five between the doors, one screen and one curved rail at each end; two pink seats at one end of the middle benches
  D.slice(1).forEach((d,i)=>{const m=d+2,n=5,w=.45,pr=(i+(s>0?0:1))%2===0,z=v=>s*(WX-.02-v);for(let k=0;k<n;k++){const x=m+(k-2)*w,c=pr&&k<2?PINK:LIME,P=[[.4,.3],[.45,.38],[.44,.44],[.3,.45],[.12,.43],[.085,.5],[.06,.72],[.03,.93],[0,.95]],a0=x-w/2+.006,a1=x+w/2-.006;seats.push([x,s*(WX-.21),s*Math.PI/2,0]);
    for(let j=1;j<P.length;j++){const[p,h]=P[j-1],[e,f]=P[j],A=[a0,F+h,z(p)],B=[a1,F+h,z(p)],C2=[a1,F+f,z(e)],E=[a0,F+f,z(e)];s>0?g.quad(B,A,E,C2,c):g.quad(A,B,C2,E,c);for(const[xx,o]of[[a0,-1],[a1,1]]){const v=[[xx,F+h,z(p)],[xx,F+f,z(e)],[xx,F+f,z(0)],[xx,F+h,z(0)]];o*s>0?g.quad(v[3],v[2],v[1],v[0],c):g.quad(v[0],v[1],v[2],v[3],c)}}}
   bxs(m-1.1,m+1.1,F+.08,F+.31,WX-.02,WX-.3,s,0x7c8386);
   for(const e of[-1,1]){const x=m+e*1.16;tube([[x,F+.32,z(.4)],[x,F+.55,z(.47)],[x,F+.8,z(.42)],[x,F+1,z(.24)],[x,F+1.08,z(0)]],.016,ST,16);bxs(x-.006,x+.006,F+.45,F+.86,WX-.04,WX-.4,s,0xb9d9c4)}
   const ad=pr?U.ad2:U.ad1;pic(s,m-1.2,2.33,.25,.4,ad,WX-.01)});
  // gangway end: standing place with a rail; and by the front
  tube([[X0+.5,F+.95,s*(WX-.02)],[X0+.52,F+.95,s*(WX-.1)],[-9.35,F+.95,s*(WX-.1)],[-9.33,F+.95,s*(WX-.02)]],.016,ST);pic(s,8.95,1.95,.3,.3,U.wheel);pic(s,8.55,2.35,.2,.46,U.sos);pic(s,9.45,2.2,.26,.36,U.warn);
  tube([[8.62,F+.92,s*(WX-.02)],[8.66,F+.92,s*(WX-.1)],[9.5,F+.92,s*(WX-.1)],[9.55,F+.92,s*(WX-.02)]],.016,ST)}
 // ceiling: long light panels slanting to the middle, air outlets between them
 for(let i=0;i<9;i++){const a=X0+(X1-X0)*i/9,b=X0+(X1-X0)*(i+1)/9;for(const[z0,z1,y0,y1,c,l]of[[-1.1,-.98,CE,CE,PAN,.92],[-.98,-.62,CE,CE+.05,0xffffff,1.35],[-.62,-.3,CE+.05,CE+.05,0xdfeee2,.9],[.3,.62,CE+.05,CE+.05,0xdfeee2,.9],[.62,.98,CE+.05,CE,0xffffff,1.35],[.98,1.1,CE,CE,PAN,.92]])g.quad([a,y0,z0],[b,y0,z0],[b,y1,z1],[a,y1,z1],c,U.w,l);g.quad([a,CE+.03,-.3],[b,CE+.03,-.3],[b,CE+.03,.3],[a,CE+.03,.3],0xffffff,U.ac,.88);for(const z of[-.98,-.62,.62,.98])g.box(a+.0,a+.025,CE-.01,CE+.05,Math.min(z,z*.7),Math.max(z,z*.7),0xb8bfba)}
 for(const z of[-.99,-.61,-.31,.31,.61,.99])g.box(X0,X1,CE-.012,CE+.05,z-.009,z+.009,0xaeb6b0);g.quad([X0,CE+.12,1.2],[X1,CE+.12,1.2],[X1,CE+.12,-1.2],[X0,CE+.12,-1.2],0x55595c);
 // pole with an oval rail in every door bay; straight rails with loops between them
 for(const d of D){g.rod([d,F,0],[d,CE+.03,0],.018,ST,LO?5:8);const O=[];for(let i=0;i<=(LO?12:28);i++){const a=i/(LO?12:28)*6.2832;O.push([d+Math.cos(a)*.62,2.86,Math.sin(a)*.4])}for(let i=1;i<O.length;i++)g.rod(O[i-1],O[i],.014,ST,5);for(const q of[-1,1]){g.rod([d+q*.62,2.86,0],[d+q*.62,CE+.03,0],.012,ST);g.rod([d,2.86,0],[d+q*.62,2.86,0],.012,ST)}}
 const loop=(x,z)=>{g.box(x-.007,x+.007,2.62,2.86,z-.014,z+.014,0x7d8487);const t=new THREE.TorusGeometry(.062,.011,LO?3:5,LO?7:12);t.rotateY(Math.PI/2);t.translate(x,2.56,z);g.geo(t,0xf0f1ee)};
 for(const s of[-1,1])for(const d of D.slice(1)){const m=d+2;tube([[m-1.25,CE,s*.72],[m-1.2,2.88,s*.72],[m+1.2,2.88,s*.72],[m+1.25,CE,s*.72]],.014,ST,18);for(let i=0;i<(LO?4:7);i++)loop(m+(i-(LO?1.5:3))*(LO?.55:.32),s*.72)}
 // gangway: wide opening to the other car
 {const x=X0+.02;for(const s of[-1,1]){const a=s>0?.92:-WX,b=s>0?WX:-.92;g.quad([x,F,b],[x,F,a],[x,CE+.05,a],[x,CE+.05,b],PAN);g.box(X0-.02,X0+.16,F,3.2,Math.min(s*.92,s*.99),Math.max(s*.92,s*.99),0x4b5154);g.rod([X0+.2,F+.6,s*.96],[X0+.2,F+1.5,s*.96],.014,ST)}g.quad([x,3.2,WX],[x,3.2,-WX],[x,CE+.05,-WX],[x,CE+.05,WX],PAN);g.quad([X0-.01,F+.004,.95],[X0+.24,F+.004,.95],[X0+.24,F+.004,-.95],[X0-.01,F+.004,-.95],0x9aa1a4)}
 // front: windscreen frame, low console with a rail; one may stand right behind the glass
 {const XF=10.02,y0=F+.98,yb=1.98,yt=3.2,o=[[-.9,yb],[.9,yb],[1.06,yt],[-1.06,yt]],w=[[-WX,F],[WX,F],[WX,CE+.05],[-WX,CE+.05]],Q=(a,b,c,d,col=PAN,l=0)=>g.quad([XF,a[1],a[0]],[XF,b[1],b[0]],[XF,c[1],c[0]],[XF,d[1],d[0]],col,U.w,l);Q(w[0],w[1],o[1],o[0]);Q(w[1],w[2],o[2],o[1]);Q(w[2],w[3],o[3],o[2]);Q(w[3],w[0],o[0],o[3]);
  const X2=y=>10.86-.4*Math.max(0,y-1.5)**1.35;for(let i=0;i<4;i++){const a=o[i],b=o[(i+1)%4];g.quad([XF,a[1],a[0]],[XF,b[1],b[0]],[X2(b[1]),b[1],b[0]],[X2(a[1]),a[1],a[0]],i===0?0xd9dcd8:0x34393c)}for(let i=0;i<4;i++){const a=o[i],b=o[(i+1)%4];g.rod([XF-.01,a[1],a[0]],[XF-.01,b[1],b[0]],.022,0x24292c)}
  g.box(9.62,XF,F,F+.86,-1.12,1.12,0xe3e6e2);g.box(9.56,XF,F+.86,F+.9,-1.16,1.16,0xd2d7d3);for(const z of[-.56,0,.56])g.box(9.608,9.622,F+.1,F+.8,z-.004,z+.004,0x9aa19d);for(const z of[-.8,.35])g.box(9.6,9.622,F+.42,F+.5,z-.06,z+.06,0x6c7376);
  tube([[9.6,F+.93,-1.05],[9.5,F+1.0,-1],[9.48,F+1.0,0],[9.5,F+1.0,1],[9.6,F+.93,1.05]],.017,ST,20)}
 // glass: side windows and the windscreen
 const glassG=(()=>{const L=[];for(const[a,b]of WIN)for(const s of[-1,1]){const p=new THREE.PlaneGeometry(b-a,WY[1]-WY[0]);if(s<0)p.rotateY(Math.PI);p.translate((a+b)/2,(WY[0]+WY[1])/2,s*1.44);L.push(p)}{const p=new THREE.PlaneGeometry(2.1,1.32,1,4);p.rotateY(Math.PI/2);p.translate(0,2.6,0);const A=p.attributes.position;for(let i=0;i<A.count;i++){const y=A.getY(i);A.setX(i,10.9-.4*Math.max(0,y-1.5)**1.35)}p.computeVertexNormals();L.push(p)}return mergeG(L,['position','normal'])})();
 const leafIn=(()=>{const g=new G(),w=DW,y0=F,h=DT-F+.02,uv=(x,y)=>[U.door[0]+(U.door[2]-U.door[0])*x/w,U.door[1]+(U.door[3]-U.door[1])*(y-y0)/h];for(const[a,b,c,d]of[[0,w,y0,1.725],[0,w,2.775,y0+h],[0,.115,1.725,2.775],[.535,w,1.725,2.775]]){const p=uv(a,c),q=uv(b,d);g.quad([b,c,-.02],[a,c,-.02],[a,d,-.02],[b,d,-.02],0xffffff,[q[0],p[1],p[0],q[1]],.86)}g.box(0,.018,y0,y0+h,-.02,.015,0x1d1e20);return TRIN.both(g.build())})();
 const mat=new THREE.MeshBasicMaterial({map:tex,vertexColors:true});mat.name='metro interior';
 return{L,HL,F,DW,DT,D,H,near:shell.near,far:shell.far,leaf:shell.leaf,leafIn,skin:shell.tex,inside:g.build(),pane:glassG,mat,seats,used:[sy+sh,AH],glass:TRIN.glass}})();
