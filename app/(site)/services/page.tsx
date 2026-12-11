export const revalidate = 60;

import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import Link from "next/link";
import JsonLd from "@/components/json-ld";
import { getDeckProjects, getDeckWork } from "@/lib/payload/queries";
import { crumbs } from "@/lib/person";
import { pad } from "@/lib/deck";

const SERVICES_DESC =
  "AI video and motion, AI training for marketing teams, websites and apps, film production, and branding and design. Independent projects from Omar Kamel in Dubai.";

export const metadata: Metadata = {
  title: "Services",
  description: SERVICES_DESC,
  alternates: {
    types: FEED,
    canonical: "/services",
  },
  openGraph: {
    ...OG_BASE,
    title: "Services: Omar Kamel",
    description: SERVICES_DESC,
    url: "/services",
    type: "website",
  },
  twitter: {
    ...TWITTER_BASE,
    card: "summary_large_image",
    title: "Services: Omar Kamel",
    description: SERVICES_DESC,
  },
};

const services = [
  {
    label: "AI Video & Motion",
    description:
      "I produce video content using generative AI tools alongside traditional post-production. MidJourney for concepting. Stable Diffusion with custom LoRAs for animation. Kling and Veo for AI-generated footage. DaVinci Resolve and Premiere for final assembly.",
    benefit:
      "The result: high-quality video at a fraction of the time and cost of conventional shoots. Brand films, music videos, social content, promos, explainers, experimental film. From initial concept to final delivery, every frame is intentional and every cut is deliberate.",
    references: [
      { label: "Mycelium (Marze)", href: "/work/mycelium-marze" },
      { label: "More Fool You", href: "/work/more-fool-you-revelators" },
      { label: "The Strangers", href: "/work/the-strangers" },
      { label: "El Wa7sh El Kasir", href: "/studio/el-wa7sh-el-kasir" },
    ],
  },
  {
    label: "AI Consultation & Training",
    description:
      "I run structured AI training programs for marketing teams. Six sessions covering content creation, social media, strategy, presentations, and automation. Live, online, practical. Participants leave with tools and workflows they can use the next day.",
    benefit:
      "Currently an AI production and creative lead at Optix (Publicis Groupe), building AI-powered pipelines for major airlines, automotive brands, and financial institutions. I use Claude, ChatGPT, MidJourney, ComfyUI, Veo, Kling, and Suno daily. I know what works and what's still hype.",
    references: [
      { label: "AI Workshop Program", href: "/contact" },
    ],
  },
  {
    label: "Websites & Apps",
    description:
      "I design and build websites, web platforms, desktop apps and internal tools, with Claude Code and modern frameworks. Company and portfolio sites come with a proper CMS behind them, so you can update them yourself without calling me. Not wireframes and Figma decks that sit in a drawer: working products that ship fast and hold up under actual use.",
    benefit:
      "The latest is the new corporate site for Mansour Manufacturing & Distribution: one home for eleven businesses, a new look, hero films cut from the group's own footage, and every page checked on phone, tablet and desktop. Other live builds include Human Impact, an AI-powered news aggregator, and Savage Impulse, a suite of local-first desktop tools for people who work with content. Full-stack delivery from design to database to deployment, no handoffs to a dev team. You get the product, not a pitch deck.",
    references: [
      { label: "MMD Website Redesign", href: "/work/mansour-site-redesign" },
      { label: "Human Impact", href: "https://humanimpact.news" },
      { label: "Savage Impulse", href: "https://savageimpulse.com" },
      { label: "Transmissions", href: "/transmissions" },
    ],
  },
  {
    label: "Production & Film",
    description:
      "I shoot, direct, edit, and post-produce. DSLR cameras. DaVinci Resolve. After Effects for motion graphics. Reaper for audio and sound design. End-to-end capability across documentaries, awareness campaigns, PSAs, corporate films, and live event coverage.",
    benefit:
      "200+ projects of hands-on production work with brands like Coca-Cola, Swarovski, the Ford Foundation, and the International Labor Organization. Two decades of delivering under real deadlines and real budgets. Every role from camera operator to creative director.",
    references: [
      { label: "Kolona", href: "/work/hiv-awareness-documentary" },
      { label: "ILO Working Mothers", href: "/work/ilo-working-mothers" },
      { label: "Coca-Cola Earth Day", href: "/work/coca-cola-earth-day" },
      { label: "Studio Emad Eddin", href: "/work/studio-emad-eddin" },
    ],
  },
  {
    label: "Branding & Design",
    description:
      "From logo systems and business cards to full identity packages and CSR reports. Photoshop, Illustrator, InDesign. Brand systems that hold up at every scale, from business cards to building wraps. No templates. No stock-art filler. No generic output.",
    benefit:
      "Particular strength in bilingual English/Arabic design, having worked across Cairo, Italy, and Dubai for over two decades. Every asset designed with intent and delivered in production-ready formats for print and digital. Consistent identity systems, not one-off graphics.",
    references: [
      { label: "7 Black / Lunch Box", href: "/work/7-black-lunch-box-branding" },
      { label: "SAWA Media", href: "/work/sawabusinesscards" },
      { label: "Mansour CSR", href: "/work/csr2016" },
    ],
  },
];

const steps = [
  {
    number: "01",
    title: "Scope",
    description: "We talk. You tell me what you need, I tell you what's actually possible. No discovery phase that takes six weeks. Usually one call.",
  },
  {
    number: "02",
    title: "Build",
    description: "I work fast and in the open. You see progress as it happens, not at a big reveal. One person, no handoffs, no telephone game.",
  },
  {
    number: "03",
    title: "Deliver",
    description: "Final assets in the formats you need, ready for deployment. Ready to use, not waiting on another round. Finished work.",
  },
  {
    number: "04",
    title: "Iterate",
    description: "If something needs adjusting, we adjust. No change-order bureaucracy. The goal is work that performs.",
  },
];

const WORKSHOP = [
  ["AI Today: Where We Actually Are", "1.5 hours"],
  ["AI for Content Creation", "2 hours"],
  ["AI for Social Media Management", "2 hours"],
  ["AI for Strategy & Planning", "2 hours"],
  ["AI for Presentations", "2 hours"],
  ["Automation & What's Next", "1.5 hours"],
];

export default async function ServicesPage() {
  const [work, projects] = await Promise.all([getDeckWork(), getDeckProjects()]);
  const slugs = new Set(work.map((w) => w.slug));
  const studioSlugs = new Set(projects.map((p) => p.slug));
  /* references are typed in by hand; one whose piece was renamed or hidden is dropped rather than linking to a 404 */
  const live = (href: string) =>
    href.startsWith("/work/") ? slugs.has(href.slice(6)) : href.startsWith("/studio/") ? studioSlugs.has(href.slice(8)) : true;
  const id = (label: string) => label.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");

  return (
    <section className="of-page">
      <JsonLd data={crumbs("Services", "/services")} />
      <header>
        <span className="m hot">Services</span>
        <h1>Independent projects</h1>
        <p>Alongside my work as an AI production and creative lead at Optix (Publicis Groupe), I take on a small number of independent projects. Five things I do, one person, no handoffs.</p>
      </header>
      <ol className="of-svc">
        {services.map((sv, i) => (
          <li key={sv.label} id={id(sv.label)}>
            <span className="m">{pad(i + 1)}</span>
            <h2>{sv.label}</h2>
            <div className="body">
              <p>{sv.description}</p>
              <p>{sv.benefit}</p>
              {sv.label.startsWith("AI Consultation") ? (
                <ol className="ws">
                  {WORKSHOP.map(([t, h], k) => <li key={t}><span className="m">{pad(k + 1)}</span><span>{t}</span><span className="m">{h}</span></li>)}
                </ol>
              ) : null}
              <div className="refs">
                {sv.references.filter((r) => live(r.href)).map((r) =>
                  r.href.startsWith("http") ? <a key={r.href} href={r.href} target="_blank" rel="noopener noreferrer">{r.label}</a> : <Link key={r.href} href={r.href} prefetch={false}>{r.label}</Link>,
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <div className="of-steps">
        {steps.map((st) => <div key={st.number}><span className="m hot">{st.number}</span><b>{st.title}</b><p>{st.description}</p></div>)}
      </div>
      <div className="of-cta">
        <p>Tell me what you&apos;re making.</p>
        <Link className="of-btn" href="/contact" prefetch={false}>Let&apos;s talk</Link>
      </div>
    </section>
  );
}
