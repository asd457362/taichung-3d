# 漫遊台中 01
用 Node 22.12 以上版本執行 npm ci 和 npm run dev。正式預覽用 npm run build，再執行 npm run preview -- --port 3000。啟動後用 npm test 在 Linux Chromium 測試。

WASD 行走，拖曳轉向，Shift 加速，E 導覽，M 地圖，R 回起點。手機用左下搖桿。第一版只可在地面行走。

## Google Maps
預設提供外部空拍與街景連結。若要在地圖選單啟用獨立 3D 視窗，在 .env.local 設定 VITE_GOOGLE_MAPS_API_KEY，重新建置。請使用已開通計費與 Maps JavaScript API 的瀏覽器金鑰，限制允許的網站來源及 API。此金鑰會隨前端送出。Google 3D 依地區、裝置及服務覆蓋提供，另計費。步行場景不使用 Google 圖磚。

## 參考
[臺中車站條目](https://zh.wikipedia.org/wiki/臺中車站) 的歷史及出口表，與 Wikimedia Commons 照片
- Old TRA Taichung station May 2020.jpg
- 2025.12.18 TRC Taichung Station at night.jpg
- 20260623 184521 TRA Taichung Exit 5.jpg
- 20260623 183609 TRA Taichung Label.jpg

照片僅用於目視參考。場景為原創概略模型。地面設施、建築尺寸、標牌、周邊街廓與方位未經測繪，不能用於實際導航。
