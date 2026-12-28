// ---------- 臺中車站, platforms 1–3: queue marks at the doors, notices, fire boxes, help points, clocks, speakers (gen/station_details.js). Places are estimated: each piece takes the first free spot near the one given ----------
{const K=landmarkKit(),F={o:[0,0],u:[1,0],n:[0,1]},D=STDT(K,F),PY=15.3,ph=(TPF.list.find(p=>p.st.n==='臺中')||{f:{x:0}}).f.x+3.45,
 // solid things standing on the platforms
 HERE=COL.filter(c=>c.x1>-16&&c.x0<326&&c.z1>24&&c.z0<65&&c.y1>PY+.3&&c.y0<PY+2),OH=OCOL.filter(c=>c.cx>-16&&c.cx<326&&c.cz>24&&c.cz<65&&c.y1>PY+.3&&c.y0<PY+2),SE=SITP.filter(s=>Math.abs(s.y-PY)<.3&&s.x>-16&&s.x<326),
 free=(x,z,rx,rz)=>!HERE.some(c=>c.x0<x+rx&&c.x1>x-rx&&c.z0<z+rz&&c.z1>z-rz)&&!OH.some(c=>{const[a,b]=fLoc(c,x,z);return a>c.t0-rx&&a<c.t1+rx&&b>c.o0-rz&&b<c.o1+rz})&&!SE.some(s=>Math.abs(s.x-x)<rx+.4&&Math.abs(s.z-z)<rz+.4),
 at=(x,z,rx,rz,f)=>{for(const d of[0,1.5,-1.5,3,-3,4.5,-4.5,6,-6,8,-8])if(free(x+d,z,rx,rz)){f(x+d);HERE.push({x0:x+d-rx,x1:x+d+rx,z0:z-rz,z1:z+rz});return}};
 for(const[z0,z1]of[[24.5,32.5],[41.5,49.5],[56,64.5]]){const zc=(z0+z1)/2;
  for(let x=ph+Math.ceil((-10-ph)/6.9)*6.9;x<320;x+=6.9)for(const[z,s]of[[z0+1.86,1],[z1-1.86,-1]])if(free(x,z,.8,.5))D.mark(x,z,PY+.016,s);
  for(const x of[30,98,206,264])at(x,zc,1.2,.9,q=>D.board(q,zc,PY,'b'));
  for(const x of[38,196,290])at(x,zc,.9,.9,q=>D.fire(q,zc,PY,'b'));for(const x of[60,232])at(x,zc,.6,.6,q=>D.help(q,zc,PY,'b'));
  for(const x of[24,90,214,300])D.clock(x,zc,PY+3.2,PY+4.9);for(const[x,z]of[[24,0],[90,0],[214,0],[300,0]])K.rod('metal',K.AT(F,x,z0+1.75,PY+4.86),K.AT(F,x,z1-1.75,PY+4.86),.03,[.78,.79,.78],5);
  for(let x=8;x<318;x+=28)for(const z of[z0+1.75,z1-1.75])D.ears(x,z,PY+4.76)}
 K.done(.35)}
