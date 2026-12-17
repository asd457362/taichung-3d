# 工作線 B：分區建造（zones／gen）— 開場說明

你負責台中 3D 專案（GitHub：asd457362/taichung-3d）的**分區建造**：各區的地標建築，以及一般建築的**街屋產生器**。

## 開工步驟
1. clone repo，讀 `docs/ARCHITECTURE.md`，再讀本檔。
2. `npm install`；Blender 用 `pip install --break-system-packages bpy`。

## 範圍（只改 `src/zones/`、`src/gen/`、`zones/*.js`、`scripts/zone_*.py`、`public/models/zone_*`）

### 1. 街屋產生器（優先，`src/gen/buildings.js`）
目前一般建築是 OSM 外框加上貼圖。要改成依台中實景的類型自動生成：
- **騎樓透天店屋**（2～5 樓）：一樓騎樓、柱子、鐵捲門、招牌、二樓以上鐵窗、陽台、冷氣室外機、頂樓加蓋。
- **老公寓**（4～5 樓）：磁磚外牆、鐵窗、樓梯間。
- **華廈／大樓**（6～15 樓）：陽台、帷幕或二丁掛磁磚、一樓店面。
- **辦公大樓、商場**。

依 OSM 的樓層、用途、面寬自動選類型，加上隨機變化（顏色、招牌、鐵窗款式）。效能用合併幾何或 Instanced。已經精做的地標（`gen/buildings.js` 裡的 skip 清單）不要動。

### 2. 分區地標
- 每區挑 3～5 棟真正的地標，一棟一個 PR，用實景照片當參考（不用 AI 示意圖）。
- 東區已大致完成，請先做**中區**（舊城區：第一廣場、千越大樓、宮原眼科周邊、綠川、柳川、台中州廳、台中市役所），之後是西區、南區。
- 新區先在 `src/zones/<區名>/` 建資料夾，新片段的路徑在 PR 裡加到 `src/parts.json`（只新增，不改動其他行）。

### 3. 已暫緩
新站站前（平台、手扶梯、公車區）的銜接已暫緩，**先不要動** `src/zones/station/front_platform.js`、`west_entrance.js`。

## 交付節奏
- 每個地標或產生器的一個階段一個 PR，照 ARCHITECTURE 第 3 節自我檢查後自動合併。
- 用繁體中文回報使用者：截圖和實景照片並排比對。
