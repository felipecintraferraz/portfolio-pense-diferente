const journeys = [
  { slug: "apresentar-meu-negocio", title: "Seu negócio, apresentado com clareza.", interest: "Site profissional", projects: ["linave", "autokar", "dpv"] },
  { slug: "organizar-pedidos-e-informacoes", title: "Cada pedido tem uma história. Organize o caminho.", interest: "Sistema ou plataforma", projects: ["nagomi"] },
  { slug: "reduzir-tarefas-repetitivas", title: "Abra espaço na rotina para o que pede sua atenção.", interest: "Automação ou integração", projects: ["garimpbot", "argosbase"] },
];

function visitPage(path) {
  cy.visit(path);
  cy.window().its("pdPrivacy").should("exist");
  cy.get("#privacy-dialog").then(($dialog) => {
    if ($dialog.prop("open")) cy.get("[data-privacy-reject]").click();
  });
  cy.get("#privacy-dialog").should("have.prop", "open", false);
}

for (const viewport of [{ name: "desktop", width: 1440, height: 1000 }, { name: "mobile", width: 390, height: 844 }, { name: "narrow", width: 320, height: 720 }]) {
  describe(`Need-based journeys: ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      cy.intercept({ url: /^https?:\/\//, middleware: true }, (req) => {
        if (!["127.0.0.1", "localhost"].includes(new URL(req.url).hostname)) req.reply({ statusCode: 503, body: "" });
      });
      cy.intercept("GET", "**/api/contato.php", { statusCode: 503, body: { ok: false } }).as("contact");
      cy.intercept("POST", "**/api/contato.php", { statusCode: 503, body: { ok: false } }).as("submit");
    });
    afterEach(() => {
      cy.get("@submit.all").should("have.length", 0);
    });
    for (const [index, journey] of journeys.entries()) {
      it(`links card ${index + 1} to its page, project cases, and editable contact`, () => {
        const route = `/solucoes/${journey.slug}/`;
        visitPage("/");
        cy.get(".needs-grid a").eq(index).should("have.attr", "href", route).click();
        cy.location("pathname").should("eq", route);
        cy.location("hash").should("eq", "");
        cy.get("h1").should("have.length", 1).and("have.text", journey.title);
        cy.get('.breadcrumbs [aria-current="page"]').should("be.visible");
        cy.get('a[href="#caminhos"]').click();
        cy.location("hash").should("eq", "#caminhos");
        cy.get("#caminhos-title").should("be.visible");
        cy.get(".solution-example").should("have.length", journey.projects.length);
        for (const id of journey.projects) cy.get(`[data-solution-project="${id}"] a`).should("have.attr", "href").and("match", /^\/projetos\//);
        cy.get("body").should(($body) => expect($body[0].scrollWidth).to.be.at.most(viewport.width));
        if (Cypress.expose("captureNeeds")) {
          // Firefox's screenshot surface is narrower than the emulated desktop.
          // Capture a complete 1280px view; functional assertions use 1440px.
          if (viewport.width > 1280) cy.viewport(1280, viewport.height);
          cy.document().then((doc) => doc.fonts.ready);
          cy.scrollTo("top");
          cy.screenshot(`${journey.slug}-${viewport.name}-topo`, { capture: "viewport" });
          cy.get(".solution-example").first().scrollIntoView({ offset: { top: -100, left: 0 } });
          cy.get(".solution-example img").first().should(($img) => expect($img[0].naturalWidth).to.be.greaterThan(0));
          cy.screenshot(`${journey.slug}-${viewport.name}-exemplo`, { capture: "viewport" });
          if (viewport.width > 1280) cy.viewport(viewport.width, viewport.height);
        }
        cy.get("[data-solution-contact]").click();
        cy.location("pathname").should("eq", "/");
        cy.location("hash").should("eq", "#contato");
        cy.get("#interesse").should("have.value", journey.interest).select("Quero ajuda para definir").should("have.value", "Quero ajuda para definir");
        cy.get("#nome").type("Pessoa teste").should("have.value", "Pessoa teste");
        cy.get("#mensagem").type("Quero entender os próximos passos.");
        cy.get("@submit.all").should("have.length", 0);
        cy.go("back");
        cy.location("pathname").should("eq", route);
        cy.get("dialog[open]").should("not.exist");
        cy.go("forward");
        cy.location("hash").should("eq", "#contato");
        cy.get("#interesse").should("not.be.disabled");
      });
    }
    it("opens directly, visits a case, switches journeys, and returns home", () => {
      visitPage("/solucoes/organizar-pedidos-e-informacoes/");
      cy.get("[data-solution-project=nagomi] a").click();
      cy.location("pathname").should("eq", "/projetos/nagomi/");
      cy.go("back");
      cy.get('.solution-next a[href="/solucoes/reduzir-tarefas-repetitivas/"]').click();
      cy.get("h1").should("have.text", journeys[2].title);
      cy.get('.solution-next a[href="/#necessidades"]').click();
      cy.location("hash").should("eq", "#necessidades");
      cy.get("#needs-title").should("be.visible");
    });
    it("offers landing-page-specific contact without loading the form on explanatory pages", () => {
      visitPage("/solucoes/apresentar-meu-negocio/");
      cy.get("#brief-form").should("not.exist");
      cy.get("@contact.all").should("have.length", 0);
      cy.get("[data-solution-secondary]").click();
      cy.get("#interesse").should("have.value", "Página de venda");
    });
    it("allows keyboard navigation and preserves the fourth direct path", function () {
      if (Cypress.isBrowser("electron")) this.skip();
      visitPage("/");
      cy.get(".needs-grid a").first().focus();
      cy.press(Cypress.Keyboard.Keys.ENTER);
      cy.location("pathname").should("eq", "/solucoes/apresentar-meu-negocio/");
      cy.get('.breadcrumbs a[href="/"]').focus();
      cy.press(Cypress.Keyboard.Keys.ENTER);
      cy.location("pathname").should("eq", "/");
      cy.get(".needs-grid a").eq(3).click();
      cy.get("#interesse").should("have.value", "Quero ajuda para definir");
    });
  });
}
