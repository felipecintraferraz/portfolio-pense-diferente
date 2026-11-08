# Validação e evidências

Referência: commit `d506e55`, analisado em 5 de novembro de 2026.

## O que foi verificado nesta análise

Foi feita leitura do frontend, do catálogo completo, da API PHP, dos testes/scripts, das regras de publicação e dos documentos/relatórios existentes. As verificações executadas foram estruturais:

| Verificação atual | Resultado |
| --- | --- |
| `node --check` nos dois scripts do frontend e em `scripts/browser-qa.cjs` | Sintaxe aprovada |
| `bash -n scripts/deploy.sh` | Sintaxe aprovada; o deploy não foi executado |
| Análise sintática de `tests/contact_integration.py` com `ast.parse` | Aprovada; não equivale a executar a suíte |
| Catálogo avaliado isoladamente em Node | 14 registros e 14 IDs únicos; campos exigidos preenchidos |
| Classificação dos registros | Oito públicos com URL HTTPS e seis particulares sem URL de acesso |
| Filtros, considerando sobreposição | Institucional 2, vendas 4, plataforma 4, automação 4, IA 3 |
| Imagens de capa e galerias referenciadas nos dados | Todos os caminhos presentes existem |
| HTML principal | 52 IDs únicos e 44 referências por fragmento, todas resolvidas |
| Arquivos locais referenciados no HTML/CSS | 12 referências conferidas, todas existentes; dados JS conferidos separadamente |
| IDs literais de `getElementById` no JavaScript | 24 distintos, todos presentes no HTML |
| JSON-LD e CSP | JSON válido; SHA-256/base64 corresponde ao hash nas duas `.htaccess` |
| Manifesto/lock Composer e relatórios JSON | Arquivos legíveis e sintaticamente válidos |

Não houve nova execução de navegador: a ferramenta de acesso estava indisponível. PHP e Composer não estavam no PATH, e `server/vendor/` não estava instalado; portanto a API não foi executada nem teve novo lint PHP nesta rodada. Também não houve envio SMTP, implantação, consulta a configuração privada ou validação externa do domínio/sites. Não foram instaladas ferramentas para alterar essas condições.

Esses limites não anulam as evidências existentes, mas impedem tratá-las como resultados reexecutados nesta análise. Sintaxe e presença de arquivos não demonstram funcionamento do DOM, resposta do servidor ou entrega de e-mail.

## Regressão do fechamento das fichas — 7 de novembro de 2026

A versão pública referenciava `site.js?v=652044690bd2`, diferente do checkout desta revisão. Nesse script, `closest("[data-project]")` encontrava também o próprio `dialog`, que recebe `data-project` ao abrir a ficha. O X fechava a janela, mas o mesmo clique propagava até `document` e a abria novamente. O seletor anterior do checkout, limitado a botões, não reproduzia a falha. A reprodução foi feita servindo uma cópia temporária do script público com os demais arquivos locais, sem publicar alterações ou incorporar mudanças alheias ao defeito.

A correção em `dist/site.js` ignora eventos originados dentro da ficha e limita os gatilhos a botões e links de projeto. Links preservam cliques com teclas modificadoras. A referência ao script no HTML foi atualizada para evitar reutilização da versão em cache.

O Cypress 16.2.1 percorre o catálogo real e verifica os 13 projetos visíveis em 1440×1000 e 390×844: fechamento pelo SVG do X no topo, fechamento pelo botão após rolagem e retorno do foco ao card. Os dois testes de cobertura do catálogo completam 28 casos, com 52 fechamentos por execução aprovada. Os cliques não são forçados; a API de contato é simulada e nenhum formulário é enviado.

| Execução local com Node.js 26.12.0 | Resultado |
| --- | --- |
| Cópia do JavaScript publicado, antes da correção, Electron 146 | 26 fechamentos falharam; 2 verificações de catálogo passaram |
| Mesma cópia, com a proteção e o seletor corrigidos, Electron 146 | 28 testes aprovados |
| Checkout corrigido, Firefox 158 | 28 testes aprovados |
| `node --check` no frontend, configuração e teste Cypress; `git diff --check` | Aprovados |

As instruções para repetir a suíte estão no [README](../README.md#testes-e-publicação). A versão pública contém outras mudanças ausentes neste checkout; este ajuste não as sincroniza e não houve implantação nesta rodada.

## Testes disponíveis e requisitos

### Verificações de sintaxe

Na raiz do repositório:

```sh
node --check dist/projetos.js
node --check dist/site.js
node --check scripts/browser-qa.cjs
bash -n scripts/deploy.sh
python3 -c "import ast,pathlib; ast.parse(pathlib.Path('tests/contact_integration.py').read_text())"
```

Quando PHP estiver disponível, confira também:

```sh
php -l dist/api/contato.php
php -l dist/api/contact-app.php
php -l server/contact-config.example.php
```

### Integração PHP/SMTP local

```sh
composer install --working-dir=server --no-dev --prefer-dist
python3 tests/contact_integration.py
```

Requisitos: Python 3 compatível com a sintaxe do arquivo, PHP >= 8.2, suas extensões de execução, Composer, OpenSSL CLI, vendor instalado e possibilidade de abrir sockets locais. A suíte cria um certificado local, servidor SMTP sintético com STARTTLS, diretório privado temporário e servidor PHP em loopback. Nenhum e-mail externo é necessário.

O arquivo contém oito métodos de teste, alguns com subcasos: configuração ausente, CSRF/origem, campos inválidos/honeypot, protocolo/tamanho, envio TLS com duplicidade sequencial, falha de autenticação e recuperação, resultado incerto e limite por IP. A execução depende de um ambiente capaz de iniciar esses serviços.

Não há testes explícitos de concorrência real, limite global, expiração/limpeza, falhas de SQLite ou rejeição do comando DATA antes do corpo. O servidor PHP de desenvolvimento é iniciado sem múltiplos workers. Essa cobertura não demonstra, por si só, comportamento concorrente de produção.

### Interface em navegador

```sh
PD_PLAYWRIGHT_MODULE=/caminho/do/pacote/playwright node scripts/browser-qa.cjs
```

O script usa um pacote Playwright externo ao frontend e conecta por CDP a um Chromium **já iniciado**. `PD_CDP_URL` altera o destino padrão `http://127.0.0.1:9237`; o script não inicia o navegador. O site também deve estar servido previamente. `PD_BASE_URL` altera a URL padrão `http://127.0.0.1:8081`, e `PD_AXE_PATH` permite carregar axe-core local.

O teste valida contagens/IDs específicos do catálogo atual. Cobre 14 fichas, filtros, sete larguras, imagens, diálogos sobrepostos, menu, pré-seleção e formulário com API simulada para falha/sucesso e múltiplos cliques. Depois observa a configuração real do formulário, mas não envia automaticamente uma solicitação comercial real.

Ele grava capturas e relatórios em `revisao/expansao/`, nos nomes local/produção. Execute em cópia de trabalho apropriada e preserve o contexto das evidências anteriores, pois os arquivos podem ser substituídos. A simulação da API valida a interface, não o SMTP.

## Evidências registradas no repositório

| Conjunto | Conteúdo e interpretação |
| --- | --- |
| [Revisão original](../revisao/README.md) | 4 de novembro de 2026, Chrome 151, 64 checks aprovados, oito sites, 14 larguras e sete capturas. Retrata a versão inicial |
| [Browser local](../revisao/expansao/browser-local.json) | 43 checks aprovados, listas de erros/recursos quebrados vazias |
| [Browser produção](../revisao/expansao/browser-production.json) | 43 checks aprovados, listas de erros/recursos quebrados vazias |
| [axe local](../revisao/expansao/axe-local.json) e [produção](../revisao/expansao/axe-production.json) | Arrays vazios de violações nas regras executadas; não constituem auditoria completa de acessibilidade |
| [Lighthouse local](../revisao/expansao/lighthouse-local.json) e [produção](../revisao/expansao/lighthouse-production.json) | Score 1, equivalente a 100, nas quatro categorias; resultados sintéticos daquela execução |
| [HTTP de produção](../revisao/expansao/production-http.json) | Roteamento, proteção e respostas observadas na rodada registrada; inclui 503 anterior à ativação SMTP |
| [Formulário em produção](../revisao/expansao/formulario-producao.json) | Registro posterior de ativação, submissão real, recebimento por Message-ID, duplicidade e campo inválido |
| [Índice de expansão](../revisao/expansao/README.md) | Cronologia e acesso às capturas, incluindo formulário habilitado e envio real |

O estado inicial do backend com 503 não deve ser confundido com a ativação posterior documentada. Da mesma forma, o relatório original de oito projetos não descreve o catálogo de 14 atual. Os horários e URLs dos JSONs identificam cada rodada. Os documentos de [Contato](contato-e-operacao.md) e [Entrega](relatorio-entrega.md) atribuem a evidência de recebimento à verificação anterior; ela não foi repetida nesta análise.

## Roteiro complementar de regressão

Após mudanças, registre revisão do código, configuração, ambiente, navegador e cenários realmente executados.

1. **Conteúdo e catálogo:** confirmar os quatro iniciais, 14 após expandir, contagens sobrepostas, maturidade e limites dos seis particulares. Conferir o retorno a “Todos” antes/depois de expandir e o comportamento dos atalhos `data-explore`.
2. **Fichas e imagens:** abrir cada projeto pelo grid e pelos destaques, conferir visita somente nos públicos, ampliar as quatro capturas, fechar a imagem e depois a ficha e verificar retorno do foco.
3. **Navegação:** conferir âncoras, marca, cabeçalho, menu por link/Escape/clique externo e fronteira 640/641 px; conferir também os ajustes de cabeçalho entre 641 e 1000 px.
4. **Acessibilidade manual:** percorrer teclado, link de salto, foco, diálogos, status, zoom e movimento reduzido; avaliar com tecnologia assistiva e dispositivos da matriz de suporte.
5. **Contato:** conferir obrigatórios/limites, espaços vazios, telefone opcional, honeypot, preservação em falha, reset só no sucesso e ausência de múltiplos POSTs durante um envio.
6. **Recuperação:** simular falha/espera no GET inicial, sessão expirada, timeout do POST, falha SMTP anterior a DATA, rejeição de DATA e perda de confirmação após transmissão. Conferir mensagem e possibilidade de recuperação sem reenvio indevido.
7. **Estado/limites:** testar deduplicação por UUID e conteúdo/IP, concorrência, limites por IP e global, limpeza temporal e SQLite indisponível em ambiente isolado.
8. **Publicação:** conferir HTTPS, canonical, JSON-LD/CSP, privacidade, caminhos públicos, redirects antigos, arquivos retirados, cache e bloqueio dos diretórios privados/metadados no servidor compatível.

Para layout, os testes novos usam 320, 375, 390, 768, 1024, 1440 e 1920 px. A rodada inicial também inspecionou 360, 430, 640, 641, 700, 820 e 1280 px; esses limites continuam úteis ao mudar cabeçalho/grades. Capturas simuladas não equivalem a testes em aparelhos físicos.

Uma verificação real de e-mail deve ocorrer somente quando fizer parte de uma tarefa autorizada, usando dados sintéticos e caixa controlada. Diferencie sempre simulação da interface, aceitação SMTP e recebimento final. Registre limitações e atualize os achados em [Problemas potenciais](problemas-potenciais.md), sem transformar resultados antigos em garantia permanente.
