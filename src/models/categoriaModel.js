const db = require('../config/db');
const COLS = 'id_categoria AS id, nm_categoria AS nome, ds_categoria AS descricao';

const salvar = async ({ nome, descricao }) =>
  (await db.execute
    ('INSERT INTO TB_SGE_CATEGORIA(nm_categoria, ds_categoria) VALUES (?, ?)', [nome, descricao]))[0].insertId;

const listarTodos = async () => (await db.execute
  (`SELECT ${COLS} FROM TB_SGE_CATEGORIA ORDER BY nm_categoria`))[0];

const buscarPorId = async (id) => (await db.execute
  (`SELECT ${COLS} FROM TB_SGE_CATEGORIA WHERE id_categoria = ?`, [id]))[0][0] || null;

const atualizar = async (id, { nome, descricao }) =>
  (await db.execute
    ('UPDATE TB_SGE_CATEGORIA SET nm_categoria = ?, ds_categoria = ? WHERE id_categoria = ?', [nome, descricao, id]))[0].affectedRows > 0;

const excluir = async (id) => (await db.execute(
  'DELETE FROM TB_SGE_CATEGORIA WHERE id_categoria = ?', [id]))[0].affectedRows > 0;

module.exports = { salvar, listarTodos, buscarPorId, atualizar, excluir };
