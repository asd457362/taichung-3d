// ---------- main menu 「偉爸爸city」: pick a district, then its guided tour starts (markup and styles: index.html) ----------
// While it is open the loop draws nothing. A district may be picked before the city has finished loading.
const MENU={el:$('menu'),open:true,started:false,
 store(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}},
 // a tour counts as done when its last stop has been reached
 seen(id){const L=this.store('tc3dSeen')||[];if(!L.includes(id))this.store('tc3dSeen',[...L,id])},
 label(){const L=this.store('tc3dSeen')||[];document.querySelectorAll('.zone').forEach(z=>{const d=DISTRICTS.find(d=>d.id===z.dataset.d);z.querySelector('em').textContent=(L.includes(d.id)?'再逛一次':'開始第一次導覽')+'・'+d.list.length+' 站'})},
 show(){if(document.pointerLockElement)document.exitPointerLock();stopAuto();for(const k in keys)keys[k]=false;joy.x=joy.y=0;this.label();this.open=true;this.el.hidden=false;this.el.classList.remove('out','wait');
  document.querySelectorAll('.zone').forEach(z=>z.classList.remove('on'));$('msub').textContent='接下來想逛哪一區？';$('mback').hidden=!this.started;this.el.querySelector(`[data-d=${TOUR.id}]`).focus({preventScroll:true})},
 shut(){if(!this.open||this.busy)return;this.open=false;this.started=true;this.el.hidden=true},
 // the camera at the far end of the flight to a district's first stop, or to the place `at`; returns the number of the stop. LOAD.finish does this too, so that the houses and shaders there are ready before the menu lifts
 aim(d,at){TOUR=d;const k=at?d.list.find(i=>POIS[i].n===at.n):undefined,i=k===undefined?d.list[0]:k,p=at&&at.w?{cam:[at.w[0]+30,at.w[1]+25,at.w[2]+30],look:at.w}:at&&at.f?{cam:[at.f[0],200,at.f[1]+200],look:[at.f[0],0,at.f[1]]}:POIS[i],far=new THREE.Vector3(...p.cam).sub(V.set(...p.look)).multiplyScalar(1.9).add(V);far.y=Math.min(far.y+12,150);
  mode='shot';tween=null;cam.position.copy(far);cam.lookAt(...p.look);cam.updateMatrixWorld();return i},
 // go to a district: put the camera near its first stop, let the city there be built behind the menu, then lift the menu and fly in
 async enter(id,at){const d=DISTRICTS.find(d=>d.id===id);if(!d||this.busy)return;QSTORE.set('tc3dLast',id);{const n=at&&at.n||POIS[d.list[0]].n;if(!at&&!AREA.stop(n))return AREA.move({d:id,n})}this.busy=true;this.el.classList.add('wait');document.querySelectorAll('.zone').forEach(z=>z.classList.toggle('on',z.dataset.d===id));$('mback').hidden=true;$('msub').textContent='出發去'+d.n;
  await new Promise(r=>setTimeout(r,60));if(TRD.tr)trainOff();setMode('shot');const i=this.aim(d,at);this.open=false;
  const T=performance.now(),frame=()=>new Promise(r=>requestAnimationFrame(r));let n=0;for(let l=await frame();n<3&&performance.now()-T<5000;){const a=await frame();n=a-l<120?n+1:0;l=a}
  this.busy=false;this.started=true;idx=i;setMode(at&&at.w?'walk':at&&at.f?'fly':'tour');if(at&&at.w){walkAt(at.w);if(at.r)setRide(at.r,true)}if(at&&at.o){Object.assign(orbit,at.o);tween=null;setOrbitCam()}if(at&&at.a)$('auto').click();this.el.classList.add('out');if(ROOMS)ROOMS.arrived();setTimeout(()=>{if(!this.open)this.el.hidden=true},reduced?0:500)},
 ready(){this.label();window.__go=id=>this.enter(id);if(ROOM&&ROOM.back)return;/* AREA.take comes later */let at=ROOM&&ROOM.at;if(ROOM)ROOM.at=null;/* a reload reads the storage */try{at=at||JSON.parse(sessionStorage.getItem('tc3dAt'));sessionStorage.removeItem('tc3dAt')}catch(e){}
  if(at&&at.st){AREA.take(at.st);ROOMS.arrived();return}
  if(at)this.enter(at.d,at);else if(window.__pick)this.enter(window.__pick)},
 // the cover while the page goes to another part of the city (core/area.js); index.html shows the same words again until that part is built
 travel(at){this.open=this.busy=true;this.el.hidden=false;this.el.classList.remove('out');this.el.classList.add('wait');$('mback').hidden=true;$('msub').textContent=at.w||at.f?'前面的街區準備中':at.n?'前往'+at.n:'準備中';document.querySelectorAll('.zone').forEach(z=>z.classList.toggle('on',z.dataset.d===at.d))},
 // called before a reload (quality change): the player comes back to the same place instead of the menu
 keep(){if(!this.started||this.open)return;try{sessionStorage.setItem('tc3dAt',JSON.stringify({d:TOUR.id,n:POIS[idx].n,w:mode==='walk'?[pos.x,pos.y,pos.z,yaw]:null}))}catch(e){}}};
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('bMenu').onclick=()=>MENU.show();$('mback').onclick=()=>MENU.shut();
// keys belong to the menu while it is open, not to the player behind it
addEventListener('keydown',e=>{if(!MENU.open&&!MENU.busy)return;e.stopImmediatePropagation();if(e.code==='Escape'&&MENU.started)MENU.shut()},true);
