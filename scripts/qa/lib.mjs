// QA 共用工具：開瀏覽器、設定畫質與時段、隱藏 UI、截圖、量測。
// 其他 QA 腳本都從這裡 import，避免每支腳本各寫一份 launch 參數。
import {chromium} from 'playwright'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
export const URL = process.env.URL || 'http://localhost:3000'
export const CHROME = process.env.CHROME || '/usr/bin/google-chrome'
const ARGS = ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--enable-precise-memory-info']

export async function launch() {
  return chromium.launch({executablePath: CHROME, args: ARGS})
}

// 開一頁並等場景載好。quality: 'high'|'mid'|'low'|null（預設 high；null＝不指定，走自動選畫質）
export async function openScene(browser, {quality = 'high', width = 1280, height = 720, wait = 7000} = {}) {
  const page = await browser.newPage({viewport: {width, height}})
  const errors = []
  page.on('pageerror', e => errors.push(String(e)))
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push('console: ' + m.text()) })
  page.on('response', r => { if (r.status() >= 400) errors.push(`HTTP ${r.status()}: ${r.url().replace(URL, '')}`) })
  if (quality) await page.addInitScript(q => { try { localStorage.setItem('tc3dQ', q); localStorage.setItem('tc3dStep', '0!') } catch (e) {} }, quality)
  const t0 = Date.now()
  await page.goto(URL + '/?area=all') // 測試看整座城市；一般玩家一次只蓋一塊
  await page.waitForFunction(() => !document.getElementById('load') && window.__t, null, {timeout: 120000})
  const loadMs = Date.now() - t0
  await page.evaluate(() => __t.setMode('fly')) // 關掉主選單，不然畫面不會更新
  await page.waitForTimeout(wait)
  return {page, errors, loadMs}
}

// 時段：'day'|'dusk'|'night'。以按鈕循環切換，按鈕文字就是目前時段。
const LAB = {day: '白天', dusk: '黃昏', night: '夜晚'}
export async function setTime(page, t) {
  await page.evaluate(lab => {
    const b = document.getElementById('bNight')
    for (let i = 0; i < 4 && b.textContent !== lab; i++) b.click()
    return b.textContent
  }, LAB[t]).then(got => { if (got !== LAB[t]) throw new Error(`切換時段失敗：想要 ${LAB[t]}，按鈕顯示 ${got}`) })
  await page.waitForTimeout(800)
  if (t === 'day') await page.waitForFunction(() => window.__BAKE, null, {timeout: 20000}).catch(() => {})
}

export async function hideUI(page) {
  await page.addStyleTag({content: '#bar,#card,#help,#gbar,#mini,#stick,#note{display:none!important}'})
}

export async function view(page, pos, look, settle = 1800) {
  await page.evaluate(([p, l]) => __t.view(p, l), [pos, look])
  await page.waitForTimeout(settle)
}

// 渲染統計：draw call、三角形、幾何／貼圖數、JS heap。
// 後製（EffectComposer）每個 pass 都會歸零 info，所以關掉 autoReset 自己歸零。
// rAF 依註冊順序執行，我們的 callback 排在場景 loop 之後：第一個 rAF 歸零，第二個 rAF 讀，剛好是一整幀（含後製 pass）。
export async function stats(page) {
  return page.evaluate(() => new Promise(res => {
    const R = __t.R, i = R.info
    requestAnimationFrame(() => {
      i.autoReset = false; i.reset()
      requestAnimationFrame(() => {
        const m = performance.memory || {}
        const out = {calls: i.render.calls, tris: i.render.triangles, geos: i.memory.geometries, texs: i.memory.textures,
          heapMB: m.usedJSHeapSize ? +(m.usedJSHeapSize / 1048576).toFixed(1) : null}
        i.autoReset = true; res(out)
      })
    })
  }))
}

// 量 FPS：讓頁面自己的 render loop 跑 ms 毫秒，算 rAF 次數。
export async function fps(page, ms = 3000) {
  return page.evaluate(ms => new Promise(res => {
    let n = 0; const t0 = performance.now()
    const f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else res(+(n * 1000 / (performance.now() - t0)).toFixed(1)) }
    requestAnimationFrame(f)
  }), ms)
}

export function readCameras() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/quality/cameras.json'), 'utf8'))
}

export const slug = s => s.replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_|_$/g, '')
