const projects = Cypress.expose("projectCases");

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
        cy.get("#case-objective").should("not.be.empty");
        cy.get("#case-approach").should("not.be.empty");
        expectNoContact();
        cy.get("#case-full-page").should("have.attr", "href").and("match", /^\/projetos\//);
        cy.get("#case-full-page").click();
        cy.get("main h1").should("have.text", project.title);
        cy.get("main").should("contain.text", "Estágio e limites do case");
        expectNoContact();
      });
    }

    it("apresenta o Código DPV como uma landing page de vendas", () => {
      cy.get('#project-grid .card-hit[data-project="dpv"]').click();
      cy.get("#case-intro").should("contain.text", "landing page de vendas");
      cy.get("#case-objective").should("contain.text", "livro de Leonardo Santos");
      cy.get("#case-approach").should("contain.text", "dúvidas finais");
      cy.get("#case-extra").should("contain.text", "Uma página com propósito");
    });

    it("apresenta o e-commerce e o preparo das mídias da Nagomi", () => {
      cy.get('#project-grid .card-hit[data-project="nagomi"]').click();
      cy.get("#case-objective").should("contain.text", "solução completa de e-commerce");
      cy.get("#case-approach").should("contain.text", "mídias enviadas pelo cliente")
        .and("contain.text", "formato adequado para a produção das canecas");
      cy.get("#case-extra img").should("not.exist");
    });

    it("preserva os detalhes de Linave ao alternar entre fichas", () => {
      cy.get('#project-grid .card-hit[data-project="linave"]').click();
      cy.get("#case-extra").should("contain.text", "CMS personalizado")
        .and("contain.text", "cadastrar eventos e artigos")
        .and("contain.text", "edição de textos com prévia")
        .and("contain.text", "prepara as imagens para serem exibidas em diferentes tamanhos de tela")
        .and("contain.text", "eventos futuros e passados")
        .and("contain.text", "agenda personalizada também está em desenvolvimento")
        .and("contain.text", "cortesia da Pense Diferente");
      cy.get('#case-extra a').should("have.attr", "href", "https://links.linavevieira.med.br/")
        .and("have.attr", "target", "_blank").and("have.attr", "rel", "noopener noreferrer");
      cy.get("#case-dialog .case-close").click();
      cy.get('#project-grid .card-hit[data-project="magnatas"]').click();
      cy.get('#case-extra a').should("not.exist");
      expectNoContact();
    });
  });
}
