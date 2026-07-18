const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const { requireAuth } = require('../middleware/auth');

const PAGE_SIZE = 9;

// GET /products - listing page with server-side search + pagination
router.get('/', async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    const category = (req.query.category || '').trim().toLowerCase();
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);

    const filter = {};
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }
    if (category) {
      filter.category = category;
    }

    const totalCount = await Product.countDocuments(filter);
    const totalPages = Math.max(Math.ceil(totalCount / PAGE_SIZE), 1);
    const currentPage = Math.min(page, totalPages);

    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((currentPage - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .lean();

    const categories = await Product.distinct('category');

    res.render('products', {
      title: 'Shop all',
      products,
      categories,
      q,
      activeCategory: category,
      currentPage,
      totalPages,
      totalCount,
    });
  } catch (err) {
    next(err);
  }
});

// GET /products/new - add product form (auth required)
// Placed before "/:id" so it isn't swallowed by the id route.
router.get('/new', requireAuth, (req, res) => {
  res.render('add-product', { title: 'Add a product', error: null, values: {} });
});

// POST /products/new - create a product (auth required)
router.post(
  '/new',
  requireAuth,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('price').isFloat({ min: 0 }).withMessage('Price must be a positive number'),
    body('category').trim().notEmpty().withMessage('Category is required'),
    body('stock').isInt({ min: 0 }).withMessage('Stock must be a whole number, 0 or more'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('add-product', {
        title: 'Add a product',
        error: errors.array()[0].msg,
        values: req.body,
      });
    }

    try {
      const product = await Product.create({
        name: req.body.name,
        price: req.body.price,
        category: req.body.category,
        image: req.body.image || undefined,
        description: req.body.description || '',
        stock: req.body.stock,
        featured: req.body.featured === 'on',
      });
      res.redirect(`/products/${product._id}`);
    } catch (err) {
      next(err);
    }
  }
);

// GET /products/:id - product details page
router.get('/:id', async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).lean();
    if (!product) {
      return res.status(404).render('404', {
        title: 'Product not found',
        message: "That product doesn't exist or may have been removed.",
      });
    }

    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id },
    })
      .limit(4)
      .lean();

    res.render('product-details', { title: product.name, product, related });
  } catch (err) {
    // Invalid ObjectId format lands here - treat it as "not found", not a 500
    if (err.name === 'CastError') {
      return res.status(404).render('404', {
        title: 'Product not found',
        message: "That product doesn't exist or may have been removed.",
      });
    }
    next(err);
  }
});

module.exports = router;
