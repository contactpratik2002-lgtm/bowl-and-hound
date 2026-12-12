import 'server-only';
import Stripe from 'stripe';
export function getStripe(){
  const key=process.env.STRIPE_SECRET_KEY;
  if(!key?.startsWith('sk_test_')||key==='sk_test_replace_me')throw new Error('Stripe test key is not configured.');
  return new Stripe(key);
}
export function appUrl(){
  const raw=process.env.APP_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');
  const url=new URL(raw);
  if(!['http:','https:'].includes(url.protocol)||url.username||url.password)throw new Error('Invalid APP_URL');
  return url.origin;
}
