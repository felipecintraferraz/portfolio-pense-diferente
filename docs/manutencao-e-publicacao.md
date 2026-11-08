# Manutenção e publicação

Referência: commit `d506e55`, analisado em 5 de novembro de 2026. Este guia complementa os runbooks existentes de [Contato e operação](contato-e-operacao.md) e [Publicação e restauração](publicacao.md).

## Executar localmente

O frontend não precisa de instalação ou build. Para executar também o endpoint, use PHP >= 8.2 com sessão, mbstring, OpenSSL e PDO/SQLite:

```sh
php -S 127.0.0.1:8081 -t dist
```

Acesse `http://127.0.0.1:8081`. Python `http.server` ou abertura direta do HTML permitem inspecionar a parte visual, mas não processam PHP nem reproduzem o envio. As regras Apache/LiteSpeed de `.htaccess` também não são executadas pelo servidor PHP de desenvolvimento.

A dependência SMTP é instalada pelo Composer, a partir do lockfile:

```sh
composer install --working-dir=server --no-dev --prefer-dist
```

Esse comando cria `server/vendor/`, que não deve ser publicado como conteúdo estático. A configuração real também fica fora da raiz pública. Para desenvolvimento com o formulário, a variável `PD_PRIVATE_DIR` precisa apontar para uma pasta de teste com `contact-config.php`, `vendor/autoload.php` e permissão de escrita para `state/`. Ajuste `origin` para a origem local exata. Sem configuração, o GET retorna 503, o botão permanece desabilitado e o e-mail alternativo continua visível.

Disponibilize o conteúdo instalado em `server/vendor/` como `vendor/` dentro dessa pasta privada, por cópia ou link local. Depois de preparar a configuração de teste, inicialize o servidor com o caminho correspondente:

```sh
PD_PRIVATE_DIR=/caminho/privado-de-teste php -S 127.0.0.1:8081 -t dist
```

Para validar envio sem usar credenciais ou destinatários reais, prefira `tests/contact_integration.py`: a suíte prepara diretório privado temporário e SMTP TLS sintético. Não é necessário usar produção para testar alterações comuns do formulário.

## Onde alterar

| Mudança | Arquivos e conferências |
| --- | --- |
| Textos, serviços, navegação e metadados | `dist/index.html`; revisar âncoras, campos, JSON-LD e hash CSP |
| Aparência, responsividade e movimento | `dist/styles.css`; conferir foco, grades, diálogos e movimento reduzido |
| Projetos, estágio, detalhes e capturas | `dist/projetos.js`; revisar filtros, caminhos e evidência editorial |
| Filtros, galerias e interface de contato | `dist/site.js`; preservar contratos de HTML e API |
| Validação, limites e envio | `dist/api/contact-app.php`; revisar testes de integração e política de privacidade |
| Dependências SMTP | `server/composer.json` e lockfile; revisar implantação do vendor privado |
| Origem, SMTP e segredo HMAC | Configuração privada real; usar somente o exemplo versionado como referência |
| Roteamento, CSP e cache | `.htaccess` e `dist/.htaccess`; validar no servidor compatível |
| Política pública | `dist/privacidade.html`; manter coerência com o tratamento implementado |

`dist/` é a implementação mantida diretamente, não uma pasta descartável regenerada por build.

## Atualizar o catálogo

Consulte os campos em [Arquitetura](arquitetura.md). Ao adicionar ou alterar um projeto:

1. Mantenha `id` único e a posição deliberada no array; a ordem define os quatro cartões iniciais.
2. Use `category` ou `categories` coerentes com os filtros. Categorias sobrepostas são permitidas e fazem as contagens somarem mais que o catálogo.
3. Preencha objetivo, abordagem e, para particulares, estágio e limites. A existência de código ou serviço isolado não deve ser apresentada como homologação de todo o produto.
4. Nos públicos, revise `url`, domínio exibido, imagem e descrição. Nos particulares, preserve `private: true` e a ausência de URL de acesso.
5. Adicione imagens em `assets/` com proporções reais e descrição adequada. Para capas técnicas sem imagem, preencha `flow`.
6. Acrescente estilos `.visual-{id}` somente se a composição precisar de tratamento próprio.
7. Revise o fallback `<noscript>`, os botões de demonstração e a seção estática de automações, que não são inteiramente gerados pelo catálogo.
8. Atualize as expectativas de contagem e IDs em `scripts/browser-qa.cjs` quando mudar o conjunto de projetos.

O rótulo de expansão já usa `projectData.length`; a condição de visibilidade ainda merece ajuste se a lista passar a ter quatro ou menos itens. A ficha e o destaque estático de GarimpBot/Argos.base possuem referências duplicadas às capturas: confira os dois locais após substituir imagens.

A origem e as revisões usadas para os sistemas estão em [Diagnóstico e fontes](diagnostico-e-fontes.md). Os oito sites originais devem continuar com atribuição e material editorial conferidos; a análise local não valida automaticamente seu estado público ou a autorização de cada imagem.

## Atualizar serviços e formulário

Os valores de `data-interest` precisam corresponder às opções de `#interesse`. A allowlist do PHP deve acompanhar as opções comerciais. Se mudar campos, limites ou o texto do e-mail, revise os três pontos: HTML, JavaScript e backend, além de testes e privacidade.

O endereço institucional aparece explicitamente no HTML, na política, no backend e em configurações de identidade. `siteConfig.email`, `whatsapp` e `testimonials` são resíduos não consumidos pelo JavaScript atual; alterá-los não reconfigura o contato. Não existe mais o ramo de preparação local/cópia ou redirecionamento `wa.me` da versão inicial.

O GET de preparação verifica configuração e emite CSRF. O POST é JSON, usa UUID v4 e mantém o identificador em retentativas do mesmo conteúdo na página. Não substituir esse protocolo por submissão HTML comum sem rever a API. O contrato, códigos de erro e estados estão em [API de contato](api-contato.md).

No sucesso, o cliente limpa o formulário; em erros, mantém os campos. Resultados pendentes/incertos exigem conferência operacional, sem reenvio indiscriminado. O runbook de [Contato e operação](contato-e-operacao.md) descreve o estado privado e a confirmação na caixa institucional.

## Metadados, CSP e cache

A indexação está habilitada. Domínio canônico, Open Graph, JSON-LD, sitemap, robots e privacidade devem continuar consistentes entre si. Ao editar o conteúdo do script `application/ld+json`, recalcule seu SHA-256/base64 e atualize o hash literal em **ambas** as `.htaccess`; o hash deve cobrir exatamente o texto entre as tags do script.

CSS e JavaScript recebem cache de uma hora, imagens WebP/PNG de 30 dias e fontes WOFF2 de um ano nas regras atuais. Como os caminhos não têm hash de versão, planeje invalidação ou nomes versionados para recursos alterados. Recarregar o HTML não garante que o navegador substitua um asset ainda fresco no cache.

Os HTMLs usam `no-transform` para preservar o conteúdo diante das transformações de borda anteriormente identificadas. O contexto e a verificação registrada estão em [Publicação](publicacao.md). Mudanças nesses cabeçalhos devem ser verificadas na resposta pública e não apenas no arquivo local.

## Preparar e verificar uma publicação

A infraestrutura atual mantém o checkout em `public_html`, com a `.htaccess` raiz roteando a aplicação para `dist/`. Não substituir esse layout pelo envio isolado de arquivos sem considerar a integração Git existente e a localização privada do backend.

Antes de executar qualquer implantação, revise as mudanças, rode as verificações compatíveis com elas, confirme o diretório de destino e a disponibilidade dos backups. O script `scripts/deploy.sh` realiza alterações remotas reais; sua existência e relatos de autorização histórica não constituem uma solicitação de deploy nesta análise.

O fluxo implementado prepara backup/release, transfere aplicação e vendor, valida PHP e substitui a `.htaccess` por último. Há limites importantes: o vendor privado é atualizado diretamente, a aplicação é substituída por arquivo e arquivos retirados do Git não são apagados no destino. Consulte [Problemas potenciais](problemas-potenciais.md) antes de depender de rollback ou de remoção de endpoints.

Após uma publicação autorizada, verifique página, assets, canonical, redirecionamentos legados, bloqueio de metadados/diretórios, privacidade, JSON da API e os fluxos em navegador. Use o roteiro de [Validação](validacao.md). Um GET 200 da API não comprova envio SMTP; aceitação SMTP também não comprova leitura ou chegada à caixa de entrada.

Não altere os relatórios antigos para representar uma rodada nova. Registre ambiente, revisão do código, configuração e resultado efetivo, sem incluir credenciais ou conteúdo pessoal. Atualize esta documentação quando o catálogo, protocolo ou operação mudarem.
