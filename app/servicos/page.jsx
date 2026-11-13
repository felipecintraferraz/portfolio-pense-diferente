import { ServicesIndex } from '../../components/inner-pages';
import { SiteShell } from '../../components/site-shell';
import { serviceMeta } from '../../lib/content.mjs';
import { pageMetadata } from '../../lib/seo.mjs';

export const metadata = pageMetadata(serviceMeta);
export default function Page() {
  return <SiteShell meta={serviceMeta}><ServicesIndex /></SiteShell>;
}
