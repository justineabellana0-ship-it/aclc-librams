const express = require('express');
const router = express.Router();
const { getLoans, borrowBook, issueLoan, returnLoan, getStats } = require('../controllers/loanController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/stats', protect, getStats);
router.get('/', protect, getLoans);

// Self-borrow: any logged-in user
router.post('/borrow', protect, borrowBook);

// Issue to member: admin only
router.post('/', protect, adminOnly, issueLoan);

// Return: any logged-in user (controller checks ownership)
router.put('/:id/return', protect, returnLoan);

module.exports = router;
