# P0 — redução de operações PostgreSQL (Livre de Multas)

Objetivo: manter o site e o SEO sem a sincronização de slugs (leituras de toda a tabela e escritas em um GET) e reduzir leituras repetidas. Não há alteração de schema, migração ou exclusão de dados.

- Rota de detalhe: consulta normal pelo slug único persistido, sem varredura de todos os posts. Se não encontrado, mapa de aliases legados **somente de artigos públicos** por 60 segundos, com deduplicação de clientes concorrentes por instância. Redirecionamento 301 somente para um destino ainda público; alias ambíguo não redireciona. Artigos com slug nulo mantêm rota por ID UUID; a listagem pública utiliza o ID como fallback. Erro de banco gera erro de servidor, não 404.
- GET de blog: nenhuma sincronização ou escrita. GET administrativo exige autenticação e fica sem cache; POST/PUT/DELETE permanecem protegidos. As mutações invalidam o mapa local. Slugs são gerados pelo fluxo administrativo existente.
- Home, listagem/detalhe do blog e GET público de blog: cache de CDN por 60 segundos apenas em respostas bem-sucedidas, sem stale-while-revalidate. Em múltiplas instâncias/POPs, edições, publicação e despublicação podem demorar até 60 s para aparecer (não é invalidação imediata). Cache não deve servir conteúdo privado.
- Listagem do blog consulta somente o menu (antes consultava banner, menu, depoimentos, FAQ e coleções).
- Pageviews: não registra alterações apenas de query/hash ou reexecuções do efeito na mesma rota; valida caminhos públicos e mantém histórico existente. A variável **server-side** `PAGEVIEW_DB_ENABLED=0` (ou `false`) desativa apenas as novas gravações, em emergência, sem apagar registros e sem alterar Meta Pixel. Padrão ligado. O dashboard fica com contagens históricas enquanto a flag estiver desligada, portanto só desligar após confirmar a alternativa de analytics e obter autorização. Não é rate limit distribuído.
- Painel de visualizações soma o resultado do agrupamento em memória, substituindo uma segunda consulta.

## Validação

`node --test tests/db-operations.test.mjs` (Node 24). Unitários e contratos estáticos não substituem build, teste integrado ou aceite de SEO.

Antes do merge: build e typecheck completos; preview contra banco isolado (não usar o banco de produção para testes de escrita); verificar menu, blog, home, artigos relacionados, redirecionamentos legados, slug inválido 404, falha de banco 5xx, rascunhos não publicados e CRUD admin. Verificar `x-vercel-cache` MISS/HIT e headers de GET público/privado. Registrar consumo por banco antes/depois em volume equivalente. Decidir, com o responsável, se o contador será mantido, migrado para GA4 ou desligado pela flag.
