const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Book = require('../models/Book');
const { requireAuth } = require('../middleware/auth');

const PAGE_SIZE = 9;

// GET /books - listing page with server-side search + pagination
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const author = (req.query.author || '').trim();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const filter = {};
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { author: { $regex: q, $options: 'i' } },
      ];
    }
    if (author) {
      filter.author = author;
    }

    const totalCount = await Book.countDocuments(filter);
    const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
    const currentPage = Math.min(page, totalPages);

    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean();

    const authors = await Book.distinct('author');

    res.render('books', {
      title: 'Shop books',
      books,
      authors,
      q,
      activeAuthor: author,
      currentPage,
      totalPages,
      totalCount,
    });
  } catch (err) {
    next(err);
  }
});

// GET /books/new - add book form (auth required)
// Placed before "/:id" so it isn't swallowed by the id route.
router.get('/new', requireAuth, (req, res) => {
  res.render('add-book', { title: 'Add a book', error: null, values: {} });
});

// POST /books/new - create a book (auth required)
router.post(
  '/new',
  requireAuth,
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('author').trim().notEmpty().withMessage('Author is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('isbn').trim().notEmpty().withMessage('ISBN is required'),
    body('publishedDate').isISO8601().withMessage('Published date must be a valid date'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a whole number, 0 or more'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('add-book', {
        title: 'Add a book',
        error: errors.array()[0].msg,
        values: req.body,
      });
    }

    try {
      const book = await Book.create({
        title: req.body.title,
        author: req.body.author,
        price: req.body.price,
        isbn: req.body.isbn,
        publishedDate: req.body.publishedDate,
        image: req.body.image || undefined,
        description: req.body.description || '',
        stock: req.body.stock,
        featured: req.body.featured === 'on',
        addedBy: req.user ? req.user._id : null,
      });
      res.redirect(`/books/${book._id}`);
    } catch (err) {
      if (err.code === 11000) {
        return res.status(400).render('add-book', {
          title: 'Add a book',
          error: 'A book with that ISBN already exists.',
          values: req.body,
        });
      }
      next(err);
    }
  }
);

// GET /books/:id - book details page
router.get('/:id', async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id).populate('addedBy', 'name').lean();
    if (!book) {
      return res.status(404).render('404', {
        title: 'Book not found',
        message: "That book doesn't exist or may have been removed.",
      });
    }

    const related = await Book.find({
      author: book.author,
      _id: { $ne: book._id },
    })
      .limit(4)
      .lean();

    res.render('book-details', { title: book.title, book, related });
  } catch (err) {
    // Invalid ObjectId format lands here - treat it as "not found", not a 500
    if (err.name === 'CastError') {
      return res.status(404).render('404', {
        title: 'Book not found',
        message: "That book doesn't exist or may have been removed.",
      });
    }
    next(err);
  }
});

module.exports = router;
