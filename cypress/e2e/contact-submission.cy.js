const contactCopy = Cypress.expose('contactCopy');
const csrfToken = 'csrf-submission-test';

function visitContact() {
  cy.visit('/#contato');
  cy.window().its('pdPrivacy').should('exist');
  cy.get('#privacy-dialog').then(($dialog) => {
    if ($dialog.prop('open')) cy.get('[data-privacy-reject]').click();
  });
  cy.window().its('pdContact').should('exist');
  cy.get('#contato').scrollIntoView();
}

function fillContact() {
  cy.get('#nome').type(' Pessoa teste ');
  cy.get('#email').type('pessoa@example.invalid');
  cy.get('#telefone').type('+55 32 99999-0000');
  cy.get('#interesse').select(contactCopy.form.interest.options[0].value);
  cy.get('#mensagem').type('Quero entender as possibilidades para meu negócio.');
}

describe('Envio do formulário com respostas sintéticas', () => {
  beforeEach(() => {
    cy.viewport(1280, 900);
    cy.intercept({ url: /^https?:\/\//, middleware: true }, (request) => {
      if (!['127.0.0.1', 'localhost'].includes(new URL(request.url).hostname)) request.reply({ statusCode: 503, body: '' });
    });
    cy.intercept('GET', '**/api/contato.php', {
      statusCode: 200,
      body: { ok: true, token: csrfToken, turnstile: { enabled: false } },
    }).as('prepareContact');
    cy.intercept('POST', '**/api/metricas.php', { statusCode: 202, body: { ok: true } });
  });

  it('mantém o UUID no retry, preserva o rascunho em 503 e limpa apenas após sucesso', () => {
    let attempts = 0;
    let originalRequestId;
    cy.intercept('POST', '**/api/contato.php', (request) => {
      attempts += 1;
      request.reply(attempts < 3
        ? { statusCode: 503, body: { ok: false, message: 'Falha sintética para testar a nova tentativa.' } }
        : { statusCode: 200, body: { ok: true, message: 'Solicitação sintética aceita.' } });
    }).as('contactSubmission');
    visitContact();
    cy.wait('@prepareContact');
    fillContact();
    cy.get('#brief-submit').should('be.enabled').click();
    cy.wait('@contactSubmission').then(({ request }) => {
      expect(request.headers['content-type']).to.include('application/json');
      expect(request.headers['x-csrf-token']).to.equal(csrfToken);
      originalRequestId = request.headers['x-request-id'];
      expect(originalRequestId).to.match(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
      expect(request.body).to.deep.equal({
        nome: 'Pessoa teste',
        email: 'pessoa@example.invalid',
        telefone: '+55 32 99999-0000',
        interesse: contactCopy.form.interest.options[0].value,
        mensagem: 'Quero entender as possibilidades para meu negócio.',
        website: '',
      });
    });
    cy.get('#brief-status').should('have.attr', 'data-state', 'error');
    cy.get('#nome').should('have.value', ' Pessoa teste ');
    cy.get('#mensagem').should('have.value', 'Quero entender as possibilidades para meu negócio.');
    cy.get('#brief-submit').should('be.enabled').click();
    cy.wait('@contactSubmission').then(({ request }) => {
      expect(request.headers['x-csrf-token']).to.equal(csrfToken);
      expect(request.headers['x-request-id']).to.equal(originalRequestId);
    });
    cy.get('#brief-status').should('have.attr', 'data-state', 'error');
    cy.get('#email').should('have.value', 'pessoa@example.invalid');
    cy.get('#mensagem').clear().type('Agora quero incluir uma necessidade diferente no projeto.');
    cy.get('#brief-submit').should('be.enabled').click();
    cy.wait('@contactSubmission').then(({ request }) => {
      expect(request.headers['x-request-id']).not.to.equal(originalRequestId);
      expect(request.body.mensagem).to.equal('Agora quero incluir uma necessidade diferente no projeto.');
    });
    cy.get('#brief-status').should('have.attr', 'data-state', 'success')
      .and('have.text', 'Solicitação sintética aceita.');
    for (const id of ['nome', 'email', 'telefone', 'interesse', 'mensagem']) cy.get(`#${id}`).should('have.value', '');
    cy.get('@contactSubmission.all').should('have.length', 3);
  });

  it('mantém o envio bloqueado quando a preparação falha', () => {
    cy.intercept('GET', '**/api/contato.php', { statusCode: 503, body: { ok: false } }).as('unavailableContact');
    cy.intercept('POST', '**/api/contato.php', { statusCode: 200, body: { ok: true } }).as('contactSubmission');
    visitContact();
    cy.wait('@unavailableContact');
    fillContact();
    cy.get('#brief-submit').should('be.disabled');
    cy.get('#security-retry').should('be.visible').and('have.text', contactCopy.form.security.retry);
    cy.get('#brief-form').trigger('submit');
    cy.get('@contactSubmission.all').should('have.length', 0);
    cy.get('#nome').should('have.value', ' Pessoa teste ');
    cy.get('#mensagem').should('have.value', 'Quero entender as possibilidades para meu negócio.');
  });
});
