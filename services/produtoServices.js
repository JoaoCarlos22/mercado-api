const pool = require('../db/conexao');

exports.getProdutos = async (req, res) => {
    try {
        const mensagem = req.session.mensagem;
        req.session.mensagem = null;
        const [existing] = await pool.query('SELECT * FROM cad_prod');
        if (existing.length === 0) {
            return res.render('dashboard', { 
                style: 'main.css',
                mensagem: 'Nenhum produto cadastrado!' });
        } else {
            return res.render('dashboard', { 
                style: 'main.css',
                mensagem,
                pagina: 'produtos',
                produtos: existing });
        }
    } catch (error) {
        console.error('Erro ao obter produtos:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao obter produtos.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaCadProduto = async (req, res) => {
    try {
        const [fornecedores] = await pool.query('SELECT * FROM cad_fornecedores');
        res.render('produto/cadastro', {
            fornecedores: fornecedores
        });
    } catch (error) {
        console.error('Erro ao carregar tela de cadastro de produto:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao carregar tela de cadastro de produto.',
            erro: error,
            status: 500
        });
    }
}

exports.cadastrarProduto = async (req, res) => {
    try {
        const { nome, descricao, quantidade, valor, fornecedor } = req.body;
        let imagem = null;

        if (req.files && req.files.imagem) {
            imagem = req.files.imagem;
            const uploadPath = `./public/imagens/${imagem.name}`;
            await imagem.mv(uploadPath);
        }
        const estoque = quantidade; // Inicializa o estoque com a quantidade fornecida
        await pool.query(
            'INSERT INTO cad_prod (nome, descricao, quantidade, valor, estoque, fornecedor, imagem) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [nome, descricao, quantidade, valor, estoque, fornecedor, imagem ? imagem.name : null]
        );
        req.session.mensagem = 'Produto cadastrado com sucesso!';
        res.redirect('/produto/produtos');
    } catch (error) {
        console.error('Erro ao cadastrar produto:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao cadastrar produto.',
            erro: error,
            status: 500
        });
    }
}

exports.getProduto = async (req, res) => {
    try {
        const { id } = req.params;
        const [produtos] = await pool.query('SELECT * FROM cad_prod WHERE id = ?', [id]);
        if (produtos.length === 0) {
            res.render('telaErro', { 
                mensagem: 'Produto não encontrado.',
                status: 404
             });
        }
        // captura o nome do fornecedor
        const [fornecedor] = await pool.query('SELECT * FROM cad_fornecedores WHERE id = ?', [produtos[0].fornecedor]);
        // anexa o nome do fornecedor ao objeto produto para facilitar a view
        const produto = produtos[0];
        produto.fornecedor_nome = fornecedor && fornecedor[0] ? fornecedor[0].nome : null;

        res.render('produto/visualizar', { 
            produto,
            fornecedor: fornecedor[0]
        });
    } catch (error) {
        console.error('Erro ao carregar o produto:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao carregar o produto.',
            erro: error,
            status: 500
        });
    }
}

exports.getTelaEdicaoProduto = async (req, res) => {
    try {
        const { id } = req.params;
        const [produtos] = await pool.query('SELECT * FROM cad_prod WHERE id = ?', [id]);
        const [fornecedores] = await pool.query('SELECT * FROM cad_fornecedores');
        if (produtos.length === 0) {
            return res.render('telaErro', {
                mensagem: 'Produto não encontrado.',
                status: 404
            });
        }
        return res.render('produto/editar', { 
            produto: produtos[0], 
            fornecedores: fornecedores
        });
    } catch (error) {
        console.error('Erro ao carregar a tela de edição do produto:', error);
        res.render('telaErro', { 
            mensagem: 'Erro ao carregar a tela de edição do produto.',
            erro: error,
            status: 500
        });
    }
}

exports.editarProduto = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, descricao, quantidade, valor } = req.body;
        const [produtos] = await pool.query('SELECT imagem FROM cad_prod WHERE id = ?', [id]);

        let imagem = produtos[0].imagem;

        if (req.files && req.files.imagem) {
            const arquivo = req.files.imagem;
            const uploadPath = `./public/imagens/${arquivo.name}`;
            await arquivo.mv(uploadPath);
            imagem = arquivo.name; // imagem é string com o nome do arquivo
        }
        
        const estoque = quantidade; // Inicializa o estoque com a quantidade fornecida
        const [result] = await pool.query(
            'UPDATE cad_prod SET nome = ?, descricao = ?, quantidade = ?, valor = ?, estoque = ?, imagem = ? WHERE id = ?',
            [nome, descricao, quantidade, valor, estoque, imagem ? imagem : null, id]
        );
        if (result.affectedRows === 0) {
            return res.render('telaErro', {
                mensagem: 'Produto não encontrado para atualização.',
                status: 404
            });
        }
        req.session.mensagem = 'Produto atualizado com sucesso!';
        res.redirect('/produto/produtos');
    } catch (error) {
        console.error('Erro ao editar produto:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao editar produto.',
            erro: error,
            status: 500
        });
    }
}

exports.deletarProduto = async (req, res) => {
    try {
        const { id } = req.params;
        const [result] = await pool.query('DELETE FROM cad_prod WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.render('telaErro', {
                mensagem: 'Produto não encontrado para exclusão.',
                status: 404
            });
        }
        req.session.mensagem = 'Produto excluído com sucesso!';
        res.redirect('/produto/produtos');
    } catch (error) {
        console.error('Erro ao excluir produto:', error);
        res.render('telaErro', {
            mensagem: 'Erro ao excluir produto.',
            erro: error,
            status: 500
        });
    }
}
