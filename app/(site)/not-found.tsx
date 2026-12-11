import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  // The layout title template appends ": Omar Kamel"
  title: "Not Found",
};

export default function NotFound() {
  return (
    <section className="of-lost">
      <span className="m hot">404</span>
      <h1>Not found.</h1>
      <p>The page you are looking for does not exist or has moved.</p>
      <p className="row">
        {[["/", "Home"], ["/work", "All work"], ["/dispatch", "Writing"], ["/contact", "Let's talk"]].map(([href, label]) => (
          <Link key={href} className="ul" href={href} prefetch={false}>{label}</Link>
        ))}
      </p>
    </section>
  );
}
