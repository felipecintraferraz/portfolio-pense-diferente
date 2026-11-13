import { privacyConfig } from '../scripts/privacy-config.mjs';

export const getPrivacySettings = () => privacyConfig(process.cwd());
