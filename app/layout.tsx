
import type { Metadata } from 'next';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister';

export const metadata: Metadata = {
  title: 'Cerdik — Pembelajaran Pintar KSSR, KAFA (UPKK) & KSSM',
  description:
    'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, latihan UPKK KAFA, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
  manifest: '/Cerdik-Pintar/manifest.json',
  themeColor: '#1565c0',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Cerdik',
  },
  openGraph: {
    title: 'Cerdik — Pembelajaran Pintar KSSR, KAFA (UPKK) & KSSM',
    description:
      'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, latihan UPKK KAFA, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cerdik — Pembelajaran Pintar KSSR, KAFA (UPKK) & KSSM',
    description:
      'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, latihan UPKK KAFA, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ms">
      <body
        suppressHydrationWarning
        className="bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-[#0284C7]/15 selection:text-[#0284C7]"
      >
        <ServiceWorkerRegister />
        <FirebaseProvider>{children}</FirebaseProvider>
      </body>
    </html>
  );
}
