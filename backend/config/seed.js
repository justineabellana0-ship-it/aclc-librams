const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config({ path: require('path').join(__dirname, '../.env') });

const Book = require('../models/Book');
const Member = require('../models/Member');
const User = require('../models/User');

const books = [
  { title: 'The Great Gatsby',       author: 'F. Scott Fitzgerald', isbn: '978-0-7432-7356-5', genre: 'Fiction',   year: 1925, copies: 3, available: 3, cover: '#c4a35a', description: 'A story of the mysteriously wealthy Jay Gatsby and his love for Daisy Buchanan.' },
  { title: 'To Kill a Mockingbird',  author: 'Harper Lee',          isbn: '978-0-4460-3486-4', genre: 'Fiction',   year: 1960, copies: 2, available: 2, cover: '#8b7355', description: 'A novel about racial injustice and the loss of innocence in the American South.' },
  { title: '1984',                   author: 'George Orwell',        isbn: '978-0-4512-4023-4', genre: 'Dystopian', year: 1949, copies: 4, available: 4, cover: '#4a6741', description: 'A chilling portrait of a totalitarian society and the power of surveillance.' },
  { title: 'Dune',                   author: 'Frank Herbert',        isbn: '978-0-4410-1359-3', genre: 'Sci-Fi',    year: 1965, copies: 3, available: 3, cover: '#8c6b3e', description: 'An epic tale of politics, religion, and ecology set on the desert planet Arrakis.' },
  { title: 'The Hobbit',             author: 'J.R.R. Tolkien',       isbn: '978-0-5470-2891-0', genre: 'Fantasy',   year: 1937, copies: 5, available: 5, cover: '#5a7a4a', description: 'The adventure of Bilbo Baggins in the world of Middle-earth.' },
  { title: 'Pride and Prejudice',    author: 'Jane Austen',          isbn: '978-0-1433-9177-1', genre: 'Romance',   year: 1813, copies: 2, available: 2, cover: '#a06080', description: 'The classic story of Elizabeth Bennet and Mr. Darcy.' },
  { title: 'Brave New World',        author: 'Aldous Huxley',        isbn: '978-0-0606-7609-4', genre: 'Dystopian', year: 1932, copies: 3, available: 3, cover: '#4a6580', description: 'A futuristic society where happiness is engineered and freedom is forgotten.' },
  { title: 'The Alchemist',          author: 'Paulo Coelho',         isbn: '978-0-0625-2943-3', genre: 'Fiction',   year: 1988, copies: 4, available: 4, cover: '#b8860b', description: "A philosophical novel about Santiago's journey to find his personal legend." },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Book.deleteMany();
    await Member.deleteMany(); // clear old dummy members
    await User.deleteMany();

    await Book.insertMany(books);
    console.log(`✓ ${books.length} books seeded`);

    // Only admin account — no dummy members
    await User.create({ name: 'Admin', email: 'admin@aclc.com', password: 'admin123', role: 'admin' });
    console.log('✓ Admin created: admin@aclc.com / admin123');

    console.log('\nDatabase seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
}

seed();
