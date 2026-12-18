import type { Metadata, Viewport } from 'next';
import PwaRegister from '@/components/PwaRegister';
import FourDTilt from '@/components/FourDTilt';
import CopilotOrb from '@/components/CopilotOrb';
import './globals.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://azchartai.vercel.app';

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: 'AZ Chart.ai',
  applicationCategory: 'FinanceApplication',
  operatingSystem: 'Web',
  url: `${siteUrl}${basePath}/`,
  description: 'Arabic multi-school technical analysis platform with AI confluence, Gann, Elliott, harmonics and order flow.',
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'AZ Chart.ai',
  description: 'أول منصة عربية تجمع قوانين جميع مدارس التحليل والكمّ والهارمونيك والفلك بالذكاء الاصطناعي.',
  keywords: ['AZ Chart.ai', 'Gann', 'Elliott', 'Harmonics', 'SMC', 'Order Flow', 'تحليل فني', 'أسواق'],
  manifest: `${basePath}/manifest.webmanifest`,
  // Declared explicitly: without these, browsers/Google fall back to a cached
  // legacy /favicon.ico (owner saw the old dot logo in search results).
  icons: {
    icon: [
      { url: `${basePath}/icons/icon-192.png`, sizes: '192x192', type: 'image/png' },
      { url: `${basePath}/icons/icon-512.png`, sizes: '512x512', type: 'image/png' },
    ],
    shortcut: [{ url: `${basePath}/icons/icon-192.png` }],
    apple: [{ url: `${basePath}/icons/icon-192.png` }],
  },
  robots: { index: true, follow: true },
  alternates: { canonical: `${basePath}/` },
  openGraph: {
    type: 'website',
    title: 'AZ Chart.ai',
    description: 'حيث يلتقي الزمن بالسعر في بُعد جديد من الدقة.',
    url: `${basePath}/`,
    locale: 'ar',
    alternateLocale: ['en'],
    siteName: 'AZ Chart.ai',
    images: [{ url: `${basePath}/og.svg`, width: 1200, height: 630, alt: 'AZ Chart.ai' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AZ Chart.ai',
    description: 'سبع مدارس تحليل مستقلة + دمج شامل بالذكاء الاصطناعي.',
  },
  appleWebApp: {
    capable: true,
    title: 'AZ Chart.ai',
    statusBarStyle: 'black-translucent',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#07090D',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" translate="no" suppressHydrationWarning>
      <head>
        <meta name="google" content="notranslate" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="bg-ink text-slate-100 antialiased">
        <PwaRegister />
        <FourDTilt />
        {children}
        <CopilotOrb />
      </body>
    </html>
  );
}
