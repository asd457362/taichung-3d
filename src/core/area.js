// ---------- the game builds one part of the city at a time ----------
// The whole city needs more memory than a phone gives a page, and it keeps growing, so a PC does the same with larger parts (AREA.K). The menu comes first and only what lies round a few stops of
// one district's tour is built.
// Building starts behind the menu with the district most likely to be picked (AREA.guess): picking that one saves the time spent on the menu, picking another starts the page again for that one.
// Walking out of that part: the next one is built underneath in a second room while the visitor walks on, then they change places (edge, hand, take; the rooms: index.html). Where memory
// is short, and for a stop elsewhere on a tour, the last view stays up as a picture until the next part is there (AREA.move).
// core/areas.json (node scripts/areas.mjs): sites = file → box it fills [x0, x1, z0, z1]; stops = every stop of the tours with its group. vite.config.js puts `if(AREA.site(file))` round each file in src/zones/ that shares no names with others.
// The address may end in ?area=all (kept for the visit): the whole city in one page, for tests and data scripts. AREA.on is false then, and site() and has() always say yes.
const AREA={on:true,pts:[],at:null,
 // metres from the nearest of pts: SITE = hand-made places, DATA = streets and houses, EDGE = go on to the next part. Round one spot (walking or flying freely) they reach further
 SITE:500,DATA:900,EDGE:400,NEXT:300,
 // how much further a PC reaches: it sees further on high (QP.view) and has the memory
 K:SLIM?1:{high:1.5,mid:1.25,low:1}[QN],reach(o){for(const k in o)this[k]=o[k]*this.K},
 // a PC also keeps the houses and streets along the whole railway when a station is near: the train leaves the part, and the next one is built only after getting off
 RAIL:[-5900,1500,-200,360],rail:false,track(x,z){const b=this.RAIL;return this.rail&&x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]},
 d(x,z){let d=1e9;for(const p of this.pts)d=Math.min(d,Math.hypot(p[0]-x,p[1]-z));return d},
 has(x,z,m=this.DATA){return!this.on||this.d(x,z)<m||m===this.DATA&&this.track(x,z)},
 // any corner of an outline or a line within reach; lines may have long pieces
 near(p,m=this.DATA){if(!this.on)return true;for(let i=0;i<p.length;i++){if(this.d(p[i][0],p[i][1])<m||m===this.DATA&&this.track(p[i][0],p[i][1]))return true;if(i){const[a,b]=[p[i-1],p[i]],n=Math.floor(Math.hypot(a[0]-b[0],a[1]-b[1])/300);for(let k=1;k<=n;k++)if(this.d(a[0]+(b[0]-a[0])*k/(n+1),a[1]+(b[1]-a[1])*k/(n+1))<m)return true}}return false},
 // the platforms of 五權 and 大慶 stay: the trains stop there
 always:['zones/west/wuquan.js','zones/south/daqing.js','zones/south/daqing_mrt.js','zones/south/jiuzhangli.js','zones/south/fengle.js'],// the metro stations look at MRT (core/metro_data.js), which is null far away
 // rooms inside a building (STOPINFO.inner) are left out when the visitor can't come near them without going on to the next part
 site(f){if(!this.on||this.always.includes(f))return true;const q=(STOPINFO.inner||{})[f],b=q||STOPINFO.sites[f],m=q?this.EDGE+150:this.SITE;if(!b)return true;return this.pts.some(([x,z])=>Math.hypot(Math.max(b[0]-x,0,x-b[1]),Math.max(b[2]-z,0,z-b[3]))<m)},
 // which part to build for a place: at = {d: district, n: stop, w: [x,y,z,yaw] when walking, f: [x,z] when flying}
 aim(at){this.at=at;const S=STOPINFO.stops,s=S.find(s=>s.n===at.n)||S.find(s=>s.g===at.d+'0'),P=q=>[[q.look[0],q.look[2]],[q.walk[0],q.walk[2]]],free=at.w?[at.w[0],at.w[2]]:at.f;
  this.reach(free?{SITE:850,DATA:1150,EDGE:620,NEXT:550}:{SITE:500,DATA:900,EDGE:400,NEXT:300});this.pts=free?[free]:S.filter(q=>q.g===s.g).flatMap(P);const b=this.RAIL;this.rail=!SLIM&&this.pts.some(([x,z])=>x>b[0]-this.EDGE&&x<b[1]+this.EDGE&&z>b[2]-this.EDGE&&z<b[3]+this.EDGE)},
 stop(n){if(!this.on)return true;const s=STOPINFO.stops.find(s=>s.n===n);return!s||this.d(s.look[0],s.look[2])<this.NEXT},
 // to another part of the city, for a stop or a district: the view stays up as a picture while the new part is built; from the menu, the menu stays. Without rooms the page starts again
 move(at,st){if(this.gone)return;this.gone=LOAD.halt=true;QSTORE.set('tc3dTry','');
  if(ROOMS){let img='';if(LOAD.done&&!MENU.open)try{SHARP.off();if(FXAA)FXAA.on=false;R.render(S,cam);img=R.domElement.toDataURL('image/jpeg',.85)}catch(e){}return ROOMS.go({...at,st},img,at.w||at.f?'前面的街區準備中':'前往'+(at.n||''))}
  try{sessionStorage.setItem('tc3dAt',JSON.stringify(at))}catch(e){}try{MENU.travel(at)}catch(e){}/* still building: no MENU yet, index.html has marked the district */
  setTimeout(()=>{this.close();location.reload()},120)},
 // the graphics memory goes back first: the browser may hold on to the old page for a while
 close(){LOAD.halt=true;S.clear();R.dispose();R.forceContextLoss()},
 // after the change the old room gives its graphics memory back bit by bit; all at once is a stop the visitor feels. done = nothing is left but the empty room
 unload(done){LOAD.halt=true;const Q=new Set();S.traverse(o=>{if(o.geometry)Q.add(o.geometry);for(const m of[].concat(o.material||[]))for(const k in m)if(m[k]&&m[k].isTexture)Q.add(m[k])});let l=performance.now();const L=[...Q],go=()=>{const t=performance.now(),ms=Math.max(3,Math.min(18,(t-l)*.09));l=t;while(L.length&&performance.now()-t<ms)L.pop().dispose();if(L.length)setTimeout(go,30);else done()};go()},
 // the district to build before one is picked: the last one, or the next that has not been toured yet once that tour is done
 guess(){const L=[...document.querySelectorAll('.zone')].map(z=>z.dataset.d),last=QSTORE.get('tc3dLast');let seen=[];try{seen=JSON.parse(localStorage.getItem('tc3dSeen'))||[]}catch(e){}
  const i=L.indexOf(last);if(i<0)return L[0];return seen.includes(last)&&[...L.slice(i+1),...L.slice(0,i)].find(d=>!seen.includes(d))||last},
 // a district is picked while the city is still being built (window.__go, index.html); MENU.ready takes over at the end
 pick(d){if(this.gone)return;QSTORE.set('tc3dLast',d);if(d===this.at.d)LOAD.el.classList.remove('idle');else this.move({d})},
 // ---- walking on into the next part
 // asked by the loop about once a second. T = how long building underneath took last time (s). It starts early enough to be ready at EDGE, round a point ahead of the visitor;
 // when it is ready and nearer, the visitor changes rooms. Whoever is faster waits at STOP (walkers and drivers stand still there, with a line of text)
 wait:false,trail:[],
 edge(){if(!this.on||this.gone||ROOM&&ROOM.back)return;const N=ROOMS&&ROOMS.next,w=mode==='walk',x=w?pos.x:orbit.tx,z=w?pos.z:orbit.tz,off=tween||TRD.tr||SIT.s||MENU.open||MENU.busy||GARAGE.open||!w&&mode!=='fly',t=performance.now()/1000,Q=this.trail;
  Q.push([t,x,z]);while(Q.length>2&&t-Q[0][0]>6)Q.shift();if(off){Q.length=0;this.wait=false;if(N&&!TRD.tr&&!SIT.s)ROOMS.drop();return}
  const d=this.d(x,z)-(w?0:200),[t0,x0,z0]=Q[0],dx=x-x0,dz=z-z0,l=Math.hypot(dx,dz),v=t-t0>1?l/(t-t0):0,STOP=this.EDGE+230,at=()=>({d:TOUR.id,n:POIS[idx].n,w:[x,w?pos.y:0,z,yaw]});
  if(!ROOMS||!ROOMS.two){if(d>this.EDGE)this.move(w?{...at(),r:ride}:{d:TOUR.id,n:POIS[idx].n,f:[x,z],o:{...orbit}},ROOMS?this.state():undefined);return}
  if(!N){const T=Math.min(90,+QSTORE.get('tc3dBgT')||60);if(d<Math.max(60,this.EDGE-Math.max(v,2)*T*1.25))return;
   // which way: where the visitor is heading, or straight out
   let ux=dx/l,uz=dz/l;if(l<4){const p=this.pts.reduce((a,b)=>Math.hypot(b[0]-x,b[1]-z)<Math.hypot(a[0]-x,a[1]-z)?b:a),q=Math.hypot(x-p[0],z-p[1])||1;ux=(x-p[0])/q;uz=(z-p[1])/q}
   const far=d>STOP?0:Math.min(520,120+v*T),a=at();a.w[0]+=ux*far;a.w[2]+=uz*far;this.T=T;ROOMS.ahead(a);return}
  const e=Math.hypot(x-N.c[0],z-N.c[1]);
  if(N.ready&&e<Math.max(d,0)&&e<this.EDGE)return this.hand(N);
  if(d<this.EDGE&&(e>900||e>d+520)){this.wait=false;return ROOMS.drop()}// turned round
  this.wait=w&&d>STOP;if(this.wait&&e>this.EDGE)return ROOMS.drop();{const left=(STOP-d)/Math.max(v,1),need=this.T*(1-N.p);N.hurry=this.wait?1:Math.max(0,Math.min(.95,need/left-.7))}/* 0: on time at this pace */ROOMS.say(d>STOP?'前面的街區快好了 '+Math.round(N.p*100)+'%':'')},
 // all that goes along into the next room
 state(){const c=o=>o&&{...o};return{mode,d:TOUR.id,n:POIS[idx].n,pos:pos.toArray(),yaw,pitch,heading,tp,ride,DV:{...DV,last:null},car:c(PV.car.at),scooter:c(PV.scooter.at),orbit:{...orbit},TOD,keys:{...keys},phase,camD,walkD,footY,cam:cam.position.toArray(),t0:performance.now()-t0}},
 hand(N){const o=N.contentWindow.__room;o.take(this.state());QSTORE.set('tc3dBgT',String(Math.round(N.took)));this.gone=true;ROOMS.swap()},
 // in the new room: carry on where the old one stopped
 take(s){s=JSON.parse(JSON.stringify(s));/* own copies: anything of the old room would keep all of it alive */const d=DISTRICTS.find(d=>d.id===s.d)||TOUR;TOUR=d;idx=Math.max(0,POIS.findIndex(p=>p.n===s.n));MENU.open=MENU.busy=false;MENU.started=true;MENU.el.hidden=true;QSTORE.set('tc3dLast',d.id);
  if(ROOM)ROOM.back=false;setMode(s.mode);clearTimeout(window._ht);$('help').hidden=true;tween=null;pos.fromArray(s.pos);({yaw,pitch,heading,phase,camD,walkD,footY}=s);lastYaw=yaw;if(tp!==s.tp)$('bView').onclick();Object.assign(orbit,s.orbit);Object.assign(keys,s.keys);
  PV.car.at=s.car;PV.scooter.at=s.scooter;Object.assign(DV,s.DV);if(s.ride){ride=s.ride;PV[ride].at=null}rideUI();if(TOD!==s.TOD)setTime(s.TOD);cam.position.fromArray(s.cam);this.trail.length=0;last=performance.now();t0=last-s.t0;winT=-1e9;shT=-1e9},
 // while this room waits underneath: keep the houses and things round the visitor of the other room built, a few milliseconds at a time. ready = nothing is left to do
 follow(){const o=ROOMS.live.contentWindow.__room.at(),slow=ROOM.hurry>=1?20:5;if(TOD!==o.TOD)setTime(o.TOD);const x=o.x,z=o.z,near=this.d(x,z)<this.EDGE;if(!near){ROOM.ready=false;this.looks=0;return}
  cam.position.set(x,o.y,z);const more=CHUNKS.step?CHUNKS.step(x,z,o.y,slow,true):false;
  if(!more){if(Math.hypot(x-winX,z-winZ)>25){winX=x;winZ=z;winV=QP.view;REPICK.start(x,z,QP.view)}if(REPICK.q.length)REPICK.run(slow)}gpuFlush(3);
  // then a look round, one picture at a time: what was built last goes to the graphics card now and not at the change
  // First the shadows alone (looking up), then all the way round: an upright phone sees only some 35 degrees at once, so the number of looks goes by the width of the picture.
  // Only a corner of the canvas is painted: what counts is that everything gets uploaded, the pixels are thrown away
  const n=Math.min(12,Math.ceil(Math.PI*2/(2*Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)*.95)));
  if(!more&&!REPICK.q.length&&!GPUQ.length&&!ROOM.ready&&(this.looks=(this.looks||0)+1)<n+5){const k=this.looks-3;if(k<0)return rehearse(k+2);cam.rotation.set(k<2?1.5:0,(o.yaw||0)+(k-1)*Math.PI*2/n,0,'YXZ');if(k===1){sun.target.position.set(x,0,z);R.shadowMap.needsUpdate=true}
   cam.updateMatrixWorld();if(k===2)rehearse(2);R.setScissorTest(true);R.setScissor(0,0,24,24);R.render(S,cam);R.setScissorTest(false);if(k===2)rehearse(3);return}
  if(!more&&!REPICK.q.length&&!GPUQ.length){if(!ROOM.took)ROOM.took=(performance.now()+performance.timeOrigin-parent.performance.timeOrigin-ROOM.t0)/1000;ROOM.ready=true}}};
if(ROOM)window.__room={close:()=>AREA.close(),unload:f=>AREA.unload(f),take:s=>AREA.take(s),at:()=>({x:mode==='fly'?orbit.tx:cam.position.x,y:cam.position.y,z:mode==='fly'?orbit.tz:cam.position.z,yaw,TOD}),turn:turnBy};
{const q=new URLSearchParams(location.search).get('area');if(q)try{sessionStorage.setItem('tc3dArea',q)}catch(e){}let v=q;try{v=v||sessionStorage.getItem('tc3dArea')}catch(e){}if(v)AREA.on=v!=='all'}
if(AREA.on){let at=ROOM&&ROOM.at;if(!at)try{at=JSON.parse(sessionStorage.getItem('tc3dAt'))}catch(e){}
 // nobody has picked yet: the menu gets its pictures first, then the likeliest district is built behind it. Not after a load that crashed the page: then nothing is built until a district is picked
 if(!at){LOAD.show(.04,'');LOAD.el.classList.add('idle');const pick=new Promise(r=>{window.__wait=r});
  if(LOAD.fell){QSTORE.set('tc3dTry','');/* closing the page at the menu is not a crash */if(!window.__pick)await pick;QSTORE.set('tc3dTry',QN)}
  else if(!window.__pick)await Promise.race([pick,Promise.all([...document.querySelectorAll('.zone img')].map(i=>i.decode().catch(()=>{}))),new Promise(r=>setTimeout(r,1500))]);
  at={d:window.__pick||AREA.guess()};if(window.__pick){QSTORE.set('tc3dLast',at.d);LOAD.el.classList.remove('idle')}window.__go=d=>AREA.pick(d)}
 AREA.aim(at);LOAD.show(.06,'讀取地圖資料')}
// lists that the zones share: stops (name, text, look, camera offset, distance), lit footpaths; car park where the night market stands
const HZP=[],NMPATHS=[],NMLOT=[[1462,955],[1554,999],[1550,1041],[1456,1000]];
