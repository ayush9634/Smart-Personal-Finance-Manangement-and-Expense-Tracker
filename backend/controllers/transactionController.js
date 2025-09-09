const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Joi = require('joi');

// Validation schema
const transactionSchema = Joi.object({
  amount: Joi.number().positive().required(),
  type: Joi.string().valid('income', 'expense').required(),
  category: Joi.string().min(1).required(),
  description: Joi.string().min(1).max(500).required(),
  date: Joi.date().required()
});

// Get all transactions for user
const getTransactions = async (req, res) => {
  try {
    const { type, category, month, year, search } = req.query;
    const filter = { userId: req.user._id };

    // Apply filters
    if (type && ['income', 'expense'].includes(type)) {
      filter.type = type;
    }

    if (category) {
      filter.category = { $regex: category, $options: 'i' };
    }

    if (month && year) {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);
      filter.date = { $gte: startDate, $lte: endDate };
    } else if (year) {
      const startDate = new Date(year, 0, 1);
      const endDate = new Date(year, 11, 31);
      filter.date = { $gte: startDate, $lte: endDate };
    }

    if (search) {
      filter.$or = [
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const transactions = await Transaction.find(filter)
      .sort({ date: -1, createdAt: -1 });

    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions'
    });
  }
};

// Get transaction by ID
const getTransactionById = async (req, res) => {
  try {
    const transaction = await Transaction.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    console.error('Get transaction by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction'
    });
  }
};

// Create new transaction
const createTransaction = async (req, res) => {
  try {
    const { error } = transactionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const transaction = new Transaction({
      ...req.body,
      userId: req.user._id
    });

    await transaction.save();

    // Auto-check budget after transaction creation
    let budgetWarnings = [];
    
    try {
      if (transaction.type === 'expense') {
        const transactionDate = new Date(transaction.date);
        const month = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
        
        const budget = await Budget.findOne({ userId: req.user._id, month });
        if (budget) {
          const categoryIndex = budget.categories.findIndex(cat => cat.category === transaction.category);
          if (categoryIndex !== -1) {
            budget.categories[categoryIndex].used += transaction.amount;
            const category = budget.categories[categoryIndex];
            const percentUsed = (category.used / category.limit) * 100;
            
            if (percentUsed >= budget.alertSettings.warningThreshold && percentUsed < 100) {
              budgetWarnings.push({
                category: category.category,
                percentUsed: Math.round(percentUsed),
                type: 'warning'
              });
            } else if (percentUsed >= 100) {
              budgetWarnings.push({
                category: category.category,
                percentUsed: Math.round(percentUsed),
                exceeded: category.used - category.limit,
                type: 'exceeded'
              });
            }
            
            await budget.save();
          }
        }
      }
    } catch (autoCheckError) {
      console.error('Auto-check error (non-critical):', autoCheckError);
    }

    res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: transaction,
      budgetWarnings
    });
  } catch (error) {
    console.error('Create transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create transaction'
    });
  }
};

// Update transaction
const updateTransaction = async (req, res) => {
  try {
    const { error } = transactionSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: transaction
    });
  } catch (error) {
    console.error('Update transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update transaction'
    });
  }
};

// Delete transaction
const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found'
      });
    }

    res.json({
      success: true,
      message: 'Transaction deleted successfully'
    });
  } catch (error) {
    console.error('Delete transaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete transaction'
    });
  }
};

// Get transaction categories
const getCategories = async (req, res) => {
  try {
    const categories = await Transaction.distinct('category', {
      userId: req.user._id
    });

    res.json({
      success: true,
      data: categories.sort()
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
};

// Create multiple transactions (bulk)
const createBulkTransactions = async (req, res) => {
  try {
    const { transactions } = req.body;
    
    if (!transactions || !Array.isArray(transactions) || transactions.length === 0) {
      return res.status(400).json({ message: 'Transactions array is required' });
    }

    // Validate each transaction
    const validatedTransactions = [];
    for (const transactionData of transactions) {
      const { error, value } = transactionSchema.validate(transactionData);
      if (error) {
        return res.status(400).json({ 
          message: 'Validation failed', 
          details: error.details[0].message 
        });
      }
      validatedTransactions.push({
        ...value,
        userId: req.user._id
      });
    }

    // Create all transactions
    const createdTransactions = await Transaction.insertMany(validatedTransactions);

    // Auto-check budget for bulk transactions
    let allBudgetWarnings = [];
    
    try {
      const expenseTransactions = createdTransactions.filter(t => t.type === 'expense');
      
      for (const transaction of expenseTransactions) {
        const transactionDate = new Date(transaction.date);
        const month = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}`;
        
        const budget = await Budget.findOne({ userId: req.user._id, month });
        if (budget) {
          const categoryIndex = budget.categories.findIndex(cat => cat.category === transaction.category);
          if (categoryIndex !== -1) {
            budget.categories[categoryIndex].used += transaction.amount;
            const category = budget.categories[categoryIndex];
            const percentUsed = (category.used / category.limit) * 100;
            
            if (percentUsed >= budget.alertSettings.warningThreshold && percentUsed < 100) {
              allBudgetWarnings.push({
                category: category.category,
                percentUsed: Math.round(percentUsed),
                type: 'warning'
              });
            } else if (percentUsed >= 100) {
              allBudgetWarnings.push({
                category: category.category,
                percentUsed: Math.round(percentUsed),
                exceeded: category.used - category.limit,
                type: 'exceeded'
              });
            }
            
            await budget.save();
          }
        }
      }
    } catch (autoCheckError) {
      console.error('Bulk auto-check error (non-critical):', autoCheckError);
    }

    res.status(201).json({
      success: true,
      message: `${createdTransactions.length} transactions created successfully`,
      data: createdTransactions,
      budgetWarnings: allBudgetWarnings
    });

  } catch (error) {
    console.error('Bulk transaction creation error:', error);
    res.status(500).json({ 
      success: false,
      message: 'Error creating transactions'
    });
  }
});

module.exports = {
  getTransactions,
  getTransactionById,
  createTransaction,
  createBulkTransactions,
  updateTransaction,
  deleteTransaction,
  getCategories
};