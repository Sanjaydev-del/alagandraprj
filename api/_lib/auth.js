const jwt = require('jsonwebtoken');

function verifyToken(req) {
    const header = req.headers['authorization'];
    if (!header) throw new Error('No token');
    const token = header.split(' ')[1] || header;
    return jwt.verify(token, 'AlagandraGoldSecure2026');
}

module.exports = { verifyToken };
