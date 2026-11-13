# API de contato

Contrato e comportamento observados no código do commit `d506e55`, analisado em 5 de novembro de 2026. Os caminhos de fonte foram atualizados em 13/11/2026 para a migração Next.js + React, preservando o contrato PHP. Este documento descreve o endpoint; o provisionamento, as credenciais e a operação da caixa estão em [Contato e operação](contato-e-operacao.md). Os riscos e as lacunas de validação estão em [Problemas potenciais](problemas-potenciais.md).

## Componentes e caminho público

O navegador usa `/api/contato.php`. O [entrypoint](../server/api/contato.php) desativa a exibição de erros PHP, define `PD_CONTACT_ENTRY` e inclui [contact-app.php](../server/api/contact-app.php). O arquivo de implementação responde 404 e encerra se acessado diretamente sem essa constante. O [roteamento da hospedagem](../.htaccess) encaminha o caminho público para `dist/api/contato.php`. A fonte PHP permanece em `server/api/` e é copiada para a exportação após a build, fora de `public/`. Em `npm run dev`, o Next encaminha `/api/` ao servidor PHP local; `public/site.js` é inicializado após a hidratação e mantém o protocolo existente.

O servidor lê `contact-config.php` e `vendor/autoload.php` em uma pasta privada. `PD_PRIVATE_DIR` substitui o caminho; sem essa variável, o padrão é `.private` ao lado do diretório definido por `DOCUMENT_ROOT`. Na disposição publicada, a pasta fica fora de `public_html`. O exemplo de configuração está em [server/contact-config.example.php](../server/contact-config.example.php).

A aplicação usa PHP 8.2 ou superior, sessões, mbstring, PDO com SQLite, OpenSSL e PHPMailer. O [manifesto Composer](../server/composer.json) declara PHP e PHPMailer; o [lock](../server/composer.lock) fixa a biblioteca em 7.1.1. As extensões usadas pela aplicação precisam ser conferidas no ambiente, além da instalação do Composer.

## Regras comuns

- São aceitos apenas `GET` e `POST`. Outros métodos recebem 405 e `Allow: GET, POST`.
- HTTPS é obrigatório. A exceção é o servidor embutido do PHP (`cli-server`) quando `REMOTE_ADDR` é `127.0.0.1` ou `::1`.
- Quando o cabeçalho `Origin` está presente, precisa ser exatamente igual à origem configurada, cujo padrão é `https://pensediferente.tec.br`. `Sec-Fetch-Site: cross-site` também é rejeitado. A ausência desses cabeçalhos não substitui a exigência de sessão e CSRF no POST.
- A configuração precisa conter host, usuário, senha, remetente válido, segredo de HMAC com pelo menos 32 bytes, criptografia `tls` ou `ssl`, porta entre 1 e 65535 e autoload existente. Configuração indisponível resulta em 503.
- As respostas normais do aplicativo são JSON UTF-8, com `Cache-Control: no-store, private`, `X-Content-Type-Options: nosniff` e `Referrer-Policy: same-origin`.

Formato comum:

```json
{
  "ok": false,
  "message": "Descrição do resultado para o visitante."
}
```

`ok` é calculado a partir do status HTTP menor que 300. Erros gerados pela hospedagem ou por uma falha de execução anterior à resposta podem ter outro formato; o cliente não deve pressupor que todo erro de infraestrutura seja JSON.

## GET: preparar a sessão

O cliente realiza GET sem corpo para obter um token. O servidor inicia a sessão `pd_contact` com modo estrito, uso exclusivo de cookies, `HttpOnly`, `SameSite=Strict` e cookie de sessão sem duração persistente. `Secure` é usado fora da exceção local.

Na primeira preparação da sessão, são gerados um token aleatório de 32 bytes, codificado em hexadecimal, e o horário `issued`. GETs seguintes preservam ambos, para que outra aba não invalide um formulário já aberto. A aplicação não define um prazo próprio de expiração do token: sua disponibilidade depende da sessão PHP e do cookie.

Exemplo de resposta 200:

```json
{
  "ok": true,
  "message": "Formulário disponível.",
  "token": "<token hexadecimal da sessão>"
}
```

O GET verifica a presença e o formato básico da configuração; não abre conexão SMTP, não cria o SQLite e não comprova autenticação, entrega de e-mail ou disponibilidade de todas as extensões de execução.

## POST: solicitar o contato

O cliente deve conservar o cookie da preparação e enviar:

```http
POST /api/contato.php
Content-Type: application/json
Accept: application/json
X-CSRF-Token: <token recebido no GET>
X-Request-ID: <UUID v4>
```

O identificador precisa ter o formato UUID v4, incluindo versão e variante; letras hexadecimais maiúsculas ou minúsculas são aceitas. No [cliente atual](../public/site.js), ele é gerado por `crypto.randomUUID()` e reutilizado enquanto o JSON dos campos não muda. Cookie, token e identificador não devem ser registrados em documentação de evidências.

Exemplo de corpo sintético:

```json
{
  "nome": "Pessoa de exemplo",
  "email": "pessoa@example.com",
  "telefone": "",
  "interesse": "Site profissional",
  "mensagem": "Gostaria de apresentar os serviços da minha empresa.",
  "website": ""
}
```

| Campo | Contrato no servidor |
| --- | --- |
| `nome` | String aparada, de 2 a 100 caracteres; sem quebra de linha. |
| `email` | String aparada de até 254 caracteres, validada por `FILTER_VALIDATE_EMAIL`; sem quebra de linha. |
| `telefone` | Opcional, string aparada de até 30 caracteres. Se preenchida, deve corresponder a `^[+()\d\s.\-]{7,30}$`. A expressão permite pontuação e não verifica existência do número nem exige dígitos. |
| `interesse` | String aparada de até 80 caracteres, obrigatoriamente na lista de serviços abaixo. |
| `mensagem` | String aparada de 10 a 3.000 caracteres; permite quebras de linha. |
| `website` | Honeypot. Deve permanecer vazio; valor considerado não vazio pelo PHP é rejeitado. |
| `contextConsent` | Opcional, booleano estrito `true` somente se a preferência atual autorizar o resumo do atendimento. Ausência/recusa não afeta o formulário. |
| `context` | Opcional: `{ "version": 1, "events": [{ "kind": "page", "path": "/servicos/" }] }`. Até 20 eventos `page`/`project`, com caminhos canônicos da allowlist pública. Campos extras, query/hash, destinos externos e caminhos desconhecidos são descartados. |

Serviços aceitos, com correspondência exata:

1. `Site profissional`
2. `Página de venda`
3. `Perfil da Empresa no Google`
4. `Sistema ou plataforma`
5. `Automação ou integração`
6. `Inteligência artificial aplicada`
7. `Quero ajuda para definir`

Os campos lidos por `field()` precisam ser UTF-8 válido e rejeitam caracteres de controle, exceto tabulação e quebras permitidas na mensagem. Os limites textuais são contados por mbstring, não pelo número de bytes. Campos ausentes ou de tipo diferente de string tornam-se vazios; os obrigatórios falham na validação seguinte. Chaves adicionais não entram no e-mail nem na impressão criptográfica. Desde 10/11/2026, o contexto autorizado pode entrar no e-mail como seção separada; ele não integra o fingerprint comercial nem é salvo no SQLite. Assim, revogar ou mudar o percurso durante uma retentativa não provoca duplicidade. Contexto inválido é descartado sem bloquear o contato. Veja [cookies e privacidade](cookies-e-privacidade.md).

O corpo completo tem limite de 18.000 bytes. O servidor confere `Content-Length` quando disponível e também limita a leitura efetiva, independentemente desse cabeçalho. O tipo aceito é `application/json`, admitindo parâmetros como `charset=utf-8`. JSON inválido, profundidade acima de 16 ou corpo que não represente objeto são rejeitados.

## Limites e proteção contra repetição

Após validar sessão, JSON, campos e UUID, o servidor calcula HMAC-SHA256 do conjunto normalizado de campos e do endereço `REMOTE_ADDR`, usando `rate_secret`. Cabeçalhos arbitrários de IP encaminhado não são usados pelo código. O ambiente precisa fornecer o endereço esperado em `REMOTE_ADDR`, especialmente quando houver proxy.

O banco privado `state/contact.sqlite` contém:

| Tabela | Colunas e finalidade |
| --- | --- |
| `attempts` | `ip_hash`, `at`: contabilizar tentativas na janela de uma hora. |
| `submissions` | `id` como chave primária, `payload_hash`, `ip_hash`, `status`, `at`: deduplicar e acompanhar o resultado por 24 horas. |

Não são gravados nome, e-mail, telefone ou mensagem no SQLite. A pasta de estado é criada com modo 0700 e o arquivo recebe 0600. A conexão usa `busy_timeout=5000`. A seleção de duplicidade, a checagem dos limites e a marcação inicial ocorrem sob `BEGIN IMMEDIATE`.

Em cada POST que alcança essa etapa, registros de tentativas com mais de uma hora e submissões com mais de 24 horas são removidos. Não há tarefa periódica: sem novos POSTs válidos, a limpeza aguarda a próxima execução dessa etapa.

A busca considera o mesmo UUID ou o mesmo conteúdo com o mesmo IP, escolhendo o registro mais recente:

| Situação encontrada | Resposta e efeito |
| --- | --- |
| UUID já associado a outro conteúdo | 409; não envia. |
| Registro `sent` | 200 informando aceitação anterior; não envia novamente. |
| Registro `pending` ou `uncertain` | 409; não tenta novamente. |
| Registro `failed`, ou nenhum registro | Continua para limites e tentativa. |

Os limites são cinco tentativas por IP e 60 globais na janela de uma hora. Duplicidades reconhecidas retornam antes de contabilizar nova tentativa. Validações rejeitadas antes do acesso ao banco também não incrementam esse contador. Uma tentativa que chega à contabilização é registrada mesmo se o SMTP falhar ou se a espera mínima de dois segundos desde o primeiro GET da sessão ainda não tiver passado.

O 429 de limite por IP/global inclui `Retry-After: 3600`. A rejeição pela espera inicial também usa 429, mas sem esse cabeçalho. Ao prosseguir, a submissão é gravada como `pending`, e a transação é concluída antes da conexão SMTP.

## SMTP e estados finais

PHPMailer usa autenticação, criptografia configurada e verificação de certificado. `smtp_ca_file`, quando definido, permite informar uma CA específica mantendo a verificação. O cliente SMTP tem `Timeout=12` e `Timelimit=25`; esses valores não devem ser interpretados como prazo máximo global de toda a requisição.

- Remetente: `smtp_from`, com o nome `Pense Diferente · Site`.
- Destinatário fixo: `contato@pensediferente.tec.br`.
- `Reply-To`: e-mail validado e nome do interessado.
- Assunto: `Solicitação comercial · <serviço>`.
- Corpo: texto simples UTF-8/base64 com os campos e a referência UUID, sem anexos.
- `Message-ID`: `<UUID@pensediferente.tec.br>`.

Após `send()` retornar sucesso, o estado é atualizado para `sent` e a API responde 200. Isso comprova a aceitação pelo serviço SMTP, não a chegada ao INBOX ou a leitura. A confirmação final depende da caixa e do provedor.

Se houver exceção antes de chamar o método SMTP `data()`, o estado vira `failed`, com 503 e possibilidade de nova tentativa. O código marca `dataStarted` imediatamente antes de chamar `parent::data()`. Qualquer exceção a partir daí é tratada conservadoramente como `uncertain`, com 409, inclusive se a transmissão não tiver sido concluída. Portanto, uma rejeição explícita ao comando DATA também pode bloquear uma nova tentativa.

Se o processo parar após gravar `pending`, ou se não conseguir registrar o resultado, o registro pode continuar bloqueando o reenvio. A aplicação não possui fila, reconciliação automática nem interface administrativa para esses estados. O tratamento operacional está em [Contato e operação](contato-e-operacao.md).

A deduplicação é limitada à retenção e ao estado do banco. UUID diferente com IP diferente, limpeza após 24 horas ou remoção do banco podem permitir nova entrega do mesmo conteúdo. A interface preserva o UUID apenas em memória: recarregar a página perde essa referência, embora o servidor ainda possa reconhecer conteúdo e IP iguais durante a janela.

## Códigos HTTP

| Código | Condições implementadas |
| --- | --- |
| 200 | GET preparado; POST aceito pelo SMTP e registrado; ou reconhecimento de envio anterior `sent`. |
| 400 | Conexão sem HTTPS fora da exceção local; ou JSON impossível de decodificar. |
| 403 | Origem proibida, `Sec-Fetch-Site: cross-site` ou CSRF/sessão inválidos. |
| 404 | Acesso direto ao arquivo de implementação sem o entrypoint. Essa resposta não segue o envelope JSON. |
| 405 | Método diferente de GET/POST. |
| 409 | UUID reutilizado com outro conteúdo; envio pendente/incerto; ou falha SMTP a partir da chamada de DATA. |
| 413 | Corpo acima de 18.000 bytes ou leitura do corpo malsucedida. |
| 415 | `Content-Type` diferente de `application/json`. |
| 422 | Estrutura, honeypot, UTF-8, caracteres de controle, limites, campos, serviço, telefone ou UUID inválidos. |
| 429 | Limite por IP/global ou espera mínima inicial não cumprida. |
| 503 | Configuração indisponível, falha ao acessar o estado ou falha SMTP anterior à chamada de DATA. |

As verificações são sequenciais. Por exemplo, uma requisição sem CSRF válido não chega à validação do tamanho, e uma configuração incompleta responde 503 antes de abrir a sessão.

## Cobertura de testes existente

A suíte [tests/contact_integration.py](../tests/contact_integration.py) sobe PHP e SMTP local com STARTTLS, certificado de teste e PHPMailer real. Exercita configuração ausente, CSRF/origem, campos inválidos, honeypot, método, formato, tamanho, envio aceito, remetente/Reply-To, duplicidade, falha de autenticação e retentativa, desconexão após o corpo SMTP e limite por IP. Não envia e-mail externo.

Essa suíte não cobre rejeição explícita do comando DATA, concorrência real entre processos PHP, limite global, expiração de registros, reconciliação de `pending`, falha de SQLite ou restauração do IP por proxies. A leitura da suíte não equivale a executá-la: nesta rodada o executável PHP não estava disponível no ambiente de análise. Evidências anteriores devem ser consultadas em [Validação](validacao.md), com seus respectivos escopos e datas.
