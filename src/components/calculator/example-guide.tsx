"use client";

import { useRef, useState } from "react";
import { BookOpen, ArrowRight } from "lucide-react";
import { DialogClose, Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import styles from "./example-guide.module.css";

type Step = [source:string, value:string, explanation:string];
const total:Step=["Sample A · label","12 mg","The whole container holds 12 milligrams. Copy the number and match its unit."];
const portion:Step=["Sample record · one portion","3 mg","This is the amount in one sample. Check that it is no more than the total."];
const volume:Step=["Sample record · final volume","6 mL","All the liquid together measures 6 milliliters. Container size and water added can be different."];
const strength:Step=["Amount in each mL","2 mg/mL","12 mg divided by 6 mL gives 2 mg in each milliliter."];
const sample:Step=["Amount and volume","3 mg = 1.5 mL","Each mL holds 2 mg. Dividing 3 by 2 gives 1.5 mL. In reverse, multiply 1.5 by 2 to get 3 mg."];
const guides:Record<string,Step[]>={
 basic:[total,portion,volume,strength,sample],
 "bac-water":[total,["Optional amount","Leave blank","For strength alone, skip this field. You can enter a known amount later to see its volume."],volume,strength],
 "mg-to-mcg":[["Sample label","0.4 mg","Read the letters beside the number. Start in the box marked mg."],["Same amount in smaller units","400 mcg","Multiply by 1,000 to go from mg to mcg. Type in the other box to go back."]],
 "syringe-units":[["Example scale","U-100","Check the scale name. This conversion only works for U-100. Product IU measure something different."],["Two ways to read a volume","100 units = 1 mL","Divide the U-100 number by 100 for mL. To go back, multiply mL by 100."]],
 dose:[["Sample label · strength","2 mg/mL","Look for the slash. It means each milliliter contains 2 mg."],portion,sample],
 supplies:[total,portion,["Whole portions per vial","4 portions","12 divided by 3 gives four whole portions, before any losses."],["Example inventory · 9 portions","3 vials","Two vials cover eight portions. The ninth uses part of a third vial, so the count rounds up."]],
 "reverse-bac":[total,["Sample record · portion","1 mg","Keep the total and the amount in one sample separate. 12 mg contains twelve equal 1 mg portions."],["Recorded U-100 reading","50 units = 0.5 mL","This example uses an existing reading. Divide by 100 to get its volume in mL."],["Calculated final volume","6 mL","Twelve portions of 0.5 mL total 6 mL. The calculation cannot tell you how much water to add."]],
 water:[["Sample inventory","3 containers","Count whole containers. Enter a whole number without decimals."],["Volume per container","4 mL","Three containers of 4 mL represent 12 mL in total."],["Bottle label · 10 mL","2 bottles","One 10 mL bottle cannot cover 12 mL. Count the next whole bottle too."]],
 blend:[["Blend label · combined amount","12 mg total","Choose the combined total if that is all the label gives. Only use separate amounts when the label lists each one."],volume,["Combined strength","2 mg/mL","Each mL contains 2 mg of the blend. The total alone cannot tell you the amount of any one ingredient."]],
 spray:[["Sample label","2 mg/mL","Read the amount per mL for the whole solution or a named ingredient. Keep the same choice throughout."],["Sample record","1.5 mL","Use a known liquid volume. A spray count alone does not tell you the volume."],["Amount in the sample","3 mg","Multiply 2 mg per mL by 1.5 mL. The answer describes the sample only."]],
 hcg:[["Example label","120 IU","IU measures product activity. Keep IU separate from mg and U-100 scale markings."],["One sample","30 IU","The sample record shows one quarter of the total IU."],volume,["Volume of this sample","1.5 mL","A quarter of the total 6 mL is 1.5 mL. There is no universal conversion from IU to mg."]]
};

export function ExampleGuide({kind="basic"}:{kind?:string}){
 const [index,setIndex]=useState(0);
 const heading=useRef<HTMLHeadingElement>(null);
 const steps=guides[kind]??guides.basic;
 const [label,value,description]=steps[index]??steps[0];
 const last=index>=steps.length-1;
 function go(i:number){setIndex(i);requestAnimationFrame(()=>heading.current?.focus())}
 return <Dialog onOpenChange={open=>{if(open)setIndex(0)}}>
  <DialogTrigger asChild><button className={styles.trigger} type="button"><BookOpen size={16} aria-hidden/>Show example</button></DialogTrigger>
  <DialogContent className={styles.dialog} data-example-guide="" onOpenAutoFocus={e=>{e.preventDefault();heading.current?.focus()}}>
   <div className={styles.body}>
    <DialogTitle>Practice example</DialogTitle>
    <DialogDescription>These numbers are fictional. Your entries stay as they are.</DialogDescription>
    <h3 ref={heading} tabIndex={-1}>Step {index+1} of {steps.length}</h3>
    <div aria-live="polite" aria-atomic="true"><figure><figcaption>{label}</figcaption><strong>{value}</strong></figure>
    <p>{description}</p></div>
   </div>
   <div className={styles.controls}>
    {index>0&&<button type="button" onClick={()=>go(index-1)}>Previous</button>}
    {last?<DialogClose asChild><button type="button">Finish example</button></DialogClose>:<button type="button" onClick={()=>go(index+1)}>Next step <ArrowRight size={16} aria-hidden/></button>}
   </div>
  </DialogContent>
 </Dialog>
}
