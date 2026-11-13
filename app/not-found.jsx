import { NotFoundContent } from '../components/inner-pages';
import { SiteShell } from '../components/site-shell';
import { notFoundMeta } from '../lib/content.mjs';
import { pageMetadata } from '../lib/seo.mjs';

export const metadata = pageMetadata(notFoundMeta);
export default function NotFound() {
  return <SiteShell meta={notFoundMeta}><NotFoundContent /></SiteShell>;
}
