const cases = [
  ["linave", "Conversar sobre meu site", "Site profissional"],
  ["autokar", "Conversar sobre meu site", "Site profissional"],
  ["nagomi", "Conversar sobre minha operação", "Sistema ou plataforma"],
  ["dpv", "Conversar sobre minha landing page", "Página de venda"],
  ["magnatas", "Conversar sobre minha plataforma", "Sistema ou plataforma"],
  ["nautubone", "Conversar sobre minha página", "Página de venda"],
  ["varixly", "Conversar sobre minha página", "Página de venda"],
  ["garimpbot", "Conversar sobre automação", "Automação ou integração"],
  ["argosbase", "Conversar sobre análise de dados", "Inteligência artificial aplicada"],
  ["adcombo", "Conversar sobre minha operação", "Automação ou integração"],
  ["ideiabase", "Conversar sobre integração de dados", "Sistema ou plataforma"],
  ["gatc", "Conversar sobre análise de dados", "Inteligência artificial aplicada"],
  ["argosplatform", "Conversar sobre minha plataforma", "Sistema ou plataforma"],
];

for (const viewport of [{name: "desktop", width: 1440, height: 1000}, {name: "celular", width: 390, height: 844}]) {
  describe(`Contato pelas fichas — ${viewport.name}`, () => {
    beforeEach(() => {
      cy.viewport(viewport.width, viewport.height);
      cy.intercept("GET", "**/api/contato.php", {statusCode: 503, body: {ok: false}});
      cy.visit("/");
      cy.get("[data-privacy-reject]").click();
      cy.get("#show-more").then(($button) => { if (!$button.prop("hidden")) cy.wrap($button).click(); });
    });
    for (const [id, label, interest] of cases) {
      it(`abre contato a partir de ${id} e mantém o formulário utilizável`, () => {
        cy.get(`#project-grid .card-hit[data-project="${id}"]`).click();
        cy.get("#case-closing").should("not.be.empty");
        cy.get("#case-contact").should("have.text", label).click();
        cy.get("#case-dialog").should("not.have.prop", "open", true);
        cy.location("hash").should("eq", "#contato");
        cy.get("#interesse").should("have.value", interest);
        cy.get("#nome").should("be.focused").type("Pessoa teste");
        cy.get("#mensagem").type("Quero conversar sobre um projeto.");
        cy.get("#nome").should("have.value", "Pessoa teste");
      });
    }
    it("apresenta o Código DPV como uma landing page de vendas", () => {
      cy.get('#project-grid .card-hit[data-project="dpv"]').click();
      cy.get("#case-intro").should("contain.text", "landing page de vendas");
      cy.get("#case-objective").should("contain.text", "livro de Leonardo Santos");
      cy.get("#case-approach").should("contain.text", "dúvidas finais");
      cy.get("#case-extra").should("contain.text", "Uma página com propósito");
      cy.get("#case-closing").should("contain.text", "sua landing page");
    });
    it("apresenta o e-commerce e o preparo das mídias da Nagomi sem imagens administrativas provisórias", () => {
      cy.get('#project-grid .card-hit[data-project="nagomi"]').click();
      cy.get("#case-objective").should("contain.text", "solução completa de e-commerce");
      cy.get("#case-approach").should("contain.text", "mídias enviadas pelo cliente")
        .and("contain.text", "formato adequado para a produção das canecas");
      cy.get("#case-extra img").should("not.exist");
    });
    it("apresenta o CMS, a agenda em desenvolvimento e a página de links de Linave", () => {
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
    });
    it("permite voltar ao portfólio, fechar uma ficha e acessar contato novamente", () => {
      const trigger = '#project-grid .card-hit[data-project="linave"]';
      cy.get(trigger).click();
      cy.get("#case-contact").click();
      cy.get("#nome").type("Pessoa teste");
      cy.get(trigger).click();
      cy.get("#case-dialog .case-close").click();
      cy.get(trigger).should("be.focused");
      cy.get(trigger).click();
      cy.get("#case-contact").click();
      cy.get("#nome").should("be.focused").and("have.value", "Pessoa teste");
      cy.get("#interesse").should("have.value", "Site profissional");
    });
    it("atualiza a chamada ao trocar de projeto", () => {
      cy.get('#project-grid .card-hit[data-project="linave"]').click();
      cy.get("#case-contact").should("have.text", "Conversar sobre meu site");
      cy.get("#case-dialog .case-close").click();
      cy.get('#project-grid .card-hit[data-project="magnatas"]').click();
      cy.get("#case-contact").should("have.text", "Conversar sobre minha plataforma");
    });
    it("mantém o quarto atalho de necessidade com contato direto e interesse pré-selecionado", () => {
      cy.get('.needs-grid a').should('have.length', 4).eq(3)
        .should('have.attr', 'href', '#contato')
        .and('have.attr', 'data-interest', 'Quero ajuda para definir').click();
      cy.location('hash').should('eq', '#contato');
      cy.get('#interesse').should('have.value', 'Quero ajuda para definir');
      cy.get('.form-intro').should('contain.text', 'Não precisa chegar com uma solução pronta');
    });
  });
}
