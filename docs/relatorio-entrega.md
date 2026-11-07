# Relatório de entrega — Pense Diferente — 2026-11-05

O site foi atualizado e publicado em **https://pensediferente.tec.br/**. A pendência de SMTP foi resolvida em 2026-11-05: o formulário está ativo e o recebimento real na caixa institucional foi comprovado, inclusive sem duplicidade no reenvio. Todo o trabalho ocorreu no contexto principal, sem agentes auxiliares.

## Atualização posterior: tema preto e Turnstile

O arquivo dotenv fornecido foi integrado de forma privada ao Turnstile. O tema de todas as seções foi alterado para preto, conforme solicitação posterior, com contraste revisado. O formulário foi novamente testado com desafio real e recebimento comprovado na caixa institucional. Detalhes e evidências atuais: [turnstile-e-tema-preto.md](turnstile-e-tema-preto.md).

## 1. Alterações realizadas

Identidade visual aprovada preservada, navegação desktop à esquerda após a marca, CTA à direita, menu móvel, animações e rodapé com direitos reservados sem `Ltda.`. Capa continua priorizando sites para pequenos negócios. Os oito projetos web foram preservados, com comunicação setorial ampliada; Linave usa exatamente “Presença digital para médicos e profissionais da saúde.”

Portfólio com 14 fichas, cinco categorias e quatro cards iniciais. Uma seção própria destaca GarimpBot e Argos.base com explicações acessíveis e as quatro capturas WebP reais, ampliáveis. Cases particulares não exibem botões de visita nem links para grupos/repositórios e explicam resumidamente a ausência de acesso público.

Quatro frentes comerciais: presença digital, automações/integrações, sistemas/aplicações e IA aplicada, como serviços sob demanda. Depoimentos vazios removidos. E-mail institucional no contato e rodapé. SEO com canonical, Open Graph, imagem de compartilhamento, dados estruturados, sitemap, robots e indexação pública. Página de privacidade compatível com o fluxo implementado.

## 2. Projetos adicionados

| Projeto | O que demonstra | Estado apresentado |
| --- | --- | --- |
| GarimpBot | Curadoria Amazon BR, validação comercial, geração/avaliação de headlines, publicação WhatsApp/Evolution | Solução demonstrável |
| Argos.base | Coleta de indicadores, histórico, interpretação por IA, gráficos, PDFs periódicos e Telegram | Solução demonstrável |
| AdCombo Sales Bot | Pedidos, postbacks, estados, alertas e relatórios PNG no Telegram | Funcionalidades implementadas |
| IDEIABASE Data Gateway | Ingestão, normalização, persistência, origem, atualização e APIs de leitura autenticadas | Núcleo implementado e validado; expansão condicionada a gates |
| GATC Intelligence | Classificação, estatísticas, enriquecimento opcional e relatórios publicitários | Em validação progressiva; limites explícitos |
| Argos Platform | Núcleo existente e arquitetura de plataforma com interface, gateway e autenticação | Em desenvolvimento |

Sistemas Modulares foi avaliado e excluído porque o repositório está vazio. Nenhum resultado comercial ou implantação foi inventado. O GarimpBot atual gera **até três** candidatas, confirmado em código, embora o escopo inicial mencionasse cinco. Geração Terra/xhigh, edição Sol/high, nota consultiva, regras factuais/estruturais e fallback limitado foram descritos com precisão. Telegram administrativo é separado do WhatsApp editorial.

## 3. Arquivos modificados

A relação completa está abaixo. Os arquivos de evidência fazem parte da revisão; arquivos privados, backups, vendor e credenciais não entram no Git.

| Estado | Arquivo |
| --- | --- |
| Alterado | `.gitignore` |
| Novo | `.hostinger/site.json` |
| Novo | `.htaccess` |
| Alterado | `README.md` |
| Novo | `dist/.htaccess` |
| Novo | `dist/api/contact-app.php` |
| Novo | `dist/api/contato.php` |
| Novo | `dist/assets/argos-identidade.webp` |
| Novo | `dist/assets/argos-relatorio.webp` |
| Novo | `dist/assets/compartilhamento.png` |
| Novo | `dist/assets/garimpbot-fone.webp` |
| Novo | `dist/assets/garimpbot-relogio.webp` |
| Alterado | `dist/index.html` |
| Novo | `dist/privacidade.html` |
| Alterado | `dist/projetos.js` |
| Novo | `dist/robots.txt` |
| Alterado | `dist/site.js` |
| Novo | `dist/sitemap.xml` |
| Alterado | `dist/styles.css` |
| Novo | `docs/contato-e-operacao.md` |
| Novo | `docs/diagnostico-e-fontes.md` |
| Novo | `docs/publicacao.md` |
| Novo | `docs/relatorio-entrega.md` |
| Novo | `revisao/expansao/README.md` |
| Novo | `revisao/expansao/axe-local.json` |
| Novo | `revisao/expansao/axe-production.json` |
| Novo | `revisao/expansao/browser-local.json` |
| Novo | `revisao/expansao/browser-production.json` |
| Novo | `revisao/expansao/celular-argosbase-producao.png` |
| Novo | `revisao/expansao/celular-argosbase.png` |
| Novo | `revisao/expansao/celular-capa-producao.png` |
| Novo | `revisao/expansao/celular-capa.png` |
| Novo | `revisao/expansao/celular-formulario-producao.png` |
| Novo | `revisao/expansao/celular-formulario.png` |
| Novo | `revisao/expansao/celular-garimpbot-producao.png` |
| Novo | `revisao/expansao/celular-garimpbot.png` |
| Novo | `revisao/expansao/deploy.log` |
| Novo | `revisao/expansao/desktop-argosbase-producao.png` |
| Novo | `revisao/expansao/desktop-argosbase.png` |
| Novo | `revisao/expansao/desktop-automacoes.png` |
| Novo | `revisao/expansao/desktop-capa-producao.png` |
| Novo | `revisao/expansao/desktop-capa.png` |
| Novo | `revisao/expansao/desktop-garimpbot-producao.png` |
| Novo | `revisao/expansao/desktop-garimpbot.png` |
| Novo | `revisao/expansao/desktop-servicos-producao.png` |
| Novo | `revisao/expansao/desktop-servicos.png` |
| Novo | `revisao/expansao/layout-inicial.json` |
| Novo | `revisao/expansao/lighthouse-local.json` |
| Novo | `revisao/expansao/lighthouse-production.json` |
| Novo | `revisao/expansao/links.json` |
| Novo | `revisao/expansao/production-http.json` |
| Novo | `scripts/browser-qa.cjs` |
| Novo | `scripts/deploy.sh` |
| Novo | `server/composer.json` |
| Novo | `server/composer.lock` |
| Novo | `server/contact-config.example.php` |
| Novo | `tests/contact_integration.py` |

Arquivos adicionais da ativação: `revisao/expansao/formulario-producao.json`, `formulario-envio-real.png` e `formulario-habilitado-mobile.png`. A configuração SMTP privada não entra no repositório.

## 4. Formulário institucional

PHP 8.3 na Hostinger, PHPMailer 7.1.1 instalado fora de `public_html`, SMTP autenticado com TLS, remetente configurável e `Reply-To` do interessado. Destino fixo `contato@pensediferente.tec.br`. Validação de frontend/servidor, limites, prevenção de injeção de cabeçalhos, origem/CSRF, cookie seguro, honeypot, frequência, idempotência e tratamento de resultado incerto. Dados preenchidos são mantidos após falha recuperável.

Oito testes integrados passaram com endpoint real, PHP, PHPMailer, SQLite e SMTP autenticado local com STARTTLS. Cobriram sucesso, validação, origem, sessão, tamanho, antispam, falha de autenticação, retentativa, duplicidade e entrega incerta. Os testes não enviam e-mails externos.

**Estado real atualizado:** o domínio usa Purelymail e o formulário está ativo. A credencial fornecida pelo responsável foi validada por SMTP/TLS e instalada fora de `public_html`, com permissão 0600. Envio pelo formulário público retornou HTTP 200; a mensagem chegou ao INBOX de `contato@pensediferente.tec.br`, confirmada pelo Message-ID e referência no corpo. O reenvio foi reconhecido como duplicado, com uma única cópia recebida. E-mail inválido retornou 422. Não foram redefinidas senhas. Evidência: [formulario-producao.json](../revisao/expansao/formulario-producao.json).

## 5. Testes

- 43 verificações funcionais no navegador local e 43 no domínio publicado: projetos, categorias, fichas, galeria, foco, Escape, menu, seleção de serviço, formulário e metadados.
- Larguras 320, 375, 390, 768, 1024, 1440 e 1920 px, sem overflow horizontal da página ou fichas.
- Auditoria axe WCAG A/AA, incluindo 2.1 A e 2.2 AA: sem violações nas regras executadas.
- Lighthouse móvel em produção: **100 / 100 / 100 / 100**, respectivamente desempenho, acessibilidade, boas práticas e SEO. LCP 1,1 s, CLS 0, TBT 60 ms; métricas de laboratório, não de tráfego real.
- 26 verificações HTTP, 12 comparações públicas de hash, bloqueio de arquivos internos e resposta real do backend.
- Oito URLs externas verificadas; falha transitória do Clube dos Magnatas resolvida na repetição com HTTP 200.
- Sintaxe PHP e JavaScript, shell, `git diff --check` e auditoria Composer aprovados; nenhum aviso de vulnerabilidade para a dependência fixada.

Correções decorrentes dos testes: overflow de capas nos modais móveis, ciclo de teclado em ficha com um único controle, nomes acessíveis divergentes, convite de grupo visível na captura, comportamento de redirecionamento no LiteSpeed e injeção Cloudflare que causava erro CSP. O HTML público final corresponde à origem e não contém beacon injetado. Console final sem erros críticos; o contato agora retorna 200 quando disponível e confirma o envio real; 503 fica reservado às falhas de serviço/configuração.

## 6. Publicação

Acesso legítimo via Hostinger MCP e SSH, chave existente, porta 65002. Plano Business, PHP/SQLite/OpenSSL confirmados. Diretório `/home/u927825156/domains/pensediferente.tec.br/public_html`.

Backup privado integral local anterior às alterações, 57 arquivos, ZIP íntegro e manifesto SHA-256; backups adicionais no servidor fora da pasta pública. Releases preparadas e validadas antes de atualização com rsync sem exclusão. Troca do roteamento por rename. O GitHub principal recebeu o commit de implementação `8322c05`; a integração de auto-deploy existente foi preservada.

Publicação efetivamente verificada em **https://pensediferente.tec.br/**, HTTP 200, HTTPS, conteúdo novo, imagens, assets, navegação desktop/móvel e fichas. URLs HTML antigas redirecionam para a raiz. `.git`, `.htpasswd`, documentação, scripts e configurações permanecem bloqueados. Configuração/biblioteca do contato ficam fora da raiz pública. Detalhes de restauração: [publicacao.md](publicacao.md).

## 7. Pendências

Não há pendência para ativação, envio e recebimento do formulário. Credencial instalada, envio real, recebimento, validação, duplicidade, responsividade e permissões foram verificados. Os registros da primeira publicação que mostram 503 são históricos, anteriores à ativação.

Core Web Vitals de campo continuam dependendo de tráfego e observação posteriores; as métricas apresentadas são de laboratório. A nota histórica sobre cache do CSS legado não afeta as URLs usadas pela página nem o envio do contato.

## 8. Versão Git

Implementação inicial: `8322c05`. As correções da auditoria real e suas evidências são registradas em commit posterior enviado ao mesmo `main`. O hash final é informado na resposta de entrega e pode ser conferido com `git rev-parse HEAD` e `git ls-remote origin refs/heads/main`. O remoto Forgejo original foi preservado; GitHub foi acrescentado como `origin`.
