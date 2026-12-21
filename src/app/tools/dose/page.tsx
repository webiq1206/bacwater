import { withSocialMetadata } from "@/lib/seo/social-metadata";
import type { Metadata } from "next";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { FaqJsonLd } from "@/components/common/faq-json-ld";
import { SEARCH_SNIPPETS } from "@/lib/seo/search-appearance";
import { DOSE_FAQS } from "./faqs";
import CalculatorClient from "./calculator-client";

const PATH = "/tools/dose";
const { title: TITLE, description: DESCRIPTION } = SEARCH_SNIPPETS[PATH];
const crumbs = [
  { name: "Home", url: "/" },
  { name: "Calculators", url: "/tools" },
  { name: "mg and mcg to mL Calculator", url: PATH },
];

export const metadata: Metadata = withSocialMetadata({
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: { title: TITLE, description: DESCRIPTION, url: PATH, type: "website", siteName: "BACwater.ai" },
});

export default function Page() {
  return (
    <>
      <WebPageJsonLd name={TITLE} description={DESCRIPTION} url={PATH} breadcrumb={crumbs} />
      <FaqJsonLd items={[...DOSE_FAQS]} />
      <CalculatorClient />
    </>
  );
}
