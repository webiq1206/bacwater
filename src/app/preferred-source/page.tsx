import { withSocialMetadata } from "@/lib/seo/social-metadata";
import Link from "next/link";
import { Breadcrumbs } from "@/components/common/breadcrumbs";
import { WebPageJsonLd } from "@/components/common/webpage-json-ld";
import { PreferredSourceButton } from "@/components/common/preferred-source-button";
import { preferredSourceDeeplink } from "@/lib/preferred-source";
const title = "How to Find BACwater.ai in Google Favorites";
const description = "Look for BACwater.ai in Google Favorites, see what the setting changes for you and learn how to remove it. Google controls which sites are available.";
export const metadata = withSocialMetadata({ title, description, alternates: { canonical: "/preferred-source" }, openGraph: { title, description, url: "/preferred-source", type: "website" } });
export default function PreferredSourcePage() {
  return <article className="mx-auto max-w-3xl px-4 sm:px-6 pt-10 sm:pt-16 pb-20">
    <WebPageJsonLd name={title} description={description} url="/preferred-source"/><Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Google Favorites", href: "/preferred-source" }]}/>
    <p className="eyebrow">Google Search preferences</p><h1 className="mt-2 text-4xl sm:text-5xl font-serif tracking-tight">How Google Favorites works</h1>
    <p className="mt-5 text-lg leading-relaxed">Open Google Favorites and search for BACwater.ai. If the site appears, you can choose it as a favorite. This optional setting affects your own search experience.</p>
    <div className="section-dark mt-8 rounded-2xl p-6"><h2 className="text-xl font-serif">Check Google Favorites</h2><PreferredSourceButton className="mt-4" theme="dark"/><p className="mt-4 text-sm">If the button is unavailable, <a className="underline" href={preferredSourceDeeplink()} target="_blank" rel="noopener noreferrer">open Google Favorites directly</a>.</p></div>
    <section className="mt-10 space-y-4"><h2 className="text-2xl font-serif">What the setting changes</h2><p>Google may highlight a favorite in Top Stories, AI Overviews or AI Mode. Choosing a site does not guarantee that it appears for a specific search.</p><p>Some sources may be unavailable, including sites that are not updated regularly. If BACwater.ai is not listed, you can still bookmark a <Link href="/tools" className="underline">calculation tool</Link> or <Link href="/learn" className="underline">guide</Link> directly.</p></section>
    <section className="mt-10 space-y-4"><h2 className="text-2xl font-serif">Add or remove a source</h2><ol className="list-decimal space-y-3 pl-5"><li>Open the Google Favorites link above.</li><li>Search for BACwater.ai. Select it only if you want to add it and Google lists it.</li><li>To remove a favorite, return to Google Favorites and deselect it.</li></ol><p className="text-sm text-muted-foreground">Instructions checked December 28, 2026 against <a className="underline" href="https://developers.google.com/search/docs/appearance/favorites" target="_blank" rel="noopener noreferrer">Google&apos;s Favorites guide</a>. Interface details can change.</p></section>
    <section className="mt-10 space-y-4"><h2 className="text-2xl font-serif">Know the source you are choosing</h2><p>BACwater.ai provides free deterministic arithmetic and reference material. It also has an independent affiliate directory and may earn commissions from linked purchases. Calculator results do not verify product contents, compatibility, sterility or stability.</p><p>Read our <Link className="underline" href="/methodology">formulas and checks</Link>, <Link className="underline" href="/editorial-policy">editorial policy</Link> and <Link className="underline" href="/about">publisher information</Link> to decide whether the site is useful to you.</p></section>
  </article>;
}
