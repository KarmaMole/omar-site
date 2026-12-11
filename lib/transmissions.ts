/** Transmissions: the three things Omar builds and runs on his own time. */

export type Line = { text: string; href?: string };
export type Channel = {
  key: string;
  name: string;
  url: string;
  domain: string;
  kind: string;
  head: string;
  text: string;
  lines: Line[];
};

export const CHANNELS: Channel[] = [
  {
    key: "6dof",
    name: "6DOF Reviews",
    url: "https://6dofreviews.com",
    domain: "6dofreviews.com",
    kind: "VR and immersive tech",
    head: "Over 2 million views",
    text: "VR hardware reviews, game deep-dives and immersive tech analysis, focused on the Meta Quest ecosystem and beyond.",
    lines: [
      { text: "VR hardware reviews" },
      { text: "Game deep-dives" },
      { text: "Immersive tech analysis" },
      { text: "Meta Quest, and beyond" },
    ],
  },
  {
    key: "hi",
    name: "Human Impact",
    url: "https://humanimpact.news",
    domain: "humanimpact.news",
    kind: "News, ranked differently",
    head: "Today, ranked by impact",
    text: "An AI-powered news aggregator that ranks the day's global stories by their actual human impact, not by clicks or outrage.",
    lines: [
      { text: "Global stories, ranked by human consequence" },
      { text: "Every figure counted from a named source" },
      { text: "A new edition every day" },
    ],
  },
  {
    key: "si",
    name: "Savage Impulse",
    url: "https://savageimpulse.com",
    domain: "savageimpulse.com",
    kind: "Local-first desktop tools",
    head: "Four tools on the shelf",
    text: "A small house of desktop tools for content work. No telemetry, no subscription, no account.",
    lines: [
      { text: "Kyklos, a radial launcher for Windows", href: "https://savageimpulse.com/kyklos" },
      { text: "Rekolla, a voice-over studio", href: "https://savageimpulse.com/rekolla" },
      { text: "Trova, a semantic clip browser", href: "https://savageimpulse.com/trova" },
      { text: "Plekto, mends AI stills (free)", href: "https://savageimpulse.com/plekto" },
    ],
  },
];

const decode = (s: string) =>
  s
    .replace(/<!\[CDATA\[|\]\]>/g, "")
    .replace(/&apos;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .trim();

/** Today's top Human Impact stories from its RSS feed; [] if the feed can't be read. */
export async function humanImpactTop(n = 4): Promise<Line[]> {
  try {
    const res = await fetch("https://humanimpact.news/feed.xml", { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].slice(0, n).flatMap((m) => {
      const title = /<title>([\s\S]*?)<\/title>/.exec(m[1])?.[1];
      const link = /<link>([\s\S]*?)<\/link>/.exec(m[1])?.[1];
      return title ? [{ text: decode(title), href: link ? decode(link) : undefined }] : [];
    });
  } catch {
    return [];
  }
}

/** The channels with live lines filled in where a feed exists. */
export async function liveChannels(): Promise<Channel[]> {
  const hi = await humanImpactTop();
  return CHANNELS.map((c) => (c.key === "hi" && hi.length ? { ...c, lines: hi } : c));
}
