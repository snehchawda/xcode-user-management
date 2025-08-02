const express = require('express');
const router = express.Router();
const {verifyToken, authorizeRoles} = require('../middlewares/authMiddleware');
const upload = require('../middlewares/upload.middleware');
const userController = require('../controllers/user.controller');

// Get profile (protected)
router.get('/profile', verifyToken,  authorizeRoles('admin'), userController.getProfile, userController.getUsers);

// Update profile (protected + file upload)
router.put(
  '/profile',
  verifyToken,
  upload.single('profileImage'),
  userController.updateProfile
);

module.exports = router;
