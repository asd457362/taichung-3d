// ---------- 靈聖宮 on 原子街, and the school car park in front of its side ----------
// Known: outline and roofs (aerial view of 2024), height 20.8 m (3D building model of the land survey); front and porch (street view of November 2024), side towards 民族路 (October 2025).
// Estimated: back, inside behind the porch, reliefs (plain painted panels here), number of parked cars.
if(NSITE&&NSITE.lsg&&AREA.site('zones/north/lingsheng.js')){const LO=QN==='low',K=landmarkKit(),N=NCHK(K),T=TKIT(K,N),G=GKIT(K,N),{AT,put,bx,rod,lathe,sign,text,hx,wf}=K,{under,rect,xz,quad,win}=N,S=NSITE.lsg,
 F=K.face([-710.4,-1362.2],[-691.3,-1369.8],[-697,-1356]),L=F.L,c=L/2,D=14.2,R=TKIT(K,N,{roof:'barrel',tint:[.95,.5,.3],ridge:hx(0xb05a34),edge:hx(0xa8432c),soffit:hx(0x8f2a24)}),RD=hx(0xb8221c),YL=hx(0xe3b23c),CR=hx(0xd9c39a),ST=hx(0x8f908a),BL=hx(0x3f7f9a),GN=hx(0x3f7f58);
 G.clear(S,'pave');treeBlock(rect(F,-1,L+6,-D-1,2.4));under(rect(F,0,L,-D,0));
 // terrace with steps, solid hall behind the open porch
 for(let i=0;i<4;i++)bx('ashlar',F,.2,L-.2,-4.6,1.5-i*.38,i*.15,i*.15+.15,[.86,.78,.68]);
 const B=-4.4,P=rect(F,.2,L-.2,-D,B);solidBlock(P,17);bx('plain',F,.2,L-.2,-D,B,0,12.3,YL);bx('plain',F,.2,L-.2,B-.02,-.5,4.7,12.3,CR);
 // side walls: red posts, small windows; the red annexe with its white grid stands against the lower part of the south-west side
 for(const s of[0,1]){const X=K.sub(F,s?L-.2:.2,-D/2,s?-1:1),w=D/2;for(const a of[-w+.3,0,w-.3])bx('plain',X,a-.28,a+.28,0,.16,0,12.3,RD);for(const y of[7.8,10.1])win(X,w*.35,w*.6,y,y+1.1,98000+y*3+s,.02,hx(0xd8d4c8));for(const y of[4.6,7.3])bx('plain',X,-w,w,0,.12,y,y+.25,RD);
  if(s){const g=text('靈聖宮',{bg:'#3a2a1c',fg:'#f3efe2',f:K.SERIF,sz:.84});sign(X,-1.3,4.7,10.9,12.1,.2,g,60)}}
 T.doors(F,c-6.4,c+6.4,B+.03,.6,4.2,LO?6:10,hx(0x4a1c16));for(const s of[-1,1])bx('ashlar',F,c+s*8-1.3,c+s*8+1.3,B,B+.12,.6,4.2,[.8,.8,.77]);
 // porch: two carved columns of stone in the middle, two red ones with couplets at the corners, lanterns
 for(const s of[-1,1]){T.pole(F,c+s*3.3,-.9,.6,4.7,.46,ST);if(!LO)for(let i=0;i<26;i++){const t=i*.62,y=1.1+i*.13;T.blob(F,c+s*3.3+Math.cos(t)*.5,-.9+Math.sin(t)*.5,y,.15,1.1,1,1,i%5?hx(0xa3a49e):hx(0x7f807a),6)}T.pole(F,c+s*(c-.8),-.9,.6,4.7,.4,RD);sign(F,c+s*(c-.8)-.27,c+s*(c-.8)+.27,1.4,4,-.46,text('靈聖宮',{bg:'#efe6d0',fg:'#8a241c',v:true,f:K.SERIF,sz:.8}),24)}
 for(let i=0;i<9;i++){const a=1.8+(L-3.6)*i/8,b=.1;rod('plain',AT(F,a,b,4.7),AT(F,a,b,4.4),.02,RD,4);lathe('plain',F,a,b,[[.08,4.42],[.28,4.3],[.34,4.08],[.28,3.86],[.08,3.74]],LO?6:12,hx(0xd8352a))}
 // carved lintel, painted reliefs and the name board
 bx('gold',F,0,L,-.7,-.2,4.6,5.2,hx(0xb89a5a));bx('plain',F,.2,L-.2,-.6,-.4,5.2,6.6,BL);for(let i=0;i<=6;i++)bx('gold',F,.2+(L-.4)*i/6-.1,.2+(L-.4)*i/6+.1,-.42,-.3,5.2,6.6,hx(0xc7a24a));sign(F,c-3,c+3,5.25,6.55,-.28,text('靈聖宮',{bg:'#d8b21c',fg:'#8a241c',f:K.SERIF,sz:.86}),56);
 // two pent roofs with brackets, all along the front and round the corners
 const pent=(y,o)=>{T.brackets(F,.2,L-.2,-.45,y-1.25,1.25,1.1);for(const s of[0,1]){const X=K.sub(F,s?L-.2:.2,-2.4,s?-1:1);T.brackets(X,-2,2,.05,y-1.25,1.25,.8)}R.slopes(F,[.4,L-.4,-4.4,-.6],[-o,L+o,-5.6,o+.5],y+1.5,y,.9,[2])};
 pent(7.9,1.35);bx('plain',F,.3,L-.3,-.62,-.45,9.2,9.9,RD);pent(11.1,1.15);
 // terrace with a green balustrade, open hall on red columns, curved roof with a gable at each end
 bx('plain',F,-.1,L+.1,-D-.1,-.2,12.3,12.6,CR);const TG=TKIT(K,N,{stone:GN});TG.ringed(F,[.1,L-.1,-D,-.3],(X,p,q,b)=>TG.rail(X,p,q,b,12.6,1));
 bx('plain',F,4.6,L-4.6,-D+3.2,-3.8,12.6,16.4,hx(0x8f2f28));T.ringed(F,[1.6,L-1.6,-D+1.4,-1.8],(X,p,q,b)=>{const n=Math.max(2,Math.round((q-p)/3.6));for(let i=0;i<n;i++)T.pole(X,p+(q-p)*i/n,b,12.6,16.4,.24,RD);T.brackets(X,p,q,b-.1,15.7,.75,.6);bx('plain',X,p,q,b-.12,b+.12,16.3,16.6,RD)});
 {const i=2.6,e=[.1,L-.1,-D-.1,-.2],m=[e[0]+i,e[1]-i,e[2]+i,e[3]-i];R.slopes(F,m,e,18,16.5,.9);R.gable(F,[m[0]-.4,m[1]+.4,m[2]-.3,m[3]+.3],19.9,17.9,.6,hx(0x9a2a22));T.crest(F,m[0]+.3,m[1]-.3,-D/2-.15,20,.7)}
 // red annexe on the south-west side: white grid below, three windows above; red canopy and tables towards 原子街
 {const X=K.sub(F,L-.2,-D/2,-1),w=5.4,d=4.9;const Q=rect(X,-w,w,0,d);solidBlock(Q,7.4);under(Q);bx('plain',X,-w,w,0,d,0,7.3,RD);bx('plain',X,-w-.1,w+.1,0,d+.1,7.3,7.5,hx(0xd9d6cc));for(let i=0;i<3;i++)win(X,-w+1.6+i*3.4,-w+2.9+i*3.4,5.4,6.4,98020+i,d+.02,hx(0xd8d4c8));if(!LO){for(let i=0;i<=8;i++)bx('metal',X,-w+i*w/4-.03,-w+i*w/4+.03,d+.04,d+.1,.3,4.9,hx(0xd9cfc4));for(let i=0;i<4;i++)bx('metal',X,-w,w,d+.04,d+.1,.6+i*1.4,.66+i*1.4,hx(0xd9cfc4))}
  put('plain',AT(F,L+5,-1.2,3.7),AT(F,L,-1.2,3.7),AT(F,L,1.5,3),AT(F,L+5,1.5,3),MKUV,RD,AT(F,L+2.5,0,30));put('plain',AT(F,L+5,-1.2,3.66),AT(F,L,-1.2,3.66),AT(F,L,1.5,2.96),AT(F,L+5,1.5,2.96),MKUV,hx(0x7a1a16),AT(F,L+2.5,0,-30));for(const a of[L+4.8,L+.2])rod('metal',AT(F,a,1.3,0),AT(F,a,1.3,3),.05,RD,6);for(let i=0;i<3;i++)lathe('plain',F,L+4-i*1.6,1.2,[[.06,2.95],[.24,2.84],[.28,2.66],[.24,2.48],[.06,2.38]],LO?6:10,hx(0xd8352a))}
 // censer and pots before the steps
 lathe('gold',F,c,1.9,[[.3,0],[.42,.25],[.25,.5],[.52,.9],[.6,1.3],[.5,1.4]],LO?8:14,hx(0x6a5a3a));for(const a of[2.2,L-2.2])if(!roadsAt(...xz(F,a,2.1),.5)){lathe('plain',F,a,2.1,[[.24,0],[.34,.45],[.3,.47]],8,hx(0xa8553a));T.blob(F,a,2.1,.95,.5,1.1,1,1,hx(0x4f7a3a),8)}
 // ==== car park of 中教大實小 with paving of red brick, hedge towards the crossing
 {const g=[[-725.6,-1356.4],[-714.6,-1356.4],[-705.6,-1343.4],[-701.6,-1334.2],[-707.6,-1333],[-717.8,-1339.6],[-724.6,-1346]];if(g.every(p=>!roadsAt(...p,.2))){fillPoly(g,.05,'pave',C(0xc99a84));const X=K.face([-724.4,-1355.4],[-716.4,-1356.8],[-716,-1345]);let k=0;for(const[x,z]of[[-722.6,-1353],[-719.9,-1354],[-717.2,-1354.8],[-720.4,-1347.2],[-717.6,-1348.4]]){if(!inPlan(x,z)&&!roadsAt(x,z,2.6))PCAR.push([x,z,Math.atan2(F.n[0],F.n[1])+(k++%2?Math.PI:0)])}
  const H=K.face([-723.8,-1345.2],[-709.4,-1334.8],[-712,-1346]);bx('plain',H,0,H.L*.56,-1.7,-.5,.2,.95,hx(0x5f8038));bx('ashlar',H,-.2,H.L*.56+.2,-1.9,-.3,0,.2,[.7,.66,.6]);ocol(wf(H),0,H.L*.56,-1.7,-.5,0,1)}}
 HZP.push(['靈聖宮','原子街上的廟，門廊前面兩根石雕龍柱，上面疊著兩層飛簷和密密的斗栱，頂樓是綠欄杆圍著的廟亭。正面照 2024 年街景，側面照 2025 年街景，雕刻和彩繪簡化了，背面是推估的。',[-700,8,-1360],[-16,5,-26],62])
 K.done(.25)}
