const Joi = require('joi');

// Validation schemas
const emailAlertSchema = Joi.object({
  to: Joi.string().email().required(),
  subject: Joi.string().required(),
  body: Joi.string().required(),
  type: Joi.string().valid('budget_warning', 'budget_exceeded', 'goal_completed').optional()
});

const smsAlertSchema = Joi.object({
  to: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
  message: Joi.string().max(160).required(),
  type: Joi.string().valid('budget_warning', 'budget_exceeded', 'goal_completed').optional()
});

// Send email alert (stub implementation)
const sendEmailAlert = async (req, res) => {
  try {
    const { error, value } = emailAlertSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const { to, subject, body, type } = value;

    // TODO: Integrate with actual email service (SendGrid, Nodemailer, etc.)
    console.log('Email Alert:', {
      to,
      subject,
      body,
      type,
      timestamp: new Date().toISOString()
    });

    // Simulate email sending delay
    await new Promise(resolve => setTimeout(resolve, 100));

    res.status(200).json({
      success: true,
      message: 'Email alert sent successfully',
      data: {
        to,
        subject,
        type: type || 'general',
        sentAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Send email alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send email alert',
      error: error.message
    });
  }
};

// Send SMS alert (stub implementation)
const sendSMSAlert = async (req, res) => {
  try {
    const { error, value } = smsAlertSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const { to, message, type } = value;

    // TODO: Integrate with actual SMS service (Twilio, etc.)
    console.log('SMS Alert:', {
      to,
      message,
      type,
      timestamp: new Date().toISOString()
    });

    // Simulate SMS sending delay
    await new Promise(resolve => setTimeout(resolve, 100));

    res.status(200).json({
      success: true,
      message: 'SMS alert sent successfully',
      data: {
        to,
        message,
        type: type || 'general',
        sentAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Send SMS alert error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send SMS alert',
      error: error.message
    });
  }
};

// Send budget alert notifications
const sendBudgetAlerts = async (userId, warnings, exceeded, userEmail, userPhone) => {
  try {
    const promises = [];

    // Send email alerts for warnings
    for (const warning of warnings) {
      const emailData = {
        to: userEmail,
        subject: `Budget Warning: ${warning.category}`,
        body: `⚠️ You are at ${warning.percentUsed}% of your ${warning.category} budget for this month. You've spent $${warning.used} out of $${warning.limit}.`,
        type: 'budget_warning'
      };
      
      // In a real implementation, you would call the actual email service here
      console.log('Would send email:', emailData);
    }

    // Send email alerts for exceeded budgets
    for (const exceed of exceeded) {
      const emailData = {
        to: userEmail,
        subject: `Budget Exceeded: ${exceed.category}`,
        body: `🚨 Budget exceeded! You went over $${exceed.exceeded} in ${exceed.category}. You've spent $${exceed.used} out of $${exceed.limit}.`,
        type: 'budget_exceeded'
      };
      
      // In a real implementation, you would call the actual email service here
      console.log('Would send email:', emailData);

      // Also send SMS for exceeded budgets if phone number is available
      if (userPhone) {
        const smsData = {
          to: userPhone,
          message: `Budget Alert: You exceeded your ${exceed.category} budget by $${exceed.exceeded}. Total spent: $${exceed.used}.`,
          type: 'budget_exceeded'
        };
        
        // In a real implementation, you would call the actual SMS service here
        console.log('Would send SMS:', smsData);
      }
    }

    return { success: true, alertsSent: warnings.length + exceeded.length };
  } catch (error) {
    console.error('Send budget alerts error:', error);
    return { success: false, error: error.message };
  }
};

// Send goal completion alerts
const sendGoalCompletionAlert = async (userId, goal, userEmail, userPhone) => {
  try {
    const emailData = {
      to: userEmail,
      subject: `Goal Completed: ${goal.name}`,
      body: `🎉 Congratulations! You've successfully completed your savings goal "${goal.name}" with a target of $${goal.targetAmount}. You earned ${goal.xp} XP and ${goal.coins} coins!`,
      type: 'goal_completed'
    };
    
    // In a real implementation, you would call the actual email service here
    console.log('Would send goal completion email:', emailData);

    if (userPhone) {
      const smsData = {
        to: userPhone,
        message: `🎉 Goal "${goal.name}" completed! You saved $${goal.targetAmount} and earned rewards!`,
        type: 'goal_completed'
      };
      
      // In a real implementation, you would call the actual SMS service here
      console.log('Would send goal completion SMS:', smsData);
    }

    return { success: true };
  } catch (error) {
    console.error('Send goal completion alert error:', error);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendEmailAlert,
  sendSMSAlert,
  sendBudgetAlerts,
  sendGoalCompletionAlert
};