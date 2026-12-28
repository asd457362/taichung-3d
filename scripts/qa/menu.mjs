// 主選單流程測試＋截圖：node scripts/qa/menu.mjs phone 390 844 1（或 desk 1440 900 0；pre 844 390 1＝載入中先選區、換畫質後回到原地）
import {launch} from './lib.mjs'
const [who,w,h,touch]=process.argv.slice(2);const b=await launch(),c=await b.newContext({viewport:{width:+w,height:+h},hasTouch:!!+touch,isMobile:!!+touch}),p=await c.newPage(),er=[];p.on('pageerror',e=>er.push(String(e)));p.on('console',m=>{if(/error|warning/.test(m.type())&&!/GPU stall|GL Driver/.test(m.text()))er.push(m.text().slice(0,150))})
await p.addInitScript(()=>localStorage.setItem('tc3dQ','low'))
const S=n=>p.screenshot({path:`/tmp/shots/u_${who}_${n}.png`}),st=()=>p.evaluate(()=>[document.getElementById('menu').hidden,document.getElementById('step').textContent,document.getElementById('next').textContent,document.getElementById('card').hidden].join('|'))
await p.goto('http://localhost:3000/?area=all',{waitUntil:'domcontentloaded'});
if(who==='pre'){await p.click('.zone[data-d=west]');await S('picked');await p.waitForFunction(()=>window.__t&&document.getElementById('menu').hidden,null,{timeout:90000});console.log('picked while loading →',await st())
 await p.evaluate(()=>__t.walkTo(-1857,0,-1324,-.3));await Promise.all([p.waitForNavigation(),p.evaluate(()=>document.getElementById('bQ').click())]);await p.waitForFunction(()=>window.__t&&document.getElementById('menu').hidden,null,{timeout:90000});console.log('after quality reload →',JSON.stringify(await p.evaluate(()=>[__t.POS,document.getElementById('bWalk').className])))}
else{await p.waitForFunction(()=>window.__t,null,{timeout:90000});await p.waitForTimeout(700);await S('menu');await p.click('.zone[data-d=central]');await p.waitForFunction(()=>document.getElementById('menu').hidden,null,{timeout:30000});await p.waitForTimeout(3500);await S('tour');console.log(await st())
 for(let i=0;i<10;i++)await p.click('#next');console.log('last',await st());await p.click('#next');console.log('menu again',await st());await p.waitForTimeout(400);await S('again');
 await p.keyboard.press('Escape');console.log('esc',await st());await p.click('#bWalk');await p.waitForTimeout(1500);await S('walk');await p.click('#bMenu');await p.keyboard.press('KeyF');await p.click('#mback');console.log('back',await st())}
console.log(who,'errors',er);await b.close()
