// ---------- 選車：整頁的展示間，車子是真的模型，可以拖著轉 ----------
// 開著的時候城市停下來不畫（和主選單一樣），只畫展示間。車款清單在 kit/player_vehicles.js 的 PV.list，模型在 kit/garage_cars.js。
const GARAGE=(()=>{const el=$('garage'),list=PV.list,cam2=new THREE.PerspectiveCamera(32,1,.1,60),NM=['prev','next'];let sc=null,env=null,turn=2.5,vt=0,hold=0,was=null,i=0,dragX=null,tilt=.17,zoom=1;
 // studio: dark floor, three soft boxes for the reflections
 const studio=()=>{if(sc)return;sc=new THREE.Scene();sc.background=new THREE.Color(0x1b2126);const box=new THREE.Scene(),W=(w,h,x,y,z,v)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(v,v,v),side:THREE.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,1,0);box.add(m)};
  box.background=new THREE.Color(.16,.18,.2);W(9,3.4,0,7,0,5);W(3,5,-8,3,2,2.6);W(3,5,8,3,-2,2.2);W(7,1.6,0,3,9,2.4);W(7,1.6,0,3,-9,1.8);const f=new THREE.Mesh(new THREE.PlaneGeometry(40,40).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(.05,.055,.06)}));f.position.y=-1;box.add(f);
  const pg=new THREE.PMREMGenerator(R);env=pg.fromScene(box,.03);pg.dispose();box.traverse(o=>{if(o.geometry){o.geometry.dispose();o.material.dispose()}});sc.environment=env.texture;
  sc.add(new THREE.HemisphereLight(0xffffff,0x4a4f55,QN==='low'?2.2:.7));const d=new THREE.DirectionalLight(0xffffff,1.5);d.position.set(4,8,5);sc.add(d);
  const t=ctex(256,256,k=>{const g=k.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#59626a');g.addColorStop(.55,'#343c43');g.addColorStop(1,'#1b2126');k.fillStyle=g;k.fillRect(0,0,256,256)});sc.add(new THREE.Mesh(new THREE.CircleGeometry(9,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:t,toneMapped:false})))};
 const label=()=>{const c=list[i],ci=PV.color(c.id);$('gname').textContent=c.name;$('gsub').textContent=c.sub;$('gcol').textContent=c.colors[ci][0];$('gcount').textContent=`${i+1} / ${list.length}`;
  $('gsw').replaceChildren(...c.colors.map(([n,h],k)=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c','#'+h.toString(16).padStart(6,'0'));b.ariaLabel=n;b.title=n;b.ariaPressed=String(k===ci);b.onclick=()=>{PV.pick(c.id,k);label()};return b}))};
 const show=n=>{i=(n+list.length)%list.length;PV.pick(list[i].id);PV.car.pose({st:.26,roll:0,lean:0,pitch:0});PV.free();label()};
 const o={open:false,look(a,el=.17,z=1){turn=a;tilt=el;zoom=z;vt=0;hold=1e9},// tests and pictures
  start(){if(this.open||mode!=='walk')return;if(TRD.tr){say('先下火車才能選車');return}if(document.pointerLockElement)document.exitPointerLock();for(const k in keys)keys[k]=false;joy.x=joy.y=0;studio();
   was={id:PV.car.id,c:PV.color(PV.car.id),vis:PV.car.g.visible};this.open=true;el.hidden=false;document.body.classList.add('garage');turn=2.5;vt=0;hold=2.5;show(list.findIndex(c=>c.id===PV.car.id));$('ggo').focus({preventScroll:true})},
  shut(){this.open=false;el.hidden=true;document.body.classList.remove('garage');PV.free();placeRide()},
  // leave without choosing: the old car and colour come back
  cancel(){if(!this.open)return;PV.pick(was.id,was.c);this.shut()},
  go(){if(!this.open)return;const c=list[i],same=c.id===was.id,P=PV.car;PV.pick(c.id,PV.color(c.id),true);
   if(ride==='car'){// another size may not fit where the old one stood
    if(!same){const s=solidPush(P,DV.x,DV.z,DV.h);if(!poseOK(P,DV.x,DV.z,DV.h)||s[0]||s[1]||hits(P,DV.x,DV.z,DV.h,others(DV.x,DV.z,12))){const q=nearLane('car',DV.x,DV.z,DV.h);if(!q){PV.pick(was.id,was.c,true);this.shut();say('這裡放不下這台車，請開到寬一點的路再換');return}Object.assign(DV,{x:q.x,z:q.z,h:q.h});heading=yaw=q.h;pos.set(q.x,.09,q.z)}DV.v=DV.st=0}
    this.shut();say('換成'+(/^\w/.test(c.name)?' ':'')+c.name)}
   else{if(!same)P.at=null;this.shut();setRide('car')}},
  draw(dt){const g=PV.car.g,w=innerWidth,h=innerHeight,c=list[i],px=g.position.x,py=g.position.y,pz=g.position.z,ry=g.rotation.y,vis=g.visible,cast=[];
   if(dragX===null){turn+=vt*dt;vt*=Math.exp(-dt*3);if((hold-=dt)<0&&!reduced)turn+=dt*.22}
   // the car sits in the part of the screen that the panel leaves free
   const land=w>h*1.15,L=PV.car.hl*2,vw=land?w*.64:w,vh=land?h:h*.62,asp=vw/vh,t=Math.tan(.2793),D=Math.max((L*.5+.1)/(t*asp),1.35/t)*zoom+PV.car.hl*.45*zoom;
   cam2.aspect=w/h;cam2.fov=2*Math.atan(Math.tan(.2793)*h/vh)*57.2958;cam2.setViewOffset(w,h,(w-vw)/2,(h-vh)/2,w,h);cam2.position.set(0,Math.sin(tilt)*D+.75,Math.cos(tilt)*D);cam2.lookAt(0,.72,0);cam2.updateProjectionMatrix();g.position.set(0,0,0);g.rotation.y=turn;g.visible=true;PV.lights();const beams=[];g.traverse(q=>{if(q.material&&q.material.blending===THREE.AdditiveBlending&&q.visible){q.visible=false;beams.push(q)}if(q.castShadow){q.castShadow=false;cast.push(q)}});
   const par=g.parent;sc.add(g);const ac=R.autoClear;R.autoClear=true;R.setRenderTarget(null);R.setScissorTest(false);R.setViewport(0,0,w,h);R.setClearColor(0x1b2126,1);R.clear();R.render(sc,cam2);R.autoClear=ac;
   par.add(g);for(const q of beams)q.visible=true;for(const q of cast)q.castShadow=true;g.position.set(px,py,pz);g.rotation.y=ry;g.visible=vis}};
 $('gprev').onclick=()=>show(i-1);$('gnext').onclick=()=>show(i+1);$('ggo').onclick=()=>o.go();$('gshut').onclick=()=>o.cancel();$('bPick').onclick=()=>o.start();
 const view=$('gview');view.addEventListener('pointerdown',e=>{dragX=e.clientX;view.setPointerCapture(e.pointerId);vt=0});view.addEventListener('pointermove',e=>{if(dragX===null)return;const d=(e.clientX-dragX)*.009;dragX=e.clientX;turn+=d;vt=Math.max(-6,Math.min(6,d*40))});for(const n of['pointerup','pointercancel'])view.addEventListener(n,()=>{dragX=null;hold=3});
 // keys belong to the showroom while it is open; 4 opens it
 addEventListener('keydown',e=>{if(!o.open){if(e.code==='Digit4'&&!e.repeat&&mode==='walk'&&!MENU.open)o.start();return}e.stopImmediatePropagation();const k=e.code;if(k==='Escape')o.cancel();else if(k==='ArrowLeft'||k==='KeyA')show(i-1);else if(k==='ArrowRight'||k==='KeyD')show(i+1);else if(k==='Tab'||k==='Enter'||k==='Space')return},true);
 return o})();
