import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'AZ VIP Community · AZ Chart.ai' };

const FEATURES = [
  'تنبيهات GPL والاقترانات الفلكية',
  'تقارب المدارس السبع على خمس أطر زمنية',
  'ملخص صباحي يومي بالعربية',
  'جلسة أسبوعية لمراجعة الإعدادات',
];

export default function VipPage() {
  return (
    <main className="legal-page vip-page" dir="rtl">
      <a className="legal-back" href="/app-next/">← AZ Chart.ai</a>
      <span className="revenue-lock-badge" translate="no">🔒 VIP</span>
      <h1>بوابة مجتمع AZ VIP</h1>
      <p>ادفع بالبطاقة أو بالكريبتو لتفعيل رابط الدعوة الخاص بالمجموعة المقفولة.</p>
      <ul className="vip-features" data-vip-features="true">
        {FEATURES.map((feature) => <li key={feature}>{feature}</li>)}
      </ul>
      <div className="vip-gate" data-vip-gate="true">
        <b translate="no">VIP ACCESS LOCKED</b>
        <p>بعد تأكيد الدفع سيتم إرسال رابط الدعوة إلى بريدك.</p>
        <a className="obsidian-cta gold-3d" href="/app-next/checkout/" data-checkout-cta="true">افتح الدفع</a>
      </div>
    </main>
  );
}
