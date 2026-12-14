import * as T from 'three'
export function build(scene){
let seed=77
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const blocks=[],batches=new Map(),cube=new T.BoxGeometry(),rod=new T.CylinderGeometry(1,1,1,12),ball=new T.DodecahedronGeometry(1,0)
const cream=0xffebc8,iron=0x32484c,glass=0x243743,white=0xe7eced,roof=0x424b58
function pattern(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'))
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t
}
function masonry(n,m,colors,base,shift){
 return pattern(1024,1024,c=>{
 c.fillStyle=base;c.fillRect(0,0,1024,1024)
 for(let j=0;j<m;j++)for(let i=-1;i<n;i++){
 c.fillStyle=colors[Math.floor(rand()*colors.length)]
 c.fillRect((i+j%2*shift)*1024/n+1,j*1024/m+1,1024/n-2,1024/m-2)}
 for(let i=0;i<90000;i++){c.fillStyle=rand()<.5?'#ffffff18':'#24171814';c.fillRect(rand()*1024,rand()*1024,2,2)}
 })
}
const brick=masonry(16,40,['#a4432c','#ba5436','#9b3929','#b74b30','#ad432b'],'#dec1aa',.5)
const stone=masonry(8,12,['#d1c5b6','#cec3b5','#d8cdbe','#c6bdb1','#d4cabe'],'#928579',0)
function put(g,color,x,y,z,w,h,d,a=0,b=0,q=null){
 let key=g.uuid+(color.isTexture?color.uuid:'')
 if(!batches.has(key))batches.set(key,{g,map:color.isTexture?color:null,items:[]})
 const mat=new T.Matrix4().compose(new T.Vector3(x,y,z),q||new T.Quaternion().setFromEuler(new T.Euler(a,0,b)),new T.Vector3(w,h,d))
 batches.get(key).items.push([mat,new T.Color(color.isTexture?0xffffff:color)])
}
const box=(...args)=>put(cube,...args),pole=(c,x,y,z,r,h)=>put(rod,c,x,y,z,r,h,r)
function beam(c,x,y,z,X,Y,Z,r){
 const v=new T.Vector3(X-x,Y-y,Z-z)
 put(rod,c,(x+X)/2,(y+Y)/2,(z+Z)/2,r,v.length(),r,0,0,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
}
function sign(x,y,z,w,h,draw){
 let map=pattern(768,Math.round(768*h/w),draw)
 let mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
 mesh.position.set(x,y,z);scene.add(mesh)
}
function label(x,y,z,w,h,text,bg,fg){
 sign(x,y,z,w,h,c=>{let H=c.canvas.height;c.fillStyle=bg;c.fillRect(0,0,768,H);c.fillStyle=fg;c.font='bold '+H*.68+'px sans-serif';c.textAlign='center';c.fillText(text,384,H*.75,730)})
}
function obstacle(x,z,w,d){blocks.push([x-w/2-.32,x+w/2+.32,z-d/2-.32,z+d/2+.32])}
stone.repeat.set(31,20)
box(stone,0,-.11,0,200,.2,160)
for(let i=-10;i<=10;i++){
 box(0x978f84,i*6,0,0,.19,.01,130)
 box(0x978f84,0,0,i*6,150,.01,.19)
}
for(let i=0;i<3;i++)box(0xe7ac48,-31+i*.13,.02,0,.09,.04,85)
box(0x4e525a,0,.01,50,200,.04,16)
for(let i=-20;i<=20;i++)box(white,i*5,.04,50,2,.02,.13)
for(let i=-4;i<=4;i++)box(white,i,.05,50,.48,.02,15)
// Historic station
obstacle(0,-6,55,12)
for(let x=-25;x<=25;x+=5)box(brick,x,4,-6,5,8,12)
function trim(x,y,z,w,d){
 for(let [dy,h,e] of [[0,.22,0],[.19,.09,.14],[-.2,.1,-.06]])box(cream,x,y+dy,z,w+e,h,d+e)
}
for(let s of [-1,1]){
 box(roof,0,9.42,-6+s*3.1,56,.31,7.1,s*.47)
 for(let i=-27;i<=27;i++)box(0x60656a,i,9.59,-6+s*3.1,.055,.08,7.1,s*.47)
}
trim(0,8,-6,56,12.8)
trim(0,7.35,0,55,.28);trim(0,4.15,0,55,.5)
function arch(x,y,z,r,c,t){
 for(let i=0;i<16;i++){
 const a=(i+.5)*Math.PI/16
 box(c,x+r*Math.cos(a),y+r*Math.sin(a),z,t,r*.21,.19,0,a)
 }
 box(cream,x,y+r,z+.05,.22,.4,.23)
}
function windowAt(x,y,h,r,z){
 box(glass,x,y+h/2,z,2*r,h,.13)
 for(let i=-1;i<=1;i++)box(iron,x+i*r*.52,y+h/2,z+.095,.06,h,.08)
 for(let i=1;i<4;i++)box(iron,x,y+h*i/4,z+.1,r*2,.045,.05)
 box(cream,x,y,z,2*r+.34,.15,.42)
 for(let s of [-1,1])box(cream,x+s*(r+.06),y+h/2,z,.12,h,.24)
 arch(x,y+h-.56*r,z+.12,r*1.19,cream,.19)
}
for(let s of [-1,1])for(let i=0;i<8;i++){
 let x=s*(6.4+i*2.76)
 windowAt(x,4.85,1.62,.54,.05)
 windowAt(x,.12,3.23,.94,.05)
 box(brick,x+s*1.31,4,.15,.46,8,.45)
 trim(x+s*1.31,7.63,.17,.66,.59)
}
for(let x of [-3,0,3]){box(brick,x,6.24,-2,3,12.48,6);windowAt(x,0,3.7,1,1.06)}
obstacle(0,.5,9,1)
for(let i=0;i<26;i++)box(brick,0,12.46+i*.108,-2,9-i*.34,.12,6)
for(let s of [-1,1]){
 for(let x of [2.95,4.24]){
 box(brick,s*x,8.4,1.19,.87,8,.65)
 for(let y of [4.6,5,10.4,11,11.6,12,12.35])box(cream,x*s,y,1.21,1,.2,.79)
 trim(x*s,12.5,1.21,1.29,1.1)
 }
 for(let i=0;i<3;i++)box(cream,2.26*s,13.9+i*.22,1.2,5.6,.15,.69,0,-s*.56)
 windowAt(s*.97,5.5,5.32,.66,1.1)
 box(cream,s*2.22,8,1.2,.29,6.55,.43)
}
arch(0,10.15,1.4,2.17,cream,.38)
trim(0,4.61,1,9.8,1.6)
box(cream,0,8.25,1.32,.36,5.8,.42)
box(cream,0,12.72,1.4,.88,1.02,.46,0,.785)
// clock lantern
pole(0x836f5a,0,15.9,-3,1.47,6.6)
for(let y of [16.6,16.9,19.15,19.4])pole(cream,0,y,-3,1.75,.19)
for(let i=0;i<8;i++)pole(cream,Math.sin(i*.785)*1.46,16.2,-3+Math.cos(i*.785)*1.46,.13,2.3)
put(new T.ConeGeometry(1,1,8),0x63776b,0,20.5,-3,1.98,2.2,1.98)
pole(iron,0,21.8,-3,.055,2.8)
sign(0,18.02,-1.32,1.92,1.92,c=>{
 c.translate(384,384);c.fillStyle='#fff6dc';c.beginPath();c.arc(0,0,349,0,7);c.fill();c.lineWidth=32;c.strokeStyle='#352f28';c.stroke()
 for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillStyle='#282321';c.fillRect(-12,254,24,61)}
 c.beginPath();c.moveTo(-152,-91);c.lineTo(0,0);c.lineTo(180,-154);c.stroke()
})
box(0xb5b4a3,0,4,2,56,.15,4.88,.04)
for(let x=-26;x<=26;x+=4){
 pole(iron,x,1.94,4,.085,3.88);pole(iron,x,.39,4,.17,.78)
 for(let s of [-1,1])beam(iron,x,2.88,4,x+s*1.08,3.82,4,.045)
 obstacle(x,4,.2,.2)
}
for(let x=-28;x<=28;x+=.49)box(cream,x,3.9,2,.075,.15,4.95,.04)
label(0,3.86,4.55,5,.86,'臺 中 驛   TAICHUNG','#17364a','#fff')
// elevated station and arched canopy
box(0x828a91,0,10,-50,200,2,24)
obstacle(0,-50,180,24)
for(let x=-85;x<90;x+=9){
 box(0xadb0b3,x,5,-39,1.6,10,2)
 box(0x34556b,x,5,-40,9,10,.6)
 for(let j=0;j<8;j++)box(white,x+j-4,5,-39.6,.06,10,.12)
}
for(let cx of [-40,18,76]){
 for(let z=-20;z>=-74;z-=4){
 for(let i=-29;i<29;i+=2){
 beam(iron,cx+i,24.6-.009*i*i,z,cx+i+2,24.6-.009*(i+2)**2,z,.12)
 }
}
for(let i=-29;i<29;i++){
 const y=x=>25-.009*x*x
 box(white,cx+i+.5,y(i+.5),-47,1.22,.55,61,0,-.018*(i+.5))
 box(0x628297,cx+i+.5,(y(i)+16)/2,-19,1,y(i)-16,.25)
 beam(iron,cx+i,y(i),-18.7,cx+i,16,-18.7,.087)
 for(let z of [-16,-23,-32]){
 beam(white,cx+i,y(i),z,cx+i+1,y(i+1),z,.21)
 beam(white,cx+i,y(i)-2,z,cx+i+1,y(i+1)-2,z,.13)
 beam(white,cx+i,y(i)-(i%2?2:0),z,cx+i+1,y(i+1)-(i%2?0:2),z,.076)
 }
 }
 for(let s of [-1,1]){
 let x=cx+s*15
 pole(white,x,6,-18,.58,12);obstacle(x,-18,1,1)
 for(let j of [-1,1])beam(white,x,10,-18,x+j*11,23-.009*(s*15+j*11)**2,-16,.38)
 }
}
box(0x637684,-42,3,-35,18,6,6);obstacle(-42,-31,18,13)
for(let i=0;i<32;i++)box(0xbec0be,-42,i*.19,-22-i*.324,14,.22,.36)
obstacle(-42,-26,14,10)
for(let x of [-51,-33]){
 box(0x627481,x,4,-30,1,8,2)
 box(white,x,4,-28.95,.9,8,.15)
 for(let j=0;j<4;j++)label(x,7-j*1.18,-28.84,.86,1.12,'臺中車站'[j],'#ffffff','#174391')
}
for(let i=0;i<17;i++){
 box(iron,-50+i,7,-32,.06,2,.08)
 box(0xc7e3ed,-50+i,6.6,-32,.95,1.15,.04)
}
for(let x of [-49,-43,-41,-35])beam(iron,x,.9,-22,x,6.7,-32,.14)
label(-42,8,-26,14,1.8,'5   臺中車站   Taichung Station','#183851','#fff')
label(-30,3,-21,5,1,'↑  5 出口   Exit 5','#ffcb32','#161e21')
for(let x=-26;x<56;x+=3){
 box(0x81765f,x,.05,-15, .32,.12,2.7)
}
for(let z of [-14.25,-15.75])box(iron,15,.17,z,82,.14,.09)
// surrounding street
for(let i=-11;i<=11;i++)for(let side of [-1,0,1]){
 let x=side?side*78:i*8,z=side?i*9:66,h=8+rand()**2*45
 box([0xd7c7ac,0xc5bdb8,0x869baa,0xeee0cc][Math.floor(rand()*4)],x,h/2,z,8,h,10)
 box(0x90969b,x,h+1,z,5,2,5)
 for(let j=3;j<h;j+=3.4){
 box(0x466075,x,j,z,8.05,1.68,10.06)
 for(let u=-3;u<=3;u+=2)box(0xaab2b4,x+u,j,z,.15,1.7,10.15)
 }
}
// gardens, lamps and benches
for(let s of [-1,1]){
 for(let i=0;i<6;i++){
 let x=s*(18+i*6),z=i%2?29:18
 box(0xaaa69e,x,.31,z,4,.62,3);box(0x658742,x,.65,z,3.8,.2,2.8);obstacle(x,z,4,3)
 pole(0x624538,x,3,z,.23,6)
 for(let k=0;k<142;k++){
 let a=rand()*6.28,r=rand()*2.8,X=x+r*Math.sin(a),Z=z+r*Math.cos(a),y=6+rand()*2.8-r*.63
 if(k<9)beam(0x624538,x,3,z,X,y,Z,.105)
 put(ball,[0x477736,0x608833,0x8da83c,0x356336,0x789937][k%5],X,y,Z,.96,.85,.93)
 }
 for(let k=0;k<5;k++)box(0x955126,x,.51,z+2+k*.14,3,.09,.12)
 for(let k of [-1,1])box(iron,x+k,.25,z+2.3,.1,.5,.65)
 obstacle(x,z+2.3,3,.62)
 }
 for(let x of [13,31,49])for(let z of [11,36]){
 pole(iron,x*s,3.6,z,.088,7.2);pole(iron,x*s,.5,z,.18,1)
 pole(iron,x*s,7.2,z,.54,.12);pole(cream,x*s,7.05,z,.34,.2)
 obstacle(x*s,z,.23,.23)
 }
}
for(let {g,map,items} of batches.values()){
 const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({map,roughness:.9}),items.length)
 items.forEach(([mat,c],i)=>{m.setMatrixAt(i,mat);m.setColorAt(i,c)})
 m.castShadow=m.receiveShadow=true;scene.add(m)
}
return (x,z)=>Math.abs(x)<65&&z<59&&z>-37&&!blocks.some(([a,b,c,d])=>x>a&&x<b&&z>c&&z<d)
}
