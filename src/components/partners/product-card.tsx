import Link from "next/link";
import { Calculator } from "lucide-react";
import { researchCategory } from "@/lib/partners/research-categories";
import { RESEARCH_ONLY_NOTICE, productCalculatorPath, type DisplaySupplierProduct } from "@/lib/partners/supplier-catalog";
import { ProductArtwork, partnerLabels, productTint } from "./product-artwork";
import { ProductCardPurchase } from "./product-purchase";
import { ProductQuickView } from "./product-quick-view";
import styles from "./product-card.module.css";

export function ProductCard({product, calculator = false}: {product: DisplaySupplierProduct; calculator?: boolean}) {
  const { id, name, label, summary, kind } = product;
  const category = researchCategory(id);
  const descriptor = partnerLabels[id] ? "Sold as " + partnerLabels[id] : kind === "spray" ? "Research mist" : label;
  return <>
    <div className={styles.identity} style={productTint(id)}>
      <div className={styles.heading}>
        {category.id !== "additional" && <p className={styles.category}>{category.label}</p>}
        <h3><Link prefetch={false} href={"/products/" + id}>{name}</Link></h3>
        <p className={styles.format}>{descriptor}</p>
      </div>
      <ProductQuickView product={product} imageTrigger className={styles.preview}><ProductArtwork product={product}/></ProductQuickView>
    </div>
    <div className={styles.body}>
      <p className={styles.summary}>{summary}</p>
      <div className={styles.actions}>
        <ProductQuickView product={product} className={styles.action}/>
        {calculator && <Link className={styles.action} prefetch={false} href={productCalculatorPath(id)}
          aria-label={"Use " + name + " in calculator"}><Calculator size={16} aria-hidden="true"/>Calculator</Link>}
      </div>
      <p className={styles.notice}>{RESEARCH_ONLY_NOTICE}</p>
      <ProductCardPurchase product={product}/>
    </div>
  </>;
}
