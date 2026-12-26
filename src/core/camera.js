// ---------- camera & modes ----------
let TOUR=DISTRICTS[0];// district being toured (core/districts.js)
let mode='fly',yaw=0,pitch=0,idx=0,auto=null,tween=null;const pos=new THREE.Vector3();
const orbit={th:Math.PI+.55,ph:.95,r:520,tx:120,tz:20};
const keys={};let joy={x:0,y:0};
function setOrbitCam(){const o=orbit;cam.position.set(o.tx+o.r*Math.sin(o.ph)*Math.sin(o.th),o.r*Math.cos(o.ph),o.tz+o.r*Math.sin(o.ph)*Math.cos(o.th));cam.lookAt(o.tx,0,o.tz)}
function flyTo(p,l,dur=2.6){const o=new THREE.PerspectiveCamera();o.position.set(...p);o.lookAt(...l);tween={fp:cam.position.clone(),fq:cam.quaternion.clone(),tp:o.position.clone(),tq:o.quaternion.clone(),t0:performance.now(),d:dur*1000}}
function setMode(m){MENU.shut();mode=m;$('bTour').classList.toggle('on',m==='tour');$('bWalk').classList.toggle('on',m==='walk');$('bFly').classList.toggle('on',m==='fly');
 stopAuto();$('card').hidden=m!=='tour';$('help').hidden=m!=='walk';clearTimeout(window._ht);if(m==='walk')window._ht=setTimeout(()=>{$('help').hidden=true},6000);$('stick').hidden=!(m==='walk'&&mobile);$('gbar').hidden=$('mini').hidden=m!=='walk';$('ride').hidden=true;labs.forEach(l=>l.visible=m==='fly');
 if(document.pointerLockElement&&m!=='walk')document.exitPointerLock();
 if(m==='tour')go(idx);if(m==='walk')walkAt(POIS[TOUR.list[0]].walk);if(m==='fly'){tween=null;syncOrbit()}}
function walkAt(w){tween=null;if(ride)setRide(null,true);if(SIT.s)sitUp();trainOff();pos.set(w[0],w[1],w[2]);yaw=w[3];heading=w[3];pitch=0;mode='walk'}
// i = place in POIS. The tour stays inside the district that stop belongs to; after its last stop comes the menu.
function go(i){idx=(i+POIS.length)%POIS.length;const p=POIS[idx];if(!TOUR.list.includes(idx))TOUR=DISTRICTS.find(d=>d.list.includes(idx))||TOUR;if(!AREA.stop(p.n))return AREA.move({d:TOUR.id,n:p.n,a:!!auto});const k=TOUR.list.indexOf(idx),end=k===TOUR.list.length-1;
 $('ct').textContent=p.n;$('cx').textContent=p.t;$('step').textContent=TOUR.n+' '+(k+1)+' / '+TOUR.list.length;$('prev').disabled=k<1;$('next').textContent=end?'選下一區':'下一站';if(end){stopAuto();MENU.seen(TOUR.id)}flyTo(p.cam,p.look)}
function step(d){const k=TOUR.list.indexOf(idx)+d;if(k<0)return;if(k>=TOUR.list.length)return MENU.show();go(TOUR.list[k])}
function stopAuto(){clearInterval(auto);auto=null;$('auto').textContent='自動播放'}
$('bTour').onclick=()=>setMode('tour');$('bWalk').onclick=()=>setMode('walk');$('bFly').onclick=()=>setMode('fly');
$('prev').onclick=()=>{stopAuto();step(-1)};$('next').onclick=()=>{stopAuto();step(1)};
$('auto').onclick=()=>{if(auto)return stopAuto();if(idx===TOUR.list.at(-1))return;$('auto').textContent='暫停';auto=setInterval(()=>step(1),9000)};
$('here').onclick=()=>{const w=POIS[idx].walk;setMode('walk');walkAt(w)};

