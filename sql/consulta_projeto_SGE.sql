-- JOIN para exibir os nomes dos fornecedores e categorias quando consultar os produtos existentes.
CREATE VIEW vw_produto_situacao AS
	SELECT
		p.id_produto,
		p.id_categoria,
        c.nm_categoria,
		p.id_fornecedor,
        f.razao_social,
		p.nm_produto AS `nm_produto`,
		SUM(qt_estoque_min) AS `estoque_atual`,
			CASE
				WHEN SUM(p.qt_estoque_min) = 0 THEN 'Sem estoque'
				WHEN SUM(p.qt_estoque_min) <= 5 THEN 'Crítico'
				WHEN SUM(p.qt_estoque_min) <= 10 THEN 'Baixo'
			ELSE 'Normal'
		END AS `situacao`
	FROM TB_SGE_PRODUTO AS `p`
    LEFT JOIN TB_SGE_CATEGORIA AS `c`
		ON c.id_categoria = p.id_categoria
	LEFT JOIN TB_SGE_FORNECEDOR AS `f`
		ON f.id_fornecedor = p.id_fornecedor
	GROUP BY p.id_produto, p.id_categoria, c.nm_categoria, p.id_fornecedor, f.id_fornecedor, p.nm_produto;
    
CREATE VIEW vw_move_produto AS
    SELECT 
		m.id_movimentacao,
			CASE
				WHEN m.tp_movimentacao = 'E' THEN 'Entrada'
			ELSE 'Saída'
		END AS `tp_movimentacao`,
		m.dt_movimentacao,
		m.qt_movimentacao,
		m.qt_estoque_atual,
		f.razao_social,
		m.id_produto,
		c.nm_categoria,
		COALESCE(p.nm_produto, '[Produto Excluído]') AS nm_produto,
		SUM(p.qt_estoque_min) AS `estoque_atual`,
				CASE
					WHEN SUM(p.qt_estoque_min) = 0 THEN 'Sem estoque'
					WHEN SUM(p.qt_estoque_min) <= 5 THEN 'Crítico'
					WHEN SUM(p.qt_estoque_min) <= 10 THEN 'Baixo'
				ELSE 'Normal'
			END AS `situacao`
		FROM TB_SGE_MOVIMENTACAO AS `m`
			LEFT JOIN TB_SGE_PRODUTO AS `p`
				ON p.id_produto = m.id_produto
			LEFT JOIN TB_SGE_FORNECEDOR AS `f`
				ON f.id_fornecedor = p.id_fornecedor
			LEFT JOIN TB_SGE_CATEGORIA AS `c`
				ON c.id_categoria = p.id_categoria
		GROUP BY m.id_movimentacao, p.id_produto, c.nm_categoria, f.razao_social, p.nm_produto, m.qt_movimentacao, p.qt_estoque_min;
	
        
	ALTER VIEW vw_buscar_id AS
		SELECT
			m.id_movimentacao,
            m.id_produto,
            p.nm_produto,
            m.tp_movimentacao,
            m.qt_movimentacao,
            m.dt_movimentacao,
            m.qt_estoque_atual
		FROM TB_SGE_MOVIMENTACAO AS `m`
			JOIN TB_SGE_PRODUTO AS `p`
				ON m.id_produto = p.id_produto
		LEFT JOIN TB_SGE_FORNECEDOR AS `f`
			ON f.id_fornecedor = p.id_fornecedor
		LEFT JOIN TB_SGE_CATEGORIA AS `c`
			ON c.id_categoria = p.id_categoria;
            
		