const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: [true, 'Goal name is required'],
    trim: true,
    maxlength: [100, 'Goal name cannot exceed 100 characters']
  },
  targetAmount: {
    type: Number,
    required: [true, 'Target amount is required'],
    min: [1, 'Target amount must be greater than 0']
  },
  savedAmount: {
    type: Number,
    default: 0,
    min: [0, 'Saved amount cannot be negative']
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  targetDate: {
    type: Date,
    required: [true, 'Target date is required'],
    validate: {
      validator: function(value) {
        return value > new Date();
      },
      message: 'Target date must be in the future'
    }
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active'
  },
  xp: {
    type: Number,
    default: 0,
    min: [0, 'XP cannot be negative']
  },
  coins: {
    type: Number,
    default: 0,
    min: [0, 'Coins cannot be negative']
  },
  badges: [{
    name: {
      type: String,
      required: true
    },
    earnedAt: {
      type: Date,
      default: Date.now
    },
    description: String
  }],
  streak: {
    type: Number,
    default: 0,
    min: [0, 'Streak cannot be negative']
  },
  icon: {
    type: String,
    default: 'Target'
  },
  monthlyTarget: {
    type: Number,
    default: 0
  },
  completedAt: Date
}, {
  timestamps: true
});

// Index for better query performance
goalSchema.index({ userId: 1, createdAt: -1 });
goalSchema.index({ userId: 1, status: 1 });

// Virtual for progress percentage
goalSchema.virtual('progressPercentage').get(function() {
  return this.targetAmount > 0 ? Math.min((this.savedAmount / this.targetAmount) * 100, 100) : 0;
});

// Virtual for days remaining
goalSchema.virtual('daysRemaining').get(function() {
  if (this.status === 'completed') return 0;
  const now = new Date();
  const target = new Date(this.targetDate);
  const diffTime = target - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(diffDays, 0);
});

// Virtual for monthly savings needed
goalSchema.virtual('monthlySavingsNeeded').get(function() {
  if (this.status === 'completed') return 0;
  const remaining = this.targetAmount - this.savedAmount;
  const monthsLeft = Math.max(this.daysRemaining / 30, 1);
  return remaining / monthsLeft;
});

// Virtual for user level based on XP
goalSchema.virtual('level').get(function() {
  if (this.xp < 200) return { name: 'Bronze', level: 1 };
  if (this.xp < 500) return { name: 'Silver', level: 2 };
  if (this.xp < 1000) return { name: 'Gold', level: 3 };
  return { name: 'Platinum', level: 4 };
});

// Ensure virtuals are included in JSON
goalSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Goal', goalSchema);