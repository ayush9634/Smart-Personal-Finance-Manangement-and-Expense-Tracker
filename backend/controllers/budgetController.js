const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const Joi = require('joi');

// Validation schemas
const budgetSchema = Joi.object({
  month: Joi.string().regex(/^\d{4}-\d{2}$/).required(),
  totalBudget: Joi.number().min(0).required(),
  categories: Joi.array().items(
    Joi.object({
      category: Joi.string().required(),
      limit: Joi.number().min(0).required()
    })
  ).required(),
  alertSettings: Joi.object({
    emailAlerts: Joi.boolean().default(true),
    smsAlerts: Joi.boolean().default(false),
    warningThreshold: Joi.number().min(50).max(100).default(90)
  }).optional()
});

const checkBudgetSchema = Joi.object({
  transactions: Joi.array().items(
    Joi.object({
      type: Joi.string().valid('income', 'expense').required(),
      amount: Joi.number().positive().required(),
      category: Joi.string().required(),
      date: Joi.date().required()
    })
  ).optional(),
  transaction: Joi.object({
    type: Joi.string().valid('income', 'expense').required(),
    amount: Joi.number().positive().required(),
    category: Joi.string().required(),
    date: Joi.date().required()
  }).optional()
});

// Set or update budget
const setBudget = async (req, res) => {
  try {
    const { error, value } = budgetSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const { month, totalBudget, categories, alertSettings } = value;
    const userId = req.user._id;

    // Check if budget exists for this month
    let budget = await Budget.findOne({ userId, month });

    if (budget) {
      // Update existing budget
      budget.totalBudget = totalBudget;
      budget.categories = categories.map(cat => ({
        ...cat,
        used: budget.categories.find(existingCat => existingCat.category === cat.category)?.used || 0
      }));
      if (alertSettings) {
        budget.alertSettings = { ...budget.alertSettings, ...alertSettings };
      }
    } else {
      // Create new budget
      budget = new Budget({
        userId,
        month,
        totalBudget,
        categories: categories.map(cat => ({ ...cat, used: 0 })),
        alertSettings: alertSettings || {}
      });
    }

    await budget.save();

    res.status(200).json({
      success: true,
      message: 'Budget saved successfully',
      data: budget
    });
  } catch (error) {
    console.error('Set budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save budget',
      error: error.message
    });
  }
};

// Get budget for a specific month
const getBudget = async (req, res) => {
  try {
    const { month } = req.query;
    const userId = req.user._id;

    if (!month || !/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({
        success: false,
        message: 'Valid month (YYYY-MM) is required'
      });
    }

    const budget = await Budget.findOne({ userId, month });

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found for this month',
        data: null
      });
    }

    res.status(200).json({
      success: true,
      data: budget
    });
  } catch (error) {
    console.error('Get budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve budget',
      error: error.message
    });
  }
};

// Check budget after transaction(s)
const checkBudget = async (req, res) => {
  try {
    const { error, value } = checkBudgetSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const userId = req.user._id;
    let transactions = [];

    if (value.transaction) {
      transactions = [value.transaction];
    } else if (value.transactions) {
      transactions = value.transactions;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Either transaction or transactions array is required'
      });
    }

    const warnings = [];
    const exceeded = [];
    let updatedBudget = null;

    // Process each transaction
    for (const transaction of transactions) {
      if (transaction.type !== 'expense') continue; // Only check expenses against budget

      const transactionDate = new Date(transaction.date);
      const month = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;

      // Find or create budget for this month
      let budget = await Budget.findOne({ userId, month });
      
      if (!budget) {
        // No budget set for this month, skip checking
        continue;
      }

      // Update category usage
      const categoryIndex = budget.categories.findIndex(cat => cat.category === transaction.category);
      if (categoryIndex !== -1) {
        budget.categories[categoryIndex].used += transaction.amount;
        
        const category = budget.categories[categoryIndex];
        const percentUsed = (category.used / category.limit) * 100;
        
        // Check for warnings and exceeded limits
        if (percentUsed >= budget.alertSettings.warningThreshold && percentUsed < 100) {
          warnings.push({
            category: category.category,
            percentUsed: Math.round(percentUsed),
            limit: category.limit,
            used: category.used,
            type: 'warning'
          });
        } else if (percentUsed >= 100) {
          exceeded.push({
            category: category.category,
            percentUsed: Math.round(percentUsed),
            limit: category.limit,
            used: category.used,
            exceeded: category.used - category.limit,
            type: 'exceeded'
          });
        }
      }

      await budget.save();
      updatedBudget = budget;
    }

    res.status(200).json({
      success: true,
      data: {
        warnings,
        exceeded,
        updatedBudget
      }
    });
  } catch (error) {
    console.error('Check budget error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to check budget',
      error: error.message
    });
  }
};

// Get budget summary for dashboard
const getBudgetSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const currentDate = new Date();
    const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;

    const budget = await Budget.findOne({ userId, month: currentMonth });

    if (!budget) {
      return res.status(200).json({
        success: true,
        data: {
          hasBudget: false,
          month: currentMonth
        }
      });
    }

    const summary = {
      hasBudget: true,
      month: currentMonth,
      totalBudget: budget.totalBudget,
      totalUsed: budget.totalUsed,
      totalRemaining: budget.totalBudget - budget.totalUsed,
      utilizationPercentage: budget.utilizationPercentage,
      categories: budget.categories.map(cat => ({
        category: cat.category,
        limit: cat.limit,
        used: cat.used,
        remaining: cat.limit - cat.used,
        percentUsed: (cat.used / cat.limit) * 100,
        status: (cat.used / cat.limit) >= 1 ? 'exceeded' : 
               (cat.used / cat.limit) >= (budget.alertSettings.warningThreshold / 100) ? 'warning' : 'safe'
      })),
      alertSettings: budget.alertSettings
    };

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    console.error('Get budget summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get budget summary',
      error: error.message
    });
  }
};

module.exports = {
  setBudget,
  getBudget,
  checkBudget,
  getBudgetSummary
};