import { ProjectsIndex } from '../../components/inner-pages';
import { SiteShell } from '../../components/site-shell';
import { portfolioMeta } from '../../lib/content.mjs';
import { pageMetadata } from '../../lib/seo.mjs';

export const metadata = pageMetadata(portfolioMeta);
export default function Page() {
  return <SiteShell meta={portfolioMeta}><ProjectsIndex /></SiteShell>;
}
