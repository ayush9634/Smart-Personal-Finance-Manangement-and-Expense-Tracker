const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  setBudget,
  getBudget,
  checkBudget,
  getBudgetSummary
} = require('../controllers/budgetController');

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/budget/set:
 *   post:
 *     summary: Set or update budget for a specific month
 *     tags: [Budget]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - month
 *               - totalBudget
 *               - categories
 *             properties:
 *               month:
 *                 type: string
 *                 pattern: '^\d{4}-\d{2}$'
 *                 example: '2025-09'
 *               totalBudget:
 *                 type: number
 *                 minimum: 0
 *                 example: 50000
 *               categories:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     category:
 *                       type: string
 *                       example: 'Food'
 *                     limit:
 *                       type: number
 *                       minimum: 0
 *                       example: 8000
 *               alertSettings:
 *                 type: object
 *                 properties:
 *                   emailAlerts:
 *                     type: boolean
 *                     default: true
 *                   smsAlerts:
 *                     type: boolean
 *                     default: false
 *                   warningThreshold:
 *                     type: number
 *                     minimum: 50
 *                     maximum: 100
 *                     default: 90
 *     responses:
 *       200:
 *         description: Budget saved successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/set', setBudget);

/**
 * @swagger
 * /api/budget/get:
 *   get:
 *     summary: Get budget for a specific month
 *     tags: [Budget]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: month
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^\d{4}-\d{2}$'
 *           example: '2025-09'
 *     responses:
 *       200:
 *         description: Budget retrieved successfully
 *       400:
 *         description: Invalid month format
 *       404:
 *         description: Budget not found
 *       401:
 *         description: Unauthorized
 */
router.get('/get', getBudget);

/**
 * @swagger
 * /api/budget/check:
 *   post:
 *     summary: Check budget after transaction(s) and return warnings
 *     tags: [Budget]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 properties:
 *                   transaction:
 *                     $ref: '#/components/schemas/TransactionCheck'
 *               - type: object
 *                 properties:
 *                   transactions:
 *                     type: array
 *                     items:
 *                       $ref: '#/components/schemas/TransactionCheck'
 *     responses:
 *       200:
 *         description: Budget check completed
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   type: object
 *                   properties:
 *                     warnings:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                           percentUsed:
 *                             type: number
 *                           type:
 *                             type: string
 *                             enum: [warning]
 *                     exceeded:
 *                       type: array
 *                       items:
 *                         type: object
 *                         properties:
 *                           category:
 *                             type: string
 *                           percentUsed:
 *                             type: number
 *                           exceeded:
 *                             type: number
 *                           type:
 *                             type: string
 *                             enum: [exceeded]
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/check', checkBudget);

/**
 * @swagger
 * /api/budget/summary:
 *   get:
 *     summary: Get budget summary for current month (for dashboard)
 *     tags: [Budget]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Budget summary retrieved successfully
 *       401:
 *         description: Unauthorized
 */
router.get('/summary', getBudgetSummary);

/**
 * @swagger
 * components:
 *   schemas:
 *     TransactionCheck:
 *       type: object
 *       required:
 *         - type
 *         - amount
 *         - category
 *         - date
 *       properties:
 *         type:
 *           type: string
 *           enum: [income, expense]
 *         amount:
 *           type: number
 *           minimum: 0.01
 *         category:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 */

module.exports = router;