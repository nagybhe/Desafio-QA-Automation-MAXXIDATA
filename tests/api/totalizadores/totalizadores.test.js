const request = require('supertest');
const app = require('../../../src/app');
const { pessoa } = require('../../fixtures/pessoas');
const { receita } = require('../../fixtures/receitas');

describe('Totalizadores', () => {
  beforeEach(() => app.locals.resetStore());
  test('TOT-01 soma receitas apenas de pessoa ativa', async () => {
    const a = await request(app).post('/api/pessoas').send(pessoa());
    const i = await request(app).post('/api/pessoas').send(pessoa({ nome: 'Maria', cpf: null, ativo: false }));
    await request(app).post('/api/receitas').send(receita(a.body.id, { valor: 100 }));
    await request(app).post('/api/receitas').send(receita(a.body.id, { valor: 100 }));
    await request(app).post('/api/receitas').send(receita(i.body.id, { valor: 50 }));
    const r = await request(app).get('/api/totalizadores');
    expect(r.status).toBe(200); expect(r.body).toBe(200);
  });
  test('TOT-02 retorna zero sem receitas elegíveis', async () => {
    const i = await request(app).post('/api/pessoas').send(pessoa({ ativo: false }));
    await request(app).post('/api/receitas').send(receita(i.body.id, { valor: 50 }));
    const r = await request(app).get('/api/totalizadores');
    expect(r.status).toBe(200); expect(r.body).toBe(0);
  });
});
