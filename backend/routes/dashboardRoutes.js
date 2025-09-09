const express = require('express');
const {
  getDashboardSummary,
  getRecentTransactions,
  getSpendingInsights
} = require('../controllers/dashboardController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get dashboard summary data
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: period
 *         schema:
 *           type: string
 *           enum: [all, month, quarter, year]
 *           default: all
 *     responses:
 *       200:
 *         description: Dashboard summary retrieved successfully
 */
router.get('/summary', getDashboardSummary);

/**
 * @swagger
 * /api/dashboard/recent-transactions:
 *   get:
 *     summary: Get recent transactions
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 5
 *     responses:
 *       200:
 *         description: Recent transactions retrieved successfully
 */
router.get('/recent-transactions', getRecentTransactions);

/**
 * @swagger
 * /api/dashboard/spending-insights:
 *   get:
 *     summary: Get spending insights and analytics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Spending insights retrieved successfully
 */
router.get('/spending-insights', getSpendingInsights);

module.exports = router;