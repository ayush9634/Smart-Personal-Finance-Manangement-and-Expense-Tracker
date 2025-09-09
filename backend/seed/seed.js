const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const Goal = require('../models/Goal');

require('dotenv').config();

// MongoDB connection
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

    // Create sample users with hashed passwords
    const users = [
      {
        username: 'ayush',
        email: 'ayush@example.com',
        password: await bcrypt.hash('123456', 10),
        phone: '+91-9876543210',
        address: 'Mumbai, Maharashtra, India'
      },
      {
        username: 'john_doe',
        email: 'john@example.com',
        password: await bcrypt.hash('password123', 10),
        phone: '+1-555-0123',
        address: 'New York, NY, USA'
      },
      {
        username: 'sarah_smith',
        email: 'sarah@example.com',
        password: await bcrypt.hash('mypassword', 10),
        phone: '+44-20-7946-0958',
        address: 'London, UK'
      }
    ];

    const createdUsers = await User.insertMany(users);
    console.log('👥 Created sample users');

    // Transaction categories
    const expenseCategories = [
      'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
      'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
      'Groceries', 'Gas', 'Coffee', 'Movies', 'Gym', 'Books'
    ];
    const incomeCategories = [
      'Salary', 'Freelancing', 'Business', 'Investment Returns',
      'Rental Income', 'Bonus', 'Side Hustle', 'Gift'
    ];

    // Create sample transactions
    const transactions = [];
    for (const user of createdUsers) {
      const startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 6);

      for (let i = 0; i < 50; i++) {
        const isIncome = Math.random() > 0.7; // 30% chance income
        const category = isIncome
          ? incomeCategories[Math.floor(Math.random() * incomeCategories.length)]
          : expenseCategories[Math.floor(Math.random() * expenseCategories.length)];

        const amount = isIncome
          ? Math.floor(Math.random() * 5000) + 1000
          : Math.floor(Math.random() * 500) + 50;

        const randomDate = new Date(
          startDate.getTime() + Math.random() * (Date.now() - startDate.getTime())
        );

        transactions.push({
          userId: user._id,
          amount,
          type: isIncome ? 'income' : 'expense',
          category,
          description: `${category} transaction`,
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
        name: 'iPhone 15 Pro',
        targetAmount: 120000,
        currentAmount: 20000,
        targetDate: new Date(Date.now() + 6 * 30 * 24 * 60 * 60 * 1000),
        status: 'active'
      },
      {
        userId: createdUsers[0]._id,
        name: 'MacBook Pro',
        targetAmount: 200000,
        currentAmount: 50000,
        targetDate: new Date(Date.now() + 12 * 30 * 24 * 60 * 60 * 1000),
        status: 'active'
      },
      {
        userId: createdUsers[1]._id,
        name: 'Car Down Payment',
        targetAmount: 500000,
        currentAmount: 100000,
        targetDate: new Date(Date.now() + 18 * 30 * 24 * 60 * 60 * 1000),
        status: 'active'
      },
      {
        userId: createdUsers[2]._id,
        name: 'Vacation to Europe',
        targetAmount: 300000,
        currentAmount: 75000,
        targetDate: new Date(Date.now() + 8 * 30 * 24 * 60 * 60 * 1000),
        status: 'active'
      }
    ];

    await Goal.insertMany(goals);
    console.log('🎯 Created sample goals');

    // Done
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

const runSeeding = async () => {
  await connectDB();
  await seedData();
};

runSeeding();
