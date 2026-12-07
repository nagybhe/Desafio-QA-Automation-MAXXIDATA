# Plano de implementação — API de Planejamento de Viagem

**Objetivo:** Produzir revisão da collection, casos de teste, API Express em memória e automação Jest/Supertest para todas as operações documentadas.

**Arquitetura:** Aplicação Express com rotas e armazenamento arrays em módulos separados e exportação do app para testes isolados. Os testes exercitam o contrato HTTP por Supertest e reinicializam estado entre casos.

**Stack:** Node.js, Express, Jest, Supertest.

**Fonte:** `Docs/DESAFIO QA - 1.postman_collection.json`.

## Restrições e decisões

- Manter os 11 endpoints presentes na collection, sem criar rotas de negócio extras.
- Erro de negócio retorna HTTP 400; recurso ausente retorna HTTP 404.
- `codigoErro: 1` para não encontrado, `2` para CPF inválido/duplicado, `3` para outras regras de entrada/negócio; a collection só associa claramente o código 2 ao CPF e 3 ao valor.
- CPF opcional aceita ausência, `null` e string vazia; CPF informado deve ter máscara `000.000.000-00` e dígitos verificadores válidos.
- Datas aceitas estritamente em `YYYY-MM-DD`, válidas no calendário e não futuras.
- Meta e valor devem ser números positivos; duplicidade de CPF informado será rejeitada como decisão de negócio documentada.
- Paginação inicia em zero. Valores padrão: página 0, tamanho 10; página e tamanho devem ser inteiros não negativos/positivos.

## Arquivos

- `Docs/Revisao-Documentacao.md`: achados, impacto e correções propostas.
- `Docs/Casos-de-teste.md`: cenários dos 11 endpoints e validações.
- `src/app.js`: aplicação e middleware de parsing/erros.
- `src/routes/*.js`: rotas por recurso.
- `src/store.js`: arrays e reinicialização de estado.
- `src/validation.js`: validadores e erros do domínio.
- `index.js`: inicialização HTTP.
- `tests/api/<recurso>/<recurso>.test.js`: testes HTTP por recurso.
- `package.json`: scripts start/test e dependências.
- `README.md`: instalação, execução e estrutura.
- `CONTEXTO_PROJETO.md`: stack, estrutura, decisões e pendências atualizadas.

## Etapas

1. Derivar revisão e casos a partir da collection.
2. Criar testes HTTP e verificar falha inicial.
3. Implementar store, validações e endpoints até passar os testes.
4. Escrever documentação de execução e atualizar o contexto.
5. Executar a suíte completa e revisar o estado final.
