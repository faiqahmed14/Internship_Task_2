require('dotenv').config();
const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');

const connectDB = require('./config/db');
const { attachUser } = require('./middleware/auth');

const indexRoutes = require('./routes/index');
const productRoutes = require('./routes/products');
const bookRoutes = require('./routes/books');
const authRoutes = require('./routes/auth');

const app = express();

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Parsers
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());

// Static assets (CSS/JS/images) - also where product-listing/details CSS lives
app.use(express.static(path.join(__dirname, 'public')));

// Attach the logged-in user (if any) to every request/view
app.use(attachUser);

// Routes
app.use('/', indexRoutes);
app.use('/products', productRoutes);
app.use('/books', bookRoutes);
app.use('/', authRoutes); // /login, /signup, /logout

// 404 handler
app.use((req, res) => {
  res.status(404).render('404', {
    title: 'Page not found',
    message: "The page you're looking for doesn't exist.",
  });
});

// Central error handler - keeps stack traces out of production responses
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).render('404', {
    title: 'Something went wrong',
    message:
      process.env.NODE_ENV === 'production'
        ? 'An unexpected error occurred. Please try again.'
        : err.message,
  });
});

const PORT = process.env.PORT || 3000;

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`[server] listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[server] failed to start:', err.message);
    process.exit(1);
  }
}

start();

module.exports = app;
