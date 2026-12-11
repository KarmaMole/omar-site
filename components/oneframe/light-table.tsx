"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { SHELVES, type Piece, type Shelf } from "@/lib/oneframe";

const WIDTHS = [240, 190, 280, 170, 230, 300, 200, 160, 260, 210];
const GAP_X = 56;
const GAP_Y = 64;
const CAP = 34;

/** Deterministic jitter so the table looks laid out by hand but never moves between visits. */
function jitter(n: number, span: number) {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return Math.round((x - Math.floor(x) - 0.5) * span);
}

type Placed = Piece & { x: number; y: number; w: number; big: boolean };

/** Rows on a wide sheet; the first piece is picked up (larger), the rest vary in size and sit a little off the line. */
function layout(pieces: Piece[], sheetW: number): { placed: Placed[]; h: number } {
  const placed: Placed[] = [];
  let x = 96;
  let y = 150;
  let rowH = 0;
  pieces.forEach((p, k) => {
    const big = k === 0;
    const w = big ? 560 : WIDTHS[k % WIDTHS.length];
    const h = w / (p.ratio || 16 / 9) + (big ? 52 : CAP);
    if (x + w > sheetW - 96) {
      x = 96 + Math.abs(jitter(k, 80));
      y += rowH + GAP_Y;
      rowH = 0;
    }
    const dy = big ? 0 : jitter(k + 7, 40);
    placed.push({ ...p, x, y: y + dy, w, big });
    rowH = Math.max(rowH, h + dy);
    x += w + GAP_X + Math.abs(jitter(k + 3, 40));
  });
  return { placed, h: y + rowH + 200 };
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
  const sheetW = Math.max(vw * 1.9, 2200);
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
                  <img src={p.big ? p.img : p.thumb} alt="" width={p.w} height={Math.round(p.w / p.ratio)} loading={p.y < 900 ? "eager" : "lazy"} draggable={false} />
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
          <span className="hint">DRAG TO MOVE</span>
          <button type="button" className="zoom" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.15).toFixed(2)))}>&minus;</button>
          <button type="button" className="zoom" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>+</button>
          <button type="button" className="as-list" onClick={() => setList(true)}>VIEW AS LIST</button>
        </div>
      </div>
    </section>
  );
}
