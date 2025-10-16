const pool = require('../db/conexao');
const bcrypt = require('bcrypt');

exports.getTelaDashboard = async (req, res) => {
    try {
        if (!req.session.usuario) return res.redirect('/login');

        // obtém contagens básicas para exibir no dashboard
        const [produtos] = await pool.query('SELECT COUNT(*) AS total FROM cad_prod');
        const [clientes] = await pool.query('SELECT COUNT(*) AS total FROM cad_clientes');
        const [fornecedores] = await pool.query('SELECT COUNT(*) AS total FROM cad_fornecedores');
        const [vendas] = await pool.query('SELECT COUNT(*) AS total FROM cad_vendas');

        const counts = {
            produtos: produtos[0] ? produtos[0].total : 0,
            clientes: clientes[0] ? clientes[0].total : 0,
            fornecedores: fornecedores[0] ? fornecedores[0].total : 0,
            vendas: vendas[0] ? vendas[0].total : 0
        };

        const recentVendas = await pool.query(`
            SELECT v.*, c.nome AS cliente_nome, p.nome AS produto_nome,
            DATE_FORMAT(v.data_venda, '%Y-%m-%d') AS data_formatada
            FROM cad_vendas v
            JOIN cad_clientes c ON v.id_cliente = c.id
            JOIN cad_prod p ON v.id_produto = p.id
            ORDER BY v.data_venda DESC
            LIMIT 5
        `);

        res.render('dashboard', { 
            pagina: 'dashboard',
            usuario: req.session.usuario, counts,
            style: 'main.css',
            recentVendas: recentVendas[0]
        });
    } catch (error) {
        console.error('Erro ao carregar a tela do dashboard:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela do dashboard.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaCadUsuario = async (req, res) => {
    try {
        res.render('usuario/cadastro');
    } catch (error) {
        console.error('Erro ao carregar a tela de cadastro de usuário:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao carregar a tela de cadastro de usuário.',
            erro: error,
            status: 500
        });
    }
}

exports.cadastrarUsuario = async (req, res) => {
    try {
        const { nome, email, senha } = req.body;
        let foto = null;
        if (req.files && req.files.foto) {
            foto = req.files.foto.name;
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(senha, saltRounds);
        await pool.query('INSERT INTO cad_usuario (nome, email, senha, foto) VALUES (?, ?, ?, ?)', [nome, email, hashedPassword, foto]);

        req.session.mensagem = 'Usuário cadastrado com sucesso! Faça login para continuar.';
        req.session.save();

        res.redirect('/login');
    } catch( error ) {
        console.error('Erro ao cadastrar usuário:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao cadastrar usuário.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaLogin = async (req, res) => {
    try {
        if (req.session.mensagem) {
            const mensagem = req.session.mensagem;
            req.session.mensagem = null;
            res.render('login', { hasMensagem: true, mensagem });
        } else {
            res.render('login');
        }
    } catch (error) {
        console.error('Erro ao carregar a tela de login:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de login.',
            erro: error,
            status: 500
        });
    }
}

exports.login = async (req, res) => {
    try {
        const { email, senha } = req.body;
        const query = 'SELECT * FROM cad_usuario WHERE email = ?';
        const values = [email];
        const [rows] = await pool.query(query, values);
        if (rows.length === 0) {
            console.log('Nao encontrado!')
            return res.render('login', {
                hasMensagem: true,
                mensagem: 'Email ou senha incorretos.'
            });
        }
        const usuario = rows[0];
        const senhaValida = await bcrypt.compare(senha, usuario.senha);
        if (!senhaValida) {
            console.log('Senha errada!')
            return res.render('login', { 
                hasMensagem: true,
                mensagem: 'Email ou senha incorretos.' });
        }
        req.session.usuario = usuario;
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Erro ao realizar login:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao realizar login.',
            erro: error,
            status: 500
        });
    }
}

exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            console.error('Erro ao encerrar sessão:', err);
            return res.render('telaErro', {
                mensagem: 'Erro ao encerrar sessão.',
                erro: err,
                status: 500
            });
        }
        res.redirect('/login');
    });
}

exports.getTelaEdicaoUsuario = async (req, res) => {
    try {
        const usuario = req.session.usuario;
        res.render('usuario/editar', { usuario });
    } catch (error) {
        console.error('Erro ao carregar a tela de edição de usuário:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de edição de usuário.',
            erro: error,
            status: 500
        });
    }
}

exports.editarUsuario = async (req, res) => {
    try {
        const usuarioId = req.session.usuario.id;
        const { nome, email, senha } = req.body;
        let foto = null;
        if (req.files && req.files.foto) {
            foto = req.files.foto.data;
        }
        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(senha, saltRounds);
        await pool.query('UPDATE cad_usuario SET nome = ?, email = ?, senha = ?, foto = ? WHERE id = ?', [nome, email, hashedPassword, foto, usuarioId]);
        req.session.mensagem = 'Perfil atualizado com sucesso.';
        res.redirect('/dashboard');
    } catch (error) {
        console.error('Erro ao editar usuário:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao editar usuário.',
            erro: error,
            status: 500
        });
    }
}

exports.deletarUsuario = async (req, res) => {
    try {
        const usuarioId = req.session.usuario.id;
        await pool.query('DELETE FROM cad_usuario WHERE id = ?', [usuarioId]);
        req.session.destroy();
        req.session.mensagem = 'Perfil deletado com sucesso.';
        res.redirect('/login');
    } catch (error) {
        console.error('Erro ao deletar usuário:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao deletar usuário.',
            erro: error,
            status: 500
        });
    }
}
