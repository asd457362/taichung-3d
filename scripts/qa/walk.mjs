import {chromium} from 'playwright'
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const p=await b.newPage({viewport:{width:800,height:450}});const errs=[];p.on('pageerror',e=>errs.push(String(e)))
await p.goto('http://localhost:3000/?area=all');await p.waitForFunction(()=>window.__t,null,{timeout:120000});await p.evaluate(()=>__t.setMode('fly'))/* closes the menu */;await p.waitForTimeout(3000)
for(const [name,start,n] of JSON.parse(process.argv[2])){const tr=await p.evaluate(([s,n])=>{__t.walkTo(...s);return __t.sim(n)},[start,n]);console.log(name,'|',tr.map(v=>v.join(',')).join('  '))}
console.log('errs',errs);await b.close()
