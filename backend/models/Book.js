const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title:     { type: String, required: [true, 'Title is required'], trim: true },
  author:    { type: String, required: [true, 'Author is required'], trim: true },
  isbn:      { type: String, unique: true, sparse: true, trim: true },
  genre: {
    type: String,
    enum: ['Fiction','Non-Fiction','Sci-Fi','Fantasy','Romance','Mystery','Dystopian','History','Science','Biography','Other'],
    default: 'Fiction',
  },
  year:      { type: Number },
  copies:    { type: Number, required: true, min: 1, default: 1 },
  available: { type: Number, min: 0 },
  cover:     { type: String, default: '#8b7355' },
  description: { type: String, trim: true },
}, { timestamps: true });

bookSchema.pre('save', function(next) {
  if (this.isNew) this.available = this.copies;
  next();
});

module.exports = mongoose.model('Book', bookSchema);
