const Goal = require('../models/Goal');
const Joi = require('joi');

// Validation schemas
const goalSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  targetAmount: Joi.number().positive().required(),
  startDate: Joi.date().optional(),
  targetDate: Joi.date().required(),
  icon: Joi.string().optional(),
  monthlyTarget: Joi.number().min(0).optional()
});

const updateGoalSchema = Joi.object({
  savedAmount: Joi.number().min(0).optional(),
  incrementAmount: Joi.number().optional(),
  name: Joi.string().min(2).max(100).optional(),
  targetAmount: Joi.number().positive().optional(),
  targetDate: Joi.date().optional(),
  icon: Joi.string().optional(),
  monthlyTarget: Joi.number().min(0).optional()
});

// Gamification constants
const REWARDS = {
  CREATE_GOAL: { xp: 10, coins: 5 },
  MONTHLY_TARGET: { xp: 20, coins: 10 },
  COMPLETE_GOAL: { xp: 200, coins: 100 },
  STREAK_BONUS: { xp: 50, coins: 25 }
};

const BADGES = {
  GOAL_STARTER: { name: 'Goal Starter', description: 'Created your first goal' },
  GOAL_CRUSHER: { name: 'Goal Crusher', description: 'Completed a savings goal' },
  SAVINGS_NINJA: { name: 'Savings Ninja', description: 'Completed 3 goals' },
  STREAK_MASTER: { name: 'Streak Master', description: 'Maintained 3-month saving streak' },
  MONEY_MAGNET: { name: 'Money Magnet', description: 'Saved over $10,000' }
};

// Create new goal
const createGoal = async (req, res) => {
  try {
    const { error, value } = goalSchema.validate(req.body);
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const userId = req.user._id;
    const goalData = {
      ...value,
      userId,
      startDate: value.startDate || new Date(),
      xp: REWARDS.CREATE_GOAL.xp,
      coins: REWARDS.CREATE_GOAL.coins
    };

    const goal = new Goal(goalData);

    // Check if this is user's first goal for badge
    const existingGoalsCount = await Goal.countDocuments({ userId });
    if (existingGoalsCount === 0) {
      goal.badges.push({
        name: BADGES.GOAL_STARTER.name,
        description: BADGES.GOAL_STARTER.description,
        earnedAt: new Date()
      });
    }

    await goal.save();

    res.status(201).json({
      success: true,
      message: 'Goal created successfully! +10 XP +5 Coins',
      data: goal
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create goal',
      error: error.message
    });
  }
};

// Get all goals for user
const getGoals = async (req, res) => {
  try {
    const userId = req.user._id;
    const { status } = req.query;

    const filter = { userId };
    if (status) {
      filter.status = status;
    }

    const goals = await Goal.find(filter).sort({ createdAt: -1 });

    // Calculate total user stats
    const totalXP = goals.reduce((sum, goal) => sum + goal.xp, 0);
    const totalCoins = goals.reduce((sum, goal) => sum + goal.coins, 0);
    const totalBadges = goals.reduce((badges, goal) => [...badges, ...goal.badges], []);
    const completedGoals = goals.filter(goal => goal.status === 'completed').length;

    // Determine user level
    let userLevel = { name: 'Bronze', level: 1, nextLevelXP: 200 };
    if (totalXP >= 1000) {
      userLevel = { name: 'Platinum', level: 4, nextLevelXP: null };
    } else if (totalXP >= 500) {
      userLevel = { name: 'Gold', level: 3, nextLevelXP: 1000 };
    } else if (totalXP >= 200) {
      userLevel = { name: 'Silver', level: 2, nextLevelXP: 500 };
    }

    res.status(200).json({
      success: true,
      data: {
        goals,
        userStats: {
          totalXP,
          totalCoins,
          userLevel,
          totalBadges: totalBadges.length,
          uniqueBadges: [...new Set(totalBadges.map(b => b.name))].length,
          completedGoals,
          activeGoals: goals.filter(goal => goal.status === 'active').length
        },
        badges: totalBadges
      }
    });
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve goals',
      error: error.message
    });
  }
};

// Update goal (increment savings, modify details)
const updateGoal = async (req, res) => {
  try {
    const { goalId } = req.params;
    const { error, value } = updateGoalSchema.validate(req.body);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details[0].message
      });
    }

    const userId = req.user._id;
    const goal = await Goal.findOne({ _id: goalId, userId });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    if (goal.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Cannot update completed goal'
      });
    }

    let notifications = [];
    let rewardsEarned = { xp: 0, coins: 0 };

    // Handle savings increment
    if (value.incrementAmount) {
      goal.savedAmount += value.incrementAmount;
      rewardsEarned.xp += Math.floor(value.incrementAmount / 100); // 1 XP per $100 saved
      rewardsEarned.coins += Math.floor(value.incrementAmount / 200); // 1 coin per $200 saved
    } else if (value.savedAmount !== undefined) {
      goal.savedAmount = value.savedAmount;
    }

    // Update other fields
    Object.keys(value).forEach(key => {
      if (key !== 'incrementAmount' && key !== 'savedAmount' && value[key] !== undefined) {
        goal[key] = value[key];
      }
    });

    // Check if goal is completed
    if (goal.savedAmount >= goal.targetAmount && goal.status === 'active') {
      goal.status = 'completed';
      goal.completedAt = new Date();
      
      // Award completion rewards
      rewardsEarned.xp += REWARDS.COMPLETE_GOAL.xp;
      rewardsEarned.coins += REWARDS.COMPLETE_GOAL.coins;
      
      // Add completion badge
      goal.badges.push({
        name: BADGES.GOAL_CRUSHER.name,
        description: BADGES.GOAL_CRUSHER.description,
        earnedAt: new Date()
      });

      // Check for multiple completions badge
      const completedGoalsCount = await Goal.countDocuments({ 
        userId, 
        status: 'completed' 
      });
      
      if (completedGoalsCount >= 2) { // Will be 3 after this one saves
        goal.badges.push({
          name: BADGES.SAVINGS_NINJA.name,
          description: BADGES.SAVINGS_NINJA.description,
          earnedAt: new Date()
        });
      }

      // Check for high amount badge
      if (goal.targetAmount >= 10000) {
        goal.badges.push({
          name: BADGES.MONEY_MAGNET.name,
          description: BADGES.MONEY_MAGNET.description,
          earnedAt: new Date()
        });
      }

      notifications.push('🎉 Goal completed! You earned the Goal Crusher badge!');
    }

    // Apply rewards
    goal.xp += rewardsEarned.xp;
    goal.coins += rewardsEarned.coins;

    await goal.save();

    let message = 'Goal updated successfully';
    if (rewardsEarned.xp > 0 || rewardsEarned.coins > 0) {
      message += ` +${rewardsEarned.xp} XP +${rewardsEarned.coins} Coins`;
    }

    res.status(200).json({
      success: true,
      message,
      data: goal,
      notifications,
      rewardsEarned
    });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update goal',
      error: error.message
    });
  }
};

// Complete goal manually
const completeGoal = async (req, res) => {
  try {
    const { goalId } = req.params;
    const userId = req.user._id;

    const goal = await Goal.findOne({ _id: goalId, userId });

    if (!goal) {
      return res.status(404).json({
        success: false,
        message: 'Goal not found'
      });
    }

    if (goal.status === 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Goal is already completed'
      });
    }

    goal.status = 'completed';
    goal.completedAt = new Date();
    goal.xp += REWARDS.COMPLETE_GOAL.xp;
    goal.coins += REWARDS.COMPLETE_GOAL.coins;

    // Add completion badge
    goal.badges.push({
      name: BADGES.GOAL_CRUSHER.name,
      description: BADGES.GOAL_CRUSHER.description,
      earnedAt: new Date()
    });

    await goal.save();

    res.status(200).json({
      success: true,
      message: 'Goal completed! +200 XP +100 Coins',
      data: goal
    });
  } catch (error) {
    console.error('Complete goal error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to complete goal',
      error: error.message
    });
  }
};

// Get goal rewards and badges info
const getRewards = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: {
        rewards: REWARDS,
        badges: BADGES,
        levels: [
          { level: 1, name: 'Bronze', minXP: 0, maxXP: 199 },
          { level: 2, name: 'Silver', minXP: 200, maxXP: 499 },
          { level: 3, name: 'Gold', minXP: 500, maxXP: 999 },
          { level: 4, name: 'Platinum', minXP: 1000, maxXP: null }
        ]
      }
    });
  } catch (error) {
    console.error('Get rewards error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get rewards info',
      error: error.message
    });
  }
};

// Update goals when income transaction is added (for auto-savings)
const updateGoalsForTransaction = async (userId, transaction) => {
  try {
    if (transaction.type !== 'income') return { updatedGoals: [] };

    // For now, we'll just check if there are any active goals
    // In a real implementation, you might have specific savings allocation rules
    const activeGoals = await Goal.find({ 
      userId, 
      status: 'active' 
    }).sort({ createdAt: 1 });

    const updatedGoals = [];
    
    // This is a placeholder for auto-savings logic
    // You could implement rules like "allocate 10% of income to goals"
    // or let users manually allocate income to specific goals

    return { updatedGoals };
  } catch (error) {
    console.error('Update goals for transaction error:', error);
    return { updatedGoals: [] };
  }
};

module.exports = {
  createGoal,
  getGoals,
  updateGoal,
  completeGoal,
  getRewards,
  updateGoalsForTransaction
};