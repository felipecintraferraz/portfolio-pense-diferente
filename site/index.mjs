// Local content source. Only serializable data belongs in this directory.
import settings from './settings.mjs';
import media from './media.mjs';
import home from './home.mjs';
import capabilities from './capabilities.mjs';
import { navigationContent as navigation } from './navigation.mjs';
import { privacyContent as privacy } from './privacy.mjs';
import ui from './interface.mjs';
import pages from './pages.mjs';
import projects from './projects.mjs';
import services from './services.mjs';
import caseNotes from './case-notes.mjs';
import articles from './articles.mjs';
import solutions from './solutions.mjs';
import contact from './contact.mjs';

export default {
  settings, media, home, capabilities, navigation, privacy, ui, pages,
  projects, services, caseNotes, articles, solutions, contact,
};
