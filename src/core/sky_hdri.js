await LOAD.step(.76,'打上天光');
// ---------- photographic sky + image-based light (Poly Haven CC0 pure-sky HDRIs, see public/sky/SOURCES.md) ----------
// env_*.hdr (1k, sun disc clamped) lights PBR materials through PMREM; bg_*.jpg is the visible sky.
// The HDRI is spun about +y so its sun sits on the same azimuth as the scene's directional light (TODS[t].sun).
const SKYH={day:{u:.5952,el:48},dusk:{u:.5903,el:12},night:{u:.5991,el:17}};
{const HL=new HDRLoader(),TLs=new THREE.TextureLoader(),small=QN!=='high';
 const ld=(k)=>Promise.all([QN==='low'?null:HL.loadAsync('sky/'+k+'_env.hdr').catch(()=>null),TLs.loadAsync('sky/'+k+(small?'_bg_s':'_bg')+'.jpg').catch(()=>null)]);
 const r=await Promise.all(['day','dusk','night'].map(ld));
 ['day','dusk','night'].forEach((k,i)=>{const[e,b]=r[i];if(e)e.mapping=THREE.EquirectangularReflectionMapping;if(b){b.mapping=THREE.EquirectangularReflectionMapping;b.colorSpace=THREE.SRGBColorSpace;b.anisotropy=ANISO}SKYH[k].env=e;SKYH[k].bg=b})}
// sun direction for a TOD: keep the scene's azimuth, use the HDRI's elevation
function skySun(t,base){const a=Math.atan2(base[2],base[0]),el=SKYH[t].el*Math.PI/180,R0=420;return[Math.cos(a)*Math.cos(el)*R0,Math.sin(el)*R0,Math.sin(a)*Math.cos(el)*R0]}
// rotation about y that carries the HDRI's sun (three equirect: u=atan2(z,x)/2π+.5) onto azimuth a
function skyRot(t,base){const a0=(SKYH[t].u-.5)*2*Math.PI,a=Math.atan2(base[2],base[0]);return a0-a}
