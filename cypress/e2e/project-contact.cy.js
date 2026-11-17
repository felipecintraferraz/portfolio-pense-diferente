const projects = Cypress.expose("projectRecords");
const pages = Cypress.expose("pages");
const uiCopy = Cypress.expose("uiCopy");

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

function expectNoContact() {
  cy.get('form, #contato, #case-contact, a[href^="mailto:"], a[href^="tel:"], a[href*="#contato"]').should("not.exist");
  cy.get("body").should("not.contain.text", "contato@pensediferente.tec.br");
}

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "celular", width: 390, height: 844 },
]) {
  describe(`Portfólio sem contato — ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      cy.intercept("**/api/contato.php", { statusCode: 503, body: { ok: false } }).as("contact");
      cy.visit("/");
      cy.window().its("pdPrivacy").should("exist");
      cy.get("[data-privacy-reject]").click();
    });

    afterEach(() => {
      cy.get("@contact.all").should("have.length", 0);
    });

    it("apresenta o catálogo completo e as capacidades sem formulário", () => {
      expectNoContact();
      cy.get("#project-grid .card-hit").should("have.length", projects.length);
      cy.get("#show-more").should("not.exist");
      cy.get("#capacidades .service").should("have.length.greaterThan", 0);
      cy.get("#capacidades a[href^='/servicos/']").should("have.length.greaterThan", 0);
    });

    for (const project of projects) {
      it(`mantém a ficha e o case de ${project.title} sem chamada de contato`, () => {
        cy.get(`#project-grid .card-hit[data-project="${project.id}"]`).click();
        cy.get("#case-title").should("have.text", project.title);
        expectProjectCopy(project);
        expectNoContact();
        cy.get("#case-full-page").should("have.text", uiCopy.projects.fullCaseLink);
        cy.get("#case-full-page").should("have.attr", "href").and("eq", project.casePath).and("match", /^\/projetos\//);
        cy.get("#case-full-page").click();
        cy.get("main h1").should("have.text", pageFor(project.casePath).h1);
        cy.get("main").should("contain.text", uiCopy.projects.stageTitle);
        expectNoContact();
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
      expectNoContact();
    });
  });
}
