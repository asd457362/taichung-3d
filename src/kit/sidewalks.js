// ---------- kit：人行道鋪面、導盲磚、石球、建物前水泥地坪 ----------
// 貼圖由 scripts/kit_roadtex.py 產生（kit_paver、kit_lot）；幾何在 roads.js（路段）和 corners.js（轉角）。
{const[pc,pn,pr,lc]=await Promise.all([ldt('kit_paver_c',true),QN==='high'?ldt('kit_paver_n'):null,QN==='high'?ldt('kit_paver_r'):null,ldt('kit_lot_c',true)]);
 if(pc){const m=MAT.side;for(const t of[pc,pn,pr])if(t)t.repeat.set(.5,.5);// side UV = 2 m, texture = 4 m
  m.map=pc;m.color.set(0xffffff);if(m.isMeshStandardMaterial){m.normalMap=pn;m.roughnessMap=pr;m.metalnessMap=null;m.metalness=0;m.roughness=pr?1:.9}m.needsUpdate=true}
 if(lc&&GROUNDM){lc.repeat.set(7000/12,7000/12);GROUNDM.material.map=lc;GROUNDM.material.needsUpdate=true}
 const far=QN==='low'?70:QN==='mid'?120:200;
 // tactile warning tiles: 3.3 × 0.6 m of 30 cm tiles with 5×5 domes
 const tt=ctex(128,128,k=>{k.fillStyle='#d9a521';k.fillRect(0,0,128,128);k.strokeStyle='#8f7124';k.lineWidth=3;k.strokeRect(0,0,128,128);for(let a=0;a<5;a++)for(let b=0;b<5;b++){const x=13+a*25.5,y=13+b*25.5;k.fillStyle='#9a7218';k.beginPath();k.arc(x+1.5,y+2,8.5,0,7);k.fill();k.fillStyle='#ecc04a';k.beginPath();k.arc(x,y,7.5,0,7);k.fill()}});
 tt.wrapS=tt.wrapT=THREE.RepeatWrapping;tt.anisotropy=ANISO;const tg=new THREE.PlaneGeometry(3.3,.6);tg.rotateX(-Math.PI/2);{const u=tg.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*11,u.getY(i)*2)}
 if(TACT.length)inst(tg,new THREE.MeshLambertMaterial({map:tt}),TACT,(p,i,m)=>{M4.compose(V.set(p[0],p[2],p[1]),Q.setFromAxisAngle(UP,p[3]),SC.set(1,1,1));m.setMatrixAt(i,M4)},false,{r1:far}).frustumCulled=false;
 // granite balls that keep cars off the corners
 const sg=mergeG([vcol(new THREE.SphereGeometry(.23,14,10).translate(0,.4,0),0xa8a39a),vcol(new THREE.CylinderGeometry(.13,.16,.05,12).translate(0,.185,0),0x8d8981)],['position','normal','color']);
 if(STONEB.length)inst(sg,new THREE.MeshLambertMaterial({vertexColors:true}),STONEB,(p,i,m)=>{M4.makeTranslation(p[0],0,p[1]);m.setMatrixAt(i,M4)},true,{r1:far}).frustumCulled=false}
