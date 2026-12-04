// Equivalente ao ConnectionFactory.java: faz conexão com o banco de dados
// Usa um 'pool' (várias conexões) em vez de abrir uma nova a cada consulta.

// Faz requisição do dotenv direto do node.js
require('dotenv').config();
const mysql = require('mysql2/promise');

// Faz a conexão com o banco de dados através do .env
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'DB_STORAGE',
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true
})

// Exporta o pool para o node_modules
module.exports = pool;