// ---------- station plaza (站前廣場) ----------
// Aerial and street photos, see refs/station_hall_SOURCES.md: light granite paving laid with long grey bands and stepped chevrons, one leaf-shaped
// terracotta field pointing at the new station, thin grass strips along its straight edge, a lawn belt round the 建國路 kerb (the OSM grass polygon),
// round tree islands at both ends. World coordinates. The sculptures are built in plaza_art.js.
const PLZ={// outline of the paved area: 建國路 pavement, service lane, grand stair, new station forecourt, old station
 base:[[-63.5,-43.5],[-61,-47.5],[-53,-56.6],[-44.1,-62.8],[-34.5,-67],[-14.8,-68.6],[-2.8,-65.5],[46,-49.9],[58,-46.8],[58.2,-31.6],[62.4,-23.6],[92,-14.6],[92,-11.6],[-73,-11.6],[-84.5,-13.6],[-84.5,-17.4]],
 lawn:[[-61,-47.5],[-53,-56.6],[-49.9,-58.7],[-44.1,-62.8],[-40.6,-65],[-34.5,-67],[-26.1,-68],[-14.8,-68.6],[-7.3,-66.8],[-2.8,-65.5],[46,-49.9],[44,-46.1],[41.1,-43.7],[34.6,-41.1],[27.3,-40.8],[22.1,-41.6],[3.5,-52.6],[-12.8,-59.3],[-28.2,-59.7],[-35.7,-55.6],[-41,-49.4],[-46.6,-43],[-49.3,-41.5],[-52.6,-41.3],[-57.1,-43.6],[-59.5,-45.6]],
 leaf:[[18.5,-41.2],[2.6,-50.9],[-13.2,-57.4],[-27.6,-57.8],[-34.4,-54],[-39.4,-48.2],[-43.6,-43.2],[-44.2,-41.2]],
 round:[[-65.5,-33.5,5.6],[47.5,-34.8,2.7]]};
{const G1=[];// painted in order, later pieces over earlier ones
 // part of polygon s inside the convex polygon c
 const clip=(s,c)=>{const sg=Math.sign(pArea(c));for(let i=0;i<c.length&&s.length;i++){const a=c[i],b=c[(i+1)%c.length],d=p=>((b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]))*sg,o=[];
   s.forEach((p,j)=>{const q=s[(j+1)%s.length],dp=d(p),dq=d(q);if(dp>=0)o.push(p);if(dp*dq<0){const t=dp/(dp-dq);o.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});s=o}return s};
 const band=(a,b,w)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/l*w/2,nz=(b[0]-a[0])/l*w/2;return[[a[0]+nx,a[1]+nz],[b[0]+nx,b[1]+nz],[b[0]-nx,b[1]-nz],[a[0]-nx,a[1]-nz]]};
 const put=(p,c,rot=0)=>{if(p.length>2)G1.push([p,C(c),rot])},on=(shape,c,rot,sub=PLZ.base)=>put(clip(sub,shape),c,rot);
 const LT=0xe9e7e1,MID=0xa9aaa8,DK=0x74777a,RED=0xb56a55,RED2=0xa65c49;
 // long bands parallel to the old station
 for(const[z,w,c,x0,x1]of[[-14.2,.9,DK,-73,58],[-18.4,.5,MID,-73,60],[-22.6,1.5,MID,-73,14],[-22.6,.35,DK,-73,14],[-27.4,.6,DK,-60,30],[-31.6,1.8,MID,-56,8],[-36.4,.6,DK,-54,24],[-39.4,.9,MID,-50,34]])on(band([x0,z],[x1,z],w),c);
 // cross bands on the axis of the old station's door and at its corners
 for(const[x,w,c]of[[-29,.5,MID],[-7.5,.9,DK],[7.5,.9,DK],[29,.5,MID]])on(band([x,-12],[x,-40.6],w),c);
 // stepped chevrons toward the new station: slanted bands that break back halfway, wider and darker as they near the stair
 for(let i=0;i<5;i++){const x=18+i*8.4,c=i%2?DK:MID,w=1.1+i*.28;on(band([x,-40.4],[x+9,-27.2],w),c);on(band([x+9,-27.6],[x+1.5,-13],w),c);on(band([x+3.2,-40.4],[x+12.2,-27.2],.35),DK)}
 // the angle at the far end, round the tree island
 for(let i=0;i<3;i++)on(band([-50-i*4.6,-40.6],[-60-i*6.2,-12],i===1?1.7:.8),i===1?DK:MID);
 // terracotta leaf: rows of two tones along the street curve, three slanted stripes of light stone
 put(PLZ.leaf,RED);for(let z=-57;z<-41;z+=3.2)on([[-50,z],[24,z],[24,z+1.1],[-50,z+1.1]],RED2,0,PLZ.leaf);
 for(const[x,w]of[[-33,2.2],[-16.5,2.2],[0,2.2]])on(band([x-7,-60],[x+6,-40],w),LT,0,PLZ.leaf);
 PLZ.layers=G1;}
// lawns with a stone kerb; the belt keeps the city trees that already stand on it
const plazaKerb=[];{const kerb=(P,y=.24)=>P.forEach((a,i)=>plazaKerb.push([a,P[(i+1)%P.length],y]));
 fillPoly(PLZ.lawn,.19,'grass',C(0xd7e6b4));kerb(PLZ.lawn);
 for(const[x0,x1,z0,z1]of[[-42,-22,-40.2,-38.7],[-17.5,0,-40.2,-38.7],[5,17,-40.2,-38.7],[-24,-10,-34.4,-33.2],[33,49,-17.4,-15.2]]){const p=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];fillPoly(p,.19,'grass',C(0xd7e6b4));kerb(p)}
 for(const[cx,cz,r]of PLZ.round){const p=[...Array(24)].map((_,i)=>[cx+Math.cos(i*Math.PI/12)*r,cz+Math.sin(i*Math.PI/12)*r]);fillPoly(p,.42,'grass',C(0xcfe0ac));kerb(p,.48);ocol({cx,cz,ax:1,az:0},-r*.92,r*.92,-r*.92,r*.92,0,.6)}
 TREES.push([-67.6,-35,.95,'camphor'],[-63.4,-35.4,.85,'camphor'],[-65.2,-31,1,'camphor'],[47.5,-34.8,1.05,'camphor']);
 for(const x of[36,41,46])TREES.push([x,-16.3,.62,'luan'])}
function track(z,x0,x1,y){box(x0,x1,y,y+.05,z-1.4,z+1.4,C(0x77716a),'plain');for(const o of[-.56,.56])box(x0,x1,y+.05,y+.12,z+o-.05,z+o+.05,C(0x9aa0a6),'plain')}
