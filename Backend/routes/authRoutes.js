const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// @route   POST api/auth/register
router.post('/register', authController.register);

// @route   POST api/auth/login
router.post('/login', authController.login);
// Add these to your existing routes
router.post('/google-login', authController.googleLogin);
router.post('/forgot-password', authController.forgotPassword); // Step 1: Send OTP
router.post('/reset-password', authController.resetPassword);   // Step 2: Verify & Change

module.exports = router;