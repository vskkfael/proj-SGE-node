const model = require('../models/movimentacaoModel');
const { inteiro, exigir } = require('./helpers');

exports.listar = async (req, res) => res.json(await model.listarTodos());

exports.buscar = async (req, res) => {
  const m = await model.buscarPorId(inteiro(req.params.id));
  if (!m) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
  res.json(m);
};

// Equivale a adicionarQtd / removerQtd do ProdutoController.java
exports.registrar = async (req, res) => {
  const idProduto = inteiro(req.body.idProduto), quantidade = inteiro(req.body.quantidade);
  const tipo = String(req.body.tipo || '').toUpperCase();
  exigir(idProduto > 0, 'Selecione um produto.');
  exigir(['E', 'S'].includes(tipo), 'O tipo deve ser E (entrada) ou S (saída).');
  exigir(quantidade > 0, 'A quantidade deve ser maior que zero.');
  const id = await model.registrar({ idProduto, tipo, quantidade });
  if (!id) return res.status(404).json({ erro: 'Produto não encontrado.' });
  res.status(201).json({ id, mensagem: tipo === 'E' ? 'Entrada registrada!' : 'Saída registrada!' });
};

exports.excluir = async (req, res) => {
  const ok = await model.excluir(inteiro(req.params.id));
  if (!ok) return res.status(404).json({ erro: 'Movimentação não encontrada.' });
  res.json({ mensagem: 'Movimentação excluída com sucesso!' });
};
