import type { Metadata } from 'next';

export const metadata: Metadata = { title: 'Advertising & Affiliate Disclosure · AZ Chart.ai' };

export default function AdsPage() {
  return (
    <main className="legal-page" dir="rtl">
      <a className="legal-back" href="/app-next/">← AZ Chart.ai</a>
      <h1>إفصاح الإعلانات والروابط</h1>
      <p>آخر تحديث: 29 نوفمبر 2026</p>
      <h2>شبكات الإعلان</h2>
      <p>نستخدم شبكات إعلانية بديلة عن AdSense مثل Ezoic وAdsterra لعرض إعلانات غير متطفلة خارج منطقة الشارت. لا نضع إعلانات فوق بيانات السعر أو أزرار القرار.</p>
      <h2>روابط الإحالة</h2>
      <p>قد تحتوي المنصة على روابط إحالة إلى Binance أو Bybit أو OKX. إذا سجّلت عبرها قد نحصل على عمولة من الشريك دون أي تكلفة إضافية عليك.</p>
      <h2>الرعاية</h2>
      <p>أي بطاقة تحمل علامة «مدعوم» هي محتوى برعاية طرف ثالث، ويتم تمييزها بوضوح.</p>
      <p className="legal-note">لتفعيل الشبكات أضف معرّفاتها في متغيرات البيئة على Vercel.</p>
    </main>
  );
}
