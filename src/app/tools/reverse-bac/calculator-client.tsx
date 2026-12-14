"use client";
import { CalculationPanel } from "@/components/tools/calculation-panel";
import { positiveDecimal } from "@/lib/calc/number-text";
import { formatNumeric } from "@/lib/calc/format";
import { usePersistentState } from "@/lib/use-persistent-state";
export default function ReverseBacCalculatorPage(){
 const [mass,setMass]=usePersistentState("bacwater.tool.reverse.mass.v2","");const [amount,setAmount]=usePersistentState("bacwater.tool.reverse.amount.v2","");const [units,setUnits]=usePersistentState("bacwater.tool.reverse.units.v2","");
 const m=positiveDecimal(mass),a=positiveDecimal(amount),u=positiveDecimal(units);
 const volume=m!==null&&a!==null&&u!==null?m*(u/100)/(a/1000):null;
 const ready=a!==null&&m!==null&&a/1000<=m&&volume!==null&&Number.isFinite(volume)&&volume>=1e-12&&volume<=1e12;
 const text=!mass.trim()?"Enter the total from the vial label.":m===null?"Check the vial total. Enter a positive number and match mg or mcg.":!amount.trim()?"Enter the amount in one portion.":a===null?"Check the portion. Use a number greater than zero.":!units.trim()?"Enter the recorded scale reading or switch to mL.":u===null?"Check the scale reading. Use a number greater than zero.":a/1000>m?"One portion exceeds the whole vial. Check mg and mcg.":ready?`Hypothetical final volume: ${formatNumeric(volume!,8)} mL. Each mL would contain ${formatNumeric(m/volume!,8)} mg. The volume of water added cannot be calculated from these values.`:"Check the units. The result is outside the supported range.";
 return <CalculationPanel slug="reverse-bac" title="Check the final volume" description="Compare the vial total, one portion and a recorded scale reading. This estimates the final liquid volume. It cannot tell you how much water to add." fields={[{id:"reverse-mass",label:"Total mass",massUnit:"mg",text:mass,set:setMass,hint:"Copy the whole vial amount. Match the letters on the label."},{id:"reverse-amount",label:"Amount for one time",massUnit:"mcg",text:amount,set:setAmount,hint:"Copy the amount for one sample from your record."},{id:"reverse-units",label:"Hypothetical scale reading",scaleUnit:"units",text:units,set:setUnits,hint:"Use a known U-100 reading or switch to mL. Product IU are different."}]} result={{ready,text}} onClear={()=>{setMass("");setAmount("");setUnits("");}}>
 <h2 className="text-2xl font-serif">How this works</h2><p>The calculator divides the total amount by the amount in one portion. It multiplies that number by the volume of a portion to find the implied total volume.</p><p>This assumes the sample is evenly distributed. The result cannot verify a preparation method or the size of a container.</p>
 </CalculationPanel>;
}
