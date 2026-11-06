# Contato institucional e operação

## Estado atual

**Ativo e verificado em produção em 2026-11-05.** A credencial fornecida pelo responsável foi validada no SMTP Purelymail com TLS e instalada em `.private/contact-config.php`, fora de `public_html`, com modo 0600. A aplicação enviou uma solicitação real de teste pelo domínio; o recebimento foi confirmado por IMAP no INBOX, pelo Message-ID exato e referência no corpo, com uma única cópia. Reenvio retornou confirmação de duplicidade sem nova entrega; e-mail inválido retornou 422. Nenhuma senha principal foi alterada.

Evidência sanitizada: [formulario-producao.json](../revisao/expansao/formulario-producao.json). Credenciais e cookies de teste não são incluídos no relatório nem no Git.

## Infraestrutura

PHP 8.3.36 na Hostinger Business, com OpenSSL, mbstring, PDO/SQLite e HTTPS. Endpoint `/api/contato.php`; biblioteca PHPMailer 7.1.1, dependência fixada em `server/composer.lock`. Sem banco público, fila externa ou serviço residente.

MX do domínio: `mailserver.purelymail.com`. SPF delega a `_spf.purelymail.com`. A senha SMTP e o usuário autorizado não são disponibilizados pelo painel Hostinger. Não alterar registros de e-mail existentes.

Os parâmetros públicos foram conferidos na [documentação oficial Purelymail](https://support.purelymail.com/support/solutions/articles/159000430778-server-settings-imap-smtp-and-pop3): `smtp.purelymail.com`, porta 465 com TLS implícito (`ssl` no PHPMailer), ou 587 com STARTTLS (`tls`). O usuário é o endereço completo da caixa autenticada; é preciso confirmar se o contato institucional é a própria caixa ou um alias autorizado. A credencial específica foi fornecida de forma privada e a autenticação e entrega foram comprovadas. O valor da credencial não é registrado nesta documentação.

Sem uma configuração válida, GET/POST retornam 503 com orientação para o e-mail. A interface desabilita o envio e mantém o canal `mailto:` visível. **Isso não é uma entrega comprovada por formulário.**

## Ativar com a credencial legítima

1. Confirmar usuário, senha de aplicação/SMTP, hostname, porta, criptografia e remetente autorizado nas configurações da conta Purelymail. Não copiar a senha principal para a conversa nem redefini-la para concluir o deploy.
2. Copiar `server/contact-config.example.php` para `/home/u927825156/domains/pensediferente.tec.br/.private/contact-config.php` e preencher os parâmetros. Gerar `rate_secret` aleatório com pelo menos 32 bytes.
3. Proteger a pasta com 0700 e o arquivo com 0600. Nunca colocar esse arquivo dentro de `public_html`. A biblioteca deve estar em `.private/vendor/`, instalada pelo deploy.
4. Confirmar `smtp_from` autorizado. O formulário usa `Reply-To` com o e-mail validado do interessado; o destinatário é sempre `contato@pensediferente.tec.br`.
5. Enviar uma solicitação sintética pelo domínio, conferir aceitação SMTP e verificar o recebimento na caixa controlada, inclusive Spam. Registrar assunto, horário e referência, sem dados pessoais nem segredos. Repetir o mesmo identificador não deve gerar segunda mensagem.

No desenvolvimento, `PD_PRIVATE_DIR` pode apontar para uma pasta de teste. O modo HTTP só é permitido no servidor PHP de desenvolvimento em loopback. A produção exige HTTPS. Os testes integrados usam um CA local para validar o TLS do servidor SMTP sintético; a verificação de certificado nunca é desativada.

## Segurança e retenção

- JSON até 18.000 bytes; UTF-8; limites de nome 100, e-mail 254, telefone 30 e descrição 3.000 caracteres; serviço em allowlist. Campos de cabeçalho rejeitam quebras de linha. E-mail e telefone têm validação específica. HTML não é executado nem incorporado a e-mail HTML: a mensagem é texto simples/base64.
- Sessão estrita, cookie Secure/HttpOnly/SameSite=Strict; CSRF; origem exata e rejeição de `Sec-Fetch-Site: cross-site`. Sem CORS público.
- Honeypot, espera mínima, cinco tentativas por IP/hora e 60 globais/hora, com IP considerado a partir de `REMOTE_ADDR`, sem confiar em headers enviados pelo visitante.
- SQLite privado com HMAC de IP/conteúdo, identificador, horário e estado. Conteúdo e contatos não são persistidos nesse banco. Registros de tentativas expiram em uma hora; deduplicação em 24 horas. A limpeza ocorre durante novos POSTs válidos.
- Idempotência transacional com `BEGIN IMMEDIATE`; botão desabilitado enquanto envia; a mesma solicitação mantém UUID em retentativas. Payload repetido do mesmo IP é reconhecido, inclusive com novo UUID, durante a janela.
- SMTP com autenticação e TLS verificado. Sem depuração SMTP pública. Remetente configurado; `Reply-To` validado; destino fixo.
- Falhas antes de DATA permitem nova tentativa; falhas após iniciar DATA recebem estado incerto e bloqueiam reenvio automático. Se o SMTP aceitar e o registro de confirmação falhar, o estado pendente também impede duplicidade. O operador deve conferir a caixa e o provedor antes de qualquer reconciliação manual.
- Logs registram somente categorias `pd_contact state_failure` e `delivery_failed/uncertain`, sem payload nem credenciais. SQLite e registros privados não são uma caixa de entrada ou histórico comercial.

## Testes

`python3 tests/contact_integration.py` testa o endpoint real com PHPMailer, PHP, SQLite e SMTP local com STARTTLS autenticado: campos inválidos, CSRF, origem, honeypot, tamanho, formato, configuração ausente, sucesso, remetente/Reply-To, duplicidade, autenticação rejeitada, retry, entrega incerta e rate limit. Nenhum contato externo é enviado nessa suíte.

O teste de navegador cobre envio simulado para avaliar a interface, inclusive múltiplos cliques e preservação dos campos. O relatório distingue essa simulação do estado real da produção. Somente recebimento na caixa institucional comprova entrega final.

## Proteção Turnstile e recuperação de disponibilidade

O arquivo recebido `env` foi movido da Área de trabalho para `.private/turnstile.env`, modo 0600. Seu par de chaves é lido como dados, sem executar conteúdo do arquivo. A chave secreta não é exposta no frontend, nos relatórios, nos comandos registrados nem no Git. O servidor envia apenas a chave pública na preparação da sessão.

A aplicação de produção exige ambas as chaves e cURL disponível. O token é verificado exclusivamente no servidor, em `https://challenges.cloudflare.com/turnstile/v0/siteverify`, com TLS validado, timeout, corpo limitado e sem redirecionamento. Confere sucesso booleano, hostname da origem e ação `contact`. Ausência, fraude, expiração ou reutilização do token impedem novos envios; falha de rede/serviço preserva campos e permite nova tentativa segura. A requisição comercial conserva seu UUID quando o desafio é renovado.

O limite de frequência e a reivindicação transacional precedem a chamada externa, evitando chamadas de verificação sem controle. O bloqueio do banco é liberado antes da rede. O HMAC do token também é reivindicado uma única vez no SQLite, para impedir sua reutilização em solicitações diferentes, e é eliminado após 24 horas durante requisições posteriores. Tokens não são armazenados em texto. Duplicatas já confirmadas retornam confirmação sem nova chamada SMTP ou reutilização de token. A política de privacidade e a CSP foram ajustadas para o serviço de verificação.

A interface oferece “Tentar verificação novamente”, inclusive quando falha a preparação do formulário, para evitar que um erro transitório deixe a página permanentemente indisponível. O SMTP já validado foi preservado. O arquivo privado não faz parte do deploy público; `scripts/deploy.sh` faz backup e o transfere separadamente quando presente, mantendo a configuração SMTP existente.

Referências oficiais: [validação no servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/), [CSP](https://developers.cloudflare.com/turnstile/reference/content-security-policy/), [ciclo do widget](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/).
