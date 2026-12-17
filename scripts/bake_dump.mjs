// Dump transfer-centre 1F geometry (world space) in a test region to JSON for baking in Blender.
import {chromium} from 'playwright';import fs from 'fs'
const [S0,S1]=JSON.parse(process.argv[2]||'[140,205]')
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:640,height:360}});const errs=[];p.on('pageerror',e=>errs.push(String(e)))
await p.goto('http://localhost:3000');await p.waitForTimeout(7000)
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.id==='bNight');for(let i=0;i<3&&b.textContent!=='白天';i++)b.click()});await p.waitForTimeout(800)
const out=await p.evaluate(([S0,S1])=>{const T=window.__TRG,G=T.G;G.updateMatrixWorld(true);const objs=[],imgs={};let sun=null,hemi=null;
 __t.S.traverse(o=>{if(o.isDirectionalLight&&!sun)sun={dir:o.position.clone().sub(o.target.position).normalize().toArray(),c:o.color.getHex(),i:o.intensity};if(o.isHemisphereLight)hemi={sky:o.color.getHex(),gr:o.groundColor.getHex(),i:o.intensity}});
 const imgKey=t=>{if(!t||!t.image)return null;const im=t.image,k=t.uuid;if(imgs[k])return k;try{const c=document.createElement('canvas');c.width=Math.min(im.width,1024);c.height=Math.min(im.height,1024);c.getContext('2d').drawImage(im,0,0,c.width,c.height);imgs[k]={d:c.toDataURL('image/png'),rep:[t.repeat.x,t.repeat.y]};return k}catch(e){return null}};
 const M=G.matrixWorld.clone(),m4=new M.constructor(),v=G.position.clone();
 G.traverse(o=>{if(!o.isMesh||!o.visible)return;const mats=Array.isArray(o.material)?o.material:[o.material];const g=o.geometry,pos=g.attributes.position,nor=g.attributes.normal,uv=g.attributes.uv,col=g.attributes.color,idx=g.index;
  const mlist=mats.map(m=>({type:m.type,c:m.color?m.color.getHex():0xffffff,map:imgKey(m.map),em:m.emissive?m.emissive.getHex():0,basic:m.type==='MeshBasicMaterial',tr:!!m.transparent,op:m.opacity??1,alphaTest:m.alphaTest||0,name:m.name||''}));
  const count=o.isInstancedMesh?o.count:1;const P=[],N=[],UV=[],C=[],F=[],FM=[];let base=0;
  for(let k=0;k<count;k++){const W=o.matrixWorld.clone();if(o.isInstancedMesh){o.getMatrixAt(k,m4);W.multiply(m4)}const NM=new (W.constructor)().copy(W).invert().transpose();
   // region filter by instance/object centre-ish: test each triangle later
   const vs=[];for(let i=0;i<pos.count;i++){v.fromBufferAttribute(pos,i).applyMatrix4(W);vs.push([v.x,v.y,v.z])}
   const tri=idx?idx.count/3:pos.count/3,grp=g.groups.length?g.groups:[{start:0,count:idx?idx.count:pos.count,materialIndex:0}];
   const used=new Map();
   for(const gr of grp)for(let t=gr.start/3;t<(gr.start+gr.count)/3;t++){const ii=[0,1,2].map(j=>idx?idx.getX(t*3+j):t*3+j);const ss=ii.map(i=>T.toL([vs[i][0],vs[i][2]])[0]),yy=ii.map(i=>vs[i][1]);
    if(Math.max(...ss)<S0||Math.min(...ss)>S1||Math.min(...yy)>T.F2+.3)continue;const nf=[];for(const i of ii){if(!used.has(i)){used.set(i,base+used.size);const q=vs[i];P.push(q[0],q[1],q[2]);if(nor){v.fromBufferAttribute(nor,i).applyMatrix4(NM).normalize();N.push(v.x,v.y,v.z)}else N.push(0,1,0);UV.push(uv?uv.getX(i):0,uv?uv.getY(i):0);if(col)C.push(col.getX(i),col.getY(i),col.getZ(i))}nf.push(used.get(i))}F.push(...nf);FM.push(gr.materialIndex||0)}
   base+=used.size}
  if(F.length)objs.push({name:o.name||o.geometry.type,P,N,UV,C:C.length?C:null,F,FM,mats:mlist})});
 return {objs,imgs,sun,hemi,F2:T.F2}},[S0,S1])
fs.writeFileSync('/home/claude/bake/scene.json',JSON.stringify(out));console.log('objs',out.objs.length,'tris',out.objs.reduce((a,o)=>a+o.F.length/3,0),'imgs',Object.keys(out.imgs).length,'sun',JSON.stringify(out.sun),'hemi',JSON.stringify(out.hemi),errs)
await b.close()
