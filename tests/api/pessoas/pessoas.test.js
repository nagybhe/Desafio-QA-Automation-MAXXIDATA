const request = require('supertest');
const app = require('../../../src/app');
const { pessoa } = require('../../fixtures/pessoas');
const { amanha } = require('../../utils/datas');

describe('Pessoas', () => {
  beforeEach(() => app.locals.resetStore());

  test('PES-01 lista com paginação padrão', async () => {
    await request(app).post('/api/pessoas').send(pessoa());
    await request(app).post('/api/pessoas').send(pessoa({ nome: 'Maria', cpf: null }));
    const r = await request(app).get('/api/pessoas');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ pagina: 0, tamanho: 10, numeroRegistros: 2 });
    expect(r.body.registros).toHaveLength(2);
  });
  test('PES-02 pagina a lista', async () => {
    for (const nome of ['Ana', 'Bia', 'Caio']) await request(app).post('/api/pessoas').send(pessoa({ nome, cpf: null }));
    const r = await request(app).get('/api/pessoas?pagina=1&tamanho=2');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ pagina: 1, tamanho: 2, numeroRegistros: 3 });
    expect(r.body.registros[0].nome).toBe('Caio');
  });
  test.each(['pagina=-1', 'tamanho=0'])('PES-03 rejeita paginação inválida', async q => {
    const r = await request(app).get('/api/pessoas?' + q);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test('PES-04 busca pessoa existente', async () => {
    await request(app).post('/api/pessoas').send(pessoa());
    const r = await request(app).get('/api/pessoas/1');
    expect(r.status).toBe(200); expect(r.body.nome).toBe('João da Silva');
  });
  test('PES-05 404 para pessoa ausente', async () => {
    const r = await request(app).get('/api/pessoas/999');
    expect(r.status).toBe(404); expect(r.body.codigoErro).toBe(1);
  });
  test('PES-06 cria pessoa válida', async () => {
    const r = await request(app).post('/api/pessoas').send(pessoa());
    expect(r.status).toBe(201); expect(r.body).toMatchObject({ id: 1, cpf: '529.982.247-25', meta: 1000 });
  });
  test('PES-07 CPF opcional', async () => {
    const p = pessoa(); delete p.cpf;
    const r = await request(app).post('/api/pessoas').send(p);
    expect(r.status).toBe(201); expect(r.body.cpf).toBeNull();
  });
  test.each(['nome', 'dataNascimento', 'ativo', 'meta'])('PES-08 exige campo obrigatório', async field => {
    const p = pessoa(); delete p[field];
    const r = await request(app).post('/api/pessoas').send(p);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test.each([['nome', 12], ['dataNascimento', 20000101], ['ativo', 'true'], ['meta', '1000']])('PES-09 rejeita tipo inválido', async (field, value) => {
    const r = await request(app).post('/api/pessoas').send(pessoa({ [field]: value }));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test.each(['   ', 'x'.repeat(51)])('PES-10 rejeita nome vazio ou longo', async nome => {
    expect((await request(app).post('/api/pessoas').send(pessoa({ nome }))).status).toBe(400);
  });
  test.each(['2001-02-30', amanha()])('PES-11 rejeita data inválida ou futura', async dataNascimento => {
    expect((await request(app).post('/api/pessoas').send(pessoa({ dataNascimento }))).status).toBe(400);
  });
  test('PES-12 rejeita CPF inválido', async () => {
    const r = await request(app).post('/api/pessoas').send(pessoa({ cpf: '123.456.789-00' }));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(2);
  });
  test('PES-13 CPF duplicado', async () => {
    await request(app).post('/api/pessoas').send(pessoa());
    const r = await request(app).post('/api/pessoas').send(pessoa({ nome: 'Outra pessoa' }));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(2);
  });
  test.each([0, -1, '100'])('PES-14 meta inválida', async meta => {
    const r = await request(app).post('/api/pessoas').send(pessoa({ meta }));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
  test('PES-15 edita pessoa', async () => {
    await request(app).post('/api/pessoas').send(pessoa());
    const r = await request(app).put('/api/pessoas/1').send(pessoa({ nome: 'Atualizado', meta: 2000 }));
    expect(r.status).toBe(200); expect(r.body).toMatchObject({ id: 1, nome: 'Atualizado', meta: 2000 });
  });
  test('PES-16 404 ao editar pessoa ausente', async () => {
    const r = await request(app).put('/api/pessoas/999').send(pessoa());
    expect(r.status).toBe(404); expect(r.body.codigoErro).toBe(1);
  });
  test.each([[{ nome: null }, 3], [{ cpf: '123.456.789-00' }, 2], [{ dataNascimento: amanha() }, 3], [{ meta: 0 }, 3]])('PES-17 valida atualização', async (extra, code) => {
    await request(app).post('/api/pessoas').send(pessoa());
    const r = await request(app).put('/api/pessoas/1').send(pessoa(extra));
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(code);
  });
  test('PES-17 exige os campos obrigatórios no PUT', async () => {
    await request(app).post('/api/pessoas').send(pessoa());
    const payload = pessoa(); delete payload.nome;
    const r = await request(app).put('/api/pessoas/1').send(payload);
    expect(r.status).toBe(400); expect(r.body.codigoErro).toBe(3);
  });
});
