import { notFound } from 'next/navigation';
import { ServicePage } from '../../../components/inner-pages';
import { SiteShell } from '../../../components/site-shell';
import { services, getServiceMeta } from '../../../lib/content.mjs';
import { pageMetadata } from '../../../lib/seo.mjs';

export const dynamicParams = false;
export const generateStaticParams = () => services.map(({ slug }) => ({ slug }));
async function resolveService(params) {
  const { slug } = await params;
  const service = services.find(item => item.slug === slug);
  if (!service) notFound();
  return service;
}
export async function generateMetadata({ params }) { return pageMetadata(getServiceMeta(await resolveService(params))); }
export default async function Page({ params }) {
  const service = await resolveService(params);
  return <SiteShell meta={getServiceMeta(service)}><ServicePage service={service} /></SiteShell>;
}
