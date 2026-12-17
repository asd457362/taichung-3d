// 自動比對報告：依 docs/quality/cameras.json 截白天＋夜晚，和實拍參考照片並排，輸出 docs/quality/report/index.html
// 用法：先 `npx vite build && npx vite preview --port 3000 &`，再
//   node scripts/qa/report.mjs                 全部鏡頭
//   node scripts/qa/report.mjs 東區             只跑某一區（區域名稱或鏡頭名稱包含這段文字即可）
// 環境變數：Q=high|mid|low（畫質，預設 high）、URL（預設 http://localhost:3000）
import fs from 'node:fs'
import path from 'node:path'
import {execSync} from 'node:child_process'
import {ROOT, launch, openScene, setTime, hideUI, view, stats, readCameras, slug} from './lib.mjs'

const OUT = path.join(ROOT, 'docs/quality/report'), SHOTS = path.join(OUT, 'shots')
fs.mkdirSync(SHOTS, {recursive: true})
const filter = process.argv[2] || ''
const Q = process.env.Q || 'high'
const all = readCameras()
const cams = all.filter(c => !filter || c[0].includes(filter) || c[3].includes(filter))
if (!cams.length) { console.error('沒有符合的鏡頭：' + filter); process.exit(1) }

const sha = (() => { try { return execSync('git rev-parse --short HEAD', {cwd: ROOT}).toString().trim() } catch (e) { return '?' } })()
const t0 = Date.now()
const results = {}
const b = await launch()
let errors = [], loadMs = 0
try {
  const s = await openScene(b, {quality: Q})
  errors = s.errors; loadMs = s.loadMs
  const page = s.page
  await hideUI(page)
  for (const tod of ['day', 'night']) {
    await setTime(page, tod)
    for (const [name, pos, look] of cams) {
      await view(page, pos, look)
      const file = `${slug(name)}_${tod}.jpg`
      await page.screenshot({path: path.join(SHOTS, file), type: 'jpeg', quality: 72})
      ;(results[name] ||= {})[tod] = {file, ...(await stats(page))}
      process.stdout.write(`${tod} ${name} ✓\n`)
    }
  }
} finally { await b.close() }

// 合併舊結果：只跑一區時，其他區沿用上次的截圖
const dataFile = path.join(OUT, 'data.json')
let prev = {}; try { prev = JSON.parse(fs.readFileSync(dataFile, 'utf8')).results || {} } catch (e) {}
const merged = {...prev, ...results}
const meta = {date: new Date().toISOString(), sha, quality: Q, loadMs, errors, minutes: +((Date.now() - t0) / 60000).toFixed(1), filter}
fs.writeFileSync(dataFile, JSON.stringify({meta, results: merged}, null, 1))

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]))
const zones = [...new Set(all.map(c => c[3]))]
const card = ([name, pos, look, zone, ref]) => {
  const r = merged[name] || {}
  const img = (src, cap) => src ? `<figure><a href="${src}" target="_blank"><img loading="lazy" src="${src}"></a><figcaption>${cap}</figcaption></figure>`
    : `<figure class="miss"><div>${cap}</div></figure>`
  const st = x => x ? ` · ${x.calls} draw calls · ${(x.tris / 1e6).toFixed(2)}M 三角形` : ''
  return `<section class="cam" id="${slug(name)}"><h3>${esc(name)}</h3>
<p class="pos">鏡頭 [${pos.join(', ')}] → [${look.join(', ')}]</p>
<div class="row">${img(ref ? '../' + ref : '', ref ? '實拍參考' : '缺實拍參考（待補）')}${img(r.day && 'shots/' + r.day.file, '白天' + st(r.day))}${img(r.night && 'shots/' + r.night.file, '夜晚' + st(r.night))}</div></section>`
}
const html = `<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>台中 3D 品質比對報告</title><style>
body{font-family:"Noto Sans TC",system-ui,sans-serif;margin:0;background:#f5f5f3;color:#1d1d1b}
header{padding:20px 28px;background:#1f2a30;color:#fff}header h1{margin:0 0 6px;font-size:22px}header p{margin:2px 0;opacity:.85;font-size:14px}
nav{position:sticky;top:0;background:#fff;border-bottom:1px solid #ddd;padding:8px 28px;font-size:14px;z-index:2}nav a{margin-right:14px;color:#1f5d8a;text-decoration:none}
main{padding:12px 28px 40px}h2{margin:28px 0 8px;border-left:5px solid #c0533a;padding-left:10px}
.cam{background:#fff;border-radius:8px;padding:12px 14px;margin:12px 0;box-shadow:0 1px 2px #0001}.cam h3{margin:0 0 2px;font-size:17px}
.pos{margin:0 0 8px;color:#777;font-size:12px;font-family:monospace}.row{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
figure{margin:0}figure img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:4px;display:block;background:#ddd}
figcaption{font-size:12px;color:#555;margin-top:3px}.miss div{aspect-ratio:16/9;border:2px dashed #c9c9c4;border-radius:4px;display:flex;align-items:center;justify-content:center;color:#999;font-size:13px}
.err{color:#b3261e}@media(max-width:800px){.row{grid-template-columns:1fr}}
</style></head><body>
<header><h1>台中 3D 品質比對報告</h1>
<p>產生時間 ${esc(meta.date.replace('T', ' ').slice(0, 16))} UTC · commit ${esc(sha)} · 畫質 ${Q} · ${all.length} 個鏡頭</p>
<p>頁面載入 ${(loadMs / 1000).toFixed(1)} 秒 · 頁面錯誤 ${errors.length ? `<span class="err">${errors.length} 個</span>` : '0 個'}（軟體渲染，FPS 不具參考性；效能數據見 tests/perf）</p>
${errors.length ? `<p class="err">${errors.map(esc).join('<br>')}</p>` : ''}
<p>每列：左＝實拍照片、中＝白天截圖、右＝夜晚截圖。點圖看原尺寸。</p></header>
<nav>${zones.map(z => `<a href="#z-${slug(z)}">${esc(z)}</a>`).join('')}<a href="../issues.md">問題清單</a></nav>
<main>${zones.map(z => `<h2 id="z-${slug(z)}">${esc(z)}</h2>${all.filter(c => c[3] === z).map(card).join('')}`).join('')}</main></body></html>`
fs.writeFileSync(path.join(OUT, 'index.html'), html)
console.log(`報告：${path.relative(ROOT, path.join(OUT, 'index.html'))}（${meta.minutes} 分鐘，錯誤 ${errors.length}）`)
if (errors.length) process.exitCode = 1
