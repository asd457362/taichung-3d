// ---------- 站前廣場：paving mesh, kerbs, stone benches and the public art 旅行男孩 (rainbow ring figure pulling a train of ring boats) ----------
{const tx=n=>{const t=new THREE.TextureLoader().load('tex/'+n+'.jpg');t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=ANISO;return t},P0=QN==='low';
 // polygons → one flat mesh, world uv (slabs 0.6 x 0.3 m, two joints per tone so neighbouring bands never line up)
 const sheet=(list,y)=>{const p=[],n=[],u=[],c=[];for(const[poly,col]of list){const v=poly.map(q=>new THREE.Vector2(q[0],q[1]));for(const t of THREE.ShapeUtils.triangulateShape(v,[])){let[a,b,d]=t.map(i=>poly[i]);const s=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);if(Math.abs(s)<1e-6)continue;if(s>0)[b,d]=[d,b];for(const q of[a,b,d]){p.push(q[0],y,q[1]);n.push(0,1,0);u.push(q[0]/2.4,-q[1]/2.4);c.push(col.r,col.g,col.b)}}}
  const g=new THREE.BufferGeometry();for(const[k,a,m]of[['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,m));return g};
 const mk=o=>{const m=new THREE.MeshStandardMaterial({map:tx('tc_pave_c'),...(P0?{}:{normalMap:tx('tc_pave_n')}),vertexColors:true,roughness:.82,...o});m.color.setScalar(.97);return m};
 const base=new THREE.Mesh(sheet([[PLZ.base,C(0xe2dfd8)]],.09),mk({}));base.receiveShadow=true;S.add(base);
 // the inlays lie in the same plane: drawn after the base, in list order, without writing depth, so they cannot flicker against each other
 const inlay=new THREE.Mesh(sheet(PLZ.layers,.094),mk({depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-6}));inlay.receiveShadow=true;inlay.renderOrder=1;S.add(inlay);
 // kerbs and benches
 const parts=[],bar=(a,b,y,w)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)return;const g=new THREE.BoxGeometry(l+w*.8,y,w);g.rotateY(-Math.atan2(b[1]-a[1],b[0]-a[0]));g.translate((a[0]+b[0])/2,y/2+.02,(a[1]+b[1])/2);parts.push(g)};
 plazaKerb.forEach(([a,b,y])=>bar(a,b,y,.22));
 for(const x of[-36,-28,-11,-5,8.5,13.5]){for(const d of[-.85,.85]){const g=new THREE.BoxGeometry(.3,.36,.42);g.translate(x+d,.26,-37.6);parts.push(g)}const g=new THREE.BoxGeometry(2.4,.12,.5);g.translate(x,.49,-37.6);parts.push(g);col(x-1.2,x+1.2,-37.85,-37.35,0,.55)}
 const kb=new THREE.Mesh(mergeG(parts,['position','normal','uv']),new THREE.MeshStandardMaterial({color:0xb9b7b0,roughness:.85}));kb.castShadow=!P0;kb.receiveShadow=true;S.add(kb);

 // 旅行男孩, 8.5 m, stacked glossy rings. Position and heading read off photos taken from the plaza (new station stair behind the figure, old station beside the train)
 const X=39,Z=-26.5,tk=P0?5:QN==='mid'?7:10,ts=P0?14:QN==='mid'?22:32,L=[];
 const PAL={o:0xf0741f,y:0xf3b13a,r:0xd8321f,g:0x3d9a35,G:0x1f6b34,t:0x2fc0b4,b:0x1c4fc0,B:0x15307a,p:0x7a3a9c,m:0xb04a9a,w:0xe9e8e2,s:0x9a9c9e,k:0x15161a,l:0x9ac63a};
 const paint=(g,k)=>{const n=g.getAttribute('position').count,c=C(PAL[k]),a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));L.push(g);return g};
 // rings from y0 up: string of colour keys, radius as a function of 0..1, tube radius r
 const stack=(x,z,y0,keys,rad,r,ox=()=>0)=>[...keys].forEach((k,i)=>{const f=keys.length>1?i/(keys.length-1):0,g=new THREE.TorusGeometry(Math.max(.05,rad(f)-r),r,tk,ts);g.rotateX(Math.PI/2);g.translate(x+ox(f),y0+r+i*r*1.86,z);paint(g,k)});
 const rod=(a,b,r,k)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),g=new THREE.CylinderGeometry(r,r,A.distanceTo(B),8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);paint(g,k)};
 for(const e of[-1,1]){stack(X,Z+e*.55,.1,'kswgtboyrgbtpowswswsww',f=>f<.12?.56:.47+.03*f,.09);stack(X,Z+e*1.12,2.75,'pmpmBtgoyorotgb',f=>f<.3?.33:.25+.03*f,.085)}
 stack(X,Z,3.75,'wsBpbtgGtbBtGbp',f=>.72+.16*Math.sin(f*2.6),.09);stack(X,Z,6.15,'ow',()=>.34,.08);
 stack(X,Z,6.36,'royoyoroyoyoroy',f=>.4+.86*Math.sin(Math.min(1,.12+f*.8)*Math.PI*.62)*(f>.78?1-(f-.78)*1.1:1),.085);
 {const y=8.55;stack(X,Z,y-.34,'gGglgl',f=>1.12*Math.sqrt(1-f*f*.86),.08);const br=new THREE.CylinderGeometry(.95,.95,.1,24);br.scale(1.05,1,1);br.translate(X+.95,y-.26,Z);paint(br,'g');const rim=new THREE.TorusGeometry(.94,.07,6,24);rim.rotateX(Math.PI/2);rim.scale(1.05,1,1);rim.translate(X+.95,y-.26,Z);paint(rim,'l')}
 rod([X,3.8,Z],[X,8.2,Z],.16,'k');
 // the train: long flat hulls of rounded-rectangle rings, a tub at the tail of each, black twin wheels
 class Stad extends THREE.Curve{constructor(x,y,z,hl,hw){super();Object.assign(this,{x,y,z,hl,hw})}getPoint(t,o=new THREE.Vector3()){const{hl,hw}=this,s=hl-hw,P=4*s+2*Math.PI*hw;let d=(t%1)*P;const q=(a,b)=>o.set(this.x+a,this.y,this.z+b);if(d<2*s)return q(-s+d,-hw);d-=2*s;if(d<Math.PI*hw){const a=d/hw-Math.PI/2;return q(s+Math.cos(a)*hw,Math.sin(a)*hw)}d-=Math.PI*hw;if(d<2*s)return q(s-d,hw);d-=2*s;const a=d/hw+Math.PI/2;return q(-s+Math.cos(a)*hw,Math.sin(a)*hw)}}
 const oval=(x,y,hl,hw,r,k)=>paint(new THREE.TubeGeometry(new Stad(x,y,Z,hl,hw),P0?18:36,r,tk,true),k);
 const cars=[[X-4.2,1.45,.72],[X-7.75,1.65,.82],[X-11.8,2.0,.95]];
 cars.forEach(([x,hl,hw],i)=>{const r=.095,y0=.52;'bBt'.split('').forEach((k,j)=>oval(x,y0+j*r*1.85,hl,hw,r,k));const dk=new THREE.BoxGeometry(2*hl-.5,.08,2*hw-.1);dk.translate(x,y0+.38,Z);paint(dk,'t');
  // tub at the tail, low bow at the front
  'gtgtor'.split('').forEach((k,j)=>oval(x-hl*.5,y0+.55+j*r*1.85,hl*.5,hw,r,k));'gb'.split('').forEach((k,j)=>oval(x+hl*.66,y0+.55+j*r*1.85,Math.max(hl*.34,hw*.8+.02),hw*.8,r,k));
  for(let a=0;a<4;a++)for(const e of[-1,1]){const g=new THREE.TorusGeometry(.17,.085,6,P0?10:16);g.translate(x-hl*.72+a*hl*.48,.36,Z+e*hw*.72);paint(g,'k')}
  if(i)rod([x+hl,.62,Z],[cars[i-1][0]-cars[i-1][1],.62,Z],.05,'k');col(x-hl-.05,x+hl+.05,Z-hw-.08,Z+hw+.08,0,1.7)});
 // orange chain from the right hand down to the first car
 {const a=new THREE.Vector3(X-.15,2.85,Z+1.05),b=new THREE.Vector3(X-2.75,.85,Z+.1),N=14;for(let i=0;i<N;i++){const t=(i+.5)/N,p=a.clone().lerp(b,t);p.y-=Math.sin(t*Math.PI)*.45;const g=new THREE.TorusGeometry(.12,.035,5,P0?8:12);g.scale(1.5,1,1);if(i%2)g.rotateX(Math.PI/2);g.rotateZ(.62-.5*(t-.5)*2*-1);g.translate(p.x,p.y,p.z);paint(g,'o')}}
 col(X-.55,X+.55,Z-1.45,Z+1.45,0,8.5);
 const g=mergeG(L,['position','normal','color']),boy=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:0}));boy.castShadow=boy.receiveShadow=true;S.add(boy);
 LAMPS.push([-31,-61.3,0],[-9,-61.3,0],[11,-51,0],[29,-43.2,0]);
}
