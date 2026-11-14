import { projects, solutions } from '../lib/content.mjs';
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
        <nav className="breadcrumbs" aria-label="Você está aqui">
          <ol>
            <li><a href="/">Início</a></li>
            <li><span aria-current="page">{solution.label}</span></li>
          </ol>
        </nav>
        <header className="page-heading solution-heading">
          <p className="eyebrow">{solution.eyebrow}</p>
          <h1>{solution.title}</h1>
          <p className="page-lead">{solution.lead}</p>
          <div className="solution-actions">
            <a className="button button-lime" href="#caminhos">
              Ver caminhos possíveis <Icon name="down" />
            </a>
            <a className="text-link light" href="#exemplos">Conhecer exemplos reais <Icon name="down" /></a>
          </div>
          <p className="solution-welcome">Você não precisa saber qual tecnologia usar para começar.</p>
        </header>
        <section className="content-section solution-situation" aria-labelledby="situacao-title">
          <div>
            <p className="eyebrow">A SUA SITUAÇÃO</p>
            <h2 id="situacao-title">{solution.situationTitle}</h2>
            <p>{solution.situation}</p>
          </div>
          <ul>{solution.situations.map((text) => <li key={text}>{text}</li>)}</ul>
        </section>
        <section id="caminhos" className="content-section" aria-labelledby="caminhos-title">
          <p className="eyebrow">CAMINHOS POSSÍVEIS</p>
          <h2 id="caminhos-title">Uma solução que começa pela sua necessidade.</h2>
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
          <p className="eyebrow">DO PORTFÓLIO</p>
          <h2 id="exemplos-title">Exemplos de soluções desenvolvidas.</h2>
          <p>{solution.examplesIntro}</p>
          <div className="solution-examples">
            {examples.map(({ id, project, text, limit }) => (
              <article key={id} className="solution-example" data-solution-project={id}>
                <figure>
                  <ProjectCover project={project} />
                  <figcaption>{project.private
                    ? "Composição do portfólio. Capturas reais disponíveis no case, sem acesso ao sistema privado."
                    : "Composição do portfólio com a imagem do projeto, não uma captura integral do site."}</figcaption>
                </figure>
                <div className="solution-example-copy">
                  <p className="eyebrow">{project.sector}</p>
                  <h3>{project.title}</h3>
                  <p>{text}</p>
                  <p className="solution-limit">{limit}</p>
                  <a className="text-link light" href={project.casePath}>Conhecer o case de {project.title} <Icon /></a>
                </div>
              </article>
            ))}
          </div>
        </section>
        <nav className="solution-next" aria-label="Explorar outras necessidades">
          <h2>Quer olhar por outro caminho?</h2>
          <div className="related-links">
            {solutions.filter((item) => item.slug !== solution.slug).map((item) => (
              <a className="text-link light" key={item.slug} href={`/solucoes/${item.slug}/`}>{item.label} <Icon /></a>
            ))}
            <a className="text-link light" href="/#capacidades">Conhecer nossas capacidades <Icon /></a>
          </div>
        </nav>
      </div>
    </main>
  );
}
