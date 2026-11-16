import {
  projects, services, articles, caseNotes, updated, serviceUrl, articleUrl, absoluteAsset,
  serviceMeta, portfolioMeta, guidesMeta, notFoundMeta, getServiceMeta, getProjectMeta, getArticleMeta,
} from '../lib/content.mjs';
import { ProjectCover, ProjectCard, ProjectGrid, GuideCards } from './projects.jsx';

function Arrow() {
  return <svg aria-hidden="true"><use href="#i-up" /></svg>;
}

export function Breadcrumbs({ items }) {
  return <nav className="breadcrumbs" aria-label="Você está aqui"><ol>{items.map(([name, url], index) =>
    <li key={url}>{index === items.length - 1 ? <span aria-current="page">{name}</span> : <a href={url}>{name}</a>}</li>
  )}</ol></nav>;
}

export function PageHeading({ meta }) {
  const published = meta.published || updated;
  return <><Breadcrumbs items={meta.crumbs} /><div className="page-heading">
    <p className="eyebrow">{meta.label || 'PENSE DIFERENTE / PROJETOS E POSSIBILIDADES'}</p>
    <h1>{meta.h1}</h1><p className="page-lead">{meta.lead}</p>
    {meta.type === 'article' ? <p className="article-byline">Por Pense Diferente · Publicado em <time dateTime={published}>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${published}T12:00:00Z`))}</time></p> : null}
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
    return <a key={slug} className="text-link" href={serviceUrl(service)}>{service.name} →</a>;
  })}</div>;
}

export function FaqList({ items }) {
  return <div className="faq-list">{items.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>;
}

export function ServicesIndex() {
  return <InnerPage meta={serviceMeta}>
    <div className="service-grid directory-services">{services.map((service, index) => <article className="service" key={service.slug}>
      <p className="eyebrow">0{index + 1} / SERVIÇO</p><h2><a href={serviceUrl(service)}>{service.name}</a></h2>
      <p>{service.lead}</p><a className="text-link" href={serviceUrl(service)}>Conhecer {service.name.toLowerCase()} →</a>
    </article>)}</div>
    <Section title="Projetos e decisões para conhecer"><p>O portfólio reúne experiências web, sistemas demonstráveis e engenharia em diferentes estágios.</p><a className="text-link" href="/projetos/">Explorar o portfólio completo →</a><a className="text-link" href="/guias/">Ler os guias para contratar →</a></Section>
  </InnerPage>;
}

export function ServicePage({ service }) {
  const article = articles.find(item => item.slug === service.article);
  return <InnerPage meta={getServiceMeta(service)}>
    <div className="reading-content"><TextSections sections={service.sections} /></div>
    <Section title="Projetos relacionados"><ProjectGrid ids={service.projects} /></Section>
    <Section title="Perguntas antes de contratar"><FaqList items={service.faq} /></Section>
    <Section title="Para continuar sua decisão"><ServiceLinks slugs={service.related} /><p><a className="text-link" href={articleUrl(article)}>Ler: {article.name} →</a></p></Section>
  </InnerPage>;
}

const projectFilters = [
  ['todos', 'Todos'], ['institucional', 'Sites institucionais'], ['vendas', 'Páginas de venda'],
  ['plataforma', 'Plataformas e sistemas'], ['automacao', 'Automações e integrações'], ['ia', 'Inteligência artificial'],
];

export function ProjectsIndex() {
  return <InnerPage meta={portfolioMeta}>
    <div className="project-toolbar" data-portfolio-controls="" hidden><div className="filters" aria-label="Filtrar projetos">{projectFilters.map(([id, label]) =>
      <button key={id} type="button" data-portfolio-filter={id} aria-pressed={id === 'todos'}>{label}</button>
    )}</div><p className="project-count" data-portfolio-count="" aria-live="polite">{projects.length} projetos</p></div>
    <div className="project-grid" data-portfolio-grid="">{projects.map(project => <ProjectCard key={project.id} project={project} />)}</div>
  </InnerPage>;
}

function ProjectGallery({ images }) {
  return <Section title="Capturas reais do projeto"><div className="case-page-gallery">{images.map(image => <figure key={image.src}>
    <a href={absoluteAsset(image.src)} className="evidence-button" data-image={absoluteAsset(image.src)} aria-label={`Ampliar captura: ${image.alt}`}>
      <img src={absoluteAsset(image.src)} width={image.width} height={image.height} alt={image.alt} loading="lazy" decoding="async" /><span>Ampliar captura ↗</span>
    </a><figcaption>{image.caption}</figcaption>
  </figure>)}</div></Section>;
}

function ProjectEvolution({ steps }) {
  if (!steps?.length) return null;
  return <Section title="Antes e depois">
    <ol className="project-evolution-list" role="list">{steps.map((step, index) => <li className="project-evolution-step" key={step.id}>
      <div className="project-evolution-heading"><span className="project-evolution-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
        <div><p className="project-evolution-status">{step.status}</p><h3>{step.title}</h3></div>
      </div>
      <p className="project-evolution-description">{step.description}</p>
      {step.image ? <figure>
        <a href={absoluteAsset(step.image.src)} className="evidence-button" data-image={absoluteAsset(step.image.src)} aria-label={`Ampliar captura: ${step.image.alt}`} aria-haspopup="dialog">
          <img src={absoluteAsset(step.image.src)} width={step.image.width} height={step.image.height} alt={step.image.alt} loading="lazy" decoding="async" /><span>Ampliar captura ↗</span>
        </a><figcaption>{step.image.caption}</figcaption>
      </figure> : null}
      {step.link ? <a className="text-link" href={step.link.url} target="_blank" rel="noopener noreferrer" aria-label={`${step.link.label}, nova aba`}>{step.link.label} <Arrow /></a> : null}
    </li>)}</ol>
  </Section>;
}

export function ProjectPage({ project }) {
  const notes = caseNotes[project.id];
  const selectedServices = notes.services.filter(slug => services.some(service => service.slug === slug));
  return <InnerPage meta={getProjectMeta(project)}>
    <p className="case-stage"><span className="maturity">{project.maturity || notes.stage}</span>{project.private ? <> <span>Projeto particular · sem acesso público</span></> : null}</p>
    {project.cover.image ? <figure className="case-page-cover"><ProjectCover project={project} lazy={false} /><figcaption>{project.private ? 'Imagem real fornecida para apresentação do projeto.' : 'Composição do portfólio com a imagem fornecida para o projeto; não representa uma captura integral do site.'}</figcaption></figure> : <div className="case-page-cover"><ProjectCover project={project} lazy={false} /></div>}
    <div className="reading-content">
      <Section title="Contexto e objetivo"><p>{project.objective}</p></Section>
      <Section title={project.solutionTitle || 'A solução desenvolvida'}><p>{project.approach}</p></Section>
      <Section title="Decisões do projeto"><ul>{notes.decisions.map(decision => <li key={decision}>{decision}</li>)}</ul></Section>
      <ProjectEvolution steps={project.evolution} />
      <TextSections sections={project.details || []} />
      {notes.tech.length ? <Section title="Tecnologias e integrações documentadas"><p>{notes.tech.join(' · ')}.</p></Section> : null}
      <Section title="Estágio e limites do case"><p>{notes.limit}</p>{project.url ? <><p><a className="text-link" href={project.url} target="_blank" rel="noopener noreferrer">{project.siteLinkLabel || `Visitar o site de ${project.title}`} <Arrow /></a></p><p>O destino externo tem operação e políticas próprias; a existência deste case não comprova sua disponibilidade atual.</p></> : null}</Section>
    </div>
    {project.gallery ? <ProjectGallery images={project.gallery} /> : null}
    <Section title="Como essa experiência se relaciona aos serviços"><p>O projeto reúne competências que também fazem parte destas frentes de trabalho.</p><ServiceLinks slugs={selectedServices} /></Section>
    <Section title="Explore outros trabalhos"><a className="text-link" href="/projetos/">Voltar ao portfólio completo →</a></Section>
  </InnerPage>;
}

export function GuidesIndex() {
  return <InnerPage meta={guidesMeta}><GuideCards />
    <Section title="Veja o trabalho na prática"><a className="text-link" href="/projetos/">Conhecer os projetos →</a><a className="text-link" href="/servicos/">Explorar os serviços →</a></Section>
  </InnerPage>;
}

export function GuidePage({ article }) {
  const nextArticle = articles.find(item => item.slug !== article.slug);
  return <InnerPage meta={getArticleMeta(article)}>
    <article className="reading-content"><TextSections sections={article.sections} /></article>
    <Section title="Serviços para o próximo passo"><ServiceLinks slugs={article.related} /></Section>
    <Section title="Exemplos do portfólio"><ProjectGrid ids={article.projects} /></Section>
    <Section title="Continue a leitura"><a className="text-link" href={articleUrl(nextArticle)}>{nextArticle.name} →</a></Section>
  </InnerPage>;
}

export function NotFoundContent() {
  return <InnerPage meta={notFoundMeta}><div className="related-links"><a className="button button-lime" href="/">Voltar ao início</a><a className="text-link" href="/servicos/">Conhecer os serviços →</a><a className="text-link" href="/projetos/">Explorar os projetos →</a></div></InnerPage>;
}
