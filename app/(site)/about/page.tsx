export const revalidate = 60;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import JsonLd from "@/components/json-ld";
import Link from "next/link";
import { QuickForm } from "@/components/oneframe/forms";
import { getAllClients, getSiteSettings } from "@/lib/payload/queries";
import { SOCIAL, plainText, srcOf, logoFor } from "@/lib/deck";
import { crumbs, personJsonLd as personNode } from "@/lib/person";

export const metadata: Metadata = {
  title: "About",
  description:
    "Omar Kamel: AI Creative & Production Lead with 20+ years across Cairo, Italy, and Dubai. Currently at Optix.",
  alternates: {
    types: FEED,
    canonical: "/about",
  },
  openGraph: {
    ...OG_BASE,
    title: "About: Omar Kamel",
    description:
      "AI Creative & Production Lead with 20+ years across Cairo, Italy, and Dubai. Currently at Optix.",
    url: "/about",
    type: "website",
  },
  twitter: {
    ...TWITTER_BASE,
    card: "summary_large_image",
    title: "About: Omar Kamel",
    description:
      "AI Creative & Production Lead with 20+ years across Cairo, Italy, and Dubai. Currently at Optix.",
  },
};

// TODO: Move skills to SiteSettings CMS global (add a "skills" array field with category + items)
const skills = [
  { category: "AI", items: ["Claude", "ChatGPT", "MidJourney", "Gemini", "Kling", "Seedance 2"] },
  { category: "Production", items: ["DSLR Cameras", "DaVinci Resolve", "Premiere Pro", "After Effects", "Reaper", "Weavy"] },
  { category: "Creative", items: ["Milanote", "Photoshop", "Illustrator", "InDesign", "Suno", "ElevenLabs"] },
  { category: "Development", items: ["Replit", "Claude Code", "RunPod", "OpenClaw", "Ollama", "ComfyUI"] },
];

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const photo = typeof settings.aboutPhoto === "object" && settings.aboutPhoto ? settings.aboutPhoto : null;

  const personJsonLd = personNode((settings.socialLinks ?? []).map((s: { url: string }) => s.url), photo);
  const breadcrumbJsonLd = crumbs("About", "/about");

  const clients = await getAllClients();
  const paras = bioParagraphs(settings.aboutBio);

  return (
    <>
      <JsonLd data={personJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <section className="of-about">
        <div className="photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {photo ? <img src={srcOf(photo)} alt={photo.alt || "Omar Kamel"} fetchPriority="high" /> : null}
        </div>
        <div className="side">
          <div className="cols">
            <div className="bio">
              <h1>Find the medium, tell the story, ship it.</h1>
              <p>An AI production and creative lead at Optix (Publicis Groupe), wiring generative AI into real production pipelines for clients like e&amp;, GMC and Saudia Airlines.</p>
              <p>Before AI, 20+ years across three countries. Broadcast in Italy. A production house in Cairo. Cloud workflows for TV networks in Dubai.</p>
              <a className="ul" href="#longer">The longer version</a>
            </div>
            <QuickForm />
          </div>
          <div className="foot">
            <span>Based in Dubai, UAE</span>
            <div>{SOCIAL.map((x) => <a key={x.name} href={x.url} target="_blank" rel="noopener noreferrer">{x.name}</a>)}</div>
          </div>
        </div>
      </section>

      <section className="of-nums" aria-label="In numbers">
        <div><b>20<em>+</em></b><span>years making things, across three countries</span></div>
        <div><b>2M<em>+</em></b><span>views on 6DOF Reviews</span></div>
        <div><b>1M<em>+</em></b><span>reads on Medium</span></div>
        <div><b>5</b><span>albums released</span></div>
      </section>

      <div className="of-longer" id="longer">
        {paras.length > 0 ? (
          <section aria-labelledby="bio-h">
            <h2 id="bio-h">The longer version</h2>
            <div className="prose">{paras.map((t) => <p key={t}>{t}</p>)}</div>
          </section>
        ) : null}
        <section aria-labelledby="run-h">
          <h2 id="run-h">The runtime so far</h2>
          <div className="runs">
            <div><span className="m">Italy</span><b>A.R.T. TV</b><p>Broadcast television in Italy, where it started.</p></div>
            <div><span className="m">Cairo</span><b>KAYAN</b><p>A production house, co-founded. Spots for Coca&#8209;Cola, Mansour Group, Metro Markets, Cartier, Swarovski and Christie&apos;s.</p></div>
            <div><span className="m">Dubai</span><b>SAWA Media</b><p>Cloud-based workflows for international TV networks.</p></div>
            <div><span className="m">Now</span><b>Optix</b><p>Publicis Groupe. An AI production and creative lead, for e&amp;, GMC and Saudia Airlines.</p></div>
          </div>
        </section>
        <section aria-labelledby="kit-h">
          <h2 id="kit-h">The toolkit</h2>
          <div className="runs">
            {skills.map((g) => <div key={g.category}><span className="m">{g.category}</span><p style={{ marginTop: 6 }}>{g.items.join(", ")}</p></div>)}
          </div>
        </section>
        {clients.length > 0 ? (
          <section aria-labelledby="cl-h">
            <h2 id="cl-h">Clients</h2>
            <div className="of-logos">
              {clients.map((c) => {
                const l = logoFor(c.name);
                /* the Modern Media Factory mark is its parent's, Omnicom Group: name it as drawn */
                const shown = l?.slug === "modern-media-factory" ? "Omnicom Group" : c.name;
                return (
                  <div key={c.name} className="lg" data-slug={l?.slug} title={shown}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {l ? <img src={l.src} alt={shown} loading="lazy" /> : <span>{c.name}</span>}
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
        <section aria-labelledby="next-h">
          <h2 id="next-h">Elsewhere</h2>
          <p className="names"><Link className="ul" href="/services" prefetch={false}>Services</Link> &nbsp; <Link className="ul" href="/transmissions" prefetch={false}>Transmissions</Link> &nbsp; <Link className="ul" href="/play" prefetch={false}>Play for the CV</Link></p>
        </section>
      </div>
    </>
  );
}

/** The bio's paragraphs as plain text, in order. */
function bioParagraphs(rich: unknown): string[] {
  const root = (rich as { root?: { children?: unknown[] } } | null)?.root;
  return (root?.children ?? [])
    .map((n) => plainText({ root: { type: "root", children: [n] } }))
    .filter(Boolean);
}
