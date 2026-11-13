import { notFound } from 'next/navigation';
import { GuidePage } from '../../../components/inner-pages';
import { SiteShell } from '../../../components/site-shell';
import { articles, getArticleMeta } from '../../../lib/content.mjs';
import { pageMetadata } from '../../../lib/seo.mjs';

export const dynamicParams = false;
export const generateStaticParams = () => articles.map(({ slug }) => ({ slug }));
async function resolveArticle(params) {
  const { slug } = await params;
  const article = articles.find(item => item.slug === slug);
  if (!article) notFound();
  return article;
}
export async function generateMetadata({ params }) { return pageMetadata(getArticleMeta(await resolveArticle(params))); }
export default async function Page({ params }) {
  const article = await resolveArticle(params);
  return <SiteShell meta={getArticleMeta(article)}><GuidePage article={article} /></SiteShell>;
}
