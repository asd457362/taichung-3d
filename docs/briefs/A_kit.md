# 工作線 A：公共元件庫（kit）— 開場說明

你負責台中 3D 專案（GitHub：asd457362/taichung-3d）的**公共元件庫**：全市到處都會重複出現的街道元件。元件只要做一次做好，每一區都會自動受益。

## 開工步驟
1. clone repo，讀 `docs/ARCHITECTURE.md`（規則、API、Git 流程、品質標準），再讀本檔。
2. `npm install`；Blender 用 `pip install --break-system-packages bpy`。
3. 先用 `scripts/qa/shot.mjs` 拍幾張現況街景，再開始改。

## 範圍（只改 `src/kit/`、`scripts/kit_*.py`、`public/models/kit_*`、`public/tex/kit_*`）
依優先順序：
1. **道路與人行道**（`src/kit/roads.js`）
   - 柏油改成灰色、有修補和磨耗，不要偏藍。標線用台灣規格。
   - 人行道用台中常見的灰紅交錯地磚，騎樓地坪也要做。
   - 路緣石要有倒角，加人孔蓋、排水溝蓋。
2. **分隔島**
   - 做 3～4 種台中常見類型：窄混凝土＋護欄、墊高綠帶＋灌木、寬綠帶＋喬木、中央快慢車道分隔島。
   - 依道路等級自動套用。
   - 順便檢查兩條平行道路之間多出來的紅磚人行道是不是誤判，例如建國路舊站前那段。
3. **行道樹**（`src/kit/trees.js`）
   - 3～4 個台中常見樹種：樟樹、台灣欒樹、小葉欖仁、榕樹。
   - 要有分枝和葉片卡，遠處用簡化版。
   - 對外介面維持 `TREES.push([x,z,scale])`；需要指定樹種時可以多帶第 4 個參數。
4. **車輛**（`src/kit/traffic.js`、`src/kit/vehicles_build.js`）
   - 轎車、休旅、計程車、貨車改成圓角車身，要有車窗、輪框、車燈。
   - 新增**機車**（台中路上很多，含騎士），停車格裡也要有。
   - 國道客運車型已經有了（`busType`），可以再細修。
5. **路燈、號誌**（`src/kit/lamp_model.js`、`src/kit/lamps_signals.js`）
   - 照台中實際樣式。號誌要有行人號誌，夜晚要亮。
6. **街道家具**（`src/kit/street_dressing*.js`）
   - 公車站牌／候車亭、YouBike 站、變電箱、郵筒、垃圾桶、消防栓、機車停車格。
7. **行人**
   - 要有走路和站立動作。目前在 `src/core/game_layer.js` 的 `makeHuman`，要搬到 kit 時請在 `docs/requests.md` 請整合線處理。
   - 需要寫實人物素材時（例如 Mixamo），請使用者提供；不要使用授權不明的素材。

## 做法
- 每個元件先找 2～3 張台中實拍照片，存到 `refs/kit_*.jpg`。
- 複雜造型用 Blender 腳本建模、匯出 glb（`scripts/kit_*.py` → `public/models/kit_*.glb`），在 kit 片段裡載入，再用 InstancedMesh 大量擺放。
- 每個元件都要有遠距離 LOD，`low` 畫質要有簡化版。
- 不要改道路位置等資料邏輯（那是 OSM 轉換的結果），只改外觀；確實需要改時寫在 `docs/requests.md`。

## 交付節奏
- 一個元件一個 PR，合併前照 ARCHITECTURE 第 3 節自我檢查，然後自動合併。
- 每完成一項，用繁體中文回報使用者：前後對照截圖＋實景參考照。
