const app = require('express')
const router = app.Router()

const { getTelaEdicaoUsuario, editarUsuario, deletarUsuario } = require('../services/usuarioServices')
const { isAuthenticated } = require('../services/authMiddleware');

router.use(isAuthenticated);

router.get('/editar', getTelaEdicaoUsuario);
router.post('/editar', editarUsuario);
router.post('/deletar/:id', deletarUsuario);

module.exports = router;