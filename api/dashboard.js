const { query } = require('../_lib/db');
const { verifyToken } = require('../_lib/auth');

module.exports = async function handler(req, res) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (req.method !== 'GET') return res.status(405).json({ message: 'Method not allowed' });

    try {
        verifyToken(req);
        const [[customersResult]] = await query('SELECT COUNT(*) as total FROM customers');
        const [[activeLoansResult]] = await query('SELECT COUNT(*) as total FROM loans WHERE status = "active"');
        const [[closedLoansResult]] = await query('SELECT COUNT(*) as total FROM loans WHERE status = "closed"');
        const [[loanAmountResult]] = await query('SELECT SUM(loan_amount) as total FROM loans WHERE status = "active"');

        res.json({
            totalCustomers: customersResult.total || 0,
            activeLoans: activeLoansResult.total || 0,
            closedLoans: closedLoansResult.total || 0,
            totalLoanAmount: loanAmountResult.total || 0
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
