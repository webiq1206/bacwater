"use client";

import Link from "next/link";
import { useCalculationSession, useSessionDraft } from "@/lib/session/calculation-session";
import { convertMassText } from "@/lib/calc/mass-text";
import { eachAmountText } from "@/lib/calc/amount-schedule";
import { CalculationPanel } from "@/components/tools/calculation-panel";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { positiveDecimal } from "@/lib/calc/number-text";
import { formatNumeric } from "@/lib/calc/format";
import { usePersistentState } from "@/lib/use-persistent-state";
import { DOSE_FAQS } from "./faqs";

const crumbs = [
  { label: "Home", href: "/" },
  { label: "Calculators", href: "/tools" },
  { label: "mg and mcg to mL Calculator", href: "/tools/dose" },
];

const EXAMPLES = [
  { amount: "100 mcg", concentration: "5 mg/mL", volume: "0.02 mL", units: "2 U-100 units", steps: "100 mcg = 0.1 mg. 0.1 / 5 = 0.02 mL. 0.02 x 100 = 2 units." },
  { amount: "250 mcg", concentration: "5 mg/mL", volume: "0.05 mL", units: "5 U-100 units", steps: "250 mcg = 0.25 mg. 0.25 / 5 = 0.05 mL. 0.05 x 100 = 5 units." },
  { amount: "10 mg", concentration: "5 mg/mL", volume: "2 mL", units: "200 U-100 units", steps: "10 / 5 = 2 mL. 2 x 100 = 200 units." },
];

export default function DoseCalculatorPage(){
 const [mode,setMode]=usePersistentState("bacwater.tool.amount.mode.v2","volume");
 const shared=useCalculationSession();
 const converted=convertMassText(shared.vialInput,shared.vialUnit),mass=converted.kind==="value"?positiveDecimal(converted.mg):null,volume=positiveDecimal(shared.finalVolume);
 const fingerprint=JSON.stringify([shared.productId,shared.vialInput,shared.vialUnit,shared.finalVolume]);
 const [override,setOverride]=useSessionDraft("known-concentration",{fingerprint:"",text:""});
 const derived=mass!==null&&volume!==null&&Number.isFinite(mass/volume)?String(mass/volume):"";
 const conc=override.fingerprint===fingerprint?override.text:derived;
 const setConc=(text:string)=>setOverride({fingerprint,text});
 const [sampleVolume,setSampleVolume]=useSessionDraft("known-sample-volume","");
 const value=mode!=="mass"?eachAmountText(shared):sampleVolume;
 const setValue=(text:string)=>{if(mode!=="mass")shared.patch({amount:text,amountUnit:"mcg",basis:"each"});else setSampleVolume(text);};
 const volumeMode=mode!=="mass",c=positiveDecimal(conc),v=positiveDecimal(value);
 const n=c!==null&&v!==null?(volumeMode?v/1000/c:c*v):null;
 const ready=n!==null&&Number.isFinite(n)&&n>0&&n<=1e12;
 const result={ready,text:!conc.trim()?"Enter the strength shown per mL.":c===null?"Check the strength. Enter a number greater than zero and match the unit.":!value.trim()?(volumeMode?"Enter the amount for one sample.":"Enter the measured volume.") : v===null?"Check the sample value. Use a number greater than zero.":!ready?"Check the units. The result is beyond this calculator’s range.":volumeMode?`The sample volume is ${formatNumeric(n!,8)} mL. That equals ${formatNumeric(n!*100,6)} U-100 units. The strength used was ${conc} mg/mL.`:`This sample contains ${formatNumeric(n!,8)} mg (${formatNumeric(n!*1000,6)} mcg) in ${value} mL at ${conc} mg/mL.`};
 return <CalculationPanel slug="dose" title="mg and mcg to mL calculator" description="To convert mg to mL, divide mass by concentration in mg/mL. Enter the known concentration and either mass or volume. The calculator finds the other value." fields={[{id:"known-concentration",label:"Known concentration",massUnit:"mg",perMl:true,text:conc,set:setConc,hint:"Read the number before /mL. Check any value carried over from another tool."},{id:"known-amount",label:volumeMode?"Amount for one time":"Measured volume",massUnit:volumeMode?"mcg":undefined,scaleUnit:volumeMode?undefined:"ml",text:value,set:setValue,hint:volumeMode?"The amount in one sample from your records.":"The amount of liquid you measured."}]} result={result} onClear={()=>{setConc("");setValue("");}} controls={<div role="group" aria-label="What to calculate" className="mb-5 flex flex-wrap gap-2">{[["volume","Find volume from amount"],["mass","Find amount from volume"]].map(([m,label])=><button type="button" key={m} aria-pressed={(volumeMode?"volume":"mass")===m} className="min-h-11 rounded-xl border px-4 py-2 text-sm aria-pressed:font-bold aria-pressed:underline" onClick={()=>setMode(m)}>{label}</button>)}</div>} reference={<>
 <Breadcrumbs items={crumbs} />
 <section className="mt-9 space-y-3">
  <h2 className="text-2xl font-serif">Why does the same mass give two different volumes?</h2>
  <p>For a 6 mg sample at 3 mg/mL, the volume is 2 mL. At 6 mg/mL, the same mass occupies 1 mL. Doubling the concentration halves the volume.</p>
  <p>Check the result by multiplying volume by concentration. Both examples give 6 mg. See <Link className="underline" href="/learn/mg-vs-mg-per-ml">the difference between mg and mg/mL</Link> or <Link className="underline" href="/tools/bac-water">calculate concentration from mass and final volume</Link>.</p>
  <p>A U-100 scale represents 100 units per mL. This conversion does not check device capacity or select a measurement.</p>
 </section>
 <section className="mt-9">
  <h2 className="text-2xl font-serif">Worked arithmetic examples</h2>
  <p className="mt-2 leading-relaxed">These rows are arithmetic examples only. They are not dosing recommendations and they do not select an amount, volume, or product.</p>
  <div className="mt-4 overflow-x-auto rounded-xl border border-border" role="region" aria-label="Worked mcg and mg to mL arithmetic examples" tabIndex={0}>
   <table className="w-full text-sm responsive-comparison">
    <caption className="sr-only">Arithmetic examples converting mcg or mg to mL and U-100 units at 5 mg/mL.</caption>
    <thead><tr className="text-left"><th scope="col" className="p-3">Amount</th><th scope="col" className="p-3">Concentration</th><th scope="col" className="p-3">Volume</th><th scope="col" className="p-3">U-100 units</th></tr></thead>
    <tbody>{EXAMPLES.map(row => <tr key={row.amount} className="border-t border-border"><th scope="row" className="p-3 text-left font-medium">{row.amount}</th><td data-label="Concentration" className="p-3">{row.concentration}</td><td data-label="Volume" className="p-3">{row.volume}</td><td data-label="U-100 units" className="p-3">{row.units}</td></tr>)}</tbody>
   </table>
  </div>
  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed">{EXAMPLES.map(row => <li key={row.steps}>{row.amount} at {row.concentration}: {row.steps}</li>)}</ul>
 </section>
 <section className="mt-9" aria-labelledby="dose-faq-title">
  <h2 id="dose-faq-title" className="text-2xl font-serif">Common questions</h2>
  <dl className="mt-4 space-y-5">{DOSE_FAQS.map(item => <div key={item.q}><dt className="font-medium">{item.q}</dt><dd className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.a}</dd></div>)}</dl>
 </section>
 </>}>
 <h2 className="text-2xl font-serif">How this works</h2><p>The strength tells you how much material is in each mL. To find the sample volume, divide its amount in mg by the strength in mg/mL. To find the amount, multiply the sample volume by the strength.</p><p>A U-100 scale represents 100 units per mL. This conversion does not check device capacity or select a measurement.</p>
 </CalculationPanel>;
}
