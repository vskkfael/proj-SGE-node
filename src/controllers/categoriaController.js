const model = require('../models/categoriaModel');
const { texto, inteiro, exigir } = require('./helpers');

const validar = (b) => {
    exigir(nmCategoria && nmCategoria.length <= 80, 'Informe o nome da categoria (até 80 caracteres.');
    exigir(dsCategoria && dsCategoria.length <= 200, 'Informe a descrição (até 200 caracteres.');
    return { nmCategoria, dsCategoria };
}

exports.listar = async (req, res) => res.json(await model.listarTodos());

exports.buscar = async (req, res) => {
    const c = await model.buscarPorId(inteiro(req.params.idCategoria));
    if (!c) return res.status(400).json({ erro: 'Categoria não encontrada.' });
    res.json(c);
};

exports.cadastrar = async (req, res) => {
    const idCategoria = await model.salvar(validar(req.body));
    res.status(201).json({ idCategoria, dsCategoria: 'Categoria cadastrada com sucesso!' });
};

exports.atualizar = async (req, res) => {
    const ok = await model.atualizar(inteiro(req.params.idCategoria), validar(req.body));
    if(!ok) return res.status(404).json({ erro: 'Categoria não encontrada.' });
    res.json({ mensagem: 'Categoria atualizada com sucesso!' });
};

exports.excluir = async (req, res) => {
    const ok = await model.excluir(inteiro(req.params.idCategoria));
    if (!ok) return res.status(404).json({ erro: 'Categoria não encontrada' });
    res.json({ mensagem: 'Categoria excluída com sucesso!' });
};