import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, Star, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import AffordabilityWidget from "./AffordabilityWidget";
import ImpactSimulator from "./ImpactSimulator";
import PurchaseTimingCard from "./PurchaseTimingCard";
import SmartBuyerScore from "./SmartBuyerScore";

interface AdvisorResultProps {
  data: {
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
    affordability?: {
      monthsToAfford: number;
      suggestedMonthlySaving: number;
    };
    timing?: {
      advice: string;
      savings: number;
      recommendedMonth?: string;
      confidence?: "High" | "Medium" | "Low";
    };
    buyerScore?: {
      newScore: number;
      badge: string;
      newBadge?: boolean;
    };
  };
  onBack: () => void;
}

const AdvisorResult = ({ data, onBack }: AdvisorResultProps) => {
  if (!data) return null;
  
  const { methods, bestOption, goalDetails, affordability, timing, buyerScore } = data;
  const bestRecommendation = methods.find(m => m.method === bestOption) || methods[0];
  
  const chartData = methods.map(rec => ({
    method: rec.method.replace(' ', '\n'),
    totalCost: rec.totalCost,
    monthlyPayment: rec.monthlyPayment || 0
  }));

  const monthsUntilTarget = Math.ceil(
    (new Date(goalDetails.targetDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30)
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <Button 
          variant="ghost" 
          onClick={onBack}
          className="flex items-center space-x-2"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Goal Form</span>
        </Button>
        
        <Badge variant="secondary" className="px-3 py-1">
          Analysis Complete
        </Badge>
      </div>

      {/* Goal Summary */}
      <Card className="card-elegant">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            <span>Your Purchase Goal</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Product</p>
              <p className="text-lg font-semibold">{goalDetails.productName}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Target Cost</p>
              <p className="text-lg font-semibold">${goalDetails.productCost.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Timeline</p>
              <p className="text-lg font-semibold">{monthsUntilTarget} months</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Best Recommendation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <Card className="card-elegant border-success border-2">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-success">
              <Star className="h-5 w-5 fill-current" />
              <span>Best Recommendation: {bestRecommendation.method}</span>
            </CardTitle>
            <CardDescription>
              This option offers the best balance of cost, convenience, and financial health
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Cost</p>
                  <p className="text-2xl font-bold text-foreground">
                    ${bestRecommendation.totalCost.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Monthly Payment</p>
                  <p className="text-xl font-semibold text-foreground">
                    ${(bestRecommendation.monthlyPayment || 0).toFixed(2)}
                  </p>
                </div>
              </div>
              
              <div className="space-y-3">
                <div>
                  <p className="text-sm font-medium text-foreground mb-2">Advantages</p>
                  <ul className="space-y-1">
                    {bestRecommendation.pros?.map((pro, index) => (
                      <li key={index} className="flex items-center space-x-2 text-sm text-muted-foreground">
                        <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Comparison Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <Card className="card-elegant">
          <CardHeader>
            <CardTitle>Cost Comparison</CardTitle>
            <CardDescription>Compare total costs across different payment methods</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="method" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip 
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, 'Total Cost']}
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="totalCost" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </motion.div>

      {/* Enhanced Features Grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Affordability Widget */}
        {affordability && (
          <AffordabilityWidget
            productCost={goalDetails.productCost}
            monthsToAfford={affordability.monthsToAfford}
            suggestedMonthlySaving={affordability.suggestedMonthlySaving}
            currentSavings={0} // Can be passed from user data
          />
        )}

        {/* Smart Buyer Score */}
        {buyerScore && (
          <SmartBuyerScore
            score={buyerScore.newScore}
            badge={buyerScore.badge}
            newBadge={buyerScore.newBadge}
          />
        )}
      </div>

      {/* Purchase Timing Card */}
      {timing && (
        <PurchaseTimingCard
          productName={goalDetails.productName}
          currentPrice={goalDetails.productCost}
          advice={timing.advice}
          potentialSavings={timing.savings}
          recommendedMonth={timing.recommendedMonth}
          confidence={timing.confidence}
        />
      )}

      {/* Financial Impact Simulator */}
      <ImpactSimulator
        productCost={goalDetails.productCost}
        recommendations={methods}
      />

      {/* All Recommendations */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
      >
        <Card className="card-elegant">
          <CardHeader>
            <CardTitle>Detailed Comparison</CardTitle>
            <CardDescription>All payment methods analyzed for your purchase goal</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {methods.map((rec, index) => (
                <motion.div
                  key={rec.method}
                  className={`p-4 rounded-lg border ${rec.method === bestOption ? 'border-success bg-success/5' : 'border-border'}`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.1 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-lg font-semibold flex items-center space-x-2">
                      {rec.method === bestOption && <Star className="h-4 w-4 text-success fill-current" />}
                      <span>{rec.method}</span>
                    </h4>
                  </div>
                  
                  <div className="grid md:grid-cols-3 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Cost</p>
                      <p className="font-semibold">${rec.totalCost.toLocaleString()}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Payment</p>
                      <p className="font-semibold">${(rec.monthlyPayment || 0).toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Extra Cost</p>
                      <p className="font-semibold">
                        ${(rec.totalCost - goalDetails.productCost).toFixed(2)}
                      </p>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-success mb-2">Pros</p>
                      <ul className="space-y-1">
                        {rec.pros?.map((pro, proIndex) => (
                          <li key={proIndex} className="text-sm text-muted-foreground flex items-center space-x-2">
                            <CheckCircle className="h-3 w-3 text-success flex-shrink-0" />
                            <span>{pro}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-danger mb-2">Cons</p>
                      <ul className="space-y-1">
                        {rec.cons?.map((con, conIndex) => (
                          <li key={conIndex} className="text-sm text-muted-foreground flex items-center space-x-2">
                            <div className="w-3 h-3 rounded-full bg-danger/20 flex-shrink-0"></div>
                            <span>{con}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default AdvisorResult;