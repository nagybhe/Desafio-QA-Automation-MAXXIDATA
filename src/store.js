const store = { pessoas: [], receitas: [], nextPessoaId: 1, nextReceitaId: 1 };
function resetStore() {
  store.pessoas.length = 0;
  store.receitas.length = 0;
  store.nextPessoaId = 1;
  store.nextReceitaId = 1;
}
module.exports = { store, resetStore };
