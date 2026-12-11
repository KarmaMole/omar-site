"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SOCIAL } from "@/lib/deck";

const NAV = [
  { href: "/work", label: "All work" },
  { href: "/dispatch", label: "Writing" },
  { href: "/about", label: "About" },
];

const SAND = new Set(["/work", "/studio"]);

function isCurrent(path: string, href: string) {
  if (href === "/work") return path === "/work" || path.startsWith("/work/") || path === "/studio" || path.startsWith("/studio/");
  return path === href || path.startsWith(`${href}/`);
}

/** Name top left, four links top right; a full-screen sheet on phones. The archive is the one sand page. */
export default function Chrome() {
  const path = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const mark = useRef<HTMLElement>(null);
  /* the mark makes one slow turn over the length of a page, as it did before */
  useEffect(() => {
    const el = mark.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const turn = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      el.style.transform = `rotate(${((max > 0 ? scrollY / max : 0) * 360).toFixed(2)}deg)`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(turn); };
    turn();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [path]);
  const [shown, setShown] = useState(path);
  if (shown !== path) {
    setShown(path);
    setOpen(false);
  }

  useEffect(() => {
    document.documentElement.dataset.theme = SAND.has(path) ? "sand" : "stone";
  }, [path]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (!open) return;
    document.querySelector<HTMLElement>("#of-sheet a")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  if (path === "/play") return null;

  return (
    <>
      <header className={`of-top${path === "/" || path === "/about" ? " on-frame" : ""}`}>
        <Link className="of-brand" href="/" prefetch={false}>
          <i className="mark" ref={mark} aria-hidden="true" />
          <span className="nm">
            <b>Omar Kamel</b>
            <span className="sub">AI creative &amp; production lead</span>
          </span>
        </Link>
        <nav className="of-nav" aria-label="Site">
          <ul>
            {NAV.map((n) => (
              <li key={n.href}>
                <Link href={n.href} prefetch={false} aria-current={isCurrent(path, n.href) ? "page" : undefined}>{n.label}</Link>
              </li>
            ))}
            <li><Link className="talk" href="/contact" prefetch={false} aria-current={path === "/contact" ? "page" : undefined}>Let&apos;s talk</Link></li>
          </ul>
        </nav>
        <button type="button" className="of-menu-btn" aria-expanded={open} aria-controls="of-sheet" aria-label="Menu" onClick={() => setOpen(true)}>
          <svg width="22" height="12" viewBox="0 0 22 12" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M0 1h22M8 11h14" /></svg>
        </button>
      </header>
      <div className="of-sheet" id="of-sheet" hidden={!open} role="dialog" aria-modal="true" aria-label="Menu">
        <div className="row">
          <Link className="of-brand" href="/" prefetch={false} onClick={() => setOpen(false)}><b>Omar Kamel</b></Link>
          <button type="button" className="of-menu-btn" style={{ display: "inline-flex" }} aria-label="Close menu" onClick={() => setOpen(false)}>
            <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M2 2l14 14M16 2 2 16" /></svg>
          </button>
        </div>
        <nav aria-label="Menu">
          <Link href="/" prefetch={false} aria-current={path === "/" ? "page" : undefined} onClick={() => setOpen(false)}>Home</Link>
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} prefetch={false} aria-current={isCurrent(path, n.href) ? "page" : undefined} onClick={() => setOpen(false)}>{n.label}</Link>
          ))}
          <Link href="/services" prefetch={false} aria-current={path === "/services" ? "page" : undefined} onClick={() => setOpen(false)}>Services</Link>
          <Link href="/contact" prefetch={false} aria-current={path === "/contact" ? "page" : undefined} onClick={() => setOpen(false)} style={{ color: "var(--accent)" }}>Let&apos;s talk</Link>
        </nav>
        <div className="foot">
          <span>Based in Dubai, UAE</span>
          <div>{SOCIAL.map((s) => <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a>)}</div>
        </div>
      </div>
    </>
  );
}
