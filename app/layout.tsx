import type { Metadata, Viewport } from 'next';
import { Inter, Archivo_Black } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import './globals.css';
import { AdPixels } from '@/components/tracking/AdPixels';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const archivoBlack = Archivo_Black({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-display',
  display: 'swap',
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.quinielabox.com';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'QuinielaBOX · La aplicación para quinielas de fútbol',
    template: '%s · QuinielaBOX',
  },
  description:
    'Crea la quiniela de fútbol de tu grupo, club o empresa en minutos: resultados y puntos automáticos, ranking en vivo y app para iOS y Android. Gratis para empezar.',
  applicationName: 'QuinielaBOX',
  keywords: [
    'quiniela de fútbol',
    'crear quiniela',
    'app de quinielas',
    'quiniela entre amigos',
    'prode',
    'penca',
    'polla futbolera',
    'quinielabox',
  ],
  authors: [{ name: 'Solintlabs', url: 'https://solint.cloud' }],
  creator: 'Solintlabs',
  publisher: 'Solintlabs',
  openGraph: {
    type: 'website',
    locale: 'es_ES',
    url: siteUrl,
    siteName: 'QuinielaBOX',
    title: 'QuinielaBOX · La aplicación para quinielas de fútbol',
    description:
      'Crea la quiniela de tu grupo en minutos: resultados automáticos, ranking en vivo y app para iOS y Android. Gratis para empezar.',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'QuinielaBOX — Crea la quiniela de tu club, peña o grupo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'QuinielaBOX · La aplicación para quinielas de fútbol',
    description:
      'Crea la quiniela de tu grupo en minutos. Resultados automáticos, ranking en vivo, iOS y Android.',
    images: ['/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
      { url: '/favicon.ico', sizes: '48x48' },
    ],
    // iOS no usa SVG para el icono de la pantalla de inicio.
    apple: [{ url: '/apple-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  category: 'sports',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  // Apple Smart App Banner — Safari iOS muestra automaticamente un banner
  // nativo en la parte superior con "QuinielaBOX — View / Open" enlazando
  // al App Store. Sin coste, dismissable por el usuario, sin JS.
  // https://developer.apple.com/documentation/webkit/promoting_apps_with_smart_app_banners
  other: {
    'apple-itunes-app': 'app-id=6770234104',
    // Verificación de propiedad de AdSense (metaetiqueta oficial, en el
    // <head> de todas las páginas — el comprobador no siempre ve el script).
    ...(process.env.NEXT_PUBLIC_ADSENSE_CLIENT
      ? { 'google-adsense-account': process.env.NEXT_PUBLIC_ADSENSE_CLIENT }
      : {}),
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FFFFFF' },
    { media: '(prefers-color-scheme: dark)', color: '#0A0A0A' },
  ],
  colorScheme: 'dark light',
};

const jsonLdOrganization = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'QuinielaBOX',
  alternateName: 'Quiniela PADELBOX',
  url: siteUrl,
  logo: `${siteUrl}/logos/completo-blanco.png`,
  sameAs: ['https://solint.cloud'],
  founder: { '@type': 'Organization', name: 'Solintlabs', url: 'https://solint.cloud' },
};

const jsonLdWebSite = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'QuinielaBOX',
  url: siteUrl,
  inLanguage: 'es-ES',
  publisher: { '@type': 'Organization', name: 'QuinielaBOX' },
};

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-ES" suppressHydrationWarning className={`${inter.variable} ${archivoBlack.variable}`}>
      <head>
        {/* Código de AdSense en el layout RAÍZ para que esté en TODAS las
            páginas. Estaba solo en la portada y las guías, y Google rechaza la
            conexión cuando falta en páginas que se visitan con normalidad
            (/demo, /terms, /privacy…). Va en <head>, que es donde lo pide. */}
        {ADSENSE_CLIENT && (
          <script
            async
            crossOrigin="anonymous"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          />
        )}
      </head>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {/* Vercel Web Analytics: visitas y páginas sin cookies ni datos
            personales, así que no necesita consentimiento. Se activa en
            Vercel → proyecto → Analytics; sin eso el script responde 404 y no
            hace nada. Va como script y no como paquete npm para no tocar el
            árbol de dependencias. */}
        <script
          dangerouslySetInnerHTML={{
            __html: 'window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};',
          }}
        />
        <script defer src="/_vercel/insights/script.js" />
        {/* Meta Pixel + Google Ads (solo si hay IDs en el entorno). */}
        <AdPixels />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrganization) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
      </body>
    </html>
  );
}
