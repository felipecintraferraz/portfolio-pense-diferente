const origin = "https://pensediferente.tec.br";
const routes = [
  { path: "/", title: "Pense Diferente — Sites, automações e IA aplicada", heading: "Sites para ser" },
  { path: "/servicos/", title: "Sites, sistemas, automações e IA: serviços | Pense Diferente", heading: "Tecnologia para o que seu negócio precisa agora." },
  { path: "/servicos/criacao-de-sites/", title: "Criação de sites em Juiz de Fora e no Brasil | Pense Diferente", heading: "Criação de sites para apresentar bem o seu negócio." },
  { path: "/projetos/garimpbot/", title: "GarimpBot — projeto | Pense Diferente", heading: "GarimpBot" },
  { path: "/guias/", title: "Guias para planejar seu projeto digital | Pense Diferente", heading: "Decisões antes de construir." },
  { path: "/guias/site-institucional-ou-landing-page/", title: "Site institucional ou landing page: como escolher | Pense Diferente", heading: "Site institucional ou landing page: como escolher para o seu negócio." },
  { path: "/privacidade.html", title: "Privacidade — Pense Diferente", heading: "Privacidade" },
];

let consoleSpies;
function watchConsole(window) {
  if (!window.console.error.isSinonProxy) consoleSpies.push(cy.spy(window.console, "error"));
}
function visitPage(path) {
  cy.visit(path, { onBeforeLoad: watchConsole });
  cy.window().its("pdPrivacy").should("exist");
  cy.get("#privacy-dialog").then(($dialog) => {
    if ($dialog.prop("open")) cy.get("[data-privacy-reject]").click();
  });
}
function expectNoReactErrors() {
  cy.then(() => {
    const messages = consoleSpies.flatMap((spy) => spy.getCalls().map((call) => call.args.map(String).join(" ")));
    const reactErrors = messages.filter((message) => /react|hydrat|server.rendered.html|did not match|didn't match/i.test(message));
    expect(reactErrors, "erros React ou de hidratação em todas as páginas visitadas").to.deep.equal([]);
  });
}

beforeEach(() => {
  consoleSpies = [];
  cy.viewport(1440, 1000);
  cy.on("window:before:load", watchConsole);
  cy.intercept("POST", "**/api/metricas.php", { statusCode: 202, body: { ok: true } });
});

afterEach(() => {
  expectNoReactErrors();
});

describe("Páginas e navegação após a migração para Next", () => {
  for (const route of routes) {
    it(`preserva conteúdo e metadados em ${route.path}`, () => {
      visitPage(route.path);
      cy.title().should("eq", route.title);
      cy.get('link[rel="canonical"]').should("have.attr", "href", origin + route.path);
      cy.get("main h1").should("have.length", 1).and("contain.text", route.heading);
    });
  }

  it("navega pelo menu e reabre as escolhas de privacidade na página seguinte", () => {
    visitPage("/");
    cy.get('.site-nav a[href="/servicos/"]').click();
    cy.location("pathname").should("eq", "/servicos/");
    cy.get("main h1").should("contain.text", "Tecnologia para o que seu negócio precisa agora.");
    cy.get('.site-nav a[href="/projetos/"]').click();
    cy.location("pathname").should("eq", "/projetos/");
    cy.get("main h1").should("contain.text", "Projetos, contexto e decisões.");
    cy.window().its("pdPrivacy").should("exist");
    cy.get(".site-footer [data-privacy-open]").click();
    cy.get("#privacy-dialog").should("be.visible").and("have.prop", "open", true);
    cy.get("[data-privacy-customize]").click();
    cy.get('[data-privacy-screen="preferences"]').should("be.visible");
    cy.get('input[name="statistics"]').should("not.be.checked");
    cy.get('input[name="contactContext"]').should("not.exist");
    cy.get("[data-privacy-close]").click();
    cy.get("#privacy-dialog").should("have.prop", "open", false);
  });

  it("filtra os cases e restaura o catálogo completo", () => {
    visitPage("/projetos/");
    cy.get("[data-portfolio-controls]").should("be.visible");
    cy.get("[data-portfolio-grid] .project-card").its("length").then((total) => {
      cy.get('[data-portfolio-filter="automacao"]').click();
      cy.get('[data-portfolio-filter="automacao"]').should("have.attr", "aria-pressed", "true");
      cy.get("[data-portfolio-grid] .project-card:visible").should("have.length.greaterThan", 0)
        .and("have.length.lessThan", total).each(($card) => {
          expect($card.attr("data-categories").split(" ")).to.include("automacao");
        });
      cy.get("[data-portfolio-grid] .project-card:visible").its("length").then((count) => {
        cy.get("[data-portfolio-count]").should("have.text", `${count} ${count === 1 ? "projeto" : "projetos"}`);
      });
      cy.get('[data-portfolio-filter="todos"]').click();
      cy.get("[data-portfolio-grid] .project-card:visible").should("have.length", total);
      cy.get("[data-portfolio-count]").should("have.text", `${total} projetos`);
    });
  });

  it("filtra todos os tipos de projeto na home e restaura o catálogo", () => {
    visitPage("/");
    const total = Cypress.expose("projectCases").length;
    cy.get("#project-grid .project-card:visible").should("have.length", total);
    for (const filter of ["institucional", "vendas", "plataforma", "automacao", "ia"]) {
      cy.get(`[data-filter="${filter}"]`).click().should("have.attr", "aria-pressed", "true");
      cy.get("#project-grid .project-card:visible").should("have.length.greaterThan", 0).each(($card) => {
        expect($card.attr("data-categories").split(" ")).to.include(filter);
      });
      cy.get("#project-grid .project-card:visible").its("length").then((count) => {
        cy.get("#project-count").should("have.text", `${count} ${count === 1 ? "projeto" : "projetos"}`);
      });
    }
    cy.get('[data-filter="todos"]').click();
    cy.get("#project-grid .project-card:visible").should("have.length", total);
    cy.get("#project-count").should("have.text", `${total} projetos`);
  });

  it("acomoda a home em uma tela de 320 pixels", () => {
    cy.viewport(320, 720);
    visitPage("/");
    cy.get("#capacidades").scrollIntoView();
    cy.get("#capacidades .service").should("have.length", 4);
    cy.get("body").should(($body) => expect($body[0].scrollWidth).to.be.at.most(320));
  });

  it("fecha o menu móvel por Escape e devolve o foco ao botão", () => {
    cy.viewport(390, 844);
    visitPage("/projetos/");
    cy.get("[data-portfolio-controls]").should("be.visible");
    cy.get(".menu-toggle").click().should("have.attr", "aria-expanded", "true");
    cy.get(".site-nav").should("be.visible");
    cy.get("body").type("{esc}");
    cy.get(".menu-toggle").should("have.attr", "aria-expanded", "false").and("be.focused");
    cy.get(".site-nav").should("not.be.visible");
  });

  it("amplia uma captura do GarimpBot e devolve o foco ao fechar", () => {
    visitPage("/projetos/garimpbot/");
    cy.get(".case-page-gallery a[data-image]").first().as("captureLink");
    cy.get("@captureLink").click();
    cy.get(".image-dialog").should("be.visible").and("have.prop", "open", true);
    cy.get(".image-dialog img").should("have.attr", "src").and("include", "garimpbot-");
    cy.get(".image-dialog .image-close").click();
    cy.get(".image-dialog").should("have.prop", "open", false);
    cy.get("@captureLink").should("be.focused");
  });
});

const screenshotTest = Cypress.expose("captureScreenshots") ? it : it.skip;
describe("Capturas para revisão visual", () => {
  for (const viewport of [
    { name: "desktop-home", width: 1440, height: 1000, path: "/" },
    { name: "desktop-servico", width: 1440, height: 1000, path: "/servicos/criacao-de-sites/" },
    { name: "celular-home", width: 390, height: 844, path: "/" },
  ]) {
    screenshotTest(`captura ${viewport.name}`, () => {
      cy.viewport(viewport.width, viewport.height);
      visitPage(viewport.path);
      cy.document().then((document) => document.fonts.ready);
      cy.scrollTo("top");
      cy.screenshot(`next-${viewport.name}`, { capture: "viewport", disableTimersAndAnimations: true });
    });
  }
});
