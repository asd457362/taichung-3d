// ---------- one lighting model for the whole scene ----------
// Lambert/Phong ignore the HDRI environment, so under the photographic sky they read flat and dark in shade.
// On mid/high every such material becomes a MeshStandardMaterial carrying the same maps and colours;
// materials toggled later by name (MAT.*, TXTM) are swapped in place so night mode keeps working.
if(QN!=='low'){const SW=new Map(),keep=new Set([underM]);
 const up=m=>{if(!m||keep.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial)||m.onBeforeCompile.toString().length>40)return m;let n=SW.get(m);if(n)return n;
  n=new THREE.MeshStandardMaterial({color:m.color,map:m.map,vertexColors:m.vertexColors,emissive:m.emissive,emissiveMap:m.emissiveMap,emissiveIntensity:m.emissiveIntensity,
   alphaMap:m.alphaMap,alphaTest:m.alphaTest,alphaToCoverage:m.alphaToCoverage,transparent:m.transparent,opacity:m.opacity,side:m.side,depthWrite:m.depthWrite,depthTest:m.depthTest,fog:m.fog,
   normalMap:m.normalMap||null,roughnessMap:m.roughnessMap||null,polygonOffset:m.polygonOffset,polygonOffsetFactor:m.polygonOffsetFactor,polygonOffsetUnits:m.polygonOffsetUnits,flatShading:m.flatShading,
   roughness:m.isMeshPhongMaterial?Math.max(.18,1-Math.sqrt((m.shininess||30)/100)):.9,metalness:0});
  n.alphaToCoverage=false;{const mx=Math.max(n.color.r,n.color.g,n.color.b);if(mx>.8)n.color.multiplyScalar(.8/mx)}// white paint reflects ~80 %, not 100 %
  n.name=m.name;n.userData=m.userData;SW.set(m,n);return n};
 S.traverse(o=>{if(o.material)o.material=Array.isArray(o.material)?o.material.map(up):up(o.material)});
 for(const k in MAT)if(SW.has(MAT[k]))MAT[k]=SW.get(MAT[k]);
 TXTM.forEach((m,i)=>{if(SW.has(m))TXTM[i]=SW.get(m)});
 // N8AO renders its own beauty pass without MSAA, where alpha-to-coverage turns foliage into white speckle
 S.traverse(o=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.alphaToCoverage){m.alphaToCoverage=false;m.needsUpdate=true}})})}
