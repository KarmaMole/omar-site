export const revalidate = 300;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import JsonLd from "@/components/json-ld";
import { crumbs } from "@/lib/person";
import WritingList from "@/components/oneframe/writing-list";
import { dispatchHref } from "@/lib/dispatch-link";
import { sourceSerif } from "@/lib/fonts";
import { stripEmDashes } from "@/lib/seo-text";
import { getAllBlogPosts } from "@/lib/payload/queries";
import { SITE_URL } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Dispatch",
  description:
    "Articles on AI production, creative workflows, and industry insights by Omar Kamel.",
  alternates: {
    types: FEED,
    canonical: "/dispatch",
  },
  openGraph: {
    ...OG_BASE,
    title: "Dispatch: Omar Kamel",
    description: "Articles on AI production, creative workflows, and industry insights by Omar Kamel.",
    url: "/dispatch",
    type: "website",
  },
  twitter: {
    ...TWITTER_BASE,
    card: "summary_large_image",
    title: "Dispatch: Omar Kamel",
    description: "Articles on AI production, creative workflows, and industry insights by Omar Kamel.",
  },
};

export default async function DispatchPage() {
  const posts = await getAllBlogPosts();

  // Only include internal posts in the ItemList schema.
  const internalPosts = posts.filter((p) => !p.isExternal);
  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Dispatch: Omar Kamel",
    description:
      "Articles on AI production, creative workflows, and industry insights by Omar Kamel.",
    url: `${SITE_URL}/dispatch`,
    isPartOf: { "@type": "WebSite", url: `${SITE_URL}/` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: internalPosts.length,
      itemListElement: internalPosts.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${SITE_URL}/dispatch/${p.slug}`,
        name: p.title,
      })),
    },
  };

  const month = (d: string) => new Date(d).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "Asia/Dubai" }).toUpperCase();
  const list = posts.map((p) => {
    const { href, external } = dispatchHref(p);
    return { key: String(p.id), href, external, date: p.date ? month(p.date) : "", title: stripEmDashes(p.title), excerpt: stripEmDashes(p.excerpt ?? ""), cat: p.categories?.[0] ?? "", pub: external && p.publicationName ? p.publicationName : "" };
  });

  return (
    <section className="of-writing" aria-labelledby="w-h">
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={crumbs("Writing", "/dispatch")} />
      <h1 id="w-h" className="sr">Writing: notes on AI production</h1>
      <WritingList posts={list} serif={sourceSerif.className} />
      <div className="foot">
        <span>Notes on AI production, from inside it.</span>
        <span><a href="/feed.xml">Follow by RSS</a></span>
      </div>
    </section>
  );
}
