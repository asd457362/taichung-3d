// ---------- 精武車站: machines, notices, posters and floor marks (gen/station_details.js) in the station of zones/east/jingwu.js. Places are estimated ----------
// frame: a along the line, b across, as t and o in jingwu.js
{const J=ELINE.JF,K=landmarkKit(),F={o:[J.cx,J.cz],u:[J.ax,J.az],n:[-J.az,J.ax]},D=STDT(K,F),PY=15.3,CY=8.9,CC=12.3,SS=[.46,.48,.49];
 for(const s of[-1,1])D.platform({a0:-91,a1:91,tac:[5.35,5.67],s,y:PY,bw:9.95,tray:[5.9,19.5],off:[[4,27]],p:{vend:[-36,72],board:[-24,48],fire:[-60,36.5],help:[-72,63],post:[['p2',-57.2],['p3',-21.3],['p1',51],['p4',69]],clock:[-34,31]}});
 // concourse
 for(const b of[-8.9,-6,-4.4,-2.8,-1.2,1.2,2.8,4.4,6,8.9]){const p=K.AT(F,4.2,b,0);MHIN(K).gate({o:[p[0],p[2]],u:F.n,n:F.u.map(v=>-v)},CY,{tra:1,no:b<0?-1:1,size:[1,.6],reach:.7,e:[-1.2,6].includes(b)?[-1]:[1.2,-6].includes(b)?[1]:Math.abs(b)>8?[0]:[-1,1]})}
 D.tact(2.9,5.4,-.16,.16,CY+.013);for(const s of[-1,1])D.tact(5.1,5.42,s*.16,s*8.4,CY+.014);
 for(const s of[-1,1]){D.vend(13.5,s*12.75,CY,s>0?'B':'b',3);D.fire(9.5,s*12.6,CY,s>0?'B':'b');D.help(17,s*12.6,CY,s>0?'B':'b')}
 D.board(-19,0,CY,'A');D.clock(13,0,CY+2.75,CC);
 for(const[n,b]of[['p1',-11.3],['p3',-9.5],['p2',-7.7],['p4',7.7],['p2',9.5],['p1',11.3]])D.cab(n,27.86,b,CY+.8,1.25,1.8,'A',.1,SS,.05);
 for(const[n,a,s]of[['w1',-2.5,1],['w2',21.5,1],['w2',21.5,-1],['w1',-11,1]])D.cab(n,a,s*12.8,CY+1.25,3.4,1.09,s>0?'B':'b',.08,SS,.05);
 K.done(.35)}
