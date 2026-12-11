export const revalidate = 300;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import JsonLd from "@/components/json-ld";
import { crumbs } from "@/lib/person";
import LightTable from "@/components/oneframe/light-table";
import { getDeckProjects, getDeckWork } from "@/lib/payload/queries";
import { pieceOf } from "@/lib/oneframe";
import { SITE_URL } from "@/lib/constants";

const DESCRIPTION = "Self-directed projects, music, photography, and experiments by Omar Kamel.";

export const metadata: Metadata = {
  title: "Studio",
  description: DESCRIPTION,
  alternates: { types: FEED, canonical: "/studio" },
  openGraph: { ...OG_BASE, title: "Studio: Omar Kamel", description: DESCRIPTION, url: "/studio", type: "website" },
  twitter: { ...TWITTER_BASE, card: "summary_large_image", title: "Studio: Omar Kamel", description: DESCRIPTION },
};

export default async function StudioPage() {
  const [work, projects] = await Promise.all([getDeckWork(), getDeckProjects()]);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Studio: Omar Kamel",
    description: DESCRIPTION,
    url: `${SITE_URL}/studio`,
    isPartOf: { "@type": "WebSite", url: `${SITE_URL}/` },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: projects.length,
      itemListElement: projects.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/studio/${p.slug}`, name: p.title })),
    },
  };

  /* the same table as All work, opened on the Studio shelf */
  const pieces = [...projects.map((p) => pieceOf(p, "studio")), ...work.map((w) => pieceOf(w, "work"))];

  return (
    <>
      <JsonLd data={collectionJsonLd} />
      <JsonLd data={crumbs("Studio", "/studio")} />
      <h1 className="sr">The studio: personal work by Omar Kamel</h1>
      <LightTable pieces={pieces} initial="studio" />
    </>
  );
}
