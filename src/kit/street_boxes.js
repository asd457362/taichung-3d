// ---------- kit：人行道上的變電箱、電信箱、郵筒 ----------
// 沿三區（kit/areas.js）的大路，在路緣內側找空位。位置是推定的（沒有公開的逐座位置），密度和種類照台灣街上常見的樣子。
// 變電箱正面有彩繪或警示牌，畫在同一張圖集。要排在路燈、號誌、路牌後面，才不會佔掉它們的位置。
{const XF=[],TE=[],MB=[],W=QN==='low'?512:1024,cv=document.createElement('canvas');cv.width=W;cv.height=W/2;const K=cv.getContext('2d');K.scale(W/1024,W/1024);
 // 圖集 4 x 2 格，每格 256
 const cell=(i,f)=>{K.save();K.translate(i%4*256,(i>>2)*256);K.beginPath();K.rect(0,0,256,256);K.clip();f(K,TS_rng(300+i));K.restore()},F='"Noto Sans TC","Microsoft JhengHei",sans-serif',tx=(k,s,x,y,p,c)=>{k.fillStyle=c;k.font=`bold ${p}px ${F}`;k.textAlign='center';k.textBaseline='middle';k.fillText(s,x,y)};
 const seam=k=>{k.fillStyle='rgba(20,30,25,.55)';k.fillRect(126,0,4,256);k.fillStyle='rgba(20,30,25,.7)';k.fillRect(136,120,6,26)},warn=k=>{k.fillStyle='#f2c318';k.beginPath();k.moveTo(200,22);k.lineTo(228,70);k.lineTo(172,70);k.fill();k.strokeStyle='#1b1b1b';k.lineWidth=4;k.stroke();k.fillStyle='#1b1b1b';k.beginPath();k.moveTo(203,34);k.lineTo(191,54);k.lineTo(200,54);k.lineTo(196,66);k.lineTo(209,48);k.lineTo(200,48);k.fill()};
 // 山和雲海
 cell(0,(k,r)=>{const g=k.createLinearGradient(0,0,0,256);g.addColorStop(0,'#7fc0dc');g.addColorStop(1,'#f6e3bd');k.fillStyle=g;k.fillRect(0,0,256,256);k.fillStyle='#f3b13f';k.beginPath();k.arc(188,62,24,0,7);k.fill();for(const[y,c]of[[110,'#7f9fae'],[142,'#5b8a7c'],[176,'#3f7152']]){k.fillStyle=c;k.beginPath();k.moveTo(0,256);k.lineTo(0,y+20);for(let x=0;x<=256;x+=32)k.lineTo(x,y+(r()-.5)*50);k.lineTo(256,256);k.fill()}k.fillStyle='rgba(255,255,255,.85)';for(let i=0;i<9;i++){k.beginPath();k.ellipse(r()*256,206+r()*36,34+r()*26,9+r()*8,0,0,7);k.fill()}seam(k)});
 // 花
 cell(1,(k,r)=>{k.fillStyle='#bfe0c8';k.fillRect(0,0,256,256);k.fillStyle='#5e9a55';for(let i=0;i<60;i++){k.save();k.translate(r()*256,130+r()*130);k.rotate(r()*6);k.beginPath();k.ellipse(0,0,20,7,0,0,7);k.fill();k.restore()}for(let i=0;i<13;i++){const x=20+r()*216,y=50+r()*180,s=12+r()*9,c=['#f0c22c','#e8768f','#f4f0e6','#ee8a3a'][i%4];k.fillStyle=c;for(let a=0;a<8;a++){k.beginPath();k.ellipse(x+Math.cos(a*.785)*s,y+Math.sin(a*.785)*s,s*.62,s*.36,a*.785,0,7);k.fill()}k.fillStyle='#7a4a24';k.beginPath();k.arc(x,y,s*.5,0,7);k.fill()}seam(k)});
 // 街屋和腳踏車
 cell(2,(k,r)=>{k.fillStyle='#f4e8cf';k.fillRect(0,0,256,256);let x=6;for(const c of['#d9775b','#e3b34f','#6f9fb5','#8fb06a','#c98aa0']){const w=48,h=90+r()*60;k.fillStyle=c;k.fillRect(x,206-h,w,h);k.fillStyle='#fbf5e6';for(let y=206-h+14;y<150;y+=26)for(const d of[8,28])k.fillRect(x+d,y,12,15);k.fillStyle='#5b4334';k.fillRect(x+16,174,16,32);x+=49}k.fillStyle='#8b8f88';k.fillRect(0,206,256,50);k.strokeStyle='#23415c';k.lineWidth=4;for(const d of[96,146]){k.beginPath();k.arc(d,212,17,0,7);k.stroke()}k.beginPath();k.moveTo(96,212);k.lineTo(112,188);k.lineTo(138,188);k.lineTo(146,212);k.moveTo(138,188);k.lineTo(118,212);k.lineTo(112,188);k.stroke();seam(k)});
 const plain=(c,label)=>(k,r)=>{k.fillStyle=c;k.fillRect(0,0,256,256);k.fillStyle='rgba(30,40,30,.08)';for(let i=0;i<40;i++)k.fillRect(r()*256,r()*200,2,20+r()*60);k.fillStyle='rgba(70,60,45,.18)';k.fillRect(0,232,256,24);seam(k);warn(k);k.fillStyle='#f3f4ef';k.fillRect(28,26,76,42);tx(k,label[0],66,40,17,'#1d3f70');tx(k,label[1],66,58,13,'#b3211d');for(let y=176;y<214;y+=8){k.fillStyle='rgba(20,30,25,.5)';k.fillRect(24,y,80,3);k.fillRect(152,y,80,3)}};
 cell(3,plain('#8fa58c',['配電設備','高壓危險']));cell(4,plain('#a9aeac',['電信設備','請勿張貼']));
 const mail=(c,a,b)=>k=>{k.fillStyle=c;k.fillRect(0,0,256,256);k.fillStyle='rgba(0,0,0,.6)';k.fillRect(48,34,160,18);k.fillStyle='rgba(255,255,255,.3)';k.fillRect(44,28,168,5);tx(k,'郵筒',128,96,56,'#f7f7f2');k.fillStyle='#f4f4ee';k.fillRect(52,136,152,72);tx(k,a,128,158,25,'#222');tx(k,b,128,188,17,'#444');k.fillStyle='rgba(0,0,0,.35)';k.fillRect(22,120,212,3)};
 cell(5,mail('#b8231f','限時郵件','航空郵件'));cell(6,mail('#1f6b45','普通郵件','平常信函'));
 const T=cvTex(cv);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=ANISO;
 // ---- 空位（自成一個函式：畫圖用的函式會留著，不能讓它們一起留住這個格子）
 await(async()=>{
 const bld=(x,z)=>{const L=BGRID.get(gkey(x,z));return!!L&&L.some(b=>x>b.bb[0]-.5&&x<b.bb[1]+.5&&z>b.bb[2]-.5&&z<b.bb[3]+.5&&[[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]].some(([a,c])=>inPoly(x+a,z+c,b.poly)))},
  G=new Map(),gk=(x,z)=>Math.floor(x/20)+','+Math.floor(z/20),add=(x,z,r)=>{const k=gk(x,z);(G.get(k)||G.set(k,[]).get(k)).push([x,z,r])};
 for(const[L,r]of[[TREES,1],[LAMPS,.5],[PARK,1.15],[PCAR,2.4],[KERBOX,.7],[__signs.STK,.35],[SIGH.map(h=>h.pole),.6],[ZB.dock,1.9],[ZPARK,1.1],[TACT,2.9],[ZEBRA,2.6]])for(const p of L)add(p[0],p[1],r);
 for(const c of COL)if(c.y0<2&&c.y1>.3&&c.x1-c.x0<60&&c.z1-c.z0<60)for(let x=c.x0;x<=c.x1+.01;x+=Math.max(.5,Math.min(1,c.x1-c.x0)))for(let z=c.z0;z<=c.z1+.01;z+=Math.max(.5,Math.min(1,c.z1-c.z0)))add(x,z,.35);
 const busy=(x,z,m)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if((G.get(Math.floor(x/20)+a+','+(Math.floor(z/20)+b))||[]).some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+m))return true;return false};
 // 箱子四周和走道要空；前後 5 公尺內不能是路口
 const ok=(x,z,tx2,tz,nx,nz,hl,hd)=>{for(const a of[-hl,-hl/2,0,hl/2,hl])for(const d of[-hd,hd,hd+.9]){const X=x+tx2*a+nx*d,Z=z+tz*a+nz*d;if(bld(X,Z)||onGap(X,Z,.3)||roadsAt(X,Z,.12)||d<=hd&&busy(X,Z,.12))return false}for(const a of[-5,5])if(roadsAt(x+tx2*a,z+tz*a,.05)||onGap(x+tx2*a,z+tz*a,.2))return false;return!inHand(x,z)};
 await LOAD.each(RD,r=>{if(!MAJOR.has(r.t)||r.b)return;/* 只有大路有墊高的人行道 */for(let i=1;i<r.p.length;i++){const a=r.p[i-1],b=r.p[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<14)continue;const tx2=(b[0]-a[0])/L,tz=(b[1]-a[1])/L;
  for(const sd of[1,-1]){const nx=-tz*sd,nz=tx2*sd;let s=9+kh(a[0]+sd,b[1])*22;for(;s<L-7;s+=1.6){const x0=a[0]+tx2*s,z0=a[1]+tz*s;if(!kitArea(x0,z0)){s+=20;continue}const h=kh(x0+sd*3,z0),k=h<.52?0:h<.94?1:2,[hl,hd]=[[.78,.4],[.46,.26],[.6,.26]][k],o=r.w/2+.42+hd,x=x0+nx*o,z=z0+nz*o;
   if(!ok(x,z,tx2,tz,nx,nz,hl,hd))continue;
   const ry=Math.atan2(nx,nz)/* 門朝人行道 */;add(x,z,1);
   if(k===2){for(const e of[-.3,.3])MB.push([x+tx2*e,z+tz*e,ry,e*sd<0?5:6])}else(k?TE:XF).push([x,z,ry,k?4:[0,3,1,3,2,3][Math.floor(kh(z0,x0)*6)]]);
   const cx=Math.abs(tx2)*hl+Math.abs(nx)*hd,cz=Math.abs(tz)*hl+Math.abs(nz)*hd;col(x-cx,x+cx,z-cz,z+cz,0,1.5);s+=48+h*55}}}});
 })();
 // ---- 畫
 const vm=QN==='low'?new THREE.MeshLambertMaterial({vertexColors:true}):new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.15}),N=['position','normal','color'],r1=QN==='high'?260:QN==='mid'?170:90,
  set=(p,i,m)=>m.setMatrixAt(i,M4.compose(V.set(p[0],SWH,p[1]),Q.setFromAxisAngle(UP,p[2]),SC.set(1,1,1))),CB=new THREE.Color();
 inst2(PROP.xfmr,()=>mergeG([bx(1.5,1.3,.74,0,.65,0,0x8fa58c)],N),vm,XF,set,true,r1);
 inst2(PROP.telecom,()=>mergeG([bx(.86,1.3,.46,0,.65,0,0xa9aeac)],N),vm,TE,set,true,r1);
 {const f=(p,i,m)=>{set(p,i,m);m.setColorAt(i,CB.setHex(p[3]===5?0xb8231f:0x1f6b45))};inst2(PROP.mailbox,()=>mergeG([bx(.5,1.2,.46,0,.62,0,0xffffff)],N),vm,MB,f,true,r1)}
 // 正面的圖：一片板子，依種類取圖集的格子
 const fm=new (QN==='low'?THREE.MeshLambertMaterial:THREE.MeshStandardMaterial)({map:T});if(QN!=='low')fm.roughness=.6;fm.onBeforeCompile=sh=>{sh.vertexShader='attribute float aC;\n'+sh.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvMapUv=vec2((uv.x*.985+.0075+mod(aC,4.))*.25,(uv.y*.985+.0075+(aC<3.5?1.:0.))*.5);')};fm.customProgramCacheKey=()=>'boxart';
 for(const[L,w,h,y,z]of[[XF,1.36,1.08,.7,.402],[TE,.76,1.12,.68,.252],[MB,.44,.86,.72,.237]]){if(!L.length)continue;const g=new THREE.PlaneGeometry(w,h).translate(0,y,z),a=new THREE.InstancedBufferAttribute(new Float32Array(L.length),1);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute('aC',a);inst(g,fm,L,(p,i,m)=>{set(p,i,m);a.setX(i,p[3]);a.needsUpdate=true},false,{r1}).frustumCulled=false}
 // 箱底和地面交接處的暗影：影子圖在這裡會空一小條，看起來像浮著
 if(QN!=='low'){const t=ctex(64,64,k=>{k.clearRect(0,0,64,64);k.filter='blur(5px)';k.fillStyle='rgba(0,0,0,.62)';k.fillRect(11,11,42,42)}),L=[[XF,2.1,1.35],[TE,1.35,.9],[MB,.85,.8]].flatMap(([l,w,d])=>l.map(p=>[p[0],p[1],p[2],w,d]));
  if(L.length)inst(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),L,(p,i,m)=>m.setMatrixAt(i,M4.compose(V.set(p[0],SWH+.012,p[1]),Q.setFromAxisAngle(UP,p[2]),SC.set(p[3],1,p[4]))),false,{r1:60}).frustumCulled=false}
 window.__boxes={xfmr:XF,telecom:TE,mailbox:MB}}
