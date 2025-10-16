const { getProdutos, getTelaCadProduto, getProduto, cadastrarProduto, editarProduto, deletarProduto, getTelaEdicaoProduto } = require("../services/produtoServices");
const { isAuthenticated } = require('../services/authMiddleware');

const express = require('express');
const router = express.Router();

router.use(isAuthenticated);
router.get('/produtos', getProdutos);
router.get('/cadastrar', getTelaCadProduto);
router.post('/cadastrar', cadastrarProduto);
router.get('/editar/:id', getTelaEdicaoProduto);
router.post('/editar/:id', editarProduto);
router.post('/deletar/:id', deletarProduto);
router.get('/:id', getProduto);

module.exports = router;