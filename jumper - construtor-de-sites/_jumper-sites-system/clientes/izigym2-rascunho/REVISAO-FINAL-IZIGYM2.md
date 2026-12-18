# Revisão final da IZI Gym para desenvolvimento

A entrega é a versão para revisão em `/izigym2/`. O escopo inclui a navegação pública da rede, o conteúdo das páginas internas, o movimento e os recursos necessários para revisar a versão em celular e desktop.

1. **Navegação.** Percorrer Home, Planos, Unidades, Protocolos, Eventos, Franquias, páginas legais e 404. Adicionar retorno por contexto, conferir acesso direto, menu, links e âncoras antigas. Preservar unidade, cidade e origem nas transições onde ajudam a continuar a tarefa.
2. **Banners.** Atribuir uma foto distinta a cada hero interno e reservar a foto da Home para a Home. Priorizar acervo IZI, manter a identificação de imagens institucionais e servir WebP com versões responsivas.
3. **Movimento.** Observar transições da The Simple Gym e adaptar entradas laterais, verticais e revelações de imagem ao desenho IZI. Manter o conteúdo acessível por teclado e com movimento reduzido. Conferir carregamento direto em âncoras e mudanças de viewport.
4. **Cookies e medição.** Suspender controles de cookies e medição nas páginas públicas. Manter links e formulários nos fluxos existentes e disponibilizar as ferramentas de edição e diagnóstico somente no ambiente local.
5. **Qualidade.** Verificar as rotas na raiz e sob o prefixo, testar banners, links, botões de retorno, filtros, formulários, navegação por teclado, carregamento sem JavaScript e layout de 320 a 1440 px. Verificar o Worker previsto, os cabeçalhos `noindex` e as fronteiras entre desenvolvimento e produção.
6. **Desenvolvimento.** Isolar o slug no fonte e no inventário do Jumper Hoster. Revisar a branch e a PR, rodar o preflight e usar o comando de publicação de desenvolvimento. Conferir a URL entregue em celular e desktop e registrar as verificações.

## Verificação local

- O pacote dev gera 16 páginas públicas, 404 e redirecionamentos com preservação de parâmetros de seleção e campanha. O painel e a medição ficam no build local.
- O Chromium percorreu as páginas públicas a 320, 390, 768 e 1440 px. A revisão cobriu imagens, transbordamento, links, âncoras, menus, filtros, troca de unidade com valores fixos, validação local de inscrições e páginas principais com JavaScript desligado. A auditoria automatizada das páginas verificadas não apontou violações.
- A revisão visual usou Chromium no desktop e WebKit com perfil de iPhone. Conferiu a trilha de volta à seção de origem, o enquadramento dos banners, a legibilidade e a ausência de transbordamento.
- As entradas alternam direção, recorte e ritmo conforme o conteúdo. A reprodução respeita movimento reduzido, foco por teclado e entrada em URL com âncora.
- Os botões de matrícula levam a Alto de Pinheiros. As inscrições de protocolos e eventos validam os campos no navegador. A franquia mantém a conferência local e dá acesso ao cadastro oficial.
