# 模型來源

- `hero.glb`（主角）：由 `scripts/hero_build.py` 從 MakeHuman 1.1.1 的核心素材（基礎人體、亞洲幼兒變形、皮膚貼圖）轉出，只用脖子以下。頭、頭髮、洋裝、髮夾、涼鞋是同一支程式做的模型；五官是程式畫的，頭髮、洋裝、涼鞋的顏色取自 AI 生成的角色設定圖（圖不在這個儲存庫，重建模型時要另外提供 body.png 和 head.png）。
  素材授權 CC0：<https://static.makehumancommunity.org/about/license.html>（核心素材一律 CC0；程式本身是 AGPL，本專案沒有使用它的程式碼）。
  Ubuntu 套件檔頭仍寫 AGPL，那是 2020 年授權說明更新前的文字，貼圖上也印有 CC0 標記。
- `ns_facades.glb`：由 `scripts/ns_facade.py` 產生。

## people.bin, people.webp
Six pedestrians (body, hair, clothes, shoes, textures) from the MakeHuman core assets, CC0 1.0 (makehuman-data 1.1.1, Debian/Ubuntu package). Built by `scripts/people_build.py`: near and far detail level, clothes stored as neutral grey and tinted per person in `src/kit/people.js`. The walk is the same as the player's (`src/kit/hero.js`).
