import { ARTICLE_GUIDES } from "@/lib/learn/article-presentation";
import { productDisplayName, SUPPLIER_PRODUCTS } from "@/lib/partners/supplier-catalog";
import { PEPTIDES } from "@/lib/calc/peptides";
import { shortName, referenceDisplayName } from "@/lib/peptides/page-data";
import { COMPARISONS } from "@/lib/comparisons/content";
import { learnLanding } from "@/lib/learn/landing";
import { CONTENT_TYPES, TOPICS } from "@/lib/learn/taxonomy";

export const BRAND_ICON = "/icon";
export const BRAND_IMAGE_ALT = "BACwater.ai droplet logo beside a BAC water concentration calculator worksheet";
type Snippet = { title: string; description: string };

const BRAND_SUFFIX = " | BACwater.ai";
const PRODUCT_TITLE_TEMPLATE_SUFFIX = ": Research Explained Simply";

/** Keep product SERP titles unique and within 60 characters including the brand suffix. */
export function productSearchTitle(name: string): string {
  const templated = `${name}${PRODUCT_TITLE_TEMPLATE_SUFFIX}`;
  if (`${templated}${BRAND_SUFFIX}`.length <= 60) return templated;
  const shorter = `${name} Research`;
  if (`${shorter}${BRAND_SUFFIX}`.length <= 60) return shorter;
  return name;
}

/** Editorial copy, not inferred keyword volume or a promise of search placement. */
export const SEARCH_SNIPPETS: Record<string, Snippet> = {
  "/share-tools": { title: "Free Calculator Embed and Unit Reference Cards", description: "Add a free mg to mcg converter to your website, or share original unit reference cards. No account, API key or paid plan required." },
  "/embed": { title: "Embed a Free BAC Water Calculator on Your Site", description: "Copy one line of HTML to put the BAC water concentration, syringe unit or mg to mcg calculator on your own page. Free, no account, no tracking script." },
  "/": { title: "BAC Water Calculator | Peptide Reconstitution | BACwater.ai", description: "Free BAC water and peptide reconstitution calculator. Check concentration, mL and U-100 units from your own numbers. Live results, no signup." },
  "/peptide-calculator": { title: "Peptide Calculator | BAC Water Reconstitution | BACwater.ai", description: "Peptide calculator for reconstitution math. Turn vial mass, BAC water, and your target into mg/mL and syringe units. Free. No dose advice." },
  "/tools": { title: "Free BAC Water and Peptide Calculators", description: "Choose a free calculator for concentration, mg to mcg, U-100 units, volume or vial counts. Check formulas and make printable labels from saved calculations." },
  "/tools/bac-water": { title: "BAC Water Calculator: How Many mL to Mix", description: "Enter mass and a stated final volume (such as 2 mL) to check mg/mL concentration and U-100 syringe units. Live formulas, no signup. Research math only." },
  "/tools/mg-to-mcg": { title: "mg to mcg Converter: Milligrams to Micrograms", description: "Convert mg to mcg or mcg to mg instantly. See the 1,000-to-1 conversion, worked examples and a clear explanation of mass units. Free, no signup." },
  "/tools/syringe-units": { title: "Syringe Units Calculator: U-100 Units to mL", description: "Free syringe units calculator for U-100 scales: 100 units = 1 mL, so 1 unit = 0.01 mL. Convert units to mL or mL to units, with a chart. Math only." },
  "/tools/dose": { title: "mcg & mg to mL Calculator: Concentration Math", description: "Convert mcg or mg to mL and U-100 units from a known mg/mL concentration, or find mass from volume. Worked formulas and examples. Research math only." },
  "/tools/reverse-bac": { title: "Reverse BAC Water Calculator: Final Volume", description: "Calculate final liquid volume from stated mass, an entered amount and a U-100 scale reading. Check the formula; this does not choose a mixing recipe." },
  "/tools/supplies": { title: "Vial Count Calculator", description: "Calculate how many vials cover a known number of measurements using your stated vial amount and amount per measurement. No schedule is recommended." },
  "/tools/vial-labels": { title: "Printable Peptide Vial Labels: Free PDF Tool", description: "Create a PDF of small vial labels from a saved calculation. Choose label dimensions, include concentration and entered dates, then print at actual size." },
  "/peptides": { title: "Peptide Calculators and Compound References", description: "Find a peptide reconstitution calculator by compound. Check concentration examples, label units, original references and what the calculation cannot verify." },
  "/research-finder": { title: "Research Finder: Products, Studies & Tools", description: "Ask about research in plain language. Find related catalog products, linked studies, clear explanations and useful calculators." },
  "/recommendations": { title: "Research Peptides and BAC Water Directory", description: "Search research compounds, blends and BAC water products by name or format. Review product details and supplier links. Research only; affiliate disclosure." },
  "/faq": { title: "BAC Water FAQ: Ingredients, Storage and Math", description: "Get clear answers about BAC water ingredients, storage, final volume and syringe units, with links to product labeling and free calculation tools." },
  "/learn/glossary": { title: "BAC Water Glossary: mg, mcg, mL and U-100", description: "Look up BAC water, reconstitution, concentration, benzyl alcohol and syringe-scale terms. Understand label language without confusing mass and volume." },
  "/learn/bac-water-shelf-life": { title: "BAC Water Shelf Life: 28-Day Rule & Fridge", description: "Unopened BAC water lasts until its printed expiry at 68 to 77°F. Opened vials follow the 28-day CDC rule. See fridge vs. room temp storage and exceptions." },
  "/learn/bac-water-for-peptides": { title: "BAC Water for Peptides: Compatibility and Math", description: "Does a peptide need BAC water? Learn why formulation and product instructions come before concentration math, and which label details you need to check." },
  "/learn/where-to-buy-bacteriostatic-water": { title: "Where to Buy BAC Water: Product and Seller Checks", description: "Know what to check before buying bacteriostatic water: product identity, label, supplier license and traceability. BACwater.ai does not sell or verify products." },
  "/compare-calculators": { title: "Compare Peptide Calculators: Features and Limits", description: "Compare peptide calculators by inputs, formulas, saved plans and verification limits. Includes BACwater.ai's own tools, with ownership clearly disclosed." },
  "/methodology": { title: "Calculator Formulas, Units and Rounding Limits", description: "Check the concentration, mass, volume and syringe-scale formulas behind BACwater.ai. Follow worked examples and understand rounding and verification limits." },
  "/plan": { title: "Peptide Reconstitution Plan Builder", description: "Enter your stated amount and final liquid volume. Check concentration and scale readings, save a calculation or print a PDF. No dose or diluent is selected." },
  "/peptides/compare": { title: "BPC-157 vs TB-500: Labels and Evidence", description: "Compare BPC-157 and TB-500 identity, label units, linked references and calculation limits. Select other compounds to compare. No dosing recommendation." },
  "/sitemap": { title: "Site Map: Calculators, Compounds and Guides", description: "Find BACwater.ai calculators, compound references, BAC water guides and site policies in one organized directory." },
  "/learn": learnLanding({}, 0),
  "/learn/u-100-units-explained": { title: "Convert mL to Units on a U-100 Scale: Worked Table", description: "How to convert mL to U-100 units: multiply mL by 100. Worked table for 0.10, 0.25 and 0.50 mL, the reverse formula and three common unit mistakes." },
  "/learn/ml-to-units-table": { title: "How Many Units Is 1, 2, 3 or 5 mL? U-100 Table", description: "On a U-100 scale, units = mL × 100, so 1 mL is 100 units, 2 mL is 200 and 3 mL is 300. A table for 0.3 to 10 mL, with the reverse and capacity checks." },
  "/learn/bac-water-concentration-table": { title: "BAC Water Concentration Table: 5 to 50 mg", description: "No single BAC water volume fits every vial. See exact mg/mL for 5, 10, 20, 30 and 50 mg in 1 to 5 mL, with the formula. Math only." },
  "/learn/bac-water-preservative-percent": { title: "BAC Water Preservative Percent: 0.9% to mg/mL Math", description: "Benzyl alcohol at 0.9% is 9 mg/mL and 1.1% is 11 mg/mL. Convert a label percent to mg/mL and total mg per vial, with worked tables. Math only." },
  "/learn/mg-vs-mg-per-ml": { title: "mg vs mg/mL: Amount Is Not Concentration", description: "A vial labeled 10 mg states an amount, not a concentration. Learn the difference and the one division that connects mg to mg/mL." },
  "/learn/what-you-cannot-know": { title: "Peptide Calculator Limits: What Math Cannot Verify", description: "Understand why a calculation cannot verify vial identity, sterility, compatibility or shelf life. Learn which questions require product-specific evidence." },
  "/about": { title: "About BACwater.ai: Free Calculation Tools", description: "Learn about BACwater.ai's free concentration calculators, unit converters, saved calculations and printable labels, including the limits of these tools." },
  "/contact": { title: "Contact BACwater.ai: Calculator and Account Help", description: "Email hello@bacwater.ai about a calculator issue, a saved plan, account access, privacy, or the website." },
  "/editorial-policy": { title: "Editorial Policy: Sources and Corrections", description: "How BACwater.ai handles calculation methods, original sources, corrections and review limitations, while separating arithmetic from medical advice." },
  "/preferred-source": { title: "Choose BACwater.ai as a Preferred Google Source", description: "Learn how to look for BACwater.ai in Google's source preferences, what the setting changes and how to remove a preference later. Availability varies." },
  "/terms": { title: "BACwater.ai Terms of Service", description: "Read the terms for using BACwater.ai, including educational calculations, accuracy limitations and site usage." },
  "/privacy": { title: "BACwater.ai Privacy and Data Use", description: "See how BACwater.ai handles accounts, saved calculation plans, and optional analytics, including your privacy choices." },
  "/disclaimer": { title: "BACwater.ai Disclaimer and Calculation Limits", description: "Understand the educational and research limits of BACwater.ai. Calculations are not medical advice, and research products are not for human use." },
};

// Image rendering reuses existing facet copy. Actual index eligibility still
// depends on the live result count in /learn and is never changed here.
export const FACET_SNIPPETS: Record<string, Snippet> = Object.fromEntries([
  ...CONTENT_TYPES.map(t => learnLanding({ type: t.key }, 3)),
  ...TOPICS.map(t => learnLanding({ topic: t.key }, 3)),
  ...PEPTIDES.map(p => learnLanding({ peptide: p.slug }, 3, productDisplayName(p.slug, shortName(p.name)))),
].filter(p => p.indexable).map(p => [p.canonical, { title: p.title, description: p.description }]));

/** A bounded catalog prevents arbitrary/private text from becoming public image URLs. */
export function searchSnippet(path: string): Snippet | undefined {
  const guide = path.startsWith("/learn/") && Object.hasOwn(ARTICLE_GUIDES, path.slice(7)) ? ARTICLE_GUIDES[path.slice(7)] : undefined;
  if (guide) return { title: guide.title, description: guide.description };
  if (Object.hasOwn(SEARCH_SNIPPETS, path)) return SEARCH_SNIPPETS[path];
  if (Object.hasOwn(FACET_SNIPPETS, path)) return FACET_SNIPPETS[path];
  const product = SUPPLIER_PRODUCTS.find(p => path === `/products/${p.id}`);
  if (product) return { title: productSearchTitle(product.name), description: product.summary };
  const peptide = PEPTIDES.find(p => path === `/peptides/${p.slug}`);
  if (peptide) {
    // Search copy keeps the compound name searchers use alongside the partner's label.
    const name = referenceDisplayName(peptide.slug, shortName(peptide.name));
    return {
      title: peptide.slug === "custom" ? "Custom Peptide Reconstitution Calculator" : `${name} Reconstitution Calculator`,
      description: peptide.slug === "hcg"
        ? "Calculate hCG IU per mL and measurement volume from your label values. Product IU are not mg or U-100 syringe units. No dose or dilution is selected."
        : `Calculate ${peptide.slug === "custom" ? "peptide" : name} concentration, mL and U-100 units from your values. Review formulas and calculation limits. No dose or diluent is selected.`,
    };
  }
  const comparison = COMPARISONS.find(c => path === `/learn/vs/${c.slug}`);
  if (comparison) return { title: comparison.metaTitle, description: comparison.metaDescription };
}

export function shareImage(path: string) {
  const snippet = searchSnippet(path);
  return snippet
    ? { url: `/share-image?path=${encodeURIComponent(path)}`, width: 1200, height: 630, alt: `BACwater.ai droplet logo and ${snippet.title.replace(/ \| BACwater\.ai$/, "")} title card` }
    : { url: "/opengraph-image", width: 1200, height: 630, alt: BRAND_IMAGE_ALT };
}
