import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({...(process.env.CHROMIUM_PATH ? {executablePath:process.env.CHROMIUM_PATH} : {}),headless:true,args:['--no-sandbox']});
const page=await browser.newPage();
const errors=[];page.on('pageerror',e=>errors.push(e.message));
const base=process.env.TEST_BASE_URL || 'http://localhost:5173';
for(const viewport of [{width:1440,height:1000},{width:390,height:844}]){
 await page.setViewportSize(viewport);
 for(const path of ['/', '/explore', '/phones/1', '/compare?ids=1,517','/dashboard','/docs','/ai-chat']){
  await page.goto(base+path);await page.waitForLoadState('networkidle');
  assert(await page.locator('main').count(),`Missing main: ${path}`);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`Overflow: ${path} at ${viewport.width}`);
  assert.equal(await page.getByText('Failed to load smartphones',{exact:true}).count(),0);
  console.log('PASS',viewport.width,path);
 }
}
await page.goto(base+'/');await page.getByRole('button',{name:'Open AI assistant'}).click();await page.getByRole('button',{name:'Close AI assistant'}).click();
assert.equal(await page.locator('dialog').evaluate(d=>d.open),false);
await page.goto(base+'/explore');await page.waitForSelector('.phone-card');
let searches=0;const watch=request=>{if(request.url().includes('/api/phones/find?'))searches++};page.on('request',watch);
await page.getByRole('textbox',{name:'Search smartphones'}).fill('iph');
await page.waitForTimeout(300);assert.equal(searches,0,'Typing must not submit a search');
await page.getByRole('button',{name:'Search',exact:true}).click();await page.waitForLoadState('networkidle');assert.equal(searches,1);assert(await page.locator('.phone-card').count()>1);page.off('request',watch);

const favorite=page.locator('button.favorite').first(), label=await favorite.getAttribute('aria-label');
await favorite.click();assert.equal(await favorite.getAttribute('aria-pressed'),'true');await page.reload();
assert.equal(await page.getByRole('button',{name:label,exact:true}).getAttribute('aria-pressed'),'true');
await page.goto(base+'/dashboard');assert(await page.locator('.phone-card').count());
await page.setViewportSize({width:1440,height:1000});await page.goto(base+'/');await page.waitForLoadState('networkidle');await page.screenshot({path:'/tmp/cellsense-home.png',fullPage:true});
assert.deepEqual(errors,[]);await browser.close();console.log('PASS: modal, favorite persistence, dashboard and no uncaught browser errors');
