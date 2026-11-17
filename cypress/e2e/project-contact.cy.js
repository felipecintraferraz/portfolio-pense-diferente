const projects = Cypress.expose("projectRecords");
const pages = Cypress.expose("pages");
const uiCopy = Cypress.expose("uiCopy");
const contactCopy = Cypress.expose("contactCopy");

function projectFor(id) {
  const project = projects.find((item) => item.id === id);
  if (!project) throw new Error(`Projeto da build ausente: ${id}`);
  return project;
}
function pageFor(path) {
  const page = pages.find((item) => item.url === path);
  if (!page) throw new Error(`Metadados da build ausentes para ${path}`);
  return page;
}
function expectProjectCopy(project) {
  cy.get("#case-intro").should("have.text", project.summary).and("not.be.empty");
  cy.get("#case-objective").should("have.text", project.objective).and("not.be.empty");
  cy.get("#case-approach").should("have.text", project.approach).and("not.be.empty");
}
function expectProjectDetails(project) {
  const offset = project.evolution?.length ? 1 : 0;
  const details = project.details || [];
  cy.get("#case-extra .case-explanation").should("have.length", offset + details.length);
  for (const [index, [title, text]] of details.entries()) {
    cy.get("#case-extra .case-explanation").eq(offset + index).within(() => {
      cy.get("h3").should("have.text", title);
      cy.get("p").should("have.text", text);
    });
  }
}

function expectContactForm() {
  cy.get('#brief-form').should('have.attr', 'action', '/api/contato.php')
    .and('have.attr', 'method', 'post').and('have.attr', 'data-clarity-mask', 'true');
  cy.get('.contact-email').should('have.attr', 'href', `mailto:${contactCopy.email}`)
    .and('have.text', contactCopy.email);
  cy.get('#interesse option').then(($options) => {
    expect([...$options].map((option) => option.value)).to.deep.equal(['', ...contactCopy.form.interest.options.map((option) => option.value)]);
  });
}

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "celular", width: 390, height: 844 },
]) {
  describe(`Portfólio e contato — ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      cy.intercept("GET", "**/api/contato.php", { statusCode: 200, body: { ok: true, token: 'csrf-contact-test', turnstile: { enabled: false } } }).as("prepareContact");
      cy.intercept("POST", "**/api/contato.php", { statusCode: 200, body: { ok: true, message: 'Solicitação sintética aceita.' } }).as("contactSubmission");
      cy.visit("/");
      cy.window().its("pdPrivacy").should("exist");
      cy.get("[data-privacy-reject]").click();
      cy.window().its("pdContact").should("exist");
      cy.get('[data-home-controls]').should('be.visible');
    });

    afterEach(() => {
      cy.get("@contactSubmission.all").should("have.length", 0);
    });

    it("apresenta o catálogo completo, as capacidades e o formulário", () => {
      expectContactForm();
      cy.get("#project-grid .card-hit").should("have.length", projects.length);
      cy.get("#show-more").should("not.exist");
      cy.get("#capacidades .service").should("have.length.greaterThan", 0);
      cy.get("#capacidades a[href^='/servicos/']").should("have.length.greaterThan", 0);
    });

    for (const project of projects) {
      it(`mantém conteúdo e chamada de contato de ${project.title}`, () => {
        cy.get(`#project-grid .card-hit[data-project="${project.id}"]`).click();
        cy.get("#case-title").should("have.text", project.title);
        expectProjectCopy(project);
        cy.get('#case-closing').should('have.text', project.closing);
        cy.get('#case-contact').should('have.text', project.cta)
          .and('have.attr', 'data-interest', project.interest).and('have.attr', 'href', '#contato');
        cy.get("#case-full-page").should("have.text", uiCopy.projects.fullCaseLink);
        cy.get("#case-full-page").should("have.attr", "href").and("eq", project.casePath).and("match", /^\/projetos\//);
        cy.get("#case-full-page").click();
        cy.get("main h1").should("have.text", pageFor(project.casePath).h1);
        cy.get('#estagio-do-projeto').should('contain.text', uiCopy.projects.stageTitle);
        cy.get('main .page-cta a[href*="servico="]').should('have.length.greaterThan', 0);
      });

      it(`seleciona o assunto de ${project.title} ao passar da ficha para o contato`, () => {
        cy.get(`#project-grid .card-hit[data-project="${project.id}"]`).click();
        cy.get('#case-contact').should('have.text', project.cta).click();
        cy.get('#case-dialog').should('have.prop', 'open', false);
        cy.location('hash').should('eq', '#contato');
        cy.get('#interesse').should('have.value', project.interest);
        cy.get('#nome').should('be.focused').type('Pessoa teste');
        cy.get('#mensagem').type('Quero conversar sobre o meu projeto.');
        cy.get('#nome').should('have.value', 'Pessoa teste');
        cy.get('#case-dialog').should('have.prop', 'open', false);
      });
    }

    it("apresenta o Código DPV como uma landing page de vendas", () => {
      const project = projectFor("dpv");
      cy.get('#project-grid .card-hit[data-project="dpv"]').click();
      expectProjectCopy(project);
      expectProjectDetails(project);
    });

    it("apresenta o e-commerce e o preparo das mídias da Nagomi", () => {
      const project = projectFor("nagomi");
      cy.get('#project-grid .card-hit[data-project="nagomi"]').click();
      expectProjectCopy(project);
      expectProjectDetails(project);
      cy.get("#case-extra img").should("not.exist");
    });

    it("preserva os detalhes de Linave ao alternar entre fichas", () => {
      const project = projectFor("linave");
      cy.get('#project-grid .card-hit[data-project="linave"]').click();
      expectProjectCopy(project);
      expectProjectDetails(project);
      cy.get('#case-extra a').should("have.attr", "href", project.relatedLink.url)
        .and("have.attr", "target", "_blank").and("have.attr", "rel", "noopener noreferrer");
      cy.get("#case-dialog .case-close").click();
      cy.get('#project-grid .card-hit[data-project="magnatas"]').click();
      expectProjectCopy(projectFor("magnatas"));
      cy.get('#case-extra a').should("not.exist");
      cy.get('#case-contact').should('have.text', projectFor('magnatas').cta);
    });

    it('preserva o rascunho e o foco ao fechar e trocar de projeto', () => {
      const first = projectFor('linave');
      const second = projectFor('magnatas');
      const trigger = `#project-grid .card-hit[data-project="${first.id}"]`;
      cy.get(trigger).click();
      cy.get('#case-contact').click();
      cy.get('#nome').should('be.focused').type('Pessoa com rascunho');
      cy.get('#mensagem').type('Estas informações devem continuar preenchidas.');
      cy.get(trigger).click();
      cy.get('#case-dialog .case-close').click();
      cy.get(trigger).should('be.focused');
      cy.get(`#project-grid .card-hit[data-project="${second.id}"]`).click();
      cy.get('#case-closing').should('have.text', second.closing);
      cy.get('#case-contact').should('have.text', second.cta).click();
      cy.get('#interesse').should('have.value', second.interest);
      cy.get('#nome').should('be.focused').and('have.value', 'Pessoa com rascunho');
      cy.get('#mensagem').should('have.value', 'Estas informações devem continuar preenchidas.');
    });
  });
}
