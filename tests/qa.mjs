// QA 自動檢查：頁面錯誤、載入時間、各畫質效能、走路測試、破圖偵測。
// 用法（先 `npx vite build && npx vite preview --port 3000 &`）：
//   node tests/qa.mjs              全部
//   node tests/qa.mjs perf walk    只跑指定項目（trees / errors / perf / drive / train / metro / street / parked / walk / zfight / areas / rooms）
//   node tests/qa.mjs rooms        手機走出一塊接到下一塊（要指名才會跑，約 2 分鐘）；電腦版：node scripts/qa/rooms_pc.mjs
//   node tests/qa.mjs areas west   手機分區載入：每一塊都載一次（約 15 分鐘，要指名才會跑；可再加區名只跑一區）
// 結果寫到 docs/quality/checks/latest.json；最後印出 ok 或失敗清單（exit code 1）。
// 門檻在 tests/budgets.json，走路案例在 tests/walk_cases.json。
import fs from 'node:fs'
import path from 'node:path'
import {execFileSync} from 'node:child_process'
import {devices} from 'playwright'
import {ROOT, launch, openScene, hideUI, view, stats, fps, setTime, readCameras, slug} from '../scripts/qa/lib.mjs'

const want = process.argv.slice(2), on = k => !want.length || want.includes(k)
const BUD = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/budgets.json'), 'utf8'))
const TMP = '/tmp/qa'; fs.mkdirSync(TMP, {recursive: true})
const out = {date: new Date().toISOString()}, fails = [], warns = []
const fail = m => { fails.push(m); console.log('✗ ' + m) }
const warn = m => { warns.push(m); console.log('! ' + m) }
const b = await launch()
try {
  // ---------- 樹冠不可伸進房子（樹冠外圈取 48 點、共三圈） ----------
  if (on('trees')) {
    const r = await (async () => {
      const {page: p} = await openScene(b, {quality: 'mid', wait: 0})
      const v = await p.evaluate(() => {
        const T = window.__trees, G = new Map(), key = (x, z) => Math.floor(x / 25) + ',' + Math.floor(z / 25)
        for (const o of T.bld) for (let i = Math.floor(o.bb[0] / 25); i <= Math.floor(o.bb[1] / 25); i++) for (let j = Math.floor(o.bb[2] / 25); j <= Math.floor(o.bb[3] / 25); j++) { const k = i + ',' + j; if (!G.has(k)) G.set(k, []); G.get(k).push(o) }
        const inside = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [d, e] = P[j]; if ((b > z) !== (e > z) && x < (d - a) * (z - b) / (e - b) + a) c = !c } return c }
        let n = 0; const bad = []
        T.per.forEach((L, sp) => L.forEach(t => { n++; const R = T.rad[sp] * t[2], c = Math.cos(t[3]), s = Math.sin(t[3])
          for (let i = 0; i < 48; i++) for (const f of [1, .7, .35]) { const a = i * Math.PI / 24, lx = Math.cos(a) * R * f * t[5], lz = Math.sin(a) * R * f * t[6], x = t[0] + lx * c + lz * s, z = t[1] - lx * s + lz * c
            if ((G.get(key(x, z)) || []).some(o => inside(x, z, o.poly))) { bad.push([Math.round(t[0]), Math.round(t[1])]); return } } }))
        return {n, bad}
      }); await p.close(); return v })()
    out.trees = {count: r.n, inBuildings: r.bad.length}
    console.log(`樹 ${r.n} 棵，樹冠碰到房子 ${r.bad.length} 棵`)
    if (r.bad.length) fail(`樹冠碰到房子：${JSON.stringify(r.bad.slice(0, 8))}`)
  }

  // ---------- 1. 頁面錯誤＋載入時間（預設畫質） ----------
  if (on('errors')) {
    const {page, errors, loadMs} = await openScene(b, {wait: 4000})
    for (const [n, js] of [['tour', '__t.tour(0)'], ['walk', '__t.walk(2)'], ['night', '__t.night(true)']]) { await page.evaluate(js); await page.waitForTimeout(2500) }
    out.errors = {loadMs, errors}
    console.log(`載入 ${(loadMs / 1000).toFixed(1)} 秒，錯誤 ${errors.length}`)
    // src/core/areas.json 要和實際的導覽站一致（手機靠它決定蓋哪裡）
    const known = new Set(JSON.parse(fs.readFileSync(path.join(ROOT, 'src/core/areas.json'), 'utf8')).stops.map(s => s.n)), miss = (await page.evaluate(() => __t.POIS.map(p => p.n))).filter(n => !known.has(n))
    if (miss.length) fail(`areas.json 少了 ${miss.join('、')}，請跑 node scripts/areas.mjs`)
    if (errors.length) fail('頁面錯誤：' + errors.join(' | '))
    if (loadMs > BUD.loadMs) fail(`載入 ${loadMs}ms 超過 ${BUD.loadMs}ms`)
    await page.close()
  }

  // ---------- 手機走出一塊接到下一塊（index.html 的 ROOMS、src/core/area.js 的 edge）：晚上騎著機車，接過去後都要一樣、搖桿還能騎，不可出現選單；two = 記憶體夠，one = 不夠 ----------
  if (want.includes('rooms')) {
    out.rooms = {}
    await Promise.all(['two', 'one'].map(async kind => {
      const c = await b.newContext({...devices['Galaxy S9+']}), page = await c.newPage(), errors = []
      page.on('pageerror', e => errors.push(String(e)))
      await page.addInitScript(kind => { Object.defineProperty(Navigator.prototype, 'deviceMemory', {get: () => kind === 'two' ? 8 : 2}); localStorage.setItem('tc3dQ', 'low'); if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', 1); sessionStorage.setItem('tc3dAt', '{"d":"west","n":"x","w":[-1500,0.05,-900,3.14]}') } }, kind)
      const hash = '#hero=' + 'A'.repeat(43)/* 假的鑰匙：會用一般主角，只看換塊後網址有沒有帶著 */
      await page.goto((process.env.URL || 'http://localhost:3000') + '/' + hash)
      const menuGone = () => window.__t && !ROOMS.wait && ROOMS.live.contentDocument.getElementById('menu').hidden, wait = (f, a) => page.waitForFunction(f, a, {timeout: 150000, polling: 300})
      await wait(menuGone); await page.waitForTimeout(1500)
      await page.evaluate(kind => { __t.night(true); __t.shift(0, kind === 'two' ? 560 : 660); __t.DRIVE.setRide('scooter')/* 停在最近的車道 */; window.__first = ROOMS.live; window.__menu = 0; setInterval(() => { const m = ROOMS.live && ROOMS.live.contentDocument && ROOMS.live.contentDocument.getElementById('menu'); if (!ROOMS.wait && m && !m.hidden) window.__menu++ }, 100) }, kind)
      if (kind === 'two') { // 走回中間：背後那塊要丟掉
        await wait(() => ROOMS.next); await page.evaluate(() => __t.shift(0, -900)); await wait(() => !ROOMS.next && document.querySelectorAll('.room').length === 1); await page.evaluate(() => __t.shift(0, 900))
      }
      await wait(() => window.__first !== ROOMS.live && window.__t && !ROOMS.wait); await page.evaluate(() => { ROOMS.joy.y = -.6 }); await page.waitForTimeout(3000)
      const s = await page.evaluate(() => { const d = ROOMS.live.contentDocument, p = __t.POS; return {pos: p.map(Math.round), ride: __t.DRIVE.ride, v: +__t.DRIVE.DV.v.toFixed(1), night: d.getElementById('bNight') ? d.getElementById('bNight').textContent : '', rooms: document.querySelectorAll('.room').length, stick: !document.getElementById('stick').hidden, still: !document.getElementById('still').hidden, menu: window.__menu, tod: ROOMS.live.contentWindow.__room.at().TOD, hash: ROOMS.live.contentWindow.location.hash} })
      out.rooms[kind] = s; console.log('rooms', kind, JSON.stringify(s))
      if (errors.length) fail(`rooms ${kind}：${errors.slice(0, 3).join(' | ')}`)
      if (s.ride !== 'scooter' || Math.abs(s.v) < .5 || !s.stick || s.still || s.menu || s.tod === 'day' || s.hash !== hash || Math.abs(s.pos[2] + 300) > 250 || kind === 'one' && s.rooms !== 1) fail(`rooms ${kind}：沒有原樣接過去 ${JSON.stringify(s)}`)
      // 回選單選別區
      await page.evaluate(() => { ROOMS.joy.y = 0; window.__first = ROOMS.live; const w = ROOMS.live.contentWindow; w.document.getElementById('bMenu')?.click(); w.__go('central') })
      const n = await wait(() => window.__first !== ROOMS.live && window.__t && ROOMS.live.contentDocument.getElementById('menu').hidden).then(() => page.evaluate(() => ROOMS.live.contentDocument.getElementById('step').textContent), () => null)
      if (!/^中區/.test(n || '')) fail(`rooms ${kind}：選單換區後不在中區：${n}`)
      await c.close()
    }))
  }
  // ---------- 手機分區載入：每一塊（src/core/areas.json 的 g）用手機開一次，不可有錯誤，要停在那一站 ----------
  if (want.includes('areas')) {
    const {stops} = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/core/areas.json'), 'utf8')), first = new Map()
    for (const s of stops) if (s.g && !first.has(s.g)) first.set(s.g, s)
    const only = want.filter(w => ['station', 'central', 'east', 'west', 'south', 'north', 'beitun', 'metro'].includes(w))
    out.areas = {}
    for (const [g, s] of first) {
      const d = g.replace(/\d+$/, ''); if (only.length && !only.includes(d)) continue
      const c = await b.newContext({...devices['Galaxy S9+']}), page = await c.newPage(), errors = []
      page.on('pageerror', e => errors.push(String(e)))
      page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()) })
      await page.addInitScript(at => { localStorage.setItem('tc3dQ', 'low'); if (!sessionStorage.getItem('qa')) { sessionStorage.setItem('qa', 1); sessionStorage.setItem('tc3dAt', at) } }, JSON.stringify({d, n: s.n}))
      const t0 = Date.now(); await page.goto(process.env.URL || 'http://localhost:3000')
      const ok = await page.waitForFunction(() => window.__t && ROOMS.live.contentDocument.getElementById('menu').hidden, null, {timeout: 120000, polling: 500}).then(() => page.evaluate(() => ROOMS.live.contentDocument.getElementById('ct').textContent), () => null)
      out.areas[g] = Date.now() - t0
      console.log(`${g} ${s.n} ${((Date.now() - t0) / 1000).toFixed(0)} 秒，錯誤 ${errors.length}`)
      if (errors.length) fail(`${g}：${errors.slice(0, 3).join(' | ')}`)
      if (ok !== s.n) fail(`${g} 沒有停在 ${s.n}：${ok}`)
      await c.close()
    }
  }

  // ---------- 2. 各畫質效能：固定鏡頭量 draw call、三角形、記憶體、FPS ----------
  if (on('perf')) {
    out.perf = {}
    const cams = readCameras().filter(c => BUD.perfCameras.includes(c[0]))
    for (const q of ['high', 'mid', 'low']) {
      const {page, errors, loadMs} = await openScene(b, {quality: q, width: 1280, height: 720})
      await hideUI(page)
      const rows = []
      for (const [name, pos, look] of cams) {
        await view(page, pos, look, 2500)
        rows.push({name, ...(await stats(page)), fps: await fps(page, 2500)})
      }
      const max = k => Math.max(...rows.map(r => r[k]))
      out.perf[q] = {loadMs, errors, rows, maxCalls: max('calls'), maxTris: max('tris'), heapMB: max('heapMB')}
      console.log(`[${q}] draw calls 最多 ${max('calls')}、三角形最多 ${(max('tris') / 1e6).toFixed(2)}M、heap ${max('heapMB')}MB`)
      const lim = BUD.quality[q]
      if (max('calls') > lim.calls) fail(`[${q}] draw calls ${max('calls')} 超過預算 ${lim.calls}（${rows.find(r => r.calls === max('calls')).name}）`)
      if (max('tris') > lim.tris) fail(`[${q}] 三角形 ${max('tris')} 超過預算 ${lim.tris}`)
      if (max('heapMB') > lim.heapMB) fail(`[${q}] JS heap ${max('heapMB')}MB 超過預算 ${lim.heapMB}MB`)
      if (errors.length) fail(`[${q}] 頁面錯誤：` + errors.join(' | '))
      await page.close()
    }
    // 中低畫質要比高畫質省：draw call 不能比 high 多
    if (out.perf.mid.maxCalls > out.perf.high.maxCalls) warn('mid 畫質的 draw call 比 high 還多')
    if (out.perf.low.maxCalls > out.perf.mid.maxCalls) warn('low 畫質的 draw call 比 mid 還多')
  }

  // ---------- 開車測試：車身四角不能離開車道、上車要在路上、下車不能在路上 ----------
  if (on('drive')) {
    const {page} = await openScene(b, {quality: 'mid', width: 320, height: 180})
    const r = await page.evaluate(() => {
      const T = __t.DRIVE, D = T.DV, K = ['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ShiftLeft'], bad = []
      let seed = 7, steps = 0, dist = 0
      const rn = () => (seed = seed * 16807 % 2147483647) / 2147483647
      const off = k => T.outline(T.PV[k], D.x, D.z, D.h).some(p => T.offRoad(p[0], p[1], 0))
      const starts = [[111, 6.2, 40, 0], [100, 15.3, 140, 0], [-40, 0, -30, 0]]   // 新站大廳、月台、舊站前
      for (let i = 0; i < 27; i++) starts.push([350 + rn() * 1100, 0, -900 + rn() * 1700, rn() * 6.28])
      starts.forEach((s, i) => {
        const k = i % 2 ? 'car' : 'scooter'
        T.PV.pick(T.PV.list[(i >> 1) % T.PV.list.length].id)   // 三款車輪流開
        T.setRide(null, true); T.PV.car.at = T.PV.scooter.at = null; __t.walkTo(...s)
        if (!T.setRide(k) || off(k)) return bad.push(['上車', k, ...s])
        for (let q = 0; q < 450; q++) {   // 每 25 步換一次亂數操作
          if (q % 25 === 0) { const a = rn(), t = rn(); K.forEach((c, j) => { T.keys[c] = [a < .82, a >= .82, t < .38, t > .62, rn() < .4][j] }) }
          const x = D.x, z = D.z; T.drive(1 / 30); steps++; dist += Math.hypot(D.x - x, D.z - z)
          if (off(k)) { bad.push(['離開車道', k, D.x, D.z]); break }
        }
        K.forEach(c => { T.keys[c] = false }); T.setRide(null)
        const p = __t.POS; if (T.offRoad(p[0], p[2], 0) === null) bad.push(['下車在路上', k, ...p])
      })
      return {steps, dist: Math.round(dist), bad}
    })
    out.drive = r
    console.log(`開車：${r.steps} 步、${r.dist} 公尺，違規 ${r.bad.length}`)
    r.bad.forEach(v => fail('開車：' + v.join(' ')))
    if (r.dist < 500) fail('開車：車子幾乎開不動')
    await page.close()
  }

  // ---------- 搭火車：月台等車、紅燈、開門上車、車廂走動、到站下車；車門關著上不去；終點站不會把人載走 ----------
  if (on('train')) {
    const {page} = await openScene(b, {quality: 'mid', width: 320, height: 180})
    const r = await page.evaluate(() => {
      const T = __t.TRAINS, bad = [], say = (n, ok, x = '') => { if (!ok) bad.push(n + ' ' + x) }
      let time = 1e6; const step = (n, on = () => false) => { for (let i = 0; i < n; i++) { time += 1 / 30; T.moveTrains(time); T.walk(1 / 30); T.trainHUD(); if (on()) return true } return false }
      const face = (dx, dz) => Math.atan2(-dx, -dz), K = T.keys, log = []
      for (const [id, dest] of [['太原2', '頭家厝2'], ['頭家厝1', '新烏日1'], ['烏日2', '頭家厝2'], ['松竹2', '頭家厝2'], ['大慶1', '新烏日1'], ['新烏日2', '頭家厝2']]) {
        const p = T.TPF.list.find(q => q.id === id), tr = p.tr, c = tr.cars[2], f = p.f, PY = 15.3 + (p.dy || 0)
        const at = (a, o) => [f.x + f.dx * a - f.dz * o * p.sd, f.z + f.dz * a + f.dx * o * p.sd]
        // 站在第 3 車中門的位置等車，先試著在車門還沒開時走進去
        const a0 = 20.7 * 1.5, [x, z] = at(a0, 3), [x1, z1] = at(a0, 0)
        __t.walkTo(x, PY, z, face(x1 - x, z1 - z)); step(3)
        T.wait(id, 12); step(30); say(id + ' 進站警示燈', p.warn)
        step(30 * 30, () => tr.at === p.st); say(id + ' 停靠', tr.at === p.st)
        K.KeyW = true; step(20); say(id + ' 車門沒開不能上車', !T.TRD.tr); say(id + ' 沒掉到軌道', __t.POS[1] > PY - .3, __t.POS[1])
        say(id + ' 上車', step(150, () => T.TRD.tr === tr)); step(8); K.KeyW = false
        // 開關身邊的車門
        const j = T.btn() && T.btn().j; T.useDoor(); step(70); say(id + ' 關車門', j >= 0 && tr.door[j] < .1, tr.door[j]); T.useDoor(); step(70); say(id + ' 開車門', tr.door[j] > .9, tr.door[j])
        T.TRD.o = 0
        step(30 * 40, () => tr.v > 20); say(id + ' 開車時車門都關著', tr.door.every(d => d < .03)); say(id + ' 人跟著車走', T.TRD.tr === tr)
        // 車廂裡亂走，不能走出車外
        for (let q = 0; q < 24; q++) { K.KeyW = true; __t.look ? __t.look(q * 1.7) : 0; step(20); const c = tr.cars[T.TRD.i], [a, o] = T.carL(c, __t.POS[0], __t.POS[2]); if (Math.abs(o) > 1.12 || Math.abs(a) > 10.5) { say(id + ' 走出車外', false, [a, o]); break } }
        K.KeyW = false; T.TRD.o = 0 // out of the doorway, or the doors stay open for us
        const e = T.TPF.list.find(q => q.id === dest); say(id + ' 到 ' + dest, step(30 * 1700, () => tr.at === e.st))
        step(30 * 60); say(dest + ' 終點站等人下車', tr.at === e.st && T.TRD.tr === tr, tr.u)
        Object.assign(T.TRD, {i: 3, a: T.trDoors(3)[1], o: 0}); const c3 = tr.cars[3], [ox, oz] = T.carP(c3, T.TRD.a, 5 * e.sd); const [ix, iz] = T.carP(c3, T.TRD.a, 0); __t.yaw(face(ox - ix, oz - iz))
        K.KeyW = true; say(dest + ' 下車', step(120, () => !T.TRD.tr)); step(12); K.KeyW = false; step(20); say(dest + ' 站在月台上', Math.abs(__t.POS[1] - 15.3 - (e.dy || 0)) < .1, __t.POS.join())
        step(30 * 20, () => !tr.at); say(dest + ' 開走', !tr.at)
      }
      return bad
    })
    // 坐下：火車每一種座位、車站每一張椅子都要能坐下、看得到、站起來回到原位
    r.push(...await page.evaluate(() => {
      const T = __t.TRAINS, Z = __t.SIT, K = T.keys, bad = [], say = (n, ok, x = '') => { if (!ok) bad.push(n + ' ' + x) }
      let time = 2e6; const step = n => { for (let i = 0; i < n; i++) { time += 1 / 30; T.moveTrains(time); T.walk(1 / 30); T.trainHUD(); Z.hud() } }
      const tr = T.list[0]; let n = 0
      for (const i of [0, 3, 7]) for (const [qi, q] of Z.seats[i === 3 ? 'mid' : 'cab'].entries()) {
        if (!T.RIDER.free(tr, i, qi)) { n++; continue } // 有乘客坐著
        const e = i === 7 ? -1 : 1; tr.t = tr.st[0].go + 35; step(1); const c = tr.cars[i]
        Object.assign(T.TRD, {tr, i, a: q[0] * e, o: Math.sign(q[1] * e) * .24}); step(2)
        const [x, z] = T.carP(c, q[0] * e, q[1] * e); __t.yaw(Math.atan2(__t.POS[0] - x, __t.POS[2] - z)); step(1); Z.down()
        const s = Z.SIT.s; if (!s) { say('火車座位坐不到', false, [i, ...q]); continue }
        step(45); const [a, o] = T.carL(tr.cars[i], Z.cam.position.x, Z.cam.position.z)
        say('坐著時鏡頭跑出車外', Math.abs(o) < 1.3 && Math.abs(a - s.a) < .4, [i, a, o]); n++; Z.up(); step(3); say('站起來沒留在車上', T.TRD.tr === tr)
      }
      // 坐到終點站，車門等人；坐著不能卡住車門
      T.TRD.i = 3; T.TRD.a = 1; T.TRD.o = 1.05; T.TRD.tr = tr; tr.t = tr.st[0].t + 5; step(2); Z.down(); say('門邊座位', !!Z.SIT.s); step(30 * 45); say('坐著時火車照常開走', !tr.at && T.TRD.tr === tr)
      step(30 * 1700); say('終點站等坐著的人', tr.at === tr.st.at(-1) && !!Z.SIT.s && T.TRD.tr === tr); step(2); K.KeyW = true; step(2); K.KeyW = false; say('走動就站起來', !Z.SIT.s)
      let far = 0; for (const q of Z.SITP) {
        const f = [Math.sin(q.yaw), Math.cos(q.yaw)]; __t.walkTo(q.x + f[0] * .7, q.y, q.z + f[1] * .7, q.yaw); Z.hud(); Z.down(); if (!Z.SIT.s) { say('車站椅子坐不到', false, [q.x, q.y, q.z]); continue }
        T.walk(.03); T.walk(.6); const p = Z.cam.position; if (Math.abs(p.y - q.y - q.sh - .79) > .05) far++; Z.up(); say('站起來回到原位', Math.hypot(__t.POS[0] - q.x - f[0] * .7, __t.POS[2] - q.z - f[1] * .7) < .01)
      }
      say('坐著的視線高度不對', !far, far); say('座位數不對', n === 96 && Z.SITP.length > 200, [n, Z.SITP.length]); return [...new Set(bad)].slice(0, 20)
    }))
    out.train = r; console.log(`搭火車：問題 ${r.length}`); r.forEach(v => fail('搭火車：' + v)); await page.close()
  }

  // ---------- 搭捷運：高鐵臺中到北屯總站十八站，月台門和車門一起開、關著擋人、上車、走動、坐下、站車頭、到站下車 ----------
  if (on('metro')) {
    const {page, errors} = await openScene(b, {quality: 'mid', width: 320, height: 180})
    const r = await page.evaluate(() => {
      const T = __t.TRAINS, Z = __t.SIT, bad = [], say = (n, ok, x = '') => { if (!ok) bad.push(n + ' ' + x) }, PH = p => 20.4 + p.dy
      let time = 3e6; const step = (n, on = () => false) => { for (let i = 0; i < n; i++) { time += 1 / 30; T.moveTrains(time); T.walk(1 / 30); T.trainHUD(); Z.hud(); if (on()) return true } return false }
      const face = (dx, dz) => Math.atan2(-dx, -dz), K = T.keys; let seats = 0
const PAIRS = [['捷運高鐵臺中1', '捷運北屯總站1'], ['捷運北屯總站2', '捷運高鐵臺中2'], ['捷運烏日1', '捷運九德1'], ['捷運九德1', '捷運大慶1'], ['捷運九張犁2', '捷運烏日2'], ['捷運烏日2', '捷運高鐵臺中2'], ['捷運大慶1', '捷運南屯1'], ['捷運豐樂公園2', '捷運九張犁2'], ['捷運南屯1', '捷運文心森林公園1'], ['捷運文心森林公園2', '捷運豐樂公園2'], ['捷運水安宮1', '捷運市政府1'], ['捷運市政府2', '捷運水安宮2'], ['捷運文心櫻花1', '捷運文華高中1'], ['捷運文華高中2', '捷運市政府2'], ['捷運文心中清1', '捷運文心崇德1'], ['捷運文心崇德2', '捷運文心中清2'], ['捷運四維國小1', '捷運松竹1'], ['捷運松竹1', '捷運舊社1'], ['捷運舊社2', '捷運松竹2']], END = ['捷運北屯總站1', '捷運高鐵臺中2']
      for (const [id, dest] of PAIRS) {
        const p = T.TPF.list.find(q => q.id === id), tr = p.tr, k = tr.k, f = p.f, sd = p.st.side, PY = PH(p), D = k.doors(0)
        const at = (a, o) => [f.x + f.dx * a - f.dz * o * sd, f.z + f.dz * a + f.dx * o * sd], a0 = k.L / 2 + D[2], [x, z] = at(a0, 3.4), [x1, z1] = at(a0, 0)
        // 沒有車的時候走不進軌道
        __t.walkTo(x, PY, z, face(x1 - x, z1 - z)); T.wait(id, 25); step(60); K.KeyW = true; step(60); K.KeyW = false // 時間跳過去後，先讓前一班車的月台門關好
        say(id + ' 月台門關著要擋人', Math.abs(__t.POS[1] - PY) < .1 && !T.TRD.tr, __t.POS.join()); __t.walkTo(x, PY, z, face(x1 - x, z1 - z))
        say(id + ' 停靠', step(30 * 40, () => tr.at === p.st)); K.KeyW = true; step(15); say(id + ' 門沒開不能上車', !T.TRD.tr)
        say(id + ' 上車', step(200, () => T.TRD.tr === tr), __t.POS.join()); step(12); K.KeyW = false; say(id + ' 月台門打開', p.door() > .9, p.door()); T.TRD.o = 0
        say(id + ' 開車', step(30 * 60, () => tr.v > 15)); say(id + ' 開車時門都關著', tr.door.every(d => d < .03) && p.door() < .03); say(id + ' 人跟著車走', T.TRD.tr === tr)
        for (let q = 0; q < 24; q++) { K.KeyW = true; __t.yaw(q * 1.7); step(20); const c = tr.cars[T.TRD.i], [a, o] = T.carL(c, __t.POS[0], __t.POS[2]); if (Math.abs(o) > 1.35 || Math.abs(a) > k.L / 2 + .2 || Math.abs(__t.POS[1] - k.RY - k.F - (c.y || 0)) > .1) { say(id + ' 走出車外', false, [a, o, __t.POS[1]]); break } }
        K.KeyW = false
        // 每個座位都坐得到，看得到車內
        for (const i of [0, 1]) for (const [qi, q] of k.seats(i).entries()) {
          if (!T.RIDER.free(tr, i, qi)) { seats++; continue } // 有乘客坐著
          const e = i === k.n - 1 ? -1 : 1, c = tr.cars[i]; Object.assign(T.TRD, {tr, i, a: q[0] * e, o: Math.sign(q[1] * e) * .3}); step(1)
          const [x, z] = T.carP(c, q[0] * e, q[1] * e); __t.yaw(Math.atan2(__t.POS[0] - x, __t.POS[2] - z)); step(1); Z.down(); if (!Z.SIT.s) { say('捷運座位坐不到', false, [i, ...q]); continue }
          T.walk(.6); const [a, o] = T.carL(tr.cars[i], Z.cam.position.x, Z.cam.position.z); say('坐著時鏡頭跑出車外', Math.abs(o) < 1.45, [i, a, o]); seats++; Z.up(); step(1); say('站起來沒留在車上', T.TRD.tr === tr)
        }
        // 站到車頭
        Object.assign(T.TRD, {tr, i: 0, a: 6, o: 0}); step(1); { const c = tr.cars[0]; __t.yaw(face(c.dx, c.dz)) } K.KeyW = true; step(90); K.KeyW = false; say(id + ' 走得到車頭窗前', T.TRD.i === 0 && T.TRD.a > 8.5, T.TRD.a)
        const e = T.TPF.list.find(q => q.id === dest); say(id + ' 到 ' + dest, step(30 * 1900, () => tr.at === e.st)); step(END.includes(dest) ? 30 * 50 : 45); say(dest + ' 等人下車', tr.at === e.st && T.TRD.tr === tr, tr.u)
        Object.assign(T.TRD, {i: 1, a: T.trDoors(1, tr) ? tr.k.doors(1)[1] : 0, o: 0}); step(1); const c1 = tr.cars[1], es = e.st.side, [ox, oz] = T.carP(c1, T.TRD.a, 5 * es), [ix, iz] = T.carP(c1, T.TRD.a, 0); __t.yaw(face(ox - ix, oz - iz))
        K.KeyW = true; say(dest + ' 下車', step(150, () => !T.TRD.tr)); step(20); K.KeyW = false; step(10); say(dest + ' 站在月台上', Math.abs(__t.POS[1] - PH(e)) < .1, __t.POS.join())
        say(dest + ' 開走', step(30 * 30, () => !tr.at)); step(60); say(dest + ' 開走後月台門關上', e.door() < .03, e.door())
      }
      say('座位數不對', seats === 2 * PAIRS.length * T.list.at(-1).k.seats(0).length && seats > 100, seats); return [...new Set(bad)].slice(0, 20)
    })
    r.push(...errors); out.metro = r; console.log(`搭捷運：問題 ${r.length}`); r.forEach(v => fail('搭捷運：' + v)); await page.close()
  }

  // ---------- 東區、中區街道設施：紅綠燈照實際位置、路全線有路燈、桿子不站在車道上 ----------
  if (on('street')) {
    const {page} = await openScene(b, {width: 800, height: 450})
    const r = await page.evaluate(() => {
      const T = __t.STREET, E = p => T.kitArea(p[0], p[1]) && !T.inHand(p[0], p[1]), onAsph = p => T.roadsAt(p[0], p[1]) || T.onGap(p[0], p[1])
      const J = T.SIGJ.filter(j => T.kitArea(...j.p)), near = (L, p, d) => L.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < d)
      return {signals: J.length, dark: J.filter(j => !near(T.SIGH.map(h => h.j.p), j.p, 32)).map(j => j.p),
        poles: [...T.SIGH.map(h => h.pole), ...__signs.STK, ...__stops.stops, ...__stops.shelters, ...__stops.hydrants, ...T.LAMPS.filter(l => l[3] && l[3] < 1)].filter(p => E(p) && onAsph(p)).map(p => p.slice(0, 2)),
        unlit: T.RD.filter(q => T.MAJOR.has(q.t) || ['residential', 'unclassified'].includes(q.t)).flatMap(q => q.p).filter(p => E(p) && !near(T.LAMPS, p, 40)), signs: __signs.used, stops: __stops.stops.length, hydrants: __stops.hydrants.length}
    })
    out.street = r
    console.log(`街道設施：東區、中區紅綠燈路口 ${r.signals}、公車站 ${r.stops}、消防栓 ${r.hydrants}、沒有燈的 ${r.dark.length}、站在車道上的桿子 ${r.poles.length}、附近沒路燈的路段點 ${r.unlit.length}`)
    if (r.signals < 230 || r.stops < 40 || r.hydrants < 300) fail(`街道設施：紅綠燈路口 ${r.signals}、公車站 ${r.stops}、消防栓 ${r.hydrants}，比應有的少（檢查 src/kit/areas.js，用 scripts/kit_signals.py 重做）`)
    r.dark.forEach(p => fail(`街道設施：${p.join(',')} 有號誌但沒有燈桿`))
    r.poles.forEach(p => fail(`街道設施：${p.join(',')} 的桿子站在車道上`))
    if (r.unlit.length > 5) fail(`街道設施：${r.unlit.length} 個路段點 40 m 內沒有路燈`)
    await page.close()
  }

  // ---------- 停著的車：路上的要順著車道、停在路邊，不可橫在路中、卡進房子或疊在一起 ----------
  if (on('parked')) {
    const {page} = await openScene(b, {quality: 'mid', width: 800, height: 450, wait: 500})
    const r = await page.evaluate(() => {
      const T = __t.STREET, inP = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c }
      const seg = new Map(), bl = new Map(), cars = new Map(), k = (x, z, s) => Math.floor(x / s) * 8192 + Math.floor(z / s), put = (M, q, v) => (M.get(q) || M.set(q, []).get(q)).push(v)
      for (const r of T.RD) if (T.CARROAD.has(r.t)) for (let i = 1; i < r.p.length; i++) { const a = r.p[i - 1], c = r.p[i], L = Math.hypot(c[0] - a[0], c[1] - a[1]); for (let s = 0; s <= L; s += 15) put(seg, k(a[0] + (c[0] - a[0]) * s / L, a[1] + (c[1] - a[1]) * s / L, 30), [a, c, r]) }
      for (const B of T.BLD) for (let i = Math.floor(B.bb[0] / 30); i <= Math.floor(B.bb[1] / 30); i++) for (let j = Math.floor(B.bb[2] / 30); j <= Math.floor(B.bb[3] / 30); j++) put(bl, i * 8192 + j, B)
      const out = {n: 0, across: [], wall: [], stacked: []}
      for (const [x, z, h, t] of T.PCAR) {
        if (t === 'taxi') continue; out.n++
        const s = Math.sin(h), c = Math.cos(h), pts = [-1.8, 0, 1.8].map(d => [x + s * d, z + c * d]); let best = null
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [a, q, r] of seg.get(k(x + i * 30, z + j * 30, 30)) || []) { const dx = q[0] - a[0], dz = q[1] - a[1], L = Math.hypot(dx, dz) || 1, u = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L / L)), d = Math.hypot(x - a[0] - dx * u, z - a[1] - dz * u) - r.w / 2; if (!best || d < best[0]) best = [d, Math.abs(dx * s + dz * c) / L, r.n] }
        const at = [x, z].map(v => +v.toFixed(1))
        if (best && best[0] < 0 && (best[1] < .96 || best[0] < -2.4)) out.across.push([...at, best[2]])
        if (pts.some(p => (bl.get(k(...p, 30)) || []).some(B => inP(...p, B.poly)))) out.wall.push(at)
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of cars.get(k(x + i * 6, z + j * 6, 6)) || []) if (pts.some(p => o.some(q => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1.4))) out.stacked.push(at)
        put(cars, k(x, z, 6), pts)
      }
      return out
    })
    out.parked = {n: r.n, across: r.across.length, wall: r.wall.length, stacked: r.stacked.length}
    console.log(`停著的車 ${r.n} 台：橫在路上 ${r.across.length}、卡進房子 ${r.wall.length}、疊在一起 ${r.stacked.length}`)
    for (const [k, t] of [['across', '橫在路上或離路邊太遠'], ['wall', '卡進房子'], ['stacked', '和別台疊在一起']]) if (r[k].length) fail(`停著的車：${r[k].length} 台${t}，例如 ${r[k].slice(0, 4).map(p => p.join(',')).join('｜')}`)
    if (r.n < 1500) fail(`停著的車只有 ${r.n} 台`)
    await page.close()
  }

  // ---------- 3. 走路測試：樓梯、手扶梯、天橋 ----------
  if (on('walk')) {
    const cases = JSON.parse(fs.readFileSync(path.join(ROOT, 'tests/walk_cases.json'), 'utf8'))
    const {page} = await openScene(b, {width: 800, height: 450})
    out.walk = []
    for (const c of cases) {
      const tr = await page.evaluate(([s, n]) => { __t.walkTo(...s); return __t.sim(n) }, [c.start, c.frames])
      const end = tr[tr.length - 1], y = end[1]
      const moved = Math.hypot(end[0] - c.start[0], end[2] - c.start[2])
      let ok = true, why = ''
      if (c.yMin != null && y < c.yMin) { ok = false; why = `終點高度 ${y} < ${c.yMin}` }
      if (c.yMax != null && y > c.yMax) { ok = false; why = `終點高度 ${y} > ${c.yMax}` }
      if (c.minMove != null && moved < c.minMove) { ok = false; why += ` 只走了 ${moved.toFixed(1)}m（被擋住？）` }
      if (c.maxMove != null && moved > c.maxMove) { ok = false; why += ` 走了 ${moved.toFixed(1)}m（應該被擋住）` }
      out.walk.push({name: c.name, ok, end, moved: +moved.toFixed(1), owner: c.owner, trace: tr})
      console.log(`${ok ? '✓' : '✗'} 走路：${c.name}｜終點 ${end.join(',')}｜移動 ${moved.toFixed(1)}m`)
      if (!ok) (c.known ? warn : fail)(`走路「${c.name}」失敗：${why}${c.known ? '（已知問題，見 issues.md）' : ''}`)
    }
    await page.close()
  }

  // ---------- 4. 破圖偵測：每個比對鏡頭原位＋往前 3 公分各拍一張 ----------
  if (on('zfight')) {
    const {page} = await openScene(b, {width: 1280, height: 720})
    await hideUI(page); await setTime(page, 'day')
    out.zfight = []
    for (const [name, pos, look] of readCameras()) {
      const dir = look.map((v, i) => v - pos[i]), L = Math.hypot(...dir), p2 = pos.map((v, i) => v + dir[i] / L * .03)
      const a = `${TMP}/${slug(name)}_a.png`, c = `${TMP}/${slug(name)}_b.png`, o = `${TMP}/${slug(name)}_zf.jpg`
      await view(page, pos, look, 1500); await page.screenshot({path: a})
      await view(page, p2, look, 300); await page.screenshot({path: c})
      const r = JSON.parse(execFileSync('python3', ['-I', path.join(ROOT, 'scripts/qa/zfight.py'), a, c, o]).toString())
      out.zfight.push({name, blocks: r.blocks, score: r.score, overlay: o})
      console.log(`${r.score > BUD.zfightScore ? '!' : '✓'} 破圖：${name}｜可疑格 ${r.blocks}（${(r.score * 100).toFixed(2)}%）`)
      if (r.score > BUD.zfightScore) warn(`破圖疑似：${name} 可疑格 ${r.blocks}，標示圖 ${o}`)
    }
    await page.close()
  }
} finally { await b.close() }

out.fails = fails; out.warns = warns
const dir = path.join(ROOT, 'docs/quality/checks'); fs.mkdirSync(dir, {recursive: true})
const file = path.join(dir, 'latest.json')
let prev = {}; try { prev = JSON.parse(fs.readFileSync(file, 'utf8')) } catch (e) {}
fs.writeFileSync(file, JSON.stringify({...prev, ...out, walk: out.walk?.map(({trace, ...r}) => r) ?? prev.walk}, null, 1))
if (fails.length) { console.log(`\n失敗 ${fails.length} 項：\n- ` + fails.join('\n- ')); process.exitCode = 1 }
else console.log(`\nok${warns.length ? `（警告 ${warns.length} 項）` : ''}`)
