# Publicação da branch vercel

Esta branch executa páginas, contato e métricas em Next.js/Node.js. A `main` permanece com a instalação Apache/PHP. Não há deploy remoto nem provisionamento de serviços como parte da alteração do código.

## Configuração do projeto

Na Vercel, importe o repositório e selecione a branch `vercel`. Use:

| Opção | Valor |
| --- | --- |
| Framework Preset | Next.js |
| Root Directory | Raiz deste repositório |
| Node.js | 22.x, conforme `package.json` |
| Install Command | `npm ci` |
| Build Command | `npm run build` |
| Output Directory | Padrão do Next.js (`.next`); sem substituição por `dist` |
| Production Branch | `vercel`, se este projeto Vercel for exclusivo desta versão |

A hospedagem anterior continua independente. A criação de um projeto Vercel não exige mudar a branch padrão do repositório ou alterar a `main`.

## PostgreSQL

Crie um banco PostgreSQL acessível pelas funções da Vercel. Pode ser um serviço integrado pelo Marketplace ou outro provedor com conexão TLS. Use a URL de conexão com pooling recomendada pelo provedor, em uma região próxima da aplicação. A conexão deve permitir transações e advisory locks transacionais PostgreSQL.

Configure `PD_DATABASE_URL` (ou `DATABASE_URL`). As tabelas contêm sessões temporárias, HMACs e estados de envio, além de totais agregados de navegação. O banco não recebe nome, e-mail, telefone ou mensagem do formulário. Backups do provedor podem ter retenção independente das limpezas da aplicação.

Aplique o esquema com acesso ao banco de destino:

```sh
npm run db:migrate
```

O comando utiliza as migrações versionadas de `server/migrations/`. Execute-o com as variáveis privadas carregadas no terminal; não copie a URL para comandos versionados, relatórios ou logs. Não coloque migrações com credenciais em `public/`. A build das páginas não exige uma conexão de banco, mas as APIs precisam do esquema aplicado.

Use bancos separados para Preview e Production. Evite que testes de preview consumam limites ou alterem métricas de produção.

## Variáveis de ambiente

Defina as variáveis em **Settings → Environment Variables**, nos ambientes em que o site será usado. O arquivo [.env.example](../.env.example) contém nomes e comentários sem segredos reais. Variáveis do servidor não devem usar o prefixo `NEXT_PUBLIC_`.

| Variável | Uso |
| --- | --- |
| `PD_SITE_ORIGIN` | Origem pública exata, por exemplo `https://pensediferente.tec.br`, sem caminho ou barra final |
| `PD_ALLOWED_ORIGINS` | Opcional: outras origens exatas autorizadas, separadas por vírgula; sem curingas |
| `PD_DATABASE_URL` ou `DATABASE_URL` | PostgreSQL persistente com TLS em produção |
| `PD_RATE_SECRET` | Segredo aleatório de pelo menos 32 caracteres, usado nos HMACs de proteção |
| `PD_SMTP_HOST` | Host confirmado com o provedor SMTP |
| `PD_SMTP_PORT` | Porta TLS do provedor, normalmente 587 ou 465; não presumir |
| `PD_SMTP_ENCRYPTION` | `tls` para STARTTLS obrigatório; `ssl` para TLS implícito |
| `PD_SMTP_USER`, `PD_SMTP_PASSWORD` | Credenciais de autenticação SMTP |
| `PD_SMTP_FROM` | Remetente autorizado pelo provedor |
| `PD_CONTACT_TO` | Opcional: destino das mensagens; vazio mantém `contato@pensediferente.tec.br` |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Par de chaves Cloudflare Turnstile válido para o domínio |
| `PD_METRICS_USER` | Usuário do painel privado, sem espaço ou `:` |
| `PD_METRICS_PASSWORD_HASH` | Hash scrypt emitido pelo utilitário abaixo |

O servidor reconhece também a URL do deployment fornecida pela Vercel em `VERCEL_URL`; origens arbitrárias enviadas pelo visitante não são autorizadas. A validação do Turnstile continua exigindo que o hostname corresponda à origem aceita e que a ação seja `contact`. Cadastre os domínios necessários no painel Cloudflare. Uma origem adicional autorizada no servidor, sozinha, não autoriza esse domínio no Turnstile.

Para gerar um segredo HMAC, execute localmente:

```sh
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('hex') + '\\n')"
```

Copie o resultado somente para o gerenciador de segredos do ambiente. Mantenha-o estável entre instâncias e deploys do mesmo banco para conservar os controles contra duplicidade.

Para o painel, gere o hash de uma senha forte com 16 a 512 bytes:

No Bash, leia a senha sem exibi-la e encaminhe pela entrada padrão:

```sh
read -r -s -p 'Senha do painel: ' pd_metrics_password
printf '\n'
printf '%s' "$pd_metrics_password" | npm run --silent metrics:password
unset pd_metrics_password
```

O utilitário recusa entrada interativa direta e lê a senha por stdin, imprimindo o hash scrypt. Cole o hash completo em `PD_METRICS_PASSWORD_HASH`. Em um `.env` local, use aspas simples ao redor do hash para preservar `$`. Não publique a senha ou o arquivo `.env`. Basic Authentication exige HTTPS em produção.

`PD_GOOGLE_ANALYTICS_ID`, `PD_CLARITY_PROJECT_ID` e `PD_GOOGLE_ANALYTICS_RETENTION_MONTHS` são configurações públicas lidas na build. IDs vazios deixam os fornecedores ausentes. `PD_CONTENT_URL` ou `PD_CONTENT_FILE` seleciona a fonte editorial; escolha uma só. Depois de mudar configurações usadas no build, faça novo deploy.

## Fluxos migrados

| Rota | Comportamento |
| --- | --- |
| `GET /api/contato` | Confere configuração e prepara sessão/CSRF |
| `POST /api/contato` | Valida JSON, origem, sessão, campos e desafio; registra proteção e envia SMTP |
| `POST /api/metricas` | Valida eventos conhecidos e incrementa totais agregados autorizados |
| `GET /metricas/` | Painel privado com Basic Authentication e períodos de 7, 28 ou 90 dias |

O SMTP usa TLS com verificação de certificado e aguarda o resultado antes de responder. Se a entrega puder ter começado sem confirmação final, o pedido fica marcado como incerto e não é reenviado automaticamente. As credenciais não são embutidas no HTML ou nos scripts públicos.

As regras de segurança são aplicadas pelo Next, incluindo CSP com nonce por resposta para páginas e uma política sem scripts para as versões preservadas. O nonce exige renderização das páginas sob demanda e respostas sem cache compartilhado de HTML. Cada acesso pode consumir uma execução Node na Vercel; essa escolha preserva a política de scripts sem liberar execução inline geral. Imagens, CSS, fontes e bundles continuam sendo arquivos estáticos. `.htaccess` não participa da implantação. As quatro URLs de `/versoes/` continuam apontando para os HTMLs locais correspondentes, sem depender do site original.

## Continuidade da instalação anterior

O provisionamento não lê nem transfere automaticamente `.private/`, SQLite ou credenciais da hospedagem anterior. A `main`, seus backups e o conteúdo anterior permanecem no lugar. Para iniciar com banco vazio, basta aplicar as migrações. Para conservar o histórico, há uma importação opcional e explícita dos estados SQLite.

Antes da troca do domínio, interrompa novos envios no backend antigo e obtenha snapshots SQLite consistentes pelos mecanismos de backup do SQLite. Uma cópia isolada do arquivo principal enquanto há escrita pode ignorar dados ainda presentes no WAL. Transfira os snapshots por um canal privado e mantenha-os fora da pasta pública. A exportação lê os arquivos com `mode=ro` e `query_only`; não altera o banco de origem. Não leia os arquivos de configuração PHP com esses utilitários.

Depois de aplicar todas as migrações, carregue a conexão PostgreSQL no ambiente privado do terminal. Defina caminhos para as cópias privadas em `pd_contact_snapshot` e `pd_metrics_snapshot`. No Bash, execute:

```sh
set -o pipefail
python3 scripts/export-legacy-state.py \
  --contact-db "$pd_contact_snapshot" \
  --metrics-db "$pd_metrics_snapshot" \
  | PD_LEGACY_IMPORT=1 PD_LEGACY_SOURCE_ID=apache-principal node scripts/import-legacy-state.mjs
```

É possível fornecer apenas um dos dois snapshots, omitindo o argumento correspondente. O exportador usa somente a biblioteca padrão do Python. Seu stdout contém o JSON privado de transferência, sem nomes, e-mails, telefones, mensagens ou configurações. Não imprima esse JSON em logs públicos nem o versione. O importador lê apenas stdin; seu stdout contém somente um resumo numérico. Ele exige `PD_LEGACY_IMPORT=1`, um `PD_LEGACY_SOURCE_ID` estável e um banco configurado, e aplica todo o lote em uma única transação. Erros não deixam importação parcial.

Os dados transferidos são:

- Totais agregados dos 90 dias UTC mais recentes, incluindo caminhos antigos válidos, sem query strings ou fragmentos. Um registro de importação por fonte e bucket soma somente o aumento desde a exportação anterior. Repetir o mesmo snapshot não duplica contagens e não apaga contagens já coletadas no PostgreSQL. Use sempre o mesmo `PD_LEGACY_SOURCE_ID` para o mesmo banco de origem. Esse registro auxiliar contém somente hashes de buckets agregados e totais; os registros vencidos são removidos na próxima coleta, acesso ao painel ou importação, acompanhando a retenção dos contadores.
- Estados de envio e hashes de desafios das últimas 24 horas, conservando confirmações SMTP e estados que bloqueiam reenvios incertos. Conflitos de identificador com hashes diferentes abortam o lote. Sessões e cookies PHP não são importados: o visitante deve recarregar a página e preparar o formulário novamente.
- Tentativas de contato e limites de métricas da última hora. A importação conserva a maior contagem de tentativas para o mesmo HMAC de IP e segundo; não cria outro registro durável desses hashes. A janela de transição evita misturar novas tentativas de duas instalações independentes.

Para que os hashes de contato importados continuem reconhecidos, configure `PD_RATE_SECRET` com o mesmo `rate_secret` usado pelo contato PHP, por um procedimento privado. A serialização do conteúdo foi mantida compatível com os hashes antigos. Se a instalação anterior usava outro segredo para métricas, seus limites temporários não serão reconhecidos pelo novo segredo; os totais agregados são independentes dele. As senhas antigas do painel não são importadas: gere o novo hash scrypt. Campos SMTP e chaves Turnstile também devem ser configurados separadamente, sem copiá-los para o JSON.

Execute a importação antes de habilitar o novo formulário. Repetições do snapshot completo são seguras usando a mesma fonte. Não opere os dois formulários com bancos independentes para a mesma caixa durante a transição. Um resultado SMTP incerto na instalação antiga deve ser conferido na caixa antes de qualquer reenvio manual.

Se a hospedagem anterior continuar recebendo tráfego, esses dados permanecerão nela até uma nova exportação. Não apague os bancos antigos com base apenas em um deploy bem-sucedido. A migração não reconfigura DNS, certificado, conta SMTP, Turnstile ou integrações externas.

## Conferir a build e o deploy

```sh
npm run test:content
npm run test:contact-client
npm run test:privacy
npm run test:server
npm run build
# Em outro terminal:
npm run preview
# Com o servidor ativo:
npm run test:seo
npm run test:vercel-http
```

Para um preview remoto, os verificadores aceitam `--base-url https://seu-preview.vercel.app` ou `PD_BASE_URL`. Eles consultam páginas, arquivos públicos, bloqueios, respostas de preparação e métodos inválidos; não submetem um pedido válido nem enviam e-mail. Um preview protegido pela Vercel precisa estar acessível ao processo de verificação.

Confira home, páginas internas, formulário, preferências de privacidade, painel autenticado e as quatro versões arquivadas. O GET de contato 200 confirma preparação, sem testar autenticação SMTP ou entrega. Um teste de envio real só comprova o resultado do provedor quando executado e conferido na caixa; use uma mensagem de teste identificada e autorização operacional adequada.

Relatórios históricos em `revisao/` e os runbooks de Apache/PHP pertencem à instalação anterior. Os verificadores atuais gravam `revisao/seo/vercel.json` e `revisao/seo/vercel-http.json`, mantendo as evidências anteriores separadas.
