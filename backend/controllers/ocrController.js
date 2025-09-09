const asyncHandler = require('express-async-handler');

// Mock OCR processing function
// In production, this would integrate with services like:
// - Google Cloud Vision API
// - AWS Textract
// - Azure Computer Vision
// - Custom OCR solution

const processScan = asyncHandler(async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    // Simulate OCR processing time
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Mock OCR responses based on filename or random selection
    const mockResponses = [
      // Single restaurant receipt
      {
        success: true,
        transactions: [
          {
            type: 'expense',
            amount: 45.50,
            category: 'Food & Dining',
            date: new Date().toISOString().split('T')[0],
            description: 'Restaurant Bill - Italian Bistro'
          }
        ]
      },
      // Multiple items from grocery receipt
      {
        success: true,
        transactions: [
          {
            type: 'expense',
            amount: 25.99,
            category: 'Groceries',
            date: new Date().toISOString().split('T')[0],
            description: 'Milk, Bread, Eggs'
          },
          {
            type: 'expense',
            amount: 12.50,
            category: 'Groceries',
            date: new Date().toISOString().split('T')[0],
            description: 'Fresh Vegetables'
          },
          {
            type: 'expense',
            amount: 8.75,
            category: 'Groceries',
            date: new Date().toISOString().split('T')[0],
            description: 'Cleaning Supplies'
          }
        ]
      },
      // UPI payment screenshot
      {
        success: true,
        transactions: [
          {
            type: 'expense',
            amount: 150.00,
            category: 'Utilities',
            date: new Date().toISOString().split('T')[0],
            description: 'Electricity Bill Payment via UPI'
          }
        ]
      },
      // Coffee shop receipt
      {
        success: true,
        transactions: [
          {
            type: 'expense',
            amount: 6.50,
            category: 'Food & Dining',
            date: new Date().toISOString().split('T')[0],
            description: 'Coffee & Muffin'
          }
        ]
      },
      // Gas station receipt with multiple items
      {
        success: true,
        transactions: [
          {
            type: 'expense',
            amount: 45.00,
            category: 'Transport',
            date: new Date().toISOString().split('T')[0],
            description: 'Gasoline Fill-up'
          },
          {
            type: 'expense',
            amount: 3.99,
            category: 'Food & Dining',
            date: new Date().toISOString().split('T')[0],
            description: 'Energy Drink'
          }
        ]
      },
      // Failed OCR scenario
      {
        success: false,
        error: 'Unable to extract clear text from image'
      }
    ];

    // Select a random response (90% success rate)
    const successRate = 0.9;
    const isSuccess = Math.random() < successRate;
    
    let selectedResponse;
    if (isSuccess) {
      const successResponses = mockResponses.filter(r => r.success);
      const randomIndex = Math.floor(Math.random() * successResponses.length);
      selectedResponse = successResponses[randomIndex];
    } else {
      selectedResponse = mockResponses[mockResponses.length - 1]; // Failed response
    }

    // Log the processing for debugging
    console.log('OCR Processing Result:', {
      filename: req.file.originalname,
      fileSize: req.file.size,
      success: selectedResponse.success,
      transactionCount: selectedResponse.transactions?.length || 0
    });

    res.json(selectedResponse);

  } catch (error) {
    console.error('OCR processing error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal server error during OCR processing'
    });
  }
});

module.exports = {
  processScan
};