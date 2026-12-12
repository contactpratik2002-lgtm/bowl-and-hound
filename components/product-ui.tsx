'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { money } from '@/lib/pricing';
import type { Product } from '@/lib/types';
import { useCart } from './cart-provider';

export function Prices({ product }: { product: Product }) {
  return (
    <div className="prices">
      <span><small>Regular price</small>{money(product.regularPrice)}</span>
      <span className="member-price"><small>Member price</small>{money(product.memberPrice)}</span>
    </div>
  );
}

export function StockBadge({ stock }: { stock: number }) {
  return <span className="stock-badge" data-sold-out={stock === 0}>{stock ? `${stock} in stock` : 'Sold out'}</span>;
}

type QuantityControlProps = {
  value: number;
  max: number;
  label: string;
  disabled?: boolean;
  onChange: (value: number) => void;
};

export function QuantityControl({ value, max, label, disabled, onChange }: QuantityControlProps) {
  return (
    <div className="quantity" role="group" aria-label={`${label} quantity`}>
      <button type="button" aria-label={`Decrease ${label} quantity`} disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>−</button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`Increase ${label} quantity`} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>+</button>
    </div>
  );
}

export function AddButton({ product, detail = false }: { product: Product; detail?: boolean }) {
  const { cart, add, quantity: updateQuantity, ready } = useCart();
  const [quantity, setQuantity] = useState(1);
  const inBag = cart.items.find(item => item.sku === product.sku)?.quantity ?? 0;
  const remaining = product.stock - inBag;
  const selected = Math.min(quantity, Math.max(1, remaining));
  const editingBag = detail && ready && inBag > 0;

  function addToBag() {
    add(product, detail ? selected : 1);
    setQuantity(1);
  }

  return (
    <div>
      {detail && (remaining > 0 || editingBag) && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-sm font-semibold">{editingBag ? 'Quantity in your bag' : 'Quantity to add'}</span>
          <QuantityControl
            value={editingBag ? inBag : selected}
            max={editingBag ? product.stock : remaining}
            label={product.name}
            disabled={!ready}
            onChange={editingBag ? next => updateQuantity(product, next) : setQuantity}
          />
        </div>
      )}
      <button type="button" className="primary w-full" disabled={!ready || remaining <= 0} onClick={editingBag ? () => add(product, 1) : addToBag}>
        {product.stock === 0 ? 'Sold out' : remaining <= 0 ? 'Stock limit reached' : editingBag ? 'Add one more' : 'Add to bag'}
      </button>
      <div className="bag-feedback">
        <p role="status" aria-label={`${product.name} bag quantity`}>
          {ready && inBag > 0 ? `${inBag} in your bag` : ''}
        </p>
        {!detail && ready && inBag > 0 && <Link href="/cart" className="back-link">View bag</Link>}
      </div>
    </div>
  );
}

function ProductCard({ product }: { product: Product }) {
  const href = `/products/${product.slug}`;

  return (
    <article className="panel product-card">
      <Link href={href} className="image-wrap" tabIndex={-1} aria-hidden="true">
        <Image src={product.image} alt="" fill sizes="(max-width: 767px) 48vw, (max-width: 1200px) 33vw, 380px" />
      </Link>
      <div className="my-3 flex flex-wrap items-center justify-between gap-1.5">
        <span className="stock sku">{product.sku}</span>
        <StockBadge stock={product.stock} />
      </div>
      <h3 className="product-name mb-3"><Link href={href}>{product.name}</Link></h3>
      <div className="mt-auto">
        <Prices product={product} />
        <div className="mt-3"><AddButton product={product} /></div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="product-grid">
      {products.map(product => <ProductCard key={product.sku} product={product} />)}
    </div>
  );
}
