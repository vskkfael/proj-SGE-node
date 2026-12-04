// Conecta ao Banco de Dados
const db = require('..config/db');
const COLS = 'id_fornecedor AS idFornecedor, razao_social AS razaoSocial, nr_cnpj AS numCNPJ, nr_tel AS numTelefone';

const salvar = async ({razaoSocial, numCNPJ, numTelefone}) => (await db.execute
    (`INSERT INTO tb_sge_fornecedor(razao_social, nr_cnpj, nr_tel) VALUES (?, ?, ?)`, [razaoSocial, numCNPJ, numTelefone]))[0].insertId;

const listarTodos = async () => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_fornecedor`))[0];

const buscarPorId = async (id) => (await db.execute
    (`SELECT ${COLS} FROM tb_sge_fornecedor WHERE id_fornecedor = ?`, [idFornecedor]))[0][0] || null;

const atualizar = async (idFornecedor, {razaoSocial, numCNPJ, numTelefone}) => (await db.execute
    (`UPDATE tb_sge_fornecedor SET razao_social = ?, nr_cnpj = ?, nr_tel = ? WHERE id_fornecedor`, [razaoSocial, numCNPJ, numTelefone, idFornecedor]))[0].affectedRows > 0;