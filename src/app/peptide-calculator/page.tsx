import { productDisplayName } from "@/lib/partners/supplier-catalog";
import { withSocialMetadata } from "@/lib/seo/social-metadata";
import { CalculatorWorkspace } from "@/components/calculator/calculator-workspace";
import { safeJson } from "@/lib/seo/safe-json";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PlanForm } from "@/components/plan/plan-form";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { SoftwareAppJsonLd } from "@/components/common/software-app-json-ld";
import { FaqJsonLd } from "@/components/common/faq-json-ld";
import { AnswerBox } from "@/components/common/answer-box";
import { Callout } from "@/components/common/callout";
import { SITE_URL } from "@/lib/seo/schema";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";

const TITLE = "Peptide Calculator | BAC Water Reconstitution | BACwater.ai";
const DESCRIPTION =
  "Peptide calculator for reconstitution math. Check concentration, volume and scale units from your own numbers. Free to use, with no dose recommendations.";
const SUBHEAD =
  "Use this peptide calculator to check reconstitution math from your vial label and the final volume in your instructions. See concentration, mL, and U-100 units. Research arithmetic only. Not dosing advice.";

export const metadata: Metadata = withSocialMetadata({
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/peptide-calculator" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/peptide-calculator",
    type: "website",
    siteName: "BACwater.ai",
  },
});

// A curated set of high-search compounds for the ItemList / quick links.
const POPULAR = [
  { slug: "tirzepatide", label: "Tirzepatide" },
  { slug: "retatrutide", label: "Retatrutide" },
  { slug: "semaglutide", label: "Semaglutide" },
  { slug: "bpc-157", label: "BPC-157" },
  { slug: "tb-500", label: "TB-500" },
  { slug: "ipamorelin", label: "Ipamorelin" },
];

const FAQS = [
  {
    q: "What is a peptide calculator?",
    a: "A peptide calculator checks concentration and volume from the numbers you enter. It does not choose a dose, diluent or preparation method.",
  },
  {
    q: "How do you calculate peptide reconstitution?",
    a: "Concentration is the stated mass divided by the final liquid volume. The volume of liquid added and the final volume are not necessarily the same.",
  },
  {
    q: "How much bacteriostatic water should I add to a peptide vial?",
    a: "The calculator cannot determine that from a vial label. It requires an independently specified final volume and does not recommend how much liquid to add.",
  },
  {
    q: "How many syringe units is my measurement?",
    a: "The scale reading depends on the liquid volume and the scale you select. A scale reading alone does not tell you the mass or biological activity of a substance.",
  },
  {
    q: "Does this calculator tell me how much peptide to take?",
    a: "No. This tool checks arithmetic only. It cannot establish a safe amount, frequency or intended use.",
  },
];

export default function PeptideCalculatorPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-8 sm:pt-10 pb-12">
      <WebPageJsonLd
        name={TITLE}
        description={DESCRIPTION}
        url="/peptide-calculator"
        breadcrumb={[
          { name: "Home", url: "/" },
          { name: "Peptide Calculator", url: "/peptide-calculator" },
        ]}
      />
      <SoftwareAppJsonLd
        name="Peptide reconstitution calculator"
        description={DESCRIPTION}
        url="/peptide-calculator"
      />
      <FaqJsonLd items={FAQS} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJson({
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "Per-compound peptide calculators",
            itemListElement: POPULAR.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: `${productDisplayName(p.slug,p.label)} reconstitution calculator`,
              url: `${SITE_URL}/peptides/${p.slug}`,
            })),
          }),
        }}
      />

      <CalculatorWorkspace title="Peptide reconstitution calculator" description={SUBHEAD} backHref="/" help={<>
      {/* How it works: answer-first teaching, targets long-tail + AI overviews. */}
      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight">
          How the peptide calculator works
        </h2>
        <p className="mt-4 text-foreground/90 leading-relaxed">
          Use these checks to review the numbers in your calculation.
        </p>
        <ol className="mt-5 space-y-4">
          {[
            ["Check the inputs", "The product name identifies your entry. It does not set a dose or a preparation volume."],
            ["Check concentration", "Concentration uses total mass and final liquid volume. You can review both inputs in the result."],
            ["Read the units", "Mass, liquid volume and a scale reading describe different quantities. Check the unit beside each number."],
            ["Review the limits", "The portion count is a mathematical estimate. It cannot establish stability, storage time or suitability for use."],
          ].map(([t, b], i) => (
            <li key={i} className="flex gap-4">
              <span className="step-number step-number--filled text-[11px] shrink-0">{i + 1}</span>
              <div>
                <div className="font-medium">{t}</div>
                <p className="mt-0.5 text-sm text-muted-foreground leading-relaxed">{b}</p>
              </div>
            </li>
          ))}
        </ol>
        <Callout variant="note" className="mt-6" title="What this calculator does not decide">
          It does the math from your numbers. It never picks your dose, how often
          you use it, or whether a product is right for anyone.{" "}
          <Link href="/learn/what-you-cannot-know" className="font-medium underline underline-offset-4">
            What no calculation can verify.
          </Link>
        </Callout>
      </section>

      {/* Per-compound calculators (ItemList). */}
      <section className="mt-16">
        <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight">
          Calculators by compound
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground leading-relaxed">
          Each compound page combines a calculator with identity context,
          arithmetic examples and selected research where available.
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR.map((p) => (
            <Link
              key={p.slug}
              href={`/peptides/${p.slug}`}
              className="group flex items-center justify-between border border-border p-4 hover:bg-muted transition-colors"
            >
              <span className="font-medium">{productDisplayName(p.slug,p.label)}</span>
              <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:translate-x-0.5 transition-transform" />
            </Link>
          ))}
        </div>
        <div className="mt-4">
          <Link href="/peptides" className="text-sm font-medium underline underline-offset-4 decoration-border hover:decoration-foreground">
            All compounds
          </Link>
        </div>
      </section>

      {/* FAQ (FAQPage schema). */}
      <section className="mt-16 max-w-3xl">
        <h2 className="text-2xl sm:text-3xl font-serif font-medium tracking-tight">
          Peptide calculator FAQ
        </h2>
        <Accordion type="single" collapsible className="mt-4">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`faq-${i}`}>
              <AccordionTrigger>{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>

      {/* Related tools + guides. */}
      <section className="mt-14 border-t border-border pt-8 max-w-3xl">
        <h2 className="text-lg font-semibold tracking-tight">Related tools and guides</h2>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <Link href="/tools/bac-water" className="text-muted-foreground hover:text-foreground underline transition-colors">BAC water calculator</Link>
          <Link href="/tools/reverse-bac" className="text-muted-foreground hover:text-foreground underline transition-colors">Reverse BAC water calculator</Link>
          <Link href="/tools/syringe-units" className="text-muted-foreground hover:text-foreground underline transition-colors">Syringe unit converter</Link>
          <Link href="/learn/how-peptide-reconstitution-works" className="text-muted-foreground hover:text-foreground underline transition-colors">How mixing works</Link>
          <Link href="/learn/what-you-cannot-know" className="text-muted-foreground hover:text-foreground underline transition-colors">What you cannot know about your vial</Link>
        </div>
      </section>
      </>}>
        <PlanForm mode="beginner" />
      </CalculatorWorkspace>
    </div>
  );
}
