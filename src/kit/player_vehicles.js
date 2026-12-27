// ---------- kit：玩家的機車和汽車 ----------
// 每台車是一個 Group：車頭朝 -z（和主角一樣），輪子、龍頭、方向盤是分開的物件。
// PV[kind].pose(v)：v = {st 轉向角, lean 傾斜, roll 輪子累計角度}；PV[kind].seat(v) 讓主角坐好。
const PV=(()=>{const mk=(geo,mat)=>{const m=new THREE.Mesh(geo,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;return m};
 const sm=VEH.material(),cm=VEH.material('cut'),gm=VEH.material('glass'),wm=VEH.material();sm.color.set(0xb3201f);cm.color.set(0x10264a);gm.color.copy(cm.color);for(const m of[sm,cm])m.roughness=.2;
 // soft contact shadow; also the only shadow at mid/low, where the shadow map is redrawn too rarely for something that moves with the camera
 const blobT=ctex(128,128,k=>{const g=k.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.45,'rgba(0,0,0,.75)');g.addColorStop(.75,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=g;k.fillRect(0,0,128,128)});
 const blob=(w,l,o)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:blobT,transparent:true,opacity:o,depthWrite:false,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.y=.03;m.renderOrder=2;return m};
 // headlamp pool on the road after dark
 const beamT=ctex(128,256,k=>{const g=k.createRadialGradient(64,200,4,64,150,120);g.addColorStop(0,'rgba(255,240,205,.9)');g.addColorStop(.35,'rgba(255,236,198,.42)');g.addColorStop(1,'rgba(255,230,190,0)');k.fillStyle=g;k.fillRect(0,0,128,256);k.globalCompositeOperation='destination-in';for(const[x1,y1]of[[128,0],[0,256]]){const e=k.createLinearGradient(0,0,x1,y1);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(.3,'#000');e.addColorStop(x1?.7:.86,'#000');e.addColorStop(1,'rgba(0,0,0,0)');k.fillStyle=e;k.fillRect(0,0,128,256)}});
 const beam=(w,l,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,l).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:beamT,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}));m.position.set(0,.04,z-l/2);m.renderOrder=3;m.visible=false;return m};
 const v3=HERO.v3;
 // --- scooter
 const H=VEH.HEADSET,sg=new THREE.Group(),lean=new THREE.Group(),flip=new THREE.Group(),steer=new THREE.Group(),sgeo=['body','steer','wheel'].map(VEH.myScooter);flip.rotation.y=Math.PI;
 const ax=v3(0,Math.cos(H.tilt),Math.sin(H.tilt)),sw=[mk(sgeo[2],sm),mk(sgeo[2],sm)],body=mk(sgeo[0],sm),bars=mk(sgeo[1],sm);
 steer.position.set(0,H.y,H.z);bars.position.set(0,-H.y,-H.z);sw[0].position.set(0,H.front[0]-H.y+.01,H.front[1]-H.z);sw[1].position.set(0,H.rear[0],H.rear[1]);steer.add(bars,sw[0]);flip.add(body,sw[1],steer);lean.add(flip);sg.add(lean,blob(1.1,2.5,.75));const sb=beam(3.4,11,-.6);sg.add(sb);
 // --- car: one of CARLIST (models of the last two: kit/garage_cars.js), swapped inside the same group
 const WT=.42,cg=new THREE.Group(),MODEL={};let M=null;
 const carModel=id=>{if(MODEL[id])return MODEL[id];let d,mats;
  if(id==='sedan'){const o=VEH.SPEC.sedan;d={body:VEH.car('sedan',0,'body'),cab:VEH.cabin('sedan'),wheel:[-1,1].map(s=>VEH.carWheel('sedan',s)),L:2.7,rear:1.34,hw:.89,hl:2.31,r:o.c.r,AX:o.c.ax,wx:o.hw-.125,WC:[.37,.88,.3],dy:0,dz:0};mats=[cm,gm,wm]}
  else{d=GCARS[id]();mats=['cut','glass2',''].map(k=>VEH.material(k,d.tex));mats[0].roughness=.2}
  const flip=new THREE.Group(),bodyG=new THREE.Group(),shell=mk(d.body,mats[0]),glass=mk(d.body,mats[1]),cab=mk(d.cab,mats[2]),sWheel=mk(wheelGeo,wm),sc=new THREE.Group(),cw=[];glass.castShadow=false;glass.renderOrder=4;flip.rotation.y=Math.PI;
  sc.position.set(...d.WC);sc.rotation.x=WT;sc.add(sWheel);bodyG.add(shell,cab,sc,glass);flip.add(bodyG);
  for(const z of d.AX)for(const s of[-1,1]){const p=new THREE.Group(),w=mk(d.wheel[s<0?0:1],mats[2]);p.position.set(s*d.wx,d.r,z);p.add(w);flip.add(p);cw.push([p,w,z>0])}
  return MODEL[id]={...d,id,flip,bodyG,glass,sWheel,cw,mats}};
 const wheelGeo=VEH.steeringWheel(),cBlob=blob(1,1,.85),cb=beam(6.5,19,0);cg.add(cBlob,cb);
 {const m=mk(VEH.openHelmet(),VEH.material());m.material.color.set(0xeeeeea);m.rotation.y=Math.PI;m.position.set(0,1.672,-.052);HERO.hat.add(m);HERO.load.then(()=>{if(HERO.kid){m.position.set(0,.826,-.004);m.scale.setScalar(1.03)}})}
 // a cushion lifts the small driver up to the wheel
 const cushion=new THREE.Mesh(new RoundedBoxGeometry(.36,.2,.34,2,.05),new THREE.MeshStandardMaterial({color:0x3a4048,roughness:.9}));cushion.visible=false;HERO.g.add(cushion);
 S.add(sg,cg);sg.visible=cg.visible=false;
 // real shadows only while the shadow map is redrawn every frame (high, full tier); otherwise they would trail behind as ghosts
 let cs=null,csH=null;const live=()=>QN==='high'&&!(QP.shEvery>.1),cast=()=>{const c=live();if(c===cs&&csH===HERO.mesh)return;cs=c;csH=HERO.mesh;[sg,cg,HERO.g].forEach(g=>g.traverse(o=>{if(o.isMesh&&!o.material.transparent)o.castShadow=c}));hb.material.opacity=c?.35:.6};
 const hb=blob(.95,.95,.6);HERO.g.add(hb);HERO.load.then(()=>{if(HERO.kid)hb.scale.setScalar(.74)});
 const flipV=p=>[-p[0],p[1],-p[2]],_o=v3();
 // hand target: a grip point g and a finger direction; the wrist sits behind the fingers' base
 const grip=(g,f,k,s)=>{f=f.normalize();return{p:g.clone().addScaledVector(f,-.088).add(_o.set(0,.022,0)),f,k}};
 const lights=()=>{const l=TOD==='day'?0:TOD==='dusk'?1.2:2.2;for(const m of[sm,cm,gm,wm,...M.mats])m.userData.lit.value=l;wm.userData.win.value=M.mats[2].userData.win.value=TOD==='night'?.3:0;sb.visible=cb.visible=TOD!=='day';sb.material.opacity=cb.material.opacity=TOD==='night'?.34:.14};
 const out={lights,cast,cushion,blob:hb,
  scooter:{g:sg,L:1.36,rear:.66,hw:.3,hl:.95,name:'機車',
   pose(v){lean.rotation.z=v.lean||0;steer.quaternion.setFromAxisAngle(ax,v.st);sw[0].rotation.x=v.roll/H.r;sw[1].rotation.x=v.roll/H.r},
   seat(v){const st=v.st,q=new THREE.Quaternion().setFromAxisAngle(ax,st),h=s=>{const g=v3(s*.34,1.112-H.y,.36-H.z).applyQuaternion(q).add(v3(0,H.y,H.z));return v3(-g.x,g.y,-g.z)};
    const stop=v.v<.6?1:0;v.ft=(v.ft||0)+(stop-(v.ft||0))*.15;const f=v.ft;
    const at=HERO.kid?{hip:[0,.895,-.035],lean:.2,curve:-.03,knee:.5,splay:.1,feet:[[-.1-f*.05,.525-f*.02,-.17],[.1,.525,-.17]],toe:-.1,nod:-.06}
     :{hip:[0,.985,.27],lean:.2,curve:-.05,knee:.32,splay:.1,feet:[[-.16-f*.2,.5-f*.41,-.17+f*.17],[.16,.5,-.17]],toe:0,nod:-.02};
    cushion.visible=false;HERO.sit({...at,look:st*.5,pole:s=>v3(s*.75,-1,.35),
     hands:[-1,1].map(s=>grip(h(-s),v3(s*-.12+Math.sin(st)*-.6,-.3,-1),v3(-s,.05,0)))});HERO.g.rotation.z=v.lean||0;HERO.hat.visible=true}},
  car:{g:cg,L:2.7,rear:1.34,hw:.89,hl:2.31,name:'汽車',
   pose(v){for(const[p,w,f]of M.cw){if(f)p.rotation.y=v.st;w.rotation.x=v.roll/M.r}M.bodyG.rotation.set(v.pitch||0,0,v.lean||0);M.sWheel.rotation.z=-v.st*4.2},
   seat(v){const{WC,dy,dz}=M,a=Math.max(-1.5,Math.min(1.5,v.st*4.2)),up=v3(0,Math.cos(WT),Math.sin(WT));
    const hy=WC[1]-.15,hz=-WC[2]+.235;cushion.visible=HERO.kid;cushion.position.set(-WC[0],hy-.15,hz+.02);
    const at=HERO.kid?{hip:[-WC[0],hy,hz],lean:-.04,curve:.0,tilt:.04,knee:.3,splay:.2,feet:[[-WC[0]-.08,hy-.2,hz-.27],[-WC[0]+.08,hy-.2,hz-.28]],toe:.3,nod:.02}
     :{hip:[-WC[0],.555+dy,.19-dz],lean:-.2,curve:.02,tilt:.1,knee:.3,splay:.2,feet:[[-WC[0]-.12,.42+dy,-.5-dz],[-WC[0]+.12,.42+dy,-.56-dz]],toe:.75,nod:.06};
    HERO.sit({...at,look:v.st*.5,grip:1.2,grip2:1.3,pole:s=>v3(s*.7,-1,.15),
     hands:[-1,1].map(s=>{// s: hero's left / right hand; on the rim at nine and three o'clock, turned by a
      const c=Math.cos(a)*.18*s,d=Math.sin(a)*.18*s,g=v3(-WC[0]+c,WC[1]+up.y*d,-WC[2]-up.z*d);return grip(g,v3(-s*.45,.25,-1),v3(0,1,-.2))})})}}};
 // which car the player has. The choice is kept for the next visit
 const L=out.list=[
  {id:'sedan',name:'轎車',sub:'四門轎車・五人座',colors:[['深藍',0x10264a],['白',0xe9ebeb],['銀',0xa9adb0],['黑',0x0c0d0e],['紅',0x8c1414]],cam:7.4,look:1.15,drive:{}},
  {id:'tourneo',name:'福特旅行家',sub:'Ford Tourneo Custom・八人座',colors:[['星燄藍',0x173f70],['曜石灰',0x3b3e41],['星燦銀',0xa9adae],['瑪瑙黑',0x0b0c0d],['極地白',0xe9ebeb]],cam:9,look:1.5,drive:{max:15.5,fast:20.5,acc:4.2,brk:10}},
  {id:'hs',name:'MG HS',sub:'中型休旅・五人座',colors:[['紅',0x9c1218],['白',0xe9ebeb],['黑',0x0b0c0d],['灰',0x55555a]],cam:7.8,look:1.3,drive:{max:17.2,fast:23,acc:5.4}}];
 const key='tc3dCar',saved=(QSTORE.get(key)||'').split('_'),clr={};L.forEach(c=>clr[c.id]=0);
 out.pick=(id,ci,keep)=>{const c=L.find(c=>c.id===id)||L[0];clr[c.id]=c.colors[ci]?ci:clr[c.id];M=carModel(c.id);for(const m of Object.values(MODEL))if(m!==M)cg.remove(m.flip);cg.add(M.flip);for(const m of[M.mats[0],M.mats[1]])m.color.set(c.colors[clr[c.id]][1]);
  Object.assign(out.car,{L:M.L,rear:M.rear,hw:M.hw,hl:M.hl,name:c.name,id:c.id,cam:c.cam,look:c.look,drive:c.drive});cBlob.scale.set(M.hw*3.03,1,M.hl*2.47);cb.position.z=.1-M.hl-9.5;cs=null;if(keep)QSTORE.set(key,c.id+'_'+clr[c.id]);return c};
 out.color=id=>clr[id];
 // models that are not in use give their memory back
 out.free=()=>{for(const id in MODEL){const m=MODEL[id];if(m===M||id==='sedan')continue;for(const g of[m.body,m.cab,...m.wheel])g.dispose();for(const t of m.mats)t.dispose();m.tex.dispose();delete MODEL[id]}};
 out.pick(saved[0],+saved[1]||0);return out})();
