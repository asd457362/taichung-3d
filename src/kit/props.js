// ---------- kit：街上小物件的模型（近處用；遠處用各檔案裡的簡單版） ----------
// 水塔、冷氣室外機、護欄柱、長椅、樹穴座椅、花台、YouBike 車柱和單車、候車亭骨架、消防栓。全部是一個帶頂點顏色的幾何，給 inst() 用。
// 原點在地面（冷氣在背板底邊中央），+z 朝外。尺寸單位公尺。YouBike 2.0 的象牙白與芥末黃車身、單車上的車機、細車柱來自新聞說明，細部比例是推定。
const PROP=(()=>{const V3=(x,y,z)=>new THREE.Vector3(x,y,z),G=L=>{const g=mergeG(L.flat(9),['position','normal','color']);return g};
 const box=(x0,x1,y0,y1,z0,z1,c)=>bx(x1-x0,y1-y0,z1-z0,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,c);
 // box with bevelled edges
 const rbox=(x0,x1,y0,y1,z0,z1,c,b=.02)=>{const s=new THREE.Shape(),w=x1-x0-2*b,h=y1-y0-2*b;s.moveTo(0,0);s.lineTo(w,0);s.lineTo(w,h);s.lineTo(0,h);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:z1-z0-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,steps:1});g.translate(x0+b,y0+b,z0+b);return vcol(g,c)};
 const cyl=(r0,r1,h,x,y,z,c,n=10,open=false)=>vcol(new THREE.CylinderGeometry(r1,r0,h,n,1,open).translate(x,y+h/2,z),c);
 // round bar between two points
 const bar=(a,b,r,c,n=6)=>{const d=V3(...b).sub(V3(...a)),g=new THREE.CylinderGeometry(r,r,d.length(),n,1);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.clone().normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return vcol(g,c)};
 const tube=(pts,r,c,seg=12,n=6)=>vcol(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),seg,r,n),c);
 const lathe=(P,c,n=18,x=0,y=0,z=0)=>vcol(new THREE.LatheGeometry(P.map(([r,h])=>new THREE.Vector2(r,h)),n).translate(x,y,z),c);
 const ring=(r0,r1,z,x,y,c,n=20)=>vcol(new THREE.RingGeometry(r0,r1,n).translate(x,y,z),c);
 const o={};
 // 不鏽鋼水塔：筒身有一圈圈壓筋，上面是淺錐頂和人孔蓋（顏色由 instanceColor 決定）
 o.tank=()=>{const P=[[0,.5],[.56,.5],[.6,.53]];for(let i=0;i<8;i++){const y=.56+i*.155;P.push([.6,y],[.605,y+.105],[.625,y+.12],[.625,y+.135],[.605,y+.15])}P.push([.6,1.83],[.57,1.86],[.2,1.97],[.2,2.02],[.215,2.02],[.215,2.05],[0,2.07]);
  return G([lathe(P,0xffffff,20),bar([.12,2.05,0],[.12,2.11,0],.01,0xb0b0b0),bar([-.12,2.05,0],[-.12,2.11,0],.01,0xb0b0b0),bar([-.12,2.11,0],[.12,2.11,0],.01,0xb0b0b0)])};
 // 角鋼腳架、爬梯、進出水管
 o.tankStand=()=>{const S=0x767b7e,P=0xc9ccca,L=[];for(const a of[-1,1])for(const b of[-1,1])L.push(box(a*.5-.03,a*.5+.03,0,.46,b*.5-.03,b*.5+.03,S),box(a*.5-.08,a*.5+.08,0,.02,b*.5-.08,b*.5+.08,S));
  for(const a of[-1,1])L.push(box(-.56,.56,.43,.49,a*.5-.03,a*.5+.03,S),box(a*.5-.03,a*.5+.03,.43,.49,-.56,.56,S),bar([-.5,.06,a*.5],[.5,.42,a*.5],.012,S,4),bar([a*.5,.42,-.5],[a*.5,.06,.5],.012,S,4));for(const a of[-.25,0,.25])L.push(box(-.56,.56,.44,.485,a-.02,a+.02,S));
  L.push(bar([.68,.1,-.16],[.68,2.1,-.16],.014,P,5),bar([.68,.1,.16],[.68,2.1,.16],.014,P,5));for(let y=.3;y<2.05;y+=.28)L.push(bar([.68,y,-.16],[.68,y,.16],.01,P,4));
  L.push(tube([[-.35,.44,.3],[-.35,.3,.3],[-.55,.24,.45],[-.72,.22,.6],[-.74,0,.62]],.026,0x4d6f9c,10,6),tube([[-.2,2,-.1],[-.5,2.02,-.35],[-.68,1.8,-.42],[-.7,1,-.42],[-.7,0,-.42]],.02,P,14,6));return G(L)};
 // 分離式冷氣室外機：出風口的網罩和扇葉、側邊百葉、牆上的 L 型架、冷媒管
 o.ac=()=>{const W=0xe9e7e1,D=0x26292b,K=0x34383a,M=0x8d9296,x=-.1,y=.33,L=[rbox(-.42,.42,.04,.62,.03,.33,W,.018),box(-.43,.43,.605,.63,.02,.34,0xdedbd3)];
  L.push(vcol(new THREE.CircleGeometry(.245,22).translate(x,y,.3315),D));for(let i=0;i<5;i++){const g=new THREE.PlaneGeometry(.1,.19,1,1);g.rotateY(.5);g.translate(0,.125,0);g.rotateZ(i*1.2566);g.translate(x,y,.34);L.push(vcol(g,0x5a6063))}L.push(vcol(new THREE.CircleGeometry(.05,10).translate(x,y,.352),0x6a7073));
  for(const r of[.075,.11,.145,.18,.215])L.push(ring(r,r+.007,.36,x,y,0xcfccc4,20));L.push(ring(.243,.268,.352,x,y,W,22));for(let i=0;i<8;i++){const g=new THREE.PlaneGeometry(.009,.2);g.translate(0,.15,0);g.rotateZ(i*.7854);g.translate(x,y,.361);L.push(vcol(g,0xcfccc4))}
  for(let i=0;i<9;i++)L.push(box(.2,.38,.12+i*.045,.135+i*.045,.329,.337,0xc4c1b9));for(let i=0;i<8;i++)L.push(box(-.428,-.418,.13+i*.055,.15+i*.055,.08,.29,K));L.push(box(.2,.34,.54,.58,.33,.334,0x4a6a96));
  for(const a of[-.28,.28])L.push(box(a-.02,a+.02,0,.04,-.2,.36,M),box(a-.02,a+.02,-.32,.04,-.2,-.17,M),bar([a,-.28,-.18],[a,0,.26],.013,M,4));
  L.push(tube([[.42,.2,.16],[.52,.2,.14],[.55,.08,.02],[.54,-.05,-.12],[.52,-.1,-.2]],.026,0xe3e1db,10,6),tube([[.42,.13,.2],[.49,.1,.18],[.5,-.1,.02],[.47,-.4,-.14],[.47,-.75,-.17]],.011,0xb9bcba,10,5));return G(L)};
 // 護欄柱
 o.bollard=()=>{const S=0x3a3f43;return G([lathe([[0,0],[.15,0],[.15,.018],[.105,.03],[.1,.06],[.095,.8],[.1,.81],[.1,.84],[.088,.86],[.086,.9],[.066,.945],[.03,.965],[0,.968]],S,18),cyl(.0985,.0985,.07,0,.68,0,0xe9e9e6,18,true),cyl(.0985,.0985,.035,0,.61,0,0xd8a51e,18,true),...[0,1,2,3].map(i=>cyl(.012,.012,.012,Math.cos(i*1.57+.78)*.127,.018,Math.sin(i*1.57+.78)*.127,0x9ea3a6,6))])};
 // 長椅：木條座面和靠背、鑄鐵側架、扶手
 o.bench=(back=true)=>{const I=0x2f3437,L=[],w=[0xa06f42,0x946339,0xa8784a,0x98693d,0xa27145];[-.2,-.105,-.01,.085,.18].forEach((z,i)=>L.push(rbox(-.88,.88,.43+(i===4?-.008:0),.465+(i===4?-.008:0),z-.04,z+.04,w[i],.007)));
  if(back)[[.56,-.235],[.665,-.258],[.77,-.282]].forEach(([y,z],i)=>{const g=rbox(-.88,.88,-.042,.042,-.016,.016,w[i+1],.006);g.rotateX(-.2);g.translate(0,y,z);L.push(g)});
  for(const x of[-.72,0,.72]){L.push(tube([[x,0,.21],[x,.2,.17],[x,.38,.17],[x,.42,.1],[x,.42,-.1],[x,.41,-.2]],.026,I,12,6),tube(back?[[x,0,-.27],[x,.2,-.2],[x,.42,-.21],[x,.62,-.265],[x,.83,-.315]]:[[x,0,-.21],[x,.2,-.17],[x,.41,-.18]],.026,I,12,6),box(x-.035,x+.035,0,.012,.15,.27,I),box(x-.035,x+.035,0,.012,-.3,-.18,I));if(!x)for(const z of[-.17,.17])L.push(bar([-.72,.2,z],[.72,.2,z],.013,I,5));if(x&&back)L.push(tube([[x,.42,.19],[x,.6,.2],[x,.65,.14],[x,.65,-.1],[x,.62,-.26]],.016,I,12,6))}return G(L)};
 // 樹穴座椅：花崗石圈，上面一圈放射狀木條
 o.pit=()=>{const L=[];for(let i=0;i<16;i++){const a=i/16*6.2832,b=a+6.2832/16-.012,s=[[1.42,.0],[1.42,.38],[1.0,.38],[1.0,0]],p=[],q=(r,h,t)=>[Math.cos(t)*r,h,Math.sin(t)*r],f=(A,B,C2,D)=>p.push(...A,...B,...C2,...A,...C2,...D);for(let k=0;k<3;k++){const[r,h]=s[k],[u,v]=s[k+1];f(q(r,h,a),q(u,v,a),q(u,v,b),q(r,h,b))}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();L.push(vcol(g,[0xaaa59b,0xa29d93,0xb1aca2][i%3]))}
  for(let i=0;i<44;i++){const a=i/44*6.2832,g=new THREE.BoxGeometry(.4,.045,.145);g.translate(1.22,.41,0);g.rotateY(a);L.push(vcol(g,[0x9c6b3f,0xa57546,0x92633a][(i*7)%3]))}L.push(cyl(1.0,1.0,.03,0,.27,0,0x5a4632,24));return G(L)};
 // 花台：洗石子箱體，外緣有壓頂和底座
 o.planter=()=>{const c=0xb9b4aa,d=0xa9a49a,t=0xc6c1b7;return G([rbox(-1.14,1.14,.05,.5,-.54,.54,c,.02),box(-1.1,1.1,0,.06,-.5,.5,d),rbox(-1.2,1.2,.48,.57,-.6,-.46,t,.015),rbox(-1.2,1.2,.48,.57,.46,.6,t,.015),rbox(-1.2,-1.06,.48,.57,-.47,.47,t,.015),rbox(1.06,1.2,.48,.57,-.47,.47,t,.015),box(-1.07,1.07,.5,.525,-.47,.47,0x4a3a2c),...[-.38,.38].map(x=>box(x-.008,x+.008,.08,.47,-.545,.545,0x8f8a81))])};
 // YouBike 2.0 車柱：細柱、斜面燈頭、鎖扣座
 o.dock=()=>{const S=0xc9cdcf,K=0x24282b,h=rbox(-.075,.075,-.05,.05,-.1,.1,0xeceae2,.02);h.rotateX(.5);h.translate(0,.82,.0);const p=box(-.055,.055,.05,.056,-.08,.045,0x1a2540);p.rotateX(.5);p.translate(0,.82,0);const l=box(-.05,.05,.05,.057,.055,.085,0x7fd07a);l.rotateX(.5);l.translate(0,.82,0);
  return G([rbox(-.05,.05,0,.8,-.045,.045,S,.014),box(-.1,.1,0,.015,-.1,.1,0x8d9296),h,p,l,rbox(-.045,.045,.56,.68,.03,.13,K,.01),box(-.035,.035,.44,.5,.045,.049,0xe0a82e)])};
 // YouBike 2.0 單車：象牙白低跨車架、芥末黃土除和鏈蓋、前籃、車把上的車機
 o.bike=()=>{const W=0xf0ede1,Y=0xdba21f,K=0x1c1e20,A=0xb8bdc0,L=[],R=.31,zr=-.53,zf=.55,y=.33;
  for(const z of[zr,zf]){const t=new THREE.TorusGeometry(R,.022,7,26).rotateY(Math.PI/2).translate(0,y,z),m=new THREE.TorusGeometry(R-.026,.011,4,26).rotateY(Math.PI/2).translate(0,y,z);L.push(vcol(t,K),vcol(m,A),vcol(new THREE.CylinderGeometry(.035,.035,.1,10).rotateZ(Math.PI/2).translate(0,y,z),0x777d81));for(let i=0;i<14;i++){const a=i*.4488,s=i%2?.03:-.03;L.push(bar([s,y,z],[0,y+Math.sin(a)*(R-.03),z+Math.cos(a)*(R-.03)],.0022,A,3))}
   // mudguard
   const p=[],a0=z===zr?.1:.55,a1=z===zr?2.9:2.75;for(let i=0;i<12;i++){const u=a0+(a1-a0)*i/12,v=a0+(a1-a0)*(i+1)/12,q=(t,s)=>[s*.035,y+Math.sin(t)*(R+.045-Math.abs(s)*.012),z+Math.cos(t+(z===zr?0:0))*(R+.045-Math.abs(s)*.012)];for(const[s,e]of[[-1,0],[0,1]]){const a=q(u,s),b=q(v,s),c=q(v,e),d=q(u,e);p.push(...a,...b,...c,...a,...c,...d,...a,...c,...b,...a,...d,...c)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();L.push(vcol(g,Y))}
  // rear wheel side guard, white
  for(const s of[-1,1]){const g=new THREE.CircleGeometry(R-.01,18,.25,2.65);g.rotateY(s*Math.PI/2);g.translate(s*.045,y+.005,zr);L.push(vcol(g,W))}
  const H=[0,.86,.36],B=[0,.3,-.06];
  L.push(tube([[0,.78,.385],[0,.56,.26],[0,.36,.08],[0,.31,-.07]],.036,W,14,8),tube([[0,.31,-.06],[0,.5,-.14],[0,.66,-.2]],.026,W,6,7),bar([0,.64,-.195],[0,.86,-.27],.015,A,7),bar([0,.7,.41],[0,.94,.325],.03,W,8),bar([0,.92,.33],[0,1.04,.29],.016,A,7));
  for(const s of[-1,1])L.push(bar([s*.05,.33,zr],[s*.02,.31,-.08],.012,W,5),bar([s*.05,.33,zr],[s*.02,.6,-.18],.011,W,5),bar([s*.055,.33,zf],[s*.05,.68,.425],.014,W,6),tube([[0,1.04,.29],[s*.16,1.06,.3],[s*.27,1.05,.22],[s*.3,1.04,.12]],.012,A,10,6),bar([s*.297,1.041,.14],[s*.305,1.04,.02],.018,K,7),bar([s*.25,1.03,.27],[s*.3,1.0,.16],.006,K,4),
   bar([s*.02,.31,-.06],[s*.1,.31+s*.12,-.06+s*.1],.011,A,5),rbox(s*.1+(s>0?0:-.09),s*.1+(s>0?.09:0),.30+s*.12,.32+s*.12,-.1+s*.1,-.02+s*.1,K,.006));
  L.push(rbox(.03,.055,.24,.38,zr+.02,.02,Y,.01),vcol(new THREE.CylinderGeometry(.085,.085,.03,14).rotateZ(Math.PI/2).translate(.045,.31,-.06),Y));
  {const s=new THREE.SphereGeometry(1,12,8);const p=s.attributes.position;for(let i=0;i<p.count;i++){const t=p.getZ(i);p.setXYZ(i,p.getX(i)*(.045+.055*Math.max(0,-t+.25)),p.getY(i)*.035,t*.135)}s.computeVertexNormals();s.translate(0,.885,-.27);L.push(vcol(s,K))}
  // terminal on the handlebar, front basket, lamp, bell, kickstand
  {const g=rbox(-.075,.075,-.03,.03,-.055,.055,K,.012);g.rotateX(.45);g.translate(0,1.075,.33);L.push(g);const q=box(-.058,.058,.03,.032,-.04,.025,0x24406a);q.rotateX(.45);q.translate(0,1.075,.33);L.push(q)}
  {const c=0x3a3e41,b=(x,yy,z)=>[x*(.13+.05*yy),.72+yy*.25,.5+(z*.5+.5)*(.2+.06*yy)-.02],r=.0055;L.push(rbox(-.13,.13,.71,.725,.48,.68,c,.004));for(const yy of[.33,.66,1])for(const[p,q]of[[[-1,-1],[1,-1]],[[1,-1],[1,1]],[[1,1],[-1,1]],[[-1,1],[-1,-1]]])L.push(bar(b(p[0],yy,p[1]),b(q[0],yy,q[1]),yy===1?.009:r,c,4));for(let i=0;i<=6;i++){const t=-1+i/3;L.push(bar(b(t,0,1),b(t,1,1),r*.8,c,3),bar(b(t,0,-1),b(t,1,-1),r*.8,c,3));if(i%2===0)L.push(bar(b(1,0,t),b(1,1,t),r*.8,c,3),bar(b(-1,0,t),b(-1,1,t),r*.8,c,3))}const f=box(-.13,.13,.76,.9,.72,.724,Y);L.push(f)}
  L.push(vcol(new THREE.CylinderGeometry(.03,.035,.05,10).rotateX(Math.PI/2).translate(0,.665,.49),0xf4f4ee),box(-.025,.025,.6,.65,-.625,-.6,0xb3261e),bar([-.05,.3,-.3],[-.13,.03,-.36],.009,K,5));return G(L)};
 // 候車亭骨架（和 bus_stops.js 的尺寸相同，+z 朝馬路）：圓角屋頂、排水邊、格柵椅、路線圖框、垃圾桶
 o.shelter=()=>{const S=0x5c6469,R=0x7e878c,A=0xb9bec1,L=[rbox(-2.72,2.72,2.6,2.68,-.8,1.0,R,.03),rbox(-2.76,2.76,2.54,2.7,.95,1.03,S,.015),rbox(-2.76,2.76,2.54,2.7,-.84,-.77,S,.015),box(-2.6,2.6,2.585,2.6,-.72,.92,0xdfe2e3)];
  for(const x of[-2.55,0,2.55])L.push(rbox(x-.045,x+.045,0,2.56,-.73,-.64,S,.01),box(x-.09,x+.09,0,.02,-.78,-.59,S),tube([[x,2.1,-.68],[x,2.4,-.6],[x,2.54,-.25],[x,2.57,.4]],.022,S,10,6),...[-.06,.06].map(d=>cyl(.012,.012,.02,x+d,.02,-.62,A,6)));
  L.push(box(-2.55,2.55,.29,.33,-.705,-.655,S),box(-2.55,2.55,2.18,2.22,-.705,-.655,S),box(-2.55,2.55,1.2,1.225,-.695,-.665,S));for(const x of[-1.27,1.27])L.push(box(x-.012,x+.012,.31,2.2,-.692,-.668,S));
  for(let i=0;i<6;i++)L.push(rbox(-2,1.4,.445,.47,-.57+i*.062,-.525+i*.062,A,.006));for(const x of[-1.7,-.3,1.1])L.push(tube([[x,0,-.38],[x,.3,-.4],[x,.42,-.4]],.026,S,5,6),box(x-.02,x+.02,.415,.446,-.58,-.22,S),box(x-.07,x+.07,0,.012,-.45,-.31,S));for(const x of[-.87,.3])L.push(tube([[x,.46,-.54],[x,.64,-.52],[x,.66,-.4],[x,.64,-.27],[x,.46,-.25]],.012,S,10,5));
  // route map case
  L.push(rbox(1.62,2.42,.75,2.05,-.655,-.6,S,.012),box(1.68,2.36,.81,1.99,-.602,-.597,0xf3f3ee),box(1.68,2.36,1.83,1.99,-.598,-.594,0x1d5fa8));for(let i=0;i<7;i++)L.push(box(1.74,2.3-(i*37%5)*.07,1.72-i*.125,1.745-i*.125,-.598,-.5945,[0x3a4450,0xb3402f,0x3a4450,0x2f7d4f][i%4]));return G(L)};
 // 東區候車亭（6.4 公尺，玻璃屋頂，+z 朝馬路）：鋼樑、玻璃夾件、格柵椅、端牆站牌框、垃圾桶。玻璃另外畫
 o.shelterE=()=>{const S=0x6c7378,D=0x3b4145,A=0xb7bcc0,W=0xa06f42,L=[rbox(-3.3,3.3,2.6,2.76,.9,1.0,S,.015),rbox(-3.3,3.3,2.6,2.76,-1.3,-1.2,S,.015),box(-3.2,3.2,2.62,2.67,-.17,-.12,S),box(-3.3,3.3,2.56,2.6,.93,.99,D)];
  for(let i=0;i<=6;i++){const x=-3.1+i*3.1/3;L.push(box(x-.025,x+.025,2.66,2.735,-1.22,.93,S));for(const z of[-.9,-.15,.6])L.push(cyl(.035,.035,.02,x,2.79,z,A,8))}
  for(const x of[-3.1,0,3.1]){L.push(rbox(x-.06,x+.06,0,2.62,-1.26,-1.14,S,.012),box(x-.11,x+.11,0,.018,-1.31,-1.09,D),tube([[x,1.95,-1.16],[x,2.32,-1.0],[x,2.54,-.6],[x,2.6,.1]],.028,S,10,6));for(const a of[-.085,.085])for(const z of[-1.285,-1.115])L.push(cyl(.012,.012,.02,x+a,.018,z,A,6))}
  L.push(box(-3.05,3.05,.17,.21,-1.245,-1.195,S),box(-3.05,3.05,2.3,2.34,-1.245,-1.195,S));for(const x of[-1.55,1.55])L.push(box(x-.012,x+.012,.2,2.31,-1.235,-1.205,S));for(const x of[-2.9,-1.7,-1.4,-.2,.2,1.4,1.7,2.9])for(const y of[.45,2.05])L.push(box(x-.035,x+.035,y-.03,y+.03,-1.24,-1.19,A));
  for(let i=0;i<6;i++)L.push(rbox(-2.4,1.2,.46,.488,-1.1+i*.068,-1.045+i*.068,i%5?W:0x8f633a,.007));for(const x of[-2.1,-.6,.9])L.push(box(x-.03,x+.03,.41,.46,-1.12,-.68,S),tube([[x,0,-.86],[x,.25,-.89],[x,.42,-.89]],.032,S,5,7),box(x-.09,x+.09,0,.015,-.96,-.76,D));for(const x of[-1.35,.15])L.push(tube([[x,.48,-1.06],[x,.68,-1.04],[x,.7,-.9],[x,.68,-.76],[x,.48,-.74]],.014,S,10,6));
  // 端牆的站牌框、屋頂下的燈條、站牌桿底座、分類垃圾桶
  L.push(box(3.1,3.165,.44,.5,-.98,.54,D),box(3.1,3.165,2.4,2.46,-.98,.54,D),box(3.1,3.165,.44,2.46,-.98,-.92,D),box(3.1,3.165,.44,2.46,.48,.54,D),box(3.1,3.15,.5,2.4,-.93,.49,0xe6e8e6),box(3.09,3.15,0,.44,-.95,-.88,D),box(3.09,3.15,0,.44,.43,.5,D),box(-2.8,2.8,2.585,2.615,-.17,-.09,0xf4f4ee),cyl(.12,.12,.02,-3.9,0,.5,D,12));
  for(const[x,c]of[[1.75,0x2f6f4a],[2.2,0x35648c]])L.push(rbox(x-.19,x+.19,.05,.86,-1.08,-.72,0x8d9396,.02),rbox(x-.2,x+.2,.86,.92,-1.09,-.71,c,.02),box(x-.12,x+.12,.68,.78,-.722,-.714,0x1b1e20),box(x-.15,x+.15,0,.05,-1.04,-.76,D));return G(L)};
 // 地上式消防栓：法蘭、螺栓、兩個出水口（帽蓋和鏈條）、頂部方鈕
 o.hydrant=()=>{const R=0xb3201c,D=0x8f1815,A=0xb9bec1,L=[lathe([[0,0],[.155,0],[.155,.03],[.11,.04],[.1,.07],[.095,.2],[.095,.42],[.1,.45],[.1,.56],[.095,.6],[.13,.605],[.13,.64],[.105,.65],[.1,.69],[.075,.73],[.035,.75],[0,.752]],R,18),box(-.024,.024,.745,.79,-.024,.024,A)];
  for(let i=0;i<6;i++){const a=i*1.0472;L.push(cyl(.013,.013,.018,Math.cos(a)*.134,.03,Math.sin(a)*.134,A,6),cyl(.01,.01,.012,Math.cos(a+.5)*.117,.64,Math.sin(a+.5)*.117,A,6))}
  const cap=(ry,r,l)=>{const g=[vcol(new THREE.CylinderGeometry(r,r*1.1,l,12).rotateX(Math.PI/2).translate(0,.52,.09+l/2),D),vcol(new THREE.CylinderGeometry(r*1.22,r*1.22,.035,12).rotateX(Math.PI/2).translate(0,.52,.1+l),A),box(-.016,.016,.504,.536,.115+l,.14+l,A)];g.forEach(q=>q.rotateY(ry));return g};L.push(cap(Math.PI/2,.05,.05),cap(-Math.PI/2,.05,.05),cap(0,.062,.055));
  for(const s of[-1,1])L.push(tube([[s*.16,.47,.02],[s*.13,.39,.06],[s*.1,.42,.05]],.004,A,6,3));return G(L)};
 // ---- 號誌和燈桿（尺寸和 lamps_signals.js、lamp_model.js 的簡單版相同，發光面沿用那邊的） ----
 const N0=0x202326,N1=0x15171a,both=g=>{const p=g.index?g.toNonIndexed():g.clone(),q=p.clone(),a=q.attributes.position,n=q.attributes.normal;for(let i=0;i<a.count;i+=3){for(const t of[a,n]){const x=[t.getX(i+1),t.getY(i+1),t.getZ(i+1)];t.setXYZ(i+1,t.getX(i+2),t.getY(i+2),t.getZ(i+2));t.setXYZ(i+2,...x)}}for(let i=0;i<n.count;i++)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));return[p,q]};
 // 三色燈頭：三扇燈門、門鉸鏈、長遮光罩（裡外都看得到）、背板、吊架
 o.signal=()=>{const L=[rbox(-.63,.63,-.215,.215,-.1,.07,N0,.03)];for(const x of[-.4,0,.4]){L.push(rbox(x-.192,x+.192,-.195,.195,.055,.098,N1,.012),ring(.15,.172,.1,x,0,0x30353a,24));for(const v of both(new THREE.CylinderGeometry(.172,.182,.27,20,1,true,-Math.PI*.66,Math.PI*1.32).rotateX(-Math.PI/2).rotateZ(Math.PI).translate(x,0,.235)))L.push(vcol(v,N1));for(const y of[-.12,.12])L.push(cyl(.011,.011,.05,x+.197,y-.025,.085,0x6d7275,6));L.push(cyl(.012,.012,.02,x-.17,.16,.09,0x8d9296,6))}
  for(const x of[-.2,.2])L.push(box(x-.006,x+.006,-.2,.2,.06,.09,0x3a3f43));L.push(box(-.56,.56,.215,.245,-.07,.0,POLEC));for(const x of[-.3,.3])L.push(rbox(x-.03,x+.03,.2,.38,-.075,-.015,POLEC,.008),box(x-.055,x+.055,.32,.44,-.1,.01,0x868c8f));L.push(tube([[.5,.1,-.09],[.56,.24,-.12],[.5,.36,-.08],[.38,.4,-.04]],.012,0x16181a,10,5));return G(L)};
 // 行人號誌：兩格燈箱、遮光罩、上下兩支托架和抱箍
 o.pedSignal=()=>{const L=[rbox(-.18,.18,-.35,.35,-.1,.07,N0,.022)];for(const y of[.175,-.175]){L.push(rbox(-.165,.165,y-.16,y+.16,.055,.1,N1,.01));const t=y+.155;L.push(box(-.172,.172,t,t+.014,.09,.27,N1));for(const s of[-1,1]){const g=new THREE.BufferGeometry(),x=s*.168;g.setAttribute('position',new THREE.Float32BufferAttribute([x,t,.09,x,t,.27,x,y-.13,.09,x,t,.27,x,t-.09,.25,x,y-.13,.09],3));g.computeVertexNormals();for(const v of both(g))L.push(vcol(v,N1))}for(const e of[-.09,.09])L.push(cyl(.009,.009,.045,.172,y+e-.02,.08,0x6d7275,6))}
  for(const y of[.2,-.22])L.push(bar([0,y,-.09],[0,y,-.24],.022,POLEC,8),cyl(.152,.152,.07,0,y-.035,-.32,0x868c8f,14),box(-.05,.05,y-.03,y+.03,-.2,-.165,0x868c8f));L.push(tube([[.08,-.35,-.02],[.09,-.45,-.08],[.04,-.5,-.17],[.02,-.42,-.19]],.011,0x16181a,8,5));return G(L)};
 // 桿腳：法蘭、加勁板、螺栓和螺帽、檢修口蓋
 const foot=(r,c=POLEC)=>{const L=[rbox(-.24,.24,.165,.205,-.24,.24,0x8b9092,.008),cyl(r+.02,r+.008,.06,0,.2,0,c,14)];for(let i=0;i<4;i++){const a=i*Math.PI/2,x=Math.cos(a),z=Math.sin(a),g=new THREE.BufferGeometry(),q=(d,y,e)=>[x*d-z*e,y,z*d+x*e],T=[q(r-.02,.2,-.006),q(.215,.2,-.006),q(r-.02,.4,-.006)],U=[q(r-.02,.2,.006),q(.215,.2,.006),q(r-.02,.4,.006)];g.setAttribute('position',new THREE.Float32BufferAttribute([...T[0],...T[2],...T[1],...U[0],...U[1],...U[2],...T[1],...T[2],...U[2],...T[1],...U[2],...U[1]],3));g.computeVertexNormals();L.push(vcol(g,c));const b=a+Math.PI/4,bx2=Math.cos(b)*.255,bz=Math.sin(b)*.255;L.push(cyl(.026,.026,.028,bx2,.205,bz,HWDK,6),cyl(.013,.013,.07,bx2,.205,bz,0xa9adaf,7),cyl(.036,.036,.006,bx2,.203,bz,0x9da2a5,10))}
  L.push(rbox(-.065,.065,.78,1.12,-r-.012,-r+.03,0x858b8e,.012),cyl(.009,.009,.012,0,1.08,-r-.014,HWDK,6));return L};
 // 號誌桿：圓錐桿、桿帽、控制箱（門縫、鎖、散熱孔、抱箍）、懸臂法蘭
 o.signalPole=()=>{const r=.145,L=[foot(.15),poleRun([[0,.2,0,.15],[0,6.9,0,.105]],POLEC,14),vcol(new THREE.SphereGeometry(.112,14,5,0,6.3,0,1.6).translate(0,6.9,0),0x868c8f)];
  L.push(rbox(-.17,.17,1.27,1.76,.13,.33,0xb3b7b4,.014),rbox(-.185,.185,1.755,1.785,.115,.35,0x9da29f,.008),rbox(-.15,.15,1.3,1.73,.325,.338,0xbcc0bd,.006),box(.105,.125,1.48,1.56,.337,.35,0x3a3f43),box(-.1,.02,1.62,1.69,.3385,.3395,0xe8c33a));for(let i=0;i<5;i++)L.push(box(-.08,.08,1.34+i*.018,1.348+i*.018,.3385,.34,0x7a7f7c));for(const y of[1.36,1.67])L.push(cyl(r+.012,r+.012,.035,0,y,0,0x7d8386,14),box(-.03,.03,y,y+.035,.13,.16,0x7d8386));
  L.push(tube([[.1,1.27,.22],[.1,1.1,.2],[.1,.9,.15],[.1,.3,.12]],.016,0x6d7376,8,5),cyl(.125,.125,.3,0,6.2,0,0x868c8f,14),cyl(.128,.128,.06,0,5.72,0,0x868c8f,14));return G(L)};
 // 路燈：桿腳、桿身、彎臂抱箍、LED 燈頭（散熱鰭片、燈框、光感應器）
 o.lamp=()=>{const arm=[];for(let i=0;i<=12;i++){const t=i/12,u=1-t;arm.push([0,u*u*8+2*u*t*9.05+t*t*8.98,2*u*t*.35+t*t*1.72,.062-.018*t])}
  const L=[foot(.13),poleRun([[0,.2,0,.13],[0,2.6,0,.115],[0,8,0,.07]],POLEC,14),poleRun(arm,POLEC,10),cyl(.075,.075,.09,0,7.95,0,0x868c8f,12),cyl(.122,.122,.04,0,2.58,0,0x868c8f,14)];
  const hd=new THREE.SphereGeometry(1,16,8,0,6.2832,0,1.5708);hd.scale(.18,.095,.46);hd.translate(0,8.925,2.13);L.push(vcol(hd,0xa6acaf),lathe([[0,-.02],[.97,-.02],[1,0],[1,.03],[.96,.04]],0x8b9194,16).scale(.185,1,.47).translate(0,8.905,2.13));for(let i=-3;i<=3;i++)L.push(box(i*.035-.004,i*.035+.004,8.95,9.045-Math.abs(i)*.007,1.8,2.12,0x7b8285));
  L.push(rbox(-.05,.05,8.92,9.03,1.55,1.78,POLEC,.012),cyl(.03,.035,.06,0,9.03,1.98,0x2f3437,8),rbox(-.055,.055,1.68,1.83,-.132,-.115,0x1d5fa8,.004),box(-.04,.04,1.74,1.8,-.1345,-.132,0xf2f3f1));
  // 桿腳上方的防撞反光貼
  for(let i=0;i<4;i++)L.push(cyl(.1305-i*.0013,.1318-i*.0013,.075,0,.5+i*.075,0,i%2?0x26292b:0xe0b020,14,true));return G(L)};
 // ---- 人行道上的箱體（+z 是門，正面的圖在 street_boxes.js） ----
 // 變電箱：水泥基座、箱體、出簷斜頂、側邊百葉、門把和鎖、吊耳
 o.xfmr=()=>{const C1=0x8fa58c,C2=0x7f967c,D=0x3d4a3e,L=[rbox(-.8,.8,-.06,.1,-.43,.43,0xaaa69c,.015),rbox(-.73,.73,.1,1.27,-.37,.37,C1,.015),rbox(-.71,.71,.13,1.25,.36,.4,C2,.008)];
  {const g=rbox(-.79,.79,0,.05,-.46,.46,C2,.012);g.rotateX(.045);g.translate(0,1.285,0);L.push(g)}for(const s of[-1,1]){for(let i=0;i<9;i++)L.push(box(s*.733-.008,s*.733+.008,.78+i*.045,.8+i*.045,-.25,.25,D));L.push(rbox(s*.735-.012,s*.735+.012,.2,.62,-.26,.26,C2,.006),cyl(.018,.018,.05,s*.6,1.31,-.3,0x9ba09b,8),cyl(.018,.018,.05,s*.6,1.31,.3,0x9ba09b,8));for(const y of[.3,1.08])L.push(cyl(.014,.014,.09,s*.715,y,.395,D,7))}
  for(let i=0;i<10;i++)L.push(box(-.55,.55,.3+i*.08,.325+i*.08,-.378,-.37,D));L.push(rbox(.045,.075,.66,.84,.402,.44,0x9ba09b,.008),rbox(.035,.1,.56,.63,.4,.43,0xb7a04a,.008));return G(L)};
 // 電信箱：鐵皮雙門、雨遮頂、百葉、底座
 o.telecom=()=>{const C1=0xa9aeac,C2=0x969c9a,D=0x4a504f,L=[rbox(-.46,.46,-.06,.12,-.27,.27,0xa39f95,.012),rbox(-.42,.42,.12,1.28,-.23,.23,C1,.012),rbox(-.4,.4,.14,1.26,.22,.25,C2,.006),rbox(-.47,.47,1.28,1.34,-.28,.29,C2,.014)];for(const s of[-1,1]){for(let i=0;i<6;i++)L.push(box(s*.422-.005,s*.422+.005,.95+i*.04,.968+i*.04,-.15,.15,D));for(const y of[.25,1.05])L.push(cyl(.012,.012,.08,s*.408,y,.248,D,7))}L.push(rbox(.02,.045,.64,.8,.252,.28,D,.006),bar([-.3,.1,-.24],[-.3,1.1,-.24],.022,0x7d8386,8),box(-.33,-.27,.95,.98,-.27,-.22,0x7d8386));return G(L)};
 // 郵筒：弧形頂的箱身、投信口簷、取信門、底座（顏色由 instanceColor 決定）
 o.mailbox=()=>{const s=new THREE.Shape();s.moveTo(-.25,0);s.lineTo(.25,0);s.lineTo(.25,.9);s.quadraticCurveTo(.25,1.04,.1,1.06);s.lineTo(-.1,1.06);s.quadraticCurveTo(-.25,1.04,-.25,.9);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.42,bevelEnabled:true,bevelThickness:.015,bevelSize:.012,bevelSegments:2,curveSegments:8});g.translate(0,.2,-.215);const L=[vcol(g,0xffffff),rbox(-.22,.22,.02,.2,-.18,.18,0x8a8a8a,.01),box(-.28,.28,-.03,.02,-.25,.25,0xb5b1a7),rbox(-.2,.2,1.015,1.04,.2,.29,0xe6e6e6,.008),cyl(.014,.014,.02,.17,.66,.24,0xc8c8c8,8)];for(const x of[-.235,.235])L.push(box(x-.006,x+.006,.24,1.1,.222,.236,0xd0d0d0));return G(L)};
 return o})();
// 近處精細、遠處簡單的兩組 instancing。視窗每走 25 公尺才更新一次，所以 r0 要比想看清楚的距離多 25
const PRNEAR=QN==='high'?75:50;
const inst2=(near,far,mat,list,set,shadow,r1,farShadow=false)=>{if(!list.length)return;if(QN==='low'){inst(far(),mat,list,set,farShadow,{r1});return}const a=inst(near(),mat,list,set,shadow,{r1:Math.min(PRNEAR,r1)});a.frustumCulled=false;if(r1>PRNEAR)inst(far(),mat,list,set,farShadow,{r0:PRNEAR,r1}).frustumCulled=false};
