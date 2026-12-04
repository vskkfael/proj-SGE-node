// Conecta com o Banco de Dados
const db = require('../config/db');
const COLS = 'id_categoria AS idCategoria, nm_categoria AS nmCategoria, ds_categoria AS dsCategoria';

// Método para criar categorias
const salvar = async ({nmCategoria, dsCategoria}) => 
    (await db.execute('INSERT INTO tb_sge_categoria(nm_categoria, ds_categoria) VALUES (?, ?)', 
        [nmCategoria, dsCategoria]))[0].insertId;

// Método de listar todos as categorias
const listarTodos = async () => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_categoria ORDER BY nm_categoria`))[0];

// Método para buscar as categorias pelo ID
const buscarPorId = async (idCategoria) => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_categoria WHERE id_categoria = ?`, [idCategoria]))[0][0] || null;

// Método para atualizar categorias pelas colunas
const atualizar = async (idCategoria, { nmCategoria, dsCategoria }) => (await db.execute
    (`UPDATE tb_sge_categoria SET nm_categoria = ?, ds_categoria = ? WHERE id_categoria = ?`, [nmCategoria, dsCategoria, idCategoria]))[0].affectedRows > 0;

// Método para excluir categorias
const excluir = async (idCategoria) => (await db.execute
    (`DELETE FROM tb_sge_categoria WHERE id_categoria = ?`, [idCategoria]))[0].affectedRows > 0;

// Exportas métodos para o node_module
module.exports = {salvar, listarTodos, buscarPorId, atualizar, excluir};


