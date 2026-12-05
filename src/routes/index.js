const router = require('express').Router();
const { rota } = require('../controllers/helpers');
const categoria = require('../controllers/categoriaController');
const fornecedor = require('../controllers/fornecedorController');
const produto = require('../controllers/produtoController');
const move = require('../controllers/movimentacaoController');

// Gera as 5 rotas CRUD padrão de um recurso
const crud = (path, c) => {
    router.get(path, rota(c.listar));
    router.get(`${path}/:id`, rota(c.buscar));
    router.post(path, rota(c.cadastrar));
    router.put(`${path}/:id`, rota(c.atualizar));
    router.delete(`${path}/:id`, rota(c.excluir));
};

crud('/categorias', categoria);
crud('/fornecedores', fornecedor);
crud('/produtos', produto);

router.get('/movimentacoes', rota(move.listar));
router.get('/movimentacoes/:id', rota(move.buscar));
router.post('/movimentacoes', rota(move.registrar));
router.delete('/movimentacoes/:id', rota(move.excluir));

module.exports = router;