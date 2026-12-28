import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:640,height:360}});await p.goto('http://localhost:3000/?area=all');await p.waitForFunction(()=>window.__t,null,{timeout:120000});await p.evaluate(()=>__t.setMode('fly'))/* closes the menu */;await p.waitForTimeout(3000)
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.id==='bNight');for(let i=0;i<3&&b.textContent!=='白天';i++)b.click()})
await p.waitForTimeout(1500)
console.log(await p.evaluate(process.argv[2]));await b.close()
