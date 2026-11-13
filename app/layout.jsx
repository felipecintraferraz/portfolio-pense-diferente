import { assetUrl } from '../lib/assets.mjs';

export const metadata = { icons: { icon: { url: '/assets/marca.svg', type: 'image/svg+xml' } } };
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#10110f' };

export default function RootLayout({ children }) {
  return <html lang="pt-BR"><head><link rel="stylesheet" href={assetUrl('styles.css')} precedence="default" /></head>
    <body id="topo">{children}</body></html>;
}
