const express = require('express');
const { store } = require('../store');
const router = express.Router();

router.get('/', (req, res) => {
  const activeIds = new Set(store.pessoas.filter(person => person.ativo).map(person => person.id));
  const total = store.receitas.filter(item => activeIds.has(item.pessoaId)).reduce((sum, item) => sum + item.valor, 0);
  res.json(Math.round((total + Number.EPSILON) * 100) / 100);
});
module.exports = router;
