const express = require('express');
const db = require('../db');
const { verifyToken } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        const [loans] = await db.query(`
            SELECT l.*, c.name as customer_name, c.phone as customer_phone 
            FROM loans l 
            JOIN customers c ON l.customer_id = c.id
            ORDER BY l.created_at DESC
        `);
        res.json(loans);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.get('/:id', verifyToken, async (req, res) => {
    try {
        const [loans] = await db.query(`
            SELECT l.*, c.name, c.phone, c.address, c.photo_url 
            FROM loans l 
            JOIN customers c ON l.customer_id = c.id 
            WHERE l.id = ?
        `, [req.params.id]);
        
        if (loans.length === 0) return res.status(404).json({ message: 'Loan not found' });
        
        const [emiReceipts] = await db.query('SELECT * FROM emi_receipts WHERE loan_id = ? ORDER BY payment_date DESC', [req.params.id]);
        
        res.json({ ...loans[0], emi_receipts: emiReceipts });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/', verifyToken, async (req, res) => {
    const { customer_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO loans (customer_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate) VALUES (?, ?, ?, ?, ?, ?)',
            [customer_id, jewel_weight, gold_rate_per_gram, net_weight, loan_amount, interest_rate || 1.5]
        );
        res.json({ message: 'Loan created successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/emi', verifyToken, async (req, res) => {
    const { loan_id, amount_paid } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO emi_receipts (loan_id, amount_paid) VALUES (?, ?)',
            [loan_id, amount_paid]
        );
        res.json({ message: 'EMI recorded successfully', id: result.insertId });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

router.post('/close', verifyToken, async (req, res) => {
    const { loan_id } = req.body;
    try {
        await db.query(
            'UPDATE loans SET status = "closed", closed_at = CURRENT_TIMESTAMP WHERE id = ?',
            [loan_id]
        );
        res.json({ message: 'Loan closed successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
