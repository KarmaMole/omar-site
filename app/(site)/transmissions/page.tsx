export const revalidate = 3600;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import Signal from "@/components/oneframe/signal";
import { CHANNELS, liveChannels } from "@/lib/transmissions";
import JsonLd from "@/components/json-ld";
import { crumbs } from "@/lib/person";
import { SITE_URL } from "@/lib/constants";

const DESC =
  "Three things Omar Kamel builds and runs on his own time: 6DOF Reviews, Human Impact and Savage Impulse. Full stack, database to deployment.";

export const metadata: Metadata = {
  title: "Transmissions",
  description: DESC,
  alternates: { types: FEED, canonical: "/transmissions" },
  openGraph: { ...OG_BASE, title: "Transmissions: Omar Kamel", description: DESC, url: "/transmissions", type: "website" },
  twitter: { ...TWITTER_BASE, card: "summary_large_image", title: "Transmissions: Omar Kamel", description: DESC },
};

export default async function TransmissionsPage() {
  const channels = await liveChannels();
  const list = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Transmissions: Omar Kamel",
    description: DESC,
    url: `${SITE_URL}/transmissions`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: CHANNELS.length,
      itemListElement: CHANNELS.map((c, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "WebSite", name: c.name, url: c.url, description: c.text } })),
    },
  };
  return (
    <>
      <JsonLd data={list} />
      <JsonLd data={crumbs("Transmissions", "/transmissions")} />
      <h1 className="sr">Transmissions: 6DOF Reviews, Human Impact and Savage Impulse</h1>
      <Signal channels={channels} />
    </>
  );
}
