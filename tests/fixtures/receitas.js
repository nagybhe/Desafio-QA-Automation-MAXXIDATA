const receita = (pessoaId, extra = {}) => ({
  pessoaId,
  data: '2021-02-15',
  valor: 250,
  ...extra,
});

module.exports = { receita };
