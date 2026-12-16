import localFont from 'next/font/local';
import 'lenis/dist/lenis.css';
import './globals.css';
import './effects.css';
import './sections.css';
import { ServiceWorkerProvider } from './service-worker-provider';
import type { Metadata } from 'next';

const space = localFont({src:'../../node_modules/@fontsource-variable/space-grotesk/files/space-grotesk-latin-wght-normal.woff2',weight:'300 700',variable:'--space'});
const serif = localFont({src:'../../node_modules/@fontsource-variable/fraunces/files/fraunces-latin-wght-italic.woff2',weight:'100 900',style:'italic',variable:'--serif'});

export const metadata: Metadata = {
  title: 'pixelRise — AI Marketing Agency in India | SEO & Ads',
  description: 'pixelRise is an AI marketing agency based in India, offering SEO, social media, branding, web design and paid advertising.',
  robots: { index: false, follow: false },
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'pixelRise',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${space.variable} ${serif.variable}`}>
      <head>
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="pixelRise" />
        <meta name="theme-color" content="#ffffff" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="apple-touch-icon" href="/logo.png" />
        <link rel="icon" type="image/x-icon" href="/favicon.ico" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body>
        <ServiceWorkerProvider />
        {children}
      </body>
    </html>
  );
}
