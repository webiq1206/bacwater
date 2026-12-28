"use client";
import { DownloadCalculationPdf } from "@/components/calculator/download-calculation-pdf";
import { ScaleInput } from "@/components/calculator/scale-input";
import { MassInput } from "@/components/calculator/mass-input";
import { CalculationOutcome } from "@/components/calculator/calculation-events";
import { MassProductGate } from "@/components/calculator/mass-product-selection";
import { Fragment } from "react";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { SessionValuesNotice } from "@/components/calculator/amount-schedule";
import type { ReactNode } from "react";
import { SupplyChecklist } from "./supply-checklist";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/common/copy-button";
export function CalculationPanel({slug,title,description,fields,result,onClear,children,controls,reference}:{slug:string;title:string;description:string;fields:{id:string;label:string;text:string;set:(value:string)=>void;hint?:string;massUnit?:"mg"|"mcg";perMl?:boolean;scaleUnit?:"units"|"ml"}[];result:{ready:boolean;text:string};onClear:()=>void;children:ReactNode;controls?:ReactNode;reference?:ReactNode}){
 const Gate = ["dose", "reverse-bac", "supplies"].includes(slug) ? MassProductGate : Fragment;
 return <CalculatorWorkspace title={title} description={description} reference={reference} help={<><SupplyChecklist/><div className="mt-9 space-y-4 leading-relaxed">{children}<p><Link href="/methodology" className="underline">Formulas and limits</Link> · <Link href="/tools" className="underline">All calculators</Link> · <Link href="/contact" className="underline">Report a calculation issue</Link></p></div></>}>
<Gate><CalculationOutcome ready={result.ready}/><SessionValuesNotice/><section aria-label={title} className="bac-calc-card p-5 sm:p-7">{controls}<div className="grid gap-5 sm:grid-cols-2">{fields.map((f,i)=><div key={f.id} className="min-w-0"><div className="mb-1 text-xs font-semibold text-muted-foreground">Step {i+1} of {fields.length}{f.id==="inventory-volume"?" · Optional":""}</div>{f.massUnit?<MassInput key={f.id} id={f.id} label={f.label} value={f.text} onChange={f.set} canonicalUnit={f.massUnit} perMl={f.perMl} hint={f.hint}/>:f.scaleUnit?<ScaleInput key={f.id} id={f.id} label={f.label} value={f.text} onChange={f.set} canonicalUnit={f.scaleUnit} hint={f.hint}/>:<div key={f.id}><label className="block font-medium" htmlFor={f.id}>{f.label}</label><Input id={f.id} type="text" inputMode="decimal" value={f.text} onChange={e=>f.set(e.target.value)} maxLength={64} aria-describedby={f.hint?`${f.id}-help`:undefined} className="mt-2 min-h-12" />{f.hint&&<p id={`${f.id}-help`} className="mt-2 text-sm text-muted-foreground">{f.hint}</p>}</div>}</div>)}</div><div role="status" aria-live="polite" aria-atomic="true" className="bac-result-card mt-5 break-words [overflow-wrap:anywhere]">{result.ready&&<strong className="mb-1 block">Your result</strong>}{result.text}</div><div className="mt-5 flex flex-wrap gap-3">{result.ready&&<DownloadCalculationPdf variant="brand" record={{title,results:[result.text],inputs:fields.filter(f=>f.text.trim()).map(f=>({label:f.label,value:f.text+(f.massUnit?` ${f.massUnit}${f.perMl?"/mL":""}`:f.scaleUnit?` ${f.scaleUnit==="units"?"U-100 scale units":"mL"}`:"") })),notes:[description]}}/>}<Button type="button" variant="outline" onClick={onClear}>Clear inputs</Button>{result.ready&&<CopyButton value={result.text+" Arithmetic only. Verify product and device instructions."} label="Copy result" />}</div><p className="mt-3 text-sm text-muted-foreground">Check any numbers carried over from another calculator. “Amount for one time” means one sample.</p></section>
 </Gate></CalculatorWorkspace>;
}
