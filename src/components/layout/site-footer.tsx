import { RecommendationsNavLink } from "@/components/partners/supplier-recommendations";
import Link from "next/link";
import { Wordmark } from "@/components/brand/wordmark";
import { SupplierWaterLink } from "@/components/partners/supplier-context";
import { POSITIONING_STATEMENT } from "@/lib/positioning";
import { PreferredSourceButton } from "@/components/common/preferred-source-button";
import { Info } from "lucide-react";
import { RESEARCH_DISCLAIMER, FDA_DISCLAIMER, AFFILIATE_DISCLAIMER } from "@/lib/disclaimer";

const FOOTER = {
  Product: [
    { href: "/research-finder", label: "Research assistant" },
    { href: "/peptide-calculator", label: "Peptide Calculator" },
    { href: "/plan", label: "Build My Plan" },
    { href: "/peptides", label: "Compound guide" },
    { href: "/tools", label: "Calculators" },
    { href: "/share-tools", label: "Free embeds & reference cards" },
    { href: "/tools/reverse-bac", label: "Reverse Calculator" },
    { href: "/tools/vial-labels", label: "Vial Labels" },
  ],
  Learn: [
    { href: "/learn", label: "Learning Center" },
    { href: "/learn/what-is-bac-water", label: "What is BAC Water?" },
    { href: "/learn/bac-water-for-peptides", label: "BAC Water for Peptides" },
    { href: "/learn/how-peptide-reconstitution-works", label: "How reconstitution works" },
    { href: "/learn/bac-water-shelf-life", label: "Shelf life & storage" },
    { href: "/learn/vs/sterile-water", label: "BAC water vs sterile water" },
    { href: "/learn/where-to-buy-bacteriostatic-water", label: "Where to buy BAC water" },
    { href: "/learn/glossary", label: "Glossary" },
    { href: "/faq", label: "FAQ" },
  ],
  Company: [
    { href: "/about", label: "About" },
  { href: "/methodology", label: "How the math works" },
    { href: "/preferred-source", label: "About Google Favorites" },
    { href: "/sitemap", label: "Site map" },
    { href: "/contact", label: "Contact" },
    { href: "/editorial-policy", label: "How we check content" },
    { href: "/terms", label: "Terms" },
    { href: "/privacy", label: "Privacy" },
    { href: "/disclaimer", label: "Disclaimer" },
  ],
};

export function SiteFooter() {
  return (
    <footer className="section-dark mt-6 [overflow-wrap:anywhere]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-16">
        <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          <div className="col-span-2 max-w-sm lg:col-span-1">
            <Link href="/" aria-label="BACwater.ai home"><Wordmark inverse/></Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              Put in your label numbers. See the math. Save a copy. Free tools for clear calculations.
            </p>
            {/* Sitewide preferred-sources entry point. The "link" variant is a
                plain deeplink to Google's source preferences tool, so the
                footer costs no third-party script on every page view; the
                Google-rendered button lives on /preferred-source. */}
            <PreferredSourceButton
              variant="link"
              className="mt-5"
              label="Find BACwater.ai in Google Favorites"
              linkClassName="text-xs"
            />
          </div>
          {Object.entries(FOOTER).map(([title, links]) => (
            <div key={title} className="min-w-0">
              <div className="eyebrow" style={{ color: "var(--color-accent-guide)" }}>{title}</div>
              <ul className="mt-3 space-y-2 text-sm">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      prefetch={l.href === "/disclaimer" ? false : undefined}
                      className="text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-start gap-6"><SupplierWaterLink compact/><RecommendationsNavLink /></div>
        <aside aria-labelledby="footer-research-notice" className="mt-10 rounded-2xl border border-white/20 border-l-4 border-l-[var(--color-accent-guide)] bg-white/5 p-5 sm:p-6">
          <h2 id="footer-research-notice" className="flex items-center gap-2 text-base font-semibold"><Info size={19} aria-hidden="true"/> Research, FDA & affiliate notice</h2>
          <div className="mt-3 grid gap-3 text-sm leading-relaxed text-white/85 lg:grid-cols-3"><p>{RESEARCH_DISCLAIMER}</p><p>{FDA_DISCLAIMER}</p><p>{AFFILIATE_DISCLAIMER}</p></div>
          <Link href="/disclaimer" prefetch={false} className="mt-4 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">Read the full disclaimer</Link>
        </aside>
        <div className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            © {new Date().getFullYear()} BACwater.ai. All rights reserved.
          </div>
          <div className="max-w-2xl md:text-right">
            {POSITIONING_STATEMENT}{" "}
            <Link href="/disclaimer" prefetch={false} className="underline hover:text-foreground">
              Full disclaimer
            </Link>
            .
          </div>
        </div>
      </div>
    </footer>
  );
}
