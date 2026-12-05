const model = require('../models/produtoModel');
const { texto, inteiro, exigir } = require('./helpers');

const validar = (b) => {
  const nome = texto(b.nome);
  const idCategoria = inteiro(b.idCategoria), idFornecedor = inteiro(b.idFornecedor);
  const estoqueMin = inteiro(b.estoqueMin);
  const estoqueInicial = b.estoqueInicial === undefined || b.estoqueInicial === '' ? 0 : inteiro(b.estoqueInicial);
  exigir(nome && nome.length <= 80, 'Informe o nome do produto (até 80 caracteres).');
  exigir(idCategoria > 0, 'Selecione uma categoria.');
  exigir(idFornecedor > 0, 'Selecione um fornecedor.');
  exigir(estoqueMin >= 0, 'O estoque mínimo deve ser um número maior ou igual a zero.');
  exigir(estoqueInicial >= 0, 'O estoque inicial deve ser um número maior ou igual a zero.');
  return { nome, idCategoria, idFornecedor, estoqueMin, estoqueInicial };
};

exports.listar = async (req, res) => res.json(await model.listarTodos());

exports.buscar = async (req, res) => {
  const p = await model.buscarPorId(inteiro(req.params.id));
  if (!p) return res.status(404).json({ erro: 'Produto não encontrado.' });
  res.json(p);
};

exports.cadastrar = async (req, res) => {
  const id = await model.salvar(validar(req.body));
  res.status(201).json({ id, mensagem: 'Produto cadastrado com sucesso!' });
};

exports.atualizar = async (req, res) => {
  const ok = await model.atualizar(inteiro(req.params.id), validar(req.body));
  if (!ok) return res.status(404).json({ erro: 'Produto não encontrado.' });
  res.json({ mensagem: 'Produto atualizado com sucesso!' });
};

exports.excluir = async (req, res) => {
  const ok = await model.excluir(inteiro(req.params.id));
  if (!ok) return res.status(404).json({ erro: 'Produto não encontrado.' });
  res.json({ mensagem: 'Produto excluído com sucesso!' });
};
