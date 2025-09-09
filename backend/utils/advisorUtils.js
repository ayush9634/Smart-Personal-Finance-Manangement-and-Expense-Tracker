// EMI Calculation Formula: EMI = [P × R × (1+R)^N] / [(1+R)^N – 1]
const calculateEMI = (principal, annualRate, months) => {
  if (annualRate === 0) return principal / months;
  
  const monthlyRate = annualRate / 12 / 100;
  const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) / 
              (Math.pow(1 + monthlyRate, months) - 1);
  
  return Math.round(emi * 100) / 100;
};

const getPaymentMethodAnalysis = (productCost, monthsUntilTarget) => {
  // Interest rates (annual)
  const creditCardRate = 24; // 24% annual
  const personalLoanRate = 12; // 12% annual
  
  const methods = [
    {
      method: 'Cash',
      totalCost: productCost,
      monthlyPayment: 0,
      pros: ['No interest charges', 'Full ownership immediately', 'No debt burden'],
      cons: ['Large upfront payment required', 'Depletes savings significantly', 'May strain current budget']
    },
    {
      method: 'Debit Card',
      totalCost: productCost,
      monthlyPayment: 0,
      pros: ['No interest charges', 'Uses your own money', 'Immediate transaction'],
      cons: ['Large upfront payment required', 'Direct impact on bank balance', 'No purchase protection like credit cards']
    },
    {
      method: 'Credit Card',
      totalCost: productCost * 1.025, // Assuming 2.5% additional cost
      monthlyPayment: Math.round((productCost * 1.025) / monthsUntilTarget),
      pros: ['Purchase protection', 'Reward points/cashback', 'Build credit score'],
      cons: ['High interest if not paid in full', 'Potential debt trap', 'Credit utilization impact']
    },
    {
      method: 'Personal Loan EMI',
      totalCost: Math.round(calculateEMI(productCost, personalLoanRate, monthsUntilTarget) * monthsUntilTarget),
      monthlyPayment: Math.round(calculateEMI(productCost, personalLoanRate, monthsUntilTarget)),
      pros: ['Fixed monthly payments', 'Lower interest than credit cards', 'Planned repayment schedule'],
      cons: ['Interest charges increase total cost', 'Long-term financial commitment', 'Requires good credit score']
    }
  ];

  // Determine best option based on total cost and user's situation
  const bestOption = methods.reduce((best, current) => 
    current.totalCost < best.totalCost ? current : best
  ).method;

  return {
    methods,
    bestOption,
    goalDetails: {
      productName: 'Your Goal',
      productCost,
      monthsUntilTarget,
      targetDate: new Date(Date.now() + monthsUntilTarget * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }
  };
};

const getSavingsRecommendation = (productCost, monthsUntilTarget, currentSavings = 0) => {
  const requiredMonthlySavings = Math.round((productCost - currentSavings) / monthsUntilTarget);
  
  return {
    requiredMonthlySavings,
    currentSavings,
    totalRequired: productCost,
    recommendedActions: [
      'Create a dedicated savings account for this goal',
      'Set up automatic transfers for consistent saving',
      'Consider high-yield savings accounts for better returns',
      'Track progress monthly and adjust if needed'
    ]
  };
};

// Purchase timing advice (AI stub)
const getPurchaseTimingAdvice = (productName, productCost) => {
  // Simulate AI analysis based on product type and seasonal patterns
  const productLower = productName.toLowerCase();
  
  let advice, savings, recommendedMonth, confidence;
  
  if (productLower.includes('laptop') || productLower.includes('computer') || productLower.includes('phone')) {
    advice = "Wait for festive season discounts - electronics typically see 15-30% price drops";
    savings = Math.round(productCost * 0.2); // 20% savings
    recommendedMonth = "October";
    confidence = "High";
  } else if (productLower.includes('car') || productLower.includes('vehicle')) {
    advice = "Consider year-end clearance sales for better deals";
    savings = Math.round(productCost * 0.05); // 5% savings
    recommendedMonth = "December";
    confidence = "Medium";
  } else if (productLower.includes('furniture') || productLower.includes('appliance')) {
    advice = "Summer sales typically offer good discounts on home goods";
    savings = Math.round(productCost * 0.15); // 15% savings
    recommendedMonth = "June";
    confidence = "Medium";
  } else {
    advice = "Monitor prices for 2-4 weeks before purchasing";
    savings = Math.round(productCost * 0.08); // 8% savings
    recommendedMonth = "Next Month";
    confidence = "Low";
  }

  return {
    advice,
    savings,
    recommendedMonth,
    confidence
  };
};

// Update Smart Buyer Score based on actions
const updateSmartBuyerScore = async (userId, recommendedMethod) => {
  const User = require('../models/User');
  
  try {
    const user = await User.findById(userId);
    if (!user) return null;

    // Award points for using the advisor
    const pointsEarned = 10;
    const oldScore = user.smartBuyerScore || 0;
    user.smartBuyerScore = oldScore + pointsEarned;

    // Check for badge upgrades
    let newBadge = false;
    const previousBadge = user.badgeLevel;
    
    if (user.smartBuyerScore >= 200 && user.badgeLevel !== 'Budget Master') {
      user.badgeLevel = 'Budget Master';
      if (!user.badges) user.badges = [];
      user.badges.push({
        name: 'Budget Master',
        earnedAt: new Date()
      });
      newBadge = true;
    } else if (user.smartBuyerScore >= 100 && user.badgeLevel === 'Beginner Saver') {
      user.badgeLevel = 'Deal Hunter';
      if (!user.badges) user.badges = [];
      user.badges.push({
        name: 'Deal Hunter',
        earnedAt: new Date()
      });
      newBadge = true;
    }

    await user.save();

    return {
      newScore: user.smartBuyerScore,
      badge: user.badgeLevel,
      newBadge,
      pointsEarned
    };
  } catch (error) {
    console.error('Update Smart Buyer Score error:', error);
    return null;
  }
};

module.exports = {
  calculateEMI,
  getPaymentMethodAnalysis,
  getSavingsRecommendation,
  getPurchaseTimingAdvice,
  updateSmartBuyerScore
};