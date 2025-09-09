const express = require('express');
const {
  createGoalAndAdvice,
  getUserGoals,
  getGoalById,
  updateGoalStatus,
  deleteGoal,
  quickAnalysis
} = require('../controllers/advisorController');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/advisor/goal:
 *   post:
 *     summary: Create a goal and get financial advice
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productName
 *               - productCost
 *               - targetDate
 *             properties:
 *               productName:
 *                 type: string
 *                 maxLength: 100
 *               productCost:
 *                 type: number
 *                 minimum: 1
 *               targetDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Goal analysis completed successfully
 *       400:
 *         description: Validation error
 */
router.post('/goal', createGoalAndAdvice);

/**
 * @swagger
 * /api/advisor/quick-analysis:
 *   post:
 *     summary: Get quick financial analysis without saving goal
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - productName
 *               - productCost
 *               - targetDate
 *             properties:
 *               productName:
 *                 type: string
 *                 maxLength: 100
 *               productCost:
 *                 type: number
 *                 minimum: 1
 *               targetDate:
 *                 type: string
 *                 format: date
 *     responses:
 *       200:
 *         description: Quick analysis completed successfully
 */
router.post('/quick-analysis', quickAnalysis);

/**
 * @swagger
 * /api/advisor/goals:
 *   get:
 *     summary: Get all goals for authenticated user
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Goals retrieved successfully
 */
router.get('/goals', getUserGoals);

/**
 * @swagger
 * /api/advisor/goals/{id}:
 *   get:
 *     summary: Get goal by ID
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Goal retrieved successfully
 *       404:
 *         description: Goal not found
 */
router.get('/goals/:id', getGoalById);

/**
 * @swagger
 * /api/advisor/goals/{id}/status:
 *   put:
 *     summary: Update goal status
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - status
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [active, completed, cancelled]
 *     responses:
 *       200:
 *         description: Goal status updated successfully
 *       404:
 *         description: Goal not found
 */
router.put('/goals/:id/status', updateGoalStatus);

/**
 * @swagger
 * /api/advisor/goals/{id}:
 *   delete:
 *     summary: Delete goal by ID
 *     tags: [Advisor]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Goal deleted successfully
 *       404:
 *         description: Goal not found
 */
router.delete('/goals/:id', deleteGoal);

module.exports = router;