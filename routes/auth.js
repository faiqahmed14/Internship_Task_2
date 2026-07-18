const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const User = require('../models/User');

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// GET /signup
router.get('/signup', (req, res) => {
  if (res.locals.currentUser) return res.redirect('/');
  res.render('signup', { title: 'Create account', error: null, values: {} });
});

// POST /signup
router.post(
  '/signup',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Enter a valid email').normalizeEmail(),
    body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters'),
  ],
  async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).render('signup', {
        title: 'Create account',
        error: errors.array()[0].msg,
        values: req.body,
      });
    }

    try {
      const existing = await User.findOne({ email: req.body.email });
      if (existing) {
        return res.status(400).render('signup', {
          title: 'Create account',
          error: 'An account with that email already exists.',
          values: req.body,
        });
      }

      const user = await User.create({
        name: req.body.name,
        email: req.body.email,
        password: req.body.password,
      });

      const token = signToken(user);
      res.cookie('token', token, COOKIE_OPTIONS);
      res.redirect('/');
    } catch (err) {
      next(err);
    }
  }
);

// GET /login
router.get('/login', (req, res) => {
  if (res.locals.currentUser) return res.redirect('/');
  res.render('login', { title: 'Log in', error: null, redirectTo: req.query.redirect || '/' });
});

// POST /login
router.post(
  '/login',
  [body('email').isEmail().normalizeEmail(), body('password').notEmpty()],
  async (req, res, next) => {
    const errors = validationResult(req);
    const redirectTo = req.body.redirectTo || '/';

    if (!errors.isEmpty()) {
      return res.status(400).render('login', {
        title: 'Log in',
        error: 'Enter a valid email and password.',
        redirectTo,
      });
    }

    try {
      const user = await User.findOne({ email: req.body.email }).select('+password');
      const validPassword = user && (await user.comparePassword(req.body.password));

      if (!validPassword) {
        return res.status(400).render('login', {
          title: 'Log in',
          error: 'Incorrect email or password.',
          redirectTo,
        });
      }

      const token = signToken(user);
      res.cookie('token', token, COOKIE_OPTIONS);
      res.redirect(redirectTo);
    } catch (err) {
      next(err);
    }
  }
);

// POST /logout
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.redirect('/');
});

module.exports = router;
