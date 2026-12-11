"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHELVES, type Piece, type Shelf } from "@/lib/oneframe";

/** Deterministic jitter so the table looks laid out by hand but never moves between visits. */
function jitter(n: number, span: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return Math.round((x - Math.floor(x) - 0.5) * span);
}

type Placed = Piece & { x: number; y: number; w: number; big: boolean };

/** Caption height: mono labels wrap at roughly 7px a character. */
function capH(p: Piece, w: number, big: boolean) {
  if (big) return 64;
  const chars = [p.client, p.title, p.year].join(" · ").length;
  return 14 + 18 * Math.max(1, Math.ceil((chars * 7) / w));
}

/**
 * Loose masonry: columns that fit the screen, each piece dropped into the shortest column,
 * a little narrower than its column, nudged sideways, with uneven gaps. The first piece is
 * picked up (two columns wide). Nothing lines up exactly, nothing scrolls sideways.
 */
function layout(pieces: Piece[], sheetW: number): { placed: Placed[]; h: number } {
  const pad = sheetW < 700 ? 20 : 72;
  const gap = sheetW < 700 ? 20 : 44;
  const cols = Math.max(2, Math.min(7, Math.round((sheetW - 2 * pad) / 330)));
  const colW = (sheetW - 2 * pad - gap * (cols - 1)) / cols;
  const top = sheetW < 700 ? 110 : 150;
  const colY = Array.from({ length: cols }, (_, c) => top + Math.abs(jitter(c + 31, 70)));
  const placed: Placed[] = [];
  pieces.forEach((p, k) => {
    const big = k === 0 && cols >= 3;
    const span = big ? 2 : 1;
    // shortest run of `span` columns
    let c = 0;
    let best = Infinity;
    for (let i = 0; i <= cols - span; i++) {
      const y = Math.max(...colY.slice(i, i + span));
      if (y < best - 1) { best = y; c = i; }
    }
    const slot = colW * span + gap * (span - 1);
    const portrait = (p.ratio || 16 / 9) < 1;
    const w = Math.round(big ? slot : slot * ((portrait ? 0.6 : 0.8) + (jitter(k + 5, 40) + 20) / (portrait ? 400 : 200)));
    const x = Math.round(pad + c * (colW + gap) + (slot - w) / 2 + (big ? 0 : jitter(k + 11, slot - w)));
    const y = Math.round(best + (big ? 0 : Math.abs(jitter(k + 17, 36))));
    const h = w / (p.ratio || 16 / 9) + capH(p, w, big);
    placed.push({ ...p, x, y, w, big });
    for (let i = c; i < c + span; i++) colY[i] = y + h + gap + Math.abs(jitter(k + 23, 40));
  });
  return { placed, h: Math.max(...colY) + 160 };
}

/**
 * The archive: every piece on one sand surface. Drag (or scroll, or swipe) to move around,
 * zoom with the buttons, filter by shelf. "View as list" gives the same pieces as a plain list.
 */
export default function LightTable({ pieces, initial = "all" }: { pieces: Piece[]; initial?: Shelf | "all" }) {
  const [shelf, setShelf] = useState<Shelf | "all">(initial);
  const [zoom, setZoom] = useState(1);
  const [asList, setAsList] = useState(false);
  const [vw, setVw] = useState(1440);
  const surface = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; sl: number; st: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const read = () => setVw(innerWidth);
    read();
    addEventListener("resize", read);
    try {
      if (sessionStorage.getItem("of-list") === "1") setAsList(true);
    } catch {}
    return () => removeEventListener("resize", read);
  }, []);

  const shown = useMemo(() => (shelf === "all" ? pieces : pieces.filter((p) => p.shelves.includes(shelf))), [pieces, shelf]);
  const sheetW = vw;
  const { placed, h } = useMemo(() => layout(shown, sheetW), [shown, sheetW]);
  const counts = useMemo(() => Object.fromEntries(SHELVES.map((s) => [s.value, pieces.filter((p) => p.shelves.includes(s.value)).length])), [pieces]);

  const setList = (v: boolean) => {
    setAsList(v);
    try { sessionStorage.setItem("of-list", v ? "1" : "0"); } catch {}
  };

  const filters = (
    <div className="of-filters" role="group" aria-label="Filter">
      <button type="button" aria-pressed={shelf === "all"} onClick={() => setShelf("all")}>All<sup>{pieces.length}</sup></button>
      {SHELVES.filter((s) => counts[s.value] > 0).map((s) => (
        <button key={s.value} type="button" aria-pressed={shelf === s.value} onClick={() => setShelf(s.value)}>{s.label}<sup>{counts[s.value]}</sup></button>
      ))}
    </div>
  );

  if (asList) {
    return (
      <section className="of-list" aria-label="All work, as a list">
        <ol>
          {shown.map((p, k) => (
            <li key={p.key}>
              <Link href={p.href} prefetch={false}>
                <span className="k">{String(k + 1).padStart(2, "0")}</span>
                <b>{p.title}</b>
                <span className="c">{p.client}</span>
                <span className="k">{p.year}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div className="bar">
          {filters}
          <div className="tools"><button type="button" onClick={() => setList(false)}>VIEW AS TABLE</button></div>
        </div>
      </section>
    );
  }

  return (
    <section className="of-table" aria-label="All work">
      <div
        className="surface"
        ref={surface}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || e.button !== 0) return;
          const s = surface.current!;
          drag.current = { x: e.clientX, y: e.clientY, sl: s.scrollLeft, st: s.scrollTop, moved: false };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) return;
          const dx = e.clientX - d.x;
          const dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 5) return;
          if (!d.moved) { d.moved = true; surface.current!.classList.add("drag"); }
          surface.current!.scrollLeft = d.sl - dx;
          surface.current!.scrollTop = d.st - dy;
        }}
        onClickCapture={(e) => {
          if (dragged.current) { e.preventDefault(); e.stopPropagation(); dragged.current = false; }
        }}
        onPointerUp={() => {
          dragged.current = !!drag.current?.moved;
          drag.current = null;
          surface.current?.classList.remove("drag");
        }}
        onPointerLeave={() => {
          drag.current = null;
          surface.current?.classList.remove("drag");
        }}
      >
        <div style={{ width: sheetW * zoom, height: h * zoom, position: "relative" }}>
          <div className="sheet" style={{ width: sheetW, height: h, transform: `scale(${zoom})` }}>
            {placed.map((p) => (
              <Link key={p.key} href={p.href} prefetch={false} className={`pc${p.big ? " big" : ""}`} style={{ left: p.x, top: p.y, width: p.w }} draggable={false}>
                <span className="im">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.big ? p.img : p.thumb} srcSet={p.big ? undefined : p.thumbs || undefined} sizes={p.big ? undefined : `${Math.round(p.w)}px`} alt="" width={p.w} height={Math.round(p.w / p.ratio)} loading={p.y < 900 ? "eager" : "lazy"} draggable={false} />
                </span>
                {p.big ? (
                  <span className="t">{p.title}<i>{p.meta}</i></span>
                ) : (
                  <span className="t">{[p.client !== p.title ? p.client : "", p.title, p.year].filter(Boolean).join(" · ")}</span>
                )}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <div className="bar">
        {filters}
        <div className="tools">
          <span className="hint">SCROLL OR DRAG</span>
          <button type="button" className="zoom" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}>&minus;</button>
          <button type="button" className="zoom" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>+</button>
          <button type="button" className="as-list" onClick={() => setList(true)}>VIEW AS LIST</button>
        </div>
      </div>
    </section>
  );
}
