// ---------- kit：路面材質（柏油、人行道地磚、人孔蓋、排水溝蓋） ----------
// 貼圖由 scripts/kit_roadtex.py 產生（public/tex/kit_*）。參考：refs/kit_road_taiwanblvd.jpg、kit_road_ziyou.jpg、kit_road_veranda.jpg
// 柏油的照片（ph/asphalt_02）由 core/ph_materials.js 載入，這裡決定它怎麼鋪：世界座標、稍微扭開，裂縫只留在老舊的路段，顏色有新有舊。
// noise for the ground shaders comes out of a small picture: one look-up instead of four sines. Set sh.uniforms.tN=NOISEU where ROADN is used
const NOISEU={value:(()=>{const N=128,d=new Uint8Array(N*N);let s=20261;for(let i=0;i<d.length;i++){s=Math.imul(s^s>>>15,2246822519)+i|0;d[i]=(s^s>>>13)&255}const t=new THREE.DataTexture(d,N,N,THREE.RedFormat);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;return t})()};
const ROADN=`uniform highp sampler2D tN;
float aV(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(tN,(i+f+.5)/128.).r;}
`,ROADC=`vec3 asphC(sampler2D t,vec2 p){float n1=aV(p/37.),n2=aV(p/8.3+5.);// one read of the photo, bent by the same noise, so that its cracks do not line up every three metres
 vec3 c=texture2D(t,p/3.+vec2(n1*5.+n2*.55,n2*.7-n1*3.)).rgb;
 float old=smoothstep(.54,.7,n1*.55+n2*.45),l=dot(c,vec3(.33))+.001;c*=max(l,.062*(1.-old))/l;return mix(vec3(dot(c,vec3(.33))),c,.6)*mix(.74,1.3,n1*.6+n2*.4);}
`,wpos=(sh,inst)=>{sh.uniforms.tN=NOISEU;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;').replace('#include <project_vertex>','#include <project_vertex>\nvWP=(modelMatrix*'+(inst?'instanceMatrix*':'')+'vec4(transformed,1.)).xyz;')};
{MAT.asph.onBeforeCompile=sh=>{wpos(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;\n'+ROADN+ROADC).replace('#include <map_fragment>','#ifdef USE_MAP\ndiffuseColor.rgb*=asphC(map,vWP.xz);\n#endif')
  .replace('#include <normal_fragment_maps>','#ifdef USE_NORMALMAP\n{vec2 n=(texture2D(normalMap,vWP.xz/3.).xy*2.-1.)*.6;normal=normalize((viewMatrix*vec4(n.x,1.,-n.y,0.)).xyz);}\n#endif')};MAT.asph.customProgramCacheKey=()=>'asphalt'}
{const KT={},want=['manh_c','grate_c'];if(QN!=='low')want.push('manh_n','manh_r','grate_n','grate_r');
 await Promise.all(want.map(async n=>{KT[n]=await ldt('kit_'+n,n.endsWith('_c'))}));
 // rep：一張貼圖鋪幾次
 const swap=(m,n,rep)=>{if(!m||!KT[n+'_c'])return;const set=(k,t)=>{if(!t)return;t.repeat.set(rep,rep);m[k]=t};
  set('map',KT[n+'_c']);if(m.isMeshStandardMaterial){set('normalMap',KT[n+'_n']);set('roughnessMap',KT[n+'_r']);set('metalnessMap',KT[n+'_r'])}m.needsUpdate=true};
 if(MAT.qilou)swap(MAT.qilou,'qilou',1);// 騎樓地坪：等整合線在 core 開 MAT.qilou（見 docs/requests.md）
 const pm=n=>QN==='low'?new THREE.MeshLambertMaterial({map:KT[n+'_c']}):new THREE.MeshStandardMaterial({map:KT[n+'_c'],normalMap:KT[n+'_n'],roughnessMap:KT[n+'_r'],metalnessMap:KT[n+'_r'],roughness:1,metalness:1});
 const far=QN==='low'?90:QN==='mid'?140:200;
 // 這幾組只畫鏡頭附近（WIN 視窗），包圍球在第一幀就固定了，離開車站一帶會被整組剔除，所以關掉視錐剔除
 const kinst=(...a)=>{const m=inst(...a);m.frustumCulled=false;return m};
 // 人孔蓋：直徑 80 cm（含混凝土框），比所在路面高 1 cm
 const mg=new THREE.CircleGeometry(.4,QN==='low'?12:24);mg.rotateX(-Math.PI/2);
 kinst(mg,pm('manh'),MANH,(p,i,m)=>{M4.makeRotationY(p[0]*7.3%6.28);M4.setPosition(p[0],(p[2]??.09)+.01,p[1]);m.setMatrixAt(i,M4)},false,{r1:far});
 // 排水溝蓋：45×95 cm 鑄鐵格柵嵌在路緣溝裡，2 cm 厚（貼圖 1 m 見方，格柵在中間，UV 裁掉兩側混凝土）
 const gg=new THREE.BoxGeometry(.5,.02,.95),uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,.23+uv.getX(i)*.54);
 kinst(gg,pm('grate'),GRATE,(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],p[2]+.021,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},false,{r1:far})
 // 分隔島護欄立柱：白色鋼管 75 cm，頂端黃色反光片（橫桿在 roads.js 合併幾何裡）
 {const pg=mergeG([new THREE.BoxGeometry(.06,.75,.06).translate(0,.375,0),new THREE.BoxGeometry(.08,.08,.02).translate(0,.66,.035),new THREE.BoxGeometry(.08,.08,.02).translate(0,.66,-.035)].map((g,i)=>vcol(g,i?0xf2b705:0xeef0f1)),['position','normal','color']);
  kinst(pg,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.4,roughness:.45}),FENCEP,(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]+Math.PI/2);M4.compose(V.set(p[0],p[2],p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},true,{r1:far})}}
