const express = require('express');
const { store } = require('../store');
const { validateReceita, pagination, byId } = require('../validation');
const router = express.Router();

router.get('/', (req, res, next) => {
  try {
    const { pagina, tamanho } = pagination(req.query);
    const start = pagina * tamanho;
    res.json({ pagina, tamanho, numeroRegistros: store.receitas.length, registros: store.receitas.slice(start, start + tamanho) });
  } catch (error) { next(error); }
});
router.post('/', (req, res, next) => {
  try {
    const data = validateReceita(req.body, store.pessoas);
    const item = { id: store.nextReceitaId++, ...data };
    store.receitas.push(item);
    res.status(201).json(item);
  } catch (error) { next(error); }
});
router.get('/:idReceita', (req, res, next) => {
  try { res.json(byId(store.receitas, req.params.idReceita)); } catch (error) { next(error); }
});
router.put('/:idReceita', (req, res, next) => {
  try {
    const item = byId(store.receitas, req.params.idReceita);
    Object.assign(item, validateReceita(req.body, store.pessoas));
    res.json(item);
  } catch (error) { next(error); }
});
router.delete('/:idReceita', (req, res, next) => {
  try {
    const item = byId(store.receitas, req.params.idReceita);
    store.receitas.splice(store.receitas.indexOf(item), 1);
    res.status(204).end();
  } catch (error) { next(error); }
});
module.exports = router;
