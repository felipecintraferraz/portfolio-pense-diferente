# Revisão local

Prévia: http://127.0.0.1:8081, com o servidor iniciado conforme o README da raiz.

Validação realizada em 4 de novembro de 2026, no Google Chrome 151 em modo headless. Desktop em 1440 × 1000 e celular simulado em 390 × 844 nas capturas. A inspeção de layout também incluiu 320, 360, 375, 430, 640, 641, 700, 768, 820, 1024, 1280 e 1920 px.

As 64 verificações aprovadas constam em [validacao-navegador.json](validacao-navegador.json): quatro projetos iniciais e expansão dos oito, todos os filtros, abertura e fechamento de todas as fichas em desktop e celular, conteúdo e links das fichas, âncoras, CTA, retorno ao início, fechamento do menu por link e Escape, pré-seleção do serviço e geração local do briefing. O relatório também registra as dimensões do cabeçalho e do rodapé. A inspeção visual confirmou o agrupamento do cabeçalho e a leitura dos direitos autorais nas duas telas.

O movimento suave e as animações foram desativados apenas no documento temporário de testes de interação para estabilizar as medidas; as animações da ilustração foram verificadas antes disso. O site e as capturas mantêm o movimento original.

| Tela | Desktop | Celular |
| --- | --- | --- |
| Capa e cabeçalho | [Abrir](desktop-capa.png) | [Abrir](celular-capa.png) |
| Rodapé | [Abrir](desktop-rodape.png) | [Abrir](celular-rodape.png) |
| Ficha | [Abrir](desktop-ficha.png) | [Abrir](celular-ficha.png) |
| Menu aberto | — | [Abrir](celular-menu.png) |

WhatsApp e depoimentos continuam configuráveis em `dist/projetos.js`, por `siteConfig.whatsapp` e `siteConfig.testimonials`. Os campos seguem vazios, aguardando os dados reais. O formulário gera a mensagem localmente até que o número comercial seja informado.
