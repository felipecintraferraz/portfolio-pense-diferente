import { origin, updated } from './content.mjs';

export function pageMetadata(meta) {
  return {
    title: { absolute: meta.title }, description: meta.description,
    robots: { index: !meta.noindex, follow: true },
    alternates: meta.noindex ? undefined : { canonical: origin + meta.url },
    openGraph: {
      type: meta.type === 'article' ? 'article' : 'website', locale: 'pt_BR',
      siteName: 'Pense Diferente', title: meta.title, description: meta.description,
      url: origin + meta.url,
      images: [{ url: origin + '/assets/compartilhamento.png', width: 1200, height: 630,
        alt: 'Pense Diferente. Sites, automações e inteligência artificial aplicada.' }],
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description },
  };
}

export function structuredData(meta) {
  const url = origin + meta.url;
  const graph = [
    { '@type': 'Organization', '@id': origin + '/#organizacao', name: 'Pense Diferente',
      url: origin + '/', email: 'contato@pensediferente.tec.br',
      logo: { '@type': 'ImageObject', url: origin + '/assets/marca.svg' },
      description: 'Estúdio de tecnologia de Juiz de Fora, MG, com atendimento remoto em todo o Brasil.',
      areaServed: { '@type': 'Country', name: 'Brasil' } },
    { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: 'Pense Diferente',
      inLanguage: 'pt-BR', publisher: { '@id': origin + '/#organizacao' } },
    { '@type': meta.type === 'index' ? 'CollectionPage' : 'WebPage', '@id': url + '#pagina',
      url, name: meta.title, description: meta.description, inLanguage: 'pt-BR',
      isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + '/#organizacao' },
      ...(meta.crumbs ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) },
  ];
  if (meta.crumbs) graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: meta.crumbs.map(([name, href], index) => ({ '@type': 'ListItem',
      position: index + 1, name, item: origin + href })) });
  if (meta.type === 'service') graph.push({ '@type': 'Service', '@id': url + '#servico',
    name: meta.h1, description: meta.description, url, provider: { '@id': origin + '/#organizacao' },
    areaServed: { '@type': 'Country', name: 'Brasil' }, mainEntityOfPage: { '@id': url + '#pagina' } });
  if (meta.type === 'article') graph.push({ '@type': 'Article', '@id': url + '#artigo',
    headline: meta.h1, description: meta.description, inLanguage: 'pt-BR',
    datePublished: meta.published || updated, dateModified: meta.modified || meta.published || updated,
    author: { '@id': origin + '/#organizacao' }, publisher: { '@id': origin + '/#organizacao' },
    image: origin + '/assets/compartilhamento.png', mainEntityOfPage: { '@id': url + '#pagina' } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
