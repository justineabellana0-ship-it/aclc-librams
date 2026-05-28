const Loan = require('../models/Loan');
const Book = require('../models/Book');
const Member = require('../models/Member');

const FINE_PER_DAY = 10;

const markOverdue = () =>
  Loan.updateMany(
    { dueDate: { $lt: new Date() }, returnDate: null, status: 'active' },
    { $set: { status: 'overdue' } }
  );

// GET all loans (admin sees all, user sees only their own)
exports.getLoans = async (req, res) => {
  try {
    await markOverdue();
    const { status } = req.query;
    const query = {};
    if (status && status !== 'all') query.status = status;

    // Non-admins only see their own loans
    if (req.user.role !== 'admin') {
      query.userId = req.user._id;
    }

    const loans = await Loan.find(query)
      .populate('bookId', 'title author cover')
      .populate('memberId', 'name email')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: loans.length, data: loans });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// POST borrow a book (user borrowing for themselves)
exports.borrowBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    if (book.available <= 0) return res.status(400).json({ success: false, message: 'No copies available' });

    // Check if user already has this book borrowed
    const existing = await Loan.findOne({ bookId, userId: req.user._id, returnDate: null });
    if (existing) return res.status(400).json({ success: false, message: 'You already have this book borrowed' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const loan = await Loan.create({
      bookId,
      userId: req.user._id,
      bookTitle: book.title,
      memberName: req.user.name,
      dueDate,
      borrowerType: 'user',
    });

    await Book.findByIdAndUpdate(bookId, { $inc: { available: -1 } });

    res.status(201).json({ success: true, data: loan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

// POST issue a loan to a member (admin only)
exports.issueLoan = async (req, res) => {
  try {
    const { bookId, memberId } = req.body;
    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found' });
    if (book.available <= 0) return res.status(400).json({ success: false, message: 'No copies available' });

    const member = await Member.findById(memberId);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    if (member.status === 'suspended') return res.status(400).json({ success: false, message: 'Member account is suspended' });

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 14);

    const loan = await Loan.create({
      bookId,
      memberId,
      bookTitle: book.title,
      memberName: member.name,
      dueDate,
      borrowerType: 'member',
    });

    await Book.findByIdAndUpdate(bookId, { $inc: { available: -1 } });
    await Member.findByIdAndUpdate(memberId, { $inc: { borrowedCount: 1 } });

    res.status(201).json({ success: true, data: loan });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

// PUT return a book
exports.returnLoan = async (req, res) => {
  try {
    const loan = await Loan.findById(req.params.id);
    if (!loan) return res.status(404).json({ success: false, message: 'Loan not found' });
    if (loan.returnDate) return res.status(400).json({ success: false, message: 'Book already returned' });

    // Users can only return their own loans
    if (req.user.role !== 'admin' && String(loan.userId) !== String(req.user._id)) {
      return res.status(403).json({ success: false, message: 'You can only return your own loans' });
    }

    const now = new Date();
    let fine = 0;
    if (now > loan.dueDate) {
      const days = Math.ceil((now - loan.dueDate) / (1000 * 60 * 60 * 24));
      fine = days * FINE_PER_DAY;
    }

    loan.returnDate = now;
    loan.status = 'returned';
    loan.fine = fine;
    await loan.save();

    await Book.findByIdAndUpdate(loan.bookId, { $inc: { available: 1 } });
    if (loan.memberId) {
      await Member.findByIdAndUpdate(loan.memberId, { $inc: { borrowedCount: -1 } });
    }

    res.json({ success: true, data: loan, fine });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

// GET dashboard stats
exports.getStats = async (req, res) => {
  try {
    await markOverdue();

    if (req.user.role !== 'admin') {
      // User stats — only their own loans
      const [myLoans, myActive, myOverdue] = await Promise.all([
        Loan.find({ userId: req.user._id }).populate('bookId', 'title cover').sort({ createdAt: -1 }).limit(5),
        Loan.countDocuments({ userId: req.user._id, status: 'active' }),
        Loan.countDocuments({ userId: req.user._id, status: 'overdue' }),
      ]);
      const [booksAgg] = await Promise.all([
        Book.aggregate([{ $group: { _id: null, total: { $sum: '$copies' }, available: { $sum: '$available' }, totalTitles: { $sum: 1 } } }]),
      ]);
      return res.json({
        success: true, data: {
          totalBooks: booksAgg[0]?.total || 0,
          availableBooks: booksAgg[0]?.available || 0,
          totalTitles: booksAgg[0]?.totalTitles || 0,
          totalMembers: 0,
          activeMembers: 0,
          activeLoans: myActive,
          overdueLoans: myOverdue,
          recentLoans: myLoans,
        }
      });
    }

    // Admin stats — everything
    const [booksAgg, totalMembers, activeMembers, activeLoans, overdueLoans, recentLoans] = await Promise.all([
      Book.aggregate([{ $group: { _id: null, total: { $sum: '$copies' }, available: { $sum: '$available' }, totalTitles: { $sum: 1 } } }]),
      Member.countDocuments(),
      Member.countDocuments({ status: 'active' }),
      Loan.countDocuments({ status: 'active' }),
      Loan.countDocuments({ status: 'overdue' }),
      Loan.find({ returnDate: null }).populate('bookId', 'title').populate('memberId', 'name').sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({
      success: true, data: {
        totalBooks: booksAgg[0]?.total || 0,
        availableBooks: booksAgg[0]?.available || 0,
        totalTitles: booksAgg[0]?.totalTitles || 0,
        totalMembers, activeMembers, activeLoans, overdueLoans, recentLoans,
      }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
