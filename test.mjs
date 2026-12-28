// 自動測試：npm run build && npm run preview -- --port 3000，再執行 npm test
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const exe=process.env.CHROME||'/usr/bin/google-chrome'
const browser=await chromium.launch({executablePath:exe,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}}),errs=[]
 p.setDefaultTimeout(120000) // swiftshader 截圖常超過 30 秒（見 docs/requests.md B→C）
 p.on('pageerror',e=>errs.push(String(e)))
 // 軟體算圖會自動選 low，這裡固定測最重的 high
 await p.addInitScript(()=>{localStorage.setItem('tc3dQ','high');localStorage.setItem('tc3dTier','0!')})
 await p.goto('http://localhost:3000/?area=all');await p.waitForFunction(()=>window.__t);await p.screenshot({path:'/tmp/menu.png'});await p.click('.zone[data-d=central]');await p.waitForFunction(()=>document.getElementById('menu').hidden&&document.getElementById('step').textContent.startsWith('中區 1 /'));await p.evaluate(()=>__t.setMode('fly'));await p.waitForTimeout(6000)// 先等場景載完，再等 6 秒
 await p.screenshot({path:'/tmp/fly.png'})
 for(const[n,js]of[['tour','__t.tour(0)'],['walk','__t.walk(2)'],['night','__t.night(true)']]){await p.evaluate(js);await p.waitForTimeout(3500);await p.screenshot({path:`/tmp/${n}.png`})}
 assert.deepEqual(errs,[])
 console.log('ok')
}finally{await browser.close()}
