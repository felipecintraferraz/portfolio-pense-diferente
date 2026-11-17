import {
  projects, services, articles, caseNotes, updated, serviceUrl, articleUrl, absoluteAsset, ui, formatText, siteSettings, contactUrl,
  serviceMeta, portfolioMeta, guidesMeta, notFoundMeta, getServiceMeta, getProjectMeta, getArticleMeta,
} from '../lib/content.mjs';
import { ProjectCover, ProjectCard, ProjectGrid, GuideCards } from './projects.jsx';
import { ContactCta } from './contact-cta.jsx';

function Arrow() {
  return <svg aria-hidden="true"><use href="#i-up" /></svg>;
}

export function Breadcrumbs({ items }) {
  return <nav className="breadcrumbs" aria-label={ui.common.breadcrumbs}><ol>{items.map(([name, url], index) =>
    <li key={url}>{index === items.length - 1 ? <span aria-current="page">{name}</span> : <a href={url}>{name}</a>}</li>
  )}</ol></nav>;
}

export function PageHeading({ meta }) {
  const published = meta.published || updated;
  return <><Breadcrumbs items={meta.crumbs} /><div className="page-heading">
    <p className="eyebrow">{meta.label || ui.pages.defaultLabel}</p>
    <h1>{meta.h1}</h1><p className="page-lead">{meta.lead}</p>
    {meta.type === 'service' ? <div className="hero-actions"><a className="button button-lime" href={contactUrl(meta.interest)}>{ui.contact.serviceAction} <Arrow /></a></div> : null}
    {meta.type === 'article' ? <p className="article-byline">{ui.pages.articleByline}{' '}<time dateTime={published}>{new Intl.DateTimeFormat(siteSettings.locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${published}T12:00:00Z`))}</time></p> : null}
  </div></>;
}

export function InnerPage({ meta, children }) {
  return <main id="conteudo" className="page-main"><div className="shell"><PageHeading meta={meta} />{children}</div></main>;
}

export function Section({ title, id, children }) {
  return <section className="content-section" id={id}><h2>{title}</h2>{children}</section>;
}

export function TextSections({ sections }) {
  return sections.map(([heading, paragraph]) => <Section key={heading} title={heading}><p>{paragraph}</p></Section>);
}

export function ServiceLinks({ slugs }) {
  return <div className="related-links">{slugs.map(slug => {
    const service = services.find(item => item.slug === slug);
    return <a key={slug} className="text-link" href={serviceUrl(service)}>{formatText(ui.common.namedLink, { name: service.name })}</a>;
  })}</div>;
}

export function FaqList({ items }) {
  return <div className="faq-list">{items.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>;
}

export function ServicesIndex() {
  return <InnerPage meta={serviceMeta}>
    <div className="service-grid directory-services">{services.map((service, index) => <article className="service" key={service.slug}>
      <p className="eyebrow">{formatText(ui.services.indexEyebrow, { number: `0${index + 1}` })}</p><h2><a href={serviceUrl(service)}>{service.name}</a></h2>
      <p>{service.lead}</p><a className="text-link" href={serviceUrl(service)}>{ui.services.readMore}</a>
    </article>)}</div>
    <Section title={ui.services.portfolioTitle}><p>{ui.services.portfolioDescription}</p><a className="text-link" href="/projetos/">{ui.services.projectsLink}</a><a className="text-link" href="/guias/">{ui.services.guidesLink}</a></Section>
    <ContactCta text={ui.contact.servicesDescription} interest="Quero ajuda para definir" />
  </InnerPage>;
}

export function ServicePage({ service }) {
  const article = articles.find(item => item.slug === service.article);
  return <InnerPage meta={getServiceMeta(service)}>
    <div className="reading-content"><TextSections sections={service.sections} /></div>
    <Section title={ui.services.relatedProjectsTitle}><ProjectGrid ids={service.projects} /></Section>
    <Section title={ui.services.faqTitle}><FaqList items={service.faq} /></Section>
    <Section title={ui.services.relatedServicesTitle}><ServiceLinks slugs={service.related} /><p><a className="text-link" href={articleUrl(article)}>{formatText(ui.common.namedLink, { name: article.name })}</a></p></Section>
    <ContactCta text={service.cta} interest={service.interest} />
  </InnerPage>;
}

export function ProjectsIndex() {
  return <InnerPage meta={portfolioMeta}>
    <div className="project-toolbar" data-portfolio-controls="" hidden><div className="filters" aria-label={ui.projects.filtersLabel}>{ui.projectFilters.map(([id, label]) =>
      <button key={id} type="button" data-portfolio-filter={id} aria-pressed={id === 'todos'}>{label}</button>
    )}</div><p className="project-count" data-portfolio-count="" aria-live="polite">{formatText(projects.length === 1 ? ui.common.projectCount.one : ui.common.projectCount.other, { count: projects.length })}</p></div>
    <div className="project-grid" data-portfolio-grid="">{projects.map(project => <ProjectCard key={project.id} project={project} />)}</div>
    <ContactCta text={ui.contact.portfolioDescription} interest="Quero ajuda para definir" />
  </InnerPage>;
}

function ProjectGallery({ images }) {
  return <Section title={ui.projects.galleryTitle}><div className="case-page-gallery">{images.map(image => <figure key={image.src}>
    <a href={absoluteAsset(image.src)} className="evidence-button" data-image={absoluteAsset(image.src)} aria-label={formatText(ui.common.image.enlargeLabel, { alt: image.alt })}>
      <img src={absoluteAsset(image.src)} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" /><span>{ui.common.image.enlarge}</span>
    </a><figcaption>{image.caption}</figcaption>
  </figure>)}</div></Section>;
}

function ProjectEvolution({ steps }) {
  if (!steps?.length) return null;
  return <Section title={ui.projects.evolutionTitle}>
    <ol className="project-evolution-list" role="list">{steps.map((step, index) => <li className="project-evolution-step" key={step.id}>
      <div className="project-evolution-heading"><span className="project-evolution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><p className="project-evolution-status">{step.status}</p><h3>{step.title}</h3></div>
      </div>
      <p className="project-evolution-description">{step.description}</p>
      {step.image ? <figure>
        <a href={absoluteAsset(step.image.src)} className="evidence-button" data-image={absoluteAsset(step.image.src)} aria-label={formatText(ui.common.image.enlargeLabel, { alt: step.image.alt })} aria-haspopup="dialog">
          <img src={absoluteAsset(step.image.src)} width={step.image.width} height={step.image.height} alt={step.image.alt} loading="lazy" decoding="async" /><span>{ui.common.image.enlarge}</span>
        </a><figcaption>{step.image.caption}</figcaption>
      </figure> : null}
      {step.link ? <a className="text-link" href={step.link.url} target="_blank" rel="noopener noreferrer" aria-label={formatText(ui.common.newTab, { label: step.link.label })}>{step.link.label} <Arrow /></a> : null}
    </li>)}</ol>
  </Section>;
}

export function ProjectPage({ project }) {
  const notes = caseNotes[project.id];
  const selectedServices = notes.services.filter(slug => services.some(service => service.slug === slug));
  return <InnerPage meta={getProjectMeta(project)}>
    <p className="case-stage"><span className="maturity">{project.maturity || notes.stage}</span>{project.private ? <> <span>{ui.projects.privateStage}</span></> : null}</p>
    {project.cover.image ? <figure className="case-page-cover"><ProjectCover project={project} lazy={false} /><figcaption>{project.private ? ui.projects.privateCoverCaption : ui.projects.publicCoverCaption}</figcaption></figure> : <div className="case-page-cover"><ProjectCover project={project} lazy={false} /></div>}
    <div className="reading-content">
      <Section title={ui.projects.startingPointTitle}><p>{project.objective}</p></Section>
      <Section title={project.solutionTitle || ui.projects.approachTitle}><p>{project.approach}</p></Section>
      <Section title={ui.projects.decisionsTitle}><ul>{notes.decisions.map(decision => <li key={decision}>{decision}</li>)}</ul></Section>
      <ProjectEvolution steps={project.evolution} />
      <TextSections sections={project.details || []} />
      {notes.tech.length ? <Section title={ui.projects.technologyTitle}><p>{notes.tech.join(' · ')}.</p></Section> : null}
      <Section title={ui.projects.stageTitle} id="estagio-do-projeto"><p>{notes.limit}</p>{project.url ? <><p><a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">{project.siteLinkLabel || formatText(ui.projects.siteLink, { title: project.title })} <Arrow /></a></p><p>{ui.projects.externalNotice}</p></> : null}</Section>
    </div>
    {project.gallery ? <ProjectGallery images={project.gallery} /> : null}
    <Section title={ui.projects.relatedTitle}><p>{ui.projects.relatedDescription}</p><ServiceLinks slugs={selectedServices} /></Section>
    <ContactCta text={project.closing} interest={project.interest} actionLabel={project.cta} />
    <Section title={ui.projects.moreTitle}><a className="text-link" href="/projetos/">{ui.projects.moreLink}</a></Section>
  </InnerPage>;
}

export function GuidesIndex() {
  return <InnerPage meta={guidesMeta}><GuideCards />
    <Section title={ui.guides.indexRelatedTitle}><a className="text-link" href="/projetos/">{ui.guides.projectsLink}</a><a className="text-link" href="/servicos/">{ui.guides.servicesLink}</a></Section>
    <ContactCta text={ui.contact.guidesDescription} interest="Quero ajuda para definir" />
  </InnerPage>;
}

export function GuidePage({ article }) {
  const nextArticle = articles.find(item => item.slug !== article.slug);
  return <InnerPage meta={getArticleMeta(article)}>
    <article className="reading-content"><TextSections sections={article.sections} /></article>
    <Section title={ui.guides.relatedServicesTitle}><ServiceLinks slugs={article.related} /></Section>
    <Section title={ui.guides.examplesTitle}><ProjectGrid ids={article.projects} /></Section>
    <Section title={ui.guides.moreTitle}><a className="text-link" href={articleUrl(nextArticle)}>{formatText(ui.common.namedLink, { name: nextArticle.name })}</a></Section>
    <ContactCta text={article.cta} interest="Site profissional" />
  </InnerPage>;
}

export function NotFoundContent() {
  return <InnerPage meta={notFoundMeta}><div className="related-links"><a className="button button-lime" href="/">{ui.notFound.homeLink}</a><a className="text-link" href="/servicos/">{ui.notFound.servicesLink}</a><a className="text-link" href="/projetos/">{ui.notFound.projectsLink}</a></div></InnerPage>;
}
