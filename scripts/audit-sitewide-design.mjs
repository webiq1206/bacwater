import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
const origin=process.env.AUDIT_ORIGIN;
assert.equal(origin,'http://127.0.0.1:3000','Use the disposable test site.');
const out='audit-evidence/sitewide-design';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch();const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
const external=[],errors=[],results=[];
await c.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();external.push(r.request().url());return r.abort();});
await c.addCookies([{name:'bacwater_age_ok',value:'1',url:origin}]);
const p=await c.newPage();p.on('pageerror',e=>errors.push(String(e)));
async function check(name,fn){try{await fn();results.push({name,status:'passed'});}catch(e){results.push({name,status:'failed',error:String(e)});throw e;}}
const expected=['amino-h2o','glp-1','glp-2','glp-3','bpc-157','ghk-cu','tb-500'];
const productNames=JSON.parse(await fs.readFile(new URL('./fixtures/partner-product-names.json',import.meta.url),'utf8'));
const productUrl=id=>`https://www.aminoclub.com/us/products/${id}?utm_source=affiliate_marketing&code=WEBIQ`;
try{
 await check('Homepage presents the calculator before supplier browsing',async()=>{await p.goto(origin);await expect(p.locator('#quick-calculator').getByRole('button',{name:'Open hero calculator full screen',exact:true})).toBeVisible();const pos=await p.evaluate(()=>document.querySelector('#quick-calculator').compareDocumentPosition(document.querySelector('[data-supplier-shelf]')));assert.ok(pos&4);await p.locator('#quick-calculator').getByRole('button',{name:'Open hero calculator full screen',exact:true}).click();await expect(p.locator('[data-hero-focus]')).toBeVisible();await expect(p.locator('[data-hero-focus]').getByRole('combobox',{name:'Product',exact:true})).toBeVisible();});
 await check('The BAC water feature and 49 carousel cards retain all 50 listings and exact affiliate attribution',async()=>{
   await p.goto(origin);const shelf=p.locator('[data-supplier-shelf]'),water=shelf.locator('[data-bac-water-feature]');
   await expect(shelf).toHaveCount(1);await expect(water).toHaveCount(1);await expect(water).toContainText('BAC Water');
   await expect(water.getByRole('link',{name:'View product details',exact:true})).toHaveAttribute('href','/products/amino-h2o');
   const cardIds=await shelf.locator('[data-product]').evaluateAll(els=>els.map(e=>e.dataset.product));
   assert.equal(cardIds.length,49);assert.ok(!cardIds.includes('amino-h2o'));
   const ids=['amino-h2o',...cardIds];assert.equal(new Set(ids).size,50);assert.deepEqual([...ids].sort(),Object.keys(productNames).sort());assert.deepEqual(ids.slice(0,7),expected);
   for(const slug of ids){const a=slug==='amino-h2o'?water.locator('a[target="_blank"]'):shelf.locator(`[data-product="${slug}"] a[target="_blank"]`);await expect(a).toHaveAttribute('href',productUrl(slug));await expect(a).toHaveAttribute('referrerpolicy','no-referrer');await expect(a).toHaveAttribute('rel',/sponsored/);}
 });
 await check('Compact cards preserve the product, artwork, research warning and affiliate action',async()=>{
   await p.setViewportSize({width:430,height:932});
   await p.goto(origin,{waitUntil:'networkidle'});
   await p.evaluate(()=>document.fonts.ready);
   const card=p.locator('[data-product="nad-plus"]');
   await expect(card.locator('h3 a')).toHaveAttribute('href','/products/nad-plus');
   await expect(card.locator('a[href="/calculate/product/nad-plus"]')).toBeVisible();
   await expect(card.locator('[data-purchase-disclosure]')).toContainText('may earn a commission');
   await expect(card).toContainText('Not for human consumption');
   const layout=await card.evaluate(el=>{
     const box=el.getBoundingClientRect(),buy=el.querySelector('[data-product-buy]').getBoundingClientRect();
     const artwork=el.querySelector('[data-product-artwork] svg').getBoundingClientRect();
     return {height:box.height,action:buy.height,contained:artwork.top>=box.top && artwork.bottom<=box.bottom && buy.bottom<=box.bottom};
   });
   assert.ok(layout.height<500 && layout.action>=44 && layout.contained,JSON.stringify(layout));
   await p.setViewportSize({width:320,height:568});
   await p.goto(origin+'/recommendations',{waitUntil:'networkidle'});
   const first=p.locator('[data-product="5-amino-1mq"]');
   await first.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}));
   const buy=first.locator('[data-product-buy]');
   await buy.focus();
   await expect.poll(()=>buy.evaluate(el=>{
     const r=el.getBoundingClientRect();
     return [r.top+8,r.bottom-8].every(y=>el.contains(document.elementFromPoint(r.x+r.width/2,y)));
   })).toBe(true);
   await p.setViewportSize({width:390,height:844});
 });
 await check('Carousel arrows and keyboard move cards; BAC water stays outside track',async()=>{await p.goto(origin);const track=p.getByRole('region',{name:'Research products'}).getByLabel('Scrollable product cards');await p.getByRole('button',{name:'Next supplier products'}).click();await expect.poll(()=>track.evaluate(el=>el.scrollLeft)).toBeGreaterThan(100);await track.focus();await p.keyboard.press('End');await expect(p.getByRole('button',{name:'Next supplier products'})).toBeDisabled();await p.keyboard.press('Home');await expect(p.getByRole('button',{name:'Previous supplier products'})).toBeDisabled();assert.equal(await p.locator('[data-supplier-shelf] [data-bac-water-feature]').evaluate(el=>Boolean(el.closest('[aria-label="Scrollable product cards"]'))),false);});
 await check('Reference pages retain a compact directory path without repeated product cards',async()=>{for(const route of ['/tools','/peptides/bpc-157','/learn','/tools/vial-labels']){await p.goto(origin+route);await expect(p.locator('[data-supplier-shelf]')).toHaveCount(0);await expect(p.locator('[data-research-directory-link] a')).toHaveAttribute('href','/recommendations');await expect(p.locator('[data-research-directory-link]')).toContainText('commission');}});
 await check('BAC water link available on every calculator without a result or signup',async()=>{for(const route of ['bac-water','dose','supplies','reverse-bac','mg-to-mcg','syringe-units']){await p.goto(origin+'/tools/'+route);await expect(p.locator('[data-supplier-shelf]')).toHaveCount(0);await p.getByLabel('Open calculator help',{exact:true}).click();await expect(p.locator('[data-bac-water-link] a').first()).toBeVisible();}});
 await check('All seven widths preserve page width, logo and sitewide template style',async()=>{for(const width of [320,375,390,430,768,1024,1440]){await p.setViewportSize({width,height:900});for(const route of ['/','/peptide-calculator','/tools/bac-water','/learn','/peptides/hcg','/plans','/signin','/contact','/recommendations']){await p.goto(origin+route,{waitUntil:'networkidle'});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`${route} at ${width}`);if(await p.locator('[data-calculator-workspace]').count())await expect(p.getByRole('link',{name:'Choose a calculator',exact:true})).toBeVisible();else await expect(p.locator('header .bac-wordmark img')).toBeVisible();if([390,1440].includes(width))await p.screenshot({path:`${out}/${route==='/'?'home':route.slice(1).replaceAll('/','-')}-${width}.png`,fullPage:true});}}});
 await check('Enlarged text retains calculator, supplier and privacy actions',async()=>{
   for(const width of [320,390]) for(const route of ['/','/peptide-calculator','/recommendations']) {
     await p.setViewportSize({width,height:900});
     await p.goto(origin+route,{waitUntil:'networkidle'});
     await p.addStyleTag({content:'html{font-size:200%}'});
     const layout=await p.evaluate(()=>({
       viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,
       overflow:[...document.querySelectorAll('body *')].filter(el=>{
         const r=el.getBoundingClientRect();
         return r.width>0&&r.right>innerWidth+1&&!el.closest('[aria-label="Scrollable product cards"]');
       }).slice(0,20).map(el=>({tag:el.tagName,class:String(el.className),right:el.getBoundingClientRect().right})),
     }));
     assert.ok(layout.scrollWidth<=layout.viewport+1,`${route} at ${width}px, 200% text: ${JSON.stringify(layout)}`);
     if(route==='/peptide-calculator'){await expect(p.locator('[data-supplier-shelf]')).toHaveCount(0);await p.getByLabel('Open calculator help',{exact:true}).click();}else if(route==='/recommendations')await expect(p.getByRole('navigation',{name:'Product pages'})).toBeVisible();else await expect(p.getByRole('button',{name:'Next supplier products'})).toBeVisible();
     const privacy=p.getByRole('region',{name:'Analytics preferences'});
     await expect(privacy).toBeVisible();
     const header=p.locator('[data-calculator-workspace] > header');
     if(await header.count()){
       for(const control of await header.locator(':scope > a, :scope > div > a, :scope > div > button, :scope > div > details > summary').all()){
         const bounds=await control.boundingBox();
         assert.ok(bounds&&bounds.x>=0&&bounds.x+bounds.width<=width+1,`${route}: header control must remain inside the enlarged viewport`);
       }
     }
     const paragraph=await privacy.locator('p').boundingBox();
     assert.ok(paragraph&&paragraph.x>=0&&paragraph.x+paragraph.width<=width+1,`${route} at ${width}px: privacy explanation must wrap within the viewport: ${JSON.stringify(paragraph)}`);
     await privacy.getByRole('button',{name:'Keep analytics off',exact:true}).click();
     await expect(privacy.getByRole('button',{name:'Keep analytics off',exact:true})).toHaveAttribute('aria-pressed','true');
     const name=route==='/'?'home':route.slice(1);
     await p.screenshot({path:`${out}/${name}-text-200-${width}.png`,fullPage:true});
   }
 });
 await check('Directory remains in sitemap and no vendor scripts load',async()=>{const r=await c.request.get(origin+'/sitemap-pages.xml');assert.ok((await r.text()).includes('/recommendations</loc>'));assert.equal(external.some(u=>new URL(u).hostname.endsWith('aminoclub.com')),false);assert.deepEqual(errors,[]);});
}catch(e){process.exitCode=1;console.error(e);await p.screenshot({path:out+'/failure.png',fullPage:true}).catch(()=>{});await fs.writeFile(out+'/failure.html',await p.content());}finally{await browser.close();await fs.writeFile(out+'/results.json',JSON.stringify({date:new Date().toISOString(),results,errors,external,limitations:['Browser engines and viewport emulation only; no physical device or screen reader was used.','No supplier signup, attribution, purchase or live catalog stock check occurs in these tests.']},null,2));}
