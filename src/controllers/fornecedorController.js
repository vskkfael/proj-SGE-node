const model = require('../models/fornecedorModel');
const { texto, soDigitos, inteiro, exigir } = require('./helpers');

const validar = (b) => {
  const razaoSocial = texto(b.razaoSocial), cnpj = soDigitos(b.cnpj), tel = soDigitos(b.telefone);
  exigir(razaoSocial && razaoSocial.length <= 80, 'Informe a razão social (até 80 caracteres).');
  exigir(cnpj.length === 14, 'O CNPJ deve ter 14 dígitos.');
  exigir(tel === '' || tel.length === 10 || tel.length === 11, 'O telefone deve ter 10 ou 11 dígitos (com DDD).');
  return { razaoSocial, cnpj, telefone: tel || null };
};

exports.listar = async (req, res) => res.json(await model.listarTodos());

exports.buscar = async (req, res) => {
  const f = await model.buscarPorId(inteiro(req.params.id));
  if (!f) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });
  res.json(f);
};

exports.cadastrar = async (req, res) => {
  const id = await model.salvar(validar(req.body));
  res.status(201).json({ id, mensagem: 'Fornecedor cadastrado com sucesso!' });
};

exports.atualizar = async (req, res) => {
  const ok = await model.atualizar(inteiro(req.params.id), validar(req.body));
  if (!ok) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });
  res.json({ mensagem: 'Fornecedor atualizado com sucesso!' });
};

exports.excluir = async (req, res) => {
  const ok = await model.excluir(inteiro(req.params.id));
  if (!ok) return res.status(404).json({ erro: 'Fornecedor não encontrado.' });
  res.json({ mensagem: 'Fornecedor excluído com sucesso!' });
};
