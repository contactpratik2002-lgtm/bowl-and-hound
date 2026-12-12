import type { Cart, Product } from './types.ts';

const aed = new Intl.NumberFormat('en-AE', {
  style: 'currency',
  currency: 'AED',
  minimumFractionDigits: 2,
});

export const money = (fils: number) => aed.format(fils / 100);

export class CartError extends Error {}

export function quoteCart(cart: Cart, products: readonly Product[]) {
  if (!cart.items.length) throw new CartError('Your bag is empty.');

  const seen = new Set<string>();
  const lines = cart.items.map(({ sku, quantity }) => {
    if (seen.has(sku)) throw new CartError('Duplicate product in bag.');
    seen.add(sku);

    const product = products.find(candidate => candidate.sku === sku);
    if (!product) throw new CartError('A product is no longer available.');
    if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > product.stock) {
      throw new CartError(`Invalid quantity for ${product.name}. Only ${product.stock} available.`);
    }

    const unitPrice = cart.isMember ? product.memberPrice : product.regularPrice;
    return {
      product,
      quantity,
      unitPrice,
      total: unitPrice * quantity,
      regularTotal: product.regularPrice * quantity,
    };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.regularTotal, 0);
  const total = lines.reduce((sum, line) => sum + line.total, 0);
  return { lines, subtotal, total, savings: subtotal - total };
}
