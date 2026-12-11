import Link from "next/link";
import type { ProjectDoc, WorkDoc } from "@/lib/payload/types";
import { RichText } from "@/components/rich-text";
import { toEmbedUrl } from "@/lib/embed-url";
import { clientLabel, coverOf, embedSiteName, plainText, primaryEmbed, ratioOf, sentences, srcOf, srcSetOf, yearOf } from "@/lib/deck";
import { pieceOf } from "@/lib/oneframe";
import Player from "./player";

type Doc = WorkDoc | ProjectDoc;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * A piece on one screen: the frame on the left; title, the first lines of the story and the
 * credits on the right; previous and next along the bottom. Anything longer (the full story,
 * a gallery, more films, more like this) follows below the fold.
 */
export default function Project({ doc, seq, kind }: { doc: Doc; seq: Doc[]; kind: "work" | "studio" }) {
  const work = kind === "work" ? (doc as WorkDoc) : null;
  const proj = kind === "studio" ? (doc as ProjectDoc) : null;
  const p = pieceOf(doc, kind);
  const cover = coverOf(doc);
  const embed = primaryEmbed(doc.media);
  const audio = embed && (embed.kind === "spotify" || embed.kind === "soundcloud");
  const text = plainText(doc.description);
  const lines = sentences(text);
  const lede = lines.slice(0, 2).join(" ");
  const long = lines.length > 2;
  const i = seq.findIndex((d) => d.slug === doc.slug);
  const next = seq.length > 1 ? seq[(i + 1) % seq.length] : null;
  const prev = seq.length > 1 ? seq[(i - 1 + seq.length) % seq.length] : null;
  const nextP = next ? pieceOf(next, kind) : null;
  const prevP = prev ? pieceOf(prev, kind) : null;
  const base = `/${kind}`;
  const gallery = (doc.gallery ?? []).filter((g): g is Exclude<typeof g, string> => typeof g === "object" && !!g && "url" in g);
  const films = (doc.media ?? []).slice(1).map((m) => ({ src: toEmbedUrl(m.type, m.url), m })).filter((x) => x.src);
  const cats = new Set(doc.categories ?? []);
  const related = cats.size
    ? seq
        .filter((d) => d.slug !== doc.slug && d.slug !== next?.slug)
        .map((d, k) => ({ d, k, n: (d.categories ?? []).filter((c) => cats.has(c)).length }))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n || a.k - b.k)
        .slice(0, 4)
        .map((x) => pieceOf(x.d, kind))
    : [];
  const kicker = [i >= 0 ? `${pad(i + 1)} / ${pad(seq.length)}` : "", doc.categories?.[0], work ? yearOf(work.date) : kind === "studio" ? "Studio" : ""].filter(Boolean).join(" · ");
  const extLinks = [
    ...(work?.externalLink ? [{ label: "View the project", url: work.externalLink }] : []),
    ...(proj?.links ?? []).filter((l) => !(doc.media ?? []).some((m) => m.url === l.url)),
  ];

  return (
    <>
      <article className="of-proj">
        <div className="main">
          {audio ? (
            <div className="of-frame" style={{ aspectRatio: "auto", height: 352 }}>
              <iframe src={embed.src.replace(/[?&]autoplay=1/, "")} title={doc.title} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
            </div>
          ) : (
            <Player img={srcOf(cover)} set={srcSetOf(cover)} alt={cover?.alt || doc.title} embed={embed?.src ?? null} label="Play film" ratio={ratioOf(cover)} title={doc.title} />
          )}
          <div className="info">
            <span className="m hot">{kicker}</span>
            <h1>{p.title}</h1>
            {lede ? <p className="lede">{lede}</p> : null}
            <div className="facts">
              {"roleCredits" in doc && doc.roleCredits ? <div><span className="m">My work</span><span>{doc.roleCredits}</span></div> : null}
              {work ? <div><span className="m">Client</span><span>{work.client || "Original work"}</span></div> : null}
              {doc.categories?.length ? <div><span className="m">Filed under</span><span>{doc.categories.join(", ")}</span></div> : null}
            </div>
            {(long || embed || extLinks.length) ? (
              <div className="links">
                {long ? <a className="ul" href="#story">The full story</a> : null}
                {embed ? <a className="ul" href={embed.href} target="_blank" rel="noopener noreferrer">{audio ? `Open on ${embedSiteName(embed.kind)}` : `Watch on ${embedSiteName(embed.kind)}`}</a> : null}
                {extLinks.map((l) => <a key={l.url} className="ul" href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>)}
              </div>
            ) : null}
          </div>
        </div>
        {nextP && prevP ? (
          <nav className="pager" aria-label="More work">
            <Link className="prev" href={prevP.href} prefetch={false}><span className="m">Prev</span>{prevP.title}</Link>
            <Link className="next" href={nextP.href} prefetch={false}>
              <em>Next</em>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {nextP.thumb ? <img src={nextP.thumb} alt="" loading="lazy" /> : null}
              <b>{nextP.title}</b>
            </Link>
          </nav>
        ) : null}
      </article>

      {(long || gallery.length > 0 || films.length > 0 || related.length > 0) && (
        <div className="of-more">
          {long ? (
            <section id="story" aria-labelledby="story-h">
              <h2 id="story-h">The story</h2>
              <RichText data={doc.description} className="rich" embedTitle={doc.title} />
            </section>
          ) : null}
          {gallery.length > 0 ? (
            <section aria-labelledby="gal-h">
              <h2 id="gal-h">Gallery</h2>
              <div className="grid">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {gallery.map((g, n) => <img key={g.id} src={srcOf(g)} alt={g.alt || `${doc.title}, image ${n + 1}`} loading="lazy" width={g.width ?? undefined} height={g.height ?? undefined} />)}
              </div>
            </section>
          ) : null}
          {films.length > 0 ? (
            <section aria-labelledby="films-h">
              <h2 id="films-h">More films</h2>
              <div className="films">
                {films.map(({ src, m }, n) => <iframe key={m.url} src={src!} title={`${doc.title}, film ${n + 2}`} loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />)}
              </div>
            </section>
          ) : null}
          {related.length > 0 ? (
            <section aria-labelledby="rel-h">
              <h2 id="rel-h">More like this</h2>
              <div className="rel">
                {related.map((r) => (
                  <Link key={r.key} href={r.href} prefetch={false}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {r.thumb ? <img src={r.thumb} alt="" loading="lazy" /> : null}
                    <span>{r.title}{r.client && r.client !== r.title ? <span style={{ color: "var(--muted)" }}> · {clientLabel(r.client)}</span> : null}</span>
                  </Link>
                ))}
              </div>
              <p style={{ marginTop: 20, fontSize: 14 }}><Link className="ul" href={base === "/studio" ? "/studio" : "/work"} prefetch={false}>All work</Link></p>
            </section>
          ) : null}
        </div>
      )}
    </>
  );
}
