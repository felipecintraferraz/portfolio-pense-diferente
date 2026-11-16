# Publicação e restauração

Destino autorizado: https://pensediferente.tec.br/.

## Arquitetura mantida

O GitHub `DevFerraz/portfolio-pense-diferente`, branch `main`, já era publicado na raiz `public_html`. Essa arquitetura permanece. A `.htaccess` da raiz encaminha exclusivamente as URLs da aplicação para `dist`, sem exigir `/dist/` no navegador. Requisições antigas a `/dist/` e `/index.html` redirecionam para a URL canônica.

O arquivo raiz substitui o redirecionamento temporário e a proteção Basic da prévia pela publicação pública autorizada. O `.htpasswd` anterior fica preservado e bloqueado. `.git`, revisão, scripts, testes, documentação, configuração e arquivos de backup não são públicos. Credenciais SMTP e biblioteca ficam na pasta irmã `.private`, fora de `public_html`.

Nenhum serviço Python dos cases é transferido. O site não depende da disponibilidade desses serviços.

## Deploy por SSH

A chave existente autentica `u927825156@92.113.19.195` na porta 65002. O host conhecido deve corresponder à impressão confirmada no painel: ED25519 `SHA256:yVfYXoctF3R/YK93GZ2CsZVviZJoQz75uQjWz1X3CUg`. O script mantém `StrictHostKeyChecking=yes` e nunca ignora a verificação.

`bash scripts/deploy.sh`:

1. Confirma o diretório exato do domínio e prepara release com timestamp.
2. Faz backup completo de `public_html` em `DOMAIN_ROOT/.backups/`, fora da área pública, e testa a leitura do tar. Preserva configuração de contato caso já exista.
3. Transfere a aplicação para uma área `.releases/` e instala vendor na `.private`, sem transferir credenciais locais.
4. Valida PHP no servidor e aplica permissões.
5. Atualiza somente `dist/`, com `rsync --delay-updates`, sem exclusão de arquivos estranhos ao projeto.
6. Troca `.htaccess` por rename, por último, para ativar a publicação após os arquivos estarem prontos.
7. Registra o identificador da release em arquivo privado.

A integração GitHub existente é preservada. As saídas geradas, incluindo a `.htaccess` de roteamento e `dist/`, são ignoradas pelo Git; a publicação a partir de um checkout deve gerar esses arquivos com `npm ci` e `npm run build` antes da ativação. O deploy SSH já realiza o build e transfere a exportação completa. Push não configura nem substitui a pasta privada do formulário. A publicação exige verificar o domínio e o estado do backend, mesmo depois de uma implantação Git aparentemente bem-sucedida.

## Pontos de restauração

Backup local anterior às alterações: `.backups/production-20261105T082515Z/public_html.zip`, com manifesto SHA-256. Contém 57 arquivos e as configurações originais, inclusive acesso restrito. Não commitar nem enviar esse ZIP para a pasta pública.

Backup remoto: listado no relatório da execução em `revisao/expansao/deploy.log`. Deve permanecer em `DOMAIN_ROOT/.backups/`. Releases ficam em `DOMAIN_ROOT/.releases/`.

Para rollback, escolher explicitamente o backup correto e extrair sobre `public_html` pelo SSH. O backup original inclui `.htaccess` que volta a exigir senha e redireciona `/dist/`. Isso deve ser considerado ao restaurar. Não executar `rsync --delete` nem apagar pastas de outros projetos. Configuração SMTP é restaurada separadamente, somente se existir um backup dela.

Após restauração, verificar `/`, `/dist/`, assets, HTTPS e o estado do contato. A pasta privada não deve ser exposta e o histórico Git não precisa ser apagado.

## Verificação posterior

Conferir HTTP 200 no conteúdo novo, canonical, assets e quatro capturas; HTTP 301 para URLs antigas; bloqueio de `.git`, backups e documentação; respostas JSON do contato; menu, filtros, fichas e galeria no domínio. Comparar hashes dos arquivos remotos com os locais, além do conteúdo visível. O relatório registra a confirmação ou qualquer impedimento.

O recebimento do formulário exige autenticação SMTP legítima e evidência na caixa institucional. Sem isso, reportar pendência, mesmo com o site publicado corretamente.

## Compatibilidade com a borda Cloudflare

A auditoria real identificou injeção automática de Web Analytics e reescrita de endereços de e-mail pela borda, mesmo com CDN Hostinger desligada. O beacon gerava erro de CSP, e o HTML entregue tinha diferenças em relação à origem. Os HTMLs passam a enviar `Cache-Control: public, max-age=0, no-transform`, preservando o conteúdo e evitando a injeção automática. A [documentação oficial Cloudflare](https://developers.cloudflare.com/web-analytics/get-started/) confirma esse comportamento. A correção é verificada por comparação de hashes do HTML público e nova auditoria de console. Não foi necessário ampliar a CSP para scripts de analytics.

O caminho de desafios ACME também permanece permitido para renovação de certificado, sem liberar outras pastas ocultas.
