const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  getScore,
  updateScore,
  getBadges
} = require('../controllers/gamificationController');

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/gamification/score
// @desc    Get user's Smart Buyer Score and badge level
// @access  Private
router.get('/score', getScore);

// @route   POST /api/gamification/score
// @desc    Update user's Smart Buyer Score
// @access  Private
router.post('/score', updateScore);

// @route   GET /api/gamification/badges
// @desc    Get available badges and achievements
// @access  Private
router.get('/badges', getBadges);

module.exports = router;