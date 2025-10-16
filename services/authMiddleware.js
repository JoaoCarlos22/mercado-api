exports.isAuthenticated = (req, res, next) => {
    try {
        if (req.session && req.session.usuario) {
            return next();
        }
        req.session.mensagem = 'Apenas usuários autenticados podem acessar esta página.';
        return res.redirect('/login');
    } catch (error) {
        console.error('Erro no middleware de autenticação:', error);
        return res.render('telaErro', {
            mensagem: 'Erro ao verificar autenticação.',
            erro: error,
            status: 500
        });
    }
}