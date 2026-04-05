const mysql = require('mysql2/promise');

async function query(sql, params = []) {
    const conn = await mysql.createConnection({
        host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
        user: '4Bx3UsjsBNxZYS5.root',
        password: 'S4GkHkUbiSeQoMLz',
        database: 'test',
        ssl: { rejectUnauthorized: true, minVersion: 'TLSv1.2' },
        multipleStatements: true
    });
    try {
        const [results] = await conn.execute(sql, params);
        return [results];
    } finally {
        await conn.end();
    }
}

module.exports = { query };
