import type { MetadataRoute } from "next";
import { getPublicPortfolio } from "@/lib/data/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://example.com";
  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/index",
    "/selected",
    "/exhibitions",
    "/about",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: "weekly",
    priority: route === "" ? 1 : 0.8,
  }));

  try {
    const portfolio = await getPublicPortfolio();
    const seriesRoutes: MetadataRoute.Sitemap = portfolio.series.map((s) => ({
      url: `${baseUrl}/series/${s.slug}`,
      lastModified: s.updated_at ? new Date(s.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.7,
    }));
    return [...staticRoutes, ...seriesRoutes];
  } catch {
    return staticRoutes;
  }
}
