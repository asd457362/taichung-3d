// ---------- 中區 plots enter the lookup grids before the city is built: neighbours get blank party walls, trees and cars keep clear, the player is stopped at the walls ----------
const zReg=b=>{ZBOF.set(b.p,b);const xs=b.p.map(q=>q[0]),zs=b.p.map(q=>q[1]);for(let gx=Math.floor(Math.min(...xs)/30);gx<=Math.floor(Math.max(...xs)/30);gx++)for(let gz=Math.floor(Math.min(...zs)/30);gz<=Math.floor(Math.max(...zs)/30);gz++){const k=gx+','+gz;(ZBG.get(k)||ZBG.set(k,[]).get(k)).push(b.p);if(b.x)(ZBX.get(k)||ZBX.set(k,[]).get(k)).push(b)}};
const bldRec=(poly,H)=>{const bb=[Math.min(...poly.map(q=>q[0])),Math.max(...poly.map(q=>q[0])),Math.min(...poly.map(q=>q[1])),Math.max(...poly.map(q=>q[1]))],rec={poly,bb,H};BLD.push(rec);
 for(let gx=Math.floor(bb[0]/25);gx<=Math.floor(bb[1]/25);gx++)for(let gz=Math.floor(bb[2]/25);gz<=Math.floor(bb[3]/25);gz++){const k=gx+','+gz;(BGRID.get(k)||BGRID.set(k,[]).get(k)).push(rec)}return rec};
if(CENTRAL)for(const b of CENTRAL.b)zReg(b);
