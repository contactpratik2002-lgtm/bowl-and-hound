import { NextResponse } from 'next/server';
import { z } from 'zod';
import { products } from '@/lib/catalog';
import { CartError, quoteCart } from '@/lib/pricing';
import { appUrl, getStripe } from '@/lib/stripe';

export const runtime = 'nodejs';

const cartItemSchema = z.object({
  sku: z.string().min(1).max(64),
  quantity: z.number().int().positive().max(1000),
}).strict();

const cartSchema = z.object({
  isMember: z.boolean(),
  items: z.array(cartItemSchema).min(1).max(10),
}).strict();

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request.' }, { status: 400 });
  }

  const parsed = cartSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid cart request.' }, { status: 400 });
  }

  try {
    // Resolve prices and stock from the server catalog, since the bag is editable in the browser.
    const quote = quoteCart(parsed.data, products);
    const base = appUrl();
    const session = await getStripe().checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      adaptive_pricing: { enabled: false },
      line_items: quote.lines.map(({ product, quantity, unitPrice }) => ({
        quantity,
        price_data: {
          currency: 'aed',
          unit_amount: unitPrice,
          product_data: { name: product.name, metadata: { sku: product.sku } },
        },
      })),
      metadata: { isMember: String(parsed.data.isMember) },
      success_url: `${base}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/cart?cancelled=1`,
    });

    if (!session.url) throw new Error('Missing checkout URL');
    return NextResponse.json({ url: session.url });
  } catch (error) {
    if (error instanceof CartError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error('Checkout session creation failed', error instanceof Error ? error.message : 'Unknown error');
    return NextResponse.json({ error: 'Checkout is unavailable. Please try again.' }, { status: 503 });
  }
}
