const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  createGoal,
  getGoals,
  updateGoal,
  completeGoal,
  getRewards
} = require('../controllers/goalController');

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/goals/set:
 *   post:
 *     summary: Create a new savings goal
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - targetAmount
 *               - targetDate
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *                 example: 'New Laptop'
 *               targetAmount:
 *                 type: number
 *                 minimum: 1
 *                 example: 100000
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: '2025-06-01'
 *               targetDate:
 *                 type: string
 *                 format: date
 *                 example: '2026-01-01'
 *               icon:
 *                 type: string
 *                 example: 'Laptop'
 *               monthlyTarget:
 *                 type: number
 *                 minimum: 0
 *                 example: 5000
 *     responses:
 *       201:
 *         description: Goal created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.post('/set', createGoal);

/**
 * @swagger
 * /api/goals:
 *   get:
 *     summary: Get all goals for the authenticated user
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, completed, cancelled]
 *         description: Filter goals by status
 *     responses:
 *       200:
 *         description: Goals retrieved successfully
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
 *                     goals:
 *                       type: array
 *                       items:
 *                         $ref: '#/components/schemas/Goal'
 *                     userStats:
 *                       type: object
 *                       properties:
 *                         totalXP:
 *                           type: number
 *                         totalCoins:
 *                           type: number
 *                         userLevel:
 *                           type: object
 *                         completedGoals:
 *                           type: number
 *                         activeGoals:
 *                           type: number
 *       401:
 *         description: Unauthorized
 */
router.get('/', getGoals);

/**
 * @swagger
 * /api/goals/update/{goalId}:
 *   put:
 *     summary: Update a goal (savings amount, details, etc.)
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: goalId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               savedAmount:
 *                 type: number
 *                 minimum: 0
 *               incrementAmount:
 *                 type: number
 *                 description: Amount to add to current savings
 *               name:
 *                 type: string
 *                 minLength: 2
 *                 maxLength: 100
 *               targetAmount:
 *                 type: number
 *                 minimum: 1
 *               targetDate:
 *                 type: string
 *                 format: date
 *               icon:
 *                 type: string
 *               monthlyTarget:
 *                 type: number
 *                 minimum: 0
 *     responses:
 *       200:
 *         description: Goal updated successfully
 *       400:
 *         description: Validation error or goal already completed
 *       404:
 *         description: Goal not found
 *       401:
 *         description: Unauthorized
 */
router.put('/update/:goalId', updateGoal);

/**
 * @swagger
 * /api/goals/complete/{goalId}:
 *   post:
 *     summary: Mark a goal as completed manually
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: goalId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Goal completed successfully
 *       400:
 *         description: Goal already completed
 *       404:
 *         description: Goal not found
 *       401:
 *         description: Unauthorized
 */
router.post('/complete/:goalId', completeGoal);

/**
 * @swagger
 * /api/goals/rewards:
 *   get:
 *     summary: Get information about rewards, badges, and levels
 *     tags: [Goals]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Rewards information retrieved successfully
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
 *                     rewards:
 *                       type: object
 *                     badges:
 *                       type: object
 *                     levels:
 *                       type: array
 *       401:
 *         description: Unauthorized
 */
router.get('/rewards', getRewards);

/**
 * @swagger
 * components:
 *   schemas:
 *     Goal:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *         name:
 *           type: string
 *         targetAmount:
 *           type: number
 *         savedAmount:
 *           type: number
 *         startDate:
 *           type: string
 *           format: date
 *         targetDate:
 *           type: string
 *           format: date
 *         status:
 *           type: string
 *           enum: [active, completed, cancelled]
 *         xp:
 *           type: number
 *         coins:
 *           type: number
 *         badges:
 *           type: array
 *           items:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               earnedAt:
 *                 type: string
 *                 format: date-time
 *               description:
 *                 type: string
 *         streak:
 *           type: number
 *         icon:
 *           type: string
 *         monthlyTarget:
 *           type: number
 *         progressPercentage:
 *           type: number
 *         daysRemaining:
 *           type: number
 *         monthlySavingsNeeded:
 *           type: number
 *         level:
 *           type: object
 */

module.exports = router;