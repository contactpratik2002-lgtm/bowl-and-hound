import Link from 'next/link';
import { getStripe } from '@/lib/stripe';
import { money } from '@/lib/pricing';

export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ session_id?: string }> };

export default async function Success({ searchParams }: Props) {
  const { session_id: id } = await searchParams;
  let paid = false;
  let total: number | null = null;

  // A redirect alone is not proof of payment. Confirm the test session with Stripe.
  if (id && /^cs_test_[A-Za-z0-9_]+$/.test(id)) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(id);
      paid = session.payment_status === 'paid' && session.status === 'complete' && !session.livemode;
      total = session.amount_total;
    } catch {
      // Treat unavailable sessions as unconfirmed and let the shopper return to the bag.
    }
  }

  return (
    <div className="shell page-space">
      <section className="empty">
        <p className="eyebrow">{paid ? 'Test payment verified' : 'Payment status'}</p>
        <h1 className="detail-title">{paid ? 'Thank you for your order.' : 'Payment not confirmed.'}</h1>
        <p className="muted my-4">
          {paid
            ? `Your Stripe test payment${total !== null ? ` of ${money(total)}` : ''} was successful. No real money was charged.`
            : 'We could not verify a completed test payment. You can return to your bag.'}
        </p>
        <Link href={paid ? '/shop' : '/cart'} className="primary">{paid ? 'Back to collection' : 'Return to bag'}</Link>
        {paid && <p className="muted mt-4 text-sm">Your bag is kept for repeat testing.</p>}
      </section>
    </div>
  );
}
