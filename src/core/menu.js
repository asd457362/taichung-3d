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
 // go to a district: put the camera near its first stop, let the city there be built behind the menu, then lift the menu and fly in
 async enter(id,at){const d=DISTRICTS.find(d=>d.id===id);if(!d||this.busy)return;this.busy=true;this.el.classList.add('wait');document.querySelectorAll('.zone').forEach(z=>z.classList.toggle('on',z.dataset.d===id));$('mback').hidden=true;$('msub').textContent='出發去'+d.n;
  TOUR=d;const i=at&&d.list.includes(at.i)?at.i:d.list[0],p=POIS[i],far=new THREE.Vector3(...p.cam).sub(V.set(...p.look)).multiplyScalar(1.9).add(V);far.y=Math.min(far.y+12,150);
  await new Promise(r=>setTimeout(r,60));if(TRD.tr)trainOff();setMode('shot');tween=null;cam.position.copy(far);cam.lookAt(...p.look);this.open=false;
  const T=performance.now(),frame=()=>new Promise(r=>requestAnimationFrame(r));let n=0;for(let l=await frame();n<3&&performance.now()-T<5000;){const a=await frame();n=a-l<120?n+1:0;l=a}
  this.busy=false;this.started=true;idx=i;setMode(at&&at.w?'walk':'tour');if(at&&at.w)walkAt(at.w);this.el.classList.add('out');setTimeout(()=>{if(!this.open)this.el.hidden=true},reduced?0:500)},
 ready(){this.label();window.__go=id=>this.enter(id);let at=null;try{at=JSON.parse(sessionStorage.getItem('tc3dAt'));sessionStorage.removeItem('tc3dAt')}catch(e){}
  if(at)this.enter(at.d,at);else if(window.__pick)this.enter(window.__pick)},
 // called before a reload (quality change): the player comes back to the same place instead of the menu
 keep(){if(!this.started||this.open)return;try{sessionStorage.setItem('tc3dAt',JSON.stringify({d:TOUR.id,i:idx,w:mode==='walk'?[pos.x,pos.y,pos.z,yaw]:null}))}catch(e){}}};
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
$('bMenu').onclick=()=>MENU.show();$('mback').onclick=()=>MENU.shut();
// keys belong to the menu while it is open, not to the player behind it
addEventListener('keydown',e=>{if(!MENU.open&&!MENU.busy)return;e.stopImmediatePropagation();if(e.code==='Escape'&&MENU.started)MENU.shut()},true);
