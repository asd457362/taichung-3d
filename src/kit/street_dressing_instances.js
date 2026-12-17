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
