import assert from "node:assert/strict";
import { BAC_WATER_FAQS } from "../src/app/tools/bac-water/faqs";
import { spawn } from "node:child_process";
import { once } from "node:events";
import fs from "node:fs";
import { withSocialMetadata } from "../src/lib/seo/social-metadata";
import { shareImage } from "../src/lib/seo/search-appearance";
import { SUPPLIER_PRODUCTS } from "../src/lib/partners/supplier-catalog";
import { ARTICLE_GUIDES } from "../src/lib/learn/article-presentation";

async function main() {
  const origin = "http://127.0.0.1:3037";
  const child = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3037"], { env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }, stdio: ["ignore", "pipe", "pipe"] });
  const closed = once(child, "exit");
  child.stderr.on("data", () => {}); // Drain server diagnostics without logging test input or tokens.
  const results: object[] = [];
  try {
    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Test server did not start")), 30000);
      child.stdout.on("data", chunk => { if (String(chunk).includes("Ready")) { clearTimeout(timer); resolve(); } });
      child.once("error", error => { clearTimeout(timer); reject(error); });
      child.once("exit", code => { clearTimeout(timer); reject(new Error(`Test server exited: ${code}`)); });
    });
    for (const path of ["/", "/tools/bac-water", "/tools/mg-to-mcg", "/tools/syringe-units", "/tools/dose", "/methodology", "/about", "/compare-calculators", "/share-tools", "/preferred-source", "/learn/bac-water-shelf-life", "/peptide-calculator", "/recommendations", "/privacy"]) {
      const response = await fetch(origin + path, { signal: AbortSignal.timeout(30000) });
      assert.equal(response.status, 200, path);
      const html = await response.text();
      const expected = withSocialMetadata({ title: "fallback", description: "fallback", alternates: { canonical: path } });
      const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
      const tags = [...html.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(m => m[0]);
      const meta = (key: string) => tags.filter(t => t.includes(`="${key}"`)).map(t => decode(t.match(/content="([^"]*)"/)?.[1] || ""));
      assert.equal(decode(html.match(/<title>(.*?)<\/title>/)?.[1] || ""), (expected.title as { absolute: string }).absolute, path);
      assert.ok(meta("description").includes(expected.description!), path);
      assert.ok(meta("og:image:alt").includes(shareImage(path).alt), path);
      assert.ok(meta("twitter:image:alt").includes(shareImage(path).alt), path);
      assert.ok(tags.some(t => t.includes('rel="icon"') && /href="[^\"]*\/icon(?:\?|\")/.test(t)), path);
      if (["/tools/bac-water", "/tools/mg-to-mcg", "/tools/syringe-units"].includes(path)) {
        assert.ok(html.includes("data-calculator-reference"), `Reference content missing from server HTML: ${path}`);
        assert.ok(html.indexOf("data-calculator-reference") > html.indexOf("</details>"), `Reference must be outside the Help disclosure: ${path}`);
      }
      if (["/tools/syringe-units", "/tools/dose", "/tools/mg-to-mcg", "/tools/bac-water", "/methodology", "/about", "/compare-calculators", "/share-tools", "/learn/bac-water-shelf-life"].includes(path)) {
        assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, path);
        assert.ok(tags.some(t => t.includes('rel="canonical"') && t.includes(`href="https://bacwater.ai${path}"`)), path);
        assert.ok(!meta("robots").some(value => /noindex/i.test(value)), path);
      }
      const links: Record<string, string[]> = {
        "/tools/syringe-units": ["/learn/ml-to-units-table", "/learn/u-100-units-explained"],
        "/tools/mg-to-mcg": ["/share-tools#video-title", "/share-tools#embed-title"],
        "/tools/dose": ["/learn/mg-vs-mg-per-ml", "/tools/bac-water"],
        "/compare-calculators": ["/tools/syringe-units", "/tools/bac-water", "/tools/dose", "/tools/mg-to-mcg", "/about"],
        "/methodology": ["/about", "/tools/dose", "/growth/BACwater-Unit-Check.pdf"],
        "/share-tools": ["/growth/BACwater-Unit-Check.pdf"],
        "/preferred-source": ["https://www.google.com/preferences/favorites?q=bacwater.ai"],
        "/about": ["/compare-calculators", "/methodology"],
      };
      for (const href of links[path] || []) assert.ok(html.includes(`href="${href}"`), `${path} to ${href}`);
      if (path === "/methodology") assert.ok(html.includes("3,000 mcg/mL"));
      if (path === "/share-tools") for (const id of ["video-title", "cards-title", "embed-title"]) assert.ok(html.includes(`id="${id}"`));
      if (path === "/tools/syringe-units") assert.doesNotMatch(html, /two fills|mg is powder|bigger syringe/i);
      if (path === "/tools/bac-water") {
        const schemas = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
        const faq = schemas.find(s => s["@type"] === "FAQPage");
        assert.deepEqual(faq.mainEntity.map((q: { name: string; acceptedAnswer: { text: string } }) => ({ q: q.name, a: q.acceptedAnswer.text })), [...BAC_WATER_FAQS]);
        for (const item of BAC_WATER_FAQS) assert.ok(decode(html).includes(item.a), item.q);
        assert.match(html, /bacteriostatic water calculator/);
        assert.doesNotMatch(html, /We tell you how much BAC water to add/);
        for (const href of ["/methodology#checks", "/learn/bac-water-concentration-table"]) assert.ok(html.includes(`href="${href}"`));
      }
      results.push({ path, status: response.status, title: expected.title, imageAlt: shareImage(path).alt });
    }
    const sheet = await fetch(origin + "/growth/BACwater-Unit-Check.pdf");
    assert.equal(sheet.status, 200);
    assert.match(sheet.headers.get("content-type") || "", /application\/pdf/);
    assert.equal(Buffer.from(await sheet.arrayBuffer()).subarray(0, 5).toString(), "%PDF-");
    for (const path of ["/research-finder", "/disclaimer", "/forgot-password", "/reset-password", "/calculate/hcg", ...SUPPLIER_PRODUCTS.flatMap(p=>[`/calculate/product/${p.id}`,`/products/${p.id}`]), ...(process.env.DATABASE_URL ? Object.keys(ARTICLE_GUIDES).map(slug=>`/learn/${slug}`) : [])]) {
      const response=await fetch(origin+path,{signal:AbortSignal.timeout(30000)});
      assert.equal(response.status,200,path);
      const html=await response.text();
      assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length,1,path);
      if(path==="/research-finder"){
        assert.ok(html.includes('data-research-finder'));
        assert.ok(html.includes('research-question'));
        assert.ok(html.includes('footer-research-notice'));
        assert.ok(html.includes('href="/disclaimer#finder"'));
      }
      if(path==="/disclaimer"){
        for(const id of ["purpose","products","calculators","finder","evidence","fda","affiliate","links"])assert.ok(html.includes(`id="${id}"`));
        assert.ok(html.includes('https://www.fda.gov/drugs/enforcement-activities-fda/unapproved-drugs'));
      }
      if(path.includes("password")) {
        assert.match(html,/<meta name="robots" content="noindex, nofollow"/);
        assert.match(html,/<meta name="referrer" content="no-referrer"/);
      }
      const product=SUPPLIER_PRODUCTS.find(p=>path===`/calculate/product/${p.id}`);
      if(product?.kind==="blend") {
        // The one-question form waits for the tab's product context before
        // restoring a step. The one-question browser gate exercises every premixed blend's
        // real unit, mass, ingredient and optional sample questions.
        assert.ok(html.includes("data-calculator-workspace"),path);
        assert.ok(html.includes("Restoring your calculation..."),path);
        assert.ok(html.includes("Math help only"),path);
        assert.ok(!html.includes("data-product-result"),`No result before the saved context is restored: ${path}`);
      }
      if(path.startsWith("/products/")) {
        const id=path.split("/").at(-1)!;
        assert.ok(html.includes(`data-full-product="${id}"`),path);
        for(const section of ["how-it-works","research","details","questions","sources"])assert.ok(html.includes(`id="${section}"`),`${path}: ${section}`);
        assert.ok(html.includes(`href="https://bacwater.ai/products/${id}"`),path);
        assert.ok(html.includes(`href="/calculate/product/${id}"`),path);
        assert.ok(html.includes('data-study-summary'),path);
      }
      if(path.startsWith("/learn/")) {
        assert.ok(html.includes(shareImage(path).url),path);
        assert.ok(html.includes('"@type":"Article"')||html.includes('&quot;@type&quot;:&quot;Article&quot;'),path);
      }
      results.push({path,status:response.status,headings:1});
    }
    for (const path of ["/icon", "/favicon.ico", shareImage("/tools/mg-to-mcg").url]) {
      const response = await fetch(origin + path);
      assert.equal(response.status, 200, path);
      assert.match(response.headers.get("content-type") || "", /image\/png/);
      const bytes = Buffer.from(await response.arrayBuffer());
      assert.equal(bytes.subarray(1, 4).toString(), "PNG");
      results.push({ path, status: response.status, width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) });
    }
    fs.mkdirSync("audit-evidence/search-appearance", { recursive: true });
    fs.writeFileSync("audit-evidence/search-appearance/http-results.json", JSON.stringify(results, null, 2));
    console.log(`PASS: ${results.length} built-server HTML/image checks; explicit metadata and brand icon survive Next.js rendering.`);
  } finally {
    child.kill("SIGTERM");
    await closed;
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
