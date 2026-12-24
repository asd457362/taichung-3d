// ---------- 東區 shop signs: real shop names on the building at their real position (world.json shops, from Overture places) ----------
// Each name goes on the arcade beam of the nearest street front; names share texture atlases, so the whole district costs a few draw calls.
// signBatch(shops, buildings) → meshes (not added to the scene). shops: [x, z, name, category]; buildings must have been through streetHouse() (b.ty, b.arc).
// The glazed fronts of shops without an arcade go to ZG like the rest of the house. The atlas is only as big as the number of names needs.
// what kind of front a named shop gets (gen/shopfront_models.js): first by words in its name, then by its category
const SHOPW=[[/早餐|早點|蛋餅|漢堡|豆漿|吐司|三明治/,[10]],[/飲料|茶|冷飲|咖啡|coffee|cafe|café|50嵐|清心|紅茶|冰/i,[8]],[/7-?Eleven|全家|萊爾富|OK超商|超商|超市|便利|商行|食品|全聯|美廉社/i,[2]],[/洗衣|wash/i,[11]],[/水果|果菜|檳榔|花店|花坊|花藝/,[14]],[/髮|hair|nail|美甲|美容|美睫|spa|養生|按摩|美體/i,[6]],[/機車|輪胎|車業|汽車|保養|車體|YAMAHA|SYM|KYMCO|vespa/i,[5]],[/五金|水電|材料|電器|燈飾|冷氣|工具|油漆|鎖/,[7]],[/服飾|衣|鞋|布|內衣|精品|童裝/,[9]],[/診所|牙醫|中醫|藥|醫院|眼鏡|眼科/,[4]],[/房屋|不動產|旅行|保險|事務所|銀行|補習|電信|通訊|大飯店|旅店|hotel/i,[15]]],
 SHOPK=[[3,3,10],[2,7,9,15],[6,15,11],[4],[15],[5]],shopKind=(name,cat,r)=>{const L=(SHOPW.find(([w])=>w.test(name))||[0,SHOPK[cat]||SHOPK[1]])[1];return L[Math.floor(r*L.length)]};
function*signParts(SHOPS,BLDS){const MESH=[],CW=8,CH=32,PER=CW*CH,W=2048,H=2048,fit=n=>{let h=H;while(h>256&&n<=h/2)h/=2;return h},lowQ=QN==='low';
 const PALS=[[['#c62828','#fff6d8'],['#f2b705','#5a1a10'],['#fffaf0','#b3261e'],['#3e2723','#ffd9a0']],[['#0d47a1','#ffffff'],['#ffffff','#1a3f8b'],['#1b7a4b','#ffffff'],['#e65100','#ffffff']],[['#6a3d7c','#ffffff'],['#f7e9ef','#7b2d52'],['#263238','#e8d9b8'],['#ffffff','#333333']],[['#ffffff','#0a7d57'],['#0a7d57','#ffffff'],['#e8f4ff','#0b4f9e']],[['#2b2b2b','#e9c987']],[['#1f3a5f','#ffd54f'],['#ffd54f','#1b1b1b'],['#b71c1c','#ffffff']]];
 // street fronts by 40 m cell
 const cell=(x,z)=>Math.floor(x/40)+','+Math.floor(z/40),FG=new Map();for(const b of BLDS){yield;if(b.s||!b.ty)continue;const p=b.p;for(let i=0;i<p.length;i++){const e=edgeOut(p,i);if(e.L<3||!(roadFacing(e)||(b.x&&laneFacing(e))))continue;const n=Math.max(1,Math.round(e.L/4.2)),r={e,n,b,ty:b.ty,lv:b.lv,arc:b.arc,used:[]},K=new Set([cell(...e.a),cell(...e.b),cell(e.mx,e.mz)]);for(const k of K)(FG.get(k)||FG.set(k,[]).get(k)).push(r)}}
 const put=[];for(const[x,z,name,cat]of SHOPS){yield;if(inHand(x,z))continue;let best=null,bd=20;const seen=new Set(),gx=Math.floor(x/40),gz=Math.floor(z/40);
  for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++)for(const r of FG.get((gx+a)+','+(gz+c))||[]){if(seen.has(r))continue;seen.add(r);const e=r.e,ux=(e.b[0]-e.a[0])/e.L,uz=(e.b[1]-e.a[1])/e.L,t=Math.max(.1,Math.min(e.L-.1,(x-e.a[0])*ux+(z-e.a[1])*uz)),k0=Math.min(r.n-1,Math.floor(t/e.L*r.n));
    for(const o of[0,1,-1,2,-2]){const k=k0+o;if(k<0||k>=r.n||r.used[k])continue;const tc=(k+.5)*e.L/r.n,d=Math.hypot(e.a[0]+ux*tc-x,e.a[1]+uz*tc-z);if(d<bd){bd=d;best=[r,k]}break}}
  if(best){best[0].used[best[1]]=1;put.push([name,cat,...best])}}
 for(let g=0;g*PER<put.length;g++){yield;const L=put.slice(g*PER,g*PER+PER),s=lowQ?.5:1,HB=fit(Math.ceil(L.length/CW)*(H/CH)),c=document.createElement('canvas');c.width=W*s;c.height=HB*s;const k=c.getContext('2d');k.scale(s,s);k.textAlign='center';k.textBaseline='middle';const pos=[],uv=[],nor=[],idx=[],w=W/CW,hh=H/CH;
  L.forEach(([name,cat,r,u],i)=>{const cx=i%CW,cy=Math.floor(i/CW),v=PALS[cat]||PALS[1],[bg,fg]=v[Math.floor(zh(i,g,3)*v.length)];k.fillStyle=bg;k.fillRect(cx*w,cy*hh,w,hh);k.strokeStyle=fg;k.lineWidth=2;k.strokeRect(cx*w+3,cy*hh+3,w-6,hh-6);k.fillStyle=fg;let fs=44;k.font=`bold ${fs}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;const m=k.measureText(name).width;if(m>w-22){fs=Math.max(15,fs*(w-22)/m);k.font=`bold ${fs}px "Noto Sans TC","Microsoft JhengHei",sans-serif`}k.fillText(name,cx*w+w/2,cy*hh+hh*.53,w-14);
   const e=r.e,low=r.ty==='low',uw=e.L/r.n,sw=Math.min(uw-.3,low?4.6:3.4),tc=(u+.5)*uw,F=EFr(e),y0=low?2.45:3.72,y1=y0+Math.min(low?1.13:.8,sw*.27)/* below the first-floor window grilles */,o=pos.length/3,so=r.arc?.3:.47;
   // no arcade behind the sign: a real shop still gets a glazed front at street level instead of house windows
   const kd=shopKind(name,cat,zh(tc,e.mx,5));
   if(r.arc)zRefit(r.b,F,tc,kd);else if(zRefit(r.b,F,tc,kd))ebox('zpaint',F,tc-sw/2-.06,tc+sw/2+.06,0,.44,y0-.06,y1+.06,C(0xd9d4ca),'',false);
   else{ebox('zpaint',F,tc-sw/2-.08,tc+sw/2+.08,0,.42,0,y1+.06,C(0xd9d4ca),'b',false);zface('zfrontx',F,tc-sw/2+.05,tc+sw/2-.05,.44,.12,y0-.04,WHITE,0,(u=>[u[0],u[1],u[2],u[3]-.045])(frontUV(kd)))}
   // width runs left to right as seen from the street
   const lr=(F.uz*F.nx-F.ux*F.nz)>0?-1:1,A=EP(F,tc-lr*sw/2,so,y0),B=EP(F,tc+lr*sw/2,so,y0),q=[A,B,[B[0],y1,B[2]],[A[0],y1,A[2]]];const nm=nrm(q[0],q[1],q[3]),fl=nm[0]*e.nx+nm[2]*e.nz<0;const Q=fl?[q[1],q[0],q[3],q[2]]:q;for(const v of Q){pos.push(...v);nor.push(e.nx,0,e.nz)}
   const u0=cx/CW,u1=(cx+1)/CW,v1=1-cy*hh/HB,v0=1-(cy+1)*hh/HB;uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(o,o+1,o+2,o,o+2,o+3)});
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const m=new THREE.MeshLambertMaterial({map:t});TXTM.push(m);const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);MESH.push(new THREE.Mesh(bg,m))}
 // about half of them also hang a blade sign from the upper floors, with the same real name written downward
 {const BW=80,BH=480,NX=Math.floor(W/BW),PB=NX*4,blades=put.filter(([n,c,r,k])=>r.ty!=='low'&&r.ty!=='tower'&&r.lv>=2&&zh(r.e.mx+k,r.e.mz,9)<.55);
  for(let g=0;g*PB<blades.length;g++){yield;const L=blades.slice(g*PB,g*PB+PB),s=lowQ?.5:1,HB=Math.ceil(L.length/NX)*BH,c=document.createElement('canvas');c.width=W*s;c.height=HB*s;const k=c.getContext('2d');k.scale(s,s);k.textAlign='center';k.textBaseline='middle';const pos=[],uv=[],nor=[],idx=[];
   L.forEach(([name,cat,r,u],i)=>{const cx=i%NX*BW,cy=Math.floor(i/NX)*BH,v=PALS[cat]||PALS[1],[bg,fg]=v[Math.floor(zh(i,g,3)*v.length)],zhs=name.replace(/[^\u4e00-\u9fff]/g,'').replace(/^(台中|臺中)|(台中|臺中)?.{0,3}(分店|門市|總店)$/g,'');
    k.fillStyle=bg;k.fillRect(cx,cy,BW,BH);k.strokeStyle=fg;k.lineWidth=3;k.strokeRect(cx+4,cy+4,BW-8,BH-8);k.fillStyle=fg;
    if(zhs.length>1&&!/[A-Za-z0-9]/.test(name)){const t=[...zhs].slice(0,9),st=Math.min(96,(BH-30)/t.length),fs=Math.min(58,st*.9);k.font=`bold ${fs}px "Noto Sans TC","Microsoft JhengHei",sans-serif`;t.forEach((ch,j)=>k.fillText(ch,cx+BW/2,cy+BH/2+(j-(t.length-1)/2)*st))}
    else{k.save();k.translate(cx+BW/2,cy+BH/2);k.rotate(Math.PI/2);k.font='bold 46px "Noto Sans TC",sans-serif';k.fillText(name,0,2,BH-34);k.restore()}
    const e=r.e,uw=e.L/r.n,F=EFr(e),t=(u+1)*uw-.4,y0=5.1,h=Math.min(5.6,3.6+(r.lv-1)*3.3-.6-y0),w=h/6;if(h<1.4)return;
    const q=(o,y)=>EP(F,t,o,y),a=q(.2,y0),b=q(.2+w,y0),c2=q(.2+w,y0+h),d=q(.2,y0+h),u0=cx/W,u1=(cx+BW)/W,v1=1-cy/HB,v0=1-(cy+BH)/HB;
    for(const Q of[[a,b,c2,d],[b,a,d,c2]]){const o=pos.length/3,nm=nrm(Q[0],Q[1],Q[3]);for(const p of Q){pos.push(...p);nor.push(...nm)}uv.push(u0,v0,u1,v0,u1,v1,u0,v1);idx.push(o,o+1,o+2,o,o+2,o+3)}});
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=ANISO;const m=new THREE.MeshLambertMaterial({map:t});TXTM.push(m);const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bg.setIndex(idx);MESH.push(new THREE.Mesh(bg,m))}}
 (window.__shops=window.__shops||[]).push(...put.map(([n,c,r,k])=>[n,r.e.mx,r.e.mz,r.e.nx,r.e.nz]));return MESH}
// all in one go, for the houses built while walking (core/chunks.js)
function signBatch(a,b){const g=signParts(a,b);for(;;){const r=g.next();if(r.done)return r.value}}
S.add(...await LOAD.run(signParts(WORLD.shops||[],WORLD.buildings)));
