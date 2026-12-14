import assert from "node:assert/strict"
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader']})
try{
let p=await browser.newPage({viewport:{width:1280,height:800}})
p.on('pageerror',e=>console.error(e));p.on('console',e=>console.log(e.text().slice(0,300)))
await p.goto('http://localhost:3000')
await p.waitForTimeout(1300)
await p.screenshot({path:'/tmp/home.png'})
assert.equal(await p.innerText("#title"),"舊臺中車站")
const first=await p.locator(".pin span").first().textContent()
await p.keyboard.down("w");await p.waitForFunction(first=>document.querySelector(".pin span").textContent!==first,first,{timeout:15000});await p.keyboard.up("w")
assert.notEqual(await p.locator(".pin span").first().textContent(),first)
await p.click('#maps',{timeout:4000})
await p.locator('main button').nth(1).click()
await p.waitForTimeout(400)
await p.screenshot({path:'/tmp/new.png'})
assert.equal(await p.innerText("#title"),"新臺中車站")
await p.keyboard.press("e");assert.equal(await p.innerText("h2"),"新臺中車站");await p.click("#next");await p.waitForTimeout(600);assert.equal(await p.innerText("#title"),"舊站鐵道")
await p.keyboard.press('r')
await p.setViewportSize({width:390,height:844})
await p.screenshot({path:'/tmp/mobile.png'})
}finally{await browser.close()}
