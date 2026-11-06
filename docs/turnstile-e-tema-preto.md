# Turnstile, disponibilidade do formulário e tema preto

Entrega em 5 de novembro de 2026, horário de Brasília (testes finais em 6 de novembro UTC). Trabalho integralmente no contexto principal, sem subagentes.

## Arquivo fornecido

O arquivo `env` baixado na Área de trabalho contém `TURNSTILE_SITE_KEY` e `TURNSTILE_SECRET_KEY`. Foi movido para `.private/turnstile.env` no projeto, modo 0600, e instalado na pasta privada do domínio, fora de `public_html`. O arquivo real não é versionado. O exemplo sem valores fica em `server/turnstile.env.example`; `.gitignore` também protege arquivos `env` e `*.env`.

A configuração SMTP existente foi preservada. O deploy faz backup da aplicação, da configuração privada e uma cópia consistente do SQLite de proteção. O envio do dotenv ocorre separadamente do pacote público e sua ativação usa rename.

## Funcionamento do formulário

O endpoint estava disponível na verificação inicial desta rodada (HTTP 200), mas a interface antiga podia permanecer em estado indisponível após falha de preparação. Agora há uma ação explícita de retentativa que recarrega a configuração e a verificação, preservando o conteúdo dos campos.

O Turnstile carrega próximo ao formulário e é verificado pelo servidor antes do SMTP: sucesso booleano, domínio `pensediferente.tec.br` e ação `contact`. A chave secreta nunca é enviada ao navegador. Chamadas à Cloudflare usam HTTPS com certificado validado, timeout e resposta limitada. O desafio é renovado após envio, expiração ou falha sem alterar o identificador da solicitação comercial.

O SQLite também reivindica o token por HMAC, atomicamente, antes da chamada externa. Isso garante uso único localmente e bloqueia reutilização entre solicitações diferentes, independentemente do resultado de repetição retornado pelo provedor. Tokens reais não são armazenados. Duplicatas comerciais já confirmadas retornam confirmação sem novo envio ou consumo de desafio.

Os limites de frequência continuam ativos. O cliente usado na validação recebe sua cota temporária de volta ao concluir os testes, após backup, sem excluir solicitações comerciais nem reivindicações de token.

## Tema preto

Todas as seções principais usam fundo `#090909`. Cards e modais usam superfícies pretas, com textos claros, bordas discretas e os acentos verde-lima da marca. As capas compostas do portfólio foram ajustadas para painéis escuros. Fotografias e capturas reais mantêm o próprio conteúdo.

A página de privacidade também acompanha o tema e explica o uso do Turnstile. A CSP autoriza apenas o domínio necessário para script e iframe de verificação. Assets ganharam versão na URL para evitar que o cache antigo esconda a atualização.

## Testes e evidências

- **27 verificações PHP** da política Turnstile: hostname, ação, token ausente/inválido, expiração, respostas malformadas, falhas do provedor e identidade de retentativa.
- **12 testes de integração** com PHP, SQLite, PHPMailer e SMTP TLS local, incluindo falta de desafio, configuração incompleta, token já reivindicado e preservação da deduplicação.
- **12 verificações de navegador isoladas** para expiração, falha de carregamento, recuperação, preservação dos campos, UUID estável e múltiplos cliques.
- **43 verificações do site publicado**, com widget sintético em contexto isolado para separar a regressão visual dos diagnósticos internos do iframe Cloudflare. Nenhum e-mail externo é enviado por essa suíte.
- Larguras **320, 375, 390, 768, 1024, 1440 e 1920 px**, sem overflow; todas as seções com fundo preto; auditoria automatizada de contraste sem violações nas regras verificadas.
- **Teste real separado em produção**, com as chaves reais fornecidas: HTTP 200, confirmação na interface, recebimento no INBOX institucional por Message-ID exato, uma cópia, duplicata reconhecida e token reutilizado rejeitado com 422.

A primeira rodada de teste real indicou uma repetição de token aceita pelo provedor; o controle transacional local foi acrescentado e a repetição foi novamente verificada, agora rejeitada antes do SMTP. A regressão não esconde falhas do provedor: diagnósticos internos do iframe são registrados separadamente, sem ampliar a CSP da aplicação.

Arquivos de evidência em `revisao/turnstile/`, especialmente `production-validation.json`, `dark-theme-local.json` e `browser-isolated.json`. Capturas de produção atualizadas em `revisao/expansao/`. Resultados anteriores de Lighthouse continuam históricos: nenhuma nova nota de desempenho é presumida nesta rodada.

## Fontes técnicas

- [Cloudflare: validação no servidor](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/)
- [Cloudflare: configuração de CSP](https://developers.cloudflare.com/turnstile/reference/content-security-policy/)
- [Cloudflare: ciclo de vida do widget](https://developers.cloudflare.com/turnstile/get-started/client-side-rendering/)
- [Cloudflare: isolamento de testes](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)

## Git e publicação

Existe uma branch local `main`, acompanhada em dois remotos: GitHub (`origin`) e Forgejo (`forgejo`). As mudanças são registradas e enviadas aos dois, sem force push. O dotenv e as credenciais SMTP ficam fora dos commits. O domínio de produção é https://pensediferente.tec.br/.
