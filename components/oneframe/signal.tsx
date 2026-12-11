"use client";

import { useEffect, useRef, useState } from "react";
import type { Channel } from "@/lib/transmissions";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Transmissions, "Signal": the three names huge, one tuned in at a time. Hover, focus, tap or the
 * arrow keys change channel; the side panel swaps and the signal line along the bottom spikes.
 */
export default function Signal({ channels, start = 1 }: { channels: Channel[]; start?: number }) {
  const [on, setOn] = useState(start);
  const line = useRef<SVGPolylineElement>(null);
  const kick = useRef(1);
  const [swapped, setSwapped] = useState(false);
  const n = channels.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.key === "ArrowDown" || e.key === "ArrowRight") { setSwapped(true); setOn((k) => (k + 1) % n); }
      else if (e.key === "ArrowUp" || e.key === "ArrowLeft") { setSwapped(true); setOn((k) => (k - 1 + n) % n); }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [n]);

  useEffect(() => { kick.current = 1; }, [on]);
  const pick = (k: number) => { if (k !== on) setSwapped(true); setOn(k); };

  /* the signal line: a slow carrier wave with a burst in the middle; it spikes when the channel changes */
  useEffect(() => {
    const el = line.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let t = 0;
    const draw = () => {
      const k = kick.current;
      const pts: string[] = [];
      for (let x = 0; x <= 1440; x += 6) {
        const near = Math.exp(-(((x - 900) / 260) ** 2));
        const amp = 3 + near * (16 + 22 * k);
        const y = 60 + (Math.sin(x / 23 + t * 2.2) * 0.65 + Math.sin(x / 7.3 - t * 3.1) * 0.35) * amp;
        pts.push(`${x},${y.toFixed(1)}`);
      }
      el.setAttribute("points", pts.join(" "));
    };
    const loop = () => {
      t += 1 / 60;
      kick.current *= 0.965;
      draw();
      raf = requestAnimationFrame(loop);
    };
    if (still) { kick.current = 0; draw(); return; }
    let seen = true;
    const vis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && seen) raf = requestAnimationFrame(loop);
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; vis(); });
    io.observe(el.ownerSVGElement ?? el);
    vis();
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const c = channels[on];
  return (
    <section className="of-signal" aria-label="Transmissions">
      <p className="kick m"><i className="live" aria-hidden="true" />Transmissions · tuned to {pad(on + 1)}</p>
      <div className="names" role="tablist" aria-label="Channels">
        {channels.map((ch, k) => (
          <button
            key={ch.key}
            type="button"
            role="tab"
            id={`ch-${ch.key}`}
            aria-selected={k === on}
            aria-controls="ch-panel"
            onMouseEnter={() => pick(k)}
            onFocus={() => pick(k)}
            onClick={() => pick(k)}
          >
            <small>{pad(k + 1)}</small>
            <span>{ch.name}</span>
          </button>
        ))}
      </div>
      <aside className={`panel${swapped ? " swap" : ""}`} id="ch-panel" role="tabpanel" aria-labelledby={`ch-${c.key}`} aria-live="polite" key={c.key}>
        <p className="m dim">{c.kind} · {c.domain}</p>
        <h2>{c.head}</h2>
        <p className="tx">{c.text}</p>
        <ol>
          {c.lines.map((l, j) => (
            <li key={l.text}>
              <b>{pad(j + 1)}</b>
              {l.href ? <a href={l.href} target="_blank" rel="noopener noreferrer">{l.text}</a> : <span>{l.text}</span>}
            </li>
          ))}
        </ol>
        <a className="ul go" href={c.url} target="_blank" rel="noopener noreferrer">Open {c.domain} <span aria-hidden="true">↗</span></a>
      </aside>
      <svg className="wave" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <polyline ref={line} fill="none" stroke="var(--accent)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </section>
  );
}
