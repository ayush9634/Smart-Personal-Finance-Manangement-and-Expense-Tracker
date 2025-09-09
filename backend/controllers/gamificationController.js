const User = require('../models/User');

// Get user's Smart Buyer Score and badges
const getScore = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: {
        smartBuyerScore: user.smartBuyerScore,
        badgeLevel: user.badgeLevel,
        badges: user.badges || []
      }
    });
  } catch (error) {
    console.error('Get score error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get score'
    });
  }
};

// Update Smart Buyer Score
const updateScore = async (req, res) => {
  try {
    const { points, action } = req.body;
    
    if (!points || !action) {
      return res.status(400).json({
        success: false,
        message: 'Points and action are required'
      });
    }

    const user = await User.findById(req.user._id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Update score
    const oldScore = user.smartBuyerScore;
    user.smartBuyerScore += points;

    // Check for badge level updates
    let newBadge = false;
    const previousBadge = user.badgeLevel;
    
    if (user.smartBuyerScore >= 200 && user.badgeLevel !== 'Budget Master') {
      user.badgeLevel = 'Budget Master';
      user.badges.push({
        name: 'Budget Master',
        earnedAt: new Date()
      });
      newBadge = true;
    } else if (user.smartBuyerScore >= 100 && user.badgeLevel === 'Beginner Saver') {
      user.badgeLevel = 'Deal Hunter';
      user.badges.push({
        name: 'Deal Hunter',
        earnedAt: new Date()
      });
      newBadge = true;
    }

    await user.save();

    res.json({
      success: true,
      message: 'Score updated successfully',
      data: {
        smartBuyerScore: user.smartBuyerScore,
        badgeLevel: user.badgeLevel,
        badges: user.badges,
        pointsEarned: points,
        action,
        newBadge,
        previousBadge
      }
    });
  } catch (error) {
    console.error('Update score error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update score'
    });
  }
};

// Get available badges and achievements
const getBadges = async (req, res) => {
  try {
    const badges = [
      {
        name: 'Beginner Saver',
        description: 'Start your financial journey',
        requirement: '0 XP',
        icon: 'target'
      },
      {
        name: 'Deal Hunter',
        description: 'Master of finding good deals',
        requirement: '100 XP',
        icon: 'star'
      },
      {
        name: 'Budget Master',
        description: 'Financial planning expert',
        requirement: '200 XP',
        icon: 'trophy'
      }
    ];

    res.json({
      success: true,
      data: badges
    });
  } catch (error) {
    console.error('Get badges error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get badges'
    });
  }
};

module.exports = {
  getScore,
  updateScore,
  getBadges
};