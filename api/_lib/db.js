const mysql = require('mysql2/promise');

async function query(sql, params = []) {
    const conn = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASS,
        database: process.env.DB_NAME,
        ssl: { rejectUnauthorized: false }
    });
    try {
        const [results] = await conn.execute(sql, params);
        return [results];
    } finally {
        await conn.end();
    }
}

module.exports = { query };
