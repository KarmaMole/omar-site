import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import Chrome from "@/components/oneframe/chrome";
import EndLine from "@/components/oneframe/end-line";
import Tuner from "@/components/oneframe/tuner";
import { SITE_URL } from "@/lib/constants";
import "../globals.css";
import "./oneframe.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-inter",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-mono",
  display: "swap",
});

/* the archive is the one sand page: set the theme before first paint so it never flashes stone */
const THEME = `document.documentElement.dataset.theme=/^\\/(work|studio)\\/?$/.test(location.pathname)?"sand":"stone"`;

export const metadata: Metadata = {
  title: {
    default: "Omar Kamel: AI Creative & Production Lead",
    template: "%s: Omar Kamel",
  },
  description:
    "AI Creative & Production Lead with 20+ years across Cairo, Italy, and Dubai. Specializing in AI video/image generation, creative production, and digital content.",
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Omar Kamel",
  },
  twitter: {
    card: "summary_large_image",
    creator: "@omarkamel",
  },
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#1C1917",
};

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
        <link rel="preload" href="/fonts/metropolis-semibold.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/metropolis-medium.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>
        <a href="#main-content" className="skip">Skip to content</a>
        <Chrome />
        <main id="main-content">{children}</main>
        <EndLine />
        <Tuner />
        <Analytics />
      </body>
    </html>
  );
}
