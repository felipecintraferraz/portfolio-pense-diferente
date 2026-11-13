import { PrivacyPage } from '../../components/privacy-page';
import { SiteShell } from '../../components/site-shell';
import { privacyMeta } from '../../lib/content.mjs';
import { pageMetadata } from '../../lib/seo.mjs';
import { getPrivacySettings } from '../../lib/settings.mjs';

export const metadata = pageMetadata(privacyMeta);
export default function Page() {
  return <SiteShell meta={privacyMeta} privacy><PrivacyPage settings={getPrivacySettings()} /></SiteShell>;
}
