import type { MetadataRoute } from 'next';

type CatalogProduct = { slug: string; updatedAt: string };

const staticRoutes = [
  '',
  '/products',
  '/about',
  '/contact',
  '/shipping',
  '/returns',
  '/size-guide',
  '/sustainability',
  '/careers',
  '/privacy',
  '/terms',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${siteUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1 : route === '/products' ? 0.9 : 0.6,
  }));

  try {
    const response = await fetch(`${apiUrl}/products?limit=100`, {
      next: { revalidate: 3_600 },
    });
    if (!response.ok) return entries;

    const payload = (await response.json()) as { data?: CatalogProduct[] };
    for (const product of payload.data ?? []) {
      entries.push({
        url: `${siteUrl}/products/${product.slug}`,
        lastModified: new Date(product.updatedAt),
        changeFrequency: 'weekly',
        priority: 0.8,
      });
    }
  } catch {
    // Static routes still produce a valid sitemap while the API is unavailable at build time.
  }

  return entries;
}
