# Manutenção e publicação

Atualizado em 13 de novembro de 2026 para Next.js 16 + React 19 com exportação estática. Este guia complementa os runbooks existentes de [Contato e operação](contato-e-operacao.md) e [Publicação e restauração](publicacao.md).

## Executar localmente

Use Node.js 22 ou superior e PHP >= 8.2 com sessão, mbstring, OpenSSL e PDO/SQLite:

```sh
npm ci
npm run dev
```

Acesse `http://localhost:3000`. O comando inicia o Next e o PHP em `127.0.0.1:8082`, com raiz em `server/`; o Next encaminha `/api/` para o PHP. Para usar outro backend, defina `PD_PHP_ORIGIN`. A API fica fora de `public/` para que o Next não a exponha como arquivo estático.

Para testar a exportação usada na hospedagem:

```sh
npm run build
npm run preview
```

Acesse `http://127.0.0.1:8081`. `npm start` executa a mesma prévia PHP. Não use `next start`, pois `output: 'export'` gera páginas estáticas. O servidor PHP local não reproduz as regras Apache/LiteSpeed de `.htaccess`.
A dependência SMTP é instalada pelo Composer, a partir do lockfile:

```sh
composer install --working-dir=server --no-dev --prefer-dist
```

Esse comando cria `server/vendor/`, que não deve ser publicado como conteúdo estático. A configuração real também fica fora da raiz pública. Para desenvolvimento com o formulário, a variável `PD_PRIVATE_DIR` precisa apontar para uma pasta de teste com `contact-config.php`, `vendor/autoload.php` e permissão de escrita para `state/`. Ajuste `origin` para a origem local exata. Sem configuração, o GET retorna 503, o botão permanece desabilitado e o e-mail alternativo continua visível.

Disponibilize o conteúdo instalado em `server/vendor/` como `vendor/` dentro dessa pasta privada, por cópia ou link local. Depois de preparar a configuração de teste, inicialize o servidor com o caminho correspondente:

```sh
PD_PRIVATE_DIR=/caminho/privado-de-teste npm run dev
```

Para validar envio sem usar credenciais ou destinatários reais, prefira `tests/contact_integration.py`: a suíte prepara diretório privado temporário e SMTP TLS sintético. Não é necessário usar produção para testar alterações comuns do formulário.

## Onde alterar

| Mudança | Arquivos e conferências |
| --- | --- |
| Rotas e metadados | `app/` e `lib/`; revisar canonical, dados estruturados e geração por slug |
| Home, navegação e modelos de páginas | `components/`; preservar classes, IDs, âncoras e contratos dos scripts |
| Serviços, guias e notas dos cases | `site/services.mjs`, `site/articles.mjs` e `site/case-notes.mjs`; preservar datas editoriais e relações entre páginas |
| Hero, introduções e cards da home | `site/home.mjs` e `site/capabilities.mjs` |
| Textos do formulário e mensagens de envio | `site/contact.mjs`; preservar valores de interesse aceitos pelo backend |
| Navegação, legendas e rótulos compartilhados | `site/navigation.mjs` e `site/interface.mjs` |
| Metadados, idioma e mídia | `site/pages.mjs`, `site/settings.mjs` e `site/media.mjs` |
| Aparência, responsividade e movimento | `public/styles.css`; conferir foco, grades, diálogos e movimento reduzido |
| Projetos, visibilidade, estágio e capturas | `site/projects.mjs` e `public/assets/`; revisar filtros e evidência editorial |
| Filtros, galerias e interface de contato | `public/site.js`, `public/internal.js`, `public/contact.js` e runtime cliente; preservar ordem e inicialização após hidratação |
| Validação, limites e envio | `server/api/`; revisar testes de integração e política de privacidade |
| Dependências SMTP | `server/composer.json` e lockfile; revisar implantação do vendor privado |
| Origem, SMTP e segredo HMAC | Configuração privada real; usar somente o exemplo versionado como referência |
| Exportação, roteamento, CSP e cache | `scripts/export-site.mjs`; regenerar e validar no servidor compatível |
| Textos de privacidade | `site/privacy.mjs`; a estrutura permanece em `components/privacy-page.jsx` e `components/privacy-dialog.jsx` |

`dist/` e `out/` são saídas geradas. `public/projetos.js`, `public/interface-content.js`, `site/.cache/`, `site/generated.json`, `.htaccess` e `404.html` também são gerados; não faça correções diretamente nesses arquivos. `scripts/build-site.mjs` coordena a build Next e a preparação da publicação, sem templates HTML. A fonte padrão fica nos módulos de `site/`. `PD_CONTENT_FILE` ou `PD_CONTENT_URL` permite substituir dados por JSON externo durante a preparação, sem alterar componentes. O [mapa de conteúdo e exemplos](../README.md#onde-editar-o-conteúdo) descreve o formato e a atualização.

## Atualizar o catálogo

Consulte os campos em [Arquitetura](arquitetura.md). Ao adicionar ou alterar um projeto:

1. Edite `site/projects.mjs` e mantenha `id` único e a posição deliberada no array; a ordem define os quatro cartões iniciais.
2. Use `category` ou `categories` coerentes com os filtros. Categorias sobrepostas são permitidas e fazem as contagens somarem mais que o catálogo.
3. Preencha objetivo, abordagem e, para particulares, estágio e limites. A existência de código ou serviço isolado não deve ser apresentada como homologação de todo o produto.
4. Nos públicos, revise `url`, domínio exibido, imagem e descrição. Nos particulares, preserve `private: true` e a ausência de URL de acesso.
5. Adicione imagens em `public/assets/` com proporções reais e descrição adequada. Para capas técnicas sem imagem, preencha `flow`.
6. Acrescente estilos `.visual-{id}` somente se a composição precisar de tratamento próprio.
7. Revise os botões de demonstração e os componentes de automações em `components/home-page.jsx`, que contêm texto editorial próprio. As páginas e links dos projetos visíveis também devem funcionar sem JavaScript.
8. Revise os testes afetados e execute `npm run build`. A suíte Cypress lê os projetos visíveis do catálogo gerado.

A flag `visible: false` oculta o projeto nos cards, filtros, contadores, destaques e geração do case. Ausente ou `true`, mantém o projeto visível. Essa é uma decisão editorial, não uma restrição de acesso aos dados enviados ao navegador. A ficha e os destaques de GarimpBot/Argos.base possuem referências às capturas: confira os componentes e o catálogo após substituir imagens.

A origem e as revisões usadas para os sistemas estão em [Diagnóstico e fontes](diagnostico-e-fontes.md). Os oito sites originais devem continuar com atribuição e material editorial conferidos; a análise local não valida automaticamente seu estado público ou a autorização de cada imagem.

## Atualizar serviços e formulário

Os valores de `data-interest` precisam corresponder às opções de `#interesse`. A allowlist do PHP deve acompanhar as opções comerciais. Se mudar campos, limites ou o texto do e-mail, revise os três pontos: JSX, JavaScript progressivo e backend, além de testes e privacidade.

A fonte de conteúdo valida as opções contra `lib/contact-contract.mjs` e rejeita assuntos inválidos em CTAs antes da publicação. Rótulos e mensagens ficam em `site/contact.mjs`; o endpoint e as regras de envio permanecem na estrutura. `npm run test:contact-client` cobre preparação, payload, retentativas e segurança do controlador sem rede externa. `python3 tests/contact_integration.py` verifica PHP e SMTP com dados sintéticos, usando PHP com PDO/SQLite, mbstring e OpenSSL e a dependência de `server/composer.lock`.

O endereço institucional aparece nos componentes, na política e no backend. Alterar o catálogo não reconfigura o destinatário SMTP. Não existe o ramo de preparação local/cópia ou redirecionamento `wa.me` da versão inicial.

O GET de preparação verifica configuração e emite CSRF. O POST é JSON, usa UUID v4 e mantém o identificador em retentativas do mesmo conteúdo na página. Não substituir esse protocolo por submissão HTML comum sem rever a API. O contrato, códigos de erro e estados estão em [API de contato](api-contato.md).

No sucesso, o cliente limpa o formulário; em erros, mantém os campos. Resultados pendentes/incertos exigem conferência operacional, sem reenvio indiscriminado. O runbook de [Contato e operação](contato-e-operacao.md) descreve o estado privado e a confirmação na caixa institucional.

## Metadados, CSP e cache

A indexação está habilitada. Domínio canônico, Open Graph, JSON-LD, sitemap, robots e privacidade devem continuar consistentes entre si. A build gera os dados estruturados e recalcula automaticamente os hashes CSP dos scripts inline exportados, incluindo os scripts do Next, em **ambas** as `.htaccess`. Regenere com `npm run build` após alterações; não edite os hashes manualmente.

Os bundles do Next usam caminhos próprios em `/_next/`, que precisam ser enviados junto com os HTMLs. Os assets e scripts progressivos mantêm as regras de cache geradas; ao substituir imagens ou outros arquivos com nome estável, considere a invalidação do cache. Recarregar o HTML não garante que o navegador substitua um asset ainda fresco.

Os HTMLs usam `no-transform` para preservar o conteúdo diante das transformações de borda anteriormente identificadas. O contexto e a verificação registrada estão em [Publicação](publicacao.md). Mudanças nesses cabeçalhos devem ser verificadas na resposta pública e não apenas no arquivo local.

## Preparar e verificar uma publicação

A infraestrutura atual mantém o checkout em `public_html`, com a `.htaccess` raiz roteando a aplicação para `dist/`. Não substituir esse layout pelo envio isolado de arquivos sem considerar a integração Git existente e a localização privada do backend.

Prepare e verifique a saída local antes de uma publicação:

```sh
npm run build
npm run test:seo
npm run test:privacy
# Mantenha em outro terminal:
npm run preview
# Execute com a prévia ativa:
npm run test:e2e
```

Os testes de contato e Turnstile continuam disponíveis em `python3 tests/contact_integration.py` e `php tests/turnstile.php`; usam configuração sintética conforme o runbook. A build exporta as páginas do Next para `out/`, prepara `dist/` com PHP, regras e manifesto e preserva as URLs existentes, inclusive `/privacidade.html`.

A migração foi preparada localmente, sem executar deploy remoto. Para uma publicação solicitada, revise as mudanças, confirme o diretório de destino e a disponibilidade dos backups. O script `scripts/deploy.sh` realiza alterações remotas reais; relatos de autorização histórica não constituem uma solicitação nova.

O fluxo implementado prepara backup/release, transfere aplicação e vendor, valida PHP e substitui a `.htaccess` por último. Há limites importantes: o vendor privado é atualizado diretamente, a aplicação é substituída por arquivo e arquivos retirados do Git não são apagados no destino. Consulte [Problemas potenciais](problemas-potenciais.md) antes de depender de rollback ou de remoção de endpoints.

Após uma publicação autorizada, verifique página, assets, canonical, redirecionamentos legados, bloqueio de metadados/diretórios, privacidade, JSON da API e os fluxos em navegador. Use o roteiro de [Validação](validacao.md). Um GET 200 da API não comprova envio SMTP; aceitação SMTP também não comprova leitura ou chegada à caixa de entrada.

Não altere os relatórios antigos para representar uma rodada nova. Registre ambiente, revisão do código, configuração e resultado efetivo, sem incluir credenciais ou conteúdo pessoal. Atualize esta documentação quando o catálogo, protocolo ou operação mudarem.
