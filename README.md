# 台中 3D 街景導覽 · 第 1 區 臺中車站

可以空拍、跟著導覽看景點，或「下去走走」用第三人稱走路、騎機車。有路人、小地圖和夜景模式。

- 新站（2016）：雙拱頂、白色肋條、紅褐色石柱加白色樹狀鋼柱、太陽能月台屋頂；大廳、閘門、穿堂、樓梯、月台都可以走進去
- 舊站（1917）：紅磚白帶、荷蘭式山牆、鐘塔、長雨庇、車寄
- 東區：帝國製糖廠台中營業所與湧泉公園、LaLaport 台中、iFG 遠雄台中店（原新時代）、樂成宮（距離有縮短）
- 車輛有轎車、休旅車、計程車、公車與機車騎士；路人有不同身高、衣著與背包
- 站前廣場、台中轉運中心（2026/11 啟用，外觀為示意）與空橋、舊月台、20 號倉庫、綠川、宮原眼科、第四信用合作社、台灣大道

## 操作
WASD 移動、Shift 加速、拖曳轉視角；手機用左下搖桿。右下可切換騎機車、第一／第三人稱。

## 開發
```bash
npm ci
npm run dev                         # 開發
npm run build && npm run preview -- --port 3000
npm test                            # Playwright 截圖測試（需要 Chrome）
```
推到 main 後，GitHub Actions 會自動建置並發佈到 GitHub Pages。

## 檔案
- `main.js`：整個場景（three.js）
- `zones/shops.js`：店家目錄（諧音店名、品牌配色、招牌樣式），全城騎樓的橫招牌與直立招牌都從這裡生成
- `zones/station.js`：第 1 區的街景佈置資料（鋪面、公車站、計程車招呼站、YouBike、機車格、護欄柱、植栽、指標、轉運中心客運月台）
- `gpt-v1/`：第一版（GPT 製作）的程式，保留參考

## 地圖資料
道路、建築輪廓、水道、公園來自 [OpenStreetMap](https://www.openstreetmap.org/copyright)（© OpenStreetMap contributors，ODbL）。`scripts/osm-query.txt` 是查詢範圍，改動後 GitHub Actions 會重新抓取到 `data/osm.json.gz`；`python3 scripts/osm2world.py` 轉成 `public/world.json`。

## 參考
[臺中車站條目](https://zh.wikipedia.org/wiki/臺中車站)、Wikimedia Commons 與使用者提供的實景照片，僅作目視參考。場景為原創概略模型，尺寸、方位與周邊街廓未經測繪，不能用於實際導航。


## 寫實材質
`scripts/gentex.py` 以程式產生 PBR 貼圖（顏色／法線／粗糙度／夜間發光）到 `public/tex/`：二丁掛磁磚、馬賽克、油漆水泥、石材新大樓四種立面（含鋁窗、鐵窗、雨遮、窗型冷氣、雨痕）、騎樓店面、柏油、紅磚人行道、頂樓防水漆、玻璃帷幕。改完執行 `python3 scripts/gentex.py` 重新產生。

## 舊臺中驛（照片建模）
`refs/` 是用 ChatGPT 依真實照片產生的正射立面圖（正面、背面、側面、鐘塔特寫、紅磚與屋瓦無縫貼圖）。`scripts/oldstation_tex.py` 把它們轉成 `public/tex/os_*.webp`，`main.js` 依 OSM 輪廓（58 × 16 m）建出量體並貼上立面。

## 街景佈置（參考《臺北狂飆》的做法）
地標手工建模，街道層用資料驅動：在 `zones/<區>.js` 寫「放在哪裡、幾個」，`main.js` 的「街景佈置」段落負責生成（InstancedMesh）。
用 `near: [x, z]` 指定位置時，程式會自動吸附到最近的路緣，放在面向這個點的那一側人行道上，不用手算路緣座標；
會自動避開道路與建物。
公車站、臺中轉運中心南站（月台 A–D，位於新站屋頂下；新站地面層玻璃立面因此退到月台後方，原立面照片保留為簷口）、計程車排班道、YouBike 站、機車停車場的位置取自 OpenStreetMap（`data/osm.json.gz`）。佈置用自己的亂數產生器，新增物件不會打亂城市其他地方的隨機配置。

### 精武車站（可走入）
- 街道 → 中央樓梯 → 2F 大廳（售票機、售票口、剪票口）→ 兩座樓梯 → 3F 側式月台（1 月台往太原・豐原、2 月台往臺中・彰化）。
- 斜向建築用 `WALK`（旋轉座標系的地板／樓梯，可挖洞）與 `OCOL`（旋轉碰撞盒）處理，之後其他斜向車站可共用。
- `ELINE.stations` 記錄各站月台位置、軌道與方向，作為之後「搭火車／捷運」功能的基礎。
