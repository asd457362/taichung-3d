import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:1280,height:720}});const errs=[];p.on('pageerror',e=>errs.push(String(e)))
await p.goto((process.env.URL||'http://localhost:3000').replace(/\/$/,'')+'/?area=all');await p.waitForFunction(()=>window.__t,null,{timeout:120000});await p.evaluate(()=>__t.setMode('fly'))/* closes the menu */;await p.waitForTimeout(3000)
const tag=process.argv[2],V=JSON.parse(process.argv[3])
await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.id==='bNight');for(let i=0;i<3&&b.textContent!=='白天';i++)b.click()});await p.waitForTimeout(800);await p.waitForFunction(()=>window.__BAKE,null,{timeout:20000}).catch(()=>{})
for(const [n,c,l] of V){await p.evaluate(([c,l])=>__t.view(c,l),[c,l]);await p.waitForTimeout(1800);await p.screenshot({path:`/tmp/shots/${tag}_${n}.jpg`,type:'jpeg',quality:75})}
console.log('errs',errs,await p.evaluate(()=>document.getElementById('bNight').textContent));await b.close()
