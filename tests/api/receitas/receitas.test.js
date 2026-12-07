const request = require('supertest');
const app = require('../../../src/app');
const { pessoa } = require('../../fixtures/pessoas');
const { receita } = require('../../fixtures/receitas');
const { amanha } = require('../../utils/datas');

describe('Receitas', () => {
  let pessoaId;
  beforeEach(async () => {
    app.locals.resetStore();
    pessoaId = (await request(app).post('/api/pessoas').send(pessoa())).body.id;
  });
  test('REC-01 lista padrão', async () => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const r = await request(app).get('/api/receitas');
    expect(r.status).toBe(200); expect(r.body).toMatchObject({ pagina: 0, tamanho: 10, numeroRegistros: 1 });
  });
  test('REC-02 pagina receitas', async () => {
    for (const valor of [10, 20, 30]) await request(app).post('/api/receitas').send(receita(pessoaId, { valor }));
    const r = await request(app).get('/api/receitas?pagina=1&tamanho=2');
    expect(r.status).toBe(200); expect(r.body.numeroRegistros).toBe(3); expect(r.body.registros[0].valor).toBe(30);
  });
  test.each(['pagina=-1', 'tamanho=0'])('REC-03 paginação inválida', async q => {
    const r = await request(app).get('/api/receitas?' + q);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test('REC-04 busca receita existente', async () => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const r = await request(app).get('/api/receitas/1');
    expect(r.status).toBe(200); expect(r.body.valor).toBe(250);
  });
  test('REC-05 404 para receita ausente', async () => {
    const r = await request(app).get('/api/receitas/999');
    expect(r.status).toBe(404); expect(r.body.codigoErro).toBe(1);
  });
  test('REC-06 cria receita', async () => {
    const r = await request(app).post('/api/receitas').send(receita(pessoaId));
    expect(r.status).toBe(201); expect(r.body).toMatchObject({ id: 1, pessoaId, valor: 250 });
  });
  test.each(['pessoaId', 'data', 'valor'])('REC-07 exige campo obrigatório', async field => {
    const p = receita(pessoaId); delete p[field];
    const r = await request(app).post('/api/receitas').send(p);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test.each([['pessoaId', '1'], ['data', 20210215], ['valor', '10']])('REC-08 rejeita tipo inválido', async (field, value) => {
    expect((await request(app).post('/api/receitas').send(receita(pessoaId, { [field]: value }))).status).toBe(400);
  });
  test('REC-09 rejeita pessoa inexistente', async () => {
    const r = await request(app).post('/api/receitas').send(receita(999));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test.each(['2021-02-30', amanha()])('REC-10 rejeita data inválida/futura', async data => {
    expect((await request(app).post('/api/receitas').send(receita(pessoaId, { data }))).status).toBe(400);
  });
  test.each([0, -1, '10'])('REC-11 valor inválido', async valor => {
    const r = await request(app).post('/api/receitas').send(receita(pessoaId, { valor }));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test('REC-12 edita receita', async () => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const r = await request(app).put('/api/receitas/1').send(receita(pessoaId, { valor: 2500.5 }));
    expect(r.status).toBe(200); expect(r.body).toMatchObject({ id: 1, valor: 2500.5 });
  });
  test('REC-13 404 ao editar receita ausente', async () => {
    const r = await request(app).put('/api/receitas/999').send(receita(pessoaId));
    expect(r.status).toBe(404); expect(r.body.codigoErro).toBe(1);
  });
  test.each([[{ valor: null }, 3], [{ pessoaId: 999 }, 3], [{ data: amanha() }, 3], [{ valor: 0 }, 3]])('REC-14 valida atualização', async (extra, code) => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const r = await request(app).put('/api/receitas/1').send(receita(pessoaId, extra));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(code);
  });
  test('REC-14 exige os campos obrigatórios no PUT', async () => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const payload = receita(pessoaId); delete payload.data;
    const r = await request(app).put('/api/receitas/1').send(payload);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test('REC-15 exclui receita e confirma ausência', async () => {
    await request(app).post('/api/receitas').send(receita(pessoaId));
    const del = await request(app).delete('/api/receitas/1');
    expect(del.status).toBe(204); expect(del.text).toBe('');
    expect((await request(app).get('/api/receitas/1')).status).toBe(404);
  });
  test('REC-16 404 ao excluir receita ausente', async () => {
    const r = await request(app).delete('/api/receitas/999');
    expect(r.status).toBe(404); expect(r.body.codigoErro).toBe(1);
  });
});
