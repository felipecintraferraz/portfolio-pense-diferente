# Pense Diferente · site institucional

Site implementado a partir do protótipo aprovado, preservando arquitetura, identidade visual, oito projetos, fichas, filtros, transições e responsividade. O projeto usa HTML, CSS e JavaScript, com fontes e imagens locais. Não precisa de instalação nem de build.

## Abrir e editar

Abra `dist/index.html` no navegador. Para trabalhar com um servidor local, execute na raiz do projeto:

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory dist
```

Acesse `http://127.0.0.1:8081`. Se a porta estiver ocupada, escolha outra porta livre.

| Arquivo | Conteúdo |
| --- | --- |
| `dist/index.html` | Página, seções, navegação, contato e estrutura das fichas |
| `dist/styles.css` | Cores, tipografia, composição, responsividade e movimento |
| `dist/projetos.js` | Oito projetos, dados de contato e depoimentos |
| `dist/site.js` | Filtros, fichas, menu móvel e geração da mensagem |
| `dist/assets/` | Imagens, marca provisória, fontes e licenças |

## Validação e capturas

Validação em Google Chrome 151, com 64 verificações aprovadas de navegação, fichas, filtros, formulário, menu móvel e conteúdo. Layout conferido em 14 larguras, de 320 a 1920 px. As telas de celular foram simuladas no navegador.

O relatório e as capturas estão em [`revisao/`](revisao/README.md). Os dados dos oito projetos e o JavaScript de comportamento foram preservados do protótipo.

## Ajustes da implementação

- Rodapé com “© 2026 Pense Diferente Ltda. Todos os direitos reservados.” abaixo da localização, mantendo a marca e o link de retorno.
- Capa sem a legenda superior “FIG. 01 — PENSE DIFERENTE” e seu traço. Ilustração animada e legenda inferior preservadas.
- Cabeçalho desktop com navegação imediatamente após a marca e botão comercial à direita. Menu recolhível no celular, com fechamento após selecionar um link.
- Destino `#topo` no início do documento para o retorno pela marca e pelo rodapé.

## Arquitetura preservada

- A capa posiciona a criação de sites para pequenos negócios como porta de entrada.
- O portfólio apresenta quatro projetos primeiro e permite abrir todos os oito. Os filtros separam sites institucionais, páginas de venda e lojas/plataformas. Cada ficha traz objetivo, abordagem e link público.
- A oferta apresenta três frentes. Presença cobre site, campanha e Perfil da Empresa no Google. Operação cobre sistemas e plataformas. Integrações cobre automações e conexão entre ferramentas. Os exemplos por setor contemplam serviços, comércio e alimentação.
- Quem somos apresenta o estúdio, as três etapas do processo e o espaço dos depoimentos.
- Os atalhos de serviço pré-selecionam o assunto do briefing. Durante a revisão, o formulário prepara um texto no navegador para copiar.

## Pontos para decidir antes da publicação

- **Marca e voz.** O símbolo, a arte vetorial, a paleta e a chamada da capa seguem o protótipo aprovado.
- **Casos.** As capas são composições editoriais com imagens das páginas de origem. Os textos descrevem o que se observa nos sites públicos. Confirme a participação exata da Pense Diferente em cada projeto, o uso das imagens e qualquer resultado que se queira documentar. Os endereços fornecidos responderam durante a revisão, incluindo o Clube dos Magnatas.
- **Prova social.** Substitua o espaço reservado por relatos autorizados. Em `siteConfig.testimonials`, cada item recebe `quote`, `name` e `company`. Se a página for publicada antes disso, oculte o bloco vazio.
- **Canal comercial.** Preencha `siteConfig.whatsapp` com o número comercial em formato internacional, incluindo o código do país e o DDD. A ação passa a abrir uma conversa com texto preenchido para revisão. Confirme a mensagem e o destino em produção.
- **Preço.** A faixa discutida de R$ 500–700 ficou fora da página institucional nesta rodada. A decisão sobre preço público e escopo do pacote de entrada fica para a aprovação comercial.
- **Publicação.** A página está marcada com `noindex,nofollow` para revisão. Remova a marcação quando o domínio e o conteúdo forem aprovados para indexação. Planeje privacidade e medição conforme os canais adotados na versão pública.

## Imagens usadas nas capas

| Projeto | Origem da imagem |
| --- | --- |
| Linave Vieira | https://www.linavevieira.med.br/images/responsive/doctor-portrait-800.webp |
| Nagomi | https://nagomi.net.br/assets/brand/15_mockup_caneca.webp |
| AutoKar | https://autokarjf.com.br/assets/images/fachada-autokar-960.png |
| Clube dos Magnatas | https://clubedosmagnatas.com.br/profile.jpg |
| Rota do Faturamento | https://lsmarketingdigital.com.br/rota-do-faturamento/assets/leonardo-santos-recorte.png |
| Código DPV | https://codigo-dpv.lsmarketingdigital.com.br/assets/codigo-dpv-capa.png |
| Nautubone | https://nautubone.me/assets/nautubone-front.png |
| Varixly | https://varixly.com/assets/varix-pack.png |

As fontes Manrope e Space Grotesk incluem os termos SIL Open Font License junto aos arquivos.
