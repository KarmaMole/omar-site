
import type { Metadata } from "next";
import { FEED, OG_BASE, TWITTER_BASE } from "@/lib/meta-base";
import ObfuscatedEmail from "@/components/obfuscated-email";
import { ContactForm } from "@/components/oneframe/forms";
import { SOCIAL } from "@/lib/deck";
import JsonLd from "@/components/json-ld";
import { crumbs } from "@/lib/person";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with Omar Kamel for production enquiries, collaborations, or anything in between.",
  alternates: {
    types: FEED,
    canonical: "/contact",
  },
  openGraph: {
    ...OG_BASE,
    title: "Contact: Omar Kamel",
    description: "Get in touch with Omar Kamel for production enquiries, collaborations, or anything in between.",
    url: "/contact",
    type: "website",
  },
  twitter: {
    ...TWITTER_BASE,
    card: "summary_large_image",
    title: "Contact: Omar Kamel",
    description: "Get in touch with Omar Kamel for production enquiries, collaborations, or anything in between.",
  },
};

export default function ContactPage() {
  return (
    <section className="of-page">
      <JsonLd data={crumbs("Contact", "/contact")} />
      <header>
        <span className="m hot">Let&apos;s talk</span>
        <h1>Tell me what you&apos;re making. I&apos;ll tell you how I&apos;d make it.</h1>
        <p>A few lines about the project is enough. I read every message and reply myself.</p>
      </header>
      <div className="of-contact">
        <ContactForm />
        <aside aria-label="Elsewhere">
          <div><span className="m">Email</span><ObfuscatedEmail user="omar" domain="omarkamel.com" className="ul" /></div>
          <div><span className="m">Based in</span>Dubai, UAE</div>
          <div><span className="m">Working at</span>Optix (Publicis Groupe)</div>
          {SOCIAL.map((x) => (
            <div key={x.name}><span className="m">{x.name}</span><a href={x.url} target="_blank" rel="noopener noreferrer">{x.url.replace(/^https?:\/\/(www\.)?/, "")}</a></div>
          ))}
        </aside>
      </div>
    </section>
  );
}
