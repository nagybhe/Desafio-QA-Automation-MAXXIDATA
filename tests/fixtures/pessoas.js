const pessoa = (extra = {}) => ({
  nome: 'João da Silva',
  dataNascimento: '2000-01-01',
  cpf: '529.982.247-25',
  ativo: true,
  meta: 1000,
  ...extra,
});

module.exports = { pessoa };
