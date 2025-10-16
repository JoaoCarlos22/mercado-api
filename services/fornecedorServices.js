const pool = require('../db/conexao');

exports.getFornecedores = async (req, res) => {
    try {
        const mensagem = req.session.mensagem;
        req.session.mensagem = null;
        const [rows] = await pool.query('SELECT * FROM cad_fornecedores');
        if (rows.length === 0) {
            return res.render('dashboard', { 
                style: 'main.css',
                mensagem: 'Nenhum fornecedor cadastrado!' });
        } else {
            return res.render('dashboard', { 
                pagina: 'fornecedores',
                fornecedores: rows,
                mensagem
            });
        }
    } catch (error) {
        console.error('Erro ao obter fornecedores:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao obter fornecedores.',
            erro: error,
            status: 500
         });
    }
}

exports.getTelaCadFornecedor = async (req, res) => {
    try {
        res.render('fornecedor/cadastro');
    } catch (error) {
        console.error('Erro ao carregar a tela de cadastro de fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de cadastro de fornecedor.',
            erro: error,
            status: 500
        });
    }
}

exports.cadastrarFornecedor = async (req, res) => {
    try {
        const { nome, contato, endereco } = req.body;
        await pool.query(
            'INSERT INTO cad_fornecedores (nome, contato, endereco) VALUES (?, ?, ?)',
            [nome, contato, endereco]
        );
        req.session.mensagem = 'Fornecedor cadastrado com sucesso!';
        res.redirect('/fornecedor/fornecedores');
    } catch (error) {
        console.error('Erro ao cadastrar fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao cadastrar fornecedor.',
            erro: error,
            status: 500
        });
    }
}

exports.getFornecedor = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM cad_fornecedores WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.render('telaErro', { 
                mensagem: 'Fornecedor não encontrado.',
                status: 404
             });
        }
        return res.render('fornecedor/visualizar', { fornecedor: rows[0] });
    } catch (error) {
        console.error('Erro ao carregar o fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar o fornecedor.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaEdicaoFornecedor = async (req, res) => {
    try {
        const { id } = req.params;
        const [rows] = await pool.query('SELECT * FROM cad_fornecedores WHERE id = ?', [id]);
        if (rows.length === 0) {
            return res.render('telaErro', { mensagem: 'Fornecedor não encontrado para edição.' });
        }
        return res.render('fornecedor/editar', { fornecedor: rows[0] });
    } catch (error) {
        console.error('Erro ao carregar a tela de edição de fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar a tela de edição de fornecedor.',
            erro: error,
            status: 500
        });
    }
}

exports.editarFornecedor = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, contato, endereco } = req.body;
        await pool.query(
            'UPDATE cad_fornecedores SET nome = ?, contato = ?, endereco = ? WHERE id = ?',
            [nome, contato, endereco, id]
        );
        req.session.mensagem = 'Fornecedor atualizado com sucesso!';
        res.redirect('/fornecedor/fornecedores');
    } catch (error) {
        console.error('Erro ao editar fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao editar fornecedor.',
            erro: error,
            status: 500
        });
    }
}

exports.deletarFornecedor = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM cad_fornecedores WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.render('telaErro', {
                mensagem: 'Fornecedor não encontrado para exclusão.',
                status: 404
            });
        }
        req.session.mensagem = 'Fornecedor excluído com sucesso!';
        res.redirect('/fornecedor/fornecedores');
    } catch (error) {
        console.error('Erro ao excluir fornecedor:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao excluir fornecedor.',
            erro: error,
            status: 500
        });
    }
}
