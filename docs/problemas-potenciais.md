# Problemas potenciais e riscos de manutenção

Análise de 5 de novembro de 2026, referente ao commit-base `d506e55` e à implementação local. Este arquivo registra observações por leitura e checagens estruturais; não houve nova execução em navegador, PHP/SMTP ou produção nesta rodada. O alcance e as evidências anteriores estão em [Validação](validacao.md).

Os antigos pontos de prévia — oito projetos, `noindex`, briefing apenas local, contato ausente e depoimentos reservados — **não descrevem a versão atual**. Há 14 projetos, indexação pública, e-mail alternativo, backend SMTP e evidência anterior de recebimento real. Esses pontos não são apresentados como defeitos pendentes.

## Classificação

**Média** indica impacto relevante em recuperação do contato, operação ou implantação. **Baixa** indica ajuste de qualidade, manutenção ou acessibilidade a avaliar. Nenhum item abaixo foi classificado como incidente de produção ou vulnerabilidade crítica demonstrada.

“Confirmado no código” significa que a lógica ou ausência descrita foi verificada nos arquivos. “Condicionado” significa que o impacto depende da falha, configuração ou mudança indicada; não demonstra que ela esteja ocorrendo em produção.

| ID | Assunto | Classificação | Prioridade |
| --- | --- | --- | --- |
| P01 | Preparação do contato sem timeout ou retentativa | Limitação confirmada no código; impacto em falha transitória | Média |
| P02 | Rejeição de DATA pode bloquear retentativa como incerta | Política conservadora confirmada; cenário SMTP condicionado | Média |
| P03 | Envios pendentes/incertos sem reconciliação automática | Limitação operacional conhecida | Média |
| P04 | Extensões PHP não declaradas pelo aplicativo no Composer | Lacuna de requisitos confirmada | Média |
| P05 | Limites por IP dependem do endereço fornecido pelo proxy | Risco condicionado à infraestrutura | Média |
| P06 | Vendor privado atualizado fora do conjunto de rollback | Risco condicionado à implantação/dependências | Média |
| P07 | Publicação por arquivo pode misturar versões temporariamente | Limitação do deploy | Média |
| P08 | Arquivos retirados do Git podem continuar publicados | Risco condicionado à remoção de arquivos | Média |
| P09 | Cache com caminhos estáveis pode conservar recursos antigos | Risco condicionado à atualização | Baixa |
| P10 | Testes não cobrem concorrência e estados operacionais importantes | Lacuna de cobertura confirmada | Média |
| P11 | Telefone aceita pontuação sem dígitos | Validação permissiva confirmada | Baixa |
| P12 | Mensagem de timeout promete deduplicação sem explicitar limites | Comunicação mais ampla que o mecanismo | Baixa |
| P13 | Configuração legada sem efeito e conteúdo duplicado | Risco de manutenção | Baixa |
| P14 | Navegação móvel sem alternativa quando scripts não executam | Limitação de resiliência | Baixa |
| P15 | Animação contínua sem pausa na interface | Potencial barreira de acessibilidade | Baixa |

## P01 — Preparação do contato sem timeout ou retentativa

**Evidência:** [site.js, linhas 186–199](../dist/site.js#L186) faz o GET sem `AbortController`; nas [linhas 255–264](../dist/site.js#L255), o observer é desconectado antes da preparação. O timeout de 45 segundos existente aplica-se somente ao POST.

**Consequência:** um GET pendurado mantém o botão desabilitado até o navegador/rede encerrar a espera. Se o primeiro GET falhar transitoriamente, não há nova tentativa na interface, mesmo que o serviço se recupere. A recarga reinicia a preparação; o e-mail alternativo continua disponível.

**Ação sugerida:** acrescentar prazo ao GET e uma ação explícita de tentar novamente, com estado acessível e preservação dos campos. Considerar também recuperação de CSRF/sessão expirada, hoje orientada por recarga.

**Como verificar:** simular GET pendurado, primeira resposta com falha e recuperação posterior; conferir estado, prazo e possibilidade de nova tentativa sem perder o texto.

## P02 — Rejeição do comando DATA pode virar resultado incerto

**Evidência:** [contact-app.php, linhas 125–127](../dist/api/contact-app.php#L125) define `dataStarted = true` antes de `parent::data()`. O tratamento nas [linhas 154–160](../dist/api/contact-app.php#L154) usa esse sinal para classificar toda falha a partir desse ponto como `uncertain`.

**Consequência condicionada:** se o SMTP rejeitar o comando DATA antes de receber o corpo, o código pode bloquear a retentativa mesmo com uma rejeição confirmada. A política protege contra duplicidade, mas agrupa essa situação com perda de confirmação após transmissão. O registro permanece sujeito à janela de 24 horas e à limpeza oportunista.

**Ação sugerida:** distinguir rejeição confirmada antes da transmissão de ausência de confirmação depois dela, preservando o bloqueio conservador quando o resultado for realmente desconhecido.

**Como verificar:** usar SMTP sintético que rejeita DATA e outro que encerra a conexão após receber o corpo; conferir estados, mensagens e retentativas separadamente. O teste atual cobre o segundo cenário, não o primeiro.

## P03 — Pendências exigem reconciliação operacional

**Evidência:** reserva `pending` é confirmada antes do SMTP em [contact-app.php, linhas 113–115](../dist/api/contact-app.php#L113); estados `pending` e `uncertain` retornam 409 na linha 106. Falha ao registrar o resultado pode conservar `pending`, conforme as linhas 154–157. Não há fila, worker ou ferramenta administrativa de reconciliação.

**Consequência:** encerramento do processo ou falha de estado pode bloquear uma solicitação até verificação humana ou expiração/limpeza. A limpeza não é agendada: depende de outro POST válido alcançar essa fase. Isso não significa que o conteúdo esteja em uma fila que será enviada depois.

**Ação sugerida:** complementar o runbook com procedimento de identificar a referência, conferir caixa/provedor e reconciliar o estado somente após determinar o resultado. Avaliar sinalização operacional de pendências antigas sem registrar conteúdo pessoal.

**Como verificar:** interromper o processo após a reserva, simular falha de atualização e exercitar o procedimento de diagnóstico em ambiente isolado. Nunca liberar reenvio apenas porque o visitante não viu confirmação.

## P04 — Requisitos de extensões PHP incompletos no manifesto

**Evidência:** [server/composer.json](../server/composer.json) declara PHP e PHPMailer, mas não as extensões usadas diretamente pelo aplicativo. [contact-app.php, linhas 10–29](../dist/api/contact-app.php#L10) usa mbstring e PDO/SQLite; o envio exige TLS/OpenSSL. O GET das linhas 49–66 confere configuração e autoload, sem abrir SQLite ou SMTP e sem verificar todas as extensões.

**Consequência condicionada:** instalar o que o manifesto declara não garante que outro ambiente execute o POST. Um GET pode habilitar a interface antes de surgir uma falha de execução ou indisponibilidade de estado/envio. Os documentos existentes registram as extensões no ambiente publicado; não foi demonstrada ausência delas em produção.

**Ação sugerida:** declarar os requisitos de extensões do aplicativo, documentar permissões e verificar ambiente/estado antes de considerar uma instalação operacional. Manter distinta a prontidão estrutural do GET e a saúde real do SMTP.

**Como verificar:** instalação limpa com os requisitos declarados, lint PHP e teste integrado; conferir comportamento controlado quando uma extensão ou permissão necessária estiver ausente.

## P05 — Identidade do IP depende da infraestrutura

**Evidência:** [contact-app.php, linha 94](../dist/api/contact-app.php#L94) calcula HMAC exclusivamente de `REMOTE_ADDR`; os limites por IP são aplicados nas linhas 107–109. A documentação de publicação registra borda Cloudflare/Hostinger.

**Consequência condicionada:** se o servidor entregar um endereço de proxy compartilhado em `REMOTE_ADDR`, visitantes independentes podem compartilhar o limite de cinco tentativas por hora e a identidade usada na deduplicação. Não foi verificado nesta rodada como a infraestrutura restaura esse endereço.

**Ação sugerida:** confirmar o endereço observado no servidor e configurar restauração de IP somente a partir de proxies confiáveis no nível adequado. Não trocar diretamente por um cabeçalho arbitrário controlável pelo visitante.

**Como verificar:** requisições sintéticas de origens independentes e inspeção técnica sanitizada da identidade efetivamente usada, sem publicar IPs dos visitantes.

## P06 — Vendor privado não acompanha o rollback da aplicação

**Evidência:** [deploy.sh, linhas 19–24](../scripts/deploy.sh#L19) guarda `public_html` e a configuração SMTP; a [linha 29](../scripts/deploy.sh#L29) atualiza `.private/vendor/` diretamente antes da validação/publicação final. O script não cria backup correspondente da biblioteca privada.

**Consequência condicionada:** uma atualização de dependências ou falha intermediária pode deixar o backend anterior usando vendor novo. Restaurar apenas o backup de `public_html` e a configuração não recompõe necessariamente a dependência anterior.

**Ação sugerida:** versionar vendor por release e ativar o conjunto coerente, ou incluir biblioteca e lockfile correspondente no plano de backup/restauração. Documentar qual versão privada acompanha cada release.

**Como verificar:** ensaio de atualização e rollback com dependência alterada, conferindo aplicação, lockfile e biblioteca efetivamente carregada.

## P07 — Substituição da aplicação não é uma troca única

**Evidência:** [deploy.sh, linhas 37–40](../scripts/deploy.sh#L37) usa `rsync --delay-updates` para os arquivos e rename apenas para `.htaccess`. A configuração já publicada continua servindo solicitações durante a transferência/substituição.

**Consequência possível:** `--delay-updates` reduz a janela de transferência incompleta, mas as substituições continuam ocorrendo por arquivo. Solicitações durante a troca podem receber HTML, scripts e PHP de revisões diferentes, sobretudo em mudanças de contrato.

**Ação sugerida:** avaliar ativação por diretório/link de release quando a hospedagem permitir, ou definir uma estratégia de compatibilidade e janela controlada para mudanças acopladas. Descrever o limite sem chamar a implantação inteira de atômica.

**Como verificar:** tráfego de teste durante uma implantação de versões com contrato alterado, incluindo rollback. Não realizar esse ensaio diretamente em produção sem planejamento operacional.

## P08 — Remoções no Git não removem arquivos no destino

**Evidência:** os rsyncs de [deploy.sh, linhas 27 e 37](../scripts/deploy.sh#L27) não usam exclusão. O roteamento raiz aceita caminhos em `assets/` e `api/`, em [.htaccess, linha 18](../.htaccess#L18).

**Consequência condicionada:** preservar arquivos alheios ao projeto também conserva arquivos antigos da aplicação. Um endpoint removido do Git pode permanecer disponível no diretório remoto e continuar roteável. Não há evidência de endpoint obsoleto exposto atualmente.

**Ação sugerida:** manter manifesto dos arquivos gerenciados e remover somente os antigos pertencentes à aplicação, ou servir uma release isolada. Evitar exclusão indiscriminada do checkout ou de conteúdo alheio.

**Como verificar:** retirar um endpoint sintético em ambiente de ensaio e conferir que a URL deixa de executá-lo depois da atualização.

## P09 — Cache pode conservar recursos substituídos

**Evidência:** [.htaccess, linhas 35–40](../.htaccess#L35) define uma hora para CSS/JS e 30 dias para WebP/PNG. Os nomes/URLs dos recursos são estáveis e o HTML é revalidado sem versionar automaticamente suas dependências.

**Consequência possível:** trocar o conteúdo de um mesmo caminho pode deixar visitantes com asset antigo até a expiração, combinando HTML novo com script/estilo anterior. O cuidado inclui cache do navegador e da borda.

**Ação sugerida:** usar nomes com hash ou versão de release nos recursos, ou documentar uma estratégia compatível de expiração/invalidação. Não depender apenas de recarga do documento principal.

**Como verificar:** abrir a versão anterior com cache, publicar uma alteração e conferir os recursos recebidos sem limpar manualmente o navegador.

## P10 — Lacunas na cobertura de testes

**Evidência:** [tests/contact_integration.py](../tests/contact_integration.py) testa duplicidade sequencial, falha de autenticação, desconexão após o corpo e limite por IP. O servidor PHP da linha 64 não inicia workers adicionais; não há cenário concorrente, apesar da importação de `concurrent.futures`. [browser-qa.cjs](../scripts/browser-qa.cjs) simula a API para testar estados da interface.

**Consequência:** a suíte não demonstra concorrência do backend, limite global, expiração, falha de SQLite, rejeição pré-corpo de DATA ou reconciliação de `pending`. Os 43 checks de navegador e resultados automatizados de acessibilidade não cobrem esses cenários.

**Ação sugerida:** priorizar testes desses estados conforme a evolução do contato e da implantação, mantendo SMTP sintético e processos realmente concorrentes quando necessário. Complementar com a recuperação do GET inicial.

**Como verificar:** relacionar cada novo cenário ao comportamento esperado e ao estado persistido. Não confundir múltiplos cliques bloqueados no frontend com concorrência entre processos do servidor.

## P11 — Telefone pode conter apenas pontuação

**Evidência:** a expressão em [site.js, linha 213](../dist/site.js#L213) e [contact-app.php, linha 88](../dist/api/contact-app.php#L88) aceita sete a 30 caracteres da classe permitida, sem exigir dígitos. Por exemplo, `-------` satisfaz a expressão.

**Consequência:** o campo opcional pode ser aceito sem representar um contato utilizável. Não foi identificado efeito de segurança por esse comportamento.

**Ação sugerida:** conferir a quantidade de dígitos após normalização, mantendo o campo opcional e uma regra adequada ao público atendido. Evitar prometer que formato válido comprova existência do número.

**Como verificar:** campo vazio, números com formatação e entradas formadas apenas por sinais, tanto na interface quanto no servidor.

## P12 — Garantia visual de duplicidade é absoluta demais

**Evidência:** o timeout em [site.js, linha 244](../dist/site.js#L244) informa que “a mesma solicitação não será enviada duas vezes”. A busca em [contact-app.php, linhas 99–106](../dist/api/contact-app.php#L99) depende de UUID ou de conteúdo/IP dentro da retenção e do estado preservado no banco.

**Consequência:** novo UUID com outro IP, expiração dos registros ou perda do banco podem permitir novo envio. Recarregar a página também perde a referência do cliente, embora conteúdo/IP iguais ainda possam ser reconhecidos na janela. A proteção implementada reduz duplicidade; não é garantia irrestrita.

**Ação sugerida:** ajustar a mensagem para orientar a retentativa com a proteção existente, explicitando o caminho por e-mail quando o resultado for incerto. Preservar o mecanismo de idempotência.

**Como verificar:** comparar a comunicação com os cenários reais de UUID, IP, retenção e perda/recuperação do estado.

## P13 — Configuração legada e referências editoriais duplicadas

**Evidência:** [projetos.js, linhas 1–5](../dist/projetos.js#L1) declara `siteConfig.email`, `whatsapp` e `testimonials`, sem consumo pelo `site.js` atual. Endereços, contatos, capturas e textos também aparecem diretamente no HTML/PHP; a seção de demonstrações não é inteiramente gerada a partir do catálogo.

**Consequência possível:** um mantenedor pode editar a configuração legada e esperar uma alteração que não ocorre, ou atualizar a ficha sem atualizar seu destaque estático. Não foi constatada divergência entre esses conteúdos no estado atual.

**Ação sugerida:** remover ou marcar explicitamente os campos sem efeito e decidir uma fonte editorial consistente para dados compartilhados. Enquanto houver duplicação, usar o roteiro de manutenção para revisar todos os locais.

**Como verificar:** alteração controlada de contato/captura/texto, conferindo ficha, destaque, links, política e destinatário conforme aplicável.

## P14 — Menu móvel sem alternativa de navegação por links

**Evidência:** [styles.css, linhas 293–297](../dist/styles.css#L293) esconde os links até `.is-open`; a classe depende de [site.js, linhas 125–144](../dist/site.js#L125). O `<noscript>` fornece alternativas para portfólio/contato, mas não para esse menu.

**Consequência:** sem execução dos scripts, o menu móvel não abre. Rolagem, conteúdo, links disponíveis no corpo e e-mail permanecem acessíveis; não é uma falha total do site.

**Ação sugerida:** manter uma navegação inicial funcional e recolhê-la após inicialização ou oferecer fallback equivalente.

**Como verificar:** tela até 640 px com JavaScript desativado e, separadamente, com falha de carregamento de script. `<noscript>` não cobre falhas com JavaScript habilitado.

## P15 — Movimento contínuo sem controle próprio

**Evidência:** [styles.css, linhas 79–82](../dist/styles.css#L79) define animações infinitas; as regras de movimento reduzido existem nas linhas 359–361 e 466. Não há controle de pausa na interface.

**Consequência possível:** visitantes sensíveis a movimento que não tenham a preferência de sistema ativa não podem interromper a animação pela página. As auditorias automatizadas registradas não substituem essa avaliação manual.

**Ação sugerida:** avaliar estado estático, animação finita ou pausa acessível, preservando `prefers-reduced-motion`. Este item não determina conformidade global de acessibilidade.

**Como verificar:** preferência de movimento ativada/desativada e avaliação manual por teclado/tecnologia assistiva da solução escolhida.

## Outros cuidados de manutenção

- **Conteúdo editorial confiável:** cartões, capas, detalhes e galerias usam interpolação em `innerHTML` ([site.js](../dist/site.js), linhas 17–63, 98 e 110). Hoje são dados locais versionados e não recebem os campos do visitante. Se vierem de fonte externa, rever a construção do DOM e a validação de URLs antes de integrar; não foi demonstrada exploração pelo formulário atual.
- **CSP e JSON-LD:** o hash atual corresponde ao script embutido. Alterar o JSON-LD exige atualizar as duas `.htaccess`; caso contrário, a política pode bloquear esse script. Não ampliar a política de scripts como substituto da atualização correta.
- **Catálogo curto:** o rótulo de expansão já é dinâmico, mas a visibilidade na linha 68 de `site.js` ainda não verifica se há itens ocultos. Uma lista futura com quatro ou menos pode exibir botão sem revelar novos resultados.
- **Compatibilidade:** `showModal()`, `crypto.randomUUID()`, fetch e seletores modernos exigem uma matriz de suporte. A suíte usa Chromium; não comprova outros motores, WebViews ou aparelhos físicos.
- **Atualização editorial:** ano do rodapé, datas da política/sitemap e maturidade dos sistemas são literais e precisam acompanhar mudanças reais.

Não foram acessadas credenciais ou infraestrutura para confirmar esses riscos em produção. Os registros antigos de 503 e as pendências da versão inicial não devem ser usados como prova de defeito atual. A próxima revisão deve atualizar este arquivo com o cenário executado, a versão e a evidência de resolução ou confirmação.
