import projectData from '../site/projects.mjs';
import solutions from '../site/solutions.mjs';
import { services, caseNotes, articles, updated } from '../site/content.mjs';

export { projectData, services, caseNotes, articles, updated, solutions };
export const origin = 'https://pensediferente.tec.br';
export const projects = projectData.filter(project => project.visible !== false);
export const projectUrl = project => `/projetos/${caseNotes[project.id].slug}/`;
export const serviceUrl = service => `/servicos/${service.slug}/`;
export const articleUrl = article => `/guias/${article.slug}/`;
export const solutionUrl = solution => `/solucoes/${solution.slug}/`;
export const absoluteAsset = source => source.startsWith('assets/') ? `/${source}` : source;

export const imageSizes = {
  'linave.webp': [600, 900], 'nagomi.webp': [791, 288], 'autokar.webp': [960, 540],
  'magnatas.webp': [640, 640], 'dpv.webp': [576, 900], 'nautubone.webp': [379, 900],
  'varixly.webp': [800, 800], 'garimpbot-fone.webp': [246, 480],
  'garimpbot-relogio.webp': [246, 530], 'argos-identidade.webp': [445, 466],
  'argos-relatorio.webp': [608, 725],
  'fundacao-rmj.webp': [900, 705], 'centro-educacional-rmj.webp': [640, 461],
};
export function dimensions(source) {
  const size = imageSizes[source.split('/').at(-1)];
  if (!size) throw new Error(`Dimensões ausentes: ${source}`);
  return size;
}

for (const project of projects) {
  if (!caseNotes[project.id]) throw new Error(`Falta revisão de case: ${project.id}`);
  if (project.casePath !== projectUrl(project)) throw new Error(`casePath divergente: ${project.id}`);
}

export const homeMeta = {
  url: '/', title: 'Pense Diferente — Sites, automações e IA aplicada',
  description: 'Sites profissionais para pequenos negócios, landing pages, sistemas sob medida, automações e inteligência artificial aplicada. Conheça os projetos da Pense Diferente.',
  h1: 'Sites para ser encontrado. Tecnologia para ir além.',
};
export const serviceMeta = {
  url: '/servicos/', title: 'Sites, sistemas, automações e IA: serviços | Pense Diferente',
  description: 'Escolha a frente de trabalho para seu negócio: sites, landing pages, sistemas sob medida, automações e inteligência artificial aplicada.',
  h1: 'Tecnologia para o que seu negócio precisa agora.',
  lead: 'Sites, sistemas, automações e IA aplicada. Conheça o escopo de cada frente e os projetos que demonstram essas capacidades.',
  crumbs: [['Início', '/'], ['Serviços', '/servicos/']], type: 'index', label: 'SERVIÇOS / ESCOPO SOB DEMANDA',
};
export const portfolioMeta = {
  url: '/projetos/', title: 'Portfólio de sites, sistemas e automações | Pense Diferente',
  description: 'Conheça os projetos da Pense Diferente: objetivos, soluções, decisões e estágios de sites, plataformas, automações e aplicações de IA.',
  h1: 'Projetos, contexto e decisões.',
  lead: 'Conheça o que foi construído e o estágio de cada trabalho. Os cases de sistemas particulares apresentam a implementação sem abrir os ambientes privados.',
  type: 'index', label: 'PORTFÓLIO / TRABALHO DOCUMENTADO', crumbs: [['Início', '/'], ['Projetos', '/projetos/']],
};
export const guidesMeta = {
  url: '/guias/', title: 'Guias para planejar seu projeto digital | Pense Diferente',
  description: 'Orientações para escolher entre site e landing page e preparar informações antes de solicitar uma proposta de projeto digital.',
  h1: 'Decisões antes de construir.',
  lead: 'Guias a partir das perguntas que ajudam a definir formato, conteúdo e responsabilidades de um projeto.',
  type: 'index', label: 'GUIAS / PARA PEQUENOS NEGÓCIOS', crumbs: [['Início', '/'], ['Guias', '/guias/']],
};
export const privacyMeta = {
  url: '/privacidade.html', title: 'Privacidade — Pense Diferente',
  description: 'Conheça as preferências de privacidade e o uso de métricas de navegação no portfólio da Pense Diferente.',
  h1: 'Privacidade', modified: '2026-11-14',
};
export const notFoundMeta = {
  url: '/404.html', title: 'Página não encontrada | Pense Diferente',
  description: 'O endereço solicitado não foi encontrado. Explore os projetos e as capacidades da Pense Diferente.',
  h1: 'Esse endereço não foi encontrado.',
  lead: 'Você pode explorar o portfólio, conhecer as capacidades do estúdio ou voltar ao início.',
  noindex: true, crumbs: [['Início', '/'], ['Página não encontrada', '/404.html']],
};
export function getServiceMeta(service) {
  return { ...service, url: serviceUrl(service), type: 'service', label: `SERVIÇOS / ${service.name.toUpperCase()}`,
    crumbs: [['Início', '/'], ['Serviços', '/servicos/'], [service.name, serviceUrl(service)]] };
}
export function getProjectMeta(project) {
  const notes = caseNotes[project.id];
  return { url: projectUrl(project), title: `${project.title} — projeto | Pense Diferente`,
    description: `${project.summary} Conheça o objetivo, a solução e o estágio do projeto.`,
    h1: project.title, lead: project.summary, modified: notes.modified, type: 'case', label: project.sector.toUpperCase(),
    crumbs: [['Início', '/'], ['Projetos', '/projetos/'], [project.title, projectUrl(project)]] };
}
export function getArticleMeta(article) {
  return { ...article, url: articleUrl(article), type: 'article', label: `GUIA / ${article.name.toUpperCase()}`,
    crumbs: [['Início', '/'], ['Guias', '/guias/'], [article.name, articleUrl(article)]] };
}
export function getSolutionMeta(solution) {
  return { url: solutionUrl(solution), title: `${solution.label} | Pense Diferente`,
    description: solution.description, h1: solution.title, lead: solution.lead,
    type: 'solution', modified: '2026-11-10',
    crumbs: [['Início', '/'], [solution.label, solutionUrl(solution)]] };
}
export const pageRecords = [homeMeta, ...solutions.map(getSolutionMeta), serviceMeta, ...services.map(getServiceMeta), portfolioMeta,
  ...projects.map(getProjectMeta), guidesMeta, ...articles.map(getArticleMeta), privacyMeta]
  .map(meta => ({ url: meta.url, title: meta.title, description: meta.description, h1: meta.h1,
    type: meta.type || 'page', lastmod: meta.modified || meta.published || updated }));
