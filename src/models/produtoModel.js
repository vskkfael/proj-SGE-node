const db = require('../config/db.js');

const vwModel = `SELECT 
		m.id_movimentacao AS idMovimentacao,
			CASE
				WHEN m.tp_movimentacao = 'E' THEN 'Entrada'
			ELSE 'Saída'
		END AS tp_movimentacao,
		m.dt_movimentacao AS dtMovimentacao,
		m.qt_movimentacao AS qtMovimentacao,
		m.qt_estoque_atual AS qtEstoqueAtual
        f.id_fornecedor AS idFornecedor,
		f.razao_social AS razaoSocial,
		m.id_produto AS idProduto,
        c.id_categoria AS idCategoria,
		c.nm_categoria AS nmCategoria
		COALESCE(p.nm_produto, '[Produto Excluído]') AS nmProduto,
		SUM(p.qt_estoque_min) AS estoqueAtual,
				CASE
					WHEN SUM(p.qt_estoque_min) = 0 THEN 'Sem estoque'
					WHEN SUM(p.qt_estoque_min) <= 5 THEN 'Crítico'
					WHEN SUM(p.qt_estoque_min) <= 10 THEN 'Baixo'
				ELSE 'Normal'
			END AS situacao
		FROM TB_SGE_MOVIMENTACAO AS m
			LEFT JOIN TB_SGE_PRODUTO AS p
				ON p.id_produto = m.id_produto
			LEFT JOIN TB_SGE_FORNECEDOR AS f
				ON f.id_fornecedor = p.id_fornecedor
			LEFT JOIN TB_SGE_CATEGORIA AS c
				ON c.id_categoria = p.id_categoria`;

    const GROUP = "GROUP BY m.id_movimentacao, p.id_produto, c.nm_categoria, f.razao_social, p.nm_produto, m.qt_movimentacao, p.qt_estoque_min";

    const comSituacao = (p) => {
        const atual = Number(p.estoqueAtual);
        return { ...p, estoqueAtual: atual, situacao: atual <= 0 ? 'Sem estoque' : atual < p.estoqueMin ? 'Baixo' : 'Normal' };
    };

    const salvar = async ({ idCategoria, idFornecedor, nmProduto, estoqueMin }) => {
        const conn = await db.getConnection();

        try {
            await conn.beginTransaction(); // Transfere a conexão do database
            const [r] = await conn.execute(
                // Inseri dados ao banco de dados referente ao produto
                `INSERT INTO tb_sge_produto(id_categoria, id_fornecedor, nm_produto, qt_estoque_min) VALUES (?, ?, ?, ?)`,
                [idCategoria, idFornecedor, nmProduto, estoqueMin]);
                
                // Verifica se há alguma entrada e realiza a movimentacao
                if(estoqueMin > 0){
                    await conn.execute(
                        "INSERT INTO tb_sge_movimentacao (id_produto, qt_movimentacao, qt_estoque_atual) VALUES (?, ?, ?)",
                        [r.insertId, qtMovimentacao, estoqueMin]);
                }
        
        } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
    };

    const listarTodos = async () => (await db.execute
        (`${vwModel} ${GROUP} ORDER BY p.nm_produto`))[0].map(comSituacao);

    const buscarPorId = async (idProduto) => { 
        const [rows] = await db.execute
        (`${vwModel} WHERE id_produto = ? ${GROUP} p.nm_produto`, [idProduto]);
        return rows[0] ? comSituacao(rows[0]) : null
    };

    const atualizar = async (idProduto, { idCategoria, idFornecedor, nmProduto, estoqueMin }) => (await db.execute
        (`UPDATE tb_sge_produto SET id_categoria = ?, id_fornecedor = ?, nm_produto = ?, qt_estoque_min = ? WHERE id_produto = ?`, 
            [ idCategoria, idFornecedor, nmProduto, estoqueMin, idProduto ]))[0].affectedRows > 0;

    const excluir = async (idProduto) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();
            await conn.execute(`DELETE FROM tb_sge_produto WHERE id_produto = ?`, [idProduto]);
            await conn.execute(`DELETE FROM tb_sge_movimentacao WHERE id_produto = ?`, [idProduto]);
            await conn.commit();
            return r.affectedRows > 0;
        } catch (e) { await conn.rollback(); throw e } finally { conn.release(); }
    };

    module.exports = { salvar, listarTodos, buscarPorId, atualizar, excluir };