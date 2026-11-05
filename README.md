# Pense Diferente · site institucional

**Formulário ativo em produção:** envio SMTP e recebimento em `contato@pensediferente.tec.br` confirmados em 2026-11-05, com teste de duplicidade aprovado. Evidência: [formulario-producao.json](revisao/expansao/formulario-producao.json).

HTML, CSS, JavaScript e um endpoint PHP com SMTP autenticado. A identidade aprovada foi preservada: Manrope/Space Grotesk locais, papel e verde-lima, capa animada, navegação desktop após a marca à esquerda, CTA à direita e menu móvel. Não existe build do frontend.

## Desenvolvimento

```sh
php -S 127.0.0.1:8081 -t dist
```

Acesse `http://127.0.0.1:8081`. Python `http.server` também serve a parte visual, mas não executa o formulário. Sem configuração SMTP, o envio fica desabilitado com uma explicação e o e-mail institucional continua disponível.

| Arquivo | Papel |
| --- | --- |
| `dist/index.html` | Página institucional, demonstrações de IA, serviços, contato e dialogs |
| `dist/styles.css` | Design system aprovado, capas, evidências e responsividade |
| `dist/projetos.js` | Oito projetos web e seis sistemas, estágio, capacidades e limites |
| `dist/site.js` | Filtros, fichas, galerias, menu e envio assíncrono do formulário |
| `dist/api/contato.php`, `contact-app.php` | Validação, sessão/CSRF, antispam, idempotência e PHPMailer |
| `server/composer.json`, `composer.lock` | Dependência SMTP fixa; vendor instalado fora da pasta pública |
| `server/contact-config.example.php` | Exemplo sem segredos, para configurar somente fora da raiz pública |
| `.htaccess` | Roteamento na raiz da implantação Git existente, HTTPS e proteção de metadados |
| `dist/.htaccess` | Configuração para eventual publicação direta do conteúdo de dist |
| `dist/privacidade.html`, `robots.txt`, `sitemap.xml` | Privacidade, indexação e URLs canônicas |
| `scripts/`, `tests/` | Deploy e testes repetíveis, sem dependências de navegador no frontend |

## Conteúdo e maturidade

Os oito projetos web permanecem. Linave apresenta a competência em saúde de forma ampla, mantendo a descrição factual da especialidade na ficha. Filtros incluem sites, páginas de venda, plataformas/sistemas, automações e IA. O portfólio começa com quatro sites e permite abrir os 14 projetos.

GarimpBot e Argos.base possuem demonstrações próprias e as quatro capturas reais fornecidas pelo proprietário. As imagens podem ser ampliadas, inclusive dentro das fichas. Não há links para os sistemas ou canais particulares: a ausência de acesso público é explicada na página e nas fichas.

- **Demonstráveis:** GarimpBot, Argos.base.
- **Funcionalidades implementadas:** AdCombo Sales Bot.
- **Núcleo implementado e validado:** IDEIABASE Data Gateway; expansão de fontes condicionada a gates.
- **Em validação progressiva:** GATC Intelligence; amostras reais validadas, teto e etapas opcionais com limites explícitos.
- **Em desenvolvimento:** Argos Platform; núcleo existente separado da evolução multiusuário.
- Sistemas Modulares não aparece porque o repositório está vazio.

A geração atual do GarimpBot permite **até três** candidatas, confirmadas no código vigente, em vez das cinco mencionadas no escopo inicial. GPT-5.6 Terra/xhigh gera e GPT-5.6 Sol/high edita e avalia. Fatos e estrutura são obrigatórios; a pontuação editorial é consultiva e o fallback tem condições restritas. Detalhes e versões de origem: [docs/diagnostico-e-fontes.md](docs/diagnostico-e-fontes.md).

Não há estatísticas de faturamento, conversão, depoimentos fictícios, número de WhatsApp inventado nem razão social presumida. O rodapé usa “© 2026 Pense Diferente. Todos os direitos reservados.”

## Formulário

Nome, e-mail, telefone opcional, serviço e descrição. `GET /api/contato.php` inicia uma sessão protegida e fornece token CSRF somente quando o SMTP está configurado. `POST` valida JSON, origem, campos e identificador; envia por SMTP com TLS, remetente autorizado e `Reply-To` do interessado. O destino é fixo: `contato@pensediferente.tec.br`.

PHPMailer 7.1.1 é instalado pelo Composer. Credenciais, biblioteca e SQLite de proteção ficam em `DOMAIN_ROOT/.private/`, fora de `public_html`. O site não armazena texto de mensagens no banco. Limites: cinco tentativas/IP/hora e 60 globais/hora; honeypot; verificação de tempo; limite de corpo; hashes HMAC; deduplicação por solicitação e conteúdo durante 24h; estados incertos impedem reenvio automático. A interface conserva os dados em falhas e informa apenas aceitação pelo SMTP, sem prometer leitura ou entrega à caixa de entrada.

Veja [docs/contato-e-operacao.md](docs/contato-e-operacao.md). O provedor do domínio é **Purelymail**, confirmado por DNS; não usar credenciais presumidas da Hostinger. Nunca commitar `.private`, `.env`, vendor, tokens ou backups.

## Testes e publicação

```sh
composer install --working-dir=server --no-dev --prefer-dist
python3 tests/contact_integration.py
# Playwright deve estar instalado fora do frontend:
PD_PLAYWRIGHT_MODULE=/caminho/@playwright/test node scripts/browser-qa.cjs
```

Os testes SMTP utilizam PHP real, PHPMailer, SQLite e um servidor TLS local, com dados sintéticos, sem e-mails externos. `PD_BASE_URL` permite validar a produção e `PD_AXE_PATH` permite adicionar axe-core. Ferramentas de navegador podem ser instaladas em `/tmp`; não são dependências do site.

Deploy autorizado por SSH: `scripts/deploy.sh`. O script confirma o diretório, faz backup remoto verificável, prepara a release, instala vendor privado, valida PHP e transfere somente a aplicação, sem `--delete`. A `.htaccess` entra por último, por rename. O checkout Git e os arquivos estranhos ao projeto são preservados. A integração GitHub existente também é preservada.

Restauração, configuração e evidências ficam em [docs/publicacao.md](docs/publicacao.md) e [revisao/expansao/README.md](revisao/expansao/README.md). O funcionamento real do formulário e qualquer pendência de autenticação devem ser confirmados nesses relatórios; os testes locais não constituem evidência de entrega no provedor real.

As fontes locais Manrope e Space Grotesk mantêm suas licenças SIL OFL em `dist/assets/`.

## Documentação do projeto

O [índice em `docs/`](docs/README.md) reúne contexto, funcionalidades, arquitetura, contrato da API, manutenção e validação. Os problemas potenciais e riscos de operação estão em [um documento separado](docs/problemas-potenciais.md), com evidências e ações sugeridas.
