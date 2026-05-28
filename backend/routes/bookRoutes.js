const express = require('express');
const router = express.Router();
const { getBooks, getBook, createBook, updateBook, deleteBook } = require('../controllers/bookController');
const { protect, adminOnly } = require('../middleware/auth');

// Anyone logged in can read books
router.route('/').get(protect, getBooks).post(protect, adminOnly, createBook);
router.route('/:id').get(protect, getBook).put(protect, adminOnly, updateBook).delete(protect, adminOnly, deleteBook);

module.exports = router;
