"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/** Ask the tuner to change channel: full-screen static, the route changes under it, the static clears onto the new page. */
export function tuneTo(href: string) {
  dispatchEvent(new CustomEvent("of:tune", { detail: href }));
}

type Phase = "idle" | "in" | "hold" | "out";

/**
 * Lives in the layout, so the static survives the navigation: it covers the old page, stays up while the
 * new route renders, then clears with a roll and a flicker. Reduced motion: a plain navigation.
 */
export default function Tuner() {
  const router = useRouter();
  const path = usePathname() || "/";
  const [phase, setPhase] = useState<Phase>("idle");
  const [target, setTarget] = useState<string | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const href = (e as CustomEvent<string>).detail;
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(href); return; }
      setTarget(href);
      setPhase("in");
      setTimeout(() => { setPhase("hold"); router.push(href); }, 240);
    };
    addEventListener("of:tune", on);
    return () => removeEventListener("of:tune", on);
  }, [router]);

  /* once the new page is in, give it a beat to paint, then clear the static */
  useEffect(() => {
    if (phase !== "hold" || !target || path !== target) return;
    const t = setTimeout(() => {
      setPhase("out");
      document.documentElement.dataset.tuned = "1";
    }, 160);
    return () => clearTimeout(t);
  }, [phase, path, target]);

  /* never leave the screen covered if the navigation stalls */
  useEffect(() => {
    if (phase !== "hold") return;
    const t = setTimeout(() => setPhase("out"), 4000);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "out") return;
    const t = setTimeout(() => {
      setPhase("idle");
      setTarget(null);
      delete document.documentElement.dataset.tuned;
    }, 900);
    return () => clearTimeout(t);
  }, [phase]);

  /* the noise: grain plus a slow rolling bar, about 30 frames a second while visible */
  useEffect(() => {
    const el = cv.current;
    const ctx = el?.getContext("2d");
    if (phase === "idle" || !el || !ctx) return;
    const w = (el.width = 320);
    const h = (el.height = 180);
    const img = ctx.createImageData(w, h);
    let raf = 0;
    let last = 0;
    let roll = Math.random() * h;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 33) return;
      last = t;
      roll = (roll + 3.5) % h;
      const d = img.data;
      for (let y = 0; y < h; y++) {
        const band = Math.abs(y - roll) < 14 ? 1.35 : 1;
        const tear = Math.random() < 0.02 ? 1.5 : 1;
        for (let x = 0; x < w; x++) {
          const p = (y * w + x) * 4;
          const v = Math.min(255, Math.random() * 190 * band * tear) | 0;
          d[p] = v;
          d[p + 1] = v * 0.97;
          d[p + 2] = v * 0.92;
          d[p + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  if (phase === "idle") return null;
  return (
    <div className={`of-tuner ${phase}`} aria-hidden="true">
      <canvas ref={cv} />
      <span className="m">Tuning</span>
    </div>
  );
}
