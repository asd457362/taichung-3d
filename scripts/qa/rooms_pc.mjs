// 電腦分塊載入：滑鼠鎖定走出一塊接到下一塊，再從選單換區。node scripts/qa/rooms_pc.mjs
import {launch, URL} from './lib.mjs'
const b = await launch(), c = await b.newContext({viewport: {width: 900, height: 520}}), p = await c.newPage(), er = [], bad = []
p.on('pageerror', e => er.push(String(e)))
await p.addInitScript(() => { localStorage.setItem('tc3dQ', 'low'); localStorage.setItem('tc3dLast', 'central'); localStorage.setItem('tc3dBgT', '40') })
const say = (n, ok, x) => { console.log(ok ? '✓' : '✗', n, x === undefined ? '' : JSON.stringify(x)); if (!ok) bad.push(n) }
const until = (f, a) => p.waitForFunction(f, a, {timeout: 300000, polling: 300})
const doc = f => p.evaluate(f)
await p.goto(URL); await until(() => ROOMS.live.contentDocument?.querySelector('.zone')); await p.frames()[1].click('.zone[data-d=central]', {timeout: 60000})
await until(() => window.__t && !ROOMS.wait && ROOMS.live.contentDocument.getElementById('menu').hidden)
say('進到中區', await doc(() => ROOMS.live.contentDocument.getElementById('step').textContent.startsWith('中區 1')))
await doc(() => { __t.walkTo(150, 0, -640, 2.2) }); await p.mouse.click(450, 260); await p.waitForTimeout(800)
const yaw = () => doc(() => ROOMS.live.contentWindow.__room.at().yaw)
say('點畫面後滑鼠鎖定', await doc(() => !!document.pointerLockElement))
const y0 = await yaw(); await p.mouse.move(560, 260); await p.waitForTimeout(300); say('滑鼠轉視角', Math.abs(await yaw() - y0) > .05, [y0, await yaw()])
await doc(() => { window.__first = ROOMS.live; __t.shift(0, 460) }); await p.keyboard.down('KeyW')
await until(() => ROOMS.next && ROOMS.next.ready); await doc(() => __t.shift(0, ROOMS.next.c[1] - 60 - __t.POS[2])) // 省掉中間那段路
await until(() => ROOMS.live !== window.__first && window.__t); await p.waitForTimeout(3000); await doc(() => __t.walkTo(189, .2, 66, 0)); await p.waitForTimeout(500)
const a = await doc(() => __t.POS); await p.waitForTimeout(1500); const d = await doc(() => __t.POS); await p.keyboard.up('KeyW'); await p.waitForTimeout(700); const e = await doc(() => __t.POS); await p.waitForTimeout(1500); const f = await doc(() => __t.POS)
say('接到下一塊後繼續走', Math.hypot(a[0] - d[0], a[2] - d[2]) > .5, [a, d]); say('放開按鍵會停', Math.hypot(e[0] - f[0], e[2] - f[2]) < .3, [e, f])
say('滑鼠還鎖著', await doc(() => !!document.pointerLockElement)); const y1 = await yaw(); await p.mouse.move(700, 260); await p.waitForTimeout(300); say('換塊後滑鼠還能轉', Math.abs(await yaw() - y1) > .05)
await until(() => !document.contains(window.__first)); say('舊的那塊丟掉了', true)
// 從選單換到東區
await doc(() => { window.__first = ROOMS.live; const w = ROOMS.live.contentWindow; w.document.getElementById('bMenu').click(); w.__go('east') })
await until(() => ROOMS.live !== window.__first && window.__t && ROOMS.live.contentDocument.getElementById('menu').hidden); say('選單換到東區', /^東區/.test(await doc(() => ROOMS.live.contentDocument.getElementById('step').textContent)))
say('鍵盤有跟過來', await doc(() => document.activeElement === ROOMS.live))
if (er.length) bad.push(...er.slice(0, 3)); await b.close(); console.log(bad.length ? '失敗：' + bad.join(' | ') : 'ok'); process.exit(bad.length ? 1 : 0)
