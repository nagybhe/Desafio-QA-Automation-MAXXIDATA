# Casos de teste — API de Planejamento de Viagem

Base: http://localhost:3000. Os testes iniciam com estado limpo, exceto quando indicado. Erros têm corpo {codigoErro, mensagemErro}; 400 = negócio e 404 = não encontrado.

| ID | Endpoint | Cenário | Pré-condição | Passos | Dados de entrada | Resultado esperado | Tipo |
|---|---|---|---|---|---|---|---|
| PES-01 | GET /api/pessoas | Lista padrão | Duas pessoas | GET sem query | — | 200, página 0, tamanho 10, registros e contagem corretos | positivo |
| PES-02 | GET /api/pessoas | Paginação | Três pessoas | GET query | pagina=1&tamanho=2 | 200, página/tamanho solicitados e fatia correta | positivo |
| PES-03 | GET /api/pessoas | Query inválida | — | GET query | pagina=-1 ou tamanho=0 | 400, codigoErro 3 | negativo |
| PES-04 | GET /api/pessoas/{idPessoa} | Busca existente | Pessoa 1 | GET /1 | id=1 | 200 e representação da pessoa | positivo |
| PES-05 | GET /api/pessoas/{idPessoa} | Busca inexistente | Sem ID 999 | GET /999 | id=999 | 404, codigoErro 1 | negativo |
| PES-06 | POST /api/pessoas | Cadastro válido | — | POST JSON | nome, dataNascimento 2000-01-01, CPF válido, ativo true, meta 1000 | 201, ID gerado e dados persistidos | positivo |
| PES-07 | POST /api/pessoas | CPF opcional | — | POST sem CPF | Campos obrigatórios válidos | 201, cpf null | positivo |
| PES-08 | POST /api/pessoas | Campo obrigatório ausente | — | Repetir POST omitindo cada campo | nome, dataNascimento, ativo ou meta ausente | 400, codigoErro 3 | negativo |
| PES-09 | POST /api/pessoas | Tipo inválido | — | POST com tipo incorreto | nome número, data número, ativo string, meta string | 400, codigoErro 3 | negativo |
| PES-10 | POST /api/pessoas | Nome vazio ou >50 | — | POST | espaços ou string de 51 caracteres | 400, codigoErro 3 | borda |
| PES-11 | POST /api/pessoas | Data inválida/futura | — | POST | 2001-02-30 ou amanhã | 400, codigoErro 3 | negativo |
| PES-12 | POST /api/pessoas | CPF inválido | — | POST | CPF com máscara correta e dígitos inválidos | 400, codigoErro 2 | negativo |
| PES-13 | POST /api/pessoas | CPF duplicado | CPF já cadastrado | POST segunda pessoa | Mesmo CPF válido já cadastrado | 400, codigoErro 2 | negativo |
| PES-14 | POST /api/pessoas | Meta <= 0 | — | POST | meta 0, -1 ou string | 400, codigoErro 3 | negativo |
| PES-15 | PUT /api/pessoas/{idPessoa} | Atualização válida | Pessoa 1 | PUT integral | Dados válidos e meta 2000 | 200, dados alterados e ID mantido | positivo |
| PES-16 | PUT /api/pessoas/{idPessoa} | Atualização inexistente | Sem ID 999 | PUT integral | ID 999 e payload válido | 404, codigoErro 1 | negativo |
| PES-17 | PUT /api/pessoas/{idPessoa} | Validação no PUT | Pessoa 1 | PUT com campo ausente, CPF inválido, data futura ou meta <= 0 | Variantes inválidas | 400, código 2 para CPF, 3 para demais | negativo |
| REC-01 | GET /api/receitas | Lista padrão | Receita cadastrada | GET sem query | — | 200, envelope paginado e receita | positivo |
| REC-02 | GET /api/receitas | Paginação | Três receitas | GET query | pagina=1&tamanho=2 | 200, fatia correta | positivo |
| REC-03 | GET /api/receitas | Query inválida | — | GET query | pagina=-1 ou tamanho=0 | 400, codigoErro 3 | negativo |
| REC-04 | GET /api/receitas/{idReceita} | Busca existente | Receita 1 | GET /1 | id=1 | 200 e representação | positivo |
| REC-05 | GET /api/receitas/{idReceita} | Busca inexistente | Sem ID 999 | GET /999 | id=999 | 404, codigoErro 1 | negativo |
| REC-06 | POST /api/receitas | Cadastro válido | Pessoa 1 cadastrada | POST JSON | pessoaId 1, data 2021-02-15, valor 2500 | 201, ID e valores persistidos | positivo |
| REC-07 | POST /api/receitas | Campo obrigatório ausente | Pessoa 1 cadastrada | Repetir POST omitindo cada campo | pessoaId, data ou valor ausente | 400, codigoErro 3 | negativo |
| REC-08 | POST /api/receitas | Tipo inválido | Pessoa 1 cadastrada | POST com tipo incorreto | pessoaId/data/valor como string ou data numérica | 400, codigoErro 3 | negativo |
| REC-09 | POST /api/receitas | Pessoa inexistente | Sem pessoa 999 | POST | pessoaId 999, data válida, valor 10 | 400, codigoErro 3 | negativo |
| REC-10 | POST /api/receitas | Data inválida/futura | Pessoa 1 | POST | 2021-02-30 ou amanhã | 400, codigoErro 3 | negativo |
| REC-11 | POST /api/receitas | Valor <= 0 | Pessoa 1 | POST | valor 0, -1 ou string | 400, codigoErro 3 | negativo |
| REC-12 | PUT /api/receitas/{idReceita} | Atualização válida | Receita 1 e pessoa 1 | PUT integral | valor 2500.50 e demais campos válidos | 200, dados alterados e ID mantido | positivo |
| REC-13 | PUT /api/receitas/{idReceita} | Atualização inexistente | Sem ID 999 | PUT integral | ID 999 e payload válido | 404, codigoErro 1 | negativo |
| REC-14 | PUT /api/receitas/{idReceita} | Validação no PUT | Receita 1 | PUT com campo ausente, pessoa inexistente, data futura ou valor <= 0 | Variantes inválidas | 400, codigoErro 3 | negativo |
| REC-15 | DELETE /api/receitas/{idReceita} | Excluir existente | Receita 1 | DELETE /1 e depois GET /1 | id=1 | 204 sem corpo; GET subsequente 404 | positivo |
| REC-16 | DELETE /api/receitas/{idReceita} | Excluir inexistente | Sem ID 999 | DELETE /999 | id=999 | 404, codigoErro 1 | negativo |
| TOT-01 | GET /api/totalizadores | Soma só pessoas ativas | Ativa e inativa com receitas | GET | Ativa com 2x100; inativa com 50 | 200, escalar JSON 200 | positivo |
| TOT-02 | GET /api/totalizadores | Sem receitas elegíveis | Vazio ou só pessoa inativa | GET | — | 200, escalar JSON 0 | borda |
