import Link from "next/link";
import { ArrowUpRight, FileCheck2 } from "lucide-react";
import { SUPPLIER_SOURCES, RESEARCH_ONLY_NOTICE, getSupplierCatalog, type DisplaySupplierProduct } from "@/lib/partners/supplier-catalog";
import { ProductSlider } from "./product-slider";
import { BacWaterFeature } from "./bac-water-feature";
import styles from "./recommendations.module.css";
export function ResearchSupplierSection({products=getSupplierCatalog()}:{products?:readonly DisplaySupplierProduct[]}) {
  const water=products.find(p=>p.id==="amino-h2o");
  return <section className={styles.section} data-supplier-shelf aria-label="Research supplier products">
    {water&&<div id="featured-water" style={{scrollMarginTop:100}}><BacWaterFeature product={water}/></div>}
    <div className={styles.intro}><div><h2>Research <em>products.</em></h2></div></div>
    <p className={styles.policy}>{RESEARCH_ONLY_NOTICE}{products.some(p=>p.paid)?" We may earn a commission from purchases through these links.":""} <Link href="/disclaimer" prefetch={false}>Read our disclaimer</Link>.</p>
    <ProductSlider water={water} products={products.filter(p=>p.id!=="amino-h2o")}/>
    <div className={styles.bottom}><a href={SUPPLIER_SOURCES.coa} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"><FileCheck2 size={17} aria-hidden="true"/>Check the supplier's lab reports</a><Link href="/recommendations">Browse all research products <ArrowUpRight size={17} aria-hidden="true"/></Link></div>
  </section>;
}
export function SupplierRecommendations(){return <ResearchSupplierSection/>;}
export function RecommendationsNavLink(){return <Link href="/recommendations" className="underline">Research supplies</Link>;}

/** Keep reference pages focused; the homepage and directory retain all products. */
export function ResearchDirectoryLink() {
  return <aside data-research-directory-link className="mx-auto mb-12 w-full max-w-5xl px-4 sm:px-6" aria-label="Research product directory">
    <div className="rounded-2xl border border-border bg-surface p-6 sm:flex sm:items-center sm:justify-between sm:gap-8">
      <div className="max-w-2xl">
        <h2 className="text-xl font-serif">Checking research supplies?</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Compare product details and labels in the complete directory. Research use only. We have not independently tested the products and may earn a commission from linked purchases.</p>
      </div>
      <Link href="/recommendations" className="mt-4 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-5 py-3 text-sm font-medium hover:bg-background focus-visible:outline-2 focus-visible:outline-offset-4 sm:mt-0">Browse research supplies <ArrowUpRight size={16} aria-hidden="true"/></Link>
    </div>
  </aside>;
}
