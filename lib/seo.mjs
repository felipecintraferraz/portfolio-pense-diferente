import { origin, updated, siteSettings, media, contact } from './content.mjs';

export function pageMetadata(meta) {
  return {
    title: { absolute: meta.title }, description: meta.description,
    robots: { index: !meta.noindex, follow: true },
    alternates: meta.noindex ? undefined : { canonical: origin + meta.url },
    openGraph: {
      type: meta.type === 'article' ? 'article' : 'website', locale: siteSettings.openGraphLocale,
      siteName: siteSettings.name, title: meta.title, description: meta.description,
      url: origin + meta.url,
      images: [{ url: new URL(media.shareImage.src, origin).href, width: media.shareImage.width, height: media.shareImage.height,
        alt: media.shareImage.alt }],
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description },
  };
}

export function structuredData(meta) {
  const url = origin + meta.url;
  const graph = [
    { '@type': 'Organization', '@id': origin + '/#organizacao', name: siteSettings.name,
      url: origin + '/',
      email: contact.email,
      logo: { '@type': 'ImageObject', url: new URL(siteSettings.logo, origin).href },
      description: siteSettings.organizationDescription,
      areaServed: { '@type': 'Country', name: siteSettings.country } },
    { '@type': 'WebSite', '@id': origin + '/#website', url: origin + '/', name: siteSettings.name,
      inLanguage: siteSettings.locale, publisher: { '@id': origin + '/#organizacao' } },
    { '@type': meta.type === 'index' ? 'CollectionPage' : 'WebPage', '@id': url + '#pagina',
      url, name: meta.title, description: meta.description, inLanguage: siteSettings.locale,
      isPartOf: { '@id': origin + '/#website' }, about: { '@id': origin + '/#organizacao' },
      ...(meta.crumbs ? { breadcrumb: { '@id': url + '#breadcrumb' } } : {}) },
  ];
  if (meta.crumbs) graph.push({ '@type': 'BreadcrumbList', '@id': url + '#breadcrumb',
    itemListElement: meta.crumbs.map(([name, href], index) => ({ '@type': 'ListItem',
      position: index + 1, name, item: origin + href })) });
  if (meta.type === 'service') graph.push({ '@type': 'Service', '@id': url + '#servico',
    name: meta.h1, description: meta.description, url, provider: { '@id': origin + '/#organizacao' },
    areaServed: { '@type': 'Country', name: siteSettings.country }, mainEntityOfPage: { '@id': url + '#pagina' } });
  if (meta.type === 'article') graph.push({ '@type': 'Article', '@id': url + '#artigo',
    headline: meta.h1, description: meta.description, inLanguage: siteSettings.locale,
    datePublished: meta.published || updated, dateModified: meta.modified || meta.published || updated,
    author: { '@id': origin + '/#organizacao' }, publisher: { '@id': origin + '/#organizacao' },
    image: new URL(media.shareImage.src, origin).href, mainEntityOfPage: { '@id': url + '#pagina' } });
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replaceAll('<', '\\u003c');
}
