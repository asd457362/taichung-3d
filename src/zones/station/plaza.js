beginXF({tx:10,tz:7.5,ox:0,oz:0,c:1,s:0,k:1});
// ---------- station plaza (站前廣場) ----------
flat(-75,48,-50,-19.4,.06,'plaza2');
for(const[x0,x1,z0,z1]of[[-70,-46,-46,-43],[-40,-20,-34,-31.5],[22,44,-46,-43],[0,18,-30,-27.5]])box(x0,x1,0,.25,z0,z1,WHITE,{s:'plain',t:'grass'});
{const red=new THREE.Mesh(new THREE.CircleGeometry(20,40,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0xb5553e}));red.rotation.x=-Math.PI/2;red.position.set(-58,.08,-50);red.receiveShadow=true;S.add(red);
 const gr2=new THREE.Mesh(new THREE.RingGeometry(20,23,40,1,Math.PI*1.02,Math.PI*.46),new THREE.MeshLambertMaterial({color:0x6f8f4f}));gr2.rotation.x=-Math.PI/2;gr2.position.set(-58,.09,-50);S.add(gr2)}
endXF();
function track(z,x0,x1,y){box(x0,x1,y,y+.25,z-1.6,z+1.6,C(0x77716a),'plain');for(const o of[-.72,.72])box(x0,x1,y+.25,y+.42,z+o-.05,z+o+.05,C(0x9aa0a6),'plain')}
