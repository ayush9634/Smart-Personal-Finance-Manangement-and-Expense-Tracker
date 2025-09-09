import { useState } from "react";
import { motion } from "framer-motion";
import { Brain, Calculator, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import PurchaseGoalForm from "@/components/PurchaseGoalForm";
import AdvisorResult from "@/components/AdvisorResult";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export interface PurchaseGoal {
  productName: string;
  productCost: number;
  targetDate: string;
}

interface AdvisorData {
  methods: Array<{
    method: string;
    totalCost: number;
    monthlyPayment?: number;
    pros?: string[];
    cons?: string[];
  }>;
  bestOption: string;
  goalDetails: {
    productName: string;
    productCost: number;
    targetDate: string;
  };
}

const Advisor = () => {
  const [currentStep, setCurrentStep] = useState<'form' | 'result'>('form');
  const [advisorData, setAdvisorData] = useState<AdvisorData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGoalSubmit = async (goalData: any) => {
    setIsLoading(true);
    try {
      const response = await api.post('/advisor/goal', goalData);
      setAdvisorData({
        ...response.data,
        goalDetails: goalData
      });
      setCurrentStep('result');
    } catch (error) {
      // Fallback to mock data if API fails
      const mockResponse = {
        methods: [
          { 
            method: 'Cash', 
            totalCost: goalData.productCost,
            monthlyPayment: 0,
            pros: ['No interest', 'Immediate ownership'],
            cons: ['Large upfront payment', 'Depletes savings']
          },
          { 
            method: 'Debit Card', 
            totalCost: goalData.productCost,
            monthlyPayment: 0,
            pros: ['No interest', 'Direct bank transfer'],
            cons: ['Immediate deduction', 'Account balance impact']
          },
          { 
            method: 'Credit Card', 
            totalCost: goalData.productCost * 1.025,
            monthlyPayment: goalData.productCost * 1.025 / 12,
            pros: ['Build credit score', 'Cashback/rewards'],
            cons: ['Interest charges', 'Credit limit dependency']
          },
          { 
            method: 'EMI', 
            totalCost: goalData.productCost * 1.05,
            monthlyPayment: (goalData.productCost * 1.05) / 12,
            pros: ['Spread payments', 'Preserve cash flow'],
            cons: ['Total cost higher', 'Long-term commitment']
          }
        ],
        bestOption: 'Cash',
        goalDetails: goalData
      };
      
      setAdvisorData(mockResponse);
      setCurrentStep('result');
      
      toast({
        title: "Using offline data",
        description: "API connection failed, showing sample recommendations",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackToForm = () => {
    setCurrentStep('form');
    setAdvisorData(null);
  };

  return (
    <DashboardLayout>
      <div className="p-6">
          {/* Header */}
          <motion.div
            className="mb-8"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center space-x-3 mb-4">
              <Brain className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-3xl font-bold text-foreground">Smart Purchase Planner</h1>
                <p className="text-muted-foreground">Get AI-powered recommendations with affordability analysis and timing insights</p>
              </div>
            </div>
          </motion.div>

          {currentStep === 'form' ? (
            <>
              {/* Info Cards */}
              <div className="grid md:grid-cols-3 gap-6 mb-8">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <Card className="card-elegant text-center">
                    <CardContent className="pt-6">
                      <Calculator className="h-12 w-12 text-primary mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Smart Analysis</h3>
                      <p className="text-sm text-muted-foreground">
                        Get detailed cost analysis and payment method recommendations
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <Card className="card-elegant text-center">
                    <CardContent className="pt-6">
                      <TrendingUp className="h-12 w-12 text-secondary mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">Optimized Savings</h3>
                      <p className="text-sm text-muted-foreground">
                        Maximize your savings with personalized financial strategies
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                >
                  <Card className="card-elegant text-center">
                    <CardContent className="pt-6">
                      <Brain className="h-12 w-12 text-success mx-auto mb-4" />
                      <h3 className="text-lg font-semibold mb-2">AI-Powered</h3>
                      <p className="text-sm text-muted-foreground">
                        Leverage machine learning for the best financial decisions
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>

              {/* Purchase Goal Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
              >
                <PurchaseGoalForm onSubmit={handleGoalSubmit} isLoading={isLoading} />
              </motion.div>
            </>
          ) : (
            <AdvisorResult data={advisorData} onBack={handleBackToForm} />
          )}
        </div>
    </DashboardLayout>
  );
};

export default Advisor;