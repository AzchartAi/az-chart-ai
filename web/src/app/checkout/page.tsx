import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Checkout · AZ Chart.ai' };

const METHODS = [
  { id: 'stripe', label: 'Card · Stripe', url: process.env.NEXT_PUBLIC_STRIPE_PAYMENT_LINK || 'https://dashboard.stripe.com/payment-links', note: 'بطاقة ائتمان/خصم' },
  { id: 'coinbase', label: 'Coinbase Commerce', url: process.env.NEXT_PUBLIC_COINBASE_URL || 'https://commerce.coinbase.com/', note: 'USDC · BTC · ETH' },
  { id: 'nowpayments', label: 'NOWPayments', url: 'https://nowpayments.io/', note: 'أكثر من 50 عملة' },
  { id: 'binancepay', label: 'Binance Pay', url: 'https://pay.binance.com/', note: 'BNB · USDT' },
  { id: 'bitpay', label: 'BitPay', url: 'https://bitpay.com/', note: 'BTC · BCH' },
];

export default function CheckoutPage() {
  return (
    <main className="legal-page checkout-page" dir="rtl">
      <a className="legal-back" href="/app-next/">← AZ Chart.ai</a>
      <h1>ترقية الحساب</h1>
      <p>اختر طريقة الدفع المناسبة. لا تخزّن AZ Chart.ai بيانات البطاقة أو مفاتيح المحفظة.</p>
      <div className="checkout-grid" data-checkout-methods="true">
        {METHODS.map((method) => (
          <a
            key={method.id}
            className="revenue-card glass-3d"
            data-payment-method={method.id}
            href={method.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            <b translate="no">{method.label}</b>
            <span>{method.note}</span>
            <i translate="no">↗</i>
          </a>
        ))}
      </div>
      <p className="legal-note">اضبط الروابط الحقيقية عبر متغيرات البيئة على Vercel: NEXT_PUBLIC_STRIPE_PAYMENT_LINK وNEXT_PUBLIC_COINBASE_URL.</p>
    </main>
  );
}
