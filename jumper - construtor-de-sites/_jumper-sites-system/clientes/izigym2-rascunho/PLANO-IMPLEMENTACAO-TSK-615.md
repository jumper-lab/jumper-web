# IZI GYM · Plano de implementação local da TSK-615

Revisão de 1º de dezembro de 2026. O briefing descreve a passagem de um site de Alto de Pinheiros para um site de rede. A primeira rodada deve resolver a escolha de unidade, a escolha de plano e o encaminhamento para matrícula. Esse trabalho também cria a base para o marketing cadastrar novas unidades, campanhas e eventos sem alterar código.

[Abrir a prévia local](http://127.0.0.1:4178/) · [Briefing e mapa do site](</Users/marajah/Downloads/Briefing — Novo site IZI GYM (refinado)-6264167d.docx>) · [Tarefa TSK-615](https://app.notion.com/p/415db60949688114bce7c9f5c970cce7)

## 1. Análise do briefing e da prévia

A prévia gera 11 páginas HTML e já cobre a navegação principal e as três unidades do mapa do briefing. A maior distância até o site de rede está nos dados por unidade, na matrícula, no recebimento de cadastros e na operação editorial. [Estrutura da prévia](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/build.mjs>) · [Notas sobre os conteúdos e as imagens](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/README.md>)

O briefing define quatro percursos. Quem chega por anúncio precisa encontrar plano, oferta e matrícula. Ex-alunos precisam consultar condições para voltar e ter acesso ao WhatsApp. Alunos e usuários de TotalPass ou Wellhub precisam confirmar horários, rota e regras da unidade. Candidatos a franquia precisam entender o negócio antes de preencher o formulário de qualificação.

| Área | O que existe na prévia | O que falta implementar |
| --- | --- | --- |
| Home e rodapé · §6.1 | Hero em tela cheia, três planos, unidades por cidade, protocolos, carrosséis, vídeo, 12 perguntas de FAQ e acesso à matrícula. | Campanha editável no hero, próximo IZI Run com data e inscrição, avaliações reais do Google, conferência das 11 perguntas legadas pedidas no briefing e caminhos de atendimento e horários das unidades no rodapé. |
| Planos · §§6.2 e 7 | Cards ONE, PRIME e GO, comparativo básico e preços compartilhados. A seleção na Home muda o rótulo. O PRIME abre o checkout do Pacto com unidade e plano de Alto de Pinheiros. O ONE abre a lista de planos dessa unidade. | Compartilhar seleção entre as páginas, ligar a combinação unidade e plano ao destino correspondente, detalhar inclusões e pagamento, automatizar vigência das ofertas e confirmar GO. |
| Unidades · §§6.3 e 7 | Filtro por cidade e páginas para Alto de Pinheiros, Parque 10 de Novembro e Djalma Batista. Alto tem horários, endereço e galeria. Parque 10 tem imagem identificada. Djalma usa foto institucional sinalizada. | Mapa geral e por unidade, rotas, fotos identificadas, horários e contatos verificados de Manaus, status, estrutura, planos e regras de TotalPass e Wellhub por unidade. |
| Protocolos e eventos · §§6.4–6.5 | Páginas de Longevidade, GLP-1 Training e eventos, com conteúdo introdutório. | Conteúdo aprovado, FAQ e inscrição por protocolo. Próximo IZI Move com programação e inscrição, agenda, histórico com fotos e parceiros, e destaque ao IZI Run na Home. |
| Franquias · §6.6 | Apresentação inicial e formulário demonstrativo. | Proposta, história, fundadores, modelo, números aprovados, perfil, suporte e FAQ. Completar os campos de qualificação e validar a entrega para expansão. |
| Operação e lançamento · §§6.7–10 | HTML com conteúdo, assets locais, favicon IZI, WhatsApp flutuante global e prévia com `noindex`. | Páginas de apoio, política de privacidade, consentimento, UTMs, medição, CMS, SEO local, redirecionamentos, QA e homologação. |

[Home](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/home.mjs>) · [Páginas internas](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/pages.mjs>) · [Dados dos planos](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/plans.mjs>) · [Interações](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/site.js>)

**Verificação local.** As 11 rotas responderam no servidor local e os links internos verificados resolveram. O teste no Chromium confirmou a ordem responsiva dos planos, a abertura e o fechamento do menu, o retorno da barra de matrícula fora dos planos e o WhatsApp visível durante a rolagem testada. O botão atual usa um ícone vetorial. A nitidez em telas de alta densidade e o comportamento no Safari do iPhone ainda precisam de uma verificação visual.

### Decisões de layout e conteúdo

- Usar o hero fotográfico em 100vh com enquadramento responsivo e hierarquia atual. A campanha prevista no briefing entra como conteúdo editável desse hero, incluindo condições e vigência.
- Manter o PRIME primeiro no celular e no centro no desktop. No celular, o topo tem o menu, e o CTA de matrícula fica na barra inferior e recolhe ao entrar nos planos. O Instagram pode entrar no painel do menu móvel e no topo do desktop, além do rodapé. Manter o WhatsApp acessível em todas as páginas.
- O comparativo móvel usa linhas empilhadas. O briefing descreve cartões deslizantes. Completar os dados primeiro e testar os dois formatos localmente com o mesmo conteúdo antes de decidir.
- Usar a areia atual `#F3EBDF` na rodada local. O briefing pede confirmar esse tom frente a `#E6DDC9`. Validar contraste de cada estado do laranja IZI `#DC4405` e o uso dos patterns Z e Linhas. O briefing define GC North Sans Semibold para títulos, Obviously Wide Medium para subtítulos, rótulos e botões, e Obviously Light para texto corrido. Incorporar as fontes web licenciadas e testar em um dispositivo sem fontes instaladas.

[Identidade e referências no briefing, §9](</Users/marajah/Downloads/Briefing — Novo site IZI GYM (refinado)-6264167d.docx>) · [Estilos locais](</Volumes/Seagate Backup Plus Drive/_JUMPER/GitHub/jumper-web/jumper - construtor-de-sites/_jumper-sites-system/clientes/izigym2-rascunho/styles.css>)

## 2. Sequência de implementação local

### P0 · Base de unidades, planos e matrícula

1. Definir uma fonte de dados única para `Unidade`, `Plano`, `Oferta` e o vínculo comercial entre unidade e plano. Centralizar horários, contato, status e imagens. Gerar páginas, filtros, cards e seletores a partir dos mesmos dados. Preservar preço comum na rede e permitir destino de matrícula por unidade e plano.
2. Usar essa seleção na Home, no comparativo, na página de unidade e no CTA global. O CTA global abre a escolha de unidade e plano. Os CTAs específicos carregam o contexto que a pessoa já escolheu. Configurar os destinos disponíveis de Alto de Pinheiros como provisórios e explicitar no próprio CTA quando o destino for Pinheiros para uma seleção de Manaus. Confirmar com o Pacto o link direto do ONE, a aceitação de UTMs, o ambiente de teste e o retorno de pagamento.
3. Unificar valores, inclusões, regras de cobrança, permanência, selo e texto legal. Completar o comparativo e a FAQ de planos a partir desses dados. A prévia fixa o fim da campanha PRIME em 30/12/2026. Modelar início, fim e oferta aplicável após essa data, com preço e cupom aprovados pelo comercial. Manter o IZI GO como “Sob consulta” até receber condições aprovadas.

**Aceite local.** Da Home, chegar à página da unidade em até dois cliques. Com unidade e plano definidos, abrir o destino de matrícula em um clique, conforme o mapa do briefing. Trocar de unidade mantém os valores e muda os rótulos. O fluxo identifica o destino provisório quando aplicável. Com uma data de teste após o fim da oferta, o preço promocional, o selo e o cupom saem juntos.

### P1 · Unidades, conteúdo e captação

4. Completar o modelo de unidade com endereço, mapa, “Como chegar”, horários, fotos, vídeo, estrutura, planos, agregadores, CTA e WhatsApp local com mensagem pronta. Usar dados confirmados para status e ativar lista de espera ou pré-venda conforme o caso. Manter em Alto de Pinheiros os horários já validados de segunda a sexta das 05h às 23h, sábado das 08h às 18h e domingos e feriados das 08h às 16h. Incluir avaliações reais por Perfil da Empresa no Google e distribuir a galeria da Home entre as unidades com acervo disponível.
5. Completar Longevidade e GLP-1 com público, funcionamento, autoria, FAQ e “Quero participar”. Montar IZI Move, IZI Run, agenda, inscrição e arquivo de edições. Completar a página de franquia com conteúdo de expansão e formulário com nome, WhatsApp, e-mail, cidade, UF, faixa de capital e indicação de sócio.
6. Compartilhar o fluxo dos formulários. A lista de espera, os eventos e os protocolos coletam nome, WhatsApp, e-mail e unidade de interesse. Na prévia, usar dados fictícios e um destino simulado para verificar validação, registro da origem, envio, falha e nova tentativa. Exibir confirmação após o destino aceitar o cadastro. Priorizar o formulário de franquia nesta etapa.

**Aceite local.** Incluir uma unidade fictícia nos dados gera a página, o card e a opção nos seletores. Dados incompletos produzem estados compreensíveis. Cada formulário passa pelos fluxos válido, inválido, erro e nova tentativa. As páginas aceitam dados aprovados de Manaus, protocolos, eventos e expansão sem ajustes de layout.

### P2 · Painel editorial, privacidade e medição

7. Prototipar o painel com WordPress gerenciado e campos estruturados como opção inicial. Avaliar com Stephanie a criação de unidade, a expiração de uma campanha e a publicação de evento. Comparar esforço editorial, custo total, entrega rápida de HTML e integração com o Pacto antes de escolher a plataforma. O painel deve cobrir páginas, fotos, campanhas, preços, benefícios, selos, agenda, FAQ e landing pages. Definir papéis de edição e administração e preparar guia curto e treinamento gravado.
8. Criar modelos de landing pages, regulamentos, privacidade, termos e 404. Acrescentar consentimento nos formulários e escolha de aceitar ou recusar cookies, com controle posterior. Implementar registro e repasse de UTMs de acordo com as regras de privacidade aprovadas.
9. Preservar o GTM `GTM-TGQTFXTN` e combinar com Stamina e Cative o envio para GA4 e Meta. Simular início de matrícula, confirmação de pagamento pelo Pacto, WhatsApp, formulário aceito e clique em “Como chegar”. Usar unidade e plano quando aplicável, sem dados pessoais nos eventos. A confirmação de pagamento exige retorno do provedor e deve ser deduplicada. Vincular a medição aos indicadores do briefing de matrícula paga, leads qualificados de franquia, contatos e solicitações de rota por unidade.

**Aceite local.** Marketing executa as três tarefas do piloto sem alterar código. A recusa impede tags de marketing. Os eventos de teste saem com o contexto esperado. Clicar para abrir o checkout registra início. O pagamento simulado gera conclusão única, inclusive quando o provedor repete o retorno.

### P3 · SEO, qualidade e revisão da prévia

10. Definir rotas legíveis, como `/unidades/alto-de-pinheiros/`, título e descrição por página, canonical, sitemap de produção e dados estruturados `LocalBusiness` por unidade. Preparar o vínculo com o Perfil da Empresa no Google e a tabela de URLs antigas para 301. Testar caminhos de assets e links tanto na raiz local quanto sob `/izigym2/`.
11. Testar a 320, 390, 430, 768 e 1440 px. Cobrir navegação por toque e teclado, contraste de texto e ícones, foco, leitor de tela, movimento reduzido, menu, barra móvel, comparativo, FAQ, carrosséis e rodapé. Verificar nitidez e posição do WhatsApp em diferentes densidades de tela, inclusive com a barra de matrícula e o aviso de cookies visíveis. Verificar Chrome, Safari no iPhone, Edge e Firefox nas versões previstas no briefing. Checar o conteúdo principal com JavaScript desativado.
12. Medir Home, Planos e uma Unidade em perfil móvel no laboratório. Na Home, servir tamanhos adequados com `srcset` e reservar espaço para as imagens que ainda não declaram dimensões. Manter WebP ou AVIF e adiar mídia fora da primeira tela. Medir o custo da rolagem nos carrosséis, no pattern e no rodapé nas duas direções. Repetir na homologação e acompanhar os Core Web Vitals de campo após o lançamento.

**Aceite local.** Links e fluxos passam nas larguras previstas, sem cortes ou rolagem horizontal indesejada. A revisão registra resultado de acessibilidade WCAG 2.1 AA, baseline de desempenho e itens que dependem de dispositivo ou serviço externo. O build local preserva `noindex`.

## 3. Confirmações que liberam a versão de rede

| Responsável a validar | Informação ou acesso necessário |
| --- | --- |
| Operação das unidades | Endereço, horários, coordenadas, status, fotos identificadas, WhatsApp, estrutura, agregadores, Perfil da Empresa no Google e links de matrícula por unidade. |
| Comercial IZI e Pacto | GO, detalhes de cobrança e fidelidade, vigência e regulamento da campanha, destinos por unidade e plano, passagem de UTMs e confirmação do pagamento. |
| Coordenação técnica e eventos | Cargo e autoria de Cinthia, conteúdo revisado de saúde, participação por unidade, datas, locais, inscrições, fotos e parceiros de IZI Move e IZI Run. |
| Expansão | Nomes e números autorizados, investimento, retorno, faturamento, royalties, fundo de marketing, faixas de capital e destino dos leads. |
| Marketing, tecnologia e privacidade | Arquivos e licença web de GC North Sans e Obviously, paleta final, política e termos, destinos dos formulários, acessos aos serviços, regras de consentimento e papéis do painel. |

A próxima entrega para revisão local é **Home → seleção de unidade e plano → destino de matrícula**, com preços compartilhados, três unidades no mesmo modelo e teste de expiração da campanha. P1 pode avançar em paralelo com dados de teste. A homologação fechada em `/izigym2/` é a etapa seguinte à revisão local. A liberação do domínio oficial depende de aprovação, titularidade das contas pela IZI, testes com serviços reais, HTTPS, backups com restauração testada e rotina de atualizações.
