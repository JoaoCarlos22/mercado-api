const app = require('express')
const { getTelaLogin, login, logout, getTelaCadUsuario, cadastrarUsuario, getTelaDashboard } = require('../services/usuarioServices')
const {isAuthenticated} = require('../services/authMiddleware')
const router = app.Router()

router.get('/', getTelaLogin);
router.get('/login', getTelaLogin)
router.post('/login', login)

router.get('/logout', logout)

router.get('/cadastrar', getTelaCadUsuario)
router.post('/cadastrar', cadastrarUsuario)

router.use(isAuthenticated);

router.get('/dashboard', getTelaDashboard)

module.exports = router