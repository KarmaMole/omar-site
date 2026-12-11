"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SOCIAL } from "@/lib/deck";

/** The slim line at the foot of every scrolling page: who and where, the socials, and Let's talk. */
export default function EndLine() {
  const path = usePathname() || "/";
  /* not on the homepage frame, the game, or the archive (a one-screen canvas with its own toolbar) */
  if (path === "/" || path === "/play" || path === "/work" || path === "/studio") return null;
  return (
    <footer className="of-end">
      <span className="m">Omar Kamel · Based in Dubai, UAE</span>
      <span className="so">
        {SOCIAL.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>)}
      </span>
      <Link className="talk" href="/contact" prefetch={false}>Let&apos;s talk <span aria-hidden="true">↗</span></Link>
    </footer>
  );
}
