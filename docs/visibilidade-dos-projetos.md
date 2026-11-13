# Visibilidade editorial dos projetos

Todos os registros atuais de `site/projects.mjs` possuem `visible: true` ou `visible: false`. Uma entrada futura sem essa propriedade é visível por padrão. A única entrada inicialmente oculta nesta entrega é **Rota do Faturamento**, `id: "rota"`.

Para ocultar um projeto, altere apenas sua flag para `visible: false`. Para reativar, altere para `visible: true`, execute `npm run build` e publique a atualização quando a publicação for solicitada. `public/projetos.js` e a cópia em `dist/` são gerados; não os edite diretamente. Não é necessário recriar a ficha, recolocar conteúdo ou restaurar arquivos: endereço, imagens, textos, categoria e posição no cadastro permanecem preservados.

```js
// Oculto temporariamente:
id: "rota", visible: false, category: "vendas",

// Reativado:
id: "rota", visible: true, category: "vendas",
```

A política única é aplicada antes da paginação e dos filtros, e controla contagem, expansão, numeração visual, abertura de fichas e os destaques editoriais. Referências antigas a uma ficha oculta não abrem o modal. Se a visibilidade mudar enquanto a ficha estiver aberta, ela é fechada na atualização do catálogo. Catálogos ou categorias vazios exibem uma orientação; listas pequenas não oferecem uma expansão vazia.

Os destaques em `components/home-page.jsx` usam `data-project-feature="id-do-projeto"` e condicionam `hidden` à mesma lista de projetos visíveis usada pelos cards. Se todos os destaques forem ocultados, a seção também fica oculta. Essa decisão já integra o HTML exportado, antes da inicialização dos scripts progressivos.

Sem JavaScript, a home apresenta os quatro cards iniciais e links reais para os cases; `/projetos/` contém todos os projetos visíveis no HTML. Os modelos React e o manifesto usam o catálogo compartilhado, e a exportação remove cases que deixem de ser gerados. O controle é editorial, não uma restrição de acesso ao conteúdo do JavaScript: o cadastro permanece no projeto, conforme solicitado.

O site continua com 14 registros e 13 projetos visíveis, sendo três páginas de venda visíveis. GarimpBot e Argos.base seguem exibidos. A proteção Turnstile e a configuração SMTP não foram alteradas.

## Verificações registradas

- A rodada anterior registrou 16 verificações focadas em ocultação, reativação, ficha aberta, referências antigas, destaques, catálogo vazio, catálogo pequeno, projeto futuro sem flag, projeto futuro oculto, responsividade e navegação sem JavaScript.
- Regressão do restante do site, com contagens derivadas do catálogo visível em vez de exigir números fixos para cada futura alteração de flag.
- Nenhum e-mail externo é enviado por essas verificações. As mudanças temporárias de dados acontecem apenas em contextos isolados do navegador.
- Resultados locais e de produção em `revisao/visibilidade/`.

Os assets e o registro da Rota permanecem no repositório. As URLs dos scripts recebem versão para que a política nova seja aplicada mesmo em navegadores que tenham guardado o catálogo anterior no cache. Além disso, `projetos.js` usa `Cache-Control: no-store, max-age=0`, permitindo que futuras alterações de flag entrem em vigor após a publicação sem depender de uma limpeza manual de cache. A publicação mantém o processo de backup e preserva as configurações privadas do contato.
