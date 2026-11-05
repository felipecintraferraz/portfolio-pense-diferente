# Contato institucional e operação

## Infraestrutura e estado

PHP 8.3.36 na Hostinger Business, com OpenSSL, mbstring, PDO/SQLite e HTTPS. Endpoint `/api/contato.php`; biblioteca PHPMailer 7.1.1, dependência fixada em `server/composer.lock`. Sem banco público, fila externa ou serviço residente.

MX do domínio: `mailserver.purelymail.com`. SPF delega a `_spf.purelymail.com`. A senha SMTP e o usuário autorizado não são disponibilizados pelo painel Hostinger. Não alterar registros de e-mail existentes.

Os parâmetros públicos foram conferidos na [documentação oficial Purelymail](https://support.purelymail.com/support/solutions/articles/159000430778-server-settings-imap-smtp-and-pop3): `smtp.purelymail.com`, porta 465 com TLS implícito (`ssl` no PHPMailer), ou 587 com STARTTLS (`tls`). O usuário é o endereço completo da caixa autenticada; é preciso confirmar se o contato institucional é a própria caixa ou um alias autorizado. A senha de aplicação/SMTP e essa vinculação permanecem indisponíveis. Conhecer o hostname público não prova autenticação nem recebimento.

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
