# Desafio QA Automação — Planejamento de Viagem

API REST Node.js/Express para gerenciar pessoas participantes de uma viagem, receitas guardadas e totalizadores. Os dados ficam em memória e são apagados quando a API reinicia.

## Instalação e execução

Requisito: Node.js 18 ou superior.

```Shell
    npm install
```

```Shell
    npm start
```

Por padrão, a API é iniciada na porta 3000. Para utilizar uma porta diferente, basta definir a variável de ambiente PORT

```JavaScript
http://localhost:3000
```

## Testes

```Shell
    npm test
```

Jest organiza as suítes e as asserções; Supertest envia requisições HTTP diretamente à aplicação Express. A API não precisa estar iniciada em outro processo.

## Estrutura do projeto

```text
.
├── .gitignore
├── Docs/
│   ├── DESAFIO QA - 1.postman_collection.json
│   ├── README.md
│   ├── Casos-de-teste.md
│   ├── Revisao-Documentacao.md
│   └── Tarefa-Plan.md
├── src/
│   ├── app.js
│   ├── routes/
│   │   ├── pessoas.js
│   │   ├── receitas.js
│   │   └── totalizadores.js
│   ├── store.js
│   └── validation.js
├── tests/
│   ├── api/
│   │   ├── pessoas/pessoas.test.js
│   │   ├── receitas/receitas.test.js
│   │   └── totalizadores/totalizadores.test.js
│   ├── fixtures/
│   │   ├── pessoas.js
│   │   └── receitas.js
│   └── utils/
│       └── datas.js
├── index.js
├── package.json
└── package-lock.json
```

## Pastas

- Docs contém o material de referência e a documentação específica deste desafio.
- src contém a API e sua lógica.
- tests/api separa a automação por recurso; fixtures e utils guardam dados e funções compartilhadas.

## Contrato da API

- Erros de negócio retornam HTTP 400; recursos ausentes retornam HTTP 404.
- codigoErro 1 representa não encontrado, 2 CPF inválido/duplicado e 3 outras validações.
- Criação retorna 201, leitura e edição 200, exclusão 204 sem corpo.
- Datas seguem YYYY-MM-DD e não podem ser futuras. Meta e valor devem ser positivos.
- O totalizador soma receitas apenas de pessoas ativas.
- Ambiguidades e pressupostos estão descritos em Docs/Revisao-Documentacao.md.
