import { goQuestion, nextQuestion } from './audit-flow-helpers.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { chromium, expect } from '@playwright/test';
import { PrismaClient } from '@prisma/client';
const origin = process.env.AUDIT_ORIGIN || '';
const db = new URL(process.env.DATABASE_URL || 'postgresql://invalid/invalid');
assert.equal(origin, 'http://127.0.0.1:3000', 'Writes are restricted to the disposable local test site.');
assert.equal(db.hostname, '127.0.0.1'); assert.equal(db.pathname, '/bacwater_audit');
for (const key of ['RESEND_API_KEY','ANTHROPIC_API_KEY','STRIPE_SECRET_KEY']) assert.ok(!process.env[key], 'No live provider credentials permitted.');
const out = 'audit-evidence/journeys'; await fs.mkdir(out,{recursive:true});
const prisma = new PrismaClient(); const browser = await chromium.launch();
const prefix = `audit-${Date.now()}`; const email = `${prefix}@example.test`;
const results = []; const planIds = []; const contactIds = []; const userIds = [];
const errors = [];
async function context(width=390) {
  const c=await browser.newContext({viewport:{width,height:900}});
  await c.route('**/*',(r)=>new URL(r.request().url()).origin === origin ? r.continue() : r.abort());
  await c.addCookies([{name:'bacwater_age_ok',value:'1',url:origin}]);
  return c;
}
async function step(name,fn) {try {await fn();results.push({name,status:'passed'});}catch(e){results.push({name,status:'failed',error:String(e)});throw e;}}
const owner=await context(1440), stranger=await context(390);
const page=await owner.newPage(); page.on('pageerror',(e)=>errors.push(String(e)));
let publicId, notesRequest;
try {
  await step('Load blank wizard and switch to all-at-once layout',async()=>{
    await page.goto(`${origin}/plan`); await page.getByRole('button',{name:'All at once',exact:true}).click();
    await expect(page.getByRole('combobox',{name:'Product',exact:true})).toBeVisible();
    await expect(page.getByRole('button',{name:'Save my plan',exact:true})).toBeDisabled();
  });
  await step('Enter label inputs and save a guest plan',async()=>{
    await page.getByRole('combobox',{name:'Product',exact:true}).click();
    await page.getByRole('option',{name:/Other.*Custom/}).click();
    await page.getByLabel('Custom peptide name',{exact:true}).fill(`${prefix} compound`);
    await page.getByRole('button',{name:'Enter another amount',exact:true}).click();
    await page.getByLabel('Vial strength',{exact:true}).fill('10');
    await page.getByLabel('Amount per measurement',{exact:true}).fill('0.4');
    await page.getByLabel('Final liquid volume in mL',{exact:true}).fill('2');
    await page.getByRole('button',{name:'Save my plan',exact:true}).click();
    await expect(page.getByRole('dialog')).toContainText('Plan saved');
    const local=await page.evaluate(()=>JSON.parse(localStorage.getItem('bacwater.savedPlans')||'[]'));
    assert.ok(local[0]?.publicId); publicId=local[0].publicId; planIds.push(publicId);
    assert.ok(local[0].claimToken?.length===24);
    const saved=await prisma.plan.findUniqueOrThrow({where:{publicId}});
    assert.equal(saved.userId,null); assert.equal(saved.vialStrengthMg,10); assert.equal(saved.doseMcg,400);
    assert.equal(saved.bacWaterMl,2); assert.equal(saved.finalConcentrationMgPerMl,5); assert.equal(saved.doseVolumeMl,0.08);
    assert.equal(saved.expirationDate,null);
    await page.getByRole('button',{name:'Continue without an account'}).click();
    await expect(page).toHaveURL(`${origin}/plan/${publicId}`);
  });
  await step('Clearing a saved editor clears only that editor and keeps the active calculation',async()=>{
    await page.goto(`${origin}/plan`);await page.getByRole('button',{name:'All at once',exact:true}).click();await page.getByLabel('Vial strength',{exact:true}).fill('12');await page.getByLabel('Amount per measurement',{exact:true}).fill('0.3');await page.getByLabel('Final liquid volume in mL',{exact:true}).fill('4');
    const before=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('bacwater.calculationSession.v1')).shared);
    await page.goto(`${origin}/plan/${publicId}/edit`);await page.getByRole('button',{name:'Step by step',exact:true}).click();await goQuestion(page,'vial');await expect(page.getByLabel('Amount in vial',{exact:true})).toHaveValue('10');await page.getByRole('button',{name:'Clear',exact:true}).click();await goQuestion(page,'vial');await expect(page.getByLabel('Amount in vial',{exact:true})).toHaveValue('');
    const after=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('bacwater.calculationSession.v1')).shared);assert.deepEqual(after,before);
    await page.goto(`${origin}/plan/${publicId}`);const saved=await prisma.plan.findUniqueOrThrow({where:{publicId}});assert.equal(saved.vialStrengthMg,10);
  });
  await step('Owner can save private notes; capture the real server action request',async()=>{
    await expect(page.getByLabel('Private plan notes')).toBeVisible();
    await page.getByLabel('Private plan notes').fill(`${prefix} PRIVATE NOTE`);
    const request=page.waitForRequest((r)=>r.method()==='POST'&&Boolean(r.headers()['next-action']));
    await page.getByRole('button',{name:'Save notes',exact:true}).click(); notesRequest=await request;
    await expect.poll(async()=>(await prisma.plan.findUnique({where:{publicId}}))?.notes).toBe(`${prefix} PRIVATE NOTE`);
    await page.screenshot({path:`${out}/owner-saved-plan.png`,fullPage:true});
  });
  await step('Shared viewer cannot see private notes or use edit routes',async()=>{
    const p=await stranger.newPage();await p.goto(`${origin}/plan/${publicId}`);
    await expect(p.getByLabel('Private plan notes')).toHaveCount(0);
    assert.equal((await p.content()).includes(`${prefix} PRIVATE NOTE`),false);
    await p.goto(`${origin}/plan/${publicId}/edit`);await expect(p).toHaveURL(`${origin}/plan/${publicId}`);
    await p.screenshot({path:`${out}/shared-read-only.png`,fullPage:true});await p.close();
  });
  await step('Server rejects replayed owner write from an unrelated browser',async()=>{
    const headers=notesRequest.headers(); const response=await stranger.request.post(notesRequest.url(),{
      headers:{'Next-Action':headers['next-action'],'Content-Type':headers['content-type'],Origin:origin},
      data:notesRequest.postData(),
    });
    const body=await response.text();assert.ok(body.includes('Not authorized')||response.status()===403,body.slice(0,400));
    const saved=await prisma.plan.findUniqueOrThrow({where:{publicId}});assert.equal(saved.notes,`${prefix} PRIVATE NOTE`);
  });
  await step('Owner and public PDF routes return valid PDFs without shared caching',async()=>{
    for(const [name,c]of[['owner',owner],['shared',stranger]]){
      // Use an actual browser request. APIRequestContext applies different Secure-cookie
      // handling to loopback HTTP than Chromium's trustworthy loopback context.
      const viewer=await c.newPage();await viewer.goto(`${origin}/plan/${publicId}`);
      const response=await viewer.evaluate(async(url)=>{
        const r=await fetch(url,{credentials:'include'});
        return {status:r.status,headers:Object.fromEntries(r.headers),bytes:Array.from(new Uint8Array(await r.arrayBuffer()))};
      },`${origin}/plan/${publicId}/pdf`);
      assert.equal(response.status,200);
      const bytes=Buffer.from(response.bytes);assert.equal(bytes.subarray(0,5).toString(),'%PDF-');
      assert.ok(response.headers['cache-control']?.includes('no-store'));assert.ok(response.headers['x-robots-tag']?.includes('noindex'));
      await fs.writeFile(`${out}/${name}.pdf`,bytes);await viewer.close();
    }
  });
  await step('Public home and contact pages do not offer a lead form',async()=>{
    const p=await stranger.newPage();
    for(const path of ['/','/contact']){
      await p.goto(`${origin}${path}`);
      const html=await p.content();
      assert.equal(html.includes('data-lead-request'),false,path);
      assert.equal(html.includes('Ask in one step'),false,path);
      await expect(p.locator('[data-lead-request]')).toHaveCount(0);
      await expect(p.locator('input[type="file"]')).toHaveCount(0);
      await expect(p.getByRole('button',{name:'Send request'})).toHaveCount(0);
      await expect(p.getByLabel('Name',{exact:true})).toHaveCount(0);
      await expect(p.getByLabel('Phone',{exact:true})).toHaveCount(0);
    }
    assert.equal(await prisma.contactMessage.count({where:{email}}),0);
    await p.close();
  });
  await step('Signup creates an ordinary user, and guest plans are claimed by their creator',async()=>{
    await page.goto(`${origin}/signup`);await page.getByLabel('Your name').fill(prefix);await page.getByLabel('Email',{exact:true}).fill(email);
    await page.getByLabel('Passphrase (15+ characters)').fill('FixtureOnly!93842');
    await page.getByRole('button',{name:'Create account',exact:true}).click();await expect(page).toHaveURL(`${origin}/plans`);
    const u=await prisma.user.findUniqueOrThrow({where:{email}});userIds.push(u.id);assert.equal(u.role,'user');
    await expect.poll(async()=>(await prisma.plan.findUnique({where:{publicId}}))?.userId).toBe(u.id);
    await page.goto(`${origin}/admin`);await expect(page).not.toHaveURL(/\/admin/);
  });
  await step('Stored role changes are enforced on the next authenticated request',async()=>{
    const id=userIds[0];await prisma.user.update({where:{id},data:{role:'admin'}});
    await page.goto(`${origin}/admin`);await expect(page).toHaveURL(/\/admin/);
    await page.goto(origin+'/admin/health');
    await expect(page.getByRole('heading',{name:'Website health',exact:true})).toBeVisible();
    await expect(page.getByRole('heading',{name:/Referral links/})).toBeVisible();
    await prisma.user.update({where:{id},data:{role:'user'}});
    await page.goto(origin+'/admin/health');await expect(page).not.toHaveURL(/\/admin\/health/);
    await page.goto(`${origin}/admin`);await expect(page).not.toHaveURL(/\/admin/);
  });
  await step('Deleted account session never reveals another account or admin records', async()=>{
    const other = await prisma.user.create({data:{name:'Foreign fixture',email:`foreign-${email}`,role:'user'}});
    userIds.push(other.id);
    const original = await prisma.plan.findUniqueOrThrow({where:{publicId}});
    const { id, createdAt, updatedAt, ...copy } = original;
    const foreignId = `foreign${Date.now()}`;
    await prisma.plan.create({data:{...copy,publicId:foreignId,userId:other.id,name:'FOREIGN_PRIVATE_ACCOUNT_MARKER',notes:'FOREIGN_PRIVATE_NOTES',claimToken:null}});
    planIds.push(foreignId);
    await prisma.user.delete({where:{id:userIds[0]}});
    await page.goto(`${origin}/plans`);
    assert.equal((await page.content()).includes('FOREIGN_PRIVATE_ACCOUNT_MARKER'),false);
    assert.equal((await page.content()).includes('FOREIGN_PRIVATE_NOTES'),false);
    await page.goto(`${origin}/admin/users`);
    await expect(page).not.toHaveURL(/\/admin/);
  });
  await step('No browser runtime errors occurred during these journeys',async()=>assert.deepEqual(errors,[]));
} catch(e){
  await page.screenshot({path:`${out}/failure.png`,fullPage:true}).catch(()=>{});
  await fs.writeFile(`${out}/failure-dom.html`,await page.content().catch(()=>''));process.exitCode=1;
} finally {
  await fs.writeFile(`${out}/results.json`,JSON.stringify({date:new Date().toISOString(),origin,environment:'disposable PostgreSQL and Chromium viewport emulation',results,errors,limitations:['No real email delivery, OAuth provider, GA4 receiving system or physical device was tested.','The test fixture contains no customer data.']},null,2));
  await prisma.plan.deleteMany({where:{publicId:{in:planIds}}});
  await prisma.contactMessage.deleteMany({where:{id:{in:contactIds}}});
  await prisma.user.deleteMany({where:{OR:[{email},{id:{in:userIds}}]}});
  await prisma.$disconnect();await browser.close();
}
console.log(JSON.stringify(results));
