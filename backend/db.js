const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
    host: 'gateway01.ap-southeast-1.prod.aws.tidbcloud.com',
    port: 4000,
    user: '4Bx3UsjsBNxZYS5.root',
    password: 'S4GkHkUbiSeQoMLz',
    database: 'test',
    ssl: { minVersion: 'TLSv1.2', rejectUnauthorized: true },
    waitForConnections: true,
    connectionLimit: 1, // Vercel handles many connections; keep pool small per lambda
    queueLimit: 0,
    multipleStatements: true
});

const promisePool = pool.promise();

promisePool.getConnection()
    .then(connection => {
        console.log('Database connected successfully');
        connection.release();
    })
    .catch(err => {
        console.error('Database connection failed: ' + err.message);
    });

module.exports = promisePool;
