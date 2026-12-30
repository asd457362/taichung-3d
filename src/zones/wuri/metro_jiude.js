// ---------- 捷運九德站 (117) over 建國路, exits at 建國路 (2) and at 興華街 behind the railway (1) ----------
// Known: outlines of the platform box, of both exit buildings and of the footbridge over the railway (OpenStreetMap, 國土測繪中心); three floors, ticket hall on the 2nd, side platforms on the 3rd, information desk and toilets inside the hall (the operator's station page);
// from street views of 2023–2025: white panels and long strips of bluish glass, white piers on the median; exit 2 with a light ribbed box over a grey base, small windows, an orange-red corner and climbing plants; exit 1 with white panels, louvred windows along the sloping stair hall, a tall glass lift tower at its east end.
// Estimated: heights, gates, rooms, stairs, lifts, the backs. Frame F as in metro_kit.js: a along the line towards 北屯總站, b to the south
if(MRT&&MSTA[15].far)MFAR(MSTA[15]);else if(MRT){const st=MSTA[15],K=landmarkKit(),{AT,bx,put,rod,lathe,sign,text,hx,ext}=K,F={o:st.o,u:st.u,n:[-st.u[1],st.u[0]],L:90},F2={o:F.o,u:F.n,n:F.u.map(v=>-v),L:90},S0=STNK(K,F),{LO,WF,A,xz,nav,WH,GY,PY,CY,DY,RT,AL,DK,CC1,STL,GL,hit,cells,lid,rail,so,no,at,bk,m,free,slab,slats,room,panel,side,roof,pillar}=MHLL(K,F,st),{gates,booth,tick}=MHLL(K,F2,st),W=WKIT(K,F,st),{wall}=MSTT(K,F),PLT=[0x3c5a26,0x4d7030,0x33501f,0x62803a];
 MTRP.level(K,F,st);
 // ==== white square piers on the median, wide heads
 for(const a0 of[-32,-16,0,16,32]){const q=[0,1.5,-1.5,3,-3].flatMap(e=>[0,.6,-.6,1.2,-1.2,2,-2,2.8,-2.8].map(b=>[a0+e,b])).find(q=>free(...q,.85,.2));if(!q)continue;const[a,b]=q;bx('plain',F,a-.95,a+.95,b-.95,b+.95,0,CY-2,WH.map(v=>v*.9));bx('plain',F,a-1.1,a+1.1,b-1.1,b+1.1,0,.4,CC1);ext('plain',at(a,0),[[-b-1,CY-3.1],[-b+1,CY-3.1],[13,CY-1.9],[13,CY-.8],[-14.6,CY-.8],[-14.6,CY-1.9]],-.95,.95,WH.map(v=>v*.9));hit(a-1,a+1,b-1,b+1,0,CY-2)}
 // ==== ticket hall under the platforms; both exits come in at its west end
 const C0=-38,C1=36,B0=-13,B1=15,N=[-31.8,-23.8],Z=[-31,-24];slab([C0,C1,B0,B1]);bx('plain',F,C0,C1,B0,B1,CY-.85,CY-.7,[.5,.505,.5]);
 const wn=(a0,a1,b)=>{const s=Math.sign(b),n=Math.max(1,Math.round((a1-a0)/7));side([a0,b],[a1,b],n,true)};wn(C0+.1,Z[0],B1-.1);wn(Z[1],C1-.1,B1-.1);wn(C0+.1,N[0],B0+.1);wn(N[1],C1-.1,B0+.1);for(const a of[C0+.1,C1-.1])side([a,B0+.1],[a,B1-.1],5,true);
 for(const[p,q]of[[C0-.1,Z[0]],[Z[1],C1+.1]]){panel(p,q,[B1+.05,CY-.85],[B1+.4,CY+1.15])}for(const[p,q]of[[C0-.1,N[0]],[N[1],C1+.1]])panel(p,q,[B0-.05,CY-.85],[B0-.4,CY+1.15]);panel(C0-.1,C1+.1,[B1+.05,DY-1],[B1-.5,PY+1.3]);panel(C0-.1,C1+.1,[B0-.05,DY-1],[B0-.35,PY+1.3]);
 for(const[a,s]of[[C0-.1,-1],[C1+.1,1]])for(const[y0,y1]of[[CY-.85,CY+1.1],[DY-1,PY+1.1]])MTRP.gate(bx,'alu',F,Math.min(a,a+s*.25),Math.max(a,a+s*.25),B0,B1,y0,y1,WH,DY);
 for(const q of cells(C0,C1,B0,B1,[-1,1].flatMap(s=>MTRP.holes(s))))lid(q,DY-.12,'plainL',[.2,.205,.21],2,-1);slats(C0,C1,B0+.2,B1-.2,DY-.36);
 for(const e of[-1,1]){for(const b of[[B0,-4.75],[4.75,B1]])lid([...(e<0?[C0,-33.2]:[33.2,C1]),...b],PY-.02,'plain',CC1,3);for(const s of[-1,1])bx('alu',F,...(e<0?[C0+.3,-33.4]:[33.4,C1-.3]),...(s>0?[6.4,12.6]:[-12.6,-6.4]),PY,PY+2.6,[.62,.64,.64])}lid([C0,C1,12.7,B1],PY-.05,'plain',CC1,3);
 roof();
 // rooms, toilets, columns
 room(28.5,C1-.3,4,12.7,CY,DY-.4,[.66,.67,.66]);room(28.5,C1-.3,-12.7,-5,CY,DY-.4,[.66,.67,.66]);{const H=bk(28.5,0);for(const[b,n,c]of[[6,'男','#2566ad'],[8.4,'女','#c23a55'],[10.8,'無障礙','#2f7a5a']]){bx('plain',H,b-.55,b+.55,0,.03,CY,CY+2.2,DK);sign(H,b-.4,b+.4,CY+2.35,CY+2.8,.03,text(n,{bg:c,sz:.7}),70)}}
 for(let a=-15;a<27;a+=11.2){lathe('metal',F,a,0,[[.5,CY],[.5,DY]],LO?10:16,AL);hit(a-.45,a+.45,-.45,.45,CY,DY)}
 // gates across the hall: in F2 a = b and b = -a
 gates(6,-3.4,22.4,B0+.2,B1-.2,['月台','往北屯總站・高鐵臺中站'],['出口 1・2','1 興華街　2 建國路']);tick(bk(C0+.35,0),4,[-1,1,-1,1].map((v,i)=>i<2?v*3.4:(i===2?37.1:37.9)));booth(8,11.4,20.4,23.6);
 m.board(-29,-7.6,CY,'b');m.clock(-19,1,CY+2.6,CY+3.3);m.tact(-27.8,-27.2,B0+.3,B1-.3,CY+.013);m.tact(-27.2,-1.8,-.4,.2,CY+.013);for(let i=0;i<4;i++)m.cab(['w1','w2'][i%2],6+i*5,B1-.25,CY+1,3,1.45,'B',.1,DK,.05);
 // ==== exit 2: across the northbound lanes
 const TL=[.71,.73,.73],GR=[.33,.345,.355],OR=hx(0xe8622a),N2=[-33.5,9.6,-34.2,-16.4],tp=17.4;
 W.bridge(...N,-16.4,B0,CY);
 W.exit({r:N2,Y:CY,TP:tp,foot:2,top:-12,sb:-34,lift:[4.6,7.2,-24,-21.4,-1],ys:[GY,CY],LT:CY+3.4,c:TL,j:[.56,.58,.58],jx:.42,rib:true,nr:'2',to:'建國路',g:{a1:[[-32.8,-27.4],[-25.6,-18]],b1:[[0,8.4]]},u:{b1:[N]},
  win:(k,L)=>{const o=[];for(let x=2.2;x+1.5<L-1;x+=4.3)for(const y of[CY+1.1,CY+5])o.push([x,x+1.5,y,y+1.5]);if(k==='b1')o.push([24.5,32.5,CY+.9,CY+2.9]);return o.filter((h,i)=>!o.some((q,j)=>j>i&&h[1]>q[0]-.3&&h[0]<q[1]+.3&&h[3]>q[2]&&h[2]<q[3]))}});
 {const[a0,a1,b0,b1]=N2,fs=[[so(a0,b1),a1-a0,[[a1-9.6-a0,a1-1.2-a0]]],[no(a1,b0),a1-a0,[]],[at(a1,b1),b1-b0,[[1.6,9.2],[11,16.4]]],[bk(a0,b0),b1-b0,[]]];
  // grey tiles up to the 2nd floor, a band above
  fs.forEach(([f,L,op])=>{let p=0;for(const h of[...op,[L,L]]){if(h[0]-p>.2)bx('plain',f,p,h[0],.03,.09,0,4.2,GR);p=h[1]}bx('plain',f,0,L,.03,.14,4.2,CY-1.1,GR);bx('alu',f,-.14,L+.14,.02,.2,CY-1.1,CY-.6,WH);bx('alu',f,-.1,L+.1,-.3,.16,tp,tp+.7,TL)});
  // orange-red corner with the name standing on it
  for(const[f,x0,x1]of[[so(a0,b1),a1-a0-5.4,a1-a0+.16],[at(a1,b1),-.16,3.4]]){bx('plain',f,x0,x1,.1,.24,CY-.6,tp+.2,OR);for(let y=CY+1;y<tp;y+=1.6)bx('plain',f,x0,x1,.24,.26,y,y+.03,[.35,.1,.04])}sign(so(a0,b1),a1-a0-5,a1-a0-.2,CY+5.6,CY+7,.27,text('捷運九德站',{fg:'#fff',sz:.8}),50);sign(at(a1,b1),7,15,CY+5.6,CY+7.2,.05,text('捷運九德站',{fg:'#3c4a44',sz:.8}),50);
  // climbing plants on a net beside the bridge
  {const f=so(a0,b1);if(!LO)for(let x=13;x<26;x+=.7)rod('metal',AT(f,x,.24,.3),AT(f,x,.24,CY-.7),.012,[.5,.51,.5],3);for(let i=0;i<(LO?90:330);i++){const x=13+13*zh(i,1,761),y=.3+(CY-1.4)*Math.pow(zh(i,2,761),1.2),r=.16+.24*zh(i,3,761);bx('plain',f,x-r,x+r,.12,.24+.2*zh(i,4,761),y-r*.6,y+r*.6,hx(PLT[i%4]))}}
  W.name(at(a1,b1),12.4,8,4,'2');for(const[x,z,w]of[[-14,-29,8],[-28,-24,5]]){bx('plain',F,x,x+w,z,z+4,tp,tp+2.2,TL);bx('alu',F,x-.1,x+w+.1,z-.1,z+4.1,tp+2.2,tp+2.4,AL)}}
 // ==== footbridge over 建國路 and the railway to exit 1 at 興華街
 W.bridge(...Z,B1,64.5,CY,{truss:true});for(const b of[17.4,45,62])for(const a of Z){if(!free(a,b,.5,.1))continue;rod('plain',A(a,b,0),A(a,b,CY-1),.42,WH,LO?6:12);hit(a-.45,a+.45,b-.45,b+.45,0,CY-1)}for(const b of[17.4,45,62])bx('plain',F,Z[0]-.6,Z[1]+.6,b-.5,b+.5,CY-1.9,CY-.9,CC1);
 const S2=[-58.5,-15.5,64.5,74];W.exit({r:S2,Y:CY,TP:CY+4.7,foot:-50,top:-36,sb:65.3,lift:[-20.4,-17.8,67.4,70,-1],ys:[GY,CY],LT:CY+3.5,c:WH,nr:'1',to:'興華街・自強街',slope:true,louv:[.7,.72,.72],g:{a0:[[65.4,73.2]],b1:[[-29,-17]]},u:{b0:[Z]},win:(k,L)=>k==='b0'||k==='b1'?[...[1.4,7.2,13,18.8].map(x=>[k==='b1'?x+3:L-x-8.3,k==='b1'?x+8.3:L-x-3,1.3,3.2]),...[0,1,2,3].map(i=>{const x=24.6+i*4.6;return[k==='b1'?x:L-x-4,k==='b1'?x+4:L-x,CY+1,CY+3]}),...[0,1].map(i=>{const x=10.8+i*5.8;return[k==='b1'?x:L-x-5,k==='b1'?x+5:L-x,4.6+i*2.2,6.2+i*2.2]})]:k==='a1'?[[1.6,L-1.6,CY+1,CY+3]]:[]});
 // lift tower: glass between white posts, higher than the building
 {const f=[-21.4,-15.4,66.4,71],y=CY+4.7,T1=CY+9;for(const a of[f[0],f[1]])for(const b of[f[2],f[3]])bx('alu',F,a-.2,a+.2,b-.2,b+.2,y,T1,WH);for(let h=y+1.5;h<T1;h+=1.5)for(const[p,q,r,s]of[[f[0],f[1],f[2],f[2]],[f[0],f[1],f[3],f[3]],[f[0],f[0],f[2],f[3]],[f[1],f[1],f[2],f[3]]])rod('metal',A(p,r,h),A(q,s,h),.05,[.48,.5,.51],4);for(const[p,q,c]of[[[f[0],f[2]],[f[1],f[2]],[0,-50]],[[f[0],f[3]],[f[1],f[3]],[0,50]],[[f[0],f[2]],[f[0],f[3]],[-50,0]],[[f[1],f[2]],[f[1],f[3]],[50,0]]])put('glz',A(...p,y),A(...q,y),A(...q,T1),A(...p,T1),MKUV,GL,A(p[0]-c[0],p[1]-c[1],y));bx('alu',F,f[0]-.5,f[1]+.5,f[2]-.5,f[3]+.5,T1,T1+.35,WH);sign(at(f[1]+.03,(f[2]+f[3])/2),-1.9,1.9,T1-3.6,T1-.3,.05,(k,w,h)=>{k.strokeStyle='#1f7a45';k.lineWidth=h*.12;k.beginPath();k.arc(w*.5-h*.1,h*.5,h*.28,.9,5.4);k.stroke();k.strokeStyle='#79b52c';k.beginPath();k.arc(w*.5+h*.12,h*.5,h*.28,4,8.6);k.stroke()},60)}
 W.name(bk(S2[0],S2[2]),4.8,7,3.7,'1',2);W.name(so(S2[0],S2[3]),35.5,7.4,4,'1',1.8);sign(so(S2[0],S2[3]),25,34,CY+3.2,CY+4.3,.04,text('捷運九德站',{fg:'#3c4a44',sz:.8}),50);
 // ==== pavements, beds with hedges, pillars, lamps
 W.pave([-42,16,-40,-12.5],undefined,q=>q[3]<=N2[2]||q[2]>=N2[3]||q[1]<=N2[0]||q[0]>=N2[1]);W.pave([-66,-8,60,82],undefined,q=>q[3]<=S2[2]||q[2]>=S2[3]||q[1]<=S2[0]||q[0]>=S2[1]);
 const bed=(a0,a1,b0,b1,sd)=>{if(![[a0,b0],[a1,b0],[a0,b1],[a1,b1]].every(p=>free(...p,.2)))return;bx('ashlar',F,a0,a1,b0,b1,GY,GY+.45,[.45,.44,.42]);hit(a0,a1,b0,b1,0,.9);for(let i=0;i<(LO?14:70);i++){const x=a0+.3+(a1-a0-.6)*zh(i,1,sd),z=b0+.3+(b1-b0-.6)*zh(i,2,sd),r=.25+.2*zh(i,3,sd);bx('plain',F,x-r,x+r,z-r,z+r,GY+.4,GY+.75+.4*zh(i,4,sd),hx(PLT[i%4]))}};
 bed(-20,-4,-15.6,-14.2,762);bed(-45,-31,74.6,75.8,763);bed(12.5,14.5,-33,-26,764);pillar(13,-16);pillar(-13,76);for(const[a,b,r]of[[13,-22,0],[-62,69,1.6],[-12,79,1.6]])if(free(a,b,.4))LAMPS.push([...xz(a,b),r,.62]);
 sign(so(0,B1+.42),-4,4,CY-.55,CY+.55,.02,nav('捷運','九德站 Jiude'),70);sign(no(0,B0-.42),-4,4,CY-.55,CY+.55,.02,nav('捷運','九德站 Jiude'),70);
 for(const s of[-1,1]){const I=s>0?'B':'b';m.vend(-24,s*12.4,PY,I,2);m.help(5,s*12.45,PY,I);m.fire(29,s*12.45,PY,I);m.clock(2,s*7.8,PY+2.6,PY+3.3)}
 for(const r of[[C0-3,C1+3,-15,17],[Z[0]-1,Z[1]+1,15,65]])treeBlock([[r[0],r[2]],[r[1],r[2]],[r[1],r[3]],[r[0],r[3]]].map(p=>xz(...p)));
 {const n=(a,b,c,d,y)=>{const p=xz(a,b),q=xz(c,d);NMPATHS.push([p[0],p[1],q[0],q[1],y])};n(-16,-4,24,-4,CY);n(-30,-20,-14,-20,CY);n(-32,-18,8,-22,GY)}
 HZP.push(['捷運九德站','臺中捷運綠線跨在建國路上的車站，二樓是大廳，三樓是月台。二號出口在建國路邊，一號出口要走過跨越臺鐵鐵軌的天橋，到興華街那一側。',[xz(12,-24)[0],8,xz(12,-24)[1]],[46,14,-40],62]);K.done(.35)}
