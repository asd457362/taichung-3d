// ---------- benchmark ground materials: Poly Haven CC0 photo-scanned PBR sets (public/tex/ph) ----------
// Swaps the maps on the shared city materials, so every merged ground mesh picks them up without rebuilding geometry.
// rep = UV tile of the material (core/geometry.js TILE) / real size of the scan.
{const TL=new THREE.TextureLoader(),hi=QN!=='low';
 const tx=(n,srgb,rep)=>new Promise(res=>TL.load('tex/ph/'+n+'.webp',t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.anisotropy=ANISO;if(srgb)t.colorSpace=THREE.SRGBColorSpace;res(t)},undefined,()=>res(null)));
 const swap=async(m,id,rep,o={})=>{if(!m)return;const[c,n,r]=await Promise.all([tx(id+'_c',true,rep),QN==='high'?tx(id+'_n',false,rep):null,QN==='high'?tx(id+'_r',false,rep):null]);if(!c)return;
  m.map=c;if(hi){m.normalMap=n;m.roughnessMap=r;if('roughness'in m){m.roughness=1;m.metalness=0;m.metalnessMap=null}}if(o.color)m.color.copy(new THREE.Color(o.color));m.needsUpdate=true};
 await Promise.all([swap(MAT.plaza2,'large_grey_tiles',36/3,{color:new THREE.Color(1.25,1.25,1.25)}),swap(MAT.asph,'asphalt_02',8/3,{color:0xb8b8b8}),swap(MAT.side,'concrete_pavement',2/1.8,{color:0xeeeeee})])}
