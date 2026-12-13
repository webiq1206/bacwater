import { productDisplayName } from "@/lib/partners/supplier-catalog";
import { withSocialMetadata } from "@/lib/seo/social-metadata";
import { safeJson } from "@/lib/seo/safe-json";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Lightbulb, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { getCatalogCached, type LearnEntry } from "@/lib/learn/catalog";
import {
  CONTENT_TYPES,
  TOPICS,
  CONTENT_TYPE_LABEL,
  TOPIC_LABEL,
  isContentType,
  isTopic,
} from "@/lib/learn/taxonomy";
import { PEPTIDES, type PeptideCategory } from "@/lib/calc/peptides";
import { shortName } from "@/lib/peptides/page-data";
import { learnLanding } from "@/lib/learn/landing";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://bacwater.ai";

/** Compound references grouped by research area, in plain words. */
const COMPOUND_GROUPS: Array<{ label: string; categories: PeptideCategory[] }> = [
  { label: "Metabolic research", categories: ["metabolic"] },
  { label: "Tissue and repair research", categories: ["healing"] },
  { label: "Growth hormone research", categories: ["growth"] },
  { label: "Skin and pigmentation research", categories: ["cosmetic"] },
  { label: "Brain research", categories: ["cognitive"] },
  { label: "Reproductive research", categories: ["reproductive"] },
  { label: "Aging and mitochondria research", categories: ["longevity"] },
  { label: "Other", categories: ["other"] },
];

type SP = Record<string, string | string[] | undefined>;

function one(v: string | string[] | undefined): string | undefined {
  const s = Array.isArray(v) ? v[0] : v;
  return s && s.trim() ? s.trim() : undefined;
}

interface ActiveFilters {
  type?: string;
  topic?: string;
  peptide?: string;
  q?: string;
}

function parseFilters(sp: SP): ActiveFilters {
  const type = one(sp.type);
  const topic = one(sp.topic);
  const peptide = one(sp.peptide);
  const q = one(sp.q);
  return {
    type: type && isContentType(type) ? type : undefined,
    topic: topic && isTopic(topic) ? topic : undefined,
    peptide: peptide && PEPTIDES.some((p) => p.slug === peptide) ? peptide : undefined,
    q,
  };
}

function hrefWith(active: ActiveFilters, changes: Partial<ActiveFilters>): string {
  const merged = { ...active, ...changes };
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
  const qs = params.toString();
  return qs ? `/learn?${qs}` : "/learn";
}

function applyFilters(catalog: LearnEntry[], f: ActiveFilters): LearnEntry[] {
  const q = f.q?.toLowerCase();
  return catalog.filter((e) => {
    if (f.type && e.contentType !== f.type) return false;
    if (f.topic && !e.topicTags.includes(f.topic as never)) return false;
    if (f.peptide && !e.peptideTags.includes(f.peptide)) return false;
    if (q && !`${e.title} ${e.excerpt}`.toLowerCase().includes(q)) return false;
    return true;
  });
}

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const filters = parseFilters(await searchParams);
  const catalog = await getCatalogCached();
  const landing = learnLanding(filters, applyFilters(catalog, filters).length,
    shortName(PEPTIDES.find(p => p.slug === filters.peptide)?.name || filters.peptide || ""));
  return withSocialMetadata({
    title: landing.title, description: landing.description,
    alternates: { canonical: landing.canonical },
    robots: { index: landing.indexable, follow: true },
    openGraph: { title: landing.title, description: landing.description, url: landing.canonical, type: "website", siteName: "BACwater.ai" },
  });
}

export default async function LearnPage({
  searchParams,
}: {
  searchParams: Promise<SP>;
}) {
  const f = parseFilters(await searchParams);
  const catalog = await getCatalogCached();
  const results = applyFilters(catalog, f);
  const activeCount = [f.type, f.topic, f.peptide, f.q].filter(Boolean).length;

  const peptideOptions = PEPTIDES.filter((p) => p.slug !== "custom");

  const landing = learnLanding(f, results.length,
    shortName(PEPTIDES.find(p => p.slug === f.peptide)?.name || f.peptide || ""));
  const schemaUrl = `${SITE_URL}${landing.canonical}`;
  const schemaName = landing.title;
  const schemaDescription = landing.description;

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 pt-12 sm:pt-16 pb-24 sm:pb-32 xl:max-w-6xl">
      <WebPageJsonLd
        name={schemaName}
        description={schemaDescription}
        url={schemaUrl}
        breadcrumb={[
          { name: "Home", url: "/" },
          { name: "Learning center", url: "/learn" },
        ]}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJson({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: schemaName,
            url: schemaUrl,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: results.slice(0, 30).map((e, i) => ({
                "@type": "ListItem",
                position: i + 1,
                url: `${SITE_URL}${e.url}`,
                name: e.title,
              })),
            },
          }),
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Learning center", href: "/learn" },
        ]}
      />
      <div className="max-w-3xl">
        <div className="eyebrow">Learning center</div>
        <h1 className="mt-2 text-4xl sm:text-5xl font-serif font-medium tracking-tight">
          {landing.title}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {landing.description}
        </p>
      </div>

      {activeCount === 0 && <nav className="mt-7 grid gap-3 sm:grid-cols-2" aria-label="Learn by task">{[
        ["Read a label", "/learn/how-to-read-a-peptide-vial", "Identify total amount, concentration and volume."],
        ["Check units", "/learn/what-syringe-units-mean", "Separate mg, mcg, mL and U-100 markings."],
        ["Understand storage", "/learn/bac-water-shelf-life", "Find the instructions for the exact container."],
        ["Compare water products", "/learn?type=comparison", "Understand ingredients and label terminology."],
      ].map(([label,href,copy],i) => <Link key={href} href={href} className="bac-reading-tile"><img src={`/studio/a${[2,1,0,3][i]}.webp`} width={112} height={112} alt=""/><div><strong>{label}</strong><p className="mt-2 text-sm text-muted-foreground">{copy}</p></div></Link>)}</nav>}
      {activeCount === 0 && (
        <div className="mt-8 callout-panel">
          <div className="flex items-start gap-3">
            <Lightbulb className="h-5 w-5 accent-check mt-0.5 shrink-0" />
            <div>
              <div className="font-medium text-foreground">
                Not sure where to start?
              </div>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                First time? Start with{" "}
                <Link
                  href="/learn/what-is-bac-water"
                  className="text-foreground font-medium underline"
                >
                  &ldquo;What is BAC Water?&rdquo;
                </Link>{" "}
                then{" "}
                <Link
                  href="/learn/how-peptide-reconstitution-works"
                  className="text-foreground font-medium underline"
                >
                  &ldquo;How Reconstitution Works.&rdquo;
                </Link>{" "}
                Looking for a specific peptide? Browse our{" "}
                <Link
                  href="/peptides"
                  className="text-foreground font-medium underline"
                >
                  per-peptide guides
                </Link>
                .
              </p>
            </div>
          </div>
        </div>
      )}

      {activeCount === 0 && (
        <Link
          href="/learn/what-you-cannot-know"
          className="section-dark group mt-6 block rounded-2xl p-6 sm:p-8 transition-opacity hover:opacity-95"
        >
          <div className="flex items-start justify-between gap-6">
            <div>
              <div className="eyebrow" style={{ color: "var(--color-accent-guide)" }}>
                Know the limits
              </div>
              <div className="mt-2 text-xl sm:text-2xl font-serif tracking-tight text-foreground">
                What you cannot know about your vial
              </div>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground leading-relaxed">
                The math here is exact for the numbers you type. It cannot tell
                you what is actually in the powder or verify its sterility,
                compatibility or stability. Learn which checks require evidence
                beyond a calculator.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-foreground group-hover:gap-2.5 transition-all">
                Read it <ArrowRight className="h-4 w-4" />
              </div>
            </div>
          </div>
        </Link>
      )}

      {/*
        Catalog: filters on the left, results on the right. The filters used to
        sit above the grid, so scrolling into the results left them off screen
        and changing one meant scrolling back. Every chip is still a plain link
        to a real ?type= / ?topic= URL, so the indexable filtered pages are
        untouched: this is layout only.
      */}
      <div className="mt-8 grid gap-6 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start">
      <aside className="rounded-2xl border border-border bg-surface p-5 lg:sticky lg:top-24" aria-label="Filter guides">
        {/* Search + product: a GET form so the resulting URLs are real. */}
        <form method="get" action="/learn" data-clarity-mask="true" className="space-y-3">
          {f.type && <input type="hidden" name="type" value={f.type} />}
          {f.topic && <input type="hidden" name="topic" value={f.topic} />}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              name="q"
              defaultValue={f.q ?? ""}
              placeholder="Search guides"
              className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm"
              aria-label="Search"
            />
          </div>
          <select
            name="peptide"
            defaultValue={f.peptide ?? ""}
            className="h-11 w-full rounded-full border border-input bg-card px-4 text-sm"
            aria-label="Filter by peptide"
          >
            <option value="">All products</option>
            {peptideOptions.map((p) => (
              <option key={p.slug} value={p.slug}>
                {productDisplayName(p.slug, shortName(p.name))}
              </option>
            ))}
          </select>
          <Button type="submit" variant="brand" className="h-11 w-full rounded-full">
            <Search className="h-4 w-4" aria-hidden="true" /> Search
          </Button>
        </form>

        <div className="mt-6 space-y-5 border-t border-border pt-5">
          <FilterGroup label="Type">
            {/* The "Safety" type redirects to the Safety topic, so it is listed once, under Topic. */}
            {CONTENT_TYPES.filter((c) => c.key !== "safety" || f.type === "safety").map((c) => (
              <Chip
                key={c.key}
                href={hrefWith(f, { type: f.type === c.key ? undefined : c.key })}
                active={f.type === c.key}
              >
                {c.label}
              </Chip>
            ))}
          </FilterGroup>

          <FilterGroup label="Topic">
            {TOPICS.map((t) => (
              <Chip
                key={t.key}
                href={hrefWith(f, { topic: f.topic === t.key ? undefined : t.key })}
                active={f.topic === t.key}
              >
                {t.label}
              </Chip>
            ))}
          </FilterGroup>
        </div>

        {activeCount > 0 && (
          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <div className="text-sm text-muted-foreground">
              {results.length} result{results.length === 1 ? "" : "s"}
            </div>
            <Link
              href="/learn"
              className="inline-flex min-h-11 items-center gap-1 text-sm font-medium text-foreground hover:underline"
            >
              <X className="h-4 w-4" aria-hidden="true" /> Clear filters
            </Link>
          </div>
        )}
      </aside>

      {/* Results */}
      <div>
      {results.length > 0 ? (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          {(activeCount ? results : results.filter(e => e.source !== "peptide")).map((e) => (
            <li key={e.id}>
              <Link
                href={e.url}
                className="group block h-full rounded-2xl border border-border bg-card p-6 transition-colors hover:bg-muted"
              >
                <div className="text-[10px] uppercase tracking-wide text-muted-foreground font-medium">
                  {CONTENT_TYPE_LABEL[e.contentType] ?? e.contentType}
                </div>
                <span className="mt-1 block text-base font-medium group-hover:underline">
                  {e.title}
                </span>
                {e.excerpt && (
                  <p className="mt-2 text-sm text-muted-foreground line-clamp-3">
                    {e.excerpt}
                  </p>
                )}
                <div
                  className="mt-4 inline-flex items-center gap-1 text-sm font-medium group-hover:gap-2 transition-all"
                  style={{ color: "var(--color-accent-guide)" }}
                >
                  Read <ArrowRight className="h-4 w-4" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center">
          <div className="font-medium text-foreground">No matches</div>
          <p className="mt-1 text-sm text-muted-foreground">
            Try fewer filters or a different search.{" "}
            <Link href="/learn" className="text-foreground font-medium underline">
              Clear filters
            </Link>
            .
          </p>
        </div>
      )}

      </div>
      </div>
      {activeCount === 0 && (
        <section className="mt-12" id="compound-references" aria-labelledby="compound-references-title">
          <h2 id="compound-references-title" className="text-2xl font-serif">Compound references</h2>
          <p className="mt-2 text-muted-foreground">What each product is, what the research says, and the right calculator for it.</p>
          <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
            {COMPOUND_GROUPS.map((group) => {
              const items = PEPTIDES.filter((p) => p.slug !== "custom" && group.categories.includes(p.category));
              if (!items.length) return null;
              return (
                <div key={group.label}>
                  <h3 className="text-xs font-semibold uppercase tracking-[.08em] text-muted-foreground">{group.label}</h3>
                  <ul className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
                    {items.map((p) => (
                      <li key={p.slug}>
                        <Link href={`/peptides/${p.slug}`} className="group flex min-h-12 items-center justify-between gap-3 px-4 py-3 text-sm font-medium hover:bg-muted first:rounded-t-2xl last:rounded-b-2xl">
                          <span>{p.slug === "glow-blend" ? "GLOW" : productDisplayName(p.slug, shortName(p.name))}<span className="sr-only"> compound reference</span></span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
          <p className="mt-6 text-sm text-muted-foreground">
            Not on the list?{" "}
            <Link href="/peptides/custom" className="font-medium text-foreground underline underline-offset-4">Use the calculator for any product</Link>
            {" "}or{" "}
            <Link href="/peptides" className="font-medium text-foreground underline underline-offset-4">see all compounds</Link>.
          </p>
        </section>
      )}
      <div className="mt-12 section-dark rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
        <div>
          <div className="font-medium text-foreground">Done reading?</div>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose your product, then check the numbers from its label and instructions.
          </p>
        </div>
        <Button asChild variant="brand" className="shrink-0">
          <Link href="/plan">
            Choose a product <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}

function FilterGroup({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" aria-label={label}>
      <div className="text-xs font-semibold uppercase tracking-[.08em] text-muted-foreground">{label}</div>
      <div className="mt-2.5 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "true" : undefined}
      className={
        active
          ? "inline-flex min-h-9 items-center rounded-full border border-foreground bg-foreground px-3.5 py-1.5 text-sm font-medium text-background"
          : "inline-flex min-h-9 items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-sm text-foreground transition-colors hover:border-foreground/40 hover:bg-muted"
      }
    >
      {children}
    </Link>
  );
}
