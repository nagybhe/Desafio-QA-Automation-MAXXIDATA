const express = require('express');
const pessoas = require('./routes/pessoas');
const receitas = require('./routes/receitas');
const totalizadores = require('./routes/totalizadores');
const { resetStore } = require('./store');
const { ApiError } = require('./validation');
const app = express();

app.use(express.json());
app.use('/api/pessoas', pessoas);
app.use('/api/receitas', receitas);
app.use('/api/totalizadores', totalizadores);
app.use((req, res) => res.status(404).json({ codigoErro: 1, mensagemErro: 'A rota ' + req.path + ' não foi encontrada' }));
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({ codigoErro: 3, mensagemErro: 'O corpo da requisição contém JSON inválido' });
  }
  const apiError = error instanceof ApiError ? error : new ApiError(500, 3, 'Erro interno do servidor');
  return res.status(apiError.status).json({ codigoErro: apiError.codigoErro, mensagemErro: apiError.message });
});
app.locals.resetStore = resetStore;
module.exports = app;
