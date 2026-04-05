const express = require('express');
const db = require('../db');
const { verifyToken, verifyRole } = require('../middleware/authMiddleware');
const router = express.Router();

// Get all users
router.get('/', verifyToken, verifyRole(['superadmin', 'admin']), async (req, res) => {
    try {
        const [users] = await db.query('SELECT id, username, role, created_at FROM users');
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
