const express = require('express');
const router = express.Router();
const { getMembers, getMember, createMember, updateMember, deleteMember } = require('../controllers/memberController');
const { protect, adminOnly } = require('../middleware/auth');

// GET members list — all logged-in users can read (needed for issuing loans)
router.route('/').get(protect, getMembers).post(protect, adminOnly, createMember);
// Single member — admin only for full details / edit / delete
router.route('/:id').get(protect, adminOnly, getMember).put(protect, adminOnly, updateMember).delete(protect, adminOnly, deleteMember);

module.exports = router;
