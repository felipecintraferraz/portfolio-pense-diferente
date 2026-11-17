import { projects, solutions, ui, formatText, contactUrl } from '../lib/content.mjs';
import { ProjectCover } from './projects';

function Icon({ name = 'up' }) {
  return <svg aria-hidden="true"><use href={`#i-${name}`} /></svg>;
}

export default function SolutionPage({ solution }) {
  const examples = solution.examples.flatMap((example) => {
    const project = projects.find((p) => p.id === example.id);
    return project ? [{ ...example, project }] : [];
  });
  return (
    <main id="conteudo" className="page-main solution-page">
      <div className="shell">
        <nav className="breadcrumbs" aria-label={ui.common.breadcrumbs}>
          <ol>
            <li><a href="/">{ui.common.home}</a></li>
            <li><span aria-current="page">{solution.label}</span></li>
          </ol>
        </nav>
        <header className="page-heading solution-heading">
          <p className="eyebrow">{solution.eyebrow}</p>
          <h1>{solution.title}</h1>
          <p className="page-lead">{solution.lead}</p>
          <div className="solution-actions">
            <a className="button button-lime" href="#caminhos">
              {ui.solutions.pathsLink} <Icon name="down" />
            </a>
            <a className="text-link light" href="#exemplos">{ui.solutions.examplesLink} <Icon name="down" /></a>
          </div>
          <p className="solution-welcome">{ui.solutions.welcome}</p>
        </header>
        <section className="content-section solution-situation" aria-labelledby="situacao-title">
          <div>
            <p className="eyebrow">{ui.solutions.situationLabel}</p>
            <h2 id="situacao-title">{solution.situationTitle}</h2>
            <p>{solution.situation}</p>
          </div>
          <ul>{solution.situations.map((text) => <li key={text}>{text}</li>)}</ul>
        </section>
        <section id="caminhos" className="content-section" aria-labelledby="caminhos-title">
          <p className="eyebrow">{ui.solutions.pathsLabel}</p>
          <h2 id="caminhos-title">{ui.solutions.pathsTitle}</h2>
          <div className="solution-options">
            {solution.options.map((option, i) => (
              <article key={option.title} className="solution-option">
                <span className="solution-number" aria-hidden="true">0{i + 1}</span>
                <h3>{option.title}</h3>
                <p>{option.text}</p>
              </article>
            ))}
          </div>
          <p className="solution-scope">{solution.scope}</p>
        </section>
        <section id="exemplos" className="content-section" aria-labelledby="exemplos-title">
          <p className="eyebrow">{ui.solutions.examplesLabel}</p>
          <h2 id="exemplos-title">{ui.solutions.examplesTitle}</h2>
          <p>{solution.examplesIntro}</p>
          <div className="solution-examples">
            {examples.map(({ id, project, text, limit }) => (
              <article key={id} className="solution-example" data-solution-project={id}>
                <figure>
                  <ProjectCover project={project} />
                  <figcaption>{project.private
                    ? ui.solutions.privateCoverCaption
                    : ui.solutions.publicCoverCaption}</figcaption>
                </figure>
                <div className="solution-example-copy">
                  <p className="eyebrow">{project.sector}</p>
                  <h3>{project.title}</h3>
                  <p>{text}</p>
                  <p className="solution-limit">{limit}</p>
                  <a className="text-link light" href={project.casePath}>{formatText(ui.solutions.projectLink, { title: project.title })} <Icon /></a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <aside className="page-cta" aria-labelledby="proximo-passo-title">
          <p className="eyebrow">{ui.contact.eyebrow}</p>
          <h2 id="proximo-passo-title">{solution.ctaTitle}</h2>
          <p>{solution.ctaText}</p>
          <div className="solution-actions">
            <a className="button button-lime" data-solution-contact="" href={contactUrl(solution.interest)}>{solution.cta} <Icon /></a>
            {solution.secondaryInterest ? <a className="text-link light" data-solution-secondary="" href={contactUrl(solution.secondaryInterest)}>{solution.secondaryCta} <Icon /></a> : null}
          </div>
          <p className="cta-note">{ui.contact.note}</p>
        </aside>
        <nav className="solution-next" aria-label={ui.solutions.nextLabel}>
          <h2>{ui.solutions.nextTitle}</h2>
          <div className="related-links">
            {solutions.filter((item) => item.slug !== solution.slug).map((item) => (
              <a className="text-link light" key={item.slug} href={`/solucoes/${item.slug}/`}>{item.label} <Icon /></a>
            ))}
            <a className="text-link light" href="/#capacidades">{ui.solutions.capabilitiesLink} <Icon /></a>
          </div>
        </nav>
      </div>
    </main>
  );
}
