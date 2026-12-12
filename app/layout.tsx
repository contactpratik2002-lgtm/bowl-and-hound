import type { Metadata } from 'next';
import { CartProvider } from '@/components/cart-provider';
import Header from '@/components/header';
import StoreLogo from '@/components/store-logo';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Bowl & Hound | Dog Food & Toppers', template: '%s | Bowl & Hound' },
  description: 'Browse dry dog food, wet dog food and meal toppers with regular and member prices.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <Header />
          <main>{children}</main>
          <footer className="footer">
            <div className="shell flex flex-col justify-between gap-5 sm:flex-row">
              <div>
                <StoreLogo />
                <p className="muted text-sm">Dog food and meal toppers.</p>
              </div>
              <div className="muted text-sm sm:text-right">
                <p>Prices in AED</p>
                <p>Payments run in Stripe test mode.</p>
              </div>
            </div>
          </footer>
        </CartProvider>
      </body>
    </html>
  );
}
