import {nextQuestion,goQuestion,openAuditSchedule,selectAuditOption} from "./audit-flow-helpers.mjs";
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {createRequire} from 'node:module';
import {chromium,webkit,expect} from '@playwright/test';
import {PrismaClient} from '@prisma/client';
const origin=process.env.AUDIT_ORIGIN,db=new URL(process.env.DATABASE_URL||'https://invalid');
assert.equal(origin,'http://127.0.0.1:3000');assert.equal(db.hostname,'127.0.0.1');assert.equal(db.pathname,'/bacwater_audit');
const out='audit-evidence/search-clarity';await fs.mkdir(out,{recursive:true});const require=createRequire(import.meta.url),axe=await fs.readFile(require.resolve('axe-core/axe.min.js'),'utf8');
const results=[],errors=[],teardownErrors=[],prisma=new PrismaClient(),prefix=`search-audit-${Date.now()}`;
async function check(name,run){try{await run();results.push({name,status:'passed'});}catch(e){results.push({name,status:'failed',error:String(e)});process.exitCode=1;}}
await check('Search index excludes drafts, noindex and canonicalized records, and refreshes publication changes',async()=>{
 try{
  for(const [suffix,published,noindex,canonicalPath] of [['public',true,false,null],['draft',false,false,null],['noindex',true,true,null],['canonical',true,false,'/methodology']])await prisma.contentBlock.create({data:{slug:`${prefix}-${suffix}`,kind:'guide',title:`${prefix} ${suffix}`,body:`Isolated search fixture ${prefix} ${suffix}`,published,noindex,canonicalPath}});
  const first=await fetch(origin+'/api/search-index'),data=await first.json();assert.equal(first.status,200);assert.match(first.headers.get('cache-control'),/no-store/);assert.equal(data.partial,false);
  assert.ok(data.items.some(i=>i.href===`/learn/${prefix}-public`));for(const suffix of ['draft','noindex','canonical'])assert.equal(JSON.stringify(data).includes(`${prefix}-${suffix}`),false);
  assert.equal(data.items.filter(i=>i.kind==='product').length,50);assert.ok(data.items.every(i=>!/^\/(admin|plans|plan\/|account|settings)/.test(i.href)));
  await prisma.contentBlock.update({where:{slug:`${prefix}-public`},data:{published:false}});const updated=await (await fetch(origin+'/api/search-index')).json();assert.equal(JSON.stringify(updated).includes(`${prefix}-public`),false);
 }finally{await prisma.contentBlock.deleteMany({where:{slug:{startsWith:prefix}}});}
});
for(const [engine,driver] of [['chromium',chromium],['webkit',webkit]]){
 const browser=await driver.launch();
 async function journey(width,height,path,run){
  const c=await browser.newContext({viewport:{width,height},reducedMotion:'reduce'}),requests=[];await c.addCookies([{name:'bacwater_age_ok',value:'1',url:origin}]);await c.route('**/*',r=>{requests.push(r.request().url());return new URL(r.request().url()).origin===origin?r.continue():r.abort();});
  const p=await c.newPage();let closing=false;p.on('pageerror',e=>(closing?teardownErrors:errors).push({engine,error:String(e)}));
  try{await p.goto(origin+path,{waitUntil:'networkidle'});await run(p,c,requests);await p.waitForLoadState('networkidle');}catch(e){await p.screenshot({path:`${out}/${engine}-${width}-${path.replaceAll('/','_')}-failure.png`,fullPage:true}).catch(()=>{});throw e;}finally{closing=true;await c.close();}
 }
 try{
  await check(`${engine}: visual product choices search, keep exact identities and retain selected artwork`,async()=>journey(390,844,'/peptide-calculator',async p=>{
   await p.getByRole('button',{name:'All at once',exact:true}).click();
   await expect(p.getByRole('combobox',{name:'Product',exact:true})).toBeVisible();await expect(p.getByRole('button',{name:'Choose product',exact:true})).toHaveCount(0);
   await p.getByRole('combobox',{name:'Product',exact:true}).click();let picker=p.getByRole('dialog',{name:'Choose your product',exact:true});await expect(picker).toBeVisible();assert.ok(await picker.getByRole('option').count()>=50);assert.ok(await picker.locator('[data-product-artwork]').count()>=50);
   await picker.getByRole('searchbox',{name:'Search products',exact:true}).fill('serm');await expect(picker.getByRole('option',{name:'Sermorelin',exact:true})).toBeVisible();await picker.getByRole('option',{name:'Sermorelin',exact:true}).click();
   await expect(p.locator('[data-selected-product="sermorelin"]')).toBeVisible();await expect(p.getByRole('link',{name:'Buy Sermorelin from our partner, opens a new tab',exact:true})).toHaveAttribute('href','https://www.aminoclub.com/us/products/sermorelin?utm_source=affiliate_marketing&code=WEBIQ');
   await p.getByRole('combobox',{name:'Product',exact:true}).click();picker=p.getByRole('dialog',{name:'Choose your product',exact:true});await picker.getByRole('searchbox',{name:'Search products',exact:true}).fill('cjc1295 with dac');await expect(picker.getByRole('option',{name:'CJC-1295 with DAC',exact:true})).toBeVisible();await expect(picker.getByRole('option',{name:'CJC-1295 (no DAC)',exact:true})).toHaveCount(0);
   await picker.getByRole('searchbox',{name:'Search products',exact:true}).fill('nothing-matches-778281');await expect(picker.getByText(/No match. Try a shorter name/)).toBeVisible();await picker.getByRole('searchbox',{name:'Search products',exact:true}).fill('bpc157');await picker.getByRole('option',{name:'BPC-157',exact:true}).click();await expect(p.locator('[data-selected-product="bpc-157"]')).toBeVisible();
   await p.getByRole('combobox',{name:'Product',exact:true}).click();picker=p.getByRole('dialog',{name:'Choose your product',exact:true});await picker.getByRole('searchbox',{name:'Search products',exact:true}).fill('AHK-Cu');await picker.getByRole('option',{name:'AHK-Cu',exact:true}).click();await expect(p).toHaveURL(origin+'/calculate/product/ahk-cu');await expect(p.locator('[data-calculator-workspace]')).toBeVisible();
  }));
  await check(`${engine}: novice flow uses manual inputs, optional splitting, a checked volume and a clear result`,async()=>journey(390,844,'/peptide-calculator',async p=>{
   await p.getByRole('combobox',{name:'Product',exact:true}).click();await p.getByRole('searchbox',{name:'Search products',exact:true}).fill('sermorelin');await p.getByRole('option',{name:'Sermorelin',exact:true}).click();
   await nextQuestion(p);await p.getByLabel('Amount in vial',{exact:true}).fill('12');await nextQuestion(p);
   await expect(p.getByRole('heading',{name:'How much is in one portion?',exact:true})).toBeVisible();await openAuditSchedule(p);await expect(p.getByRole('radio').first()).toBeVisible();await p.getByLabel('Amount per portion',{exact:true}).fill('0.3');await selectAuditOption(p,p,'Amount unit','mcg');await expect(p.getByLabel('Amount per portion',{exact:true})).toHaveValue('300');await nextQuestion(p);
   await expect(p.getByLabel('Final liquid volume',{exact:true})).toHaveValue('');await expect(p.getByRole('button',{name:'Next',exact:true})).toBeDisabled();await expect(p.locator('[data-water-suggestion]')).toHaveCount(0);await p.getByText('What does final liquid volume mean?',{exact:true}).click();await expect(p.getByText(/Look for the total liquid in mL in your records/)).toBeVisible();await p.getByLabel('Final liquid volume',{exact:true}).fill('4');await nextQuestion(p);await expect(p.getByRole('heading',{name:'Here are your numbers',exact:true})).toBeVisible();await expect(p.getByRole('button',{name:'Save my plan',exact:true})).toBeEnabled();
   await expect(p.getByText(/One portion of .* takes up/)).toBeVisible();await p.getByText('See the numbers behind this result',{exact:true}).click();const text=await p.locator('[data-calculator-scroll]').innerText();assert.match(text,/10 units/);assert.match(text,/0\.1\s+mL/);assert.match(text,/Entered final volume: 4 mL/);assert.equal(/swirl gently|One injection per week/.test(text),false);assert.match(text,/Research arithmetic only/);await p.screenshot({path:`${out}/${engine}-simple-result-390.png`,fullPage:false});
  }));
  await check(`${engine}: sitewide visual results, filters and local-only query text`,async()=>journey(1440,900,'/contact',async(p,c,requests)=>{
   await p.getByRole('link',{name:'Search site',exact:true}).click();const modal=p.getByRole('dialog',{name:'Find what you need',exact:true}),q=modal.getByLabel('What are you looking for?',{exact:true});await expect(q).toBeFocused();await q.fill('tirzepetide');await expect(modal.locator('[data-search-result="product:glp-2"]')).toBeVisible();await expect(modal.locator('[data-search-result="product:glp-2"] [data-product-artwork="glp-2"]')).toBeVisible();await expect(modal.getByRole('link',{name:'Buy GLP-2 (TR) from our partner, opens a new tab',exact:true})).toHaveAttribute('href','https://www.aminoclub.com/us/products/glp-2?utm_source=affiliate_marketing&code=WEBIQ');
   await modal.getByRole('button',{name:'References',exact:true}).click();await expect(modal.locator('[data-search-result="product:glp-2"]')).toHaveCount(0);await expect(modal.locator('[data-search-result="reference:tirzepatide"]')).toBeVisible();await modal.getByRole('button',{name:'All',exact:true}).click();await q.fill('what does mcg mean?');await expect(modal.locator('[data-search-result]').first()).toHaveAttribute('href','/learn/glossary');
   await q.fill('private-query-71392');await expect(modal.getByRole('heading',{name:'No matches yet'})).toBeVisible();assert.equal(requests.some(url=>url.includes('private-query-71392')||url.includes('tirzepetide')),false);await modal.getByRole('button',{name:'Clear search'}).click();await expect(q).toHaveValue('');await q.fill('bpc157');await p.screenshot({path:`${out}/${engine}-visual-search-1440.png`,fullPage:false});await modal.locator('[data-search-result="product:bpc-157"]').click();const details=p.getByRole('dialog',{name:'BPC-157',exact:true});await expect(details).toBeVisible();await details.getByRole('link',{name:'View Full Details',exact:true}).click();await expect(p).toHaveURL(origin+'/products/bpc-157');await p.locator('[data-product-purchase-panel]').getByRole('link',{name:'Open product calculator',exact:true}).click();await expect(p).toHaveURL(origin+'/calculate/product/bpc-157');
  }));
  await check(`${engine}: practice example preserves the live conversion on a narrow screen`,async()=>journey(320,568,'/tools/mg-to-mcg',async p=>{
   const input=p.locator('#mass-mg'),trigger=p.getByRole('button',{name:'Show example',exact:true});
   await input.fill('0.125');await trigger.click();
   const example=p.locator('[data-example-guide]');
   await expect(example).toContainText('0.4 mg');
   await example.getByRole('button',{name:'Next step'}).click();
   await expect(example).toContainText('400 mcg');
   await example.getByRole('button',{name:'Previous'}).click();
   await expect(example).toContainText('Step 1 of 2');
   await example.getByRole('button',{name:'Next step'}).click();
   await example.getByRole('button',{name:'Finish example'}).click();
   await expect(example).toHaveCount(0);await expect(input).toHaveValue('0.125');await expect(p.locator('#mass-mcg')).toHaveValue('125');
  }));
  await check(`${engine}: search is reachable in calculator screens and restores entered values`,async()=>journey(390,844,'/tools/mg-to-mcg',async p=>{
   await p.getByLabel('Milligrams (mg)',{exact:true}).fill('0.125');await p.getByRole('link',{name:'Search site',exact:true}).click();let modal=p.getByRole('dialog',{name:'Find what you need',exact:true});await modal.getByLabel('What are you looking for?',{exact:true}).fill('water');await p.screenshot({path:`${out}/${engine}-search-390.png`,fullPage:false});await p.keyboard.press('Escape');await expect(modal).toHaveCount(0);await expect(p.getByLabel('Milligrams (mg)',{exact:true})).toHaveValue('0.125');await expect(p.getByRole('link',{name:'Search site',exact:true})).toBeFocused();
   await p.keyboard.press('Control+k');modal=p.getByRole('dialog',{name:'Find what you need',exact:true});await expect(modal).toBeVisible();await p.setViewportSize({width:390,height:420});await expect.poll(()=>modal.evaluate(el=>Math.round(el.getBoundingClientRect().height))).toBe(420);await modal.getByRole('button',{name:'Close',exact:true}).click();await expect(p.getByLabel('Micrograms (mcg)',{exact:true})).toHaveValue('125');
  }));
  await check(`${engine}: the search page is noindex with working visual results`,async()=>journey(390,844,'/search',async p=>{
   await expect(p.locator('h1')).toHaveText('Find what you need');await expect(p.locator('meta[name="robots"]')).toHaveAttribute('content',/noindex/);await p.getByLabel('What are you looking for?',{exact:true}).fill('bac water');await expect(p.locator('[data-search-result="tool:/tools/bac-water"]')).toBeVisible();
  }));
  if(engine==='chromium')await check('Search and product selection remain readable, keyboard-usable and accessible at six widths',async()=>{
   for(const width of [320,390,430,768,1024,1440])await journey(width,900,'/peptide-calculator',async p=>{
    await p.getByRole('combobox',{name:'Product',exact:true}).click();let modal=p.getByRole('dialog',{name:'Choose your product',exact:true});await modal.getByRole('searchbox',{name:'Search products',exact:true}).fill('serm');await p.evaluate(axe);assert.deepEqual(await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))),[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await p.screenshot({path:`${out}/picker-${width}.png`,fullPage:false});
    await p.keyboard.press('ArrowDown');await expect(modal.getByRole('option',{name:'Sermorelin',exact:true})).toBeFocused();await p.keyboard.press('Enter');await expect(p.getByRole('combobox',{name:'Product',exact:true})).toBeFocused();await p.getByRole('link',{name:'Search site',exact:true}).click();modal=p.getByRole('dialog',{name:'Find what you need',exact:true});await modal.getByLabel('What are you looking for?',{exact:true}).fill('water');await p.evaluate(axe);assert.deepEqual(await p.evaluate(async()=>(await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)}))),[]);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
    if(width===320){await p.addStyleTag({content:'html{font-size:200%}p,a,button,label,input{letter-spacing:.12em!important;word-spacing:.16em!important;line-height:1.5!important}'});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);await modal.getByRole('button',{name:'Close',exact:true}).click();}
   });
  });
 }finally{await browser.close();}
}
await prisma.$disconnect();if(errors.length)process.exitCode=1;
await fs.writeFile(`${out}/results.json`,JSON.stringify({results,errors,teardownErrors,limitations:['Isolated test data and browser viewport emulation, not physical phone or screen-reader certification.','Search covers public catalog titles, descriptions and keywords. It does not search private plans, inboxes or outside websites.','Keyword research and real-world ranking improvements are not proved by a browser test.']},null,2));console.log(JSON.stringify({results,errors}));
