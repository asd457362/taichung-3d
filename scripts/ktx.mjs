// 把貼圖壓成顯示卡能直接用的格式（KTX2）：在顯示卡裡只佔原本的四分之一。
//   node scripts/ktx.mjs            只壓新的和改過的圖（需要 python3 和 Pillow，2048 的圖一張約 20 秒）
//   node scripts/ktx.mjs tex/a.jpg  只壓指定的圖
// 結果放在 public/ktx/，public/ktx/list.json 記下每張原圖的指紋。原圖要留著：
// 沒跑這支腳本、或原圖改過還沒重壓時，vite.config.js 會看出指紋不同，遊戲就照舊讀原圖（src/core/setup.js 的 KTX）。
// 不放進來的：天空（漸層會出現色塊）、大廳光影圖（三個顏色各存一種光）、kit_paver_h（高度圖）、寬高不是 4 的倍數的圖、很小的圖、車站模型 ns_facades.glb 用的圖。
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import crypto from 'node:crypto'
import {execFileSync, execFile} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const ME = fileURLToPath(import.meta.url), PUB = path.resolve(path.dirname(ME), '../public'), LIST = path.join(PUB, 'ktx/list.json')
// 有 _h 小圖的（scripts/load_pack.py），手機讀小圖的壓縮檔
const HALVES = 'ph/asphalt_02_c ph/white_plaster_02_c ph/roof_slates_02_c ph/red_brick_c ph/large_grey_tiles_c tc_pave_n zone_win zone_tile_n zone_mosaic_n'
const FILES = `ph/asphalt_02_c ph/asphalt_02_n ph/asphalt_02_r ph/ganges_river_pebbles_c ph/large_grey_tiles_c ph/large_grey_tiles_n ph/large_grey_tiles_r ph/red_brick_c ph/red_brick_n ph/red_brick_r
 ph/roof_slates_02_c ph/roof_slates_02_n ph/roof_slates_02_r ph/stone_wall_c ph/white_plaster_02_c ph/white_plaster_02_n ph/white_plaster_02_r
 fac_c fac_e fac_n fac_r fac_c_s fac_e_s fac_n_s fac_r_s shop_c shop_e shop_n shop_r office_c office_e office_n office_r roof_c roof_n roof_r
 kit_curb_c kit_curb_n kit_grass_c kit_lot_c kit_paver_c ns_ceiling ns_concrete ns_concrete_n ns_metal ns_metal_n
 tc_pave_c tc_pave_n tc_pave_r tc_roof_c tc_roof_n tc_roof_r zone_front zone_front_e zone_win zone_win_e
 zone_tile_c zone_tile_n zone_tile_r zone_mosaic_c zone_mosaic_n zone_mosaic_r zone_paint_c zone_paint_n zone_paint_r zone_metal_c zone_metal_n zone_metal_r
 ${HALVES.split(' ').map(n => n + '_h').join(' ')}`.split(/\s+/).map(n => ['jpg', 'webp', 'png'].map(e => `tex/${n}.${e}`).find(f => fs.existsSync(path.join(PUB, f))) || n).concat('models/people.webp')
// 壓縮量大的格式會讓顏色偏掉的圖，改用較大、較準的格式
const FINE = new Set(['tex/zone_metal_n.jpg', 'tex/zone_tile_n.jpg', 'tex/zone_mosaic_n.jpg', 'tex/shop_n.jpg'])

export const out = f => 'ktx/' + f.replace(/\.\w+$/, '.ktx2')
export const print = f => crypto.createHash('sha1').update(fs.readFileSync(path.join(PUB, f))).digest('hex').slice(0, 12)

async function encode(f) {
  const {encodeToKTX2} = await import('ktx2-encoder')
  const n = path.basename(f), color = !/_(n|r)(_[sh])?\.\w+$/.test(n), fine = FINE.has(f)
  // 壓縮貼圖不能在上傳時翻面，所以先翻好；人物的貼圖本來就不翻（kit/people.js）
  const imageDecoder = async () => { const o = execFileSync('python3', ['-c', `import sys
from PIL import Image,ImageOps
i=Image.open(sys.argv[1]).convert('RGBA');i=ImageOps.flip(i) if sys.argv[2]=='1' else i
sys.stdout.buffer.write(i.width.to_bytes(4,'little')+i.height.to_bytes(4,'little')+i.tobytes())`, path.join(PUB, f), f.startsWith('models/') ? '0' : '1'], {maxBuffer: 1e9}); return {width: o.readUInt32LE(0), height: o.readUInt32LE(4), data: new Uint8Array(o.subarray(8))} }
  const log = console.log; console.log = () => {}
  const r = await encodeToKTX2(new Uint8Array([0]), {imageDecoder, isUASTC: fine, generateMipmap: true, isPerceptual: color, isNormalMap: /_n(_[sh])?\.\w+$/.test(n), isSetKTX2SRGBTransferFunc: color, qualityLevel: 255, compressionLevel: 2, needSupercompression: fine, enableRDO: fine, rdoQualityLevel: 1.5})
  console.log = log
  const p = path.join(PUB, out(f)); fs.mkdirSync(path.dirname(p), {recursive: true}); fs.writeFileSync(p, r)
}

if (process.argv[1] === ME) {
  if (process.argv[2] === '--one') await encode(process.argv[3])
  else {
    const list = fs.existsSync(LIST) ? JSON.parse(fs.readFileSync(LIST, 'utf8')) : {}, want = process.argv.slice(2)
    const todo = want.length ? want : FILES.filter(f => list[f] !== print(f) || !fs.existsSync(path.join(PUB, out(f)))), size = f => fs.statSync(path.join(PUB, f)).size >> 10
    const save = () => fs.writeFileSync(LIST, JSON.stringify(Object.fromEntries(Object.entries(list).sort()), null, 1) + '\n')
    fs.mkdirSync(path.dirname(LIST), {recursive: true})
    await Promise.all(Array.from({length: Math.max(1, Math.min(4, os.cpus().length))}, async () => {
      for (let f; f = todo.shift();) {
        await new Promise((ok, no) => execFile(process.execPath, [ME, '--one', f], {maxBuffer: 1e8}, e => e ? no(e) : ok()))
        list[f] = print(f); save(); console.log(`${f} ${size(f)}K -> ${size(out(f))}K`)
      }
    }))
  }
}
