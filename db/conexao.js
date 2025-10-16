const mysql = require('mysql2');
require('dotenv').config()

var pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
}).promise();

async function testarConexao() {
    let connection;
    try {
        connection = await pool.getConnection();
        console.log("Conexão bem-sucedida ao banco de dados MySQL.");
    } catch (error) {
        console.error("Erro ao conectar ao banco de dados MySQL:", error);
    } finally {
        if (connection) {
            connection.release();
        }
    }
}

testarConexao();

module.exports = pool;