class ApiError extends Error {
  constructor(status, codigoErro, message) {
    super(message);
    this.status = status;
    this.codigoErro = codigoErro;
  }
}
const badRequest = (message, codigoErro = 3) => new ApiError(400, codigoErro, message);
const notFound = (id) => new ApiError(404, 1, 'O registro ' + id + ' não foi encontrado');
function requireObject(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw badRequest('O corpo deve ser um objeto JSON');
}
function required(body, field) {
  if (!Object.prototype.hasOwnProperty.call(body, field) || body[field] === null || body[field] === '') {
    throw badRequest('O campo ' + field + ' é obrigatório');
  }
}
function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value && value <= new Date().toISOString().slice(0, 10);
}
function validCpf(cpf) {
  if (typeof cpf !== 'string' || !/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(cpf)) return false;
  const digits = cpf.replace(/\D/g, '');
  if (/^(\d)\1{10}$/.test(digits)) return false;
  const check = length => {
    const sum = digits.slice(0, length).split('').reduce((total, digit, index) => total + Number(digit) * (length + 1 - index), 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return check(9) === Number(digits[9]) && check(10) === Number(digits[10]);
}
const positiveNumber = value => typeof value === 'number' && Number.isFinite(value) && value > 0;
function validatePessoa(body, pessoas, currentId = null) {
  requireObject(body);
  for (const field of ['nome', 'dataNascimento', 'ativo', 'meta']) required(body, field);
  if (typeof body.nome !== 'string' || body.nome.trim().length < 1 || body.nome.trim().length > 50) throw badRequest('O campo nome deve conter de 1 a 50 caracteres');
  if (!validDate(body.dataNascimento)) throw badRequest('dataNascimento deve ser YYYY-MM-DD válida e não futura');
  if (typeof body.ativo !== 'boolean') throw badRequest('O campo ativo deve ser booleano');
  if (!positiveNumber(body.meta)) throw badRequest('O campo meta deve ser número maior que zero');
  const cpf = body.cpf === undefined || body.cpf === null || body.cpf === '' ? null : body.cpf;
  if (cpf !== null && !validCpf(cpf)) throw badRequest('O cpf informado não é válido', 2);
  if (cpf !== null) {
    const normalized = cpf.replace(/\D/g, '');
    if (pessoas.some(person => person.id !== currentId && person.cpf && person.cpf.replace(/\D/g, '') === normalized)) {
      throw badRequest('O cpf informado já está cadastrado', 2);
    }
  }
  return { nome: body.nome.trim(), dataNascimento: body.dataNascimento, cpf, ativo: body.ativo, meta: body.meta };
}
function validateReceita(body, pessoas) {
  requireObject(body);
  for (const field of ['pessoaId', 'data', 'valor']) required(body, field);
  if (!Number.isInteger(body.pessoaId) || body.pessoaId <= 0) throw badRequest('pessoaId deve ser inteiro positivo');
  if (!pessoas.some(person => person.id === body.pessoaId)) throw badRequest('A pessoa ' + body.pessoaId + ' não foi encontrada');
  if (!validDate(body.data)) throw badRequest('data deve ser YYYY-MM-DD válida e não futura');
  if (!positiveNumber(body.valor)) throw badRequest('valor deve ser número maior que zero');
  return { pessoaId: body.pessoaId, data: body.data, valor: Math.round(body.valor * 100) / 100 };
}
function pagination(query) {
  const parse = (value, fallback, min) => {
    if (value === undefined) return fallback;
    if (!/^\d+$/.test(value) || Number(value) < min) throw badRequest('pagina e tamanho devem ser inteiros válidos');
    return Number(value);
  };
  return { pagina: parse(query.pagina, 0, 0), tamanho: parse(query.tamanho, 10, 1) };
}
function byId(records, rawId) {
  if (!/^\d+$/.test(String(rawId)) || Number(rawId) <= 0) throw notFound(rawId);
  const record = records.find(item => item.id === Number(rawId));
  if (!record) throw notFound(rawId);
  return record;
}
module.exports = { ApiError, badRequest, validatePessoa, validateReceita, pagination, byId };
