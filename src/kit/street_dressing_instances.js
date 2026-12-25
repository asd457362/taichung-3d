// ---- street dressing instances (zones/station.js) ----
{const lm=new THREE.MeshLambertMaterial({vertexColors:true}),pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.15});
 const put=(geo,mat,list,f,shadow=true)=>{if(!list.length)return;const m=new THREE.InstancedMesh(geo,mat,list.length);list.forEach((p,i)=>{f(p);m.setMatrixAt(i,M4)});m.castShadow=shadow;m.receiveShadow=true;S.add(m);return m};
 const at=(x,z,ry=0,sx=1,sy=1,sz=1)=>M4.compose(V.set(x,0,z),Q.setFromAxisAngle(UP,ry),SC.set(sx,sy,sz));
 const cyl=(r0,r1,h,y,c,n=10)=>{const g=new THREE.CylinderGeometry(r0,r1,h,n);g.translate(0,y,0);return vcol(g,c)};
 // 近處的模型在 kit/props.js，這裡只留遠處的簡單版
 const K=['position','normal','color'],// 地面高度等全部蓋好再查一次（人行道比馬路高）
  yaw=(p,i,m)=>{at(p[0],p[1],p[2]||0);if(LOAD.done&&p.y===undefined)p.y=surfaceY(p[0],p[1]);M4.elements[13]=p[3]||p.y||0;m.setMatrixAt(i,M4)},r1=QN==='high'?300:QN==='mid'?200:130;
 inst2(PROP.bollard,()=>mergeG([cyl(.1,.12,.9,.45,0x3a3f43,7),cyl(.105,.105,.08,.72,0xe8e8e8,7)],K),pm,ZB.bollard,(p,i,m)=>{at(p[0],p[1]);m.setMatrixAt(i,M4)},false,r1);
 inst2(PROP.bench,()=>mergeG([bx(1.76,.04,.46,0,.447,0,0x9c6b3f),bx(1.76,.32,.04,0,.67,-.26,0x9c6b3f),bx(.05,.44,.42,-.72,.22,0,0x2f3437),bx(.05,.44,.42,.72,.22,0,0x2f3437)],K),pm,ZB.bench,yaw,true,r1);
 // 公園裡沒有靠背的長椅（zones/west 的 parkBench）
 inst2(()=>PROP.bench(false),()=>mergeG([bx(1.76,.04,.46,0,.447,0,0x9c6b3f),...[-.72,0,.72].map(x=>bx(.05,.44,.4,x,.22,0,0x2f3437))],K),pm,PBENCH,yaw,false,QN==='high'?160:QN==='mid'?110:70);
 inst2(PROP.planter,()=>mergeG([bx(2.4,.57,1.2,0,.285,0,0xb9b4aa),bx(2.1,.04,.9,0,.57,0,0x4a3a2c)],K),pm,ZB.planter,yaw,true,r1);
 // 花台裡的灌木：和分隔島同一套葉片
 if(ZB.planter.length&&BUSHY){const L=ZB.planter.flatMap(p=>[-.68,0,.68].map(o=>[p[0]+Math.cos(p[2]||0)*o,p[1]-Math.sin(p[2]||0)*o,p[2]||0,kh(p[0]+o,p[1])])),c=new THREE.Color();inst(BUSHY.bush(911,QN==='low'?14:34,.4,.62,true),BUSHY.leafM,L,(p,i,m)=>{M4.compose(V.set(p[0],.5,p[1]),Q.setFromAxisAngle(UP,p[2]+p[3]*3),SC.set(.86+p[3]*.12,.42+p[3]*.16,.86));m.setMatrixAt(i,M4);m.setColorAt(i,c.copy(BUSHY.TINT[Math.floor(p[3]*4)%4]).multiplyScalar(.95))},false,{r1}).frustumCulled=false}
 inst2(PROP.pit,()=>mergeG([cyl(1.42,1.42,.43,.215,0xa9a49b,20),cyl(1.0,1.0,.02,.435,0x5a4632,14)],K),pm,ZB.pit,(p,i,m)=>{at(p[0],p[1]);m.setMatrixAt(i,M4)},true,r1);
 inst2(PROP.dock,()=>mergeG([bx(.1,.8,.09,0,.4,0,0xc9cdcf),bx(.15,.12,.19,0,.82,0,0xeceae2)],K),pm,ZB.dock,yaw,false,r1);
 const wh=z=>{const g=new THREE.TorusGeometry(.31,.025,3,12);g.rotateY(Math.PI/2);g.translate(0,.33,z);return vcol(g,0x1b1b1b)},FW=0xf0ede1,FY=0xdba21f;
 inst2(PROP.bike,()=>mergeG([wh(-.53),wh(.55),bx(.06,.06,.62,0,.42,.1,FW),bx(.05,.5,.05,0,.6,-.2,FW),bx(.05,.6,.05,0,.7,.42,FW),bx(.12,.05,.26,0,.88,-.27,0x1c1e20),bx(.58,.03,.04,0,1.04,.24,0x333333),bx(.3,.24,.24,0,.84,.6,0x3a3e41),bx(.07,.03,.5,0,.69,-.53,FY),bx(.07,.03,.4,0,.69,.55,FY)],K),pm,ZB.bike,yaw,false,r1);
 {const ac=ACU.slice(0,40),tank=WTANK.slice(0,40);window.__obj=()=>({...ZB,bench:PBENCH,ac,tank,shelterE:ZB.shelter,shelter:__stops.shelters,hydrant:__stops.hydrants})}// test hook: where one of each stands
 // 東區候車亭：骨架、玻璃；站牌和路線牌在 street_dressing.js
 {const gl=new THREE.MeshStandardMaterial({color:0xbfd8e4,metalness:.1,roughness:.08,transparent:true,opacity:.28,depthWrite:false,side:THREE.DoubleSide});
  inst2(PROP.shelterE,()=>mergeG([bx(6.6,.14,.1,0,2.68,.95,0x6c7378),bx(6.6,.14,.1,0,2.68,-1.25,0x6c7378),bx(.12,2.6,.12,-3.1,1.3,-1.2,0x6c7378),bx(.12,2.6,.12,0,1.3,-1.2,0x6c7378),bx(.12,2.6,.12,3.1,1.3,-1.2,0x6c7378),bx(3.6,.06,.4,-.6,.46,-.9,0x9c6b3f)],K),pm,ZB.shelter,yaw,true,r1);
  if(ZB.shelter.length)inst(mergeG([new THREE.BoxGeometry(6.4,.02,2.14).translate(0,2.775,-.15),new THREE.PlaneGeometry(6.1,2.05).translate(0,1.255,-1.215)],['position','normal']),gl,ZB.shelter,yaw,false,{r1}).frustumCulled=false}
 // 島式月台: raised granite islands with yellow safety edges
 put(mergeG([bx(1,.18,1,0,.09,0,0xc4c0b8),bx(.06,.005,1,-.44,.182,0,0xf2c230),bx(.06,.005,1,.44,.182,0,0xf2c230)],['position','normal','color']),pm,ZB.island,p=>at(p[0],p[1],p[2],p[3],1,p[4]));
 // buses standing at the bays: parkPool in kit/vehicles_build.js
}
