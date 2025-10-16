const pool = require('../db/conexao');

exports.getTelaCadVenda = async (req, res) => {
    try {
        const [clientes] = await pool.query('SELECT * FROM cad_clientes');
        const [produtos] = await pool.query('SELECT * FROM cad_prod');
        const today = new Date().toISOString().split('T')[0];
        return res.render('venda/cadastro', { clientes, produtos, today });
    } catch (error) {
        console.error('Erro ao obter tela de cadastro de venda:', error);
        return res.render('telaErro', { mensagem: 'Erro ao obter tela de cadastro de venda.', erro: error, status: 500 });
    }
}

exports.getVendas = async (req, res) => {
  try {
    const mensagem = req.session.mensagem;
    req.session.mensagem = null;

    const [rows] = await pool.query(`
      SELECT v.*, c.nome AS cliente_nome, p.nome AS produto_nome,
        DATE_FORMAT(v.data_venda, '%Y-%m-%d') AS data_formatada
      FROM cad_vendas v
      LEFT JOIN cad_clientes c ON v.id_cliente = c.id
      LEFT JOIN cad_prod p ON v.id_produto = p.id
      ORDER BY v.data_venda DESC
    `);

    if (!rows || rows.length === 0) {
      return res.render('dashboard', {
        style: 'main.css',
        mensagem: 'Nenhuma venda registrada!'
      });
    }

    return res.render('dashboard', {
      style: 'main.css',
      pagina: 'vendas',
      vendas: rows,
      mensagem: mensagem
    });
  } catch (error) {
    console.error('Erro ao obter vendas:', error);
    return res.render('telaErro', {
      mensagem: 'Erro ao obter vendas.',
      erro: error,
      status: 500
    });
  }
};

exports.realizarVenda = async (req, res) => {
  try {
    const { id_cliente, id_produto, quantidade, data_venda } = req.body;

    // validação básica
    if (!id_cliente || !id_produto || !quantidade) {
      req.session.mensagem = 'Dados incompletos para realizar venda.';
      return res.redirect('/venda/vendas');
    }

    const [prodRows] = await pool.query('SELECT * FROM cad_prod WHERE id = ?', [id_produto]);
    if (!prodRows || prodRows.length === 0) {
      req.session.mensagem = 'Produto não encontrado.';
      return res.redirect('/venda/vendas');
    }

    const produto = prodRows[0];
    if (produto.estoque < Number(quantidade)) {
      req.session.mensagem = 'Estoque insuficiente.';
      return res.redirect('/venda/vendas');
    }

    const preco_total = produto.valor * Number(quantidade);

    // inserir usando a data fornecida (se válida) ou NOW() caso contrário
    if (data_venda && data_venda.trim() !== '') {
      // espera-se data no formato 'YYYY-MM-DD' vindo do input type=date
      await pool.query(
        'INSERT INTO cad_vendas (id_cliente, id_produto, quantidade, preco_total, data_venda) VALUES (?, ?, ?, ?, ?)',
        [id_cliente, id_produto, quantidade, preco_total, data_venda]
      );
    } else {
      await pool.query(
        'INSERT INTO cad_vendas (id_cliente, id_produto, quantidade, preco_total, data_venda) VALUES (?, ?, ?, ?, NOW())',
        [id_cliente, id_produto, quantidade, preco_total]
      );
    }

    await pool.query('UPDATE cad_prod SET estoque = estoque - ? WHERE id = ?', [quantidade, id_produto]);

    req.session.mensagem = 'Venda realizada com sucesso!';
    return res.redirect('/venda/vendas');
  } catch (error) {
    console.error('Erro ao realizar venda:', error);
    return res.render('telaErro', {
      mensagem: 'Erro ao realizar venda.',
      erro: error,
      status: 500
    });
  }
};

exports.vendasDiaMesAno = async (req, res) => {
  try {
    const { periodo } = req.body;
    let query = '';
    if (periodo === 'dia') {
      query = "SELECT v.*, c.nome AS cliente_nome, p.nome AS produto_nome FROM cad_vendas v LEFT JOIN cad_clientes c ON v.id_cliente = c.id LEFT JOIN cad_prod p ON v.id_produto = p.id WHERE DATE(v.data_venda) = CURDATE() ORDER BY v.data_venda DESC";
    } else if (periodo === 'mes') {
      query = "SELECT v.*, c.nome AS cliente_nome, p.nome AS produto_nome FROM cad_vendas v LEFT JOIN cad_clientes c ON v.id_cliente = c.id LEFT JOIN cad_prod p ON v.id_produto = p.id WHERE MONTH(v.data_venda) = MONTH(CURDATE()) AND YEAR(v.data_venda) = YEAR(CURDATE()) ORDER BY v.data_venda DESC";
    } else if (periodo === 'ano') {
      query = "SELECT v.*, c.nome AS cliente_nome, p.nome AS produto_nome FROM cad_vendas v LEFT JOIN cad_clientes c ON v.id_cliente = c.id LEFT JOIN cad_prod p ON v.id_produto = p.id WHERE YEAR(v.data_venda) = YEAR(CURDATE()) ORDER BY v.data_venda DESC";
    } else {
      req.session.mensagem = 'Período inválido!';
      return res.redirect('/venda/vendas');
    }

    const [rows] = await pool.query(query);

    if (!rows || rows.length === 0) {
      req.session.mensagem = 'Nenhuma venda registrada para o período selecionado!';
      return res.redirect('/venda/vendas');
    }

    return res.render('dashboard', { 
        style: 'main.css',
        pagina: 'vendas',
        vendas: rows 
    });
  } catch (error) {
    console.error('Erro ao obter vendas do período:', error);
    return res.render('telaErro', {
      mensagem: 'Erro ao obter vendas do período.',
      erro: error,
      status: 500
    });
  }
};

exports.deletarVendas = async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM cad_vendas WHERE id = ?', [id]);
        req.session.mensagem = 'Venda deletada com sucesso!';
        res.redirect('/venda/vendas');
    } catch (error) {
        res.render('telaErro', {
            mensagem: 'Erro ao deletar venda.',
            erro: error,
            status: 500
        });
    }
}