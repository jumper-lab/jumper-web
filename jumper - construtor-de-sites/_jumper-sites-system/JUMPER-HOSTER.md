# Jumper Hoster

O Jumper Hoster reúne o hub e os sites criados pelo Jumper Site Factory. O Worker live (`jumper-hoster`) e o Worker de desenvolvimento (`jumper-hoster-dev`) dividem caminhos específicos do domínio técnico sem mudar os links existentes.

- Hub: `https://site.jumper.dev.br/`
- Worker: `jumper-hoster`
- Endereço de cada cliente: `https://site.jumper.dev.br/[slug]/`
- Registro oficial: `jumper-hoster.registry.json`
- Acesso: o painel raiz é restrito à equipe Jumper; as rotas dos clientes são públicas.

## Nomes e fontes de verdade

- **`jumper-web`** é este repositório. Contém o construtor, o registro `jumper-hoster.registry.json`, o template do hub e o código do Worker `jumper-hoster`.
- **`jumper-hoster`** é o Worker live da Cloudflare: serve a raiz e as áreas compartilhadas de `site.jumper.dev.br`, além dos domínios oficiais configurados em `clientes/rodeio-restaurante/wrangler.jsonc`. Não é um repositório separado.
- **`jumper-hoster-dev`** é o Worker separado que serve somente os caminhos dev explicitamente listados em `clientes/rodeio-restaurante/wrangler.dev.jsonc`. Também usa código do `jumper-web`, mas não publica o hub nem os oficiais.
- **`jumper-site`** é outro repositório (`jumper-lab/jumper-site`), origem do site institucional `jumper.studio`. Sua prévia existente é `jumpersite.vercel.app`. O card no hub contém links; o site institucional não deve ser copiado nem implantado pelo `jumper-hoster` sem um projeto específico para isso.
- **IZI Gym institucional** tem seu código-fonte importado em `clientes/izigym-site/`; o histórico do antigo `jumper-lab/izigym` foi preservado na tag `izigym-source-import-0c1b3b8` deste repositório. A LP Cerro Corá permanece separada em `clientes/izigym-lp/`. Os snapshots de desenvolvimento e oficial usados pelo `jumper-hoster` continuam em `clientes/rodeio-restaurante/cloudflare/snapshots/`; importar ou editar o fonte não os atualiza automaticamente. O repositório antigo permanece disponível até a reconciliação e a troca controlada do processo de build.

## Estado exibido no hub

O painel consulta os commits atuais de `main` em `jumper-web` e `jumper-site`, além do último GitHub Deployment `Production` do `jumper-site` (Vercel), por uma rota autenticada de leitura. A versão ativa do `jumper-hoster` vem do binding nativo `CF_VERSION_METADATA`; os deploys feitos por `npm run deploy:cloudflare` recebem a tag `git-<SHA completo do main>`. Só há indicação de correspondência quando a tag ativa e o SHA atual de `jumper-web` são iguais; para o site institucional, compara-se o SHA do `main` com o último deployment de produção marcado `success`. Sem tag, sem GitHub, sem deployment válido ou com SHAs diferentes, o estado é **não comprovado/diferente**, nunca “sincronizado” por suposição. A correspondência Vercel/GitHub não substitui a checagem de DNS e da resposta real de `jumper.studio`.

**Processos em andamento.** A Sala de Máquinas distingue diferença de versões de trabalho realmente ativo. Quando configurados, webhooks `workflow_run` assinados dos repositórios `jumper-web` e `jumper-site` registram início/fim das execuções no KV exclusivo `JUMPER_HUB_OPERATIONS`; sem a permissão GitHub `admin:repo_hook` e o segredo `JUMPER_HUB_GITHUB_WEBHOOK_SECRET`, a lista de processos informa que essas execuções não são monitoradas, sem inventar um estado de execução nem marcar como falha as fontes que estão funcionando; a publicação de produção da Vercel continua sendo conferida pela leitura do GitHub Deployment a cada 60 segundos. Um endpoint separado, protegido pela senha do hub, consulta os processos registrados a cada 10 segundos. Os comandos `npm run deploy:cloudflare`, `npm run deploy:dev -- --allow=<slug>` e `npm run deploy:dev:worker` criam marcadores temporários das fases dos deploys diretos de `jumper-hoster` e `jumper-hoster-dev`, atualizam-nos durante o processo e removem-nos ao terminar; se um processo travar, o registro expira após 180 segundos sem atualização. Eventos do GitHub, depois de habilitados, são aceitos somente após verificar a assinatura HMAC do segredo do webhook e expiram após 30 minutos caso o evento de conclusão não chegue. O hub apenas **lê** esses sinais e não inicia deploys, não altera sites e não usa IA para atualizar. Uma fonte monitorada indisponível aparece como verificação parcial, nunca como confirmação de que não há trabalho. Comandos `wrangler deploy` executados fora do fluxo, trabalhos ainda locais e PRs apenas abertas não são apresentados como processos ativos; seus eventos concluídos podem continuar nas últimas movimentações. O registro KV contém somente origem, fase, horário, SHA e URL de execução, sem senhas ou dados de clientes.

O painel não lê chats do Codex diretamente: as decisões dos chats devem chegar a uma PR integrada, e o código aprovado deve ser publicado antes de representar uma mudança como ativa. A consulta de estado não modifica assets, D1, Worker, GitHub nem o site institucional. Os cards continuam vindo do registro versionado e precisam de PR + deploy controlado quando sua estrutura mudar.

## Regra operacional e função deste manual

As instruções obrigatórias para agentes estão exclusivamente em [`AGENTS.md`](AGENTS.md#publicação-de-sites-pelo-jumper-hoster). Este arquivo explica a arquitetura, os comandos, as verificações e como investigar uma falha. Ele não é uma segunda fonte de regras. O painel é gerado de `jumper-hoster.registry.json`, que agrupa as versões por cliente; `officialSite` pode ser `null` até existir um site oficial.

O **menu conversacional do construtor** é mostrado no chat quando solicitado. O **formulário de briefing** em `/briefing/` recolhe as informações do cliente; o **site construído** é outra entrega. O primeiro endereço publicado desse site é sua rota de desenvolvimento `/<slug>/` no `jumper-hoster-dev`, não o hub nem o domínio oficial.

## Projetos atuais

- Pão de Queijo Haddock Lobo: desenvolvimento em `/pao-de-queijo-haddock-lobo/` no `jumper-hoster-dev` e site oficial externo em `https://paodequeijohaddocklobo.com.br/`. O formulário de contato do preview aguarda configuração de envio.
- Rodeio: desenvolvimento em `/rodeio/` e oficial em `https://rodeiosp.com.br/`
- IZI Gym: Desenvolvimento 1 em `/izigym/` (cópia independente do oficial, fonte em `clientes/izigym-site-dev/`); Desenvolvimento2 em `/izigym2/` (prévia anterior preservada no snapshot `cloudflare/snapshots/izigym/`); ambos no `jumper-hoster-dev`. O oficial continua em `https://www.izigym.com.br/` no `jumper-hoster`, com fonte separado em `clientes/izigym-site/`.
- Casa Beliê: desenvolvimentos em `/casabelie/`, `/casabelie-2/` e `/casabelie-3/`, e oficial em `https://casabelie.com.br/`
- LP IZI Gym: prévias `/izigym-lp/` (v1) e `/izigym-lp-vilaromana/` (v2 atual); oficial `https://cerrocora.izigym.com.br/`. A LP não é o site institucional `/izigym/`.

Os oficiais do Rodeio e da Casa Beliê usam hospedagens próprias, fora deste Worker. O `jumper-hoster` live atende o oficial IZI Gym, a LP Cerro Corá, o hub, o formulário e serviços compartilhados. Um link no card do hub não concede ao Hoster autoridade para publicar no site oficial externo.

Vercel pode ser usada somente quando houver pedido explícito. Ela não é origem, proxy ou etapa obrigatória do fluxo padrão.

## Separação atual: um domínio, dois Workers

| Endereço | Worker | Papel |
|---|---|---|
| `https://site.jumper.dev.br/` | `jumper-hoster` | Hub live, protegido por sessão |
| `https://site.jumper.dev.br/briefing/` | `jumper-hoster` | Formulário público live e seus assets |
| `https://site.jumper.dev.br/briefing/api/briefings` | `jumper-hoster` | Encaminha a submissão ao backend existente; não é um endpoint de teste |
| `https://site.jumper.dev.br/<slug>/` | `jumper-hoster-dev` | Site de cliente em desenvolvimento, nos nove slugs declarados |
| `https://www.izigym.com.br/` e `https://cerrocora.izigym.com.br/` | `jumper-hoster` | Publicações oficiais distintas |

As rotas específicas `site.jumper.dev.br/<slug>/*` têm precedência sobre o custom domain do Worker live. `wrangler.dev.jsonc` e `cloudflare/dev-worker.mjs` enumeram exatamente os nove slugs; qualquer outro caminho no Worker dev devolve 404. Não há `workers.dev`, D1, KV, limitador ou segredo de produção no dev. O cabeçalho `X-Jumper-Worker: jumper-hoster-dev` confirma qual Worker entregou um caminho dev. A API `/api/izigym/leads` e os caminhos de autenticação continuam no live; o Worker dev não os captura. Não remova nem redirecione essas APIs sem revisar o rastreamento e os cadastros.

**Ainda não há link dev ativo do hub ou do formulário.** `site-dev.jumper.dev.br` é apenas um hostname técnico proposto para a futura prévia **do hub**, não um endereço do briefing nem um link a enviar ao cliente. Ele não consta em `wrangler.dev.jsonc` e não foi publicado. Para ativá-lo, será preciso criar uma aplicação Cloudflare Access nesse host com a política existente “Time Jumper” (qualquer e-mail `@jumper.studio`) e configurar no Worker dev a audiência dessa aplicação em `HOSTER_DEV_ACCESS_AUD`, **além de configurar sua própria cópia do segredo `JUMPER_HUB_PASSWORD`**. O Worker exige JWT assinado, audiência, expiração e domínio de e-mail; sem Access devolve 404, e sem a senha do hub não entrega o painel. A credencial Cloudflare de linha de comando atual não administra Access. A sala de máquinas do hub não consulta o estado live nessa prévia.

**O briefing para clientes permanece público em `https://site.jumper.dev.br/briefing/`, sem senha nem login.** O código de prévia interna do hub não serve `/briefing/`. Uma futura prévia do formulário, se necessária, deverá ter endereço distinto, continuar simples de abrir e enviar respostas somente a um backend de teste isolado ou deixar o envio desativado de forma explícita. Nunca troque o link público nem faça uma resposta de teste entrar no Notion de produção. O formulário não é o site gerado pelo construtor.

### Senhas: hub e prévias de clientes são independentes

O hub live em `/` sempre apresenta sua própria tela de senha. `JUMPER_HUB_PASSWORD` é o segredo exclusivo do hub e de `/__jumper/system-status`; `JUMPER_HOSTER_PASSWORD` continua protegendo os painéis e testes administrativos existentes. Cada área usa um cookie distinto. Na transição, enquanto `JUMPER_HUB_PASSWORD` não estiver configurado, o hub continua usando a credencial administrativa anterior para não ficar aberto nem inacessível durante o deploy. Configure o novo segredo e teste login, status e logout antes de considerar a separação concluída. O valor da senha nunca entra no GitHub, no manual, no código, no histórico de comandos ou no corpo da PR. O link do briefing e as páginas públicas de clientes não passam por esse login.

Os nove sites dev continuam **públicos por padrão**. Uma prévia confidencial só é protegida quando o usuário definir uma senha e um slug específicos. O Worker dev procura um segredo individual `HOSTER_DEV_PASSWORD_<SLUG>` (hífens viram sublinhados; por exemplo, `izigym-lp` usa `HOSTER_DEV_PASSWORD_IZIGYM_LP`). Se ele não existir, aquele site continua público. Se existir, o Worker exige a senha para HTML **e assets** sob `/<slug>/`, em uma página de login com identidade Jumper; a sessão dura sete dias e é vinculada ao host e slug. Segredos vazios ou com menos de 12 caracteres falham fechados com HTTP 503. Trocar a senha invalida a sessão anterior daquele site. Nenhuma senha de prévia é colocada em URL, card do hub ou repositório. `/izigym/` e `/izigym-lp/` são independentes; nenhum domínio oficial é protegido por esse mecanismo.

Para permitir o preflight de outros clientes quando uma prévia estiver protegida, configure também `HOSTER_DEV_AUDIT_TOKEN` no Worker dev e na execução local da auditoria. O preflight usa esse token **somente em GET dos assets no mesmo host**, sem seguir redirecionamentos; se faltar ou não corresponder, a comparação recebe 401 e o deploy é bloqueado. O token não abre o hub, o briefing, APIs ou domínios oficiais. Guarde-o em um cofre de segredos, nunca em Git. Antes de ativar uma senha de cliente, configure proteção contra tentativas repetidas no Cloudflare para a rota de login e escolha com o usuário uma senha forte. O Codex não deve gerar, escolher ou publicar a senha por conta própria.

`wrangler secret put` **cria e publica imediatamente** uma nova versão do Worker. Para uma senha solicitada, confira o Worker e o slug, revise o estado dev e o preflight, crie uma versão não ativa com `wrangler versions secret put` e só promova a versão após conferir exatamente o que ela contém e obter autorização de publicação. Repita as verificações das outras rotas após a promoção. Se houver qualquer diferença, não promova. Não use esse processo para `jumper-hoster` live por engano; o segredo do hub exige o procedimento live separado descrito abaixo.

## Fluxo de um site no dev

1. Parta de uma branch isolada do `main`. Para um site novo, crie o fonte, registre o cliente no `jumper-hoster.registry.json` e proponha uma rota específica no `dev-worker.mjs` e no `wrangler.dev.jsonc`; nenhum endereço oficial é criado automaticamente. Para um site existente, identifique exatamente o slug a alterar.
2. Faça o build local do pacote completo em `clientes/rodeio-restaurante` com `npm run build:cloudflare`. Confira HTML, assets, links internos, recursos externos, formulários e rastreamento do site alvo. O build inclui os **outros sites, o hub, o briefing e versões oficiais**; gerar o pacote não publica nada.
3. Se arquivos foram acrescentados ou removidos no slug alvo, rode `npm run inventory:dev -- --allow=<slug>` e revise a diferença em `config/dev-site-inventory.json`. Esse inventário registra caminhos, não dados de clientes nem segredos; atualizar um slug não libera outro. Rode `npm run verify:dev-config`, `npm run test:dev-worker` e `npm run test:dev-preflight`. Abra uma PR contra `main`, publique a branch no GitHub e revise o diff. O preflight de publicação exige branch limpa e idêntica à sua branch remota; ele não aceita `main` nem um slug genérico `all`.
4. Antes de qualquer upload, rode `npm run preflight:dev -- --allow=<slug>`. O script exige que a branch contenha o `main` atual, confere que **o inventário dos outros clientes não mudou em relação ao `main`** e compara o inventário completo com o pacote, revelando inclusões/remoções não revisadas. Também compara **todos os arquivos candidatos das outras sete rotas dev** com as URLs atualmente publicadas e confere que hub, briefing, APIs e oficiais ainda respondem pelo live. Conteúdo diferente, ausência, erro de rede, outro Worker ou mudança concorrente de versão bloqueiam o deploy. Não há publicação nesta etapa.
5. Somente com autorização de deploy dev, rode `npm run deploy:dev -- --allow=<slug>`. O comando refaz o build e o preflight e publica **somente** `jumper-hoster-dev` com `wrangler.dev.jsonc`. Depois compara novamente as respostas das áreas live; se elas mudarem, reporta incidente — o upload já ocorreu e requer investigação imediata, não uma falsa indicação de que foi revertido. Confira também a rota alterada, as outras rotas e a identidade do Worker. Registre o commit e o Version ID para uma eventual reversão.
6. Revise o resultado no dev, integre a PR em `main` e trate a publicação oficial como operação **separada**. Merge não publica o Hoster. Domínios de clientes fora do Hoster usam seus próprios fluxos, nunca este comando.

Exemplo: uma alteração em `/izigym-lp-vilaromana/` usa `--allow=izigym-lp-vilaromana`. A rota `/izigym-lp/` continua protegida, mesmo sendo da mesma marca. O oficial Cerro Corá não é alterado por um deploy dev. Se o build tocar também a v1, a conferência bloqueia a publicação; é necessário decidir e revisar explicitamente o escopo, não liberar ambas por conveniência.

Para mudar **somente o código compartilhado** do Worker dev, sem alterar nenhum cliente, integre primeiro a PR em `main` e trabalhe em um checkout limpo desse commit. Rode `npm run build:cloudflare`, `npm run preflight:dev:worker` e, após conferir o resultado e obter autorização, `npm run deploy:dev:worker`. Esse modo compara o inventário e o conteúdo publicado de **todos os oito** sites dev, sem slug liberado; também verifica as fronteiras live e a versão do Worker antes do upload. Uma diferença bloqueia. Ele não publica o Worker live, não ativa senha por cliente e não muda os links.

### Quando o preflight bloquear

O arquivo **ainda não foi publicado**. Leia o caminho apontado no erro, compare o pacote local, a URL dev publicada e as alterações recentes no GitHub/outros trabalhos em andamento. Se a mudança é de outro cliente, preserve a versão correta no fonte antes de refazer o build. Se é um segundo ajuste intencional, separe-o em outra revisão e outro deploy de escopo explícito. Nunca substitua o dev pelo oficial ou faça `wrangler deploy` diretamente para passar por cima do bloqueio. Se não houver evidência para escolher a versão correta, pare e peça uma decisão.

O inventário detecta inclusões e remoções no pacote, e o preflight compara bytes dos arquivos candidatos das sete pastas não autorizadas com a publicação. Ele não consulta um inventário remoto completo da Cloudflare: uma publicação externa não registrada no GitHub exige reconciliação adicional. Tampouco valida conversão ou funcionamento de APIs; revisão do diff e testes funcionais continuam necessários. Portanto, não há promessa de “risco zero”. A entrada do Worker e a lista de rotas são testadas separadamente para manter hub, briefing e domínios oficiais fora do dev.

## Publicação live

**Preparo do principal Izi — 13/10/2026.** `build:cloudflare` constrói o fonte
React de `clientes/izigym-site` com dependências travadas e valida seu bootstrap
antes de montar `_official/izigym`. A comparação anterior e o contrato estão em
`clientes/izigym-site/data/tracking/PRINCIPAL-2026-10-13.md`. O snapshot oficial
anterior permanece como referência histórica; a prévia `/izigym/` mantém seu
snapshot separado. O kit Izi é instalado somente no principal desse build, com
eventos na dataLayer e destinos administrados pelo GTM. O código compartilhado
do Worker, rotas e bindings continuam existentes. A PR prepara esse código e não
publica o site: novos hashes do principal exigem revisão/promoção específica no
fluxo live. Nenhuma regra de preflight ou autorização de publicação é ampliada
por esse preparo.

O live continua em `jumper-hoster`. A publicação IZI de 01/11/2026 tem um workflow controlado no GitHub Actions, descrito abaixo; os demais deploys continuam no fluxo manual. Uma solicitação de publicar no dev não autoriza publicar no live. Para uma publicação live explicitamente aprovada, use um checkout limpo de `main`, `npm run build:cloudflare`, `npm run preflight:cloudflare` e somente então `npm run deploy:cloudflare`; o próprio comando repete a auditoria. O preflight live compara páginas protegidas, domínios, vínculos D1 e funções críticas com o Worker atualmente ativo. O pacote é compartilhado, portanto uma alteração pretendida de página protegida não deve ser liberada por um bypass: precisa de uma revisão de escopo e de uma estratégia de promoção específica antes do deploy.

**Promoção Cerro Corá de 08/10/2026.** A publicação explicitamente solicitada para checkout direto usa `npm run deploy:cloudflare -- --promote=cerrocora-direct-checkout-2026-10-08`, após PR e merge. O registro versionado em `clientes/rodeio-restaurante/data/releases/cerrocora-direct-checkout-2026-10-08.json` fixa hashes do HTML anterior e candidato da Cerro Corá e do pacote Vila Romana, além do código compartilhado do Worker. A prévia Vila Romana no Worker dev pode continuar com seu HTML anterior; esse estado é conferido pelo hash registrado e não é publicado pelo comando live. Todos os demais sites continuam na comparação estrita. Hash diferente, revisão antiga, checkout sujo ou deploy concorrente bloqueia a promoção. A opção não concede autorização para mudanças em outro cliente e não é uma liberação genérica de diferenças.

Após o deploy, confira o hub e a autenticação, o formulário e sua API, os sites oficiais e os cadastros/rastreamento afetados. Para Rodeio ou Casa Beliê oficiais, esta operação **não** publica seus domínios externos. Segredos ficam em variável de ambiente ou gerenciador próprio, nunca em Git ou na documentação.

**Promoção de rastreamento Cerro Corá de 12/10/2026.** A PR #110 foi aprovada com autorização explícita de merge e publicação. Usar `npm run deploy:cloudflare -- --promote=cerrocora-tracking-2026-10-12` após integrar o registro versionado em `clientes/rodeio-restaurante/data/releases/cerrocora-tracking-2026-10-12.json`. Ele fixa os novos hashes da página oficial e do pacote Vila Romana necessário ao módulo, conservando o HTML público anterior da prévia no Worker dev. O código compartilhado do Worker não muda. O usuário também autorizou publicar o ajuste visual dos selos do hub da PR #109; seus hashes anterior/candidato constam no registro. Os demais sites seguem na comparação estrita. Nenhuma tag, gatilho, variável ou versão GTM é configurada/publicada por esta operação; os legados Cative permanecem conforme a configuração revisada da página.

**Promoção do principal Izi de 13/10/2026.** A PR #112 recebeu autorização
explícita de merge e publicação. Após integrar o registro
`clientes/rodeio-restaurante/data/releases/principal-tracking-2026-10-13.json`,
usar `npm run deploy:cloudflare -- --promote=principal-tracking-2026-10-13`
em checkout limpo do `main` atual. O registro fixa os hashes anterior e candidato
de `_official/izigym/index.shell`, servido em `www.izigym.com.br`; o domínio
`izigym.com.br` conserva o redirecionamento com caminho e parâmetros. A diferença
live/dev do pacote Vila Romana é herdada da promoção anterior e permanece
limitada aos hashes já revisados. Cerro Corá e as outras páginas seguem na
comparação estrita. Worker, domínios, vínculos de dados e estilo do hub permanecem
os existentes. O deploy publica somente a preparação de código do principal;
configuração de destinos e confirmação de recebimento pertencem ao
`jumper-tracker`.

### Reconciliação de 29/09/2026

A primeira auditoria encontrou recursos de Cerro Corá, leads IZI e briefing que faltavam no `main`. A PR #37 integrou esses recursos ao GitHub. Um novo build do `main` passou no preflight contra a versão Cloudflare `282b6913-c6de-4b31-af96-128b007ecd99`: todas as páginas iniciais protegidas e os domínios conferiram. Esse resultado é uma fotografia datada; qualquer novo deploy, commit ou mudança de assets exige reconstrução e nova auditoria antes da publicação.

### Build dev com prévias IZI preservadas — 08/10/2026
A promoção oficial Cerro Corá da PR #100 alterou o fonte usado também pelas prévias IZI, sem publicar essas prévias. Para um deploy dev, monte o pacote com `npm run build:cloudflare:dev -- --allow=<slug>` (ou `--worker-only` no fluxo próprio). `deploy:dev` e `deploy:dev:worker` já selecionam esse build. Ele conserva os cinco arquivos públicos das prévias IZI anteriores em snapshots versionados com SHA-256; remove das prévias somente os dois assets novos reconhecidos por hash. Não restaura o Worker live nem os domínios oficiais. O build/promoção live continua em `build:cloudflare`.

O slug explicitamente autorizado não recebe a restauração de snapshot, exceto quando declarado como fonte dev independente em `developmentSources`; uma edição futura de uma LP IZI deve atualizar somente seu inventário e passar no preflight correspondente. Snapshot alterado, build novo não reconhecido ou diferença contra a prévia publicada bloqueiam. Os outros sete sites e as fronteiras live continuam na comparação estrita; nenhuma diferença foi liberada. Após uma nova publicação dev da IZI, reconciliar seus snapshots por PR antes de outro deploy compartilhado.

### Cadastros da LP IZI Franquias — 08/10/2026

O hub oferece `Cadastros da LP Franquias - Painel ADM` em `https://site.jumper.dev.br/__jumper/izi-gym/lp-franquias/leads-live`. O painel e o download `.csv` usam a sessão administrativa existente (`JUMPER_HOSTER_PASSWORD`), sem acesso público nem autenticação do hub como substituto. Consultam somente o binding `IZI_FRANCHISE_DB`, ligado ao D1 `izi-lp-franquias-leads` (`4553bc65-eeb8-4404-aa57-e44692bcc9a3`), tabela `leads`.

O painel reutiliza o calendário de Cerro Corá, filtra por período, capital e cidade, atualiza mantendo os filtros e exporta todos os campos de cadastro/UTMs/origem/user agent. O CSV respeita os filtros, tem limite explícito de 20.000 linhas e protege contra fórmulas de planilha. Os dados e os CSVs não recebem cache público. Os painéis de Cerro Corá continuam separados. A LP e seu envio permanecem no Worker independente `izi-lp-franquias`; o Hoster oferece apenas a consulta administrativa.

A publicação inicial do painel usa `npm run deploy:cloudflare -- --promote=izi-franquias-admin-2026-10-08`, após PR/merge em main limpo. Esse registro fixa o hash do Worker revisado e o UUID do D1 de franquias; herda apenas os dois hashes de páginas da promoção Cerro Corá existente para preservar a diferença já revisada entre pacote live e prévia dev. Os demais sites, domínios, bindings e autenticação permanecem na auditoria estrita.

### Cerro Corá: formulário Clixx e reconciliação Rodeio — 26/10/2026

A publicação solicitada da LP usa `npm run deploy:cloudflare -- --promote=cerrocora-clixx-form-2026-10-26`, após PR/merge em main limpo. O registro `data/releases/cerrocora-clixx-form-2026-10-26.json` fixa os hashes anterior/candidato da Cerro Corá e do pacote Vila Romana e conserva o hash do Worker. O novo formulário usa a Clixx, não o D1/YayForms. As prévias IZI existentes são conservadas pelos snapshots do build dev; esta operação não publica o Worker dev.

A auditoria encontrou o Rodeio dev ativo no commit `1cd4f044` (cardápio de cinco páginas e horários por unidade), ainda fora do main. Leandro autorizou a reconciliação: o mesmo commit foi integrado sem editar a versão publicada e sem adicionar exceções ao preflight. O pacote reconstruído passou na comparação estrita da página Rodeio com a prévia ativa. Os demais sites, domínios, bindings e recursos críticos continuam na comparação obrigatória.

### Correção de horários do principal IZI — 26/10/2026

A PR #128 corrige rodapé/FAQ da prévia `/izigym/` e rodapé/FAQ/JSON-LD do
principal: segunda a sexta 05:00–23:00, sábado 08:00–18:00 e domingos/feriados
08:00–16:00. O usuário autorizou integração e publicação nos dois ambientes.
Após o deploy dev exclusivamente de `izigym` e o merge, a publicação live usa
`npm run deploy:cloudflare -- --promote=principal-horarios-2026-10-26`.
O registro fixa os hashes anterior/candidato do principal e conserva somente a
diferença Vila Romana previamente revisada. Outros clientes continuam na
comparação estrita. Na auditoria de preparo, o Rodeio dev já exibia o cardápio de
cinco páginas da PR #126, ainda não integrada ao main; essa divergência bloqueou
os preflights dev e live. Reconciliar a PR do Rodeio antes de reconstruir e auditar
novamente. O registro da promoção não autoriza aceitar diferenças do Rodeio.

**Publicação conjunta revisada de 26/10/2026.** Durante a reconciliação, a PR #128 entrou no main com a correção de horários do institucional, já autorizada pelo usuário no chat `Identificar site dev e live`. Para conservar essa atualização, a conclusão conjunta usa `--promote=izi-clixx-horarios-2026-10-26`. O registro dessa promoção contém exatamente três páginas: principal oficial com os horários corrigidos, Cerro Corá com formulário Clixx e seu pacote Vila Romana. Todos os hashes anterior/candidato são herdados das duas revisões específicas. Antes do live, publicar somente `izigym` no dev com os horários aprovados. Os demais sete sites dev, o Rodeio e todas as outras páginas live permanecem sob comparação estrita. Não se trata de liberação genérica de diferenças nem de publicação do formulário nas prévias antigas da LP.

### LP Vila Romana: mensalidade de R$ 187 somente no dev — 28/10/2026

O slug autorizado é `izigym-lp-vilaromana`. A prévia usa agora sua fonte HTML separada em `cloudflare/snapshots/izi-dev-preserved-2026-10-08/izigym-lp-vilaromana/`, declarada em `developmentSources` do manifesto. O build dev conserva essa fonte e seus assets mesmo quando o próprio slug é selecionado, evitando trocar o formulário/layout da prévia por alterações exclusivas da LP oficial. As quatro menções à mensalidade foram de R$ 167 para R$ 187, mantendo a campanha de R$ 0,99 no primeiro mês. O fonte oficial em `clientes/izigym-lp/src/pages/simple.astro` continua inalterado. Não há deploy live nesta alteração.

### Cópias institucionais IZI — 29/10/2026

O usuário autorizou preservar o desenvolvimento anterior em `/izigym2/`, substituir `/izigym/` por uma cópia do oficial e atualizar os links do hub. Cada slug foi publicado separadamente, com inventário próprio e auditoria integral dos outros sites. O novo fonte de desenvolvimento é independente em `clientes/izigym-site-dev/`; o build foi comparado byte a byte com a cópia compilada e publicada. A prévia conserva navegação, imagens e conteúdo, usa base `/izigym/`, não é indexada e não carrega o GTM de produção. O oficial permanece separado e seu HTML continua idêntico à versão publicada.

A publicação dos links do hub usa `npm run deploy:cloudflare -- --promote=izi-development-copies-2026-10-29`, após integrar a PR. Seu registro fixa o Worker e conserva exclusivamente a diferença já revisada da LP Vila Romana, herdada de `cerrocora-form-close-2026-10-26.json`. As duas prévias institucionais, os oficiais e as demais páginas continuam na comparação estrita; nenhuma alteração de cliente diferente foi autorizada.


### Mensalidade IZI Prime de R$ 187 — 01/11/2026

O usuário autorizou revisão, correção, merge da PR #186 e publicação imediata dos dois oficiais. O principal muda card e FAQ de R$ 167 para R$ 187 após o primeiro mês; One R$ 157 e promoção R$ 27 permanecem. A Cerro Corá muda quatro menções da mensalidade para R$ 187 e mantém a campanha de R$ 0,99 com cupom e o formulário Clixx. Seu JS/CSS oficial fica isolado em `/cerrocora/_astro/` para não ser removido pela preservação das prévias. O HTML oficial não é substituído pelo formulário antigo da Vila Romana.

Usar `npm run deploy:cloudflare -- --promote=izi-official-2026-11-01`, em main limpo após o merge, ou a execução manual `mode=publish` do workflow `.github/workflows/izi-official-publish.yml`. O workflow usa o mesmo comando, segredo Cloudflare da CI, preflight anterior e auditoria posterior. PRs executam validação sem deploy; o despacho manual padrão também é `validate`.

O manifesto fixa as duas páginas oficiais, seus 37 assets e o Worker. O pacote preserva as prévias IZI e o snapshot WordPress já publicado do Rodeio. A revisão comparou 1.274 arquivos dos nove sites dev, onze páginas protegidas e as fronteiras live, sem divergências fora dos oficiais. Repetir a auditoria após a publicação. Não publicar no Worker dev nem instalar o monitor WhatsApp como parte dessa troca de preço.

### Bioimpedância fora dos benefícios da LP — 03/11/2026

A alteração autorizada é somente no dev `izigym-lp-vilaromana`: remover bioimpedância mensal/trimestral dos cards e a menção de inclusão na FAQ, pois o serviço é cobrado à parte. A fonte dev independente e seus hashes foram atualizados. Valores, campanha, formulário e assets permanecem iguais. O oficial Cerro Corá aguarda aprovação explícita antes de qualquer alteração ou publicação live.

**Promoção aprovada para Cerro Corá — 03/11/2026.** Leandro aprovou a retirada da bioimpedância no live da Cerro Corá e a atualização do GitHub, preservando os outros ajustes. A publicação usa `npm run deploy:cloudflare -- --promote=cerrocora-bioimpedancia-2026-11-03`, após revisão e merge, em main limpo. O manifesto fixa apenas `cerrocora/index.html` como página autorizada a mudar e registra os hashes dos dois pacotes oficiais completos, do fonte da LP e do Worker. O HTML candidato difere do live somente pelas duas linhas de benefícios e pela menção na FAQ. Formulário Clixx, JS/CSS, cupom, preços e layout permanecem iguais. O preparo conserva as prévias independentes e o Rodeio publicado. O institucional oficial continua sob comparação estrita; diferenças de seu dev não são promovidas por esta operação. A validação de PR usa esta revisão atual, sem alterar a janela histórica nem habilitar publicação automática.

### Retirada da bioimpedância do institucional — 03/11/2026

A prévia `/izigym/` foi aprovada pelo usuário, que autorizou a publicação oficial. A promoção `principal-bioimpedance-2026-11-03` altera somente `_official/izigym/index.shell` e seus assets compilados: retira a bioimpedância dos benefícios do Izi Prime e da FAQ. O manifesto fixa os hashes anterior/candidato, o Worker, o inventário dos oficiais e o fonte da LP; Cerro Corá e todas as prévias continuam na comparação estrita. O wrapper usa o mesmo preparo de assets da publicação IZI de novembro, conservando as fontes dev independentes e o formulário oficial Clixx. Publicar após PR/merge em main limpo com `npm run deploy:cloudflare -- --promote=principal-bioimpedance-2026-11-03`.

### Promoção do Desenvolvimento 1 para o institucional oficial — 18/11/2026

O usuário aprovou publicar a versão atual do Desenvolvimento 1 no oficial. O
fonte `clientes/izigym-site` recebe o banner HTML da campanha de janeiro de 2027,
fundo, fontes da marca com fallback, cores, menu, FAQ bege e melhorias mobile
já revisados no dev. Rastreamento de produção, checkout, CEP e planos permanecem
os oficiais. A promoção `principal-design-mobile-2026-11-18` fixa somente a página
`_official/izigym/index.shell` e o inventário completo dos oficiais; Cerro Corá,
prévias e outros clientes seguem na comparação estrita. O Worker não muda.
Após PR e merge, usar `npm run deploy:cloudflare -- --promote=principal-design-mobile-2026-11-18`
em main limpo. O wrapper conserva as prévias independentes e o Rodeio, confere o
pacote antes do upload e audita novamente após a publicação. A janela histórica
do workflow de novembro não é ampliada: a publicação atual é manual e autorizada.

### Restauração do institucional oficial — 18/11/2026

O usuário solicitou desfazer a promoção e manter os ajustes somente no
Desenvolvimento 1. O fonte oficial é restaurado ao estado anterior à PR #226,
com hashes idênticos ao pacote de 12/11. O registro
`principal-restore-2026-11-18` permite exclusivamente retornar o institucional
oficial do hash recém-publicado ao hash anterior. Desenvolvimento 1, demais
prévias, Cerro Corá e Worker permanecem inalterados e sob comparação estrita.
Após PR/merge, publicar com `npm run deploy:cloudflare -- --promote=principal-restore-2026-11-18`
em main limpo e conferir a auditoria posterior.

### Aprovação final e publicação do institucional — 18/11/2026

Após revisar os ajustes no Desenvolvimento 1, o usuário aprovou a publicação.
A promoção `principal-approved-2026-11-18` inclui a versão atual completa:
banner, fontes, cores, menu, FAQ, mobile, imagens JPEG responsivas com URLs
diretas e “ou clique aqui” na última linha. O fonte oficial recebe os ajustes,
preservando GTM de produção, indexação, planos e checkout. O manifesto fixa o
HTML anterior/candidato e todos os assets oficiais, mantendo Cerro Corá,
prévias, outros clientes e Worker na comparação estrita. Publicar após PR/merge
em main limpo pelo wrapper `npm run deploy:cloudflare -- --promote=principal-approved-2026-11-18`.
A autorização atual substitui a instrução anterior de manter os ajustes só no dev;
a janela histórica de publicação automática continua sem alterações.

### Alinhamento do fechar do menu mobile IZI — 18/11/2026

O usuário autorizou o ajuste no Desenvolvimento 1 e no oficial. O botão de
fechar do drawer recebe área de toque de 44 px e fica centrado na mesma altura
da logo, por estilos locais ao MobileNav, sem editar o componente UI compartilhado.
Publicar primeiro somente izigym no dev; após revisão/merge, publicar no oficial
por `npm run deploy:cloudflare -- --promote=principal-mobile-close-2026-11-18`.
O manifesto fixa apenas a página institucional e os assets oficiais. As prévias
já publicadas, Cerro Corá, outros clientes e Worker seguem sob comparação estrita.

### Menu mobile pela direita no oficial — 18/11/2026

Após confirmar explicitamente desenvolvimento e oficial, o usuário autorizou
mudar a abertura do drawer mobile para a direita. O Desenvolvimento 1 foi
publicado e conferido na PR #232. A promoção `principal-menu-right-2026-11-18`
aplica somente `side="right"` ao MobileNav oficial, conservando logo, fechar,
conteúdo e área de toque. Manifesto com hashes anterior/candidato do institucional
e inventário completo dos oficiais. Worker, Cerro Corá, prévias e outros clientes
seguem sob comparação estrita. Após PR/merge, publicar em main limpo pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-menu-right-2026-11-18`.

### Ordem dos botões da barra fixa mobile — 18/11/2026

O usuário autorizou inverter os botões no dev e no live: matrícula à esquerda
e WhatsApp à direita. A ordem dos elementos também muda no DOM para manter
leitura e foco consistentes. Destinos, rastreamento, tamanhos e safe area não mudam.
Publicar izigym no dev e conferir antes do merge; em seguida publicar o oficial
com `npm run deploy:cloudflare -- --promote=principal-mobile-cta-order-2026-11-18`.
O manifesto fixa somente a página institucional e os assets oficiais, mantendo
Worker, Cerro Corá, prévias e demais clientes sob comparação estrita.

### Tipografia das perguntas da FAQ mobile — 18/11/2026

O usuário autorizou reduzir e centralizar visualmente as perguntas nos pills,
no Desenvolvimento 1 e no oficial. CSS limitado à FAQ mobile reduz as perguntas
de 14 para 13 px, usa entrelinha 1,35 e compensação óptica de 1 px para cima.
Conteúdo, respostas, desktop, ícones e comportamento do acordeão não mudam.
Publicar somente izigym no dev, conferir e integrar. Publicar o oficial pelo
wrapper `npm run deploy:cloudflare -- --promote=principal-faq-pills-2026-11-18`
em main limpo. O manifesto fixa institucional e seus assets; Worker, Cerro Corá,
prévias e outros clientes seguem sob comparação estrita.

### Botão de fechar mobile circular — 18/11/2026

O usuário pediu raio máximo no botão de fechar. O MobileNav dev e oficial
recebe `rounded-full` no botão, conservando 44 × 44 px, alinhamento e foco visível.
Publicar izigym no dev e conferir antes do merge; publicar o oficial por
`npm run deploy:cloudflare -- --promote=principal-close-round-2026-11-18`.
Manifesto restrito ao institucional e seus assets; Worker, Cerro Corá, prévias
e demais clientes permanecem na comparação estrita.

### Altura da imagem de fundo do hero mobile — 18/11/2026

O usuário autorizou no dev e live altura de 100vh APENAS para a imagem do hero.
A classe da imagem passa de h-full a h-screen md:h-full. Contêiner, recorte,
textos, botões e fluxo das seções não mudam. Publicar somente izigym no dev,
conferir e integrar. Em main limpo publicar o oficial por
`npm run deploy:cloudflare -- --promote=principal-hero-bg-vh-2026-11-18`.
Manifesto restrito ao institucional e assets oficiais; Worker, Cerro Corá,
prévias e demais clientes seguem na comparação estrita.

### Fundo do hero visível em 100vh no mobile — 18/11/2026

O usuário confirmou que o fundo precisa aparecer até o fim da tela, mantendo
textos e botões nas posições anteriores, no dev e live. A correção acrescenta
min-height:100vh somente ao contêiner mobile para não recortar a imagem de 100vh;
padding, fluxo e alinhamento do conteúdo permanecem iguais, sem centralização
vertical. Tablet/desktop restauram o mínimo anterior. Publicar izigym no dev,
conferir e integrar; depois publicar em main limpo por
`npm run deploy:cloudflare -- --promote=principal-hero-visible-vh-2026-11-18`.
Manifesto restrito ao institucional e assets oficiais. Worker, Cerro Corá,
prévias e outros clientes permanecem sob comparação estrita.

### Barra fixa mobile após rolagem — 18/11/2026

O usuário pediu que a barra de matrícula/WhatsApp apareça ao rolar. No dev e no
oficial a barra começa oculta no topo, entra com fade/deslocamento após 8 px de
rolagem e volta a ocultar ao retornar ao topo. Links ocultos ficam fora da
navegação por teclado e da árvore acessível; reduced motion é respeitado.
Destinos, ordem, tamanhos e safe area permanecem. Publicar izigym no dev,
conferir e integrar, depois publicar oficial pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-sticky-scroll-2026-11-18`.
Manifesto restrito ao institucional e seus assets; outros sites, Worker e dados
seguem sob comparação estrita.

### Conteúdo do hero mobile centralizado verticalmente — 18/11/2026

O usuário autorizou centralizar as informações do hero no mobile e manter
alinhamento à esquerda, no dev e live. O contêiner mobile usa flex em coluna,
justify-center e padding vertical simétrico; o bloco de conteúdo mantém largura
completa e text-left. A imagem continua 100vh e desktop restaura display block
e os paddings anteriores. Publicar izigym no dev, conferir e integrar; publicar
o oficial em main limpo pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-hero-center-2026-11-18`.
Manifesto restrito ao institucional e seus assets; demais sites, Worker e dados
seguem na comparação estrita.

### Barra mobile somente após sair o CTA do hero — 18/11/2026

O usuário esclareceu que a barra deve entrar em fade somente depois que o botão
do hero sair acima da tela, para evitar dois CTAs simultâneos. No dev e oficial,
IntersectionObserver acompanha o botão do hero: não libera a barra enquanto ele
estiver visível nem se estiver abaixo da tela. Ao retornar à área visível, a
barra se oculta imediatamente; a entrada usa apenas fade de 300 ms, sem slide,
com reduced motion, foco e acessibilidade preservados. Publicar izigym no dev,
conferir e integrar, depois publicar o oficial pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-sticky-after-hero-2026-11-18`.
Manifesto restrito ao institucional e assets oficiais; demais sites, Worker e
dados seguem sob comparação estrita.

### Fade lento da barra mobile nas duas direções — 18/11/2026

O usuário pediu entrada e saída perceptíveis, pois a saída estava instantânea.
No dev e oficial, a transição de opacidade passa a 1 segundo ease-in-out nos dois
estados. O observador usa margem superior de 64 px para iniciar o fade-out antes
de o botão do hero reaparecer. A barra continua sem slide, com reduced motion,
foco e acessibilidade preservados. Publicar izigym no dev, conferir e integrar;
publicar o oficial pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-sticky-slow-fade-2026-11-18`.
Manifesto restrito ao institucional e assets oficiais; outros sites, Worker e
dados seguem sob comparação estrita.

### Respiro inferior da galeria IZI — 18/11/2026

O usuário autorizou corrigir a galeria encostada na FAQ bege. A grade recebe
padding inferior igual às laterais: 8 px em mobile, 16 px a partir de sm e 0 em
lg, preservando a composição desktop sem espaços. O ajuste vale para dev e
oficial. Publicar izigym no dev, conferir e integrar; publicar oficial por
`npm run deploy:cloudflare -- --promote=principal-gallery-gap-2026-11-18`.
Manifesto restrito ao institucional e assets oficiais; Worker, Cerro Corá,
prévias e demais clientes seguem sob comparação estrita.

### Ordem dos planos no mobile — 18/11/2026

Izi Prime aparece antes do Izi One na grade de uma coluna; lg mantém a ordem
desktop. Ajuste no Desenvolvimento 1 e oficial, sem alterar preços ou checkout.
Publicação oficial pelo wrapper `npm run deploy:cloudflare -- --promote=principal-mobile-plan-order-2026-11-18`
após PR, revisão no dev e merge. Manifesto restrito ao institucional; demais
sites, Worker e dados preservados.

### CTAs para o box Izi Prime — 18/11/2026

Os links internos de planos e matrícula do hero, cabeçalho, menu mobile e barra
fixa apontam para #plano-izi-prime, no dev e oficial. A âncora está fora do
Reveal para não medir o deslocamento da animação; scroll-margin protege o
box do cabeçalho fixo. Rolagem suave e reduced motion mantidos; botões de
checkout dos planos conservam o Sistema Pacto. Publicação oficial após revisão
dev e merge pelo wrapper `npm run deploy:cloudflare -- --promote=principal-prime-cta-target-2026-11-18`.
Manifesto restrito ao institucional; outros sites, Worker e dados preservados.

### Barra inferior oculta no bloco Prime — 18/11/2026

A barra mobile fica oculta enquanto qualquer parte do box Prime estiver visível
abaixo do cabeçalho; reaparece ao sair do bloco, desde que o botão do hero já
tenha saído acima da tela. Dois IntersectionObservers preservam o comportamento
do hero e o fade de 1 segundo nas duas direções, reduced motion e foco. Dev e
oficial autorizados. Após revisão dev e merge, publicar pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-sticky-prime-2026-11-18`. Manifesto restrito
ao institucional; outros sites, Worker e dados preservados.

### Black Friday da LP Cerro Corá — 18/11/2026

O usuário autorizou atualizar somente a LP Cerro Corá, dev e live, para anunciar o primeiro mês do IZI Prime por R$ 0,27. Título, descrição, hero, card, botões, rodapé, FAQ e nota do formulário da prévia deixam de divulgar R$ 0,99 e o cupom antigo. A mensalidade base de R$ 187 e o Izi One de R$ 157 permanecem. Não há novo cupom fornecido: o envio e o encaminhamento atual dos formulários são preservados. A LP oficial usa Clixx; a prévia independente conserva seu formulário existente. O preço anunciado não altera a configuração comercial do checkout externo.

Publicar somente `izigym-lp-vilaromana` no dev, conferir, integrar a PR e publicar o live pelo wrapper `npm run deploy:cloudflare -- --promote=cerrocora-black-friday-2026-11-18`. A promoção fixa o inventário dos dois pacotes oficiais, o fonte da LP e o Worker, e permite alterar somente o HTML da Cerro Corá. O institucional e os demais sites continuam sob comparação estrita.

### Izi Prime por R$ 0,27 — Black Friday 18/11/2026

O preço promocional do plano Prime muda de R$ 0,99 para R$ 0,27 no card e
na FAQ institucional, no Desenvolvimento 1 e oficial. Demais valores e
condições preservados. Após build, testes, revisão dev e merge, publicar
pelo wrapper `npm run deploy:cloudflare -- --promote=principal-prime-027-2026-11-18`.
Manifesto limitado ao institucional; LP Cerro Corá, outros sites e Worker
permanecem na comparação estrita.

### Período da promoção Prime — 18/11/2026

O card informa R$ 0,27/mês em novembro e dezembro/2026, com R$ 187/mês a
partir de janeiro de 2027. A FAQ acompanha as datas; saem os textos de primeiro
mês e mês promocional. O valor confirmado de R$ 0,27 foi mantido. Dev e oficial.
Após revisão dev e merge, publicar pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-prime-period-2026-11-18`. Manifesto restrito
ao institucional; demais sites, LPs e Worker preservados.


### LP Cerro Corá — período Black Friday (18/11/2026)

Oferta confirmada pelo usuário: R$ 0,27/mês em novembro e dezembro de 2026; a partir de janeiro de 2027, R$ 187/mês. Textos consistentes no hero, card, CTAs, FAQ e rodapé, incluindo a prévia independente. Formulário, scripts, links e demais sites preservados.

Revisão: `data/releases/cerrocora-periodo-2026-11-18.json`; publicação live com `npm run deploy:cloudflare -- --promote=cerrocora-periodo-2026-11-18`, limitada a `cerrocora/index.html`. DEV com `npm run deploy:dev -- --allow=izigym-lp-vilaromana`. Nenhuma configuração de cobrança ou cupom externo é alterada.

### Checkout BLACKIZI do Izi Prime — 30/11/2026

O botão do card Izi Prime usa o checkout Pacto fornecido pelo usuário, com
`un=1`, a chave existente, `pl=2` e `cupom=BLACKIZI`, no Desenvolvimento 1
e no oficial. Izi One mantém seu destino anterior; CTAs internos continuam
levando ao box Prime. Após revisão dev e merge, publicar pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-prime-blackizi-2026-11-30`. Manifesto restrito
ao institucional; demais sites, preços, LPs e Worker preservados.

### Promoção Izi Prime em dezembro — 30/11/2026

Banner, card e FAQ do institucional indicam R$ 0,27 em dezembro de 2026.
Validade até 30/12/2026 e R$ 187/mês a partir de janeiro de 2027.
Após revisão dev e merge, publicar pelo wrapper
`npm run deploy:cloudflare -- --promote=principal-prime-december-2026-11-30`.


### LP Cerro Corá — validade em dezembro (01/12/2026)

Pedido do usuário: remover todas as referências a novembro e informar a validade até 30/12/2026, em dev e live. Valores atuais de cada ambiente, formulário, encaminhamentos e site institucional preservados. Release: `cerrocora-dezembro-2026-12-01`, limitada a `cerrocora/index.html`. DEV: `--allow=izigym-lp-vilaromana`.


### LP Cerro Corá — oferta de dezembro (01/12/2026)

Retiradas as referências a Black Friday da LP dev e live, incluindo título, descrição, destaque, selo, condições, FAQ, rodapé e identificação da campanha no HTML. Oferta de dezembro com validade até 30/12/2026; valores, formulário, links, scripts e demais ajustes preservados. Release: `cerrocora-oferta-dezembro-2026-12-01`, limitada ao HTML oficial de Cerro Corá. DEV limitado a `izigym-lp-vilaromana`.


### LP Cerro Corá — frase do destaque em uma linha (01/12/2026)

Fonte de “Plano completo com studio, cycle e relax ilimitados.” reduzida para 17px no desktop e fluida no mobile, mantendo uma linha sem alterar o texto. Regra restrita a `.hero .hero-offer .hero-benefit`, inline para preservar os assets compartilhados e as prévias independentes. Release: `cerrocora-hero-benefit-2026-12-01`. Valores, campanha de dezembro, validade, formulário e links preservados.


### LP Cerro Corá — banner inicial e identificação (01/12/2026)

Retirado “DEZEMBRO ·” somente da identificação superior do hero, que passa a “[ IZI VILA ROMANA ]”, no dev e no live. Fora do banner, conteúdo, preços, validade, formulário e demais ajustes preservados. Banner atualizado com o texto fornecido pelo usuário: “Comece agora! 1ª Mensalidade só em janeiro de 2027”, matrícula durante a promoção e treino ainda em 2026, validade até 30/12/2026 e aviso de mensalidade de dezembro por R$ 0,27. CTA mantém o formulário; link de consulta leva à localização/contato da unidade. Release: `cerrocora-banner-janeiro-2026-12-01`.
