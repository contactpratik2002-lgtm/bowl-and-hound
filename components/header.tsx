'use client';

import Link from 'next/link';
import StoreLogo from './store-logo';
import { useCart } from './cart-provider';

export default function Header() {
  const { cart } = useCart();
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="site-header">
      <div className="shell shell-wide flex items-center justify-between gap-4">
        <StoreLogo />
        <nav aria-label="Main navigation" className="flex items-center gap-5 sm:gap-8">
          <Link href="/shop" className="navlink">Shop</Link>
          <Link href="/cart" className="bag-link">Bag <span className="count" aria-live="polite">{count}</span></Link>
        </nav>
      </div>
    </header>
  );
}
