import type { Metadata, Viewport } from 'next';
import PwaRegister from '@/components/PwaRegister';
import FourDTilt from '@/components/FourDTilt';
import './globals.css';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/app-next';

export const metadata: Metadata = {
  title: 'AZ Chart.ai',
  description: 'AZ Chart.ai — Gann, Elliott, harmonics and order-flow analysis with AI confluence',
  manifest: `${basePath}/manifest.webmanifest`,
  appleWebApp: {
    capable: true,
    title: 'AZ Chart.ai',
    statusBarStyle: 'black-translucent',
  },
  openGraph: {
    title: 'AZ Chart.ai',
    description: 'Where time meets price, in three dimensions.',
    locale: 'ar',
    alternateLocale: ['en'],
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
      <head><meta name="google" content="notranslate" /></head>
      <body className="bg-ink text-slate-100 antialiased">
        <PwaRegister />
        <FourDTilt />
        {children}
      </body>
    </html>
  );
}
