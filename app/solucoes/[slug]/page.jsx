import { notFound } from 'next/navigation';
import SolutionPage from '../../../components/solution-page';
import { SiteShell } from '../../../components/site-shell';
import { solutions, getSolutionMeta } from '../../../lib/content.mjs';
import { pageMetadata } from '../../../lib/seo.mjs';

export const dynamicParams = false;
export const generateStaticParams = () => solutions.map(({ slug }) => ({ slug }));
async function resolveSolution(params) {
  const { slug } = await params;
  const solution = solutions.find(item => item.slug === slug);
  if (!solution) notFound();
  return solution;
}
export async function generateMetadata({ params }) {
  return pageMetadata(getSolutionMeta(await resolveSolution(params)));
}
export default async function Page({ params }) {
  const solution = await resolveSolution(params);
  return <SiteShell meta={getSolutionMeta(solution)}><SolutionPage solution={solution} /></SiteShell>;
}
