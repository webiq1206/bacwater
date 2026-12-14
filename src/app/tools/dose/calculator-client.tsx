"use client";

import { useCalculationSession, useSessionDraft } from "@/lib/session/calculation-session";
import { convertMassText } from "@/lib/calc/mass-text";
import { eachAmountText } from "@/lib/calc/amount-schedule";
import { CalculationPanel } from "@/components/tools/calculation-panel";
import { positiveDecimal } from "@/lib/calc/number-text";
import { formatNumeric } from "@/lib/calc/format";
import { usePersistentState } from "@/lib/use-persistent-state";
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
 return <CalculationPanel slug="dose" title="Amount and volume" description="Start with a known strength, such as mg per mL. Choose whether you want to find the liquid volume or the amount it contains." fields={[{id:"known-concentration",label:"Known concentration",massUnit:"mg",perMl:true,text:conc,set:setConc,hint:"Read the number before /mL. Check any value carried over from another tool."},{id:"known-amount",label:volumeMode?"Amount for one time":"Measured volume",massUnit:volumeMode?"mcg":undefined,scaleUnit:volumeMode?undefined:"ml",text:value,set:setValue,hint:volumeMode?"The amount in one sample from your records.":"The amount of liquid you measured."}]} result={result} onClear={()=>{setConc("");setValue("");}} controls={<div role="group" aria-label="What to calculate" className="mb-5 flex flex-wrap gap-2">{[["volume","Find volume from amount"],["mass","Find amount from volume"]].map(([m,label])=><button type="button" key={m} aria-pressed={(volumeMode?"volume":"mass")===m} className="min-h-11 rounded-xl border px-4 py-2 text-sm aria-pressed:font-bold aria-pressed:underline" onClick={()=>setMode(m)}>{label}</button>)}</div>}>
 <h2 className="text-2xl font-serif">How this works</h2><p>The strength tells you how much material is in each mL. To find the sample volume, divide its amount in mg by the strength in mg/mL. To find the amount, multiply the sample volume by the strength.</p><p>A U-100 scale represents 100 units per mL. This conversion does not check device capacity or select a measurement.</p>
 </CalculationPanel>;
}
