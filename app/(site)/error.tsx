"use client";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <section className="of-lost">
      <span className="m hot">Error</span>
      <h1>Something broke.</h1>
      <p>Sorry, this page hit a problem. Please try again.</p>
      {error.digest ? <p className="m">Reference: {error.digest}</p> : null}
      <p className="row"><button type="button" className="of-btn" onClick={reset}>Try again</button></p>
    </section>
  );
}
