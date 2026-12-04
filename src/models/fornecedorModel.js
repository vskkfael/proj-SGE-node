// Conecta ao Banco de Dados
const db = require('..config/db');
const COLS = 'id_fornecedor AS idFornecedor, razao_social AS razaoSocial, nr_cnpj AS numCNPJ, nr_tel AS numTelefone';

// Método para criar categorias
const salvar = async ({razaoSocial, numCNPJ, numTelefone}) => (await db.execute
    (`INSERT INTO tb_sge_fornecedor(razao_social, nr_cnpj, nr_tel) VALUES (?, ?, ?)`, [razaoSocial, numCNPJ, numTelefone]))[0].insertId;

// Método de listar todos as categorias
const listarTodos = async () => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_fornecedor`))[0];

// Método para buscar as categorias pelo ID
const buscarPorId = async (id) => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_fornecedor WHERE id_fornecedor = ?`, [idFornecedor]))[0][0] || null;

// Método para atualizar categorias pelas colunas
const atualizar = async (idFornecedor, {razaoSocial, numCNPJ, numTelefone}) => (await db.execute
    (`UPDATE tb_sge_fornecedor SET razao_social = ?, nr_cnpj = ?, nr_tel = ? WHERE id_fornecedor`, [razaoSocial, numCNPJ, numTelefone, idFornecedor]))[0].affectedRows > 0;

// Método para excluir categorias
const excluir = async (idFornecedor) => (await db.execute
    (`DELETE FROM tb_sge_fornecedor WHERE id_fornecedor = ?`, [idFornecedor]))[0].affectedRows > 0;

// Exportas métodos para o node_module
module.exports = { salvar, listarTodos, buscarPorId, atualizar, excluir };