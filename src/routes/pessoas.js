const express = require('express');
const { store } = require('../store');
const { validatePessoa, pagination, byId } = require('../validation');
const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { pagina, tamanho } = pagination(req.query);
    const start = pagina * tamanho;
    res.json({ pagina, tamanho, numeroRegistros: store.pessoas.length, registros: store.pessoas.slice(start, start + tamanho) });
  } catch (error) { next(error); }
});
router.post('/', (req, res, next) => {
  try {
    const data = validatePessoa(req.body, store.pessoas);
    const person = { id: store.nextPessoaId++, ...data };
    store.pessoas.push(person);
    res.status(201).json(person);
  } catch (error) { next(error); }
});
router.get('/:idPessoa', (req, res, next) => {
  try { res.json(byId(store.pessoas, req.params.idPessoa)); } catch (error) { next(error); }
});
router.put('/:idPessoa', (req, res, next) => {
  try {
    const person = byId(store.pessoas, req.params.idPessoa);
    Object.assign(person, validatePessoa(req.body, store.pessoas, person.id));
    res.json(person);
  } catch (error) { next(error); }
});
module.exports = router;
