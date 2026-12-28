import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { productDisplayName } from "@/lib/partners/supplier-catalog";
import { ResearchHero } from "./research-hero";
import { ResearchUpdates } from "./research-updates";
import styles from "./research-home.module.css";

const tools = [
  { art:"mass", title:"Change mg to mcg", text:"Convert between milligrams and micrograms.", href:"/tools/mg-to-mcg" },
  { art:"volume", title:"Syringe units to mL", text:"Check a U-100 scale reading in milliliters.", href:"/tools/syringe-units" },
  { art:"label", title:"Print a vial label", text:"Make a reference label from your numbers.", href:"/tools/vial-labels" },
];
const guides = [
  { art:"a0", title:"BAC water vs sterile water", href:"/learn/vs/sterile-water" },
  { art:"a1", title:"What’s the difference between mg and mg/mL?", href:"/learn/mg-vs-mg-per-ml" },
  { art:"a2", title:"How to read a vial label", href:"/learn/how-to-read-a-peptide-vial" },
];
const references = [
  ["bpc-157","BPC-157"],["tb-500","TB-500"],["semaglutide","Semaglutide"],
  ["tirzepatide","Tirzepatide"],["retatrutide","Retatrutide"],["ghk-cu","GHK-Cu"],
];

export function ResearchHome({supplier}:{supplier?:ReactNode}) {
  return <div className={styles.home}>
    <ResearchHero/>
    <ResearchUpdates source="homepage" />
    <section id="toolkit" className={styles.row} aria-labelledby="toolkit-title">
      <div className={styles.heading}>
        <h2 id="toolkit-title">Quick <em>tools.</em></h2>
        <Link prefetch={false} href="/tools">All calculators <ArrowUpRight size={18} aria-hidden="true"/></Link>
      </div>
      <div className={styles.links}>
        {tools.map(tool=><Link prefetch={false} key={tool.href} href={tool.href} className={styles.tool}>
          <Image src={`/studio/${tool.art}.webp`} alt="" width={92} height={92} unoptimized/>
          <div><h3>{tool.title}</h3><p>{tool.text}</p></div>
          <ArrowUpRight size={20} aria-hidden="true"/>
        </Link>)}
      </div>
    </section>
    {supplier}
    <section className={styles.row} aria-labelledby="learn-title">
      <div className={styles.heading}>
        <h2 id="learn-title">Learning <em>center.</em></h2>
        <Link prefetch={false} href="/learn">All guides <ArrowUpRight size={18} aria-hidden="true"/></Link>
      </div>
      <div className={styles.links}>
        {guides.map(guide=><Link prefetch={false} key={guide.href} href={guide.href} className={styles.guide}>
          <Image src={`/studio/${guide.art}.webp`} width={620} height={620} alt="" unoptimized/>
          <div><h3>{guide.title}</h3><ArrowUpRight size={20} aria-hidden="true"/></div>
        </Link>)}
      </div>
    </section>
    <section className={styles.references} aria-labelledby="reference-title">
      <div><h2 id="reference-title">Compound <em>references.</em></h2>
        <p>Look up a name and review the available sources. Listings do not imply a recommendation.</p>
        <div className={styles.index}>
          <Link prefetch={false} href="/peptides">All compounds</Link>
          <Link prefetch={false} href="/peptides/compare">Compare label context</Link>
        </div>
      </div>
      <div className={styles.names}>{references.map(([slug,label])=>
        <Link prefetch={false} key={slug} href={`/peptides/${slug}`}>{productDisplayName(slug,label)}<ArrowUpRight size={17} aria-hidden="true"/></Link>
      )}</div>
    </section>
  </div>;
}
