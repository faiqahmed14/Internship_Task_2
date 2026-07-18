/**
 * Populates the Books collection with sample data.
 * Run with: npm run seed:books
 */
require('dotenv').config();
const connectDB = require('../config/db');
const Book = require('../models/Book');
const mongoose = require('mongoose');

const sampleBooks = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    price: 20,
    isbn: '9780735211292',
    publishedDate: '2018-10-16',
    image: '/images/books/general.svg',
    description: 'A practical guide to building good habits and breaking bad ones.',
    stock: 34,
    featured: true,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    price: 15,
    isbn: '9780062315007',
    publishedDate: '1988-01-01',
    image: '/images/books/general.svg',
    description: 'A shepherd boy travels from Spain to Egypt in search of treasure.',
    stock: 28,
    featured: true,
  },
  {
    title: 'Deep Work',
    author: 'Cal Newport',
    price: 18,
    isbn: '9781455586691',
    publishedDate: '2016-01-05',
    image: '/images/books/general.svg',
    description: 'Rules for focused success in a distracted world.',
    stock: 22,
    featured: true,
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    price: 22,
    isbn: '9780062316097',
    publishedDate: '2015-02-10',
    image: '/images/books/general.svg',
    description: 'A brief history of humankind.',
    stock: 19,
    featured: true,
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'David Thomas',
    price: 35,
    isbn: '9780135957059',
    publishedDate: '2019-09-13',
    image: '/images/books/general.svg',
    description: 'Classic, practical advice for becoming a better software developer.',
    stock: 15,
    featured: false,
  },
];

async function seed() {
  await connectDB();
  await Book.deleteMany({});
  const created = await Book.insertMany(sampleBooks);
  console.log(`[seed] inserted ${created.length} books`);
  await mongoose.connection.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
