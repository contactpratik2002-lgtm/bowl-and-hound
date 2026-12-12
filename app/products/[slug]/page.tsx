import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { Metadata } from 'next';
import { products, findProduct } from '@/lib/catalog';
import { AddButton, Prices, StockBadge } from '@/components/product-ui';
import { money } from '@/lib/pricing';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = findProduct((await params).slug);
  return { title: product?.name ?? 'Product not found', description: product?.description };
}

export default async function ProductPage({ params }: Props) {
  const product = findProduct((await params).slug);
  if (!product) notFound();
  const specifications = [
    ['Recipe', product.details.recipe],
    ['Texture', product.details.format],
    ['Pack size', product.details.packSize],
  ];

  return (
    <div className="shell page-space">
      <Link href="/shop" className="back-link">← Back to collection</Link>
      <section className="mt-5 grid items-start gap-5 md:grid-cols-[1.2fr_1fr]">
        <div className="detail-art">
          <Image src={product.image} alt={product.name} fill preload sizes="(max-width: 767px) 100vw, 640px" />
        </div>
        <div className="panel detail-panel">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <p className="stock sku">{product.sku}</p>
            <StockBadge stock={product.stock} />
          </div>
          <h1 className="detail-title">{product.name}</h1>
          <p className="muted mb-4 mt-2 text-sm">{product.category} · {product.details.packSize}</p>
          <div className="price-panel mb-5">
            <Prices product={product} />
            <p className="member-price mt-2 text-sm">Save {money(product.regularPrice - product.memberPrice)} with free membership in your bag.</p>
          </div>
          <AddButton product={product} detail />
          <Link className="back-link mt-4 inline-block" href="/cart">View your bag →</Link>
        </div>
      </section>
      <section aria-labelledby="product-details" className="panel detail-panel mt-5">
        <h2 id="product-details" className="text-xl font-bold">Product details</h2>
        <p className="muted mb-5 mt-2 max-w-prose">{product.description}</p>
        <dl className="grid gap-2 sm:grid-cols-3">
          {specifications.map(([label, value]) => (
            <div key={label} className="price-panel">
              <dt className="stock">{label}</dt>
              <dd className="mt-1 text-sm font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
