const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Goal = require('../models/Goal');

require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('📊 MongoDB Connected for seeding');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    await Goal.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create sample users
    const users = [
      {
        username: 'ayush',
        email: 'ayush@example.com',
        password: '123456',
        phone: '+91-9876543210',
        address: 'Mumbai, Maharashtra, India'
      },
      {
        username: 'john_doe',
        email: 'john@example.com',
        password: 'password123',
        phone: '+1-555-0123',
        address: 'New York, NY, USA'
      },
      {
        username: 'sarah_smith',
        email: 'sarah@example.com',
        password: 'mypassword',
        phone: '+44-20-7946-0958',
        address: 'London, UK'
      }
    ];

    const createdUsers = [];
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
    }

    console.log('👥 Created sample users');

    // Sample transaction categories
    const expenseCategories = [
      'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
      'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
      'Groceries', 'Gas', 'Coffee', 'Movies', 'Gym', 'Books'
    ];

    const incomeCategories = [
      'Salary', 'Freelancing', 'Business', 'Investment Returns',
      'Rental Income', 'Bonus', 'Side Hustle', 'Gift'
    ];

    // Create sample transactions for each user
    const transactions = [];
    for (const user of createdUsers) {
      // Generate transactions for the last 6 months
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 6);

      for (let i = 0; i < 50; i++) {
        const isIncome = Math.random() > 0.7; // 30% chance of income
        const category = isIncome 
          ? incomeCategories[Math.floor(Math.random() * incomeCategories.length)]
          : expenseCategories[Math.floor(Math.random() * expenseCategories.length)];

        const amount = isIncome 
          ? Math.floor(Math.random() * 5000) + 1000 // Income: 1000-6000
          : Math.floor(Math.random() * 500) + 50;   // Expense: 50-550

        const randomDate = new Date(
          startDate.getTime() + Math.random() * (Date.now() - startDate.getTime())
        );

        const descriptions = {
          'Food & Dining': ['Lunch at restaurant', 'Dinner with friends', 'Pizza delivery', 'Food court meal'],
          'Transportation': ['Uber ride', 'Bus fare', 'Gas refill', 'Car maintenance'],
          'Shopping': ['Clothing purchase', 'Electronics', 'Home goods', 'Online shopping'],
          'Entertainment': ['Movie tickets', 'Concert', 'Gaming', 'Streaming subscription'],
          'Bills & Utilities': ['Electricity bill', 'Internet bill', 'Phone bill', 'Water bill'],
          'Healthcare': ['Doctor visit', 'Medicines', 'Health checkup', 'Dental care'],
          'Education': ['Course fee', 'Books', 'Online learning', 'Workshop'],
          'Travel': ['Flight tickets', 'Hotel booking', 'Travel insurance', 'Local transport'],
          'Groceries': ['Weekly groceries', 'Vegetables', 'Fruits', 'Household items'],
          'Salary': ['Monthly salary', 'Overtime pay', 'Performance bonus'],
          'Freelancing': ['Client project', 'Consultation fee', 'Design work'],
          'Business': ['Business income', 'Product sales', 'Service revenue'],
          'Investment Returns': ['Stock dividends', 'Mutual fund returns', 'Bond interest']
        };

        const possibleDescriptions = descriptions[category] || [`${category} expense`, `${category} payment`];
        const description = possibleDescriptions[Math.floor(Math.random() * possibleDescriptions.length)];

        transactions.push({
          userId: user._id,
          amount,
          type: isIncome ? 'income' : 'expense',
          category,
          description,
          date: randomDate
        });
      }
    }

    await Transaction.insertMany(transactions);
    console.log('💰 Created sample transactions');

    // Create sample goals
    const goals = [
      {
        userId: createdUsers[0]._id,
        productName: 'iPhone 15 Pro',
        productCost: 120000,
        targetDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000), // 6 months from now
        status: 'active'
      },
      {
        userId: createdUsers[0]._id,
        productName: 'MacBook Pro',
        productCost: 200000,
        targetDate: new Date(Date.now() + 12 * 30 * 24 * 60 * 60 * 1000), // 12 months from now
        status: 'active'
      },
      {
        userId: createdUsers[1]._id,
        productName: 'Car Down Payment',
        productCost: 500000,
        targetDate: new Date(Date.now() + 18 * 30 * 24 * 60 * 60 * 1000), // 18 months from now
        status: 'active'
      },
      {
        userId: createdUsers[2]._id,
        productName: 'Vacation to Europe',
        productCost: 300000,
        targetDate: new Date(Date.now() + 8 * 30 * 24 * 60 * 60 * 1000), // 8 months from now
        status: 'active'
      }
    ];

    await Goal.insertMany(goals);
    console.log('🎯 Created sample goals');

    console.log('\n✅ Seeding completed successfully!');
    console.log('\n📋 Sample User Credentials:');
    console.log('Email: ayush@example.com | Password: 123456');
    console.log('Email: john@example.com | Password: password123');
    console.log('Email: sarah@example.com | Password: mypassword');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

// Run the seeding
const runSeeding = async () => {
  await connectDB();
  await seedData();
};

runSeeding();