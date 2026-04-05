const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        const [customers] = await db.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/search', verifyToken, async (req, res) => {
    const { q } = req.query;
    try {
        const [customers] = await db.query('SELECT * FROM customers WHERE name LIKE ? OR id = ?', [`%${q}%`, q || null]);
        res.json(customers);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', verifyToken, async (req, res) => {
    const { name, phone, address, photo_url } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO customers (name, phone, address, photo_url) VALUES (?, ?, ?, ?)',
            [name, phone, address, photo_url || null]
        );
        res.json({ id: result.insertId, name, phone, address, photo_url });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.put('/:id', verifyToken, async (req, res) => {
    const { id } = req.params;
    const { name, phone, address, photo_url } = req.body;
    try {
        await db.query(
            'UPDATE customers SET name=?, phone=?, address=?, photo_url=? WHERE id=?',
            [name, phone, address, photo_url, id]
        );
        res.json({ message: 'Customer updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.delete('/:id', verifyToken, async (req, res) => {
    try {
        await db.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
        res.json({ message: 'Customer deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
