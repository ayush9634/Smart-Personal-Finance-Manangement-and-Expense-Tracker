import { motion } from "framer-motion";
import { PiggyBank, Calendar, DollarSign, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AffordabilityWidgetProps {
  productCost: number;
  monthsToAfford: number;
  suggestedMonthlySaving: number;
  currentSavings?: number;
}

const AffordabilityWidget = ({ 
  productCost, 
  monthsToAfford, 
  suggestedMonthlySaving,
  currentSavings = 0 
}: AffordabilityWidgetProps) => {
  const totalNeeded = productCost - currentSavings;
  const affordabilityRating = monthsToAfford <= 6 ? "Excellent" : monthsToAfford <= 12 ? "Good" : "Challenging";
  const ratingColor = monthsToAfford <= 6 ? "text-green-600" : monthsToAfford <= 12 ? "text-yellow-600" : "text-red-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="card-elegant">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <PiggyBank className="h-5 w-5 text-primary" />
              <span>Affordability Analysis</span>
            </div>
            <Badge 
              variant="secondary" 
              className={`${ratingColor} border border-current bg-transparent`}
            >
              {affordabilityRating}
            </Badge>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Key Insight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="p-4 bg-primary/5 border border-primary/20 rounded-lg"
          >
            <p className="text-center text-foreground font-medium">
              💡 <span className="font-bold">You can afford this in {monthsToAfford} months</span> by saving ${suggestedMonthlySaving.toLocaleString()}/month
            </p>
          </motion.div>

          {/* Breakdown */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-center p-4 bg-muted/50 rounded-lg"
            >
              <DollarSign className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">
                ${suggestedMonthlySaving.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Monthly Savings Needed</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-center p-4 bg-muted/50 rounded-lg"
            >
              <Calendar className="h-6 w-6 text-secondary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{monthsToAfford}</p>
              <p className="text-xs text-muted-foreground">Months to Reach Goal</p>
            </motion.div>
          </div>

          {/* Savings Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Current Savings</span>
              <span className="font-medium">${currentSavings.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Amount Needed</span>
              <span className="font-medium">${totalNeeded.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Target Date</span>
              <span className="font-medium">
                {new Date(Date.now() + monthsToAfford * 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}
              </span>
            </div>
          </motion.div>

          {/* Progress Visualization */}
          <motion.div
            initial={{ opacity: 0, scaleX: 0 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="space-y-2"
          >
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Progress to Goal</span>
              <span className="font-medium">{Math.round((currentSavings / productCost) * 100)}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((currentSavings / productCost) * 100, 100)}%` }}
              />
            </div>
          </motion.div>

          {/* Smart Tips */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="p-3 bg-success/5 border border-success/20 rounded-lg"
          >
            <div className="flex items-start space-x-2">
              <TrendingUp className="h-4 w-4 text-success mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-success mb-1">Smart Savings Tip</p>
                <p className="text-muted-foreground">
                  Set up an automatic transfer of ${suggestedMonthlySaving} to a dedicated savings account to reach your goal consistently.
                </p>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default AffordabilityWidget;