import type { Metadata } from 'next';

type ProductMetadata = {
  name: string;
  slug: string;
  description: string;
  metaTitle?: string | null;
  metaDescription?: string | null;
  basePrice: number;
  salePrice?: number | null;
  images?: Array<{ url: string; altText?: string | null }>;
  brand?: { name: string };
  variants?: Array<{ stock: number; reservedStock: number }>;
};

async function loadProduct(slug: string): Promise<ProductMetadata | null> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
  try {
    const response = await fetch(`${apiUrl}/products/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: ProductMetadata };
    return payload.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await loadProduct(params.slug);
  if (!product) return { title: 'Không tìm thấy sản phẩm | APEXCORE' };

  const title = product.metaTitle || `${product.name} | APEXCORE`;
  const description = product.metaDescription || product.description;
  const image = product.images?.[0]?.url;

  return {
    title,
    description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title,
      description,
      type: 'website',
      url: `/products/${product.slug}`,
      images: image ? [{ url: image, alt: product.images?.[0]?.altText || product.name }] : [],
    },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : [] },
  };
}

export default async function ProductLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { slug: string };
}) {
  const product = await loadProduct(params.slug);
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const structuredData = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description,
        image: product.images?.map((image) => image.url),
        brand: product.brand ? { '@type': 'Brand', name: product.brand.name } : undefined,
        offers: {
          '@type': 'Offer',
          priceCurrency: 'VND',
          price: product.salePrice ?? product.basePrice,
          url: `${siteUrl}/products/${product.slug}`,
          availability: product.variants?.some(
            (variant) => variant.stock - variant.reservedStock > 0,
          )
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      }
    : null;

  return (
    <>
      {structuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(structuredData).replace(/</g, '\\u003c'),
          }}
        />
      )}
      {children}
    </>
  );
}
