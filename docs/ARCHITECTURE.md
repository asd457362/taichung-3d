# 台中 3D：架構與多對話協作規則

這個專案由多個 Claude 對話平行開發。**每個對話開工前先讀完這份文件，再讀自己的 brief（`docs/briefs/`）。**

## 1. 程式怎麼組成

- 場景程式碼放在 `src/`，是**依順序拼接的純 JS 片段**，全部共用同一個模組作用域。片段之間的全域變數和函式可以直接互相使用。
- 拼接順序寫在 `src/parts.json`。`vite.config.js` 的 `scene-parts` 外掛會把它們接成虛擬的 `/main.js`，`index.html` 載入的就是它。
- 因為所有片段共用作用域，要注意三件事：
  - 片段之間**沒有 import/export**。三方套件的 import 只放在 `src/core/setup.js` 開頭。
  - 新增頂層變數前，先 `grep -rn "名稱" src/`，確認沒有重名，不然會撞名。
  - 新增片段時，把路徑加進 `src/parts.json` 的正確位置。用到誰，就要排在誰後面。
  - 載入時不能一口氣做太久，手機會跳「網頁無回應」。片段之間會自動讓出主執行緒（`LOAD.breathe`，在 `src/core/setup.js`）；片段裡的長迴圈在最外層改用 `await LOAD.each(清單, 函式)`，或在 for 迴圈裡加 `await LOAD.breathe()`（不要放在 `beginXF`／`endXF` 中間）。
  - 手機載入到最後最吃記憶體：`LOAD.sweep` 會讓 Chrome 先清掉用過的物件再準備畫面。載入完 20 秒內當掉也算載入失敗，下次自動降一級畫質（`tc3dTry`）。
  - 問「這一點是不是在房子裡」用 `inPlan(x,z)`，不要用 `BLD.some(b=>inPoly(...))`，後者會把全市的房子算一遍。
  - 手機給一個網頁的記憶體不多，超過就會「分頁已故障」。模型的座標請用 `gBufs()`／`meshKit()`（每個數字 4 bytes，做完就送進顯示卡），不要自己用一般陣列累積到最後；畫完就不再改的 canvas 貼圖用 `cvTex(canvas)`（在 `src/core/setup.js`），之後還要重畫的才用 `new THREE.CanvasTexture`。畫布用 `const [c, k] = cvNew(寬, 高)` 開：手機會直接用一半大小畫，畫圖的程式照原尺寸寫就好（不要讀 `c.width`，也不要用 `k.filter` 或 `getImageData`）。
  - 用 `inst()` 或一般 InstancedMesh 放的東西，`core/loop.js` 只把鏡頭看得到的、和影子會落進陰影範圍的幾個送去畫（`VIEW`、`SHB`、`fillSet`）。所以畫面上的 `count` 和順序會一直變，不要拿來當清單；要自己每格改寫的組，請用 `DynamicDrawUsage`。
  - 查「這個點附近有沒有房子或物件」要用 `inPlan(x,z)`、`BNEAR(x,z,…)` 或 `growGrid`（`src/core/map_base.js`），不要用 `BLD.some`，那會讓載入多好幾秒。
  - **貼圖壓縮**：`node scripts/ktx.mjs` 把 `public/tex/` 的圖壓成 `public/ktx/*.ktx2`，在顯示卡裡只佔四分之一。程式照舊讀原圖的檔名（`THREE.TextureLoader`），`src/core/setup.js` 的 `KTX` 會自動換成壓縮檔。原圖改了就再跑一次；忘了跑也沒關係，建置時會提醒，遊戲改讀原圖。新圖要壓的話，把檔名加進腳本裡的 `FILES`；近看有色階的圖加進 `FINE`。壓過的貼圖上傳後不能 `clone()`，也不能畫到 canvas 上。
  - 新的大圖或模型要加進 `src/core/preload.js` 的清單，才會一開始就下載。改了 `scripts/load_pack.py` 裡列出的圖、`ns_facades.glb` 或重新烘焙大廳後，要再跑一次 `python3 scripts/load_pack.py`，否則手機會看到舊圖。
  - 載入後，不會動的物件不再每格重算位置（`MOVERS`）。會移動、但不常動的物件，請設 `userData.dynamic=true`，或移動後自己呼叫 `updateMatrixWorld(true)`。
  - 碰撞框用 8 公尺的格子查（`core/walking.js`），一樣用 `col()`、`ocol()` 加；加進去以後不要再改它的水平位置。
  - 遊玩途中不要讓材質重新編譯（例如切換 `shadowMap.enabled` 再設 `needsUpdate`），手機會停 1～2 秒。
  - **手機一次只蓋一塊**（`src/core/area.js`）：先出選單，同時在背後先蓋最可能選的那一區（`AREA.guess`：上次選的，逛完了就是下一區），選別區才重新載入；只蓋那一站附近約 900 公尺。電腦也分塊，範圍較大（見「電腦和手機都一次只蓋城市的一塊」那一條）。
    - **走到下一塊**：手機上最外層的網頁只是一個殼（`index.html` 開頭的 `ROOMS`），遊戲在裡面的 iframe（一塊＝一個「房間」）。快走到邊緣前，`AREA.edge()` 在底下開第二個房間慢慢蓋（`LOAD.back`、`LOAD.slice`），蓋好後 `hand()` → `take()` 把位置、視角、車、時間帶過去，舊房間整個丟掉。`navigator.deviceMemory` 不超過 4（或 iPhone、或曾在這時當掉：`tc3dBg` = `off`）就改成畫面停在原地等。導覽到別塊也是畫面停住等，不回選單。
    - 舊房間的任何物件、事件監聽都不可以留在殼或新房間裡，否則整塊的記憶體不會釋放：交接的資料要先複製（JSON），殼的元素不要從房間裡加監聽。新增會跨塊保留的狀態時，加進 `AREA.state()` 和 `take()`。測試：`node tests/qa.mjs rooms`。
    - 新增或搬動 `src/zones/` 的檔案、或新增導覽站後，要跑 `node scripts/areas.mjs`（約 1 分鐘），它會更新 `src/core/areas.json`（每個檔案佔的範圍、每一站的位置）。沒跑的話，新檔案在手機上每一塊都會蓋，新站在手機上會找不到。
    - `vite.config.js` 會把沒有和別的檔案共用名字的 zones 檔案包進 `if(AREA.site(檔名)){…}`。有共用名字的檔案（工具函式）不會被包，請把工具放在外面，建築本體自己加 `if(AREA.site('zones/…')&&…)`。
    - 多個檔案共用的材質（`LMT.名稱`）寫在 `src/gen/shared_looks.js`，不要寫在某一個地標檔裡，因為那個檔案在手機上可能不會執行。
    - 網址加 `?area=all` 讓電腦或手機一次載入全部。測試：`node tests/qa.mjs areas 區名`。
- 資料檔（非片段）放在 `zones/*.js`，例如站牌、YouBike、店名，由 `setup.js` import。
- 電腦和手機都一次只蓋城市的一塊（`src/core/area.js`，外殼在 `index.html` 的 `ROOMS`），電腦那塊比較大（`AREA.K`），走到邊緣會在背後蓋下一塊再接過去。測試和資料腳本用網址 `?area=all` 一次蓋整座城市。電腦換塊測試：`node scripts/qa/rooms_pc.mjs`。
- 主選單「偉爸爸city」：畫面在 `index.html`（`#menu`），行為在 `src/core/menu.js`。各區的導覽站和順序在 `src/core/districts.js` 的 `DISTRICTS`，用站名對應 `POIS`。
  - 新增一區：在 `DISTRICTS` 加一筆、`index.html` 加一張卡片、`public/menu/` 放一張 640×640 的圖。改了選單文字要重做字型子集（見 `public/menu/SOURCES.md`）。
  - 選單開著時不會畫 3D。測試腳本要先呼叫 `__t.setMode('fly')`（或 `view`、`walkTo`）把選單關掉。
- 靜態資源：
  - `public/tex/`：貼圖。程序產生器放在 `scripts/gentex*.py`。
  - `public/models/`：Blender 匯出的 glb。產生腳本放在 `scripts/*.py`，用 `pip install bpy` 執行。
  - `public/bake/`：烘焙結果。
- OSM 資料：`data/osm.json.gz` 經 `scripts/osm2world.py` 轉成 `public/world.json`（全域 `WORLD`）。

### 座標系

- 世界座標：x 沿鐵路（往東北），z 往站後方（東南），y 向上，單位公尺，原點在舊站。
- 經緯度轉換：`E=(lon-120.68527)*111320*cos(24.136915°)`、`N=(lat-24.136915)*110900`、`x=E·cos24.6°+N·sin24.6°`、`z=E·sin24.6°−N·cos24.6°`。
- 新站在 `beginXF({tx:SDX,tz:SDZ,...})` 裡建，局部座標加上 `(SDX,SDZ)=(52.5,-85)` 就是世界座標。

### 常用 API（定義在 core/ 與 kit/）

| 用途 | API |
|---|---|
| 合併幾何（最省效能） | `box(x0,x1,y0,y1,z0,z1,C(色),'plain'\|材質)`、`quad`、`quadOut`、`ribbon(折線,寬,y,材質,色,偏移)`、`fillPoly(多邊形,y,材質,色)`、`wall(...)` |
| 一般 three 物件 | `S.add(mesh)`（在 XF 內會自動套用 XF 轉換） |
| 文字招牌 | `textPlane(文字,寬,高,底色,字色,x,y,z,ry)` |
| Canvas 貼圖 | `ctex(w,h,(ctx)=>{...})` |
| 碰撞 | `col(x0,x1,z0,z1,y0,y1)`（軸對齊）、`ocol(frame,t0,t1,o0,o1,y0,y1)`（任意方向） |
| 可走地板／樓梯 | `walkFloor(frame,t0,t1,o0,o1,y)`、`walkStair(frame,t0,t1,o0,o1,y0,y1)`；frame=`{cx,cz,ax,az}`，o 軸=`(-az,ax)` |
| 行道樹／路燈 | 把 `[x,z,scale]` 推進 `TREES`、`[x,z,ry]` 推進 `LAMPS`，由 kit 統一畫 |
| 地面高度 | `groundAt(x,z,cy)` |
| 品質等級 | `QN`（`'high'\|'mid'\|'low'`）、`QP`（各等級參數） |

## 2. 工作線與資料夾所有權

| 工作線 | 負責 | 可以改 |
|---|---|---|
| **A 元件庫（kit）** | 道路、人行道、分隔島、行道樹、路燈、號誌、站牌、車輛、機車、行人、列車等共用元件 | `src/kit/`、`scripts/kit_*.py`、`public/models/kit_*`、`public/tex/kit_*` |
| **B 分區建造（zones/gen）** | 各區地標建築、街屋產生器 | `src/zones/`、`src/gen/`、`zones/*.js`（資料）、`scripts/zone_*.py`、`public/models/zone_*` |
| **C 品質（QA）** | 固定鏡頭比對、效能量測、問題清單、測試 | `scripts/qa/`、`docs/quality/`、`tests/`；**不直接改內容** |
| **整合（本對話）** | `src/core/`、`src/parts.json`、`vite.config.js`、跨線衝突、最後驗收 | `src/core/` 與上述共用檔 |

- 要改別人的資料夾時，不要直接改，把需求寫進 `docs/requests.md`。唯一例外是修一行就好的明顯錯字，PR 說明要寫清楚。
- `src/parts.json` 只由整合線改。其他線要新增片段時，在 `docs/requests.md` 提出，或在自己的 PR 裡只**新增**一行，不改動其他行。

## 3. Git 流程

1. 先 `git checkout main && git pull`，再開分支。分支前綴：`kit/…`、`zone/…`、`qa/…`、`core/…`。
2. 小步提交。一個 PR 只做一件事，不碰別人的資料夾。
3. 合併前必須全部做到：
   - `npx vite build` 成功。
   - `npx vite preview --port 3000 &` 起來後跑 `npm test`，結果要印出 `ok`。
   - 用 `node scripts/qa/shot.mjs <標籤> '<鏡頭JSON>'` 截圖（存到 `/tmp/shots/`），自己檢查過。改到可走路的地方，要用 `scripts/qa/walk.mjs` 實走一次。
   - 再 `git pull --rebase origin main` 一次，確認沒有衝突，再重新 build。
4. 合併：用 `gh api` 開 PR，等 `mergeable_state` 變成 `clean`，再 `squash` 合併。使用者已同意自動合併，不用另外問。
5. PR 說明和回報給使用者都用繁體中文。

## 4. 品質標準（所有工作線共用）

- **參考實景**：以新聞照片、Google 圖片、街景、衛星圖為準，不使用 AI 生成的示意圖當依據。每個項目至少找 2 張實拍照片，存到 `refs/`。
- **不貼照片當立面**：材質要用 PBR 貼圖（顏色、法線、粗糙度），幾何要有實際深度（窗退縮、框、簷、倒角）。
- **不破圖**：不能穿模、不能有 z-fighting。本專案使用對數深度緩衝，`polygonOffset` 無效，共面的表面要至少分開 1 公分。
- **可走**：人走得到的地方都要有地板和碰撞，樓梯要能上下。
- **效能**：
  - 大量重複的東西一律用 InstancedMesh 或合併幾何。
  - 高細節模型要有遠距離簡化版（LOD）。
  - `mid` 和 `low` 畫質要能關掉重特效。
- **夜晚**：發光物（招牌、燈）放進 `TXTM` 或用 emissive，夜晚才會亮。
- **固定比對鏡頭**：每區由 QA 線定義，放在 `docs/quality/cameras.json`。每次改動後，要拿實景照片和截圖並排比對。

## 5. 目前狀態（2026-12）

- 東區大致完成：精武站、後站、iFG、LaLaport、帝國製糖廠、湧泉公園、樂成宮、旱溪、建國市場、轉運中心（1F 依 2026-11 照片重做）、鐵鹿大街、站前平台。
- 已知問題：
  - 新站站前的銜接（平台、手扶梯、公車區）不自然，已暫緩。
  - 車輛和行人仍然偏低模。
  - 分隔島、人行道材質不像台中實景。

## 路面、標線、鋪面

- 柏油的樣子在 `src/kit/road_surface.js`（`asphC`）：一張照片用世界座標鋪，靠雜訊扭開，裂縫只留在老舊的路段。地面著色器的雜訊都從小圖 `NOISEU` 讀（`aV`），不要再寫 `sin` 雜湊。`textureGrad` 很慢，少用。
- 人行道鋪面 `PAVE`（`src/kit/roads.js`）：紅磚、灰磚、米色磚、灰石板，同一條路名用同一種。頂點顏色的藍色是 0 就代表鋪面代號，由 `src/kit/sidewalks.js` 的著色器解讀；騎樓地坪也用它。哪條路用哪種是推定。
- 車道箭頭、慢、停、速限、機車格、補丁、分隔島頭的靠右標誌都在 `src/kit/road_marks.js`，每種一次繪製、只畫鏡頭附近。箭頭依路口真正通往的方向，哪一道可轉彎、補丁位置是推定。
- 停著的車：清單 `PCAR` 是 `[x, z, 方向, 車種, 1＝自己畫停車格]`，方向是車頭朝向 `Math.atan2(dx, dz)`，和行駛中的車相同。路邊停車格在 `src/kit/parking.js`（哪條街有格子、停幾台是推定），`r.pk` 讓車流避開格子。壓到車道、卡進牆或疊在一起的車會自動拿掉。檢查：`node tests/qa.mjs parked`。
- 巷弄兩側的水溝蓋和邊線在 `roads.js`（`DITCH`），路口 9 公尺內是紅線。

## 路人與街上小物件

- 主角有兩個，看網址決定：一般網址是大人（`public/models/hero.glb`，由 `scripts/hero_build.py` 產生），專屬連結是小孩（下一條）。姿勢在 `src/kit/hero.js`：`HERO.K` 是腿長和大人的比例，走路動作照它縮放；`HERO.kid` 決定鏡頭距離、安全帽、騎車、開車和坐下的姿勢。改主角相關的東西，兩個都要測。
- 專屬連結：網址後面加 `#hero=金鑰`，就會解開加密的 `public/models/own.bin` 來用；沒有金鑰或金鑰不對就是大人（`src/core/my_hero.js`）。瀏覽器不會記住，所以金鑰會留在網址上。金鑰不可放進 repo。換模型：`node scripts/own_hero.mjs 主角.glb 金鑰檔`，用同一個金鑰，連結就不變。
- 眨眼（`src/kit/hero.js` 的 `eyes`）：每 2–6 秒一次，`HERO.gait` 和 `HERO.sit` 都會呼叫。大人用模型裡的變形目標 `blink`（`hero_build.py` 算的），專屬主角的眼睛是畫上去的，用材質 `extras.lids` 指出眼睛和閉眼圖在貼圖的哪裡。測試時設 `HERO.wink`（0 到 1）可以固定眼皮。
- 手機上清楚的主角（`src/core/sharp.js`）：城市照 `PR`（每點 0.75–1.25 像素）畫到自己的圖上再放大，主角用高解析度（最多 2.25）再畫一次，並用城市的深度判斷誰在前面。`PL.g` 底下不透明的網格都會變清楚；開車時不重畫，因為隔著玻璃。高畫質和解析度已經夠的電腦螢幕不走這條路。
- 選車：畫面在 `index.html`（`#garage`），行為在 `src/core/garage.js`。車款清單是 `src/kit/player_vehicles.js` 的 `PV.list`（名稱、車色、大小、座位視角），模型在 `src/kit/garage_cars.js`，選到才會建立。加一款車＝在 `GCARS` 加一個模型，再加進 `PV.list`；`qa.mjs drive` 會輪流開每一款。
- 路人：`src/kit/people.js` 畫（`PEOPLE.begin/put/end`），走路骨架和主角共用 `makeRig()`（`src/kit/hero.js`）。誰走哪裡在 `src/core/game_layer.js` 的 `moveNPC`。模型由 `scripts/people_build.py` 產生。路人不投影子，用圓形軟影。
- 站著不動的人用 `makeHuman(上衣色, 褲色)`，把回傳的 `g` 擺好位置即可。
- 小物件：`src/kit/props.js` 是近處的精細模型，用 `inst2(近, 遠, …)` 畫，超過 `PRNEAR` 換成簡單版。公園長椅只要 `PBENCH.push([x, z, 方向, 高度])`。
- 變電箱、電信箱、郵筒：`src/kit/street_boxes.js` 沿大路人行道找空位，位置是推定的，正面的圖畫在同一張圖集。
- 騎樓和店門口的小物（盆栽、板凳、瓦斯桶等 16 種）：模型在 `gen/shopfront_models.js` 的 `SFM.items`，由 `gen/shopfronts.js` 的 `things()` 依店種和地址挑選，和立體店面共用同一個 BatchedMesh。不存位置清單；`ZFU` 最後一欄是騎樓深度（負數表示停了機車）。沒有碰撞，擺放是推定。
