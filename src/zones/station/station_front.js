// ---------- 臺中車站 2F 正面（面向站前平台）、平台的灰色石板地、3 號出口街面、兩組洗手間 ----------
// Checked against photos found on 2026-12-22 (list in refs/station_hall_SOURCES.md): the front is a cream stone wall with five wide openings under a band that
// carries the name in raised blue brush letters; the deck in front of it is polished grey granite with darker lines running up to the doors.
// Restroom interiors are not documented in photos: a standard TRA layout is used. World coordinates.
function stationFront(K){const{Y,CH,M,MT,cv,speck,rr,Q4,B,up,down,post,prism,rrect,print,put,patch,T1,plate,hang,rail,segs,WHT,BLK,YEL,lowQ,props,cut}=K;
 // ---- materials
 const slabT=(base,line,n,m)=>cv(512,512,(k,w)=>{const a=w/n,b=w/m;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const v=rr()*14-7;k.fillStyle=`rgb(${base.map(c=>c+v|0).join()})`;k.fillRect(i*a,j*b,a+1,b+1)}speck(k,w,w,7000,.16);k.fillStyle=line;for(let j=0;j<m;j++)k.fillRect(0,j*b,w,1.6);for(let i=0;i<n;i++)k.fillRect(i*a,0,1.6,w)});
 const tG=slabT([134,130,121],'rgba(74,78,80,.75)',2,4);tG.repeat.set(1/2.4,1/2.4);const tC=slabT([226,217,197],'rgba(150,140,120,.8)',2,4);tC.repeat.set(1/2.4,1/2.4);const tF=slabT([112,112,108],'rgba(58,58,56,.8)',8,8);tF.repeat.set(1/2.4,1/2.4);
 MT.pgran=M(0xffffff,{map:tG,roughness:.32});MT.pline=M(0x5d6264,{roughness:.4});MT.cream2=M(0xfff6e4,{map:tC,roughness:.5});MT.wcf=M(0xffffff,{map:tF,roughness:.4});MT.lam=M(0xc9a878,{roughness:.45});MT.lamd=M(0x7d8588,{roughness:.5});MT.mirror=M(0xdfe6e8,{roughness:.04,metalness:1,envMapIntensity:1.6});MT.ss=M(0xc2c6c8,{roughness:.38,metalness:.35,envMapIntensity:1.1});
 const solid=(x0,x1,z0,z1,y0=L2,y1=CH)=>col(x0,x1,z0,z1,y0,y1);

 // ======== the 2F front, z 14.1 – 15, seen from the deck
 K.zone('~fr');
 const F0=14.5,F1=15,HD=Y+4.15,TOP=14.6;
 // deck: grey granite, dark lines toward the doors and one along the front
 {const H=H2.map(h=>[h[0]+SDX,h[1]+SDX,h[2]+SDZ,h[3]+SDZ]);cut(94.5,205.5,-14,F1,H,(a,b,c,d)=>{for(let z=c;z<d-.01;z+=14.5)up('pgran',a,b,z,Math.min(d,z+14.5),Y)});for(let x=100.6;x<205;x+=6)cut(x-.15,x+.15,-13.6,13.6,H,(a,b,c,d)=>up('pline',a,b,c,d,Y+.006));up('pline',94.6,205.4,14.0,14.2,Y+.006)}
 // openings [x0,x1,kind]: o = open doorway with a glass transom, g = glazed bay
 const OP=[[95.6,100.2,'o'],[101.9,112.4,'o'],[138.3,147.9,'g'],[150.2,159.8,'g'],[164.7,172.1,'o'],[174,184,'o'],[186.3,194.6,'g'],[197.4,203.6,'g']];
 {let p=94.5;const pier=(a,b)=>{if(b-a<.05)return;B('cream2',a,b,Y,HD,F0,F1,'nypy');B('pline',a,b,Y,Y+.14,F0-.012,F0,'nypxnx');solid(a,b,F0-.05,F1)};for(const[a,b]of OP){pier(p,a);p=b}pier(p,205.5);
  B('cream2',94.5,205.5,HD,12.25,F0,F1,'py');
  for(const[a,b,k]of OP){const g=k==='g',n=Math.round((b-a)/(g?1.6:2.6)),h0=g?Y+.12:Y+3.2;B('ss',a,b,h0,h0+.1,F0+.12,F0+.3);B('ss',a,b,HD-.1,HD,F0+.12,F0+.3);for(let i=0;i<=n;i++){const x=Math.min(b-.03,Math.max(a+.03,a+(b-a)*i/n));B('ss',x-.03,x+.03,h0,HD,F0+.14,F0+.28,'nypy')}if(g)B('ss',a,b,Y+3.2,Y+3.3,F0+.13,F0+.29);Q4('glass',[b,h0,F0+.21],[a,h0,F0+.21],[a,HD,F0+.21],[b,HD,F0+.21]);if(g){solid(a,b,F0,F1);B('ss',a,b,Y,Y+.12,F0+.05,F0+.35)}
   else{B('ss',a,b,Y+3.02,Y+3.2,F0+.05,F0+.42);// sliding leaves parked open at both sides
    for(const[u,v]of[[a+.05,a+1.15],[b-1.15,b-.05]]){Q4('glass',[v,Y+.05,F0+.34],[u,Y+.05,F0+.34],[u,Y+3.0,F0+.34],[v,Y+3.0,F0+.34]);for(const q of[u,v-.05])B('ss',q,q+.05,Y,Y+3.02,F0+.31,F0+.37,'nypy');B('ss',u,v,Y,Y+.1,F0+.31,F0+.37);B('ss',u,v,Y+1.0,Y+1.06,F0+.3,F0+.38);solid(u,v,F0+.25,F0+.42,L2,Y+3)}}}}
 // plain wall between: ventilation shutters and service doors, as on both sides of the real entrance
 for(const[a,b]of[[116.5,120.5],[124,128],[131.5,135.5]]){B('lamd',a,b,Y+2.5,Y+3.9,F0-.02,F0+.02,'pz');for(let y=Y+2.55;y<Y+3.88;y+=.11)B('ss',a+.05,b-.05,y,y+.05,F0-.05,F0-.02,'pz')}
 for(const x of[122.2,129.7]){B('ss',x-.55,x+.55,Y,Y+2.2,F0-.05,F0,'pzny');B('white',x-.48,x+.48,Y+.02,Y+2.13,F0-.062,F0-.05,'pzny');B('dark',x+.32,x+.38,Y+.95,Y+1.1,F0-.11,F0-.06)}
 // name band and what sits on it: joist ends in a dark recess, the edge beam of the platform
 B('cream2',94.5,205.5,12.2,TOP,13.95,F0,'pz');B('cream2',94.5,205.5,TOP-.001,TOP+.05,13.9,F0+.1);B('red',94.5,205.5,12.17,12.21,13.93,13.97);
 for(let x=96;x<205;x+=3)B('white',x-.28,x+.28,TOP+.05,15.25,14.05,14.75,'pynypz');B('black',94.5,205.5,TOP+.05,15.25,14.72,14.76,'pynypz');
 {// raised letters: the same print in layers, darker behind, blue in front. 楷體 comes close to the brush letters of the real sign
  const KAI='"DFKai-SB","BiauKai","Kaiti TC","KaiTi","TW-Kai","Noto Serif TC","Noto Sans TC",serif',draw=c=>patch(21,1.62,(k,w,h)=>{k.fillStyle=k.strokeStyle=c;k.lineWidth=.13;k.beginPath();k.arc(1.0,h/2,.63,0,7);k.stroke();k.fillRect(.55,h/2-.46,.9,.13);k.fillRect(.93,h/2-.4,.14,.8);k.fillRect(.6,h/2+.3,.8,.14);k.lineWidth=.1;k.beginPath();k.arc(1.0,h/2-.02,.3,.3,2.84);k.stroke();
   k.textBaseline='middle';k.textAlign='center';k.font='bold 1.45px '+KAI;k.lineWidth=.045;[...'臺中車站'].forEach((t,i)=>{k.fillText(t,3.3+i*2.35,h*.53);k.strokeText(t,3.3+i*2.35,h*.53)});k.textAlign='left';k.font='bold 1.08px "Arial Black",Arial,"Noto Sans TC",sans-serif';k.fillText('Taichung Station',11.9,h*.56,8.9)});
  const dk=draw('#142a5e'),fr=draw('#2447a8');for(const[r,z]of[[dk,13.93],[dk,13.9],[dk,13.87],[fr,13.84]])put(r,168,13.42,z,21,1.62,'nz','cut')}
 // lights under the band, city map and timetable boards, lamp posts of the forecourt
 for(let x=97;x<204;x+=3)down('lamp',x-.35,x+.35,14.12,14.28,12.195);
 const mapB=patch(1.9,1.3,(k,w,h)=>{k.fillStyle='#f4f3ee';k.fillRect(0,0,w,h);k.fillStyle='#1c4f9a';k.fillRect(0,0,w,.2);T1(k,'臺中車站周邊導覽圖　Area Map',w/2,.1,.1,'#fff','center');k.strokeStyle='#d9c9a0';k.lineWidth=.05;for(let i=0;i<7;i++){k.beginPath();k.moveTo(.1+i*.28,.26);k.lineTo(.02+i*.3,h-.05);k.stroke()}for(let i=0;i<4;i++){k.beginPath();k.moveTo(.04,.4+i*.22);k.lineTo(w-.05,.34+i*.24);k.stroke()}k.fillStyle='#a9cf8e';k.fillRect(1.3,.45,.36,.2);k.fillStyle='#c0504a';k.fillRect(.72,.72,.5,.09);T1(k,'臺中車站',.97,.9,.08,'#b3271e','center')});
 for(const x of[162.3,185.2,116,136.9]){B('ss',x-1.02,x+1.02,Y+.75,Y+2.2,F0-.09,F0-.03,'pz');put(mapB,x,Y+1.48,F0-.1,1.9,1.3,'nz','print')}
 for(const x of[112,130.6,149,167.4,185.8])for(const z of[-9.5,7.2]){if(Math.abs(x-134)<6&&z<0)continue;props.add('pole',x,Y,z);col(x-.17,x+.17,z-.17,z+.17,L2,Y+3)}
 for(const x of[173.05,163.2])props.add('globe',x,Y+3.6,F0-.32);
 // the wall is lined inside, over the hall ceiling line it is closed
 K.zone('');B('tile',94.9,205.1,HD,CH+.12,F1,F1+.02,'pynynz');{let p=94.9;for(const[a,b]of OP.concat([[205.1,205.1]])){if(a-p>.05)B('tile',p,a,Y,HD,F1,F1+.02,'pynynz'),B('steel',p,a,Y,Y+.12,F1+.02,F1+.032,'nynz');p=b}}
 for(const x of[164,114])for(const[a,b]of[[15,17.45]]){B('tile',x-.15,x+.15,Y,CH+.12,a,b,'nypy');solid(x-.15,x+.15,a,b)}

 // ======== exit 3 on the street: granite pavement up to the kerb of 大智北路, lit sign box along the slab edge, timber wall
 K.zone('~fr');
 {const xr=z=>258.4-.553*(z-24),st=(z0,z1,xa,y)=>{for(let z=z0;z<z1-.01;z+=3.8){const e=Math.min(z1,z+3.8);for(let a=xa;a<xr(z);a+=12){const b0=Math.min(a+12,xr(z)),b1=Math.min(a+12,xr(e));Q4('pgran',[a,y,e],[b1,y,e],[b0,y,z],[a,y,z],[a,-e,b1,-e,b0,-z,a,-z])}}};st(24,66.6,205.5,.075);
  // tactile line from the foot of the stairs to the kerb
  up('tact',219.6,229.5,61.4,62,.09);
  const zf=57.72,y0=5.25;// box sign (photo): white, rounded, along the edge beside the escalator
  for(const[a,b]of[[218.4,231.2]]){B('white',a,b,y0,y0+1.02,zf-.02,zf+.3);B('ss',a-.03,a,y0-.02,y0+1.04,zf-.03,zf+.32);B('ss',b,b+.03,y0-.02,y0+1.04,zf-.03,zf+.32);B('ss',a,b,y0-.03,y0,zf-.03,zf+.32);
   put(segs([['↖ 剪票口・售票處','Ticket Gate / Tickets',WHT,1.6],['↖ 月台','Platform',BLK,1],['← 洗手間・哺集乳室','Restrooms / Nursery',WHT,1.5],['3 出口 大智北路','Exit 3  Dazhi N. Rd.',YEL,1.4]],b-a-.2,.86),(a+b)/2,y0+.51,zf+.306,b-a-.2,.86,'pz')}
  // timber and glass along the station wall, with the shops' lit windows (photo: B zone)
  const PK=[0xd9d2c2,0xa33a30,0xcaa04a,0x3c6450,0x3f567f,0xc08050,0xdedbd2,0x7d4a38,0xb98a5a,0x8c9a8a];
  const x=205.98;for(const[a,b,t]of[[45.4,57.3,'大智北路 B 區'],[24.6,36.6,'鐵鹿大街']]){B('wood',x-.1,x+.34,0,.5,a,b,'nxny');B('wood',x-.1,x+.34,3.1,7.2,a,b,'nxny');const n=4,s=(b-a)/n;for(let i=0;i<=n;i++){const z=Math.min(b-.35,Math.max(a+.35,a+i*s));B('wood',x-.1,x+.36,.5,3.1,z-.35,z+.35,'nxnypy')}for(let i=0;i<n;i++){const u=a+i*s+.35,v=a+(i+1)*s-.35;B('dark',x,x+.03,.5,3.1,u,v,'nxny');Q4('lamp',[x+.05,2.75,v],[x+.05,2.75,u],[x+.05,2.95,u],[x+.05,2.95,v]);Q4('glass',[x+.31,.5,v],[x+.31,.5,u],[x+.31,3.1,u],[x+.31,3.1,v]);for(let j=0;j<4;j++){const y=.52+j*.6;if(j)B('oak',x+.03,x+.27,y-.025,y,u,v,'nx');let q=u+.08;while(q<v-.12){const c=PK[(rr()*PK.length)|0],bt=rr()<.3,w=bt?.075:.12+rr()*.12,n=2+(rr()*2|0),h=.2+rr()*.22;for(let e=0;e<n&&q+w<v-.04;e++){props.add(bt?'bott@':'pack@',x+.15,y,q+w/2,Math.PI/2,[w*.92,h,bt?w*.92:.13],c);q+=w+.012}q+=.05+rr()*.1}}B('lamp',x+.05,x+.09,3.06,3.09,u,v)}
   put(patch(4.6,.7,(k,w,h)=>{k.fillStyle='#fff3dc';k.font='bold .5px "Noto Sans TC","Microsoft JhengHei",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(t,w/2,h/2)}),x+.13,3.75,(a+b)/2,4.6,.7,'px','cut');col(x-.2,x+.16,a,b,0,5)}
  B('cream2',205.92,206,0,7.2,57.3,66.8,'nxny');B('cream2',205.92,206,4.6,7.2,36.6,45.4,'nx');
  B('cream2',205.9,206.76,0,7.2,66.8,72.2,'nxny');B('lam',206.76,206.79,2.6,3.2,67,72);B('ss',206.76,206.8,2.54,2.6,67,72);
  // cream tiles round the foot of the columns, bins and an extinguisher by the stairs
  for(const[cx,cz]of[[222,57],[210,49],[222,49],[234,49],[229.5,66.5]]){prism('cream2',rrect(cx-.62,cx+.62,cz-.62,cz+.62,.06,2),.06,3.1);col(cx-.62,cx+.62,cz-.62,cz+.62,0,4)}
  for(const i of[0,1,2])props.add('bin',223.6+i*.5,.075,57.2);col(223.3,224.9,56.9,57.5,0,1)}
 K.zone('');

 // ======== restrooms
 const pic=(t,en,bg,kind)=>patch(1.2,1.5,(k,w,h)=>{k.fillStyle=bg;k.fillRect(0,0,w,h);k.fillStyle='#fff';const fig=(x,f,s=1)=>{k.beginPath();k.arc(x,.24*s+.02,.1*s,0,7);k.fill();k.beginPath();if(f){k.moveTo(x-.08*s,.38*s);k.lineTo(x+.08*s,.38*s);k.lineTo(x+.24*s,.82*s);k.lineTo(x-.24*s,.82*s)}else{k.rect(x-.15*s,.38*s,.3*s,.45*s)}k.fill();k.fillRect(x-.1*s,.8*s,.08*s,.32*s);k.fillRect(x+.02*s,.8*s,.08*s,.32*s)};
  if(kind==='a'){k.beginPath();k.arc(.6,.2,.09,0,7);k.fill();k.lineWidth=.07;k.strokeStyle='#fff';k.beginPath();k.moveTo(.58,.32);k.lineTo(.6,.66);k.lineTo(.82,.66);k.lineTo(.92,.98);k.stroke();k.beginPath();k.arc(.56,.8,.26,-.4,3.9);k.stroke()}else fig(.6,kind==='f');T1(k,t,w/2,1.24,.17,'#fff','center');T1(k,en,w/2,1.4,.08,'#fff','center')});
 const PM=pic('男廁','Men','#1c4687','m'),PF=pic('女廁','Women','#b8322b','f'),PA=pic('無障礙・親子','Accessible / Family','#2b7f6d','a');
 const CW=Y+2.72,W0=.1;
 // room with cubicles along one long wall. s: which z side the cubicles are on (-1 = z0), d: which x end the doorway is at (+1 = x1)
 const room=(x0,x1,z0,z1,s,d,male)=>{const zw=s<0?z0:z1,zo=s<0?z1:z0,V=(a,b)=>[Math.min(zw-s*a,zw-s*b),Math.max(zw-s*a,zw-s*b)],O=(a,b)=>[Math.min(zo+s*a,zo+s*b),Math.max(zo+s*a,zo+s*b)],xs=d>0?x0:x1;
  up('wcf',x0,x1,z0,z1,Y+.004);down('panel',x0,x1,z0,z1,CW);for(const[a,b,o]of[[z0,z0+.03,'pz'],[z1-.03,z1,'nz']])B('cream2',x0,x1,Y,CW,a,b,['px','nx','pz','nz','py','ny'].filter(q=>q!==o).join(''));for(const[a,o]of[[x0,'px'],[x1-.03,'nx']])if((o==='px')===(d>0))B('cream2',a,a+.03,Y,CW,z0,z1,['px','nx','pz','nz','py','ny'].filter(q=>q!==o).join(''));
  for(let x=x0+.5;x<x1-1;x+=1.8)for(const o of z1-z0>4.5?[1.1,2.6,4.1]:[1.1,2.6])down('lamp',x,x+1.2,zw-s*o-.15,zw-s*o+.15,CW-.006);
  // cubicles
  const n=Math.floor((x1-x0-1.35)/.95),a0=d>0?x1-.02-n*.95:x0+.02,dp=1.5;for(let i=0;i<=n;i++){const x=a0+i*.95,[a,b]=V(.03,dp);B('lam',x-.015,x+.015,Y+.13,Y+2.05,a,b);const[p,q]=V(dp-.03,dp);B('lamd',x-.09,x+.09,Y+.13,Y+2.05,p,q);for(const o of[-.06,.06])post('ss',x+o,(p+q)/2,.014,Y,Y+.13)}
  {const[p,q]=V(dp-.035,dp+.005);B('ss',a0,a0+n*.95,Y+2.05,Y+2.1,p,q)}
  for(let i=0;i<n;i++){const x=a0+i*.95,open=(i*5+1)%3===0,[p,q]=V(dp-.028,dp-.002),u0=x+.1,u1=x+.85;if(open){const e=V(dp-.74,dp-.02);B('lam',u0,u0+.026,Y+.15,Y+2.0,...e)}else{B('lam',u0,u1,Y+.15,Y+2.0,p,q);const[m,w]=V(dp-.03,dp+.02);B('ss',u1-.12,u1-.04,Y+1.0,Y+1.1,m,w);B(i%4?'green':'red',u1-.1,u1-.06,Y+1.12,Y+1.15,...V(dp-.03,dp+.004))}
   props.add('wc',x+.475,Y+.004,zw-s*.34,s<0?0:Math.PI);B('ss',x+.03,x+.12,Y+.7,Y+.85,...V(.62,.82))}
  {const[a,b]=V(0,dp+.02);solid(a0,a0+n*.95,a,b,L2,Y+2)}
  // basins on a dark stone counter at the far end, wide mirror with a light above
  {const c0=xs+(d>0?0:-.55),c1=c0+.55,w=xs+d*.035,[za,zb]=O(.05,z1-z0-(s<0||1?dp+.35:0)),m=Math.max(1,Math.floor((zb-za)/.8));B('black',c0,c1,Y+.76,Y+.82,za,zb);B('cream2',Math.min(xs+d*.03,xs+d*.45),Math.max(xs+d*.03,xs+d*.45),Y+.35,Y+.76,za,zb);const mir=(n,y0,y1,a,b,e)=>d>0?Q4(n,[w+e,y0,b],[w+e,y0,a],[w+e,y1,a],[w+e,y1,b]):Q4(n,[w-e,y0,a],[w-e,y0,b],[w-e,y1,b],[w-e,y1,a]);mir('mirror',Y+1.12,Y+2.15,za+.06,zb-.06,0);B('white',Math.min(w,w+d*.12),Math.max(w,w+d*.12),Y+2.2,Y+2.27,za,zb);down('lamp',Math.min(w+d*.02,w+d*.11),Math.max(w+d*.02,w+d*.11),za+.05,zb-.05,Y+2.198);
   for(let i=0;i<m;i++){const z=za+(zb-za)*(i+.5)/m;props.add('basin',xs+d*.27,Y+.82,z,d>0?Math.PI/2:-Math.PI/2);if(i)B('ss',Math.min(w,w+d*.09),Math.max(w,w+d*.09),Y+1.0,Y+1.1,z-(zb-za)/m/2-.035,z-(zb-za)/m/2+.035)}solid(c0,c1,za,zb,L2,Y+1)}
  if(male){const u=Math.min(6,Math.floor((x1-x0-2.6)/.82)),b0=d>0?x1-.75-u*.82:x0+.75;for(let i=0;i<u;i++){const x=b0+(i+.5)*.82;props.add('urinal',x,Y,zo+s*.035,s<0?Math.PI:0);if(i)B('lam',b0+i*.82-.012,b0+i*.82+.012,Y+.72,Y+1.32,...O(.03,.34))}B('black',b0,b0+u*.82,Y+1.42,Y+1.46,...O(.03,.14));solid(b0,b0+u*.82,...O(0,.42),L2,Y+1.2)}
  else props.add('dryer',(x0+x1)/2+.6,Y,zo+s*.03,s<0?Math.PI:0);
  props.add('bin',xs+d*.3,Y,zo+s*(z1-z0-dp-.2))};
 const acc=(x0,x1,z0,z1,d)=>{up('wcf',x0,x1,z0,z1,Y+.004);down('panel',x0,x1,z0,z1,CW);for(const o of[-1.2,1.2])down('lamp',(x0+x1)/2+o-.6,(x0+x1)/2+o+.6,(z0+z1)/2-.25,(z0+z1)/2+.25,CW-.006);for(const[a,b,o]of[[z0,z0+.03,'pz'],[z1-.03,z1,'nz']])B('cream2',x0,x1,Y,CW,a,b,['px','nx','pz','nz','py','ny'].filter(q=>q!==o).join(''));const xs=d>0?x0:x1;B('cream2',Math.min(xs,xs+d*.03),Math.max(xs,xs+d*.03),Y,CW,z0,z1,'pynypznz'+(d>0?'nx':'px'));
  props.add('wc',xs+d*.4,Y+.004,z0+.75,d*Math.PI/2);props.add('grab',xs+d*.04,Y,z0+.36,d*Math.PI/2);props.add('grab',xs+d*.04,Y,z0+1.14,d*Math.PI/2);solid(Math.min(xs,xs+d*.75),Math.max(xs,xs+d*.75),z0+.3,z0+1.2,L2,Y+1);
  const bx=xs+d*1.9;props.add('basin',bx,Y+.72,z0+.27,0);B('white',bx-.3,bx+.3,Y+.66,Y+.72,z0+.03,z0+.5);Q4('mirror',[bx-.35,Y+1.05,z0+.036],[bx+.35,Y+1.05,z0+.036],[bx+.35,Y+2,z0+.036],[bx-.35,Y+2,z0+.036]);solid(bx-.3,bx+.3,z0,z0+.5,L2,Y+1);B('white',bx+d*.9-.4,bx+d*.9+.4,Y+.85,Y+1.4,z1-.15,z1-.03);B('lam',bx+d*.9-.36,bx+d*.9+.36,Y+.9,Y+1.35,z1-.17,z1-.15)};
 const wf=(x0,x1,z0,z1)=>{walkFloor({cx:0,cz:0,ax:1,az:0},x0,x1,z0,z1,L2,null,CW);WALK[WALK.length-1].ymax=11.5};
 const wz=(x,a,b)=>{B('cream2',x-W0,x+W0,Y,CW,a,b);solid(x-W0,x+W0,a,b)},wx=(z,a,b)=>{B('cream2',a,b,Y,CW,z-W0,z+W0);solid(a,b,z-W0,z+W0)};
 // block 1: the bay beside 7-ELEVEN. Entrance z 44.2, men to the west, women behind, accessible room off the bay
 {wf(209,234,38.6,44.5);wf(216.4,222.3,44.2,47);
  const zE=44.2,a=222.7,b=227.9;for(const[p,q]of[[222,a],[b,228.5]]){B('tile',p,q,Y,CH+.12,zE-.1,zE+.1,'ny');solid(p,q,zE-.1,zE+.1)}B('tile',a,b,Y+2.6,CH+.12,zE-.1,zE+.1);for(const x of[a,b])B('ss',x-.04,x+.04,Y,Y+2.6,zE-.13,zE+.13,'nypy');B('ss',a,b,Y+2.56,Y+2.64,zE-.13,zE+.13);
  up('wcf',222.05,228.35,42.35,44.24,Y+.004);down('panel',222.05,228.35,42.35,44.15,CW);down('lamp',223,227.4,43.1,43.46,CW-.006);
  room(209.1,221.9,38.75,44.1,-1,1,true);room(222.1,228.3,38.75,42.2,-1,1,false);
  wz(222,38.7,42.4);wz(222,43.75,44.1);B('cream2',221.9,222.1,Y+2.2,CW,42.4,43.75);wz(209,38.7,44.2);wz(228.38,38.7,44.2);wx(44.2,209,222);wx(38.68,209,228.4);
  wx(42.28,222,224.6);B('cream2',224.6,225.9,Y+2.2,CW,42.18,42.38);wx(42.28,225.9,228.4);
  put(PM,222.115,Y+1.65,43.0-1.35,1.0,1.25,'px','print');put(PF,226.9,Y+1.55,42.39,1.0,1.25,'pz','print');
  hang([['洗手間','Restrooms',WHT,1],['男廁 ←','Men',['#1c4687','#fff'],.9],['↑ 女廁','Women',['#b8322b','#fff'],.9]],null,(a+b)/2,Y+3.05,44.42,4.4,.5,'pz');
  // accessible room, sliding door on the bay's west wall
  acc(216.6,221.9,44.32,46.85,1);wx(46.9,216.5,222);wz(216.5,44.2,46.95);const da=44.75,db=45.85;for(const[p,q]of[[44.3,da],[db,47]]){B('tile',221.9,222.1,Y,CH+.12,p,q,'ny');solid(221.9,222.1,p,q)}B('tile',221.9,222.1,Y+2.2,CH+.12,da,db);B('ss',222.1,222.15,Y+2.18,Y+2.3,da-.1,db+1.05);B('lam',222.11,222.15,Y+.02,Y+2.18,db-.05,db+1.0);B('ss',222.15,222.19,Y+.8,Y+1.4,db+.08,db+.12);put(PA,222.12,Y+2.72,45.3,.72,.9,'px','print')}
 // block 2: paid area, beside the small gates (doors toward platform 3 and 2)
 {const xw=113.98;wf(102.8,114.3,33.9,45.4);for(const[p,q]of[[33.9,37.6],[41.7,45.4]]){}
  B('tile',xw-.13,114.15,Y+2.6,CH+.12,37.4,42);B('ss',xw-.15,114.18,Y+2.56,Y+2.64,37.4,42);for(const z of[37.4,42])B('ss',xw-.15,114.18,Y,Y+2.6,z-.04,z+.04,'nypy');
  up('wcf',111.9,113.85,34.05,45.25,Y+.004);down('panel',111.9,113.85,34.05,45.25,CW);down('lamp',112.7,113.06,35,44.4,CW-.006);
  room(103.1,111.7,34.05,38.9,-1,1,true);room(103.1,111.7,41.35,45.25,1,1,false);acc(107,111.7,39.1,41.15,1);
  wx(33.95,103,113.85);wx(45.35,103,113.85);wz(103,33.95,45.35);wx(39,103,111.9);wx(41.25,103,111.9);wz(107,39.1,41.2);
  for(const[p,q]of[[33.95,37.2],[38.5,39.75],[40.95,42.1],[43.4,45.35]])wz(111.8,p,q);for(const[p,q]of[[37.2,38.5],[39.75,40.95],[42.1,43.4]]){B('cream2',111.7,111.9,Y+2.2,CW,p,q);B('ss',111.68,111.92,Y+2.16,Y+2.22,p,q)}
  // outside of the block in the lobby
  B('tile',102.88,113.85,Y,CH+.12,33.8,33.86,'pypzny');B('tile',102.88,113.85,Y,CH+.12,45.44,45.5,'pynzny');B('tile',102.82,102.9,Y,CH+.12,33.8,45.5,'pypxny');
  put(PM,111.915,Y+1.65,36.4,1.0,1.25,'px','print');put(PF,111.915,Y+1.65,44.2,1.0,1.25,'px','print');put(PA,111.915,Y+1.7,41.42-.0,.62,.78,'px','print');
  hang([['洗手間','Restrooms',WHT,1.2],['↖ 男廁','Men',['#1c4687','#fff'],.9],['女廁 ↗','Women',['#b8322b','#fff'],.9]],null,114.5,Y+3.05,39.7,4.4,.5,'px')}
 // ---- platforms: rows of steel seats back from the edge, drinks machines
 K.zone('~out');{const PY=15.3,vend=patch(1.0,1.75,(k,w,h)=>{k.fillStyle='#f2f3f2';k.fillRect(0,0,w,h);k.fillStyle='#c4302a';k.fillRect(0,0,w,.16);T1(k,'飲料 DRINKS',w/2,.085,.085,'#fff','center');k.fillStyle='#e3ecef';k.fillRect(.06,.21,.88,.86);const C=['#b8332c','#2f6a4c','#d7a43a','#34507a','#e8e4da','#7a4a2c','#8fb0c4'];for(let r=0;r<3;r++)for(let i=0;i<7;i++){const x=.1+i*.118,y=.25+r*.28;k.fillStyle=C[(i*3+r*2)%7];k.fillRect(x,y+.05,.07,.14);k.fillRect(x+.02,y,.03,.06);k.fillStyle='rgba(255,255,255,.7)';k.fillRect(x,y+.1,.07,.04);k.fillStyle='#c4302a';k.fillRect(x+.005,y+.215,.06,.022)}k.fillStyle='#2b2f33';k.fillRect(.7,1.13,.2,.17);k.fillStyle='#7fd0e8';k.fillRect(.72,1.15,.16,.06);k.fillStyle='#3b4045';k.fillRect(.14,1.42,.72,.2)});
  for(const zc of[28.5,45.5,60.25])for(const x of[82.5,232.5]){const a=zc+1,b=a+.8;B('white',x,x+1,PY+.06,PY+1.9,a,b,'ny');B('dark',x+.04,x+.96,PY,PY+.06,a+.05,b,'ny');put(vend,x+.5,PY+1.0,a-.006,1.0,1.75,'nz')}
  for(const[zc,s]of[[24.7,1],[32.3,-1],[41.7,1],[49.3,-1],[56.2,1],[64.3,-1]])for(const x0 of[0.5,60.5,240.5,300.5]){const z=zc+s*1.6;for(let i=0;i<6;i++)props.add('seatG@',x0+(i+.5)*.62,PY,z,s>0?Math.PI:0);for(let i=0;i<=6;i++)props.add('arm@',x0+i*.62,PY,z,s>0?Math.PI:0);B('steel',x0,x0+3.72,PY+.33,PY+.38,z-.03,z+.03);for(const e of[.31,3.41]){post('steel',x0+e,z,.03,PY,PY+.35);B('steel',x0+e-.03,x0+e+.03,PY,PY+.035,z-.3,z+.3,'ny')}}}
 // ---- benches and planters on the deck
 for(const x of[104.5,110.5,189.5,195.5])for(const z of[-4.7,3.3])for(const o of[1,3])props.add('bench@',x+o,Y,z);
 for(const[x,z]of[[99.5,-9],[203,8],[132.5,-10.5],[167.5,-10.5]])for(let i=0;i<3;i++)props.add('plant@',x+Math.cos(i*2.1)*.32,Y,z+Math.sin(i*2.1)*.32,i*1.9,[1.35,1.15,1][i]);
}
