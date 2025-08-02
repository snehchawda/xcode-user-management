const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const {verifyToken, authorizeRoles} = require('../middlewares/authMiddleware');
const passport = require('passport');
const jwt = require('jsonwebtoken');

// Register
router.post(
  '/register',
  [
    body('fullName').notEmpty().withMessage('Name is required'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password')
      .isLength({ min: 6 })
      .withMessage('Password must be at least 6 characters'),
  ],
  authController.register
);

// Login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  authController.login
);

module.exports = router;

// Example protected route
router.get('/me', verifyToken, async (req, res) => {
  try {
    res.json({
      message: 'Token is valid',
      user: req.user, // will contain user ID and role from token
    });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

// Refresh token route
router.post('/refresh', authController.refreshToken);

// Start Google Auth
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// Callback route
router.get('/google/callback', passport.authenticate('google', { session: false }), (req, res) => {
  const user = req.user;

  const accessToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: '15m',
  });
  const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: '7d',
  });

  // Redirect to frontend with tokens
  const redirectUrl = `http://localhost:3000/oauth-success?accessToken=${accessToken}&refreshToken=${refreshToken}`;
  res.redirect(redirectUrl);
});