// 烘焙 2F 站內光影：把 station_hall.js 的幾何匯出、離線算燈光／日光／反射光，存成 public/bake/station_hall_lm.jpg。
// 改過 station_hall.js 的幾何之後要重跑（key 對不上時頁面會退回沒有陰影的平光，並在 console 提醒）：
//   npx vite build && npx vite preview --port 3000 &
//   node scripts/bake_hall.mjs        然後再 npx vite build 一次
// 需要 gcc 和 python3-PIL。
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {launch, ROOT, URL} from './qa/lib.mjs'
const TMP = '/tmp/bake_hall'; fs.mkdirSync(TMP, {recursive: true})
const b = await launch(), p = await b.newPage({viewport: {width: 320, height: 180}})
await p.addInitScript(() => localStorage.setItem('tc3dQ', 'low'))
await p.goto(URL + '/?hallbake&area=all'); await p.waitForFunction(() => window.__hallBake, null, {timeout: 90000})
const d = await p.evaluate(() => window.__hallBake); await b.close()
// 平均反照率：有貼圖的材質乘上貼圖平均亮度
const TEX = {floor: .5, hfloor: .5, tile: .6, conc: .36, panel: .78, gran: .27, tread: .12, print: .45, nfloor: .5, pave: .27, wood: .1, mfloor: .33, mesh: .22, mosaic: .45, subway: .75, plank: .5, oak: .42, cream2: .7, wcf: .16}
const alb = n => { const c = d.cols[n] || [1, 1, 1]; return Math.min(.85, (c[0] * .3 + c[1] * .55 + c[2] * .15) * (TEX[n] ?? 1)) }
const rows = d.quads.map(q => [q[1], q[2], q[3], q[4], alb(q[0]), ...q.slice(5)])
// 不在匯出清單裡但會擋光的東西：便當店正面
const block = [[0, 0, 0, 0, 0, 194.02, 8, 18, 194.02, 8, 26.6, 194.02, 12.4, 26.6, 194.02, 12.4, 18]]
// 燈：g 0＝燈管／筒燈，2＝間接燈；長條切成 2 m 以內，筒燈面積小所以亮度調高
const em = []; for (const [n, L] of d.emit) for (const v of L) {
  const P = [0, 1, 2, 3].map(i => v.slice(i * 3, i * 3 + 3)), len = Math.hypot(...P[1].map((x, i) => x - P[0][i])), wid = Math.hypot(...P[3].map((x, i) => x - P[0][i])), k = Math.max(1, Math.ceil(len / 2)), l = (a, c, t) => a.map((x, i) => x + (c[i] - x) * t)
  if (Math.min(...P.map(q => q[1])) > 14.7) continue
  for (let i = 0; i < k; i++) em.push([n === 'cove' ? 2 : 0, n === 'cove' ? 40 : len * wid < .03 ? 110 : 13, ...l(P[0], P[1], i / k), ...l(P[0], P[1], (i + 1) / k), ...l(P[3], P[2], (i + 1) / k), ...l(P[3], P[2], i / k)])
}
fs.writeFileSync(TMP + '/in.bin', Buffer.concat([Buffer.from(new Int32Array([d.w, d.h, rows.length, em.length, block.length]).buffer), Buffer.from(new Float32Array([...rows, ...block, ...em].flat()).buffer)]))
execFileSync('gcc', ['-O3', '-march=native', '-fopenmp', path.join(ROOT, 'scripts/bake_hall.c'), '-o', TMP + '/bake', '-lm'], {stdio: 'inherit'})
const t = Date.now(), [sd, sg] = process.argv.includes('--fast') ? ['16', '9'] : ['64', '100']
execFileSync(TMP + '/bake', [TMP + '/in.bin', TMP + '/out.rgb', sd, sg], {stdio: 'inherit'})
const out = path.join(ROOT, 'public/bake/station_hall_lm.jpg')
execFileSync('python3', ['-I', '-c', `from PIL import Image;Image.frombytes('RGB',(${d.w},${d.h}),open('${TMP}/out.rgb','rb').read()).save('${out}',quality=92,subsampling=0)`])
fs.writeFileSync(out.replace('.jpg', '.json'), JSON.stringify({key: d.key, w: d.w, h: d.h}))
console.log(`${rows.length} 面、${em.length} 盞燈，${((Date.now() - t) / 1000).toFixed(0)} 秒，${(fs.statSync(out).size / 1e6).toFixed(1)} MB`)
execFileSync('python3', [path.join(ROOT, 'scripts/load_pack.py')], {stdio: 'inherit'}) // 手機用的半尺寸版本
