const express = require('express');
const router = express.Router();

const { isAuthenticated } = require('../services/authMiddleware');
const { vendasDiaMesAno, getVendas, realizarVenda, getTelaCadVenda, deletarVendas } = require('../services/vendaServices');

router.use(isAuthenticated);
router.get('/vendas', getVendas);
router.post('/periodo', vendasDiaMesAno);
router.get('/cadastrar', getTelaCadVenda);
router.post('/cadastrar', realizarVenda);
router.post('/deletar/:id', deletarVendas);

module.exports = router;