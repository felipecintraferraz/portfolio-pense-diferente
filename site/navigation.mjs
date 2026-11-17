// Brand, navigation and footer copy. Keep layout and interaction in components/.
export const navigationContent = {
  brand: {
    title: 'Pense Diferente, início',
    image: '/assets/marca.svg',
    imageAlt: '',
    name: 'Pense',
    lightName: 'Diferente',
    punctuation: '.',
  },
  homeHref: '/',
  topHref: '#topo',
  skipLink: { href: '#conteudo', label: 'Ir para o conteúdo' },
  menu: { label: 'Principal' },
  contactAction: 'Falar sobre meu projeto',
  primaryLinks: [
    { href: '/projetos/', label: 'Projetos' },
    { href: '/servicos/', label: 'O que fazemos' },
    { href: '/#contato', label: 'Vamos conversar' },
  ],
  footer: {
    location: 'Pense Diferente · Juiz de Fora, MG',
    contactAction: 'Conte o que você precisa resolver',
    links: [
      { href: '/guias/', label: 'Guias' },
      { href: '/privacidade.html', label: 'Política de privacidade' },
      { href: '/privacidade.html', label: 'Preferências de cookies', opensPrivacy: true },
    ],
    separator: ' · ',
    copyright: '© 2026 Pense Diferente. Todos os direitos reservados.',
  },
};
