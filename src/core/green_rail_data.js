// 綠空鐵道1908 south section: plan numbers shared by the mesh (zones/central/green_rail.js) and by the trees and lamps that must keep clear of it.
// x runs along the old line, z across it. Bank strips: [x0, x1, north edge]; the south edge is S. Streets below come from the map.
const TODS_LIT=i=>i%4===0;// every fourth step has a light strip
const GREENR=WORLD.parks[31]&&Math.abs(WORLD.parks[31][0][0]+177.1)<.2?{Y:5.4,S:25.6,x0:-1001,x1:-195,
 bank:[[-1001,-578.5,9.9],[-555.5,-386.5,9.9],[-371,-341,9.9],[-314.5,-286,9.9],[-286,-195,14.9]],
 bridges:[{x0:-578.5,x1:-555.5,n:9.9,road:[-574.6,-559.8]},{x0:-386.5,x1:-371,n:9.9},{x0:-341,x1:-314.5,n:9.9,road:[-336.9,-318.9]}],
 stairs:[{x0:-1012.2,x1:-1001,z0:9.9,z1:25.6,up:1},{x0:-195,x1:-183.8,z0:14.9,z1:25.6,up:-1},{x0:-555.5,x1:-544.3,z0:9.9,z1:12.7,up:1,side:1},{x0:-352.2,x1:-341,z0:9.9,z1:12.7,up:-1,side:1}],
 court:[[-1021.5,-1012.2,9,26.4],[-183.8,-177.2,14.2,30]],
 lift:[-314.5,-311.7,11.6,14.4],tunnel:[-462,-458.8],ends:[[-286,9.9,14.9]],
 spots:[{k:'totem',x:-990,z:15.4,r:1,t:'演武場站',en:'GUOGUANG RD.'},{k:'poem',x:-900,r:5},{k:'tea',x:-720,r:10},{k:'poem',x:-640,r:5},{k:'totem',x:-536,z:15.4,r:1,t:'老松町站',en:'OLD PINE STATION'},{k:'hut',x:-420,r:7.5},{k:'totem',x:-301,z:13.2,r:1,t:'綠川站',en:'GREEN RIVER'},{k:'totem',x:-204,z:16.2,r:1,t:'互助街',en:'HUZHU ST.'}]}:null;
if(GREENR){const G=GREENR;G.N=x=>x>-286?14.9:9.9;G.floor=[[G.x0-.02,-286,9.9],[-286.02,G.x1+.02,14.9]];
 // ground trees, lamps and parked things stay out of the strip (m = margin)
 G.inside=(x,z,m=0)=>x>-1012.2-m&&x<-183.8+m&&z>G.N(x)-m&&z<G.S+m;
 // 臺中綠空廊道 east of the station (kit/roads.js leaves these ways to zones/central/green_path.js); onPath = within r of the bicycle lane
 G.ways=WORLD.roads.filter(r=>r.t==='cycleway'&&r.n==='臺中綠空廊道');G.pts=[];G.glow=[];G.keep=new Set();
 G.onPath=(x,z,r)=>G.pts.some(p=>Math.abs(p[0]-x)<r&&Math.abs(p[1]-z)<r&&Math.hypot(p[0]-x,p[1]-z)<r)}
