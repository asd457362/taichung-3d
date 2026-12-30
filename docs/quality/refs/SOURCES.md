# 參考照片來源

全部是實拍照片，不含 AI 生成圖。授權與作者以各檔案頁為準（Wikimedia Commons 皆為 CC 授權，使用時需標示作者）。

| 檔案 | 來源 |
|---|---|
| new_station_front_2016.jpg | [Commons: Taichung Station 2016.08.jpg](https://commons.wikimedia.org/wiki/File:Taichung_Station_2016.08.jpg)（E21201，CC BY-SA 4.0；2016 年施工中） |
| old_station_front_2021.jpg | [Commons: Taichung Railway Station (1917-2016) 2021-10-13.jpg](https://commons.wikimedia.org/wiki/File:Taichung_Railway_Station_(1917-2016)_2021-10-13.jpg)（WC-QHS，CC BY-SA 4.0） |
| taiwan_blvd_2020.jpg | [Commons: On Taiwan Boulevard before Taichung Railway Station.jpg](https://commons.wikimedia.org/wiki/File:On_Taiwan_Boulevard_before_Taichung_Railway_Station.jpg) |
| miyahara_2023.jpg | [Commons: June 2023 Miyahara Eye Hospital.jpg](https://commons.wikimedia.org/wiki/File:June_2023_Miyahara_Eye_Hospital.jpg) |
| green_river_night_2024.jpg | [Commons: Green River Water Trail, Taichung, Dec 2024 (1).jpg](https://commons.wikimedia.org/wiki/File:Green_River_Water_Trail,_Taichung,_Dec_2024_(1).jpg)（夜景，和夜晚截圖比） |
| rear_station_2015.jpg | [Commons: Rear station of TRA Taichung Station 20151029.jpg](https://commons.wikimedia.org/wiki/File:Rear_station_of_TRA_Taichung_Station_20151029.jpg) |
| stock20.jpg | [Commons: Stock 20 Art Gallery 01.jpg](https://commons.wikimedia.org/wiki/File:Stock_20_Art_Gallery_01.jpg) |
| green_corridor_2023.jpg | [Commons: June 2023 臺中綠空鐵道1908 Taichung Overpass 06.jpg](https://commons.wikimedia.org/wiki/File:June_2023_臺中綠空鐵道1908_Taichung_Overpass_06.jpg) |
| taroko_mall_2019.jpg | [Commons: TAROKO MALL 201905.jpg](https://commons.wikimedia.org/wiki/File:TAROKO_MALL_201905.jpg) |
| transfer_center_2026.jpg | [Commons: 臺中轉運中心 20260928 171120.jpg](https://commons.wikimedia.org/wiki/File:臺中轉運中心_20260928_171120.jpg) |
| lalaport_north_2025.jpg | [Commons: 20250119 172849 Lalaport North Building.jpg](https://commons.wikimedia.org/wiki/File:20250119_172849_Lalaport_North_Building.jpg) |
| hanxi_night_market.jpg | [Commons: Han Xi Night markets in Taichung.jpg](https://commons.wikimedia.org/wiki/File:Han_Xi_Night_markets_in_Taichung.jpg) |
| lecheng_temple_2024.jpg | [Commons: Taichung Le Cheng Matsu Temple-08.2024-12-06.jpg](https://commons.wikimedia.org/wiki/File:Taichung_Le_Cheng_Matsu_Temple-08.2024-12-06.jpg) |
| jingwu_station_2018.jpg | [Commons: 2018-10-20 TRA Jingwu Station 01.jpg](https://commons.wikimedia.org/wiki/File:2018-10-20_TRA_Jingwu_Station_01.jpg) |
| sugar_factory.jpg、yongquan_park_aerial.jpg、jianguo_market_aerial.jpg、transfer_center_collage.jpg | 從 repo 既有的實拍拼圖 `refs/*_photos.png`、`refs/transfer_real_photos.jpg` 裁出（原始來源見當初整理的對話） |

## 還缺實拍參考的鏡頭

- 新站 2F 大廳、新站 3F 月台：Commons 上只找到 2016 年以前舊站的大廳與月台，新站室內需要另外補（新聞照片或使用者自拍）。
- 轉運中心 2F 平台。
- 站前廣場鳥瞰暫用舊站正面照片（看得到廣場鋪面），之後應換成空拍。

## 不能當參考的舊檔

repo 根目錄 `refs/` 裡的 `*_gpt_*`（AI 生成）和 `new_station_front/side.jpg`、`old_station_*.jpg`（生成的立面圖）、`tielu_street.jpg`、`transfer_*built*.jpg`（本專案自己的截圖）都**不是實拍**，依 ARCHITECTURE §4 不能當比對依據。

## 臺中車站月台、軌道、高架（2026-12-24，只看不存）
YouTube 影片畫面，用在 `src/kit/track_works.js`：水泥枕木、道碴、鐵鏽色鋼軌、桁架電桿、米色隔音牆、石板月台、站名牌、車廂位置牌、月台盡頭欄杆。
- https://www.youtube.com/watch?v=3Dtn0zzrw6k 、 https://www.youtube.com/watch?v=Tj1nQGT5HCo 、 https://www.youtube.com/watch?v=V_a0sZ1o3U4 、 https://www.youtube.com/watch?v=fb9YIuMIiNc
- https://www.youtube.com/watch?v=3nb1mueJuFk （臺中線高架通過集，車站不確定）

## 綠空鐵道1908、臺中綠空廊道
- Wikimedia Commons「June 2023 臺中綠空鐵道1908 Taichung Overpass」01、02、04、05、07、08、12（鋪面、木棧板、鋼樑、號誌小屋、隧道、電梯塔、門框、指標）
- 起訖和長度：臺中市政府新聞稿、中央社 202503310263、filmtaichung.org.tw/319；路線位置來自 OSM
- 推定：路堤高度 5.4 m、小屋、茶亭、隧道、側梯的位置；往精武那段的鋪面、植栽、路燈、指標沒有找到街景照片

## 臺中轉運中心一樓（2026-12-24，只看不存）
- https://niniandblue.com/blog/post/tcrun （2026-11 啟用後照片和一樓平面圖）
- https://sunnylife.tw/taichung-transit-center/ （2026-11 啟用後照片）
- 照片確認：月台配置和客運分配、欄杆座椅、售票口、手扶梯和樓梯位置、挖空和天窗、天花板樣式
- 推定：各部分的實際尺寸、候車室和售票口內部、兩端坡道的長度（停車場裡面沒做）、建國路側門口鋪面、部分路線號碼

## 臺中轉運中心二樓和周邊（2026-12-24，只看不存）
- 上面兩篇文章的二樓照片，和 sunnylife 那篇拍到的現場二樓平面圖（花園、挖空、店面、手扶梯、天窗、建國路側鋪面和大客車進出口的位置）
- https://www.youtube.com/watch?v=9nLhFs1czBU （2026-08-14 空拍畫面：兩片屋頂、玻璃天窗、招牌柱在南京路口、進出口標線、植栽帶）
- https://www.youtube.com/watch?v=dDtxNtOkYt8 、 https://www.youtube.com/watch?v=phkbv1lqSYA （啟用後的二樓走道）
- 推定：尺寸和高度、第二片屋頂的斜度、植物種類、店內擺設、南京路側和新民街到八德街之間的草地形狀、大智北路側的窄草地
- 快閃店的聯名角色和鐵鹿大街吉祥物沒有做（有版權，而且檔期到 2027-01-03）

## 一般大樓和透天厝的外觀（2026-12-26，只看不存）
- https://www.youtube.com/watch?v=2CjYtw5xXZg （中清路、五權路騎車街景）、 https://www.youtube.com/watch?v=Wnf3lwZixj0 （市政路、文心路）、 https://www.youtube.com/watch?v=WrvCEp-dlG0 （臺灣大道一段，2023 夜景）：只看影片縮圖
- 用在 `src/gen/streethouse.js` 的 zTower、zDress（大樓五種樣式）和 slat、box 兩種透天門面
- 推定：各樣式的年代、比例、顏色，以及哪一棟用哪一種樣式

## 千越大樓、前遠東百貨、綜合大樓（2026-12-26，只看不存）
- 千越大樓：https://house.ettoday.net/news/2126475 （中山綠橋看過去的外觀、綠川西街正面）、 https://www.youtube.com/watch?v=wz51wZEI5uc （空拍：背面彩繪、兩座露天樓梯、屋頂鋼架和水塔）、 https://www.youtube.com/watch?v=gSYvmPe4tGk 、 https://www.youtube.com/watch?v=9CgZOMbxbFE （屋頂圓形餐廳）
- 千越大樓 2026 年狀況（大多封閉，一樓少數店家營業）：https://vocus.cc/article/69ff1035fd89780001fad570 （2026-06-11，文字）
- 前遠東百貨：https://house.ettoday.net/news/2743878 （2024 年外觀）、 https://news.ltn.com.tw/news/life/breakingnews/1943139 （2017 年外觀）
- 用在 `src/zones/central/qianyue.js`、`src/zones/central/fareast.js`；輪廓來自 OSM
- 推定：樓高、窗戶的確切位置、騎樓深度、拉下鐵門的店面、遠百背街兩面牆、綜合大樓的大部分外觀。外觀照片最新到 2024 年，2026 年只查到文字；「電競客棧」「九個太陽」「寶島眼鏡」等招牌 2026 年是否還在，沒有照片可以確認
- 塗鴉、廣告看板和轉角的圖都是自己畫的抽象圖，沒有照抄原作

## 捷運綠線列車、大慶站月台、九張犁站（2026-12-28，只看不存）
- YouTube 影片縮圖（2021–2026）：`https://www.youtube.com/watch?v=` 後面接 1Yh-i3BIQDU、TUO3nUEYozo、34ehnXnKIvM、vnlQtL9CPXg、s4CQIKJUAGs、Ug2L67HAcH0、_No3hDVzeAQ、8f2gA11ZHfM、aj8dP6uLZgk、ty_DDVdr6vg、yDlziXT5HDk、ssvwaSm0Qr8
- 列車規格（一節車每側五個門、兩節 82 個座位、可載 536 人）：https://www.storm.mg/article/220061 、 https://news.ltn.com.tw/news/life/breakingnews/2000055 、 https://news.cts.com.tw/cts/life/202004/202004071996316.html
- 路線、站體輪廓、建國路、環中路、臺鐵橋梁起訖點：OpenStreetMap（Overture Maps 2026-12）
- 用在 `src/core/metro_data.js`、`src/kit/metro_train.js`、`src/zones/south/metro_kit.js`、`src/zones/south/jiuzhangli.js`，以及 `src/core/west_data.js` 的 WDY
- 推定：車站各層高度、九張犁站的房間和樓梯位置、橋墩、田裡的作物、臺鐵下坡的坡度、兩軌間距。九張犁站南側的新出口 2026 年還在施工，沒有做

## 捷運豐樂公園站、文心南路（2026-12-28，只看不存）
- Google 街景（畫面日期 2024-05、2025-10、2025-11）：出口大樓的藍色牆板、玻璃帶、綠色大盒子和葉子形的洞，樹籬分隔島上的單柱橋墩，對面淺灰石材的慈濟靜思堂，沿路大樓的樣子
- 影片：YouTube 34ehnXnKIvM、_No3hDVzeAQ、s4CQIKJUAGs、2Fc8S186670（月台、4 樓玻璃大廳、大廳、列車進站）
- 車站說明：https://tmrt.traffictw.com/station/114 （一個出口、3 樓大廳和月台、4 樓穿越層、電梯）
- 道路、公園、店家、房子外框：Overture Maps 2026-12-16；房子外框和高度：國土測繪中心
- 推定：車站各層高度、大樓裡面的房間、樓梯和電扶梯位置、軌道從哪裡開始往下降和隔音罩的範圍、靜思堂的窗戶數量和背面、公園的樹；沒有看到正面的房子用附近常見的樣子

## 捷運文心崇德站、四維國小站、松竹站、文心路四段和北屯路高架（2026-12-29，只看不存）
- Google 街景和訪客照片（畫面日期 2021-03、2024-05、2024-07、2025-12、2026-04）：站體兩端的方框（文心崇德白色、四維國小橘色圓角）、灰色橫紋飾板、分隔島上的圓柱、空橋、紅磚色百葉、黃色柱子、格子地磚廣場、松竹站往外斜的白色牆板和屋頂斜撐、一號出口的棚子
- 車站說明：https://tmrt.traffictw.com/station/106 、 /105 、 /104 （出口、樓層、電梯和電扶梯的位置）
- 路線、站體和出口大樓外框：OpenStreetMap（Overture Maps 2026-12）、國土測繪中心
- 用在 `src/core/metro_data.js`、`src/zones/south/metro_kit.js`、`src/zones/beitun/metro_wenxin.js`、`src/zones/beitun/metro_songzhu.js`
- 推定：各樓層高度（照街景估算）、閘門、樓梯、電扶梯和房間的位置、軌道爬升的範圍、橋墩間距、大樓背面。文心路四段和北屯路的車道比地圖資料畫窄一點，讓分隔島放得下橋墩。松竹站通往臺鐵的三號出口先關著，等臺鐵松竹站蓋好再打開

## 臺鐵 EMU800 區間車、臺中／精武／五權／大慶車站月台（2026-12-28，只看不存）
- YouTube 影片縮圖：`https://www.youtube.com/watch?v=` 後面接 gm5CM11PJBk、4KTVSPVanUs（車廂內部）、DQA3LnwiSfM、oocIYVxPTfw、YDV3zDnQJIM（車頭、側面塗裝）、ziodifZE3yc（大慶車站）、JsN5H5ZaCBk（精武車站，2026-03-03）、ULvE2Cf8sX0（臺中車站）
- 用在 `src/kit/vehicle_models.js` 的 trainSide 和 TRUV.F、`src/kit/train_interior.js`、`src/gen/station_details.js`、`src/zones/east/jingwu_props.js`、`src/zones/station/platform_props.js`
- 推定：車頭的曲線和尺寸、座位排法；月台和大廳裡販賣機、告示板、海報、消防箱、求助鈴、時鐘的位置。海報、時刻表和周邊圖是自己畫的示意圖，時刻不是真的班次

## 臺鐵太原站、松竹站和精武以北的高架（2026-12-29，只看不存）
- OpenStreetMap（Overture 2026-12）：軌道、月台、站房和屋頂的輪廓、天橋、站前道路
- Google 街景和訪客照片（畫面日期 2016 到 2026）：太原站的灰藍色浪板屋頂、橢圓天窗、橘紅色三角折板、樹枝形月台柱、花崗石大階梯、金銀色人像、高架下的店面；松竹站的銀色扭轉屋頂、圓天窗、橘紅色鋼梁和遮陽板、綠色站名柱、橋墩上的花鳥浮雕、白色錐形樹和綠葉裝置、通往捷運的藍灰色桁架天橋
- 用在 `src/core/tra_north.js`、`src/zones/beitun/tra_kit.js`、`taiyuan.js`、`songzhu_tra.js`、`metro_songzhu.js`
- 推定：精武以北軌道降低的高度、大廳樓層高度、閘門、樓梯、電扶梯、電梯和廁所的位置、哪一間店在哪一格、浮雕圖案（自己畫的示意圖）、捷運跨過臺鐵的爬升

## 捷運南屯、文心森林公園、水安宮、市政府、文心櫻花、文華高中、文心中清站，文心路一段到三段高架（2026-12-29，只看不存）

- Google 街景（畫面日期 2020-10 到 2025-10）：各站外牆顏色和圖案、站體兩端、空橋、出入口位置和招牌。
- 站體、空橋、出口大樓外框：OpenStreetMap（Overture 2026-12-16.0）；樓層、出口、電梯：tmrt.traffictw.com 各站頁面。
- 沿線街道、公園、停車場、店名：Overture 2026-12-16.0；房子外框和高度：國土測繪中心三維建物模型（huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings）。
- 推估：樓層高度、閘門、樓梯、電扶梯、電梯、廁所、大廳裡的長椅和燈箱、窗戶、大樓背面、橋墩間距；沿線房子的立面和顏色全部是推估。

## 捷運舊社站、北屯總站、北屯機廠和松竹路一段、敦富東街（2026-12-29，只看不存）

- Google 街景、訪客照片和空照圖：兩站外牆、屋頂、出口、機廠圍牆和廠房、對面工地、往大坑延伸線的高架。
- 站體、軌道、廠房外框：OpenStreetMap（Overture 2026-12-16.0）；樓層、出口、電梯：tmrt.traffictw.com 各站頁面。
- 沿線房子外框和高度：國土測繪中心三維建物模型（huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings）。
- 推估：樓層高度、閘門、樓梯、電梯、廁所、軌道往北屯總站下降的坡度、機廠裡的細節、工地鋼架；沿線房子的立面和顏色全部是推估。

## 捷運九德站、烏日站、高鐵臺中站和建國路、高鐵一路（2026-12-29，只看不存）

- Google 街景和空照圖（畫面日期 2023 到 2025）：三站外牆、出口大樓、跨鐵路的天橋、白色鋼桁架橋、高鐵台中站和臺鐵新烏日站的外觀、高鐵一路北側的工地。
- 站體、出口大樓、天橋、軌道、河道外框：OpenStreetMap（Overture 2026-12-16.0）；樓層、出口、電梯：tmrt.traffictw.com 各站頁面。
- 沿線房子外框和高度：國土測繪中心三維建物模型（huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings）。
- 推估：樓層高度、閘門、樓梯、電扶梯、電梯、廁所、大樓背面、軌道下降的坡度、橋墩間距、工地鋼架和吊車；高鐵台中站只有外觀，不能進去；沿線房子的立面和顏色全部是推估。

## 臺鐵新烏日站、烏日站和大慶以西的地面軌道（2026-12-29，只看不存）

- Google 街景和訪客照片（新烏日 2025 年）：新烏日的大廳屋架、天窗、柱子、店面、南側出口和廣場、月台屋頂；烏日的站房正面、折板雨簷、地下道、月台、軌道旁的院子。
- 站體、月台、軌道外框：OpenStreetMap（Overture 2026-12-16.0）；啟用年、月台編號、電梯：zh.wikipedia.org 兩站條目。
- 推估：樓層和月台高度、閘門、售票處、店面位置和招牌、樓梯、電扶梯、電梯、廁所、站房窗戶、地下道尺寸。捷運站畫得比地圖寬，新烏日站因此往南移約 4 公尺。往高鐵台中站的通道沒有開。

## 臺鐵頭家厝站和松竹以北的鐵路沿線（2026-12-29，只看不存）
- Google 街景（2025 年 12 月）和訪客照片（2018–2026）：高架橋墩、橘紅色鋼梁、灰色摺板外牆、有橢圓天窗的拱頂、斜柱、南側矮階和大階梯、紅白波紋橋墩、直式站名、二樓大廳、西側樓梯、樓下機車停車場、兩側巷子。
- 站體、月台、軌道、道路、巷子：OpenStreetMap（Overture 2026-12-16.0）；房子外框和高度：內政部國土測繪中心三維建物模型（huggingface yhzkiki/taiwan-nlsc-buildings）。
- 推估：樓層和月台高度、屋頂分格、閘門、售票處、樓梯、電扶梯、電梯、樓下房間的位置；沿線房子的正面和顏色。軌道往車站中線移約 1 公尺。站東側巷子往東移約 1 公尺。

## 捷運大慶站北側大廳（2026-12-29）
- 推估：燈、指標、導盲磚、座椅、海報、販賣機的位置。

## 捷運軌道、月台門、車廂乘客的精細化（2026-12-30，只看不存）
- YouTube 影片縮圖：上面「捷運綠線列車」和「豐樂公園站」兩節列的同一批影片，這次看軌道扣件、中央走道、隔音罩骨架、月台門告示、月台地面、車廂裡的人。
- 推估：扣件間距、走道高度、號誌位置、告示的文字和排法、地上候車線、車上和月台的人數。

## 捷運和臺鐵的大廳、車站外觀精細化（2026-12-30，只看不存）
- YouTube 影片縮圖：AXo3AV8ysmA、TyU4woBkkAY、cG5ydDgxvv8、CsqjAQrrauY、8fWXgEgxVJU、R4UvCSrWTKM、Od3skL0h-Zw、4J-BtDUb3DA。看閘門、售票機、牆板、天花板、地磚、廁所門、詢問處、外牆板、高架橋混凝土。
- 推估：閘門和售票機的數量和位置、廁所門和海報的位置、牆板和地磚的大小、每站的人數、一樓門廳的房間門。
