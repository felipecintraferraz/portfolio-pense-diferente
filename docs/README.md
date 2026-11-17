# Documentação do projeto

Na branch `vercel`, a operação atual usa Next.js/Node.js e PostgreSQL. Consulte [Vercel](vercel.md), [Manutenção e publicação](manutencao-e-publicacao.md) e o [README atual](../README.md). A análise de Apache/PHP abaixo é histórica e não descreve o runtime desta branch.

Análise consolidada em **5 de novembro de 2026**, referente ao commit **`d506e55`**. O repositório foi atualizado durante a leitura; os documentos desta análise foram revistos para refletir a versão expandida, com 14 projetos e backend de contato PHP/SMTP.

## Estado atual após a integração

A análise abaixo é histórica, do commit indicado. A fonte atual de HTML está em `site/`, com geração por `node scripts/build-site.mjs`; CSS, catálogo e scripts continuam em `dist/`. As páginas de serviços/cases/guias, o tracker próprio e as evidências posteriores estão no [README atual](../README.md) e em [SEO e mensuração](seo/plano-seo.md). O deploy de produção continua sendo `scripts/deploy.sh`. O ativador `scripts/activate-release.sh` tem testes de alternância de ponteiro, mas sua adoção em produção exige alinhar o roteamento e o vendor de cada release; ele não substitui automaticamente o fluxo vigente.

## Visão geral

A Pense Diferente se apresenta como estúdio de tecnologia de Juiz de Fora, com atendimento remoto para pequenos negócios no Brasil. O site apresenta serviços, projetos web e exemplos de automações/IA, conduzindo o visitante a uma solicitação comercial.

A aplicação combina frontend sem framework ou build, em HTML/CSS/JavaScript, com uma API PHP que valida e encaminha o contato por SMTP autenticado. SQLite privado guarda somente informações de proteção e estado de envio. Os sistemas do portfólio são conteúdo demonstrativo: não são executados nem hospedados por esta aplicação.

A versão atual contém oito sites públicos e seis sistemas particulares, quatro frentes comerciais, duas demonstrações com capturas ampliáveis, página de privacidade e configuração de indexação pública. O e-mail institucional é o canal de contato. Os documentos existentes registram ativação SMTP e recebimento real em produção em 5 de novembro; esta análise não repetiu esse envio.

## Guia de leitura

| Documento | Conteúdo |
| --- | --- |
| [Cookies e privacidade](cookies-e-privacidade.md) | Popup, consentimento por finalidade, percurso do contato, .env para GA4/Clarity e validação |
| [Contexto e funcionalidades](funcionalidades.md) | Jornada, 14 projetos, categorias, maturidade, demonstrações, galerias e contato |
| [Arquitetura e dados](arquitetura.md) | Componentes, inicialização, contratos editoriais, integração frontend/backend e implantação |
| [API de contato](api-contato.md) | GET/POST, validação, códigos HTTP, sessão, proteção e estados de envio |
| [Manutenção e publicação](manutencao-e-publicacao.md) | Execução local, alterações de conteúdo, dependências, cache e roteiro operacional |
| [Validação e evidências](validacao.md) | Checagens desta análise, testes disponíveis e interpretação dos relatórios existentes |
| [Problemas potenciais](problemas-potenciais.md) | Achados separados por prioridade, evidência, condição e ação sugerida |

## Documentos operacionais já existentes

Estes arquivos foram preservados e complementam a análise:

- [Contato e operação](contato-e-operacao.md): configuração privada, provedor, ativação e operação do envio.
- [Diagnóstico e fontes dos cases](diagnostico-e-fontes.md): revisões dos projetos de origem, justificativas editoriais e contexto da expansão.
- [Publicação e restauração](publicacao.md): infraestrutura específica, deploy, backups, roteamento e correções de borda.
- [Relatório de entrega](relatorio-entrega.md): mudanças e evidências da rodada de expansão/publicação.

## Fontes e limites

O [README da raiz](../README.md), os arquivos de [dist](../dist/), [server](../server/), [scripts](../scripts/) e [tests](../tests/) sustentam as descrições. Os relatórios estão em [revisao](../revisao/README.md) e [revisao/expansao](../revisao/expansao/README.md).

Nesta rodada foram conferidos sintaxe JavaScript/Python/Shell, estrutura HTML, catálogo, referências locais, JSON e correspondência entre o hash do JSON-LD e as políticas CSP. Não houve nova validação em navegador, indisponível nesta sessão, nem execução PHP/SMTP, pois PHP, Composer e vendor não estavam disponíveis no ambiente. Não houve acesso a credenciais, envio externo ou implantação. O documento de validação distingue as checagens atuais das evidências registradas anteriormente.
