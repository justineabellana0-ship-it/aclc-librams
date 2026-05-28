const Member = require('../models/Member');

exports.getMembers = async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {};
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }, { email: { $regex: search, $options: 'i' } }];
    if (status && status !== 'all') query.status = status;
    const members = await Member.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: members.length, data: members });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMember = async (req, res) => {
  try {
    const member = await Member.findById(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, data: member });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createMember = async (req, res) => {
  try {
    const member = await Member.create(req.body);
    res.status(201).json({ success: true, data: member });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.updateMember = async (req, res) => {
  try {
    const member = await Member.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, data: member });
  } catch (err) { res.status(400).json({ success: false, message: err.message }); }
};

exports.deleteMember = async (req, res) => {
  try {
    const member = await Member.findByIdAndDelete(req.params.id);
    if (!member) return res.status(404).json({ success: false, message: 'Member not found' });
    res.json({ success: true, message: 'Member deleted successfully' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
