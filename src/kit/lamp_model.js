// ---- 路燈：八角錐形鍍鋅鋼桿＋彎臂＋扁平 LED 燈頭（燈臂朝 +z，發光點在 z=2.15、y=8.85） ----
const POLEC=0x9aa0a3,HWDK=0x3c4043;
// tapered pole along a list of points [x,y,z,r]
function poleRun(P,c,sides=8){const g=[];for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]],d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length(),t=new THREE.CylinderGeometry(b[3],a[3],L,sides,1,true);t.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()));t.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);g.push(vcol(t,c))}return g}
const poleBase=(c=POLEC)=>[bx(.46,.05,.46,0,.185,0,0x8b9092),...[[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]].map(([x,z])=>bx(.05,.07,.05,x,.235,z,HWDK)),bx(.13,.34,.03,0,.95,-.118,0x7d8386)];
const LAMPG=(()=>{const arm=[];for(let i=0;i<=5;i++){const t=i/5,u=1-t;arm.push([0,u*u*8+2*u*t*9.05+t*t*8.98,2*u*t*.35+t*t*1.72,.062-.018*t])}
 const hd=new THREE.CylinderGeometry(.5,.5,1,12);hd.scale(.34,.085,.88);hd.translate(0,8.95,2.12);const fin=[];for(let i=-2;i<=2;i++)fin.push(bx(.2,.03,.015,0,9.0,1.95+i*.05,0x6f7679));
 return mergeG([...poleBase(),...poleRun([[0,.16,0,.13],[0,2.6,0,.115],[0,8,0,.07]],POLEC,8),...poleRun(arm,POLEC,7),vcol(hd,0xaab0b3),...fin,bx(.09,.1,.24,0,8.97,1.68,POLEC),bx(.1,.14,.015,0,1.75,-.128,0x1d5fa8),bx(.24,.17,.24,0,.62,0,0xe0b020).scale(.98,1,.98)],['position','normal','color'])})();
const LAMPLENS=(()=>{const g=new THREE.PlaneGeometry(.26,.6);g.rotateX(Math.PI/2);g.translate(0,8.9,2.16);return g})();
