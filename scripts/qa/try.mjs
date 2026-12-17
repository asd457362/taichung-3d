// 快速試鏡頭：node scripts/qa/try.mjs <標籤> '[[名稱,[x,y,z],[看向x,y,z]],...]'  → /tmp/shots/<標籤>_<名稱>.jpg（640x360，隱藏 UI）
import fs from 'node:fs'
import {launch, openScene, hideUI, view, slug} from './lib.mjs'
const tag = process.argv[2], V = JSON.parse(process.argv[3])
fs.mkdirSync('/tmp/shots', {recursive: true})
const b = await launch()
try {
  const {page, errors} = await openScene(b, {width: 640, height: 360})
  await hideUI(page)
  for (const [n, p, l] of V) { await view(page, p, l, 1200); await page.screenshot({path: `/tmp/shots/${tag}_${slug(n)}.jpg`, type: 'jpeg', quality: 75}) }
  console.log('errors', errors)
} finally { await b.close() }
