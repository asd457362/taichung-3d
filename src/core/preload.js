// ---------- everything the city needs is fetched at once ----------
// The parts ask for their pictures and models one after the other, some only near the end of the loading screen. Fetching them into the browser's cache from the start lets the download run while the city is being built.
// In order of first use; * = not at quality 低. A file missing here still loads, only later; a listed file that is never used is a wasted download, so take it out.
const heroKey=()=>(location.hash.match(/^#hero=([\w-]{43})$/)||[])[1]||null;// the personal link, see core/my_hero.js
const PRELOAD=`tex/ph/white_plaster_02_c.webp tex/ph/roof_slates_02_c.webp tex/ph/red_brick_c.webp tex/tc_pave_n.jpg tex/tc_pave_c.jpg tex/ns_concrete.webp *tex/ns_concrete_n.webp tex/ns_ceiling.webp tex/ns_metal.webp *tex/ns_metal_n.webp
models/ns_facades.glb.pack tex/tc_conc_n.jpg tex/tc_conc_c.jpg bake/station_hall_lm.json tex/tc_roof_c.jpg *tex/tc_roof_n.jpg *tex/tc_conc_r.jpg *tex/tc_pave_r.jpg *tex/tc_roof_r.jpg
tex/fac_c_s.jpg tex/fac_e_s.jpg *tex/fac_r_s.jpg *tex/fac_n_s.jpg tex/roof_c.jpg *tex/roof_n.jpg *tex/roof_r.jpg tex/shop_c.jpg tex/shop_e.jpg *tex/shop_n.jpg *tex/shop_r.jpg tex/office_c.jpg tex/office_e.jpg *tex/office_n.jpg *tex/office_r.jpg
tex/kit_grate_c.jpg *tex/kit_grate_n.jpg *tex/kit_grate_r.jpg tex/kit_manh_c.jpg *tex/kit_manh_n.jpg *tex/kit_manh_r.jpg tex/ph/asphalt_02_c.webp tex/ph/large_grey_tiles_c.webp tex/kit_paver_c.jpg *tex/kit_paver_h.jpg tex/kit_curb_c.jpg *tex/kit_curb_n.jpg tex/kit_lot_c.jpg
tex/zone_win.png tex/zone_win_e.jpg tex/zone_front.webp tex/zone_front_e.webp tex/zone_cage.png tex/zone_tile_c.jpg *tex/zone_tile_n.jpg *tex/zone_tile_r.jpg tex/zone_mosaic_c.jpg *tex/zone_mosaic_n.jpg *tex/zone_mosaic_r.jpg tex/zone_paint_c.jpg *tex/zone_paint_n.jpg *tex/zone_paint_r.jpg tex/zone_metal_c.jpg *tex/zone_metal_n.jpg *tex/zone_metal_r.jpg
tex/kit_grass_c.webp tex/ph/ganges_river_pebbles_c.webp tex/ph/stone_wall_c.webp models/hero.glb.pack models/people.webp models/people.bin.pack sky/day_bg_s.jpg *sky/day_env.hdr`.split(/\s+/)
 .map(u=>u==='models/hero.glb.pack'&&heroKey()?'models/own.bin':u)// the hero that will be played (core/my_hero.js)
 .filter(u=>QN!=='low'||u[0]!=='*').map(u=>u.replace('*','')).map(u=>QN==='high'?u.replace('_s.jpg','.jpg'):halfOf(u));
// Asked for in this order, eight at a time: with everything asked for at once, Chrome held back the pictures that building was waiting for (1.5 s on a 20 Mbps line)
if(!import.meta.env.DEV){let i=0;const get=async()=>{while(i<PRELOAD.length){const k=i++;try{const r=await fetch(PRELOAD[k],{priority:k<14?'auto':'low'});if(r.body)await r.body.pipeTo(new WritableStream())}catch(e){}}};for(let n=0;n<8;n++)get()}
// Models: vite.config.js puts a gzip copy (x.pack) next to them (the web host does not compress .glb and .bin; ns_facades.glb shrinks to a fifth). Where there is none, or the browser can't unpack it, the plain file is read.
const packed=async u=>{if(self.DecompressionStream&&!import.meta.env.DEV)try{const r=await fetch(u+'.pack');if(r.ok){const b=await r.arrayBuffer(),h=new Uint8Array(b,0,2);if(h[0]===31&&h[1]===139)return await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}}catch(e){}
 const r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);return r.arrayBuffer()},
 glb=u=>LOAD.track(packed(u).then(b=>{const m=new THREE.LoadingManager();m.setURLModifier(q=>{const i=q.indexOf('tex/');return i<0?q:halfOf(q.slice(i))});return new GLTFLoader(m).parseAsync(b,'models/')}));
