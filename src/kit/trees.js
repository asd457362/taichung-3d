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

