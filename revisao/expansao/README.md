# Revisão da expansão — 2026-11-05

Validação diretamente no contexto principal, sem agentes auxiliares.

- `browser-local.json`: 43 verificações de projetos, filtros, navegação, sete larguras, fichas, galeria, teclado, formulário e metadados.
- `axe-local.json`: auditoria automatizada WCAG A/AA, incluindo 2.1 A e 2.2 AA. Resultado final sem violações nas regras testadas.
- `lighthouse-local.json`: auditoria móvel de laboratório. Não representa métricas de usuários reais.
- `links.json`: disponibilidade dos oito sites de origem; falhas externas são registradas sem excluir os projetos.
- `desktop-*` e `celular-*`: capturas de capa, cases, serviços e formulário.
- `browser-production.json`, `axe-production.json`, `lighthouse-production.json`, `production-http.json` e `deploy.log`: evidências posteriores à publicação, quando geradas.

## Cobertura

Larguras 320, 375, 390, 768, 1024, 1440 e 1920 px. Sem overflow horizontal da página e das fichas. Navegação desktop à esquerda, CTA à direita. Menu móvel fecha por seleção e Escape. Todos os oito projetos originais e seis novos sistemas acessíveis. Filtros com sobreposição de categorias: dois institucionais, quatro vendas, quatro plataformas, quatro automações e três IA.

Dialogs nativos com foco visível, Escape, restauração de foco e ciclo de Tab; ampliação de imagem inclusive dentro de uma ficha. As imagens de WhatsApp ficam em uma coluna no celular para preservar a leitura. As quatro imagens são locais, lazy-loaded, com dimensões e textos alternativos.

Formulário: validação nativa, seleção por serviço, telefone opcional, falha preservando campos, sucesso somente após resposta positiva e um único POST para múltiplos cliques. Os testes de interface usam resposta controlada para avaliar esses estados; isso não prova envio ao provedor real. A suíte `tests/contact_integration.py` usa o endpoint e o PHPMailer reais contra um SMTP TLS local, sem envios externos.

## Problemas encontrados e corrigidos

- Capas técnicas extrapolavam a largura do dialog móvel por tamanho intrínseco/aspect ratio: largura explícita e colunas `minmax(0,…)`.
- Ficha técnica com um único botão permitia Tab alcançar a interface do navegador: ciclo de foco explícito no dialog ativo.
- Alguns nomes acessíveis não continham o texto visível completo: removidos overrides dos cards e ajustados rótulos da galeria/marca.
- A captura de WhatsApp mostrava convite ao grupo: recorte encerra a evidência antes do convite.
- Teste de configuração ausente inicialmente enviava uma origem local incompatível com a origem pública padrão: o teste foi corrigido para validar indisponibilidade sem confundir a proteção de origem.

## Limites

A auditoria automatizada complementa inspeção visual e teclado; não certifica acessibilidade universal. Core Web Vitals de campo requerem tráfego e observação posteriores. A ativação posterior do envio real foi concluída com credencial Purelymail e recebimento confirmado na caixa, documentada em `formulario-producao.json`. Um link externo com problema continua no portfólio e é descrito no relatório, pois seu serviço é independente desta publicação.

## Resultado final em produção

Em 2026-11-05: 43 verificações de navegador aprovadas no domínio; auditoria axe sem violações nas regras executadas; Lighthouse móvel de laboratório **100 desempenho / 100 acessibilidade / 100 boas práticas / 100 SEO**, LCP 1,1 s, CLS 0 e TBT 60 ms. A medição é uma amostra sintética, não uma garantia de Core Web Vitals de campo.

A injeção de beacon Cloudflare e a reescrita automática de e-mail foram removidas da resposta por `no-transform`. HTML, CSS, JS, metadados e quatro imagens foram comparados com hashes locais: 12 correspondências públicas. A URL `/dist/` redireciona para `/`; arquivos internos retornam 403/404. Uma resposta antiga do CSS em `/dist/styles.css` permanecia no cache da borda; consulta com versão confirmou o redirecionamento novo, e os assets usados pela página já vêm das URLs corretas.

O Clube dos Magnatas apresentou uma falha TLS transitória na primeira consulta e respondeu HTTP 200 na repetição às 09:00:04 UTC. Os oito links terminaram acessíveis. O cliente urllib padrão recebeu Cloudflare 1010; navegador e curl foram aceitos normalmente, sem desativar validação TLS.

Na primeira publicação, o endpoint retornava **503 JSON controlado** por ausência de credencial. Esse registro é histórico. A ativação posterior foi concluída em 2026-11-05: envio HTTP 200, recebimento no INBOX institucional pelo Message-ID exato, uma única cópia após reenvio e rejeição 422 de e-mail inválido. O formulário foi conferido habilitado em 390 e 1440 px, com campos obrigatórios e telefone opcional. A evidência atual está em `formulario-producao.json`, `formulario-envio-real.png` e `formulario-habilitado-mobile.png`. Credenciais, cookies e tokens de sessão permanecem privados.
