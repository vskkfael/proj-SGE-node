const db = require('../config/db');

// Estoque atual = soma das entradas - soma das saídas (calculado, nunca gravado).
// Situação: <= 0 "Sem estoque" | abaixo do mínimo "Baixo" | senão "Normal".
const SELECT = `
  SELECT p.id_produto AS id, p.id_categoria AS idCategoria, c.nm_categoria AS categoria,
         p.id_fornecedor AS idFornecedor, f.razao_social AS fornecedor,
         p.nm_produto AS nome, p.qt_estoque_min AS estoqueMin,
         COALESCE(SUM(CASE m.tp_movimentacao WHEN 'E' THEN m.qt_movimentacao WHEN 'S' THEN -m.qt_movimentacao END), 0) AS estoqueAtual
  FROM TB_SGE_PRODUTO p
  JOIN TB_SGE_CATEGORIA c ON c.id_categoria = p.id_categoria
  JOIN TB_SGE_FORNECEDOR f ON f.id_fornecedor = p.id_fornecedor
  LEFT JOIN TB_SGE_MOVIMENTACAO m ON m.id_produto = p.id_produto`;
const GROUP = 'GROUP BY p.id_produto, c.nm_categoria, f.razao_social';

const comSituacao = (p) => {
  const atual = Number(p.estoqueAtual);
  return { ...p, estoqueAtual: atual, situacao: atual <= 0 ? 'Sem estoque' : atual <= 5 ? 'Crítico' : atual < p.estoqueMin ? 'Baixo' : 'Normal' };
};

const listarTodos = async () => (await db.execute(`${SELECT} ${GROUP} ORDER BY p.nm_produto`))[0].map(comSituacao);

const buscarPorId = async (id) => {
  const [rows] = await db.execute(`${SELECT} WHERE p.id_produto = ? ${GROUP}`, [id]);
  return rows[0] ? comSituacao(rows[0]) : null;
};

// Cadastra o produto e, se houver estoque inicial, a 1ª entrada — tudo na mesma transação.
const salvar = async ({ idCategoria, idFornecedor, nome, estoqueMin, estoqueInicial }) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [r] = await conn.execute(
      'INSERT INTO TB_SGE_PRODUTO(id_categoria, id_fornecedor, nm_produto, qt_estoque_min) VALUES (?, ?, ?, ?)',
      [idCategoria, idFornecedor, nome, estoqueMin]);
    if (estoqueInicial > 0) {
      await conn.execute("INSERT INTO TB_SGE_MOVIMENTACAO(id_produto, tp_movimentacao, qt_movimentacao) VALUES (?, 'E', ?)",
        [r.insertId, estoqueInicial]);
    }
    await conn.commit();
    return r.insertId;
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
};

const atualizar = async (id, { idCategoria, idFornecedor, nome, estoqueMin }) =>
  (await db.execute(
    'UPDATE TB_SGE_PRODUTO SET id_categoria = ?, id_fornecedor = ?, nm_produto = ?, qt_estoque_min = ? WHERE id_produto = ?',
    [idCategoria, idFornecedor, nome, estoqueMin, id]))[0].affectedRows > 0;

// Apaga o histórico do produto e depois o produto (a FK exige essa ordem).
const excluir = async (id) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    await conn.execute('DELETE FROM TB_A_SGE_MATERIA_PRODUTO WHERE id_produto = ?', [id]);
    await conn.execute('DELETE FROM TB_SGE_MOVIMENTACAO WHERE id_produto = ?', [id]);
    const [r] = await conn.execute('DELETE FROM TB_SGE_PRODUTO WHERE id_produto = ?', [id]);
    await conn.commit();
    return r.affectedRows > 0;
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
};

module.exports = { listarTodos, buscarPorId, salvar, atualizar, excluir };
