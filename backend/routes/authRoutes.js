// Connects URLs to controller functions.

const express = require('express');
const { register, login, getCurrentUser } = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', requireAuth, getCurrentUser); // requireAuth runs first

module.exports = router;
