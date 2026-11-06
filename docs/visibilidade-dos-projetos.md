# Visibilidade editorial dos projetos

Todos os registros atuais de `dist/projetos.js` possuem `visible: true` ou `visible: false`. Uma entrada futura sem essa propriedade é visível por padrão. A única entrada inicialmente oculta nesta entrega é **Rota do Faturamento**, `id: "rota"`.

Para ocultar um projeto, altere apenas sua flag para `visible: false`. Para reativar, altere para `visible: true` e publique a atualização. Não é necessário recriar a ficha, recolocar conteúdo ou restaurar arquivos: endereço, imagens, textos, categoria e posição no cadastro permanecem preservados.

```js
// Oculto temporariamente:
id: "rota", visible: false, category: "vendas",

// Reativado:
id: "rota", visible: true, category: "vendas",
```

A política única é aplicada antes da paginação e dos filtros, e controla contagem, expansão, numeração visual, abertura de fichas e os destaques editoriais. Referências antigas a uma ficha oculta não abrem o modal. Se a visibilidade mudar enquanto a ficha estiver aberta, ela é fechada na atualização do catálogo. Catálogos ou categorias vazios exibem uma orientação; listas pequenas não oferecem uma expansão vazia.

Destaques HTML usam `data-project-feature="id-do-projeto"` e `hidden`, permitindo a mesma flag controlar o artigo inteiro. Se todos os destaques forem ocultados, sua seção e o item correspondente da navegação também são ocultados. O conteúdo começa oculto até a aplicação resolver a visibilidade, evitando exposição breve durante o carregamento.

A alternativa sem JavaScript oferece o contato institucional em vez de manter uma lista estática paralela que poderia divulgar um projeto oculto. O controle é editorial, não uma restrição de acesso ao conteúdo do JavaScript: o cadastro permanece no projeto, conforme solicitado.

O site continua com 14 registros e 13 projetos visíveis, sendo três páginas de venda visíveis. GarimpBot e Argos.base seguem exibidos. A proteção Turnstile e a configuração SMTP não foram alteradas.

## Validação

- 16 verificações focadas em ocultação, reativação, ficha aberta, referências antigas, destaques, catálogo vazio, catálogo pequeno, projeto futuro sem flag, projeto futuro oculto, responsividade e navegação sem JavaScript.
- Regressão do restante do site, com contagens derivadas do catálogo visível em vez de exigir números fixos para cada futura alteração de flag.
- Nenhum e-mail externo é enviado por essas verificações. As mudanças temporárias de dados acontecem apenas em contextos isolados do navegador.
- Resultados locais e de produção em `revisao/visibilidade/`.

Os assets e o registro da Rota permanecem no repositório. As URLs dos scripts recebem versão para que a política nova seja aplicada mesmo em navegadores que tenham guardado o catálogo anterior no cache. Além disso, `projetos.js` usa `Cache-Control: no-store, max-age=0`, permitindo que futuras alterações de flag entrem em vigor após a publicação sem depender de uma limpeza manual de cache. A publicação mantém o processo de backup e preserva as configurações privadas do contato.
