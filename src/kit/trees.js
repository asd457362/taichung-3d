// ---------- street trees: four Taichung species ----------
// 0 樟樹 camphor · 1 台灣欒樹 golden-rain tree · 2 小葉欖仁 Terminalia mantaly · 3 榕樹 banyan
// TREES entries are [x,z,scale] or [x,z,scale,species]; species = 0..3 or 'camphor'|'luan'|'terminalia'|'banyan'.
// Without a species, one is picked per ~70 m cell so a street stretch keeps one kind, like real plantings.
// Everything here draws from its own PRNG (TS_rng) so the shared rnd() sequence stays as before.
function mergeG(list,attrs){const out={};attrs.forEach(a=>out[a]=[]);list.forEach(g=>{g=g.index?g.toNonIndexed():g;attrs.forEach(a=>{const at=g.getAttribute(a);if(at)out[a].push(...at.array)})});const r=new THREE.BufferGeometry();attrs.forEach(a=>{if(out[a].length)r.setAttribute(a,new THREE.Float32BufferAttribute(out[a],a==='uv'?2:3))});return r}
const TS_rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TS_NAMES=['camphor','luan','terminalia','banyan'];
// leaf-card atlas: 2×2 tiles of 512 px, one per species
const TS_leafTex=(()=>{const c=document.createElement('canvas');c.width=c.height=1024;const k=c.getContext('2d'),r=TS_rng(4242);
 const leaf=(x,y,a,L,W,fill,vein)=>{k.save();k.translate(x,y);k.rotate(a);k.fillStyle=fill;k.beginPath();k.moveTo(-L,0);k.quadraticCurveTo(-L*.1,-W*1.7,L,0);k.quadraticCurveTo(-L*.1,W*1.7,-L,0);k.fill();if(vein){k.strokeStyle=vein;k.lineWidth=.9;k.beginPath();k.moveTo(-L*.85,0);k.lineTo(L*.85,0);k.stroke()}k.restore()};
 const inTile=(t,f)=>{const ox=(t%2)*512+256,oy=(t>>1)*512+256;k.save();k.beginPath();k.rect(ox-252,oy-252,504,504);k.clip();f(ox,oy);k.restore()};
 const pt=(ox,oy,R,p=.6)=>{const a=r()*6.283,d=Math.pow(r(),p)*R;return[ox+Math.cos(a)*d,oy+Math.sin(a)*d*.95,a]};
 // 樟樹: glossy ovate leaves, yellow-green, a few pale new flushes
 inTile(0,(ox,oy)=>{for(let i=0;i<1100;i++){const[x,y,a]=pt(ox,oy,226),L=10+r()*7,nw=r()<.12;leaf(x,y,a+(r()-.5)*1.8,L,L*.42,`hsl(${nw?70+r()*12:80+r()*18},${45+r()*20}%,${nw?44+r()*10:22+r()*20}%)`,`rgba(255,255,210,${.12+r()*.14})`)}});
 // 台灣欒樹: bipinnate fronds of small leaflets + pink-tan papery capsules (December)
 inTile(1,(ox,oy)=>{for(let i=0;i<170;i++){const[x,y,a]=pt(ox,oy,215,.7),dir=a+(r()-.5)*2,L=34+r()*20,cx=Math.cos(dir),sy=Math.sin(dir),h=`hsl(${84+r()*16},${38+r()*20}%,${20+r()*16}%)`;
   k.strokeStyle='rgba(70,60,30,.6)';k.lineWidth=1;k.beginPath();k.moveTo(x,y);k.lineTo(x+cx*L,y+sy*L);k.stroke();
   for(let j=1;j<=7;j++){const u=j/7.5*L,px=x+cx*u,py=y+sy*u;for(const sd of[-1,1])leaf(px-sy*sd*5,py+cx*sd*5,dir+sd*1.1,6+r()*2,2.4,h)}}
  for(let i=0;i<34;i++){const[x,y]=pt(ox,oy,190,.9),n=5+Math.floor(r()*7);for(let j=0;j<n;j++){const px=x+(r()-.5)*28,py=y+(r()-.5)*22;k.fillStyle=`hsl(${12+r()*18},${28+r()*18}%,${50+r()*14}%)`;k.beginPath();k.ellipse(px,py,5+r()*2,7+r()*3,r()*3,0,6.283);k.fill();k.strokeStyle='rgba(120,60,40,.5)';k.lineWidth=.8;k.stroke()}}});
 // 小葉欖仁: rosettes of tiny obovate leaves, bright fresh green
 inTile(2,(ox,oy)=>{for(let i=0;i<260;i++){const[x,y]=pt(ox,oy,222,.55),n=5+Math.floor(r()*3),h=`hsl(${78+r()*16},${48+r()*18}%,${30+r()*18}%)`,a0=r()*6.28;for(let j=0;j<n;j++){const a=a0+j/n*6.283,L=7+r()*3;leaf(x+Math.cos(a)*L,y+Math.sin(a)*L,a,L,L*.45,h)}}});
 // 榕樹: dense small elliptic leaves, dark glossy green
 inTile(3,(ox,oy)=>{for(let i=0;i<1500;i++){const[x,y,a]=pt(ox,oy,228,.5),L=8+r()*5;leaf(x,y,a+(r()-.5)*2,L,L*.5,`hsl(${100+r()*22},${32+r()*20}%,${11+r()*16}%)`,`rgba(230,255,220,${.08+r()*.12})`)}});
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t})();
function TS_build(sp){const r=TS_rng(101+sp*977),V3=(x,y,z)=>new THREE.Vector3(x,y,z),UPv=V3(0,1,0),body=[],cards=[],tips=[];
 const BARK=[[.29,.24,.20],[.36,.32,.28],[.47,.45,.41],[.43,.41,.38]][sp],
  TONE=[[[.05,.11,.03],[.21,.31,.08]],[[.05,.10,.03],[.18,.27,.08]],[[.07,.14,.04],[.24,.36,.10]],[[.02,.06,.02],[.08,.17,.05]]][sp];
 const paint=(g,f)=>{g=g.index?g.toNonIndexed():g;const P=g.getAttribute('position'),a=[];for(let i=0;i<P.count;i++)a.push(...f(P.getX(i),P.getY(i),P.getZ(i),i));g.setAttribute('color',new THREE.Float32BufferAttribute(a,3));return g};
 const seg=(a,b,ra,rb,sides=7)=>{const L=a.distanceTo(b),g=new THREE.CylinderGeometry(rb,ra,L,sides,1,true);g.translate(0,L/2,0);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UPv,b.clone().sub(a).normalize()));g.translate(a.x,a.y,a.z);
  body.push(paint(g,(x,y,z,i)=>{const k=.82+.18*Math.sin(x*9+z*7+y*3);return[BARK[0]*k,BARK[1]*k,BARK[2]*k]}))};
 const branch=(a,d,L,ra,rb,sides)=>{const b=a.clone().addScaledVector(d,L);seg(a,b,ra,rb,sides);return b};
 let ctr=V3(0,4,0);const blob=(c,R,sy=.85)=>{const g=new THREE.IcosahedronGeometry(1,1),p=g.getAttribute('position'),nm=g.getAttribute('normal'),ph=r()*9;
  for(let j=0;j<p.count;j++){const d=V3(p.getX(j),p.getY(j),p.getZ(j)).normalize(),f=.8+.14*Math.sin(d.x*5+ph)*Math.sin(d.y*6+ph*2);p.setXYZ(j,c.x+d.x*R*f,c.y+d.y*R*f*sy,c.z+d.z*R*f);const o=V3(c.x+d.x-ctr.x,c.y+d.y-ctr.y,c.z+d.z-ctr.z).normalize();nm.setXYZ(j,o.x,o.y,o.z)}
  body.push(paint(g,(x,y,z,j)=>{const d=V3(x-c.x,(y-c.y)/sy,z-c.z).normalize(),t=Math.max(0,Math.min(1,(d.y+1)/2*.75+.25*Math.max(0,V3(x-ctr.x,0,z-ctr.z).normalize().dot(d)))),h=((Math.sin(j*.7+ph)*.5+.5)*.22+.86)*.82;return[0,1,2].map(q=>(TONE[0][q]+(TONE[1][q]-TONE[0][q])*t)*h)}))};
 const tu=(sp%2)*.5,tv=sp<2?.5:0;
 const card=(c,R,sy,n,s0,s1,flat=0)=>{for(let q=0;q<n;q++){const d=V3(r()*2-1,r()*1.5-.35,r()*2-1).normalize(),sz=s0+r()*(s1-s0),pl=new THREE.PlaneGeometry(sz,sz),uv=pl.getAttribute('uv');for(let j=0;j<uv.count;j++)uv.setXY(j,tu+.01+uv.getX(j)*.48,tv+.01+uv.getY(j)*.48);
  pl.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(flat?new THREE.Euler(-1.571+(r()-.5)*flat,r()*6.28,(r()-.5)*flat,'YXZ'):new THREE.Euler(r()*3.1,r()*3.1,r()*3.1)));const rs=R*(.62+.43*Math.sqrt(r())),px=c.x+d.x*rs,py=c.y+d.y*rs*sy,pz=c.z+d.z*rs;pl.translate(px,py,pz);
  const o=V3(px-ctr.x,(py-ctr.y)*1.4+.6,pz-ctr.z).normalize(),n2=pl.getAttribute('normal');for(let j=0;j<n2.count;j++)n2.setXYZ(j,o.x,o.y,o.z);cards.push(pl)}};
 const crownAll=(rr,sy,nc,s0,s1,flat)=>{ctr=tips.reduce((a,t)=>a.add(t),V3(0,0,0)).multiplyScalar(1/tips.length);tips.forEach(c=>{const R=rr[0]+r()*(rr[1]-rr[0]);blob(c,R*.78,sy);card(c,R,sy,Math.round(nc*1.7),s0,s1,flat)})};
 const out=(az,el)=>V3(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el));
 let far;
 if(sp===0){// 樟樹: short trunk splitting into 3–4 limbs, broad rounded crown
  const top=branch(V3(0,0,0),V3((r()-.5)*.15,1,(r()-.5)*.15).normalize(),2.5,.34,.27,9);const NL=3+Math.floor(r()*2);
  for(let i=0;i<NL;i++){const az=i/NL*6.28+r()*.7,d=out(az,.85+r()*.3),e=branch(top.clone().addScaledVector(d,-.1),d,2.2+r()*.6,.22,.13,7);
   for(let f=0;f<3;f++){const fd=out(az+(f-1)*(.7+r()*.3),.45+r()*.6),fe=branch(e,fd,1.1+r()*.8,.1,.05,5);tips.push(fe)}}
  tips.push(top.clone().add(V3(0,3.4,0)));crownAll([1.25,1.6],.82,13,1.3,1.9);
  far=[[0,5.0,0,3.2,.8]]}
 else if(sp===1){// 台灣欒樹: straight trunk, ascending branches, upright oval crown with gaps
  const top=branch(V3(0,0,0),V3(0,1,0),3.2,.27,.2,8);const NB=5+Math.floor(r()*2);
  for(let i=0;i<NB;i++){const az=i/NB*6.28+r()*.5,st=V3(0,2.5+r()*.8,0),d=out(az,1.0+r()*.3),e=branch(st,d,2.6+r()*.8,.13,.07,6);
   for(const s of[-1,1]){const fe=branch(e,out(az+s*(.4+r()*.3),1.05+r()*.3),.9+r()*.8,.06,.03,5);tips.push(fe)}}
  tips.push(top.clone().add(V3(0,3.6,0)));crownAll([.95,1.25],1.05,11,1.1,1.6);
  far=[[0,5.6,0,2.5,1.25]]}
 else if(sp===2){// 小葉欖仁: one straight trunk, tiers of horizontal branches (pagoda)
  branch(V3(0,0,0),V3(0,1,0),9.2,.24,.05,8);ctr=V3(0,5.6,0);let y=2.6,tier=0;
  while(y<8.8){const n=4+(tier%2),L=3.1*(1-(y-2.6)/7.2)+.5,a0=r()*6.28;
   for(let i=0;i<n;i++){const az=a0+i/n*6.28+(r()-.5)*.4,d=out(az,(r()-.3)*.12),e=branch(V3(0,y,0),d,L,.07,.025,5);
    for(const u of[.55,1]){const c=V3(0,y,0).addScaledVector(d,L*u).add(V3(0,.12,0)),R=.62+r()*.25+(u<1?0:.1);blob(c,R*.75,.3);card(c,R,.42,11,.9,1.35,.5)}}
   y+=1.05+r()*.25;tier++}
  far=[[0,3.2,0,3.4,.22],[0,4.6,0,2.7,.22],[0,6.0,0,2.0,.22],[0,7.4,0,1.3,.24],[0,8.6,0,.7,.4]]}
 else{// 榕樹: stout buttressed trunk, low spreading limbs, dense dark dome, aerial roots
  const top=branch(V3(0,0,0),V3(0,1,0),1.9,.52,.42,10);for(let i=0;i<4;i++){const az=i*1.57+r()*.5;seg(V3(Math.cos(az)*.55,0,Math.sin(az)*.55),V3(Math.cos(az)*.18,1.1,Math.sin(az)*.18),.16,.08,6)}
  const NL=5;for(let i=0;i<NL;i++){const az=i/NL*6.28+r()*.5,d=out(az,.45+r()*.3),e=branch(top.clone().addScaledVector(d,-.2),d,2.4+r()*.5,.26,.15,7);
   for(let k2=0;k2<4;k2++){const p=top.clone().addScaledVector(d,.6+r()*1.6),L=.9+r()*1.6;seg(p,p.clone().add(V3((r()-.5)*.1,-L,(r()-.5)*.1)),.025+r()*.02,.012,4)}
   for(const s of[-1,1]){const fe=branch(e,out(az+s*(.6+r()*.3),.5+r()*.4),1+r()*.7,.11,.05,5);tips.push(fe)}tips.push(e.clone().add(V3(0,.9,0)))}
  tips.push(top.clone().add(V3(0,3.2,0)));crownAll([1.4,1.8],.72,14,1.2,1.7);
  far=[[0,4.2,0,4.0,.62]]}
 // far LOD: trunk + a few ellipsoids in the species' mid tone
 const fl=[],mid=[0,1,2].map(q=>(TONE[0][q]+TONE[1][q])*.55),ft=new THREE.CylinderGeometry(sp===3?.4:.16,sp===3?.5:.28,sp===2?9:4,5);ft.translate(0,sp===2?4.5:2,0);fl.push(paint(ft,()=>BARK));
 far.forEach(([x,y,z,R,sy])=>{const g=new THREE.IcosahedronGeometry(R,1);g.scale(1,sy,1);g.translate(x,y,z);fl.push(paint(g,(px,py,pz)=>{const k=.7+.35*Math.max(0,Math.min(1,(py-y)/(R*sy)*.5+.5));return mid.map(c=>c*k)}))});
 return{body:mergeG(body,['position','normal','color']),cards:mergeG(cards,['position','normal','uv']),far:mergeG(fl,['position','normal','color'])}}
function TS_species(t){const s=t[3];if(typeof s==='number')return((s|0)%4+4)%4;if(typeof s==='string'){const i=TS_NAMES.indexOf(s);if(i>=0)return i}
 const h=TS_rng(Math.floor(t[0]/70)*7919+Math.floor(t[1]/70)*104729)(),W=[.34,.26,.26,.14];let a=0;for(let i=0;i<4;i++){a+=W[i];if(h<a)return i}return 0}
{const SPV=[0,1,2,3].map(TS_build);seed=99;
 const bdM=new THREE.MeshLambertMaterial({vertexColors:true}),lfM=new THREE.MeshLambertMaterial({map:TS_leafTex,alphaTest:.5,side:THREE.DoubleSide,alphaToCoverage:!!QP.aa});
 if(PLATF){const k=TREES.filter(t=>!inPoly(t[0],t[1],PLATF)||t[2]===.8);TREES.length=0;TREES.push(...k)}
 if(TRANSFER){const k=TREES.filter(t=>![[0,0],[4,0],[-4,0],[0,4],[0,-4]].some(([a,b])=>inPoly(t[0]+a,t[1]+b,TRANSFER)));TREES.length=0;TREES.push(...k)}// nothing grows through the transfer centre deck
 // same rnd() draws per tree as before (scale, heading, 3× tint) so later parts see the same sequence
 const per=[[],[],[],[]];TREES.forEach(t=>{const sp=TS_species(t),h=TS_rng((t[0]*73856093^t[1]*19349663)|0);per[sp].push([t[0],t[1],t[2]*(.8+rnd()*.4),rnd()*6.28,C(0xffffff).offsetHSL((rnd()-.5)*.04,(rnd()-.5)*.1,(rnd()-.5)*.1),.88+h()*.24,.88+h()*.24])});
 const NEAR=QN==='high'?260:150,set=(t,i,m)=>{Q.setFromAxisAngle(UP,t[3]);M4.compose(V.set(t[0],0,t[1]),Q,SC.set(t[2]*t[5],t[2],t[2]*t[6]));m.setMatrixAt(i,M4)},setC=(t,i,m)=>{set(t,i,m);m.setColorAt(i,t[4])};
 SPV.forEach((v,k)=>{const L=per[k];if(!L.length)return;
  inst(v.body,bdM,L,setC,true,{r1:NEAR});if(QP.cards)inst(v.cards,lfM,L,setC,false,{r1:Math.min(NEAR,180)});inst(v.far,bdM,L,setC,false,{r0:NEAR})})}
// lamps
// road markings
const dashG=new THREE.BoxGeometry(1,.04,1),paintG=new THREE.BoxGeometry(1,.008,1);// paintG: road paint, d[6]/d[5] = paint height (bottom 0.4 cm above it)
inst(paintG,new THREE.MeshLambertMaterial({color:0xffffff}),DASH.filter(d=>d[6]),(d,i,m)=>{M4.compose(V.set(d[0],d[6]+.004,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false,{r1:QN==='high'?500:280});
inst(dashG,new THREE.MeshLambertMaterial({color:0xffffff}),DASH.filter(d=>!d[6]),(d,i,m)=>{M4.compose(V.set(d[0],.13,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4);m.setColorAt(i,d[5]?C(0xf2c230):C(0xeeeeee))},false,{r1:QN==='high'?500:280});
inst(paintG,new THREE.MeshLambertMaterial({color:0xeeeeee}),ZEBRA,(d,i,m)=>{M4.compose(V.set(d[0],(d[5]||.121)+.004,d[1]),Q.setFromAxisAngle(UP,d[4]||0),SC.set(d[2],1,d[3]));m.setMatrixAt(i,M4)},false,{r1:QN==='high'?500:280});
// parked scooters
const scG=new THREE.BoxGeometry(.6,1,1.75);scG.translate(0,.5,0);const SCC=[0xd32f2f,0x1e88e5,0xfafafa,0x212121,0x9e9e9e,0x43a047,0xfdd835,0x8e24aa];
inst(scG,new THREE.MeshLambertMaterial({color:0xffffff}),PARK,(p,i,m)=>{Q.setFromAxisAngle(UP,p[2]+(rnd()-.5)*.3);M4.compose(V.set(p[0],.15,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick(SCC)))});
const busG=new THREE.BoxGeometry(2.5,3.3,11.5);busG.translate(0,1.65,0);inst(busG,new THREE.MeshLambertMaterial({color:0xffffff}),BUS,(b,i,m)=>{Q.setFromAxisAngle(UP,b[2]);M4.compose(V.set(b[0],0,b[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4);m.setColorAt(i,C(pick([0x2e7d4f,0xf4f4f4,0x1f5fa8,0xe9a23b])))});
// white struts (tree columns)
const stG=new THREE.CylinderGeometry(1,1,1,10);
inst(stG,new THREE.MeshLambertMaterial({color:0xf6f6f4}),STRUT,(s,i,m)=>{const a=new THREE.Vector3(...s[0]),b=new THREE.Vector3(...s[1]),d=b.clone().sub(a),l=d.length();Q.setFromUnitVectors(UP,d.normalize());M4.compose(a.add(b).multiplyScalar(.5),Q,SC.set(s[2],l,s[2]));m.setMatrixAt(i,M4)});

