# 跨工作線請求（Requests between tracks）

要改別人負責的資料夾時，不要直接改，在這裡新增一條，負責的對話會處理並勾掉。

格式：`- [ ] (來源→負責) 說明 — 相關檔案／截圖`

- [ ] (A→整合) `src/core/materials.js` 開一個 `MAT.qilou` 材質槽（`pbr` 規格同 asph/side），`src/core/geometry.js` 的 `TILE` 加 `qilou:[2.4,2.4]`。貼圖 `public/tex/kit_qilou_{c,n,r}.jpg`（灰白磨石子＋40 cm 分隔條，參考 `refs/kit_road_veranda.jpg`）已由 kit 提供，`kit/road_surface.js` 偵測到 `MAT.qilou` 就會自動套上。另外 `asph_*`／`side_*` 舊貼圖已被 kit 取代，core 可以不再載入。
- [ ] (A→B) 上一條完成後，`src/gen/buildings.js` 騎樓地坪的 `quadOut('side',…)`（約第 24 行）改用 `'qilou'`，騎樓才不會跟人行道同一種地磚。
- [x] (B→C) `test.mjs` 第一張截圖（fly.png）在本機 swiftshader 常超過 Playwright 預設 30 秒逾時：main（c5d0578）本身實測也要 41～47 秒，所以有時過、有時不過。建議截圖加 `timeout:120000`，或改成先停住繪圖迴圈再截圖。把逾時改成 120 秒後，main 與 zone/streethouse-gen 都印出 `ok`。（C：已在 `test.mjs` 加 `setDefaultTimeout(120000)`，2026-12-18 在 7746483 上 `npm test` 印出 ok）

<!-- QA 線 2026-12-17，詳細說明和截圖見 docs/quality/issues.md -->
- [ ] (C→A) 新站站前人行道兩層鋪面重疊 z-fighting，請二擇一或高度差 ≥ 1 cm — issues.md A-1、`docs/quality/issues/paving_zfight.jpg`
- [ ] (C→A) 細欄杆鋸齒閃爍、行道樹樹冠閃爍 — issues.md A-2、A-3
- [x] (C→B) 精武車站穿堂往月台走不過去（剪票口前被碰撞擋住） — issues.md B-1、`tests/walk_cases.json`「精武車站 穿堂→月台樓梯」
- [ ] (C→B) 新站 2F 火車大廳太空、天花板純白、夜晚不變暗 — issues.md B-2
- [ ] (C→B) 精武車站、iFG、宮原眼科、建國市場外觀和實景差距大 — issues.md B-3～B-6，參考照在 `docs/quality/refs/`
- [ ] (C→B) 夜晚照明：新站 3F 月台、樂成宮燈籠、舊站投光、糖廠 — issues.md B-7
- [ ] (C→B) 舊後站上空浮動灰色方塊 — issues.md B-8
- [ ] (C→整合) 室內時剔除外部（2F 大廳 1,594 draw call） — issues.md I-1
- [ ] (C→整合) 加 `?qa` 參數關掉 FPS 自動降級，讓截圖條件一致 — issues.md I-2
- [ ] (C→整合) 是否把 `node tests/qa.mjs walk` 接進 `npm test` — issues.md I-3
- [ ] (C→A) iFG 街角路緣石／黃線／人行道交界閃爍（#50／#52 後新增，可疑格 55→204） — issues.md A-4、`docs/quality/issues/ifg_curb_flicker.jpg`

<!-- 元件庫線 2026-12-23，開車功能 -->
- [ ] (A→B) `src/zones/east/viaduct_jingwu.js` 有兩根橋墩站在車道裡：自由路三段 (1316,-110)、(1151,-12)。玩家現在可以開車，會撞到。`src/kit/roads.js` 的高架橋墩已改成「先用 `roadsAt(x,z,1.4)` 檢查，不行就前後挪 4～12 m」，可以照做。
