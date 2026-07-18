const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Book = require('../models/Book');

// GET / - Home page with featured products and books pulled from the database
router.get('/', async (req, res, next) => {
  try {
    let featured = await Product.find({ featured: true }).limit(8).lean();

    // Fall back to the newest products if nothing is marked featured yet
    if (featured.length === 0) {
      featured = await Product.find().sort({ createdAt: -1 }).limit(8).lean();
    }

    let featuredBooks = await Book.find({ featured: true }).limit(4).lean();

    // Fall back to the newest books if nothing is marked featured yet
    if (featuredBooks.length === 0) {
      featuredBooks = await Book.find().sort({ createdAt: -1 }).limit(4).lean();
    }

    res.render('index', {
      title: 'Field & Form',
      featured,
      featuredBooks,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
