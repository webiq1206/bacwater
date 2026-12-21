import { ResearchFinderPageView } from "@/components/search/research-finder";
import { withSocialMetadata } from "@/lib/seo/social-metadata";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { SEARCH_SNIPPETS } from "@/lib/seo/search-appearance";
const PATH = "/research-finder";
const { title, description } = SEARCH_SNIPPETS[PATH];
export const metadata=withSocialMetadata({title,description,alternates:{canonical:PATH}});
export default function ResearchFinderPage(){return <><WebPageJsonLd name={title} description={description} url={PATH}/><ResearchFinderPageView/></>;}
