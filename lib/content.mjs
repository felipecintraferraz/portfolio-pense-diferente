import runtimeContent from '../site/.cache/runtime-content.mjs';
import { formatText } from './text.mjs';

// Public interface for content consumers. Storage and source selection stay in
// content-source.mjs; page components only receive plain data.
export const {
  settings: siteSettings, media, home: homeContent, capabilities, navigation,
  privacy, ui, pages, projects: projectData, services, caseNotes, articles, solutions, contact,
} = runtimeContent;
export { formatText };
export const origin = siteSettings.origin;
export const updated = siteSettings.updated;
export const projects = projectData.filter(project => project.visible !== false);
export const projectUrl = project => `/projetos/${caseNotes[project.id].slug}/`;
export const serviceUrl = service => `/servicos/${service.slug}/`;
export const articleUrl = article => `/guias/${article.slug}/`;
export const solutionUrl = solution => `/solucoes/${solution.slug}/`;
export const contactUrl = interest => `/${interest ? `?servico=${encodeURIComponent(interest)}` : ''}#contato`;
export const absoluteAsset = source => source.startsWith('assets/') ? `/${source}` : source;
export const imageSizes = media.imageSizes;
export function dimensions(source) {
  const size = imageSizes[source.split('/').at(-1)];
  if (!size) throw new Error(`Dimensões ausentes: ${source}`);
  return size;
}

for (const project of projects) {
  if (!caseNotes[project.id]) throw new Error(`Falta revisão de case: ${project.id}`);
  if (project.casePath !== projectUrl(project)) throw new Error(`casePath divergente: ${project.id}`);
}

const heading = homeContent.hero.heading;
export const homeMeta = {
  ...pages.home,
  h1: `${heading.primary.join(' ')}${heading.punctuation} ${heading.secondary.join(' ')}${heading.punctuation}`,
};
export const serviceMeta = pages.services;
export const portfolioMeta = pages.portfolio;
export const guidesMeta = pages.guides;
export const privacyMeta = { ...pages.privacy, h1: privacy.page.title };
export const notFoundMeta = pages.notFound;
const crumbs = pages.templates.breadcrumbs;
export function getServiceMeta(service) {
  return { ...service, url: serviceUrl(service), type: 'service',
    label: formatText(pages.templates.serviceLabel, { name: service.name.toUpperCase() }),
    crumbs: [[crumbs.home, '/'], [crumbs.services, '/servicos/'], [service.name, serviceUrl(service)]] };
}
export function getProjectMeta(project) {
  const notes = caseNotes[project.id];
  return { url: projectUrl(project),
    title: formatText(pages.templates.projectTitle, { title: project.title }),
    description: formatText(pages.templates.projectDescription, { summary: project.summary }),
    h1: project.title, lead: project.summary, modified: notes.modified, type: 'case', label: project.sector.toUpperCase(),
    crumbs: [[crumbs.home, '/'], [crumbs.projects, '/projetos/'], [project.title, projectUrl(project)]] };
}
export function getArticleMeta(article) {
  return { ...article, url: articleUrl(article), type: 'article',
    label: formatText(pages.templates.guideLabel, { name: article.name.toUpperCase() }),
    crumbs: [[crumbs.home, '/'], [crumbs.guides, '/guias/'], [article.name, articleUrl(article)]] };
}
export function getSolutionMeta(solution) {
  return { url: solutionUrl(solution), title: formatText(pages.templates.solutionTitle, { label: solution.label }),
    description: solution.description, h1: solution.title, lead: solution.lead,
    type: 'solution', modified: siteSettings.solutionModified,
    crumbs: [[crumbs.home, '/'], [solution.label, solutionUrl(solution)]] };
}
export const pageRecords = [homeMeta, ...solutions.map(getSolutionMeta), serviceMeta, ...services.map(getServiceMeta), portfolioMeta,
  ...projects.map(getProjectMeta), guidesMeta, ...articles.map(getArticleMeta), privacyMeta]
  .map(meta => ({ url: meta.url, title: meta.title, description: meta.description, h1: meta.h1,
    type: meta.type || 'page', lastmod: meta.modified || meta.published || updated }));
