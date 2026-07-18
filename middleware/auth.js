const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Reads the JWT from the httpOnly cookie (falls back to Authorization header
 * for API-style calls), verifies it, and attaches the user to req.user and
 * res.locals.currentUser so EJS views can render logged-in state.
 * Never blocks the request on a missing/invalid token - use requireAuth for that.
 */
async function attachUser(req, res, next) {
  try {
    const token =
      req.cookies?.token ||
      (req.headers.authorization?.startsWith('Bearer ')
        ? req.headers.authorization.split(' ')[1]
        : null);

    if (!token) {
      res.locals.currentUser = null;
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.id);
    req.user = user || null;
    res.locals.currentUser = user || null;
    next();
  } catch (err) {
    // Invalid/expired token - treat as logged out rather than erroring the page
    res.locals.currentUser = null;
    req.user = null;
    next();
  }
}

/** Blocks the request unless a valid logged-in user is present. */
function requireAuth(req, res, next) {
  if (!req.user) {
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
  next();
}

/** Blocks the request unless the logged-in user has the admin role. */
function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.redirect(`/login?redirect=${encodeURIComponent(req.originalUrl)}`);
  }
  if (req.user.role !== 'admin') {
    return res.status(403).render('404', {
      title: 'Not allowed',
      message: 'You need an admin account to do that.',
    });
  }
  next();
}

module.exports = { attachUser, requireAuth, requireAdmin };
