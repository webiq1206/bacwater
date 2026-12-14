import {requireAdminPage} from "@/lib/require-admin";
import {getSupplierCatalog} from "@/lib/partners/supplier-catalog";
import {PRODUCT_GUIDES} from "@/lib/partners/product-guides";
import {productTint} from "@/components/partners/product-artwork";
import {ANALYTICS_READY} from "@/lib/analytics";

export const dynamic="force-dynamic";
export const metadata={title:"Website health",robots:{index:false,follow:false}};
const origin="https://bacwater.ai";
type Status="Passed"|"Review"|"Problem";
async function probe(url:string){
 if(process.env.AUDIT_ORIGIN==="http://127.0.0.1:3000")return null;
 const start=Date.now();
 try{
  const response=await fetch(url,{cache:"no-store",redirect:"error",signal:AbortSignal.timeout(5500)});
  const ms=Date.now()-start;
  const body=await response.text();
  return {ok:response.ok,ms,body,status:response.status};
 }catch{return null}
}
export default async function Health(){
 await requireAdminPage();
 const products=getSupplierCatalog();
 const pages=["/","/recommendations","/peptide-calculator","/illustrations/vial.svg","/illustrations/mist.svg","/sitemap.xml","/version.json"];
 const [catalog,...responses]=await Promise.all(["https://www.aminoclub.com/sitemap.xml",...pages.map(path=>origin+path)].map(probe));
 const rows:{label:string;status:Status;note:string}[]=[];
 function add(label:string,status:Status,note:string){rows.push({label,status,note})}
 const directory=responses[1]?.body||"";
 const invalid=products.filter(p=>!p.paid||p.href!=="https://www.aminoclub.com/us/products/"+p.id+"?utm_source=affiliate_marketing&code=WEBIQ"||!directory.replaceAll("&amp;","&").includes('href="'+p.href+'"'));
 const missing=products.filter(p=>!PRODUCT_GUIDES[p.id]||!p.summary||!directory.includes('data-product-artwork="'+p.id+'"'));
 const colors=new Set(products.map(p=>JSON.stringify(productTint(p.id))));
 add("Referral links",!responses[1]?.ok?"Review":invalid.length?"Problem":"Passed",!responses[1]?.ok?"Directory unavailable.":invalid.length?"Check referral status for "+invalid.map(p=>p.name).join(", "):products.length+" links match the approved product and WEBIQ code. Commission credit requires supplier reporting.");
 add("Product guides and illustrations",!responses[1]?.ok?"Review":missing.length||colors.size!==products.length?"Problem":"Passed",missing.length&&responses[1]?.ok?missing.map(p=>p.name).join(", "):colors.size+" label colors for "+products.length+" catalog entries.");
 const ids=new Set(Array.from((catalog?.body||"").matchAll(/www\.aminoclub\.com\/us\/products\/([a-z0-9-]+)/g),m=>m[1]));
 const absent=products.filter(p=>!ids.has(p.id)),extra=[...ids].filter(id=>!products.some(p=>p.id===id));
 add("Supplier catalog",!catalog?.ok||!ids.size||absent.length||extra.length?"Review":"Passed",!catalog?.ok||!ids.size?"Supplier list unavailable. Check the weekly report.":absent.length||extra.length?"Missing from supplier list: "+(absent.map(p=>p.name).join(", ")||"none")+". New or unlisted: "+(extra.join(", ")||"none"):"All product paths match the supplier list.");
 add("Search measurement",ANALYTICS_READY?"Passed":"Review",ANALYTICS_READY?"Consent required. Only search outcomes are counted. See weekly results when available.":"Measurement disabled. No search totals available.");
 pages.forEach((path,i)=>{
  const r=responses[i];
  add(path,!r?"Review":!r.ok?"Problem":r.ms>2500?"Review":"Passed",r?"HTTP "+r.status+" · "+r.ms+" ms to response headers":"No response within the check window.");
 });
 const needs=rows.filter(r=>r.status!=="Passed");
 return <div className="mx-auto max-w-3xl px-4 py-8">
  <h1 className="font-serif text-3xl">Website health</h1>
  <p className="my-3">Live checks · {new Date().toUTCString()}</p>
  <p className="mb-5">{needs.length?needs.length+" checks need attention.":"All checks passed."} Reload to check again.</p>
  {rows.sort((a,b)=>Number(a.status==="Passed")-Number(b.status==="Passed")).map(r=><section key={r.label} className="border-b py-4">
   <h2 className="flex flex-wrap items-center justify-between gap-2 break-all font-medium">{r.label}<span style={{color:r.status==="Passed"?"#15573b":r.status==="Review"?"#774200":"#991b1b",background:r.status==="Passed"?"#ddf6e8":r.status==="Review"?"#fff2bd":"#fee2e2"}} className="rounded-full px-3 py-1 text-sm">{r.status}</span></h2>
   <p className="mt-1 break-words text-sm">{r.note}</p>
  </section>)}
  <a className="my-5 inline-block underline" href="https://github.com/webiq1206/bacwater/actions">View deployment checks on GitHub</a>
 </div>
}
