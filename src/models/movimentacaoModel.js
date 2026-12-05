const db = require('../config/db');

const saldoDe = async (conn, idProduto) => {
  const [rows] = await conn.execute(
    `SELECT COALESCE(SUM(CASE tp_movimentacao WHEN 'E' THEN qt_movimentacao ELSE -qt_movimentacao END), 0) AS saldo
     FROM TB_SGE_MOVIMENTACAO WHERE id_produto = ?`, [idProduto]);
  return Number(rows[0].saldo);
};
const erro = (msg, status) => Object.assign(new Error(msg), { status });

// "estoqueApos" = saldo acumulado do produto até aquela movimentação (window function, MySQL 8+).
const listarTodos = async () => (await db.execute(`
  SELECT * FROM (
    SELECT m.id_movimentacao AS id, m.id_produto AS idProduto, p.nm_produto AS produto,
           m.tp_movimentacao AS tipo, m.qt_movimentacao AS quantidade, m.dt_movimentacao AS data,
           CAST(SUM(CASE m.tp_movimentacao WHEN 'E' THEN m.qt_movimentacao ELSE -m.qt_movimentacao END)
             OVER (PARTITION BY m.id_produto ORDER BY m.dt_movimentacao, m.id_movimentacao) AS SIGNED) AS estoqueApos
    FROM TB_SGE_MOVIMENTACAO m JOIN TB_SGE_PRODUTO p ON p.id_produto = m.id_produto
  ) t ORDER BY t.data DESC, t.id DESC`))[0];

const buscarPorId = async (id) => (await db.execute(
  `SELECT m.id_movimentacao AS id, m.id_produto AS idProduto, p.nm_produto AS produto,
          m.tp_movimentacao AS tipo, m.qt_movimentacao AS quantidade, m.dt_movimentacao AS data
   FROM TB_SGE_MOVIMENTACAO m JOIN TB_SGE_PRODUTO p ON p.id_produto = m.id_produto
   WHERE m.id_movimentacao = ?`, [id]))[0][0] || null;

// Entrada (E) ou saída (S). FOR UPDATE trava a linha do produto, como no adicionarQtd/removerQtd do Java.
const registrar = async ({ idProduto, tipo, quantidade }) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [p] = await conn.execute('SELECT id_produto FROM TB_SGE_PRODUTO WHERE id_produto = ? FOR UPDATE', [idProduto]);
    if (!p.length) { await conn.rollback(); return null; }
    if (tipo === 'S') {
      const saldo = await saldoDe(conn, idProduto);
      if (quantidade > saldo) throw erro(`Estoque insuficiente. Disponível: ${saldo}`, 422);
    }
    const [r] = await conn.execute(
      'INSERT INTO TB_SGE_MOVIMENTACAO(id_produto, tp_movimentacao, qt_movimentacao, dt_movimentacao) VALUES (?, ?, ?, NOW())',
      [idProduto, tipo, quantidade]);
    await conn.commit();
    return r.insertId;
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
};

// Só exclui se o estoque não ficar negativo (apagar uma entrada reduz o saldo).
const excluir = async (id) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [rows] = await conn.execute('SELECT id_produto, tp_movimentacao, qt_movimentacao FROM TB_SGE_MOVIMENTACAO WHERE id_movimentacao = ?', [id]);
    if (!rows.length) { await conn.rollback(); return false; }
    const m = rows[0];
    if (m.tp_movimentacao === 'E' && (await saldoDe(conn, m.id_produto)) - m.qt_movimentacao < 0)
      throw erro('Não é possível excluir: o estoque do produto ficaria negativo.', 422);
    await conn.execute('DELETE FROM TB_SGE_MOVIMENTACAO WHERE id_movimentacao = ?', [id]);
    await conn.commit();
    return true;
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
};

module.exports = { listarTodos, buscarPorId, registrar, excluir };
