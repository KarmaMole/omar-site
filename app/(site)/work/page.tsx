export const revalidate = 300;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import JsonLd from "@/components/json-ld";
import { crumbs } from "@/lib/person";
import LightTable from "@/components/oneframe/light-table";
import { getDeckProjects, getDeckWork } from "@/lib/payload/queries";
import { pieceOf } from "@/lib/oneframe";
import { SITE_URL } from "@/lib/constants";

const DESCRIPTION = "The full archive: twenty years of AI production, brand films, documentaries and web builds by Omar Kamel, for clients across Cairo, Italy and the Gulf.";

export const metadata: Metadata = {
  title: "AI Video and Film Production Work",
  description: DESCRIPTION,
  alternates: { types: FEED, canonical: "/work" },
  openGraph: { ...OG_BASE, title: "AI Video and Film Production Work: Omar Kamel", description: DESCRIPTION, url: "/work", type: "website" },
  twitter: { ...TWITTER_BASE, card: "summary_large_image", title: "AI Video and Film Production Work: Omar Kamel", description: DESCRIPTION },
};

export default async function WorkPage() {
  const [work, projects] = await Promise.all([getDeckWork(), getDeckProjects()]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Work: Omar Kamel",
    description: DESCRIPTION,
    url: `${SITE_URL}/work`,
    isPartOf: { "@type": "WebSite", url: `${SITE_URL}/` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: work.length,
      itemListElement: work.map((w, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/work/${w.slug}`, name: w.title })),
    },
  };

  /* newest first, the studio after the client work; the table picks up the first piece */
  const pieces = [...work.map((w) => pieceOf(w, "work")), ...projects.map((p) => pieceOf(p, "studio"))];

  return (
    <>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={crumbs("Work", "/work")} />
      <h1 className="sr">All work by Omar Kamel</h1>
      <LightTable pieces={pieces} />
    </>
  );
}
