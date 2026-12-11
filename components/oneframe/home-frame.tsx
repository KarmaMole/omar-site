"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Piece } from "@/lib/oneframe";
import { tuneTo } from "./tuner";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The homepage: one full-screen still, and a line of titles along the bottom that swaps it.
 * Arrow keys step through; on phones the frame swipes. Stills load lazily after the first.
 */
export default function HomeFrame({ pieces, channels = [] }: { pieces: Piece[]; channels?: string[] }) {
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<Set<number>>(() => new Set([0]));
  const idx = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);
  const router = useRouter();
  /* relaxed auto-advance: a new frame every 9s; held while the visitor is on the line of titles,
     and stopped for good once they pick, swipe or key through themselves */
  const [held, setHeld] = useState(false);
  const [manual, setManual] = useState(false);
  /* the work, then one more channel: Transmissions */
  const work = pieces.length;
  const n = work + (channels.length ? 1 : 0);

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
    if (manual || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => { if (!document.hidden) go(i + 1); }, 9000);
    return () => clearTimeout(t);
  }, [i, held, manual, go]);

  /* picking the Transmissions channel: the tuner's static takes the screen and clears onto the page itself */
  const tune = () => {
    setManual(true);
    tuneTo("/transmissions");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.key === "ArrowRight") { setManual(true); go(i + 1); }
      else if (e.key === "ArrowLeft") { setManual(true); go(i - 1); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [i, go]);

  useEffect(() => {
    idx.current?.querySelector<HTMLElement>(`[data-k="${i}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [i]);

  const tuned = i === work && channels.length > 0;
  const cur = pieces[i];
  if (!cur && !tuned) return null;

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
        if (Math.abs(dx) > 48) { setManual(true); go(i + (dx < 0 ? 1 : -1)); }
      }}
    >
      <div className="stage">
        {pieces.map((p, k) =>
          seen.has(k) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.key} src={p.img} srcSet={p.set || undefined} sizes="100vw" alt={k === i ? p.alt : ""} aria-hidden={k === i ? undefined : true} className={k === i ? "on" : undefined} fetchPriority={k === 0 ? "high" : "low"} decoding="async" />
          ) : null,
        )}
        {channels.length ? <Static on={tuned} names={channels} /> : null}
      </div>
      <div className="scrim" />
      {tuned ? (
        <div className="cap" aria-live={manual ? "polite" : "off"} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span className="m hot"><i className="live" aria-hidden="true" />{pad(i + 1)} / {pad(n)} · On air</span>
          <h2><Link href="/transmissions" prefetch={false}>Transmissions</Link></h2>
          <p>
            {channels.join(", ")}. <Link className="ul" href="/transmissions" prefetch={false}>Tune in</Link>
          </p>
        </div>
      ) : (
        <div className="cap" aria-live={manual ? "polite" : "off"} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
          <span className="m hot">{pad(i + 1)} / {pad(n)}</span>
          <h2><Link href={cur.href} prefetch={false}>{cur.title}</Link></h2>
          <p>
            {cur.meta ? `${cur.meta}. ` : ""}
            <Link className="ul" href={cur.href} prefetch={false}>Watch</Link>
          </p>
        </div>
      )}
      <div className="idx" ref={idx} role="group" aria-label="Choose a piece" onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={() => setHeld(false)}>
        {pieces.map((p, k) => (
          <Link key={p.key} href={p.href} prefetch={false} data-k={k} aria-current={k === i ? "true" : undefined} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); setManual(true); go(k); }}>{p.short}</Link>
        ))}
        {channels.length ? (
          <>
            <span className="sep" aria-hidden="true" />
            <Link href="/transmissions" prefetch={false} className="tx" data-k={work} aria-current={tuned ? "true" : undefined} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); tune(); }} onMouseEnter={() => router.prefetch("/transmissions")} onFocus={() => router.prefetch("/transmissions")}><i className="live" aria-hidden="true" />Transmissions</Link>
          </>
        ) : null}
      </div>
      <span className="hint" aria-hidden="true">SWIPE THE FRAME OR THE LINE</span>
    </section>
  );
}

/**
 * The Transmissions channel on the homepage frame: a burst of TV static when it's tuned in,
 * settling to a faint dead-channel grain behind the three names.
 */
function Static({ on, names }: { on: boolean; names: string[] }) {
  const cv = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = cv.current;
    const ctx = el?.getContext("2d");
    if (!on || !el || !ctx) return;
    const w = (el.width = 240);
    const h = (el.height = 135);
    const img = ctx.createImageData(w, h);
    const frame = () => {
      const d = img.data;
      for (let p = 0; p < d.length; p += 4) {
        const v = (Math.random() * 255) | 0;
        d[p] = d[p + 1] = d[p + 2] = v;
        d[p + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { frame(); return; }
    let raf = 0;
    const end = performance.now() + 700;
    const loop = (t: number) => {
      frame();
      if (t < end) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [on]);
  return (
    <div className={`tx-ch${on ? " on" : ""}`} aria-hidden="true">
      <canvas ref={cv} />
      <div className="names">{names.map((x, k) => <span key={x}><small>{pad(k + 1)}</small>{x}</span>)}</div>
    </div>
  );
}
