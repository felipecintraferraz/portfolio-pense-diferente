import { projects, articles, projectUrl, articleUrl, absoluteAsset, dimensions, ui, formatText } from '../lib/content.mjs';

function Arrow() {
  return <svg aria-hidden="true"><use href="#i-up" /></svg>;
}

export function ProjectCover({ project, lazy = true }) {
  const cover = project.cover;
  const size = cover.image ? dimensions(cover.image) : null;
  const image = cover.image ? <img className={project.private ? 'technical-image' : 'mock-image'}
    src={absoluteAsset(cover.image)} alt={cover.alt} width={size[0]} height={size[1]}
    loading={lazy ? 'lazy' : undefined} decoding="async" /> : null;
  const copy = <><span className="mock-kicker">{cover.kicker}</span><span className="mock-title">{cover.line}</span><span className="mock-caption">{cover.caption}</span></>;
  if (project.private) return <span className={`project-visual technical-visual visual-${project.id}`}>
    <span className="technical-copy">{copy}</span>
    {image || <span className="technical-diagram" aria-hidden="true">{project.flow.map((step, index) =>
      <span key={step}><small>0{index + 1}</small>{step}</span>)}</span>}
  </span>;
  return <span className={`project-visual visual-${project.id}`}>
    <span className="visual-index" aria-hidden="true">{formatText(ui.projects.coverIndex, { number: String(projects.indexOf(project) + 1).padStart(2, '0') })}</span>
    <span className="visual-mock"><span className="mock-top" aria-hidden="true"><span className="mock-dots"><i /><i /><i /></span><span className="mock-domain">{project.domain}</span></span>
      <span className="mock-body"><span className="mock-copy" aria-hidden="true">{copy}</span>{image}</span>
    </span>
  </span>;
}

export function ProjectCard({ project, modal = false }) {
  return <article className="project-card" data-categories={(project.categories || [project.category]).join(' ')}>
    <a className="card-hit" href={projectUrl(project)} data-project={modal ? project.id : undefined} aria-haspopup={modal ? 'dialog' : undefined}>
      <span aria-hidden="true"><ProjectCover project={project} /></span>
      <span className="card-copy"><span><span className="eyebrow">{project.sector}</span><span className="card-title">{project.title}</span><span className="card-summary">{project.summary}</span>{project.maturity ? <span className="card-maturity">{project.maturity}</span> : null}</span><span className="card-arrow"><Arrow /></span></span>
    </a>
    <div className="card-links"><a href={projectUrl(project)}>{formatText(ui.projects.cardLink, { title: project.title })}</a></div>
  </article>;
}

export function ProjectGrid({ ids }) {
  return <div className="project-grid related-projects">{projects.filter(project => ids.includes(project.id)).map(project =>
    <ProjectCard key={project.id} project={project} />)}</div>;
}

export function GuideCards() {
  return <div className="guide-grid">{articles.map(article => <article className="guide-card" key={article.slug}>
    <p className="eyebrow">{ui.guides.cardEyebrow}</p><h3><a href={articleUrl(article)}>{formatText(ui.common.namedLink, { name: article.name })}</a></h3><p>{article.description}</p>
  </article>)}</div>;
}
