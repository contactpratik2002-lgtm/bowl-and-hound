'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from './cart-provider';
import { products } from '@/lib/catalog';
import { money, quoteCart } from '@/lib/pricing';
import { Prices, QuantityControl } from './product-ui';
import { BagLoading } from './loading-state';

export default function CartView({ cancelled }: { cancelled: boolean }) {
  const { cart, ready, quantity, member } = useCart();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const checkoutLock = useRef(false);

  useEffect(() => {
    function restoreCheckout(event: PageTransitionEvent) {
      if (!event.persisted) return;
      checkoutLock.current = false;
      setPending(false);
    }
    window.addEventListener('pageshow', restoreCheckout);
    return () => window.removeEventListener('pageshow', restoreCheckout);
  }, []);
  const quote = cart.items.length ? quoteCart(cart, products) : null;
  const count = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const potentialSavings = quote?.lines.reduce(
    (sum, line) => sum + (line.product.regularPrice - line.product.memberPrice) * line.quantity,
    0,
  ) ?? 0;

  async function checkout() {
    if (checkoutLock.current) return;

    checkoutLock.current = true;
    setPending(true);
    setError('');

    try {
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cart),
        signal: AbortSignal.timeout(20000),
      });
      const result = await response.json();
      if (!response.ok || !result.url) throw new Error(result.error || 'Checkout unavailable.');
      window.location.assign(result.url);
    } catch (error) {
      setError(error instanceof Error && error.name === 'TimeoutError'
        ? 'Checkout took too long. Please try again.'
        : error instanceof Error ? error.message : 'Checkout unavailable.');
      checkoutLock.current = false;
      setPending(false);
    }
  }

  return (
    <div className="shell page-space">
      <Link href="/shop" className="back-link">← Continue shopping</Link>
      <h1 className="detail-title mb-5 mt-4">Your bag</h1>
      {cancelled && <p role="status" className="member-note mb-5">Checkout cancelled. Your bag has been kept.</p>}
      {!ready && <BagLoading />}
      {ready && !quote && (
        <div className="empty">
          <h2 className="mb-4">Your bag is empty</h2>
          <Link href="/shop" className="primary">Explore collection</Link>
        </div>
      )}
      {ready && quote && (
        <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
          <section aria-label="Bag items" className="grid gap-3">
            {quote.lines.map(({ product, quantity: value, total, regularTotal }) => (
              <article key={product.sku} className="panel cart-line">
                <Link href={`/products/${product.slug}`} className="cart-image" tabIndex={-1} aria-hidden="true">
                  <Image src={product.image} alt="" fill sizes="86px" />
                </Link>
                <div className="min-w-0">
                  <p className="stock sku">{product.sku}</p>
                  <h2 className="product-name my-1"><Link href={`/products/${product.slug}`}>{product.name}</Link></h2>
                  <Prices product={product} />
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <QuantityControl value={value} max={product.stock} label={product.name} disabled={pending} onChange={next => quantity(product, next)} />
                    <button type="button" disabled={pending} className="back-link min-h-11" onClick={() => quantity(product, 0)}>Remove</button>
                  </div>
                </div>
                <div className="line-total text-right text-sm">
                  {cart.isMember && (
                    <>
                      <p className="member-price text-xs font-semibold">Member price</p>
                      {regularTotal > total && <s className="muted block text-xs" aria-label={`Regular total ${money(regularTotal)}`}>{money(regularTotal)}</s>}
                    </>
                  )}
                  <strong>{money(total)}</strong>
                </div>
              </article>
            ))}
          </section>
          <aside className="grid gap-3" aria-label="Checkout details">
            <section className="panel membership" data-active={cart.isMember} aria-labelledby="membership-title">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="membership-kicker">Bowl &amp; Hound Club</p>
                  <h2 id="membership-title" className="mt-1 text-xl font-bold">
                    {cart.isMember ? 'Welcome to the Club' : 'Join the Club for free'}
                  </h2>
                </div>
                <label className="membership-switch">
                  <input className="sr-only" type="checkbox" role="switch" aria-label="Apply Bowl & Hound Club pricing" checked={cart.isMember} disabled={pending} onChange={event => member(event.target.checked)} />
                  <span className="switch-track" aria-hidden="true" />
                </label>
              </div>
              <div role="status">
                <p className="mt-2 text-sm">
                  {cart.isMember ? 'Your member prices are applied to every item in this bag.' : `Unlock member prices and save ${money(potentialSavings)} on this bag.`}
                </p>
                {cart.isMember && (
                  <div className="membership-benefit">
                    <span><span aria-hidden="true">✓ </span>Member pricing active</span>
                    <strong>Saving {money(quote.savings)}</strong>
                  </div>
                )}
              </div>
            </section>
            <div className="panel summary">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-xl font-bold">Order summary</h2>
                <span className="stock">{count} {count === 1 ? 'item' : 'items'}</span>
              </div>
              <div className="summary-row"><span>Regular subtotal</span><span>{money(quote.subtotal)}</span></div>
              {cart.isMember && <div className="summary-row member-price"><span>Member savings</span><span>− {money(quote.savings)}</span></div>}
              <div className="summary-total" aria-live="polite"><strong>{cart.isMember ? 'Member total' : 'Total'}</strong><strong>{money(quote.total)}</strong></div>
              <button type="button" className="primary w-full gap-2" disabled={pending} onClick={checkout}>
                {pending && <span className="loading-spinner" aria-hidden="true" />}
                {pending ? 'Opening checkout…' : 'Checkout with Stripe'}
              </button>
              <span className="sr-only" role="status">{pending ? 'Opening Stripe checkout.' : ''}</span>
              {error && <p role="alert" className="error mt-3">{error}</p>}
              <p className="muted mt-3 text-center text-xs">Stripe test mode</p>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
