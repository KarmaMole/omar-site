import { MetadataRoute } from "next";
import { getWorkSitemapEntries, getProjectSitemapEntries, getBlogSitemapEntries } from "@/lib/payload/queries";
import { SITE_URL } from "@/lib/constants";

export const revalidate = 3600;

const baseUrl = SITE_URL;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [work, projects, posts] = await Promise.all([
    getWorkSitemapEntries(),
    getProjectSitemapEntries(),
    getBlogSitemapEntries(),
  ]);

  // Google ignores priority and changeFrequency; lastModified is what it uses
  /* the newest edit in each collection dates the page that lists it */
  const newest = (docs: { updatedAt?: string | null }[]) => {
    const t = Math.max(0, ...docs.map((d) => (d.updatedAt ? Date.parse(d.updatedAt) : 0)));
    return t ? { lastModified: new Date(t) } : {};
  };
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, ...newest([...work, ...projects]) },
    { url: `${baseUrl}/work`, ...newest([...work, ...projects]) },
    { url: `${baseUrl}/services` },
    { url: `${baseUrl}/studio`, ...newest(projects) },
    { url: `${baseUrl}/dispatch`, ...newest(posts) },
    { url: `${baseUrl}/about` },
    { url: `${baseUrl}/transmissions` },
    { url: `${baseUrl}/contact` },
  ];

  const entries = (path: string, docs: { slug: string; updatedAt?: string | null }[]) =>
    docs.map((doc) => ({
      url: `${baseUrl}/${path}/${doc.slug}`,
      ...(doc.updatedAt ? { lastModified: new Date(doc.updatedAt) } : {}),
    }));

  return [...staticPages, ...entries("work", work), ...entries("studio", projects), ...entries("dispatch", posts)];
}
