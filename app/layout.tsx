import type { Metadata } from 'next';
import { Outfit, Plus_Jakarta_Sans, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import { FirebaseProvider } from '@/components/FirebaseProvider';
import PWARegister from './pwa-register';
import PWARegister from './pwa-register';
const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-outfit',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Cerdik — Pembelajaran Pintar KSSR & KSSM',
  description:
    'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Cerdik Pintar',
  },

  openGraph: {
    title: 'Cerdik — Pembelajaran Pintar KSSR & KSSM',
    description:
      'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cerdik — Pembelajaran Pintar KSSR & KSSM',
    description:
      'Platform pembelajaran interaktif berkuasa AI dengan kuiz harian, kad imbas, makmal konsep, dan Cikgu AI untuk pelajar sekolah di Malaysia.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ms"
      className={`${outfit.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="bg-[#F8FAFC] text-[#0F172A] antialiased selection:bg-[#0284C7]/15 selection:text-[#0284C7]"
      >
        <PWARegister />
        <FirebaseProvider>{children}</FirebaseProvider>
      </body>
    </html>
  );
}
