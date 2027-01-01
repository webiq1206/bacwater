"use client";
import { DownloadCalculationPdf } from "@/components/calculator/download-calculation-pdf";
import { useSessionDraft } from "@/lib/session/calculation-session";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { SupplyChecklist } from "@/components/tools/supply-checklist";
import Link from "next/link";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { convertMassText, type MassUnit } from "@/lib/calc/mass-text";
import { trackUsage } from "@/lib/analytics";
import { switchMassDirection } from "@/lib/calc/conversion-direction";
import { ConversionDirection, MASS_DIRECTIONS } from "@/components/calculator/conversion-direction";
type Entry = { unit: MassUnit; text: string };
const empty: Entry = { unit: "mg", text: "" };
export default function MgMcgConverterPage() {
  const recorded=useRef("");
  const [directionError,setDirectionError]=useState("");
  function changeDirection(unit: MassUnit) {
    const next = switchMassDirection(entry,unit);
    if(!next){setDirectionError("Check the number before switching units. Your entry has been kept.");return;}
    setEntry(next);setDirectionError("");
    requestAnimationFrame(()=>document.getElementById(`mass-${unit}`)?.focus());
  }
  const [entry,setEntry]=useSessionDraft<Entry>("mass-conversion",empty);
  const result = convertMassText(entry.text, entry.unit);
  const value = (unit: MassUnit) => unit === entry.unit ? entry.text : result.kind === "value" ? result[unit] : "";
  return <CalculatorWorkspace title="mg to mcg converter" description="1 mg equals 1,000 mcg. Enter milligrams or micrograms in either box to convert the same mass." help={<SupplyChecklist/>} reference={<>    <section className="mt-10"><h2 className="text-2xl font-serif">Check the relationship</h2><p className="mt-3">Milligrams and micrograms measure the same quantity using different units. 1 mg is 1,000 mcg, so 0.25 mg and 250 mcg are the same thing.</p><div className="mt-4 overflow-x-auto rounded-xl border border-border" role="region" tabIndex={0} aria-label="Mass conversion examples"><table className="w-full text-left text-sm"><caption className="sr-only">Equivalent amounts in milligrams and micrograms</caption><thead><tr><th scope="col" className="p-3">Milligrams</th><th scope="col" className="p-3">Micrograms</th></tr></thead><tbody>{[["0", "0"], ["0.000001", "0.001"], ["0.125", "125"], ["0.5", "500"], ["1", "1000"], ["12", "12000"]].map(([mg, mcg]) => <tr key={mg} className="border-t border-border"><td className="p-3">{mg} mg</td><td className="p-3">{mcg} mcg</td></tr>)}</tbody></table></div></section>
    <section className="mt-10 space-y-3"><h2 className="text-2xl font-serif">Why can’t I convert mg straight to mL?</h2><p>Milligrams and micrograms measure mass. Milliliters measure volume. If you know the concentration, use the <Link href="/tools/dose" className="underline">mg to mL calculator</Link>. If you know the total mass and final volume, <Link href="/tools/bac-water" className="underline">calculate the concentration</Link>.</p><p><Link className="underline" href="/share-tools#video-title">Watch the 32-second conversion example</Link> or <Link className="underline" href="/share-tools#embed-title">get the free converter for your site</Link>.</p><p>This converter moves the decimal point exactly, so very small numbers stay exact. It accepts up to 64 characters.</p><p>See <a className="underline" href="https://www.nist.gov/pml/owm/metric-si-prefixes" rel="noopener noreferrer" target="_blank">NIST's SI prefix definitions</a>, <Link href="/methodology" className="underline">our calculation methodology</Link> and the <Link href="/learn/how-to-read-a-peptide-vial" className="underline">vial-label guide</Link>.</p></section>
  </>}>
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7" aria-label="Mass conversion">
      <ConversionDirection value={entry.unit} onChange={changeDirection} options={MASS_DIRECTIONS} label="Mass conversion direction"/>
      {directionError&&<p role="alert" className="mb-3 text-sm text-destructive">{directionError}</p>}
      <div className="grid gap-5 sm:grid-cols-2">
        {([entry.unit, entry.unit === "mg" ? "mcg" : "mg"] as const).map(unit => <div key={unit}>
          <label htmlFor={`mass-${unit}`} className="block font-medium">{unit === "mg" ? "Milligrams (mg)" : "Micrograms (mcg)"}</label>
          <Input id={`mass-${unit}`} type="text" inputMode="decimal" autoComplete="off" spellCheck={false} maxLength={64} value={value(unit)}
            aria-invalid={result.kind === "error" && entry.unit === unit} aria-describedby="mass-help mass-status"
            onChange={e => {setEntry({ unit, text: e.target.value });setDirectionError("");}}
            onBlur={() => { if (result.kind === "value" && recorded.current!==result.mg) { recorded.current=result.mg; trackUsage("calculation_completed"); } }} className="mt-2 min-h-12 text-base" />
        </div>)}
      </div>
      <p id="mass-help" className="mt-3 text-sm text-muted-foreground">Use a decimal point, not a comma. Your number stays here while this tab is open.</p>
      <div id="mass-status" role="status" aria-live="polite" aria-atomic="true" className="mt-5 rounded-xl border border-border p-4 break-words [overflow-wrap:anywhere]">
        {result.kind === "value" ? <><p className="font-semibold">{result.mg} mg = {result.mcg} mcg</p><p className="mt-2 text-sm">{entry.unit === "mg" ? "Multiply mg by 1,000." : "Divide mcg by 1,000."} Same amount, different unit.</p></> : <p>{result.kind === "error" ? result.message : "Type a number in either box."}</p>}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">{result.kind==="value"&&<DownloadCalculationPdf variant="brand" record={{title:"Mass conversion",results:[`${result.mg} mg = ${result.mcg} mcg`],notes:["1 mg = 1,000 mcg. Same mass, different unit."]}}/>}<Button type="button" variant="outline" onClick={() => {setEntry({...entry,text:""});setDirectionError("");}}>Clear conversion</Button><Link className="inline-flex min-h-11 items-center underline" href="/tools/dose">Need the syringe line for a dose?</Link></div>
    </section>
  </CalculatorWorkspace>;
}
