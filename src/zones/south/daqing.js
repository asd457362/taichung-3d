// ---------- 大慶車站 (elevated since October 2016): two side platforms, hall under the tracks, curved screen of white tubes with the "eye" towards 建國南路 ----------
// Known: outline, platforms, tracks, the street 大慶街 below, washrooms, bicycle stand and the link to the metro (OpenStreetMap, Overture); from visitors' photos of 2016 to 2021 the dark ribbed roof with oval skylights,
// V-shaped struts, orange-red girders, white tube screen, eye-shaped opening with upright tubes and a big ring, glass lift, hall raised above the street, brown stone walls, steel and red seats, lighted white ceiling panels, yellow exit signs, wide ramp.
// Estimated: all heights, the spacing of tubes and bays, the exact place of stairs, gates and rooms, the north side of the hall.
// frame: a east along the track, b south; origin in the middle of the platforms (WDQ in core/west_data.js)
if(WDQ){const K=landmarkKit(),{AT,bx,put,rod,lathe,sub,sign,text,hx,ext}=K,LO=QN==='low',F={o:[WDQ.cx,WDQ.cz],u:WDQ.u,n:[-WDQ.u[1],WDQ.u[0]],L:176},WF=K.wf(F),LP=WDQ.L,{B0,B1}=WDQ,A=(a,b,y)=>AT(F,a,b,y),xz=(a,b)=>{const p=A(a,b,0);return[p[0],p[2]]},W=[1,1,1],
 PY=15.3,HY=1.2,CC=6.4,H0=-76,H1=-13,HB=10.6,RA=84,BAY=8.4,ST=[-46,-18,7.9,10.2],ES=[-46,-18,6.35,7.55],LF=[-50.6,-48,7.4,10],
 CC1=[.42,.415,.395],CC2=[.27,.265,.25],BRN=[.4,.29,.225],BRD=[.2,.145,.115],STL=[.1,.115,.125],GRY=[.26,.285,.3],OR=[.46,.125,.05],ORD=[.25,.065,.028],SS=[.48,.5,.51],WH=[.8,.81,.8],GL=[.8,.93,.93],
 {hit,both,box,cells,lid,rail,glaze}=STNK(K,F),
 HOLE=s=>[ST,ES,LF].map(h=>[h[0],h[1],...both(h[2],h[3],s)]);
 // copies lit by the station's own lamps at night
 {const lit=(m,k)=>{const q=MKSTD({map:LMT[m].map,roughness:.85});q.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\n totalEmissiveRadiance*=vColor.rgb*${k};`)};q.customProgramCacheKey=()=>'lit'+k;TXTM.push(q);return q};for(const[n,m,k]of[['plainL','plain','.9'],['ribL','rib','1.3'],['floorL','ashlar','.8']])if(!LMT[n])LMT[n]=lit(m,k)}
 // ==== piers, clear of 大慶街 and of the stairs
 const free=a=>[-4.6,4.6].every(b=>[[0,0],[1.3,1.3],[1.3,-1.3],[-1.3,1.3],[-1.3,-1.3]].every(([p,q])=>!roadsAt(...xz(a+p,b+q),.3))),PT=[],NECK=[[3.6,0],[5.6,0],[5.6,8.4],[5.75,9.4],[6.3,10.4],[7.3,11.2],[8.4,11.75],[9.9,12.1],[9.9,13.38],[3.6,13.38]];
 for(const a0 of[-85,-68,-53.6,-13.6,5,24,44,64,84]){const a=[0,1,-1,3,-3,6].map(d=>a0+d).find(free);if(a!==undefined)PT.push(a)}
 for(const a of PT)for(const s of[-1,1]){const G=sub(F,a,0,1);ext('plain',G,NECK.map(([b,y])=>[b*s,y]),-.95,.95,CC1);box('plain',a-1.25,a+1.25,3.3,5.9,s,0,.35,CC2);hit(a-1,a+1,...both(3.5,5.7,s),0,12.4);if(!LO)box('plain',a-.962,a+.962,3.6,5.6,s,8.36,8.42,CC2)}
 const DT=STDT(K,F);
 // ==== platforms
 for(const s of[-1,1]){for(const r of cells(-LP,LP,...both(B0,B1,s),HOLE(s))){lid(r,PY,'floorL',[.35,.355,.35],2.4);if(r[3]-r[2]>.01)lid(r,15.04,'plain',ORD,3,-1)}
  const G=(p,q,y0,y1,c=OR)=>box('plain',-LP,LP,p,q,s,y0,y1,c);G(B1,B1+.1,13.3,15.34);G(B1-.1,B1+.34,15.18,15.28);G(B1-.1,B1+.34,13.22,13.32);G(B0-.02,B0+.03,14.25,15.29,ORD);G(B0,B0+.24,PY,PY+.006,[.68,.67,.6]);DT.platform({a0:-LP,a1:LP,tac:[4.5,4.82],s,y:PY,bw:9.95,tray:[5.1,19.1],off:[[-53,-45]],p:{vend:[0,50.4],board:[8.6,-10.9],fire:[16,-58.2],help:[17.3,79],post:[['p2',-69.4],['p4',22.9],['p1',40.2],['p3',61.2]],clock:[-13,30]}});
  for(let a=-LP+1.5;a<LP;a+=LO?6:3){box('plain',a-.025,a+.025,B1+.1,B1+.3,s,13.32,15.18,OR);box('plain',a-.13,a+.13,5.4,a>LF[0]-.3&&a<ST[1]+.3?6.3:B1,s,14.1,15.04,ORD)}
  for(const h of HOLE(s)){for(const e of[0,1]){bx('plain',F,h[e]-(e?0:.06),h[e]+(e?.06:0),h[2],h[3],14.7,PY,ORD);bx('plain',F,h[0],h[1],h[2+e]-(e?0:.06),h[2+e]+(e?.06:0),14.7,PY,ORD)}}
  if(s>0)rail([-LP,s*(B1-.12)],[LP,s*(B1-.12)],PY);else{rail([-82.8,-B1+.12],[LP,-B1+.12],PY);rail([-LP,-B1+.12],[-86.9,-B1+.12],PY)}
  for(const a of[-LP+.05,LP-.05])rail([a,s*B0+s*.3],[a,s*(B1-.12)],PY);walkFloor(WF,-LP,LP,...both(B0-.1,B1,s),PY,HOLE(s));hit(LP,LP+.5,...both(B0-2,B1+.4,s),13,18);hit(-LP-.5,-LP,...both(B0-2,B1+.4,s),13,18);}
 walkFloor(WF,-LP,LP,-B0,B0,14.56);
 // ==== roof: ribbed vault with a row of oval skylights over the tracks
 const RB=12,SKY=3.3,RY=w=>19.3+5*(1-Math.pow(Math.abs(w),2.2)),R=(a,b,d=0)=>A(a,b,RY(b/RB)+d),RC=[.27,.285,.295],RU=[.12,.135,.145],cen=A(0,0,17);
 {const NB=2*RA/BAY,ws=[SKY,5.2,7,8.8,10.6,RB];
  for(let i=0;i<NB;i++){const a0=-RA+i*BAY,a1=a0+BAY,c=(a0+a1)/2,n=LO?16:28;
   for(const s of[-1,1])for(let j=1;j<ws.length;j++){const p=s*ws[j-1],q=s*ws[j],uv=[0,ws[j-1]/2,BAY/2,ws[j]/2];put('rib',R(a0,p,.24),R(a1,p,.24),R(a1,q,.24),R(a0,q,.24),uv,RC,cen);put('ribL',R(a0,p),R(a1,p),R(a1,q),R(a0,q),uv,RU,A(c,p,60))}
   const an=[];for(let k=0;k<n;k++)an.push(k/n*Math.PI*2);const cr=Math.atan2(SKY,BAY/2);an.push(cr,Math.PI-cr,Math.PI+cr,Math.PI*2-cr);an.sort((x,y)=>x-y);
   const sq=t=>{const x=Math.cos(t),z=Math.sin(t),m=Math.max(Math.abs(x)/(BAY/2),Math.abs(z)/SKY);return[c+x/m,z/m]},el=(t,g=0)=>[c+Math.cos(t)*(3.45+g),Math.sin(t)*(2.6+g)];
   an.forEach((t,k)=>{const e=k===an.length-1?an[0]+Math.PI*2:an[k+1];if(e-t<1e-5)return;const p=sq(t),q=sq(e),u=el(t),v=el(e);put('rib',R(...p,.24),R(...q,.24),R(...v,.24),R(...u,.24),[p[0]/2,p[1]/2,v[0]/2,v[1]/2],RC,cen);put('ribL',R(...p),R(...q),R(...v),R(...u),[p[0]/2,p[1]/2,v[0]/2,v[1]/2],RU,A(c,0,60));
    const m=el((t+e)/2,2),o=el((t+e)/2,-2),U=el(t,.22),V=el(e,.22);put('plain',R(...u,-.3),R(...v,-.3),R(...v,.5),R(...u,.5),MKUV,GRY,A(m[0],m[1],24));put('plain',R(...U,.2),R(...V,.2),R(...V,.5),R(...U,.5),MKUV,GRY,A(o[0],o[1],24));put('plain',R(...u,.5),R(...v,.5),R(...V,.5),R(...U,.5),MKUV,[.42,.44,.45],cen)})}
  for(let i=0;i<=NB*(LO?1:2);i++){const a=-RA+i*BAY/(LO?1:2),big=LO||i%2===0,n=12;for(let j=0;j<n;j++){const p=-RB+2*RB*j/n,q=p+2*RB/n;if(!big&&Math.abs(p+q)/2<SKY)continue;rod('metal',R(a,p,-.2),R(a,q,-.2),big?.17:.1,STL,5)}}
  for(const s of[-1,1]){rod('metal',A(-RA,s*RB,19.25),A(RA,s*RB,19.25),.22,GRY,7);rod('metal',R(-RA,s*(SKY+.2),-.3),R(RA,s*(SKY+.2),-.3),.12,STL,5);
   // struts leaning out of a common foot, against the outer edge of the platform
   for(let i=0;i<NB;i++){const c=-RA+(i+.5)*BAY;if(s<0&&c<-80)continue;const b=s*(c>LF[0]-2&&c<ST[1]+1?10.62:9.7);for(const e of[-1,1])rod('metal',A(c+e*.35,b,PY),A(c+e*3.4,s*(RB-.35),19.15),.22,GRY,8);if(Math.abs(b)<10){bx('plain',F,c-.8,c+.8,b-.35,b+.35,PY,PY+.14,STL);hit(c-.8,c+.8,b-.35,b+.35,PY,PY+2)}}
   box('plain',-RA+1,RA-1,4.9,5.3,s,19.1,19.3,[.4,.42,.42]);for(let a=-RA+4;a<RA-3;a+=6){box('lamp',a-1.4,a+1.4,5.02,5.18,s,19.04,19.1,[1,.95,.85]);if(a%12<6)rod('metal',A(a,s*5.1,19.3),R(a,s*5.1,-.1),.03,STL,4)}
   // flat canopy where the platforms run on past the roof
   for(const e of[-1,1])box('rib',Math.min(e*RA,e*(LP+1)),Math.max(e*RA,e*(LP+1)),4,B1+.6,s,20,20.2,RC)}}
 // ==== screen of white tubes from the edge of the roof down over the girders; towards 建國南路 it opens in the shape of an eye
 const EY=[-64,-15],et=a=>(a-EY[0])/(EY[1]-EY[0]),arc=t=>2.6+9.6*Math.pow(Math.max(0,Math.sin(Math.PI*t)),.8),sag=t=>2.6-.9*Math.sin(Math.PI*t),
 low=(a,s)=>{if(s<0)return 13.1;const t=et(a);return t>=0&&t<=1?arc(t):t<0?2.6+10.5*Math.min(1,(EY[0]-a)/19)**.75:2.6+10.5*Math.min(1,(a-EY[1])/13)**.7},
 SF=(a,y,s)=>{const v=(19.5-y)/(19.5-2.6);return A(a,s*(12.2+1.75*Math.sin(Math.PI*Math.min(1,v*.78+.1))-.55),y)};
 for(const s of[-1,1]){const TUBE=[.74,.75,.74],n=LO?90:s>0?300:240,m=LO?3:6;
  for(let i=0;i<n;i++){const a0=-RA-2+(2*RA+4+8)*i/n,q=v=>{const y=19.5-v*17;return[a0-8*v*1.35,y]};let p=[a0,19.5];if(a0>RA+2)continue;
   for(let k=1;k<=m;k++){let c=q(k/m);if(c[0]<-LP)break;const l=low(c[0],s),stop=c[1]<=l;if(stop){let u=0,w=1;for(let j=0;j<12;j++){const h=(u+w)/2,x=[p[0]+(c[0]-p[0])*h,p[1]+(c[1]-p[1])*h];if(x[1]>low(x[0],s))u=h;else w=h}c=[p[0]+(c[0]-p[0])*u,p[1]+(c[1]-p[1])*u]}if(p[1]-c[1]>.02)rod('plain',SF(p[0],p[1],s),SF(c[0],c[1],s),.05,TUBE,LO?3:4);if(stop)break;p=c}}
  // long tubes that carry them: along the lower edge, along the girder, and arcs swinging the other way
  const line=(f,r,k,a0,a1)=>{let p=null;for(let i=0;i<=k;i++){const a=a0+(a1-a0)*i/k,q=SF(a,f(a),s);if(p)rod('plain',p,q,r,WH,6);p=q}};
  line(a=>low(a,s),.13,LO?30:80,-LP+1,RA);for(const y of[15.9,17.8])line(()=>y,.07,LO?8:24,-RA,RA);
  for(let i=0;i<(LO?4:9);i++){const c=-70+i*18;line(a=>Math.max(low(a,s),19.3-6.6*((a-c)/14+.5)**1.6),.1,10,c-6.9,Math.min(RA,c+7))}
  for(let a=-RA;a<=RA;a+=BAY)rod('metal',SF(a,16,s),A(a,s*(B1+.2),14.6),.06,GRY,5)}
 {const E=(t,y)=>A(EY[0]+(EY[1]-EY[0])*t,13.25,y),n=LO?18:44;let p=null,q=null;for(let i=0;i<=n;i++){const t=i/n,u=E(t,arc(t)),v=E(t,sag(t));if(p){rod('plain',p,u,.17,WH,7);rod('plain',q,v,.17,WH,7)}p=u;q=v}
  for(let i=1;i<30;i++){const t=i/30;rod('plain',E(t,sag(t)),E(t,arc(t)),.055,WH,5);if(!LO)for(let y=3.4;y<arc(t)-.4;y+=2.3){const c=E(t,y);bx('metal',{...F,o:[c[0],c[2]]},-.12,.12,-.2,-.05,y-.1,y+.1,SS)}}
  const c=-45.5,r=5,Y=7.1,m=LO?16:36;let o=null;for(let i=0;i<=m;i++){const t=i/m*6.2832,a=c+Math.cos(t)*r*1.12,y=Y+Math.sin(t)*r,u=et(a),k=y>sag(u)&&y<arc(u)+.1?A(a,13.42,y):null;if(o&&k)rod('plain',o,k,.13,WH,6);o=k}
  for(let a=EY[0]+5;a<EY[1];a+=8)rod('metal',A(a,13.25,sag(et(a))),A(a,HB,sag(et(a))+.3),.06,GRY,5)}
 // ==== hall, raised above the street
 {const FL=[.33,.335,.335],SN=[-74.4,-65.6];// entrances towards both streets
  lid([H0,H1,-HB,HB],HY,'floorL',FL,2.4);walkFloor(WF,H0-.3,H1,-HB-.2,HB+.2,HY,[],CC-HY-.3);
  for(const s of[-1,1])box('ashlar',H0,H1,HB-.3,HB+.2,s,0,HY-.02,CC2);for(const a of[H0,H1])bx('ashlar',F,a-.2,a+.2,-HB,HB,0,HY-.02,CC2);
  // ceiling: dark deck with bands of white lighted panels; open over the stairs
  for(const r of cells(H0,H1,-HB,HB,[[-51,-17,-HB,-6.1],[-51,-17,6.1,HB]])){lid(r,CC,'plainL',[.16,.165,.17],2,-1);lid(r,CC+.3,'plain',[.3,.31,.31])}
  for(let a=H0+1.4;a<H1-1;a+=2.4){const w=a>-52&&a<-16?5.6:9.8;bx('plainL',F,a,a+1.2,-w,w,CC-.3,CC-.22,WH);bx('lamp',F,a+1.3,a+1.44,-w,w,CC-.24,CC-.2,[1,.97,.88])}
  for(const s of[-1,1])for(let a=-49;a<-18;a+=5)box('lamp',a-.8,a+.8,8.7,8.9,s,13.9,13.96,[1,.96,.88]);
  // long sides: glass up to the platforms behind the eye, brown stone and glass towards 建國北路
  glaze(SN[1],H1,HB,HY,13.2,1,2.1,[3.4,6.4,9.8]);glaze(H0,SN[0],HB,HY,13.2,1,1.6,[3.4,6.4,9.8]);glaze(SN[0],SN[1],HB,3.9,13.2,1,2.2,[6.4,9.8]);
  bx('ashlar',F,SN[1],-52,-HB-.12,-HB+.12,HY,CC,BRN);hit(SN[1],-52,-HB-.2,-HB+.2,HY,CC);glaze(-52,H1,-HB,HY,13.2,-1,2.1,[3.4,6.4,9.8]);bx('ashlar',F,H0,SN[0],-HB-.12,-HB+.12,HY,CC,BRN);hit(H0,SN[0],-HB-.2,-HB+.2,HY,CC);glaze(SN[0],SN[1],-HB,3.9,CC,-1,2.2);bx('alu',F,H0,-52,-HB-.2,-HB+.2,CC,CC+.45,GRY);
  // ends: brown stone, the ramp comes in through the west one
  for(const[p,q]of[[-HB,-2.9],[2.9,HB]]){bx('ashlar',F,H0-.14,H0+.1,p,q,HY,CC+.3,BRN);hit(H0-.2,H0+.15,p,q,HY,CC)}bx('ashlar',F,H0-.14,H0+.1,-2.9,2.9,4.1,CC+.3,BRN);bx('ashlar',F,H1-.1,H1+.16,-HB,HB,HY,CC+.3,BRN);hit(H1-.15,H1+.2,-HB,HB,HY,CC);
  for(const s of[-1,1]){const q=both(6.1,HB,s);put('glz',A(H1,q[0],CC),A(H1,q[1],CC),A(H1,q[1],13.2),A(H1,q[0],13.2),MKUV,GL,A(-40,0,9));for(let b=6.1;b<=HB;b+=1.5)bx('metal',F,H1-.05,H1+.05,s*b-.04,s*b+.04,CC,13.2,STL)}
  if(!LO)for(const[a,e]of[[H0-.15,-1],[H1+.17,1]])for(let y=HY+.9;y<CC;y+=.9)bx('plain',F,a-.004,a+.004,-HB,e<0?-2.9:HB,y-.012,y+.012,BRD);
  // steps to the streets
  for(const s of[-1,1]){const n=8;for(let i=0;i<n;i++)box('ashlar',SN[0],SN[1],HB+.2+i*.34,HB+.2+(i+1)*.34,s,0,HY*(n-i)/n-.02,CC1);const f=both(HB+.2,HB+.2+n*.34,s);walkFloor(WF,SN[0],SN[1],...both(HB-.1,HB+.25,s),HY);
   {const c=xz((SN[0]+SN[1])/2,s*(HB+.2)),n2=[F.n[0]*s,F.n[1]*s];walkStair({cx:c[0],cz:c[1],ax:n2[0],az:n2[1]},0,2.72,-(SN[1]-SN[0])/2,(SN[1]-SN[0])/2,HY,.12)}
   for(const a of[SN[0],(SN[0]+SN[1])/2,SN[1]])rail([a,s*(HB+.2)],[a,s*(HB+2.9)],HY,.14,.95,false);for(const a of[SN[0],SN[1]])hit(a-.08,a+.08,f[0],f[1],0,2);
   const Q=s>0?{o:xz((SN[0]+SN[1])/2,HB+.16),u:F.u,n:F.n}:{o:xz((SN[0]+SN[1])/2,-HB-.16),u:F.u.map(v=>-v),n:F.n.map(v=>-v)};bx('metal',F,SN[0]+.4,SN[1]-.4,...both(HB+.02,HB+.15,s),4.1,5.3,STL);sign(Q,-3.9,3.9,4.15,5.25,.02,text('大慶車站 Daqing Station',{bg:'#2c3236',sz:.55}),60)}
  // ramp from the west, between planted troughs
  {const a0=-95.5;for(let i=0;i<8;i++){const p=a0+(H0-a0)*i/8,q=a0+(H0-a0)*(i+1)/8,y=t=>.13+(HY-.13)*(t-a0)/(H0-a0);put('ashlar',A(p,-2.7,y(p)),A(q,-2.7,y(q)),A(q,2.7,y(q)),A(p,2.7,y(p)),[p/2,0,q/2,2.7],FL,A(p,0,-9))}walkStair(WF,a0,H0-.2,-2.7,2.7,.13,HY);
   for(const s of[-1,1]){box('ashlar',a0+3,H0-.2,2.75,3.35,s,0,1.75,[.2,.205,.21]);hit(a0+3,H0-.2,...both(2.75,3.35,s),0,2.4);box('plain',a0+3.1,H0-.3,2.85,3.25,s,1.72,1.77,hx(0x3f3a28));for(let a=a0+4;a<H0-1;a+=LO?2.4:1.2){const p=xz(a,s*3.05);LEAFY.push(['bush',p[0],1.72,p[1],.62,.42,.42,a|0,[0x4f7a34,0x5f8a3a][(a|0)&1]])}rail([a0+3,s*2.6],[H0-.3,s*2.6],.3,HY,.95,false)}}
  // gates, staffed counter, ticket machines
  const at=a=>({o:xz(a,0),u:[-F.n[0],-F.n[1]],n:[F.u[0],F.u[1]]}),bk=a=>({o:xz(a,0),u:F.n,n:[-F.u[0],-F.u[1]]}),GA=-57;
  for(const b of[-2.6,-1.3,0,1.3,2.6])DT.gate(GA-.7,GA+.7,b,HY,b>0?1:-1);for(const b of[-2.6,-1.3,0,1.3,2.6]){bx('metal',F,GA-.7,GA+.7,b-.14,b+.14,HY,HY+1.02,SS);bx('plain',F,GA-.72,GA+.72,b-.16,b+.16,HY+1.02,HY+1.07,STL);bx('plain',F,GA-.5,GA-.2,b-.1,b+.1,HY+1.07,HY+1.1,hx(0x2f7fc4));for(const s of[-1,1])put('plain',A(GA,b+s*.15,HY+.45),A(GA,b+s*.55,HY+.6),A(GA,b+s*.55,HY+.9),A(GA,b+s*.15,HY+1),MKUV,hx(0xb8232c),A(GA-5,b,HY+.5));hit(GA-.7,GA+.7,b-.2,b+.2,HY,HY+1.2)}
  for(const s of[-1,1]){box('metal',GA-.05,GA+.05,2.8,HB-.1,s,HY+.1,HY+1.15,SS);hit(GA-.1,GA+.1,...both(2.8,HB,s),HY,HY+1.3)}
  bx('plainL',F,-64.4,-58,-HB+.2,-7.4,HY,CC-.02,[.52,.5,.46]);hit(-64.4,-58,-HB,-7.3,HY,CC);{const G=sub(F,0,-7.4);for(const a of[-63,-60]){put('glass',AT(G,a-1.1,.01,HY+1.05),AT(G,a+1.1,.01,HY+1.05),AT(G,a+1.1,.01,HY+2.3),AT(G,a-1.1,.01,HY+2.3),[.27,.1,.48,.9],W,AT(G,a,-5,HY+1));bx('metal',G,a-1.2,a+1.2,0,.4,HY+.98,HY+1.04,SS)}sign(G,-64,-58.4,HY+2.7,HY+3.3,.03,text('售票處 Tickets',{bg:'#51575b',sz:.6}),60)}
  for(let i=0;i<4;i++){const a=-63.4+i*1.3,q={o:xz(a,HB-.95),u:F.u.map(v=>-v),n:F.n.map(v=>-v)};bx('plain',F,a-.5,a+.5,HB-.95,HB-.2,HY,HY+1.9,[.3,.34,.38]);sign(q,-.46,.46,HY+.1,HY+1.85,.01,(k,w,h)=>{k.fillStyle='#2f5f9e';k.fillRect(0,0,w,h);k.fillStyle='#d9dde0';k.fillRect(w*.06,h*.14,w*.88,h*.82);k.fillStyle='#7fc4e8';k.fillRect(w*.15,h*.2,w*.7,h*.3);k.fillStyle='#2a2d30';k.fillRect(w*.15,h*.56,w*.3,h*.04);k.fillRect(w*.2,h*.78,w*.6,h*.1);k.fillStyle='#fff';k.font=`bold ${h*.075}px sans-serif`;k.textAlign='center';k.fillText('自動售票機',w/2,h*.09)},80);hit(a-.55,a+.55,HB-1.05,HB,HY,HY+2)}
  // washrooms between the stairs, clad in the same brown stone
  bx('ashlar',F,-45,-34,-2.6,2.6,HY,CC-.35,BRN);hit(-45,-34,-2.7,2.7,HY,CC);for(const b of[-1.5,1.5]){bx('plain',F,-45.03,-44.98,b-.5,b+.5,HY,HY+2.2,[.12,.14,.16]);sign(bk(-45.04),b-.3,b+.3,HY+2.35,HY+2.95,.02,text(b<0?'女':'男',{bg:b>0?'#2566ad':'#c23a55',sz:.7}),70)}bx('metal',F,-45.4,-45,-.35,.35,HY,HY+1.25,SS);hit(-45.4,-45,-.4,.4,HY,HY+1.3);
  // drink machines, notices and posters on the brown walls, studded line from both doors to the gates and on to the stairs
  DT.vend(-39.5,-3.34,HY,'B',3);DT.fire(-43.6,-2.86,HY,'B');DT.board(-36,3.1,HY,'b');DT.help(-44,2.78,HY,'b');DT.clock(-49,0,HY+3.4,CC-.3);
  for(const[n,b]of[['p1',-9],['p2',-7.4],['tt',-5],['map',5],['p4',7.4],['p3',9]]){const w=n.length>2||n==='tt'?1.9:1.2;DT.cab(n,H0+.2,b,HY+.85,w,n==='tt'||n==='map'?1.4:1.7,'a',.09,SS,.05)}for(const[n,b]of[['w1',-7.5],['p2',-2.8],['p1',-1],['p3',1],['p4',2.8],['w2',7.5]])DT.cab(n,H1-.2,b,HY+(n[0]==='w'?1.2:.85),n[0]==='w'?4:1.2,n[0]==='w'?1.28:1.7,'A',.09,SS,.05);
  for(const a of PT)if(a>H0+2&&a<H1-1)for(const s of[-1,1])for(const[d,e,n]of[['a',1,'p'+(s>0?1:3)],['A',-1,'p'+(s>0?4:2)]])DT.cab(n,a+e*1.03,s*4.6,HY+.8,1.25,1.8,d,.06,SS,.04);
  DT.tact(-70,-70.32,-HB+.6,HB-.6,HY+.012);DT.tact(-70,-47.6,.5,.82,HY+.012);for(const s of[-1,1])DT.tact(-47.6,-47.92,s>0?.82:.5,s*8.6,HY+.012);
  // rows of seats, every fourth one red
  const seat=(a,b,s,n)=>{for(let i=0;i<n;i++){const x=a+(i-(n-1)/2)*.6,c=i%4===3?hx(0x9c1f2a):SS;bx('metal',F,x-.27,x+.27,b-.22,b+.22,HY+.42,HY+.46,c);for(const e of[-1,1])put('metal',A(x-.27,b-s*.22,HY+.48),A(x+.27,b-s*.22,HY+.48),A(x+.27,b-s*.36,HY+.95),A(x-.27,b-s*.36,HY+.95),MKUV,c,A(x,b+e*5,HY+.6));const w=xz(x,b);SITP.push({x:w[0],y:HY,z:w[1],yaw:Math.atan2(-F.n[0]*s,-F.n[1]*s),sh:.46})}for(const e of[-1,1]){const x=a+e*(n/2*.6-.3);bx('metal',F,x-.04,x+.04,b-.25,b+.25,HY,HY+.42,STL)}hit(a-n*.3,a+n*.3,b-.4,b+.4,HY,HY+.8)};
  for(const a of[-31,-26,-21])for(const s of[-1,1])seat(a,s*1.2,s,7);seat(-29.5,-4.9,1,0);
  // yellow way-out signs, boards over the stairs
  const ex=(t)=>(k,w,h)=>{k.fillStyle='#f0b51a';k.fillRect(0,0,w,h);k.fillStyle='#17181a';k.textBaseline='middle';k.textAlign='center';k.font=`bold ${h*.6}px sans-serif`;k.fillText(t,w/2,h*.53,w*.92)};
  for(const[G,a]of[[at(-55.2),0],[bk(-55.3),1]])sign(G,-2.4,2.4,CC-1.1,CC-.45,.03,a?text('月台 Platforms　1・2',{bg:'#1b1d1f',sz:.55}):ex('出口 Exit　建國北路・建國南路'),70);bx('metal',F,-55.29,-55.21,-2.5,2.5,CC-1.15,CC-.4,STL);
  for(const s of[-1,1]){const no=s>0?'1':'2',to=s>0?'南下 Southbound　成功・彰化':'北上 Northbound　五權・臺中',pf=(k,w,h)=>{k.fillStyle='#17191b';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textBaseline='middle';k.textAlign='center';k.font=`bold ${h*.62}px sans-serif`;k.fillText(no,w*.16,h*.42);k.textAlign='left';k.font=`bold ${h*.3}px sans-serif`;k.fillText('月台',w*.3,h*.27);k.font=`${h*.18}px sans-serif`;k.fillText('Platform',w*.3,h*.52);k.font=`${h*.13}px sans-serif`;k.fillText(to,w*.06,h*.84,w*.9)};
   sign({...bk(-46.6),o:xz(-46.6,s*8.2)},-1.2,1.2,4.3,5.3,0,pf,90);sign({...at(-46.56),o:xz(-46.56,s*8.2)},-1.2,1.2,4.3,5.3,0,ex('出口 Exit'),60);for(const d of[-1,1])rod('metal',A(-46.58,s*8.2+d,5.3),A(-46.58,s*8.2+d,14),.03,STL,4);
   // stair with a landing, escalator beside it
   const n=LO?10:22,Hh=(PY-HY)/2,F1=[ST[0],-33.1],LD=[-33.1,-30.9],F2=[-30.9,ST[1]],bb=both(ST[2]+.12,ST[3]-.12,s);for(const[f,y0]of[[F1,HY],[F2,HY+Hh]]){for(let i=0;i<n;i++){const p=f[0]+(f[1]-f[0])*i/n;bx('ashlar',F,p,p+(f[1]-f[0])/n+.02,...bb,Math.max(HY,y0+Hh*(i-1)/n),y0+Hh*(i+1)/n,[.38,.38,.37]);if(!LO)bx('plain',F,p,p+.05,...bb,y0+Hh*(i+1)/n,y0+Hh*(i+1)/n+.004,[.6,.42,.08])}walkStair(WF,f[0],f[1],...both(ST[2],ST[3],s),y0,y0+Hh)}
   bx('ashlar',F,LD[0],LD[1],...bb,HY+Hh-.4,HY+Hh,[.38,.38,.37]);walkFloor(WF,LD[0]-.05,LD[1]+.05,...both(ST[2],ST[3],s),HY+Hh);
   for(const b of[ST[2],ST[3]-.12]){const G=sub(F,0,s>0?b:-b-.12),m=HY+Hh;ext('plain',G,[[ST[0]-.2,HY],[ST[0]+.8,HY],[LD[0],m-.8],[LD[1],m-.8],[ST[1],PY-.8],[ST[1],PY],[LD[1],m+.3],[LD[0],m+.3],[ST[0]-.2,HY+.35]],0,.12,OR);const c=s*(b+.06);rail([F1[0],c],[F1[1],c],HY+.3,m+.3,.9);rail([LD[0],c],[LD[1],c],m+.3,m+.301,.9);rail([F2[0],c],[F2[1],c],m+.3,PY+.001,.9);hit(ST[0],ST[1],...both(b,b+.12,s),HY,PY)}
   {const[p,q,b0,b1]=ES,c=both(b0,b1,s),SLP=(b,y0,y1,m,cc,z)=>put(m,A(p+1.2,b,HY+y0),A(q-1.2,b,PY+y0),A(q-1.2,b,PY+y1),A(p+1.2,b,HY+y1),MKUV,cc,A(-32,b-z*9,8));for(const[b,z]of[[c[0],-1],[c[1],1]]){SLP(b,-.95,.12,'metal',SS,z);SLP(b,.12,.95,'glz',GL,z);rod('plain',A(p+.4,b,HY+.98),A(p+1.2,b,HY+.98),.05,STL,5);rod('plain',A(p+1.2,b,HY+.98),A(q-1.2,b,PY+.98),.05,STL,5);rod('plain',A(q-1.2,b,PY+.98),A(q-.2,b,PY+.98),.05,STL,5)}
    put('rib',A(p+1.2,c[0]+.12,HY+.02),A(p+1.2,c[1]-.12,HY+.02),A(q-1.2,c[1]-.12,PY+.02),A(q-1.2,c[0]+.12,PY+.02),[0,0,.5,14],[.16,.165,.17],A(-32,c[0],-30));put('plain',A(p+1.2,c[0],HY-.95),A(p+1.2,c[1],HY-.95),A(q-1.2,c[1],PY-.95),A(q-1.2,c[0],PY-.95),MKUV,GRY,A(-32,c[0],40));lid([q-1.2,q,...c],PY+.01,'metal',SS);lid([p,p+1.2,...c],HY+.01,'metal',SS);walkStair(WF,p+1.2,q-1.2,...c,HY,PY);walkFloor(WF,q-1.25,q+.05,...c,PY);for(const b of[c[0],c[1]])hit(p,q,b-.05,b+.05,HY,PY+1)}
   rail([ST[0]-.05,s*ES[2]],[ST[0]-.05,s*ST[3]],PY);for(const b of[ES[2]-.05,ST[3]+.02])rail([ST[0],s*b],[ST[1],s*b],PY);
   // glass lift
   const[l0,l1,o0,o1]=LF;for(const a of[l0,l1])for(const b of[o0,o1])box('metal',a-.07,a+.07,b-.07,b+.07,s,HY,18.6,STL);for(const Y of[HY+2.9,CC,10,14.6,18.55])for(const b of[o0,o1])box('metal',l0,l1,b-.06,b+.06,s,Y-.06,Y+.06,STL);box('alu',l0-.15,l1+.15,o0-.15,o1+.15,s,18.6,18.75,GRY);
   for(const b of[o0,o1])put('glz',A(l0,s*b,HY),A(l1,s*b,HY),A(l1,s*b,18.6),A(l0,s*b,18.6),MKUV,GL,A(l0+1,s*(b===o0?20:0),12));put('glz',A(l1,s*o0,HY),A(l1,s*o1,HY),A(l1,s*o1,18.6),A(l1,s*o0,18.6),MKUV,GL,A(-80,s*9,12));const om=(o0+o1)/2;for(const Y of[HY,PY]){for(const[p,q]of[[o0,om-LDW],[om+LDW,o1]])box('alu',l0-.04,l0+.08,p,q,s,Y,Y+LDH+.4,SS);box('alu',l0-.04,l0+.08,o0,o1,s,Y+LDH,Y+LDH+.4,SS)}put('glz',A(l0,s*o0,HY+LDH+.4),A(l0,s*o1,HY+LDH+.4),A(l0,s*o1,PY),A(l0,s*o0,PY),MKUV,GL,A(-10,s*9,12));
   lift({cx:xz((l0+l1)/2,s*om)[0],cz:xz((l0+l1)/2,s*om)[1],ax:F.u[0],az:F.u[1]},(l1-l0)/2,(o1-o0)/2,[{y:HY,v:.01,side:-1},{y:PY,v:.01,side:-1}]);
   // platform numbers, name boards, benches, bins
   for(const a of[-70,-10,20,50])if(!(s<0&&a<-80)){for(const e of[-1,1])sign({o:xz(a+e*.06,s*6.6),u:[-e*F.n[0],-e*F.n[1]],n:[e*F.u[0],e*F.u[1]]},-1,1,17.9,18.6,0,(k,w,h)=>{k.fillStyle='#17191b';k.fillRect(0,0,w,h);k.fillStyle='#fff';k.textBaseline='middle';k.textAlign='center';k.font=`bold ${h*.8}px sans-serif`;k.fillText(no,w*.25,h*.53);k.font=`bold ${h*.38}px sans-serif`;k.fillText('月台',w*.62,h*.34);k.font=`${h*.24}px sans-serif`;k.fillText('Platform',w*.62,h*.74)},80);bx('metal',F,a-.05,a+.05,s*6.6-1.03,s*6.6+1.03,17.87,18.63,STL);for(const d of[-.8,.8])rod('metal',A(a,s*6.6+d,18.6),A(a,s*6.6+d,21.6),.025,STL,4)}
   for(const a of[-61,4,34,66]){const b=s*9.2,Q={o:xz(a,b),u:F.u.map(v=>-v*s),n:F.n.map(v=>-v*s)};for(const e of[-.95,.95])rod('plain',A(a+e,b,PY),A(a+e,b,PY+2.5),.06,WH,7);bx('plain',F,a-1,a+1,b-.04,b+.04,PY+1.15,PY+2.4,WH);sign(Q,-1,1,PY+1.15,PY+2.4,.05,(k,w,h)=>{k.fillStyle='#fbfbf9';k.fillRect(0,0,w,h);k.fillStyle='#26345c';k.textBaseline='middle';k.textAlign='center';k.font=`bold ${h*.34}px sans-serif`;k.fillText('大慶',w/2,h*.27);k.font=`${h*.15}px sans-serif`;k.fillText('Daqing',w/2,h*.53);k.fillStyle='#8fb43c';k.fillRect(0,h*.63,w,h*.13);k.fillStyle='#26345c';k.font=`bold ${h*.105}px sans-serif`;const N=s>0?['五權 Wuquan','烏日 Wuri']:['烏日 Wuri','五權 Wuquan'];k.fillText('◀ '+N[0],w*.25,h*.87,w*.46);k.fillText(N[1]+' ▶',w*.75,h*.87,w*.46)},110);hit(a-1.05,a+1.05,b-.1,b+.1,PY,PY+2.4)}
   for(const a of[-73,-65,-8,12,26,43,58,74]){const b=s*8.7,m=4;for(let i=0;i<m;i++){const x=a+(i-1.5)*.58,c=i===3?hx(0x9c1f2a):SS;bx('metal',F,x-.25,x+.25,b-.2,b+.22,PY+.42,PY+.46,c);for(const e of[-1,1])put('metal',A(x-.25,b+s*.24,PY+.5),A(x+.25,b+s*.24,PY+.5),A(x+.25,b+s*.36,PY+.92),A(x-.25,b+s*.36,PY+.92),MKUV,c,A(x,b+e*4,PY+.6));const w=xz(x,b);SITP.push({x:w[0],y:PY,z:w[1],yaw:Math.atan2(F.n[0]*s,F.n[1]*s),sh:.46})}for(const x of[-1,1])bx('metal',F,a+x-.04,a+x+.04,b-.2,b+.2,PY,PY+.42,STL);hit(a-1.25,a+1.25,...(s>0?[b-.28,b+.4]:[b-.4,b+.28]),PY,PY+.7)}
   {const a=xz(-12,s*6.8),b=xz(LP-4,s*6.8);NMPATHS.push([a[0],a[1],b[0],b[1],PY])}}
  for(const b of[-3.4,3.4]){const p=xz(-74,b),q=xz(-59,b);NMPATHS.push([p[0],p[1],q[0],q[1],HY])}}
 // ==== ground: paving, planting towards the streets, scooters and bicycles, rooms east of 大慶街
 {const PV=[.28,.272,.255],edge=(a,s)=>{let b=s*(a>H0-1&&a<H1?HB:4);while(Math.abs(b)<24&&!roadsAt(...xz(a+2,b+s*.5),2.4))b+=s*.5;return b},SEG=[];for(let a=-118;a<104;a+=4)if(![-16,-8,0,6].some(b=>[0,4].some(d=>roadsAt(...xz(a+d,b),2.2))))SEG.push([a,edge(a,-1),edge(a,1)]);
  for(const[a,n,s]of SEG)lid([a,a+4,n,s],.14,'pavr',PV,1.6);const eg=a=>SEG.find(e=>Math.abs(e[0]+2-a)<=2);
  for(let a=-62;a<-14;a+=6){const e=eg(a);if(!e)continue;for(const s of[-1,1]){const b=s*14.9;if(Math.abs(e[s>0?2:1])<16.2)continue;bx('ashlar',F,a-2.6,a+2.6,b-.7,b+.7,0,.42,CC2);hit(a-2.6,a+2.6,b-.7,b+.7,0,.9);for(let i=0;i<4;i++){const p=xz(a-1.8+i*1.2,b);LEAFY.push(['bush',p[0],.34,p[1],.7,.6,.6,a+i|0,[0x4f7a34,0x6d8f3a][i&1]])}}}
  // enclosed rooms under the east part
  const r=[8,60,-7.2,7.2];if([r[0],r[1]].every(a=>[r[2],r[3]].every(b=>!roadsAt(...xz(a,b),1)))){const y=5.4,c=xz(34,0),pts=[[r[0],r[3]],[r[1],r[3]],[r[1],r[2]],[r[0],r[2]]].map(q=>xz(...q));for(let i=0;i<4;i++){const G=K.face(pts[i],pts[(i+1)%4],c),L=G.L,ho=[],n=Math.max(2,Math.round(L/5.8)),d=L/n;for(let j=0;j<n;j++){const k=zh(i,j,156);ho.push(K.open(G,k<.18?{c:d*(j+.5),w:2.4,y0:.12,h:2.7,cols:2,rows:1,fc:STL,fill:'alu',tint:[.3,.33,.35],rev:BRD,d:.3}:{c:d*(j+.5),w:d-1.4,y0:1.2,h:2.2,cols:4,rows:1,fc:STL,rev:BRD,d:.3,sill:[.12,CC1]}))}
    K.poly('ashlar',G,[[0,0],[L,0],[L,y],[0,y]],0,BRN,1,ho,3);bx('alu',G,-.1,L+.1,0,.25,y-.5,y,GRY);bx('ashlar',G,0,L,0,.08,0,.7,CC2)}lid(r,y,'plain',[.33,.33,.32]);hit(...r,0,y)}
  // bicycles in racks at the west end
  for(const b of[-6.4,6.6])for(let a=-114;a<-98;a+=.8){if(!eg(a)||PT.some(p=>Math.abs(p-a)<2)||roadsAt(...xz(a,b),1.6))continue;const p=(x,z,y)=>A(a+x,b+z,y+.14);rod('metal',p(0,-.9,0),p(0,-.9,.55),.02,SS,4);if(zh(a*4|0,b,158)<.3||LO)continue;const c=hx([0x23262a,0x8a2f2a,0x2f4f7a,0xb8bcbe,0x3a5a44][zh(a*4|0,b,159)*5|0]);for(const z of[-.52,.52])for(let q=0;q<10;q++){const t=q*.628,e=t+.628;rod('metal',p(0,z+Math.cos(t)*.33,.34+Math.sin(t)*.33),p(0,z+Math.cos(e)*.33,.34+Math.sin(e)*.33),.018,[.03,.03,.03],3)}for(const[u,v]of[[[-.52,.34],[-.1,.32]],[[-.1,.32],[.36,.72]],[[-.1,.32],[-.24,.86]],[[-.24,.8],[.38,.8]],[[.52,.34],[.36,.98]],[[-.52,.34],[-.22,.72]]])rod('metal',p(0,...u),p(0,...v),.02,c,4)}
  for(const a of PT)for(const s of[-1,1])if(a<-60||a>0)bx('lamp',F,a-.5,a+.5,s*3.45-.06,s*3.45+.06,5.8,5.95,[1,.9,.7])}
 treeBlock([[-LP-8,-14.2],[LP,-14.2],[LP,14.2],[-LP-8,14.2]].map(p=>xz(...p)));
 HZP.push(['大慶車站','2016 年啟用的高架車站，對著建國南路的一面是白色鋼管排成的「眼睛」。大廳在鐵軌下面，搭手扶梯或電梯就能上月台；第二月台西端有天橋通往捷運大慶站，也可以搭區間車去五權、臺中和精武車站。',[WDQ.cx-36,8,WDQ.cz],[-20,14,62],42]);
 K.done(.35)}
