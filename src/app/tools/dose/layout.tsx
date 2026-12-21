import type { ReactNode } from "react";
import { SoftwareAppJsonLd } from "@/components/common/software-app-json-ld";
import { SEARCH_SNIPPETS } from "@/lib/seo/search-appearance";

const PATH = "/tools/dose";
const { title, description } = SEARCH_SNIPPETS[PATH];

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <>
      <SoftwareAppJsonLd name={title} description={description} url={PATH} />
      {children}
    </>
  );
}
