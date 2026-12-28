import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { renderToBuffer } from "@react-pdf/renderer";
import { calculate } from "@/lib/calc";
import { safeResultDisplay } from "@/lib/calc/display";
import { CalculationPdfDocument, PlanPdfDocument } from "@/components/plan/plan-pdf";
import React from "react";

async function main() {
const out = process.env.PDF_AUDIT_OUT;
const generated = new Date("2026-12-27T12:00:00Z");
const result = safeResultDisplay(calculate({peptideName:"Synthetic reference sample",vialStrengthMg:10,doseMcg:500,bacWaterMl:2,syringeType:"insulin-1ml"}));
assert.equal(result.errors.length,0);
const cases = [
  ["full-guide", () => renderToBuffer(<PlanPdfDocument plan={{createdAt:generated,notes:null}} result={result}/>)],
  ["long-title", () => renderToBuffer(<PlanPdfDocument plan={{createdAt:generated,notes:null}} result={{...result,input:{...result.input,peptideName:"A synthetic reference sample with a deliberately long research documentation label to verify wrapping"}}}/>)],
  ["capacity", () => renderToBuffer(<PlanPdfDocument plan={{createdAt:generated,notes:null}} result={safeResultDisplay(calculate({peptideName:"Synthetic capacity check",vialStrengthMg:10,doseMcg:10000,bacWaterMl:2,syringeType:"insulin-0.3ml"}))}/>)],
  ["short-record", () => renderToBuffer(<CalculationPdfDocument generated={generated} record={{title:"Synthetic mass conversion",results:["1 mg = 1000 mcg"],inputs:[{label:"Entered mass",value:"1 mg"}],notes:["1 mg = 1000 mcg."]}}/>)],
  ["long-record", () => renderToBuffer(<CalculationPdfDocument generated={generated} record={{title:"Synthetic blend concentration reference",results:Array.from({length:6},(_,i)=>`Reference ingredient ${i+1}: 2 mg/mL`),inputs:Array.from({length:7},(_,i)=>({label:`Entered quantity ${i+1}`,value:"10 mg"}))}}/>)],
] as const;
for(const [name,promise] of cases){
 const bytes=await promise();
 assert.equal(bytes.subarray(0,5).toString(),"%PDF-");
 assert.ok(bytes.length>3000,`${name}: empty or incomplete PDF`);
 if(out){await fs.mkdir(out,{recursive:true});await fs.writeFile(`${out}/${name}.pdf`,bytes);}
 console.log(`PASS ${name}: ${bytes.length} bytes`);
}

}
main().catch(error=>{console.error(error);process.exitCode=1;});
