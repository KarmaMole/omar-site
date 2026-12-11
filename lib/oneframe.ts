/**
 * Data shaping for the One Frame design: CMS docs in, small plain objects out
 * (safe to pass to client components). Pure functions; no I/O.
 */
import type { ProjectDoc, WorkDoc } from "@/lib/payload/types";
import { clientLabel, coverOf, displayTitle, ratioOf, srcOf, srcSetOf, yearOf, thumbSetOf } from "@/lib/deck";

export type Shelf = "film" | "ai" | "design" | "studio";

export const SHELVES: { value: Shelf; label: string }[] = [
  { value: "film", label: "Film" },
  { value: "ai", label: "AI" },
  { value: "design", label: "Design" },
  { value: "studio", label: "Studio" },
];

/** The archive's four shelves, from the CMS categories. A piece can sit on more than one. */
function shelvesOf(doc: WorkDoc | ProjectDoc, kind: "work" | "studio"): Shelf[] {
  if (kind === "studio") return ["studio"];
  const c = new Set(doc.categories ?? []);
  const out: Shelf[] = [];
  if (["Commercial", "Corporate", "Documentary", "Awareness"].some((x) => c.has(x))) out.push("film");
  if (c.has("AI Production")) out.push("ai");
  if (c.has("Design") || c.has("Digital")) out.push("design");
  return out;
}

export type Piece = {
  key: string;
  href: string;
  /** short title for the index and the table ("Yukon Climate Control", not "GMC, Yukon Climate Control") */
  title: string;
  /** index label: the client when the title only makes sense under it ("Product Films" reads "AVANI Fragrances") */
  short: string;
  /** "GMC, 2025" / "Original film, 2026" / "Studio" */
  meta: string;
  client: string;
  year: string;
  img: string;
  thumb: string;
  /** srcset reaching past 1920 when the original allows */
  set: string;
  alt: string;
  ratio: number;
  shelves: Shelf[];
  thumbs: string;
};

export function pieceOf(doc: WorkDoc | ProjectDoc, kind: "work" | "studio"): Piece {
  const cover = coverOf(doc);
  const work = kind === "work" ? (doc as WorkDoc) : null;
  const label = work ? clientLabel(work.client) : "";
  const year = work ? yearOf(work.date) : "";
  const title = label ? displayTitle(doc.title, label) : doc.title;
  const who = kind === "studio" ? "Studio" : label || doc.categories?.[0] || "";
  return {
    key: `${kind}-${doc.id}`,
    href: `/${kind}/${doc.slug}`,
    title,
    short: label && title !== doc.title.trim() ? label : title,
    meta: [who, year].filter(Boolean).join(", "),
    client: who,
    year,
    img: srcOf(cover, "hero"),
    thumb: srcOf(cover, "card"),
    thumbs: thumbSetOf(cover),
    set: srcSetOf(cover),
    alt: cover?.alt || doc.title,
    ratio: ratioOf(cover),
    shelves: shelvesOf(doc, kind),
  };
}
