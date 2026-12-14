import { withSocialMetadata } from "@/lib/seo/social-metadata";
import type { Metadata } from "next";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { SoftwareAppJsonLd } from "@/components/common/software-app-json-ld";
import { HeroMathContext } from "@/components/brand/hero-math-context";
import {RememberQuestions} from "@/components/partners/browse-tools";
import { ResearchHome } from "@/components/brand/research-home";
import { SupplierRecommendations } from "@/components/partners/supplier-recommendations";
import { SEARCH_SNIPPETS } from "@/lib/seo/search-appearance";
const { title, description } = SEARCH_SNIPPETS["/"];
export const metadata: Metadata = withSocialMetadata({
  title: { absolute: title }, description, alternates: { canonical: "/" },
  openGraph: { title, description, url: "/", type: "website", siteName: "BACwater.ai" },
  twitter: { card: "summary_large_image", title, description }
});
export default function HomePage() { return <>
  <WebPageJsonLd name="BAC Water Calculator" description={description} url="/" />
  <SoftwareAppJsonLd name="BAC Water Calculator" description="Free peptide reconstitution math: concentration, entered-amount volume and U-100 scale conversion. No dose or mixing instructions are selected." url="/" />
  <ResearchHome supplier={<SupplierRecommendations/>} />
  <HeroMathContext />
  <section aria-labelledby="help-topics" className="mx-auto mb-14 max-w-5xl px-5">
    <RememberQuestions/>
    <h2 id="help-topics" className="mb-4 font-serif text-3xl">Common questions</h2>
    {[
      ["Where can I find my last calculation?","Return in the same tab to continue a draft. Choose Save my plan for a separate record in My Plans. On a shared device, leave Remember off."],
      ["What if I don’t know a number?","Leave it blank and check your label or lab record. The calculator can’t pick missing amounts for you."],
      ["What does batch testing tell me?","A report can tell you what was measured in a sample from one batch. It cannot prove that the product has a health benefit."],
      ["Where do purchases happen?","Buy opens the supplier’s website in a new tab. The supplier handles pricing, orders and delivery. We may earn a commission without adding a markup."]
    ].map(([q,a],i)=><details key={q} data-remember-question={i} className="border-b py-1"><summary className="cursor-pointer py-4 font-medium">{q}</summary><p className="max-w-prose pb-4 leading-relaxed">{a}</p></details>)}
    <a className="mt-4 inline-block py-3 underline" href="/faq">All questions</a>
  </section>
</>; }
