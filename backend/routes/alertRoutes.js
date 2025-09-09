const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const {
  sendEmailAlert,
  sendSMSAlert
} = require('../controllers/alertController');

// Apply auth middleware to all routes
router.use(authMiddleware);

/**
 * @swagger
 * /api/alerts/email:
 *   post:
 *     summary: Send email alert (stub implementation)
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - to
 *               - subject
 *               - body
 *             properties:
 *               to:
 *                 type: string
 *                 format: email
 *                 example: 'user@example.com'
 *               subject:
 *                 type: string
 *                 example: 'Budget Warning: Food Category'
 *               body:
 *                 type: string
 *                 example: 'You have reached 90% of your food budget this month.'
 *               type:
 *                 type: string
 *                 enum: [budget_warning, budget_exceeded, goal_completed]
 *                 example: 'budget_warning'
 *     responses:
 *       200:
 *         description: Email alert sent successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to send email
 */
router.post('/email', sendEmailAlert);

/**
 * @swagger
 * /api/alerts/sms:
 *   post:
 *     summary: Send SMS alert (stub implementation)
 *     tags: [Alerts]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - to
 *               - message
 *             properties:
 *               to:
 *                 type: string
 *                 pattern: '^\\+?[1-9]\\d{1,14}$'
 *                 example: '+1234567890'
 *               message:
 *                 type: string
 *                 maxLength: 160
 *                 example: 'Budget alert: You exceeded your Food budget by $200.'
 *               type:
 *                 type: string
 *                 enum: [budget_warning, budget_exceeded, goal_completed]
 *                 example: 'budget_exceeded'
 *     responses:
 *       200:
 *         description: SMS alert sent successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed to send SMS
 */
router.post('/sms', sendSMSAlert);

module.exports = router;