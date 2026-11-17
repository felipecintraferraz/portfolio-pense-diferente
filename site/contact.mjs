// Contact copy is editable; form field names and API requirements live in the components.
export const contactContent = {
  email: 'contato@pensediferente.tec.br',
  section: {
    label: 'CONTATO',
    headingLines: ['O que você', 'quer tirar', 'do papel'],
    headingPunctuation: '?',
    description: 'Conte o que seu negócio faz e o que você quer resolver. Vamos analisar sua solicitação e conversar sobre suas necessidades, sem compromisso. Quando houver informações suficientes, podemos definir o escopo e preparar uma proposta.',
    note: 'Atendimento remoto em todo o Brasil',
  },
  form: {
    title: 'Conte sobre seu projeto',
    intro: 'Não precisa chegar com uma solução pronta. Conte o que acontece hoje e o que gostaria de melhorar.',
    fields: {
      nome: { label: 'Seu nome', placeholder: 'Como podemos chamar você?' },
      email: { label: 'E-mail', placeholder: 'voce@exemplo.com.br' },
      telefone: { label: 'Telefone / WhatsApp', placeholder: 'DDD + número' },
      interesse: { label: 'O que você procura?' },
      mensagem: { label: 'O que você quer resolver?', placeholder: 'Conte sobre seu negócio e o que precisa construir ou melhorar.' },
    },
    interest: {
      placeholder: 'Selecione uma opção',
      options: [
        { value: 'Site profissional', label: 'Site profissional' },
        { value: 'Página de venda', label: 'Página de venda' },
        { value: 'Perfil da Empresa no Google', label: 'Perfil da Empresa no Google' },
        { value: 'Sistema ou plataforma', label: 'Sistema ou plataforma' },
        { value: 'Automação ou integração', label: 'Automação ou integração' },
        { value: 'Inteligência artificial aplicada', label: 'Inteligência artificial aplicada' },
        { value: 'Quero ajuda para definir', label: 'Quero ajuda para definir' },
      ],
    },
    optionalLabel: '(opcional)',
    honeyLabel: 'Deixe este campo vazio',
    security: { label: 'Verificação de segurança', retry: 'Tentar verificação novamente' },
    privacy: {
      description: 'Usaremos seus dados para responder à solicitação.',
      link: { href: '/privacidade.html', label: 'Leia a política de privacidade.' },
    },
    submitLabel: 'Enviar solicitação',
    fallback: { prefix: 'Se preferir, escreva diretamente para', label: 'nosso e-mail', suffix: '.' },
    noScript: { prefix: 'Para usar o formulário, ative o JavaScript ou envie seu projeto para', suffix: '.' },
  },
  messages: {
    submit: {
      sending: 'Enviando…',
      processing: 'Processando sua solicitação…',
      ready: 'Sua solicitação será enviada ao e-mail institucional. Você verá a confirmação após a aceitação pelo serviço de e-mail.',
      unavailable: 'O envio pelo formulário está temporariamente indisponível. Fale conosco pelo e-mail exibido ao lado; seus dados continuam disponíveis.',
      failure: 'Não foi possível enviar agora. Tente novamente ou use nosso e-mail.',
      timeout: 'O serviço demorou a responder. Seus dados foram mantidos. Tente novamente; a mesma solicitação não será enviada duas vezes.',
      connection: 'Não foi possível conectar. Seus dados foram mantidos; tente novamente ou use nosso e-mail.',
    },
    validation: {
      minimum: 'Informe seu nome e descreva o projeto com pelo menos 10 caracteres.',
      phone: 'Informe um telefone válido ou deixe o campo vazio.',
    },
    security: {
      preparing: 'Preparando a verificação de segurança…',
      complete: 'Verificação concluída. Você pode enviar sua solicitação.',
      expired: 'A verificação expirou. Conclua novamente para enviar.',
      failure: 'Não foi possível verificar agora. Tente novamente ou use nosso e-mail.',
      timeout: 'A verificação demorou. Tente novamente; seus dados continuam preenchidos.',
      unavailable: 'A verificação não carregou. Tente novamente ou escreva para nosso e-mail.',
      retryPreparation: 'Você pode tentar carregar o formulário novamente.',
      required: 'Conclua a verificação de segurança antes de enviar.',
      renewing: 'Preparando uma nova verificação…',
      retry: 'Tente a verificação novamente antes de reenviar.',
    },
  },
};

export default contactContent;
