const pool = require('../db/conexao');

exports.getClientes = async (req, res) => {
    try {
        const mensagem = req.session.mensagem;
        req.session.mensagem = null;
        const [rows] = await pool.query('SELECT * FROM cad_clientes');
        if (rows.length === 0) {
            res.render('dashboard', { 
                style: 'main.css',
                mensagem: 'Nenhum cliente cadastrado!'
            });
        } else {
            res.render('dashboard', { 
                pagina: 'clientes',
                style: 'main.css',
                clientes: rows,
                mensagem
            });
        }
    } catch (error) {
        console.error('Erro ao obter clientes:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao obter clientes.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaCadCliente = async (req, res) => {
    try {
        res.render('cliente/cadastro');
    } catch (error) {
        console.error('Erro ao carregar a tela de cadastro de cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de cadastro de cliente.',
            erro: error,
            status: 500
        });
    }
}

exports.cadastrarCliente = async (req, res) => {
    try {
        const { nome, email, telefone } = req.body;
        await pool.query(
            'INSERT INTO cad_clientes (nome, email, telefone) VALUES (?, ?, ?)',
            [nome, email, telefone]
        );
        req.session.mensagem = 'Cliente cadastrado com sucesso!'
        res.redirect('/cliente/clientes')
    } catch (error) {
        console.error('Erro ao cadastrar cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao cadastrar cliente.',
            erro: error,
            status: 500
        });
    }
}

exports.getCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM cad_clientes WHERE id = ?', [id]);
        if (rows.length === 0) {
            res.render('telaErro', {
                mensagem: 'Cliente não encontrado.',
                status: 404
            });
        }
        res.render('cliente/visualizar', { cliente: rows[0] });
    } catch (error) {
        console.error('Erro ao carregar o cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar o cliente.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaEdicaoCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM cad_clientes WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.render('telaErro', { 
                mensagem: 'Cliente não encontrado para edição.',
                status: 404
            });
        }
        return res.render('cliente/editar', { cliente: rows[0] });
    } catch (error) {
        console.error('Erro ao carregar a tela de edição de cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de edição de cliente.',
            erro: error,
            status: 500
        });
    }
}

exports.editarCliente = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, telefone } = req.body;
        await pool.query(
            'UPDATE cad_clientes SET nome = ?, email = ?, telefone = ? WHERE id = ?',
            [nome, email, telefone, id]
        );
        req.session.mensagem = 'Cliente editado com sucesso!';
        res.redirect('/cliente/clientes');
    } catch (error) {
        console.error('Erro ao editar cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao editar cliente.',
            erro: error,
            status: 500
        });
    }
}

exports.excluirCliente = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM cad_clientes WHERE id = ?', [id]);
        req.session.mensagem = 'Cliente excluído com sucesso!';
        res.redirect('/cliente/clientes');
    } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao excluir cliente.',
            erro: error,
            status: 500
        });
    }
}
