import type { Metadata } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-display'
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-body'
});

export const metadata: Metadata = {
  metadataBase: new URL('https://newpour.co'),
  title: {
    default: 'New Pour',
    template: '%s | New Pour'
  },
  description: 'NYC alcohol-free nightlife. Bars, events, drinks, and culture for people who drink with taste.',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://newpour.co',
    siteName: 'New Pour',
    images: [{ url: '/og-default.png' }]
  },
  twitter: {
    card: 'summary_large_image',
    site: '@newpour'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable}`}>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:bg-copper focus:px-4 focus:py-2 focus:font-body focus:text-sm focus:font-semibold focus:uppercase focus:tracking-wider focus:text-black"
        >
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
