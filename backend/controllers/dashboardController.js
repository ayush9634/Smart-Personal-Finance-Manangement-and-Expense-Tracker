const Transaction = require('../models/Transaction');

// Get dashboard summary data
const getDashboardSummary = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = 'all' } = req.query;

    // Set date filter based on period
    let dateFilter = {};
    const now = new Date();

    switch (period) {
      case 'month':
        dateFilter = {
          $gte: new Date(now.getFullYear(), now.getMonth(), 1),
          $lt: new Date(now.getFullYear(), now.getMonth() + 1, 1)
        };
        break;
      case 'year':
        dateFilter = {
          $gte: new Date(now.getFullYear(), 0, 1),
          $lt: new Date(now.getFullYear() + 1, 0, 1)
        };
        break;
      case 'quarter':
        const currentQuarter = Math.floor(now.getMonth() / 3);
        dateFilter = {
          $gte: new Date(now.getFullYear(), currentQuarter * 3, 1),
          $lt: new Date(now.getFullYear(), (currentQuarter + 1) * 3, 1)
        };
        break;
      default:
        // 'all' - no date filter
        break;
    }

    const matchStage = { userId };
    if (Object.keys(dateFilter).length > 0) {
      matchStage.date = dateFilter;
    }

    // Aggregate data
    const [
      incomeTotal,
      expenseTotal,
      monthlyData,
      categoryData
    ] = await Promise.all([
      // Total income
      Transaction.aggregate([
        { $match: { ...matchStage, type: 'income' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Total expenses
      Transaction.aggregate([
        { $match: { ...matchStage, type: 'expense' } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Monthly data for last 6 months
      Transaction.aggregate([
        {
          $match: {
            userId,
            date: {
              $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1)
            }
          }
        },
        {
          $group: {
            _id: {
              year: { $year: '$date' },
              month: { $month: '$date' },
              type: '$type'
            },
            amount: { $sum: '$amount' }
          }
        },
        {
          $group: {
            _id: { year: '$_id.year', month: '$_id.month' },
            income: {
              $sum: { $cond: [{ $eq: ['$_id.type', 'income'] }, '$amount', 0] }
            },
            expense: {
              $sum: { $cond: [{ $eq: ['$_id.type', 'expense'] }, '$amount', 0] }
            }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } }
      ]),

      // Category breakdown for expenses
      Transaction.aggregate([
        { $match: { ...matchStage, type: 'expense' } },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' }
          }
        },
        { $sort: { amount: -1 } },
        { $limit: 10 }
      ])
    ]);

    const totalIncome = incomeTotal[0]?.total || 0;
    const totalExpense = expenseTotal[0]?.total || 0;
    const balance = totalIncome - totalExpense;

    // Format monthly data
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 
                       'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    const formattedMonthlyData = monthlyData.map(item => ({
      month: monthNames[item._id.month - 1],
      income: item.income,
      expense: item.expense,
      balance: item.income - item.expense
    }));

    // Format category data
    const categorySplit = {};
    categoryData.forEach(item => {
      categorySplit[item._id] = item.amount;
    });

    // Calculate trends (comparing with previous period)
    let trends = { income: 'neutral', expense: 'neutral', balance: 'neutral' };
    
    if (period !== 'all' && formattedMonthlyData.length >= 2) {
      const current = formattedMonthlyData[formattedMonthlyData.length - 1];
      const previous = formattedMonthlyData[formattedMonthlyData.length - 2];
      
      trends.income = current.income > previous.income ? 'up' : current.income < previous.income ? 'down' : 'neutral';
      trends.expense = current.expense > previous.expense ? 'up' : current.expense < previous.expense ? 'down' : 'neutral';
      trends.balance = current.balance > previous.balance ? 'up' : current.balance < previous.balance ? 'down' : 'neutral';
    }

    res.json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        balance,
        monthlyData: formattedMonthlyData,
        categorySplit,
        trends,
        period
      }
    });
  } catch (error) {
    console.error('Dashboard summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard summary'
    });
  }
};

// Get recent transactions
const getRecentTransactions = async (req, res) => {
  try {
    const { limit = 5 } = req.query;
    
    const transactions = await Transaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: transactions
    });
  } catch (error) {
    console.error('Recent transactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch recent transactions'
    });
  }
};

// Get spending insights
const getSpendingInsights = async (req, res) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [currentMonthExpenses, lastMonthExpenses, topCategories] = await Promise.all([
      // Current month expenses
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: startOfMonth }
          }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Last month expenses
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: startOfLastMonth, $lte: endOfLastMonth }
          }
        },
        { $group: { _id: null, total: { $sum: '$amount' } } }
      ]),

      // Top spending categories this month
      Transaction.aggregate([
        {
          $match: {
            userId,
            type: 'expense',
            date: { $gte: startOfMonth }
          }
        },
        {
          $group: {
            _id: '$category',
            amount: { $sum: '$amount' },
            count: { $sum: 1 }
          }
        },
        { $sort: { amount: -1 } },
        { $limit: 5 }
      ])
    ]);

    const currentTotal = currentMonthExpenses[0]?.total || 0;
    const lastTotal = lastMonthExpenses[0]?.total || 0;
    const percentageChange = lastTotal > 0 ? ((currentTotal - lastTotal) / lastTotal) * 100 : 0;

    res.json({
      success: true,
      data: {
        currentMonthSpending: currentTotal,
        lastMonthSpending: lastTotal,
        percentageChange: Math.round(percentageChange * 100) / 100,
        topCategories: topCategories.map(cat => ({
          category: cat._id,
          amount: cat.amount,
          transactionCount: cat.count
        }))
      }
    });
  } catch (error) {
    console.error('Spending insights error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch spending insights'
    });
  }
};

module.exports = {
  getDashboardSummary,
  getRecentTransactions,
  getSpendingInsights
};