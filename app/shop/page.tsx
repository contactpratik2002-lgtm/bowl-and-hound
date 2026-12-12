import type { Metadata } from 'next';
import Image from 'next/image';
import ShopCatalog from '@/components/shop-catalog';
import { products } from '@/lib/catalog';

export const metadata: Metadata = { title: 'Shop Dog Food' };

type Props = { searchParams: Promise<{ category?: string | string[] }> };

export default async function ShopPage({ searchParams }: Props) {
  const { category } = await searchParams;
  const initialCategory = products.find(product => product.category === category)?.category ?? 'All';

  return (
    <div className="shell shell-wide">
      <section className="shop-hero" aria-labelledby="shop-title">
        <div className="shop-hero-copy">
          <h1 id="shop-title" className="detail-title">Shop dog food</h1>
          <p className="muted">Explore dry food, wet recipes, and freeze-dried toppers. Join free in your bag to unlock member prices.</p>
        </div>
        <div className="shop-hero-art" aria-hidden="true">
          <Image src="/brand/bowl-and-hound-mealtime.webp" alt="" fill preload sizes="(max-width: 639px) 100vw, 42vw" />
        </div>
      </section>
      <section aria-label="Product catalog" className="shop-catalog">
        <ShopCatalog key={initialCategory} products={products} initialCategory={initialCategory} />
      </section>
    </div>
  );
}
