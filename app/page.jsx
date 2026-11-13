import { HomePage } from '../components/home-page';
import { SiteShell } from '../components/site-shell';
import { homeMeta } from '../lib/content.mjs';
import { pageMetadata } from '../lib/seo.mjs';

export const metadata = pageMetadata(homeMeta);
export default function Page() {
  return <SiteShell meta={homeMeta} home><HomePage /></SiteShell>;
}
