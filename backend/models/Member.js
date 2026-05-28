const mongoose = require('mongoose');

const memberSchema = new mongoose.Schema({
  name:         { type: String, required: [true, 'Name is required'], trim: true },
  email:        { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  phone:        { type: String, trim: true },
  address:      { type: String, trim: true },
  memberSince:  { type: Date, default: Date.now },
  status:       { type: String, enum: ['active', 'suspended'], default: 'active' },
  borrowedCount:{ type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Member', memberSchema);
