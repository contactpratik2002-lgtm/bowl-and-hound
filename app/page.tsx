import Image from 'next/image';
import Link from 'next/link';
import { findProduct } from '@/lib/catalog';
import { ProductGrid } from '@/components/product-ui';

const featured = findProduct('chicken-rice');
const featuredProducts = ['chicken-rice', 'beef-carrot-stew', 'freeze-dried-salmon']
  .flatMap(slug => {
    const product = findProduct(slug);
    return product ? [product] : [];
  });
const categories = [
  { name: 'Dry Food', description: 'Crunchy kibble for everyday bowls.' },
  { name: 'Wet Food', description: 'Spoonable stews and smooth pâtés.' },
  { name: 'Toppers', description: 'Freeze-dried bites to crumble over meals.' },
];

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title"><span>Good food.</span><em>Happy dogs.</em></h1>
          <p>Fill their bowl with crunchy kibble, hearty wet food, or a sprinkle of freeze-dried toppers.</p>
          <Link href="/shop" className="primary hero-cta">
            Shop dog food <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="hero-art">
          <Image
            src="/brand/bowl-and-hound-mealtime.webp"
            alt="A golden retriever beside a bowl of kibble and a Bowl & Hound Chicken & Rice bag"
            fill
            preload
            sizes="(max-width: 767px) 100vw, 55vw"
          />
          {featured && (
            <Link href={`/products/${featured.slug}`} className="hero-product">
              Explore {featured.name} <span aria-hidden="true">↗</span>
            </Link>
          )}
        </div>
      </section>
      <section className="shell shell-wide collection">
        <h2 className="mb-4">Shop by food type</h2>
        <div className="category-grid">
          {categories.map(({ name, description }) => (
            <Link key={name} href={{ pathname: '/shop', query: { category: name } }} className="panel category-card">
              <div>
                <h3 className="product-name">{name}</h3>
                <p className="muted mt-1 text-sm">{description}</p>
              </div>
              <span aria-hidden="true">↗</span>
            </Link>
          ))}
        </div>
        <section aria-labelledby="featured-products" className="mt-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="featured-products">Featured picks</h2>
            <Link href="/shop" className="secondary">Shop all products</Link>
          </div>
          <ProductGrid products={featuredProducts} />
        </section>
      </section>
    </>
  );
}
