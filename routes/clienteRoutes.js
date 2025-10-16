const express = require('express');
const router = express.Router();

const {getClientes, getCliente, getTelaCadCliente, getTelaEdicaoCliente, cadastrarCliente, editarCliente, excluirCliente} = require('../services/clienteServices');
const { isAuthenticated } = require('../services/authMiddleware');

router.use(isAuthenticated);
router.get('/clientes', getClientes);
router.get('/cadastrar', getTelaCadCliente);
router.post('/cadastrar', cadastrarCliente);
router.get('/editar/:id', getTelaEdicaoCliente);
router.post('/editar/:id', editarCliente);
router.post('/deletar/:id', excluirCliente);
router.get('/:id', getCliente);

module.exports = router;