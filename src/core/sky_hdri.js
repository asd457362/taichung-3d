await LOAD.step(.76,'打上天光');
// ---------- photographic sky + image-based light (Poly Haven CC0 pure-sky HDRIs, see public/sky/SOURCES.md) ----------
// env_*.hdr (1k, sun disc clamped) lights PBR materials through PMREM; bg_*.jpg is the visible sky.
// The HDRI is spun about +y so its sun sits on the same azimuth as the scene's directional light (TODS[t].sun).
// Only the day sky, the one the game opens with, is part of the loading screen; skyRest() fetches the other two right after it, except on a phone, where setTime asks for one (skyNeed) when it is chosen. Until one is there, that time of day has the drawn sky dome.
const SKYH={day:{u:.5952,el:48},dusk:{u:.5903,el:12},night:{u:.5991,el:17}};let skyRest=null,skyNeed=null;
{const HL=new HDRLoader(),TLs=new THREE.TextureLoader(),small=QN!=='high';
 const ld=(k)=>Promise.all([QN==='low'?null:HL.loadAsync('sky/'+k+'_env.hdr').catch(()=>null),TLs.loadAsync('sky/'+k+(small?'_bg_s':'_bg')+'.jpg').catch(()=>null)]);
 const get=async k=>{const[e,b]=await ld(k);if(e)e.mapping=THREE.EquirectangularReflectionMapping;if(b){b.mapping=THREE.EquirectangularReflectionMapping;b.colorSpace=THREE.SRGBColorSpace;b.anisotropy=ANISO}SKYH[k].env=e;SKYH[k].bg=b};
 skyNeed=k=>SKYH[k].ask||(SKYH[k].ask=get(k).then(()=>{if(k!=='day'&&TOD===k)setTime(k)}));await skyNeed('day');skyRest=async()=>{if(!SLIM)for(const k of['dusk','night'])await skyNeed(k)}}
// sun direction for a TOD: keep the scene's azimuth, use the HDRI's elevation
function skySun(t,base){const a=Math.atan2(base[2],base[0]),el=SKYH[t].el*Math.PI/180,R0=420;return[Math.cos(a)*Math.cos(el)*R0,Math.sin(el)*R0,Math.sin(a)*Math.cos(el)*R0]}
// rotation about y that carries the HDRI's sun (three equirect: u=atan2(z,x)/2π+.5) onto azimuth a
function skyRot(t,base){const a0=(SKYH[t].u-.5)*2*Math.PI,a=Math.atan2(base[2],base[0]);return a0-a}
