const mongoose = require('mongoose');

const loanSchema = new mongoose.Schema({
  bookId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Book', required: true },
  // For admin-issued loans (to library members)
  memberId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Member', default: null },
  // For self-borrow loans (logged-in users borrowing for themselves)
  userId:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  bookTitle:  { type: String },
  memberName: { type: String },
  borrowDate: { type: Date, default: Date.now },
  dueDate:    { type: Date, required: true },
  returnDate: { type: Date, default: null },
  status:     { type: String, enum: ['active', 'overdue', 'returned'], default: 'active' },
  fine:       { type: Number, default: 0 },
  // Track who borrowed: 'member' or 'user'
  borrowerType: { type: String, enum: ['member', 'user'], default: 'member' },
}, { timestamps: true });

module.exports = mongoose.model('Loan', loanSchema);
