import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HeroCalculator } from "./hero-calculator";
import styles from "./research-hero-restored.module.css";

export function ResearchHero() {
  return (
    <section id="quick-calculator" className={styles.hero} aria-labelledby="home-title"
      data-home-hero data-hero-design="editorial-live">
      <div className={styles.art} aria-hidden="true">
        <Image src="/studio/water.webp" alt="" width={1536} height={1024} preload unoptimized />
      </div>
      <div className={styles.column}>
        <div className={styles.copy}>
          <h1 id="home-title">BAC water <em>calculator.</em></h1>
          <p>Check concentration, volume and scale units from your numbers. <span>Research arithmetic only.</span></p>
        </div>
        <HeroCalculator />
        <div className={styles.more}>
          <span>Free to use. No account needed.</span>
          <Link href="/tools/bac-water">Open the BAC water calculator <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  );
}
