// 店家目錄：照《臺北狂飆》的做法，招牌用諧音店名＋品牌配色，全城的騎樓招牌從這裡生成。
// 改這個檔就能換招牌，不用動 main.js。
// h：橫招牌（16 個，掛在騎樓上方）；v：直立招牌（16 個，掛在 2–3 樓）。
// style：'stripe' 底部三色條、'band' 上下色帶、'plain' 單色底、'classic' 老字號（米色底黑字、紅印章）、'neon' 深色底霓虹字
export default {
  h: [
    { name: '7-TWELVE', sub: '便利商店', bg: '#ffffff', fg: '#1f8a4c', style: 'stripe', stripes: ['#f47b20', '#1f8a4c', '#e2231a'] },
    { name: '全佳便利商店', sub: 'FamilyMark', bg: '#ffffff', fg: '#0a7bc1', style: 'band', bands: ['#0a7bc1', '#3fae49'] },
    { name: '五十藍', sub: '手搖飲・珍珠奶茶', bg: '#ffd400', fg: '#0d3b8c', style: 'plain' },
    { name: '春水糖', sub: '珍珠奶茶發源 臺中', bg: '#f3ead8', fg: '#2b2420', style: 'classic' },
    { name: '康是妹', sub: '藥妝・保養', bg: '#e2231a', fg: '#ffffff', style: 'plain' },
    { name: '屈臣是', sub: "Watson'z", bg: '#00a3a6', fg: '#ffffff', style: 'plain' },
    { name: '太陽堂老店', sub: '太陽餅・伴手禮', bg: '#9b1b1b', fg: '#ffd77a', style: 'classic' },
    { name: '寶島眼睛', sub: '眼鏡・隱形眼鏡', bg: '#1b8f3a', fg: '#ffffff', style: 'band', bands: ['#ffffff', '#ffffff'] },
    { name: '阿嬤肉圓', sub: '肉圓・四神湯', bg: '#fafafa', fg: '#b71c1c', style: 'plain' },
    { name: '美又美早餐', sub: '漢堡・蛋餅・奶茶', bg: '#ffeb3b', fg: '#d32f2f', style: 'band', bands: ['#d32f2f', '#d32f2f'] },
    { name: '炸雞大濕', sub: '鹽酥雞・雞排', bg: '#ef6c00', fg: '#ffffff', style: 'plain' },
    { name: '腦神通訊', sub: '手機・門號・配件', bg: '#283593', fg: '#ffffff', style: 'band', bands: ['#ffb300', '#ffb300'] },
    { name: '金寶銀樓', sub: '黃金・珠寶', bg: '#b71c1c', fg: '#ffd54f', style: 'classic' },
    { name: '陽光機車行', sub: '維修・保養・中古車', bg: '#1565c0', fg: '#ffffff', style: 'plain' },
    { name: '站前大旅社', sub: '休息・住宿', bg: '#2d1e16', fg: '#ff6b9a', style: 'neon' },
    { name: '豐人冰', sub: '芋頭豐人冰', bg: '#6a1b9a', fg: '#ffffff', style: 'plain' },
  ],
  v: [
    { name: '大樹藥局', bg: '#2e7d32', fg: '#ffffff' },
    { name: '中醫診所', bg: '#fafafa', fg: '#b71c1c' },
    { name: '牙醫診所', bg: '#1565c0', fg: '#ffffff' },
    { name: '數理名師補習班', bg: '#f9a825', fg: '#b71c1c' },
    { name: '當舖', bg: '#2d1e16', fg: '#ffd54f', neon: true },
    { name: '旅社', bg: '#ad1457', fg: '#ffffff', neon: true },
    { name: '老茶行', bg: '#3e2723', fg: '#ffe0b2' },
    { name: '牛肉麵', bg: '#c62828', fg: '#ffffff' },
    { name: '銀樓', bg: '#b71c1c', fg: '#ffd54f' },
    { name: '卡拉ＯＫ', bg: '#1a1a2e', fg: '#00e5ff', neon: true },
    { name: '眼科診所', bg: '#00838f', fg: '#ffffff' },
    { name: '自助餐', bg: '#ef6c00', fg: '#ffffff' },
    { name: '彩券行', bg: '#fdd835', fg: '#c62828' },
    { name: '理髮廳', bg: '#283593', fg: '#ffffff', neon: true },
    { name: '水電行', bg: '#fafafa', fg: '#1565c0' },
    { name: '小兒科', bg: '#6a1b9a', fg: '#ffffff' },
  ],
}
