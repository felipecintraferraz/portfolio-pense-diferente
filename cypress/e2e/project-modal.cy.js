const projects = Cypress.expose("projectCases");

for (const viewport of [
  { name: "desktop", width: 1440, height: 1000 },
  { name: "celular", width: 390, height: 844 },
]) {
  describe(`Fechamento das fichas de projeto — ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      // This suite needs only the static site; it must not contact SMTP or load
      // the external security widget when a card is scrolled into view.
      cy.intercept("GET", "**/api/contato.php", {
        statusCode: 503,
        body: { ok: false, message: "Formulário desabilitado neste teste." },
      });
      cy.intercept("POST", "**/api/metricas.php", { statusCode: 202, body: { ok: true } });
      cy.visit("/");
      cy.get("[data-privacy-reject]").click();
      cy.get("#project-grid .card-hit").should("have.length.greaterThan", 0);
      cy.get("#show-more").then(($button) => {
        if (!$button.prop("hidden")) cy.wrap($button).click();
      });
    });

    it("inclui todos os projetos visíveis do catálogo", () => {
      expect(projects, "catálogo de projetos visíveis").to.have.length.greaterThan(0);
      cy.get("#project-grid .card-hit").should(($cards) => {
        const ids = Array.from($cards, (card) => card.dataset.project);
        expect(ids).to.deep.equal(projects.map(({ id }) => id));
      });
    });

    for (const project of projects) {
      it(`fecha ${project.title} ao clicar no X e devolve o foco ao card`, () => {
        const trigger = `#project-grid .card-hit[data-project="${project.id}"]`;

        cy.get(trigger).click();
        cy.get("#case-dialog").should("be.visible").and("have.prop", "open", true);
        cy.get("#case-title").should("have.text", project.title);

        // Click the X itself, at its real coordinates, including event bubbling
        // from its SVG. Never force the click: overlays must fail this test.
        cy.get("#case-dialog .case-close svg")
          .should("be.visible")
          .click({ scrollBehavior: false });

        cy.get("#case-dialog").should("not.be.visible").and("have.prop", "open", false);
        cy.get(trigger).should("be.focused");

        cy.get(trigger).click();
        cy.get("#case-dialog").should("have.prop", "open", true);
        cy.get("#case-dialog").scrollTo("bottom", { ensureScrollable: false });

        // After reading a long case, the sticky X must remain clickable. Do not
        // let Cypress scroll it back to its original position before clicking.
        cy.get("#case-dialog .case-close")
          .should("be.visible")
          .click({ scrollBehavior: false });

        cy.get("#case-dialog").should("not.be.visible").and("have.prop", "open", false);
        cy.get(trigger).should("be.focused");
      });
    }
  });
}
