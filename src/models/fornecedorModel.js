const db = require('../config/db');
const COLS = 'id_fornecedor AS id, razao_social AS razaoSocial, nr_cnpj AS cnpj, nr_tel AS telefone';

const salvar = async ({ razaoSocial, cnpj, telefone }) =>
    (await db.execute('INSERT INTO TB_SGE_FORNECEDOR(razao_social, nr_cnpj, nr_tel) VALUES (?, ?, ?)', [razaoSocial, cnpj, telefone]))[0].insertId;
const listarTodos = async () => (await db.execute(`SELECT ${COLS} FROM TB_SGE_FORNECEDOR ORDER BY razao_social`))[0];
const buscarPorId = async (id) => (await db.execute(`SELECT ${COLS} FROM TB_SGE_FORNECEDOR WHERE id_fornecedor = ?`, [id]))[0][0] || null;
const atualizar = async (id, { razaoSocial, cnpj, telefone }) =>
    (await db.execute('UPDATE TB_SGE_FORNECEDOR SET razao_social = ?, nr_cnpj = ?, nr_tel = ? WHERE id_fornecedor = ?', [razaoSocial, cnpj, telefone, id]))[0].affectedRows > 0;
const excluir = async (id) => (await db.execute('DELETE FROM TB_SGE_FORNECEDOR WHERE id_fornecedor = ?', [id]))[0].affectedRows > 0;

module.exports = { salvar, listarTodos, buscarPorId, atualizar, excluir };
