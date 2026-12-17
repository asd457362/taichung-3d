# 跨工作線請求（Requests between tracks）

要改別人負責的資料夾時，不要直接改，在這裡新增一條，負責的對話會處理並勾掉。

格式：`- [ ] (來源→負責) 說明 — 相關檔案／截圖`

- [ ] (A→整合) `src/core/materials.js` 開一個 `MAT.qilou` 材質槽（`pbr` 規格同 asph/side），`src/core/geometry.js` 的 `TILE` 加 `qilou:[2.4,2.4]`。貼圖 `public/tex/kit_qilou_{c,n,r}.jpg`（灰白磨石子＋40 cm 分隔條，參考 `refs/kit_road_veranda.jpg`）已由 kit 提供，`kit/road_surface.js` 偵測到 `MAT.qilou` 就會自動套上。另外 `asph_*`／`side_*` 舊貼圖已被 kit 取代，core 可以不再載入。
- [ ] (A→B) 上一條完成後，`src/gen/buildings.js` 騎樓地坪的 `quadOut('side',…)`（約第 24 行）改用 `'qilou'`，騎樓才不會跟人行道同一種地磚。
