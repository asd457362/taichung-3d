// ---------- lights ----------
const hemi=new THREE.HemisphereLight(0xffd6b0,0x5b4a50,1.7);S.add(hemi);
const sun=new THREE.DirectionalLight(0xffb46b,3.6);sun.shadow.radius=QN==='high'?4:2.5;sun.castShadow=QP.sh>0;sun.shadow.mapSize.set(QP.sh||512,QP.sh||512);
Object.assign(sun.shadow.camera,{left:-180,right:180,top:180,bottom:-180,near:1,far:900});sun.shadow.bias=-.0004;S.add(sun,sun.target);
const SUN=new THREE.Vector3(-400,105,-20);

// ---------- POIs ----------
const _bc=(f)=>{const L=WORLD.buildings.filter(f);if(!L.length)return null;const b=L.reduce((a,c)=>Math.abs(pArea(c.p))>Math.abs(pArea(a.p))?c:a);return cen(b.p)};
const _near=(list,x,z)=>{let best=null,bd=1e9;list.forEach(p=>p.forEach(q=>{const d=Math.hypot(q[0]-x,q[1]-z);if(d<bd){bd=d;best=q}}));return best};
function poi(n,t,look,off,D=22){const[lx,ly,lz]=look,h=Math.hypot(off[0],off[2])||1,wx=lx+off[0]/h*D,wz=lz+off[2]/h*D;return{n,t,cam:[lx+off[0],ly+off[1],lz+off[2]],look,walk:[wx,0,wz,Math.atan2(-(lx-wx),-(lz-wz))]}}
const POIS=[];{
 const stc=cen(WORLD.landmarks['臺中車站']),old=[0,0],tr=_bc(b=>b.k==='transfer')||[220,-150],ifg=_bc(b=>b.n==='大魯閣新時代')||[166,212],lala=_bc(b=>b.n==='北館'),wh=_bc(b=>b.k==='warehouse')||[-137,70],sug=cen(WORLD.landmarks['帝國製糖廠臺中營業所']),tem=cen(WORLD.landmarks['樂成宮']),mi=WORLD.pois['宮原眼科'];
 const tw=_near(WORLD.roads.filter(r=>r.n==='臺灣大道一段').map(r=>r.p),0,-40)||[-40,-60],gr=_near(WORLD.waterways.filter(w=>w.n==='綠川'&&!w.c).map(w=>w.p),WORLD.pois['宮原眼科'][0],WORLD.pois['宮原眼科'][1])||[-100,-150],pond=_near(WORLD.water,sug[0],sug[1]);
 POIS.push(
  poi('臺中車站（新站）','2016 年啟用的高架車站。一整片像船帆的銀灰色大屋頂是最大特色，四邊都是拱形，中間有一道斜向的折線，底下由紅褐色石柱加白色樹狀鋼柱撐起；兩側月台屋頂鋪滿太陽能板。',[150,18,15],[-80,32,-95],45),
  {n:'高架月台',t:'三座島式月台都在高架層，站在大拱頂下可以看到白色鋼構和天光，不時有列車進站。',cam:[20+SDX,19,130.5+SDZ],look:[120+SDX,22,128+SDZ],walk:[110+SDX,15.3,111+SDZ,Math.PI/2]},
  poi('台中驛（舊站）','1917 年落成的紅磚站房，是國定古蹟。紅磚牆配上一道道白色飾帶，中央是荷蘭式山牆和時鐘塔，兩翼是很大片的深灰色屋頂，正面有長長的雨庇。',[0,9,0],[45,18,-70],38),
  {n:'車站大廳與剪票口',t:'二樓是售票大廳和剪票口：深色格柵天花板配長排燈管、清水混凝土柱，剪票口進去後有樓梯、電扶梯和電梯上三個月台。',cam:[191,9.9,55],look:[166,10.4,50],walk:[182,8.09,45.5,Math.PI/2]},
  poi('站前廣場','舊站前開闊的廣場，淺色花崗石鋪面嵌著深灰色的長帶和折線，靠馬路是一片葉子形的紅磚區和弧形草坪，還有彩色的公共藝術「旅行男孩」。',[-5,0,-28],[-55,32,-70],30),
  poi('台中轉運中心','2026 年 11 月啟用，就在車站對面，整合台鐵、國道客運、市區公車與未來的捷運藍線，出站可以走空橋直接過去。',[tr[0],12,tr[1]],[60,40,110],70),
  poi('台灣大道起點','台中最重要的主幹道，從車站前開始一路往西北延伸到台中港。',[tw[0],0,tw[1]],[30,40,40],30),
  poi('綠川水岸','整治後的綠川，兩岸有步道與行道樹，是舊城散步的主軸線。',[gr[0],0,gr[1]],[18,12,26],10),
  poi('宮原眼科','日治時期的眼科醫院，紅磚老建築改成的冰淇淋與伴手禮店。',[mi[0],6,mi[1]],[35,15,25],22),
  poi('20 號倉庫','鐵道旁的舊貨運倉庫群改成的藝術村。',[wh[0],4,wh[1]],[30,24,-45],32),
  poi('大魯閣新時代 / iFG 遠雄台中店','台中人熟悉的「新時代」購物中心，就在車站後站，2026 年改由遠雄經營。',[ifg[0],15,ifg[1]],[-60,40,-60],60),
  poi('帝國製糖廠台中營業所','1935 年落成，原是帝國製糖株式會社的營業所，現在是歷史建築。外牆是國防色面磚加米色洗石子基座，屋頂是五脊四披，車寄上有幾何形飾帶。',[sug[0],5,sug[1]],[-30,18,-40],30)
 );
 if(pond)POIS.push(poi('湧泉公園・星泉湖','糖廠旁的湧泉生態湖，約 3 公頃的灰綠色湖面上有水生植物島，可以環湖一公里散步、走上木棧道和湖中的「滿月指環」。',[590,1,190],[-60,30,-70],60));
 if(lala)POIS.push(poi('LaLaport 台中','2023 年開幕的三井購物中心：北館綠色像素立面取自湧泉公園，南館橘色像素立面呼應建國市場紅磚，兩館以雙層空橋相連。',[555,14,505],[110,45,-40],95));
 POIS.push({n:'臺中驛 舊站大廳',t:'舊站房的大門開著：大廳中央是復刻的木造售票亭，後面是舊剪票口；兩側房間是活版工房和鐵道特展，再往裡走是煎餅舖和車站模型。',cam:[-5.6,2.3,-7.2],look:[2,3.2,5],walk:[-3,.18,-7,Math.PI]},
  {n:'舊月台與老火車',t:'第二月台旁停著三款退役列車：不鏽鋼的 DR2700 光華號、奶油色配咖啡色的 EMU100 自強號，還有 R100 柴電機車。光華號和咖啡車可以上車。',cam:[23,3.4,31.6],look:[2,2.2,24],walk:[22.5,.95,29,Math.PI/2]},
  {n:'鐵鹿大街（車站 1F）',t:'高架月台正下方的商店街，前後站之間的通道從這裡穿過，搭電扶梯就到二樓售票大廳。',cam:[176,2.4,58],look:[160,2,38],walk:[172,.2,60,.6]});
 HZP.forEach(a=>POIS.push(poi(...a)));POIS.push(poi('精武車站','2018 年啟用的高架車站，在東區南京東路與富貴路口。兩座側式月台夾著雙線軌道，列車從臺中車站往東出發，沿高架橋向東北轉彎後在這裡停靠。',[ELINE.JC[0],16,ELINE.JC[1]],[-95,42,55],40));
 POIS.push(poi('樂成宮（旱溪媽祖）','清乾隆 18 年（1753）創建的旱溪媽祖廟：三川殿是名匠陳應彬的「升庵假四垂」，正殿重簷歇山、八角石雕龍柱、剪黏雙龍搶珠；以遶境十八庄和月老聞名。',[1360,7,154.5],[-40,12,-12],34));
 for(const p of POIS)Object.assign(p,DFIX[p.n]);POIS.push(...DSTOPS);
 // a phone builds one part of the city (core/area.js): the stops of the other parts are still on the tours
 if(AREA.on)for(const s of STOPINFO.stops)if(!POIS.some(p=>p.n===s.n))POIS.push({...s});
 // the tours of the menu: names → places in POIS; a stop whose building is missing from the map is skipped
 for(const d of DISTRICTS){const at=n=>POIS.findIndex(p=>p.n===n);d.list=d.stops.map(at).filter(i=>i>=0);if(d.list.length<d.stops.length)console.warn('districts: no such stop',d.stops.filter(n=>at(n)<0))}
 POIS.forEach((p,i)=>{if(!DISTRICTS.some(d=>d.list.includes(i)))console.warn('districts: stop belongs to no tour:',p.n)})
}
function label(txt,x,y,z){const c=document.createElement('canvas'),k=c.getContext('2d');c.width=512;c.height=112;k.fillStyle='rgba(20,24,28,.85)';k.fillRect(4,4,504,104);k.fillStyle='#fff';k.font='bold 50px "Noto Sans TC",sans-serif';k.textAlign='center';k.textBaseline='middle';k.fillText(txt,256,58);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cvTex(c),depthTest:false}));s.scale.set(26,5.7,1);s.position.set(x,y,z);s.renderOrder=9;S.add(s);return s}
const labs=POIS.map(p=>label(p.n.replace(/（.*）/,''),p.look[0],p.look[1]+14,p.look[2]));
// place names in the free-fly view: none close to the camera (they would cover the building being looked at), and where two would overlap on screen only the nearer one stays
const labV=new THREE.Vector3();let labT=0;
function cullLabels(now){if(mode!=='fly'||now-labT<150)return;labT=now;const on=[],t=Math.tan(cam.fov*Math.PI/360);
 for(const[d,l]of labs.map(l=>[l.position.distanceTo(cam.position),l]).sort((a,b)=>a[0]-b[0])){l.visible=false;if(d<190)continue;labV.copy(l.position).project(cam);if(labV.z>1||Math.abs(labV.x)>1.2||Math.abs(labV.y)>1.2)continue;
  const h=2.9/(d*t),w=13/(d*t*cam.aspect);if(on.some(o=>Math.abs(o[0]-labV.x)<o[2]+w&&Math.abs(o[1]-labV.y)<o[3]+h))continue;on.push([labV.x,labV.y,w,h]);l.visible=true}}

