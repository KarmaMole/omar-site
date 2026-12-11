"use client";

import Link from "next/link";
import { useState } from "react";

export type Post = { key: string; href: string; external: boolean; date: string; title: string; excerpt: string; cat: string; pub: string };

/** Titles on the left; the one under the pointer (or focus) shows its opening on the right. */
export default function WritingList({ posts, serif }: { posts: Post[]; serif: string }) {
  const [i, setI] = useState(0);
  const cur = posts[i];
  return (
    <div className="cols">
      <ol>
        {posts.map((p, k) => {
          const inner = (
            <>
              <span className="d">{p.date}</span>
              <span>
                <span className={`t ${serif}`}>{p.title}</span>
                {p.cat || p.pub ? (
                  <span className="k">
                    {p.cat}
                    {p.cat && p.pub ? " · " : ""}
                    {p.pub ? <>on {p.pub} <span aria-hidden="true">↗</span></> : null}
                  </span>
                ) : null}
                {p.excerpt ? <span className="x">{p.excerpt}</span> : null}
              </span>
            </>
          );
          const props = { "data-on": k === i ? "true" : undefined, onMouseEnter: () => setI(k), onFocus: () => setI(k) };
          return (
            <li key={p.key}>
              {p.external ? (
                <a href={p.href} target="_blank" rel="noopener noreferrer" {...props}>{inner}</a>
              ) : (
                <Link href={p.href} prefetch={false} {...props}>{inner}</Link>
              )}
            </li>
          );
        })}
      </ol>
      {cur ? (
        <div className="peek" aria-hidden="true">
          <span className="m hot">{cur.date}</span>
          <p className={serif}>{cur.excerpt}</p>
          <span className="ul" style={{ alignSelf: "flex-start", fontSize: 14 }}>Read the piece</span>
        </div>
      ) : null}
    </div>
  );
}
