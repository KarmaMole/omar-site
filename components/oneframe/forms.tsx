"use client";

import { useRef, useState } from "react";

const KINDS = ["AI video", "The workshop", "A digital build", "Film and post", "Brand and design", "Something else"];
const FALLBACK_ERROR = "Something went wrong. Please email omar@omarkamel.com directly.";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = "idle" | "sending" | "error" | "sent";

/** Posts to /api/contact (same contract as before: name, email, message, honeypot "website"). */
function useSend() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<Record<string, boolean>>({});
  const sentRef = useRef<HTMLHeadingElement>(null);

  async function send(form: HTMLFormElement, preface = "") {
    const f = new FormData(form);
    const name = String(f.get("name") ?? "").trim();
    const email = String(f.get("email") ?? "").trim();
    const message = String(f.get("message") ?? "").trim();
    const bad = { name: !name, email: !EMAIL.test(email), message: !message };
    setInvalid(bad);
    const first = (["name", "email", "message"] as const).find((k) => bad[k]);
    if (first) {
      (form.elements.namedItem(first) as HTMLElement | null)?.focus();
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message: preface ? `${preface}\n\n${message}` : message, website: String(f.get("website") ?? "") }),
      });
      let data: { success?: boolean; error?: unknown } | null = null;
      try { data = await res.json(); } catch { data = null; }
      if (!res.ok || !data?.success) {
        setError(typeof data?.error === "string" && data.error ? data.error : FALLBACK_ERROR);
        setStatus("error");
        return;
      }
      setStatus("sent");
      requestAnimationFrame(() => sentRef.current?.focus());
    } catch {
      setError("Network error. Please check your connection and try again.");
      setStatus("error");
    }
  }
  return { status, error, invalid, sentRef, send };
}

function Sent({ r }: { r: React.RefObject<HTMLHeadingElement | null> }) {
  return (
    <div className="sent" role="status">
      <h2 ref={r} tabIndex={-1}>Sent. Talk soon.</h2>
      <p>It goes straight to me, and I reply myself.</p>
    </div>
  );
}

/** The short form on About: name, email, a few lines. */
export function QuickForm() {
  const { status, error, invalid, sentRef, send } = useSend();
  if (status === "sent") return <Sent r={sentRef} />;
  return (
    <form className="of-quick" noValidate onSubmit={(e) => { e.preventDefault(); send(e.currentTarget); }}>
      <span className="m hot">Let&apos;s talk</span>
      <p className="ask">Tell me what you&apos;re making. I&apos;ll tell you how I&apos;d make it.</p>
      <label><span className="m">Name</span><input name="name" autoComplete="name" required aria-invalid={invalid.name || undefined} /></label>
      <label><span className="m">Email</span><input name="email" type="email" autoComplete="email" required aria-invalid={invalid.email || undefined} /></label>
      <label><span className="m">A few lines about the project</span><textarea name="message" rows={1} required aria-invalid={invalid.message || undefined} /></label>
      <label className="hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      {Object.values(invalid).some(Boolean) ? <p className="err" role="alert">Name, a valid email and a few lines are needed.</p> : null}
      {status === "error" ? <p className="err" role="alert">{error}</p> : null}
      <button type="submit" className="of-btn" style={{ marginTop: 12 }} disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send"}</button>
    </form>
  );
}

/** The full form on /contact: who, what it is, what you need; timeline and budget optional. */
export function ContactForm() {
  const { status, error, invalid, sentRef, send } = useSend();
  if (status === "sent") return <Sent r={sentRef} />;
  return (
    <form
      className="of-form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const kinds = f.getAll("kind").map(String);
        const timeline = String(f.get("timeline") ?? "");
        const budget = String(f.get("budget") ?? "");
        const preface = [kinds.length ? `What it is: ${kinds.join(", ")}` : "", timeline ? `Timeline: ${timeline}` : "", budget ? `Budget: ${budget}` : ""].filter(Boolean).join("\n");
        send(e.currentTarget, preface);
      }}
    >
      <fieldset>
        <legend><b>01</b>About you</legend>
        <div className="pair">
          <label className="fld"><span>Name</span><input name="name" autoComplete="name" required aria-invalid={invalid.name || undefined} /></label>
          <label className="fld"><span>Email</span><input name="email" type="email" autoComplete="email" required aria-invalid={invalid.email || undefined} /></label>
        </div>
      </fieldset>
      <fieldset>
        <legend><b>02</b>The project</legend>
        <div className="fld">
          <span id="kind-l">What is it, pick any</span>
          <div className="toggles" role="group" aria-labelledby="kind-l">
            {KINDS.map((k) => <label key={k}><input type="checkbox" name="kind" value={k} />{k}</label>)}
          </div>
        </div>
        <label className="fld">
          <span>What you need</span>
          <textarea name="message" rows={5} required aria-invalid={invalid.message || undefined} aria-describedby="msg-help" />
          <small id="msg-help">What it is, who it is for, and anything already made. Links welcome.</small>
        </label>
      </fieldset>
      <fieldset>
        <legend><b>03</b>Optional</legend>
        <div className="pair">
          <label className="fld"><span>Timeline</span>
            <select name="timeline" defaultValue="">
              <option value="">Not sure yet</option><option>This month</option><option>Next one to three months</option><option>Later this year</option>
            </select>
          </label>
          <label className="fld"><span>Budget</span>
            <select name="budget" defaultValue="">
              <option value="">Rather discuss it</option><option>Under $5k</option><option>$5k to $15k</option><option>$15k to $50k</option><option>$50k and up</option>
            </select>
          </label>
        </div>
      </fieldset>
      <label className="hp" aria-hidden="true">Website <input name="website" tabIndex={-1} autoComplete="off" /></label>
      {Object.values(invalid).some(Boolean) ? <p className="err" role="alert">Name, a valid email and a few lines about the project are needed.</p> : null}
      {status === "error" ? <p className="err" role="alert">{error}</p> : null}
      <div className="send">
        <small>Goes straight to me. No list, no newsletter.</small>
        <button type="submit" className="of-btn" disabled={status === "sending"}>{status === "sending" ? "Sending" : "Send"} <span aria-hidden="true">&rarr;</span></button>
      </div>
    </form>
  );
}
