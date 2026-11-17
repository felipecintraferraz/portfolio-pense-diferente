const pages = Cypress.expose("pages");
const uiCopy = Cypress.expose("uiCopy");
function pageFor(path) {
  const page = pages.find((item) => item.url === path);
  if (!page) throw new Error(`Metadados da build ausentes para ${path}`);
  return page;
}
const journeys = [
  { slug: "apresentar-meu-negocio", projects: ["linave", "autokar", "dpv"] },
  { slug: "organizar-pedidos-e-informacoes", projects: ["nagomi"] },
  { slug: "reduzir-tarefas-repetitivas", projects: ["garimpbot", "argosbase"] },
];

function visitPage(path) {
  cy.visit(path);
  cy.window().its("pdPrivacy").should("exist");
  cy.get("#privacy-dialog").then(($dialog) => {
    if ($dialog.prop("open")) cy.get("[data-privacy-reject]").click();
  });
  cy.get("#privacy-dialog").should("have.prop", "open", false);
}

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "mobile", width: 390, height: 844 },
  { name: "narrow", width: 320, height: 720 },
]) {
  describe(`Caminhos e capacidades — ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      cy.intercept({ url: /^https?:\/\//, middleware: true }, (req) => {
        if (!["127.0.0.1", "localhost"].includes(new URL(req.url).hostname)) req.reply({ statusCode: 503, body: "" });
      });
      cy.intercept("**/api/contato.php", { statusCode: 503, body: { ok: false } }).as("contact");
    });

    afterEach(() => {
      cy.get("@contact.all").should("have.length", 0);
      cy.get('form, a[href^="mailto:"], a[href^="tel:"], a[href*="#contato"]').should("not.exist");
    });

    for (const journey of journeys) {
      it(`preserva caminhos e exemplos em ${journey.slug}`, () => {
        visitPage(`/solucoes/${journey.slug}/`);
        cy.get("h1").should("have.length", 1).and("have.text", pageFor(`/solucoes/${journey.slug}/`).h1);
        cy.get('.breadcrumbs [aria-current="page"]').should("be.visible");
        cy.get('a[href="#caminhos"]').should("contain.text", uiCopy.solutions.pathsLink).click();
        cy.location("hash").should("eq", "#caminhos");
        cy.get("#caminhos-title").should("be.visible");
        cy.get(".solution-example").should("have.length", journey.projects.length);
        for (const id of journey.projects) {
          cy.get(`[data-solution-project="${id}"] a`).should("have.attr", "href").and("match", /^\/projetos\//);
        }
        cy.get("body").should(($body) => expect($body[0].scrollWidth).to.be.at.most(viewport.width));
        cy.get("[data-solution-contact], [data-solution-secondary]").should("not.exist");
        if (Cypress.expose("captureNeeds")) {
          if (viewport.width > 1280) cy.viewport(1280, viewport.height);
          cy.document().then((doc) => doc.fonts.ready);
          cy.scrollTo("top");
          cy.screenshot(`${journey.slug}-${viewport.name}-topo`, { capture: "viewport" });
          cy.get(".solution-example").first().scrollIntoView({ offset: { top: -100, left: 0 } });
          cy.get(".solution-example img").first().should(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0));
          cy.screenshot(`${journey.slug}-${viewport.name}-exemplo`, { capture: "viewport" });
          if (viewport.width > 1280) cy.viewport(viewport.width, viewport.height);
        }
      });
    }

    it("visita um case, troca de caminho e retorna às capacidades", () => {
      visitPage("/solucoes/organizar-pedidos-e-informacoes/");
      cy.get("[data-solution-project=nagomi] a").click();
      cy.location("pathname").should("eq", "/projetos/nagomi/");
      cy.go("back");
      cy.get('.solution-next a[href="/solucoes/reduzir-tarefas-repetitivas/"]').click();
      cy.get("h1").should("have.text", pageFor(`/solucoes/${journeys[2].slug}/`).h1);
      cy.get('.solution-next a[href="/#capacidades"]').click();
      cy.location("hash").should("eq", "#capacidades");
      cy.get("#capacidades").should("be.visible");
    });

    it("permite navegar pelas capacidades com o teclado", function () {
      if (Cypress.isBrowser("electron")) this.skip();
      visitPage("/");
      cy.get('#capacidades a[href^="/servicos/"]').first().focus();
      cy.press(Cypress.Keyboard.Keys.ENTER);
      cy.location("pathname").should("match", /^\/servicos\//);
      cy.get('.breadcrumbs a[href="/"]').focus();
      cy.press(Cypress.Keyboard.Keys.ENTER);
      cy.location("pathname").should("eq", "/");
      cy.get("#project-grid .card-hit").should("have.length", Cypress.expose("projectCases").length);
    });
  });
}
