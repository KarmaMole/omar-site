"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Piece } from "@/lib/oneframe";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The homepage: one full-screen still, and a line of titles along the bottom that swaps it.
 * Arrow keys step through; on phones the frame swipes. Stills load lazily after the first.
 */
export default function HomeFrame({ pieces }: { pieces: Piece[] }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const idx = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const n = pieces.length;

  const go = useCallback((k: number) => {
    const next = (k + n) % n;
    setI(next);
    setSeen((s) => (s.has(next) ? s : new Set(s).add(next)));
  }, [n]);

  /* warm the next two stills once the first has painted */
  useEffect(() => {
    const t = setTimeout(() => setSeen((s) => new Set([...s, 1 % n, 2 % n])), 1200);
    return () => clearTimeout(t);
  }, [n]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.key === "ArrowRight") go(i + 1);
      else if (e.key === "ArrowLeft") go(i - 1);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [i, go]);

  useEffect(() => {
    idx.current?.querySelector<HTMLElement>(`[data-k="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [i]);

  const cur = pieces[i];
  if (!cur) return null;

  return (
    <section
      className="of-home"
      aria-roledescription="carousel"
      aria-label="Selected work"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 48) go(i + (dx < 0 ? 1 : -1));
      }}
    >
      <div className="stage">
        {pieces.map((p, k) =>
          seen.has(k) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.key} src={p.img} srcSet={p.set || undefined} sizes="100vw" alt={k === i ? p.alt : ""} aria-hidden={k === i ? undefined : true} className={k === i ? "on" : undefined} fetchPriority={k === 0 ? "high" : "low"} decoding="async" />
          ) : null,
        )}
      </div>
      <div className="scrim" />
      <div className="cap" aria-live="polite">
        <span className="m hot">{pad(i + 1)} / {pad(n)}</span>
        <h2><Link href={cur.href} prefetch={false}>{cur.title}</Link></h2>
        <p>
          {cur.meta ? `${cur.meta}. ` : ""}
          <Link className="ul" href={cur.href} prefetch={false}>Watch</Link>
        </p>
      </div>
      <div className="idx" ref={idx} role="group" aria-label="Choose a piece">
        {pieces.map((p, k) => (
          <button key={p.key} type="button" data-k={k} aria-current={k === i ? "true" : undefined} onClick={() => go(k)}>{p.short}</button>
        ))}
      </div>
      <span className="hint" aria-hidden="true">SWIPE THE FRAME OR THE LINE</span>
    </section>
  );
}
