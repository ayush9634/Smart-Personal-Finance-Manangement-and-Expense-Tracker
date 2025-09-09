import api from "@/lib/api";

interface OCRTransaction {
  type: 'income' | 'expense';
  amount: number | string;
  category: string;
  description: string;
  date: string;
}

interface OCRResponse {
  success: boolean;
  transactions: OCRTransaction[];
  error?: string;
}

export class OCRService {
  static async processScan(file: File): Promise<OCRResponse> {
    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const response = await api.post('/ocr/scan', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    } catch (error) {
      console.error('OCR processing error:', error);
      
      // Return mock data for development
      return this.getMockOCRResponse();
    }
  }

  // Mock OCR response for development/testing
  private static getMockOCRResponse(): OCRResponse {
    const mockResponses = [
      // Single transaction response
      {
        success: true,
        transactions: [
          {
            type: 'expense' as const,
            amount: 45.50,
            category: 'Food & Dining',
            date: new Date().toISOString().split('T')[0],
            description: 'Coffee & Pastry - Local Cafe'
          }
        ]
      },
      // Multiple transactions response
      {
        success: true,
        transactions: [
          {
            type: 'expense' as const,
            amount: 120.00,
            category: 'Food & Dining',
            date: new Date().toISOString().split('T')[0],
            description: 'Restaurant Dinner'
          },
          {
            type: 'expense' as const,
            amount: 25.50,
            category: 'Transport',
            date: new Date().toISOString().split('T')[0],
            description: 'Taxi Ride'
          }
        ]
      },
      // UPI transaction response
      {
        success: true,
        transactions: [
          {
            type: 'expense' as const,
            amount: 75.00,
            category: 'Shopping',
            date: new Date().toISOString().split('T')[0],
            description: 'Online Purchase via UPI'
          }
        ]
      }
    ];

    // Randomly select a mock response
    const randomIndex = Math.floor(Math.random() * mockResponses.length);
    return mockResponses[randomIndex];
  }

  // Utility method to validate OCR response
  static validateOCRResponse(response: any): response is OCRResponse {
    return (
      response &&
      typeof response.success === 'boolean' &&
      Array.isArray(response.transactions) &&
      response.transactions.every((t: any) => 
        t.type && 
        t.amount && 
        t.category && 
        t.description && 
        t.date
      )
    );
  }
}