import { assetUrl } from '../lib/assets.mjs';
import { siteSettings } from '../lib/content.mjs';
import { headers } from 'next/headers';

export const metadata = { icons: { icon: { url: siteSettings.logo, type: 'image/svg+xml' } } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#10110f' };

export default async function RootLayout({ children }) {
  // Every HTML response receives a fresh CSP nonce from proxy.js.
  await headers();
  return <html lang={siteSettings.locale}><head><link rel="stylesheet" href={assetUrl('styles.css')} precedence="default" /></head>
    <body id="topo">{children}</body></html>;
}
