// ---------- kit：路面材質（柏油、人行道地磚、人孔蓋、排水溝蓋） ----------
// 貼圖由 scripts/kit_roadtex.py 產生（public/tex/kit_*）。參考：refs/kit_road_taiwanblvd.jpg、kit_road_ziyou.jpg、kit_road_veranda.jpg
// 合併幾何已在 core/materials.js 用 MAT.asph / MAT.side 建好，這裡只換掉材質上的貼圖，不動幾何。
{const KT={},want=['asph_c','side_c','manh_c','grate_c'];if(QN!=='low')want.push('asph_n','asph_r','side_n','side_r','manh_n','manh_r','grate_n','grate_r');
 await Promise.all(want.map(async n=>{KT[n]=await ldt('kit_'+n,n.endsWith('_c'))}));
 // asph UV = 8 m, side UV = 2 m；kit 貼圖分別畫 16 m、4 m，所以 repeat 0.5（大一點比較看不出重複）
 const swap=(m,n,rep)=>{if(!m||!KT[n+'_c'])return;const set=(k,t)=>{if(!t)return;t.repeat.set(rep,rep);m[k]=t};
  set('map',KT[n+'_c']);if(m.isMeshStandardMaterial){set('normalMap',KT[n+'_n']);set('roughnessMap',KT[n+'_r']);set('metalnessMap',KT[n+'_r'])}m.needsUpdate=true};
 swap(MAT.asph,'asph',.5);swap(MAT.side,'side',.5);
 if(MAT.asph.normalScale){MAT.asph.normalScale.set(.8,.8);MAT.side.normalScale.set(.9,.9)}
 if(MAT.qilou)swap(MAT.qilou,'qilou',1);// 騎樓地坪：等整合線在 core 開 MAT.qilou（見 docs/requests.md）
 const pm=n=>QN==='low'?new THREE.MeshLambertMaterial({map:KT[n+'_c']}):new THREE.MeshStandardMaterial({map:KT[n+'_c'],normalMap:KT[n+'_n'],roughnessMap:KT[n+'_r'],metalnessMap:KT[n+'_r'],roughness:1,metalness:1});
 const far=QN==='low'?90:QN==='mid'?140:200;
 // 人孔蓋：直徑 80 cm（含混凝土框），比所在路面高 1 cm
 const mg=new THREE.CircleGeometry(.4,QN==='low'?12:24);mg.rotateX(-Math.PI/2);
 inst(mg,pm('manh'),MANH,(p,i,m)=>{M4.makeRotationY(p[0]*7.3%6.28);M4.setPosition(p[0],(p[2]??.09)+.01,p[1]);m.setMatrixAt(i,M4)},false,{r1:far});
 // 排水溝蓋：45×95 cm 鑄鐵格柵嵌在路緣溝裡，2 cm 厚（貼圖 1 m 見方，格柵在中間，UV 裁掉兩側混凝土）
 const gg=new THREE.BoxGeometry(.5,.02,.95),uv=gg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,.23+uv.getX(i)*.54);
 inst(gg,pm('grate'),GRATE,(p,i,m)=>{Q.setFromAxisAngle(UP,p[3]);M4.compose(V.set(p[0],p[2]+.021,p[1]),Q,SC.set(1,1,1));m.setMatrixAt(i,M4)},false,{r1:far})}
