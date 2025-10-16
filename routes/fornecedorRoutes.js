const express = require('express');
const router = express.Router();

const {
  getFornecedores,
  getFornecedor,
  getTelaCadFornecedor,
  getTelaEdicaoFornecedor,
  cadastrarFornecedor,
  editarFornecedor,
  deletarFornecedor
} = require('../services/fornecedorServices');
const { isAuthenticated } = require('../services/authMiddleware');

// Rotas específicas/estáticas primeiro
router.use(isAuthenticated);
router.get('/fornecedores', getFornecedores);
router.get('/cadastrar', getTelaCadFornecedor);
router.post('/cadastrar', cadastrarFornecedor);
router.get('/editar/:id', getTelaEdicaoFornecedor);
router.post('/editar/:id', editarFornecedor);
router.post('/deletar/:id', deletarFornecedor);
router.get('/:id', getFornecedor);

module.exports = router;