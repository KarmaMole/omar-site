export const revalidate = 60;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import JsonLd from "@/components/json-ld";
import HomeFrame from "@/components/oneframe/home-frame";
import {
  getSiteSettings,
  getHomepageConfig,
  getDeckWork,
  getDeckProjects,
} from "@/lib/payload/queries";
import { fillRecentSlots } from "@/lib/payload/homepage";
import type { WorkDoc } from "@/lib/payload/types";
import { pieceOf } from "@/lib/oneframe";
import { CHANNELS } from "@/lib/transmissions";
import { SITE_URL } from "@/lib/constants";
import { PERSON_REF, personJsonLd as personNode } from "@/lib/person";

const DESCRIPTION =
  "AI creative and production lead in Dubai. AI video, film and brand work for e&, GMC and Saudia Airlines. 20+ years across Cairo, Italy and the Gulf.";

export const metadata: Metadata = {
  title: { absolute: "Omar Kamel: AI Creative & Production Lead, Dubai" },
  description: DESCRIPTION,
  alternates: {
    types: FEED,
    canonical: "/",
  },
  openGraph: {
    ...OG_BASE,
    title: "Omar Kamel: AI Creative & Production Lead, Dubai",
    description: DESCRIPTION,
    url: "/",
    type: "website",
  },
  twitter: {
    ...TWITTER_BASE,
    card: "summary_large_image",
    title: "Omar Kamel: AI Creative & Production Lead, Dubai",
    description: DESCRIPTION,
  },
};

/** How many pieces the homepage index holds (Omar: 8 to 10, curated). */
const INDEX_SIZE = 9;

/**
 * One Frame: the homepage is one full-screen still at a time, with a line of titles along the bottom.
 * Order: the curator's featured piece, its recent slots, the newest work to fill, then the curator's studio picks.
 */
export default async function HomePage() {
  const homepage = await getHomepageConfig();
  const [settings, work, projects] = await Promise.all([getSiteSettings(), getDeckWork(), getDeckProjects()]);

  const byId = new Map(work.map((w) => [String(w.id), w]));
  const featured = homepage.featuredWork != null ? byId.get(String(homepage.featuredWork)) ?? null : null;
  const newest = [...work].sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
  const slots = fillRecentSlots(homepage.recentPins, newest, featured?.id).flatMap((s) => (s ? [s.item] : []));
  const chosen = [featured, ...slots].filter((w): w is WorkDoc => !!w);
  const studio = homepage.studio.map((id) => projects.find((p) => String(p.id) === String(id))).filter((p): p is (typeof projects)[number] => !!p).slice(0, 2);
  const room = Math.max(0, INDEX_SIZE - chosen.length - studio.length);
  const used = new Set(chosen.map((w) => String(w.id)));
  const fill = newest.filter((w) => !used.has(String(w.id))).slice(0, room);
  const pieces = [...[...chosen, ...fill].map((w) => pieceOf(w, "work")), ...studio.map((p) => pieceOf(p, "studio"))].filter((p) => p.img);

  /* the Now line (AXON keeps it current; stored in the old hero fields): one line plus the day it was set */
  const nowLine = (settings.heroHeadline ?? "").trim();
  const nowDay = /^\d{4}-\d{2}-\d{2}$/.test(settings.heroTagline ?? "") ? new Date(`${settings.heroTagline}T12:00:00Z`) : null;
  const now = nowLine && nowDay ? { line: nowLine, date: nowDay.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) } : null;

  const photo = typeof settings.aboutPhoto === "object" && settings.aboutPhoto ? settings.aboutPhoto : null;
  const personJsonLd = personNode((settings.socialLinks ?? []).map((s: { url: string }) => s.url), photo);
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    url: SITE_URL,
    name: "Omar Kamel",
    description: DESCRIPTION,
    inLanguage: "en",
    publisher: PERSON_REF,
  };

  return (
    <>
      <JsonLd data={personJsonLd} />
      <JsonLd data={websiteJsonLd} />
      <h1 className="sr">Omar Kamel, AI creative and production lead in Dubai</h1>
      {now ? (
        <p className="of-now">
          <span><b><i className="live" aria-hidden="true" />Now</b> {now.line}</span>
          {now.date ? <span className="u">Updated {now.date}</span> : null}
        </p>
      ) : null}
      <HomeFrame pieces={pieces} channels={CHANNELS.map((c) => c.name)} />
    </>
  );
}
