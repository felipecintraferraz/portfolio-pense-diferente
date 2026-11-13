import { notFound } from 'next/navigation';
import { ProjectPage } from '../../../components/inner-pages';
import { SiteShell } from '../../../components/site-shell';
import { projects, caseNotes, getProjectMeta } from '../../../lib/content.mjs';
import { pageMetadata } from '../../../lib/seo.mjs';

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(project => ({ slug: caseNotes[project.id].slug }));
async function resolveProject(params) {
  const { slug } = await params;
  const project = projects.find(item => caseNotes[item.id].slug === slug);
  if (!project) notFound();
  return project;
}
export async function generateMetadata({ params }) { return pageMetadata(getProjectMeta(await resolveProject(params))); }
export default async function Page({ params }) {
  const project = await resolveProject(params);
  return <SiteShell meta={getProjectMeta(project)}><ProjectPage project={project} /></SiteShell>;
}
