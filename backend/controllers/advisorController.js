const Goal = require('../models/Goal');
const User = require('../models/User');
const { 
  getPaymentMethodAnalysis, 
  getSavingsRecommendation,
  getPurchaseTimingAdvice,
  updateSmartBuyerScore
} = require('../utils/advisorUtils');
const Joi = require('joi');

// Validation schema
const goalSchema = Joi.object({
  productName: Joi.string().min(1).max(100).required(),
  productCost: Joi.number().positive().required(),
  targetDate: Joi.date().greater('now').required()
});

// Create goal and get advice
const createGoalAndAdvice = async (req, res) => {
  try {
    const { error } = goalSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { productName, productCost, targetDate } = req.body;
    
    // Calculate months until target
    const now = new Date();
    const target = new Date(targetDate);
    const monthsUntilTarget = Math.max(1, Math.ceil((target - now) / (1000 * 60 * 60 * 24 * 30)));

    // Save goal to database
    const goal = new Goal({
      userId: req.user._id,
      productName,
      productCost,
      targetDate
    });
    await goal.save();

    // Get payment method analysis
    const analysis = getPaymentMethodAnalysis(productCost, monthsUntilTarget);
    
    // Get savings recommendation
    const savingsAdvice = getSavingsRecommendation(productCost, monthsUntilTarget);

    // Get purchase timing advice
    const timingAdvice = getPurchaseTimingAdvice(productName, productCost);

    // Update Smart Buyer Score
    const scoreUpdate = await updateSmartBuyerScore(req.user._id, analysis.bestOption);

    // Enhanced affordability analysis
    const affordabilityAnalysis = {
      monthsToAfford: monthsUntilTarget,
      suggestedMonthlySaving: Math.ceil(productCost / monthsUntilTarget)
    };

    // Update goal details with actual data
    analysis.goalDetails = {
      productName,
      productCost,
      monthsUntilTarget,
      targetDate: targetDate.toISOString().split('T')[0]
    };

    res.json({
      success: true,
      message: 'Goal analysis completed successfully',
      data: {
        ...analysis,
        affordability: affordabilityAnalysis,
        timing: timingAdvice,
        buyerScore: scoreUpdate,
        savingsAdvice,
        goalId: goal._id
      }
    });
  } catch (error) {
    console.error('Create goal and advice error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to analyze goal'
    });
  }
};

// Get user's goals
const getUserGoals = async (req, res) => {
  try {
    const goals = await Goal.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      data: goals
    });
  } catch (error) {
    console.error('Get user goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch goals'
    });
  }
};

// Get goal by ID
const getGoalById = async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      data: goal
    });
  } catch (error) {
    console.error('Get goal by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch goal'
    });
  }
};

// Update goal status
const updateGoalStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    if (!['active', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be active, completed, or cancelled'
      });
    }

    const goal = await Goal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { status },
      { new: true }
    );

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      message: 'Goal status updated successfully',
      data: goal
    });
  } catch (error) {
    console.error('Update goal status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update goal status'
    });
  }
};

// Delete goal
const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    res.json({
      success: true,
      message: 'Goal deleted successfully'
    });
  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete goal'
    });
  }
};

// Quick analysis without saving goal
const quickAnalysis = async (req, res) => {
  try {
    const { error } = goalSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.details[0].message
      });
    }

    const { productName, productCost, targetDate } = req.body;
    
    // Calculate months until target
    const now = new Date();
    const target = new Date(targetDate);
    const monthsUntilTarget = Math.max(1, Math.ceil((target - now) / (1000 * 60 * 60 * 24 * 30)));

    // Get payment method analysis
    const analysis = getPaymentMethodAnalysis(productCost, monthsUntilTarget);
    
    // Get savings recommendation
    const savingsAdvice = getSavingsRecommendation(productCost, monthsUntilTarget);

    // Get purchase timing advice
    const timingAdvice = getPurchaseTimingAdvice(productName, productCost);

    // Enhanced affordability analysis
    const affordabilityAnalysis = {
      monthsToAfford: monthsUntilTarget,
      suggestedMonthlySaving: Math.ceil(productCost / monthsUntilTarget)
    };

    // Update goal details with actual data
    analysis.goalDetails = {
      productName,
      productCost,
      monthsUntilTarget,
      targetDate: targetDate.toISOString().split('T')[0]
    };

    res.json({
      success: true,
      message: 'Quick analysis completed successfully',
      data: {
        ...analysis,
        affordability: affordabilityAnalysis,
        timing: timingAdvice,
        savingsAdvice
      }
    });
  } catch (error) {
    console.error('Quick analysis error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to perform quick analysis'
    });
  }
};

module.exports = {
  createGoalAndAdvice,
  getUserGoals,
  getGoalById,
  updateGoalStatus,
  deleteGoal,
  quickAnalysis
};