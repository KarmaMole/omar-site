"use client";

import { useState } from "react";

/** The piece's still with a scarlet play button; the player loads only on click. */
export default function Player({ img, set, alt, embed, label, ratio, title }: { img: string; set?: string; alt: string; embed: string | null; label: string; ratio: number; title: string }) {
  const [on, setOn] = useState(false);
  return (
    <div className="of-frame" style={{ aspectRatio: String(on ? 16 / 9 : ratio) }}>
      {on && embed ? (
        <iframe src={embed} title={title} allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
      ) : (
        <>
          {img ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} srcSet={set || undefined} sizes="(max-width: 960px) 100vw, 66vw" alt={alt} fetchPriority="high" />
          ) : null}
          {embed ? (
            <button type="button" className="play" onClick={() => setOn(true)}>
              <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path d="M0 0l12 7-12 7z" fill="currentColor" /></svg>
              {label}
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
