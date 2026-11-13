import { GuidesIndex } from '../../components/inner-pages';
import { SiteShell } from '../../components/site-shell';
import { guidesMeta } from '../../lib/content.mjs';
import { pageMetadata } from '../../lib/seo.mjs';

export const metadata = pageMetadata(guidesMeta);
export default function Page() {
  return <SiteShell meta={guidesMeta}><GuidesIndex /></SiteShell>;
}
