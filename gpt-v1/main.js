import * as T from 'three'
import {build} from './world'
const $=s=>document.querySelector(s)
const renderer=new T.WebGLRenderer({canvas:$('#scene'),antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.needsUpdate=true
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.06,450)
scene.fog=new T.FogExp2(0xe0eff9,.006)
scene.add(new T.HemisphereLight(0xfffaff,0xe9dece,1.52))
const sun=new T.DirectionalLight(0xfff0d8,2.28)
sun.position.set(-42,60,35);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-73,right:73,top:70,bottom:-70,near:1,far:195})
sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.035;scene.add(sun)
const sky=new T.Mesh(new T.SphereGeometry(360,40,32),new T.ShaderMaterial({
side:T.BackSide,vertexShader:'varying vec3 v;void main(){ v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;
float hash(vec2 p){return fract(sin(dot(p,vec2(42.1,19.3)))*4578.53);}
float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
void main(){
vec3 d=normalize(v);float h=max(d.y,.001);
vec3 col=mix(vec3(.81,.917,.99),vec3(.115,.50,.87),smoothstep(.015,.76,h));
vec2 p=d.xz/(h+.06)*3.;float n=0.,a=.51;
for(int i=0;i<7;i++){n+=noise(p)*a;p=p*2.08+2.47;a*=.49;}
gl_FragColor=vec4(mix(col,vec3(1.),smoothstep(.49,.78,n)*.84*smoothstep(0.,.15,h)),1.);}`}))
scene.add(sky)
const walk=build(scene)
const spots=[
 ['舊臺中車站',0,2,-11,39,'1917 年完工的第二代臺中驛，正面朝向臺灣大道。沿著廣場往前走，看看中央山牆上方的鐘塔，再沿雨棚觀察紅磚與淺色飾帶。','2020 年 5 月舊站外觀'],
 ['新臺中車站',-42,-18,-43,2,'2016 年鐵路高架化後，第三代車站接手營運。抬頭看弧形屋頂和分岔的白色鋼柱。西側的 5 號出口通往計程車招呼站與臺中轉運站。','2026 年 6 月 23 日出口與屋架照片'],
 ['舊站鐵道',8,-15,22,-19,'繞到舊站背面，可以看到地面鐵道和高架新站並列。試著轉身比對兩座車站的高度，想像列車從地面改走高架後的城市空間。','鐵道位置與長度為示意']
]
let x,z,yaw,pitch,active=0,dirty=true,joyX=0,joyY=0
const keys=new Set(),dialog=$('dialog'),main=$('main')
const pins=spots.map(([name],i)=>{
 let el=document.createElement('button');el.className='pin'
 el.innerHTML='<svg viewBox="0 0 24 24"><path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0"/><circle cx="12" cy="10" r="2.6"/></svg>'+name+'<span></span>'
 el.onclick=()=>guide(i);$('#pins').append(el);return el
})
function jump(i){
 active=i;let [,X,Z,a,b]=spots[i];x=a;z=b;yaw=Math.atan2(X-x,z-Z);pitch=i===2?.03:.15
 dialog.close();dirty=true
}
jump(0)
function resize(){
 cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?76:55
 cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);dirty=true
}
onresize=resize;resize()
function map(canvas,big=false){
 let c=canvas.getContext('2d'),k=big?4.4:3.3,w=canvas.width,h=canvas.height
 c.setTransform(1,0,0,1,0,0);c.fillStyle='#e9e7da';c.fillRect(0,0,w,h)
 c.translate(w/2,h/2);c.scale(k,k);c.translate(big?0:-x,big?-5:-z)
 function rect(x,z,w,h,color){c.fillStyle=color;c.fillRect(x,z,w,h)}
 for(let i=-6;i<=6;i++){
 rect(i*29,62,24,25,'#cfcbbf');rect(i*29,90,24,14,'#d4d1c9')
 rect(i*29,50,21,7,'#fff');rect(i*29,-68,24,19,'#d1cfca')
 }
 rect(-120,42,240,16,'white');rect(-6,42,12,70,'white')
 rect(-90,-41,180,19,'#a7bfcb');rect(-62,-37,40,15,'#789bad')
 for(let i=-4;i<=4;i++)rect(-100,-49+i*1.7,200,.65,'#808e9d')
 rect(-27,-12,54,13,'#d89b76');rect(-5,-12,10,16,'#c17f5d')
 for(let s of [-1,1])for(let j=0;j<6;j++)rect(s*(18+j*6)-3,j%2?26:15,6,6,'#99c78b')
 for(let [name,X,Z] of spots){
 c.fillStyle='#fc6229';c.beginPath();c.arc(X,Z,1.6,0,7);c.fill()
 if(big){c.fillStyle='#173147';c.font='bold 4.4px sans-serif';c.textAlign='center';c.fillText(name,X,Z-3)}
 }
 c.translate(x,z);c.rotate(yaw)
 c.fillStyle='#2a8cff40';c.beginPath();c.moveTo(0,0);c.arc(0,0,18,-2.12,-1.02);c.fill()
 c.beginPath();c.moveTo(0,-7);c.lineTo(5,5);c.lineTo(0,3);c.lineTo(-5,5);c.closePath();c.lineWidth=1.4;c.strokeStyle='white';c.stroke();c.fillStyle='#167aff';c.fill()
}
function modal(html){
 keys.clear();joyX=joyY=0;main.innerHTML=html;dialog.showModal()
}
$('#close').onclick=()=>dialog.close()
function guide(i){
 const [name,,,,,desc,ref]=spots[i]
 modal('<h2>'+name+'</h2><p>'+desc+'</p><small>建模參考｜'+ref+'。本區為手工重建，尺寸、植栽與設施配置為推估。</small><a href="https://zh.wikipedia.org/wiki/臺中車站" target="_blank" rel="noopener">查看車站資料與照片 ↗</a><button class="action" id="go">前往此處</button><button id="next">下一站 · '+spots[(i+1)%3][0]+'</button>')
 $('#go').onclick=()=>jump(i);$('#next').onclick=()=>jump((i+1)%3)
}
$('#tour').onclick=()=>guide(active)
$('#help').onclick=()=>modal('<h2>操作說明</h2><p>按 WASD 或方向鍵行走，按住 Shift 加速。拖曳畫面轉向。手機請用左下搖桿移動。</p><p>按 E 查看最近景點，M 開啟地圖，R 回到廣場。點選景點標記可以快速移動。</p><small>本版開放站前廣場、舊站外圍與新站棚架。站內與樓梯尚未開放。</small>')
$('#full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{modal('<p>目前瀏覽器不支援全螢幕。</p>')}}
$('#maps').onclick=$('#radar').onclick=()=>{
 modal('<h2>臺中車站特區</h2><canvas width="600" height="440"></canvas><small>站區示意圖 · 選擇景點快速移動</small>'+spots.map(([name])=>'<button>'+name+'</button>').join('')+'<a target="_blank" rel="noopener" href="https://www.google.com/maps/@24.1369,120.685,260a,35y,130h,60t/data=!3m1!1e3">Google Maps 空拍視角 ↗</a><a target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=24.1374,120.6842&heading=135">Google 街景比對 ↗</a><small>Google 的 3D 顯示與影像日期依當地覆蓋及裝置而定。</small>')
 if(import.meta.env.VITE_GOOGLE_MAPS_API_KEY){
 const googleButton=document.createElement('button')
 googleButton.textContent='Google 3D 地圖'
 googleButton.onclick=openGoogle
 main.append(googleButton)
 }
 map($('main canvas'),true);main.querySelectorAll('button:nth-of-type(-n+3)').forEach((b,i)=>b.onclick=()=>jump(i))
}
window.onkeydown=e=>{
 if(dialog.open||e.repeat)return
 if(e.code==='KeyM')$('#maps').click()
 else if(e.code==='KeyE')guide(active)
 else if(e.code==='KeyR')jump(0)
 else keys.add(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();joyX=joyY=0}
function drag(el,fn,end){
 let id,a,b
 el.onpointerdown=e=>{id=e.pointerId;el.setPointerCapture(id);a=e.clientX;b=e.clientY}
 el.onpointermove=e=>{if(e.pointerId===id)fn(e.clientX-a,e.clientY-b,e)}
 el.onlostpointercapture=()=>{id=null;end?.()}
}
let y0,p0
$('#scene').addEventListener('pointerdown',()=>{y0=yaw;p0=pitch})
drag($('#scene'),(dx,dy)=>{yaw=y0-dx*.004;pitch=T.MathUtils.clamp(p0+dy*.004,-1.3,1.32);dirty=true})
drag($('#stick'),(dx,dy)=>{
 let l=Math.max(30,Math.hypot(dx,dy));joyX=dx/l;joyY=dy/l
 $('i').style.transform='translate('+joyX*30+'px,'+joyY*30+'px)'
},()=>{joyX=joyY=0;$('i').style.transform=''})
let last=performance.now()
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.1,(now-last)/1000);last=now
 let f=Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'))-joyY
 let r=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))+joyX
 if((f||r)&&!dialog.open){
 let d=dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?8:4)/Math.max(1,Math.hypot(f,r))/4
 for(let i=0;i<4;i++){
 const X=x+d*(f*Math.sin(yaw)+r*Math.cos(yaw)),Z=z+d*(r*Math.sin(yaw)-f*Math.cos(yaw))
 if(walk(X,z))x=X;if(walk(x,Z))z=Z
 }
 dirty=true
 }
 if(!dirty)return
 dirty=false
 cam.position.set(x,1.72,z);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld();sky.position.copy(cam.position)
 renderer.render(scene,cam)
 let nearest=Infinity,used=[]
 spots.forEach(([name,X,Z],i)=>{
 let dist=Math.hypot(X-x,Z-z),p=new T.Vector3(X,[21.2,14,2.6][i],Z).project(cam)
 if(dist<nearest){active=i;nearest=dist}
 let a=(1+p.x)*innerWidth/2,b=(1-p.y)*innerHeight/2-32
 let show=dist>6&&p.z<1&&p.z>0&&a>76&&a<innerWidth-76&&b>123&&b<innerHeight-120&&!used.some(([u,v])=>Math.abs(u-a)<175&&Math.abs(v-b)<74)&&!(i===2&&z>0&&Math.abs(x)<32)
 if(show)used.push([a,b])
 const pin=pins[i];pin.style.display=show?'flex':'none';pin.style.left=a+'px';pin.style.top=b+'px';pin.lastChild.textContent=Math.round(dist)+' m'
 })
 $('#title').textContent=spots[active][0]
 let deg=(135+yaw*180/Math.PI%360+360)%360
 $('#compass').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8]+'  '+Math.round(deg)+'°'
 map($('#mini'))
}
requestAnimationFrame(frame)

let googleReady
async function openGoogle(){
 modal('<h2>Google 3D 地圖</h2><div id="googleMap">地圖載入中…</div>')
 const container=$('#googleMap')
 try{
 googleReady??=new Promise((resolve,reject)=>{
 const script=document.createElement('script')
 script.src='https://maps.googleapis.com/maps/api/js?v=weekly&key='+encodeURIComponent(import.meta.env.VITE_GOOGLE_MAPS_API_KEY)
 script.onload=resolve
 script.onerror=reject
 document.head.append(script)
 })
 await googleReady
 const {Map3DElement,MapMode}=await window.google.maps.importLibrary('maps3d')
 const map3d=new Map3DElement({center:{lat:24.1369,lng:120.685,altitude:0},range:430,heading:135,tilt:61,mode:MapMode.HYBRID})
 map3d.style.cssText='display:block;width:100%;height:58dvh'
 map3d.addEventListener('gmp-error',()=>container.textContent='無法載入，請檢查金鑰、3D 覆蓋與裝置支援。')
 container.replaceChildren(map3d)
 }catch{googleReady=null;container.textContent='無法載入 Google 地圖，請確認網路與金鑰。'}
}
