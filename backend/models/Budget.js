const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  month: {
    type: String,
    required: [true, 'Month is required'],
    match: [/^\d{4}-\d{2}$/, 'Month must be in YYYY-MM format']
  },
  totalBudget: {
    type: Number,
    required: [true, 'Total budget is required'],
    min: [0, 'Total budget must be positive']
  },
  categories: [{
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true
    },
    limit: {
      type: Number,
      required: [true, 'Category limit is required'],
      min: [0, 'Category limit must be positive']
    },
    used: {
      type: Number,
      default: 0,
      min: [0, 'Used amount cannot be negative']
    }
  }],
  alertSettings: {
    emailAlerts: {
      type: Boolean,
      default: true
    },
    smsAlerts: {
      type: Boolean,
      default: false
    },
    warningThreshold: {
      type: Number,
      default: 90,
      min: [50, 'Warning threshold must be at least 50%'],
      max: [100, 'Warning threshold cannot exceed 100%']
    }
  }
}, {
  timestamps: true
});

// Compound index for user and month (ensures unique budget per user per month)
budgetSchema.index({ userId: 1, month: 1 }, { unique: true });

// Index for better query performance
budgetSchema.index({ userId: 1 });

// Virtual for total used amount
budgetSchema.virtual('totalUsed').get(function() {
  return this.categories.reduce((total, cat) => total + cat.used, 0);
});

// Virtual for budget utilization percentage
budgetSchema.virtual('utilizationPercentage').get(function() {
  return this.totalBudget > 0 ? (this.totalUsed / this.totalBudget) * 100 : 0;
});

// Ensure virtuals are included in JSON
budgetSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Budget', budgetSchema);