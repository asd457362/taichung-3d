// ---- street lamp v2: base, tapered pole, curved arm, flat LED head (arm toward +z) ----
const LAMPG=(()=>{const base=bx(.36,.5,.36,0,.25,0,0x6f777e),pole=vcol((()=>{const g=new THREE.CylinderGeometry(.075,.13,8.2,10);g.translate(0,4.35,0);return g})(),0x80888f);
 const arm=vcol(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(0,8.2,0),new THREE.Vector3(0,9.1,.4),new THREE.Vector3(0,8.95,1.9)),10,.055,6),0x80888f);
 const head=bx(.34,.12,.85,0,8.92,2.15,0x6f777e),lens=bx(.28,.02,.7,0,8.85,2.15,0xfff4d6);return mergeG([base,pole,arm,head,lens],['position','normal','color'])})();
