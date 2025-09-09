import { motion } from "framer-motion";
import { Clock, Zap, Calendar, DollarSign } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface PurchaseTimingCardProps {
  productName: string;
  currentPrice: number;
  advice: string;
  potentialSavings: number;
  recommendedMonth?: string;
  confidence: "High" | "Medium" | "Low";
}

const PurchaseTimingCard = ({ 
  productName, 
  currentPrice, 
  advice, 
  potentialSavings, 
  recommendedMonth = "October",
  confidence = "High" 
}: PurchaseTimingCardProps) => {
  const getConfidenceColor = (level: string) => {
    switch (level) {
      case "High": return "text-green-600 bg-green-50 border-green-200";
      case "Medium": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "Low": return "text-red-600 bg-red-50 border-red-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  const urgencyLevel = potentialSavings > currentPrice * 0.15 ? "Wait" : potentialSavings > currentPrice * 0.05 ? "Consider Waiting" : "Buy Now";
  const urgencyColor = urgencyLevel === "Wait" ? "text-red-600" : urgencyLevel === "Consider Waiting" ? "text-yellow-600" : "text-green-600";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <Card className="card-elegant relative overflow-hidden">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5" />
        
        <CardHeader className="relative z-10">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-primary" />
              <span>AI Purchase Timing</span>
            </div>
            <Badge className={getConfidenceColor(confidence)}>
              {confidence} Confidence
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="relative z-10 space-y-6">
          {/* Main Recommendation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-center p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20"
          >
            <div className="flex items-center justify-center space-x-2 mb-2">
              <Zap className={`h-5 w-5 ${urgencyColor}`} />
              <p className={`font-bold text-lg ${urgencyColor}`}>
                {urgencyLevel}
              </p>
            </div>
            <p className="text-foreground font-medium">
              {advice}
            </p>
          </motion.div>

          {/* Timing Details */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="text-center p-4 bg-muted/50 rounded-lg"
            >
              <Calendar className="h-6 w-6 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold text-foreground">{recommendedMonth}</p>
              <p className="text-xs text-muted-foreground">Best Purchase Month</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-center p-4 bg-muted/50 rounded-lg"
            >
              <DollarSign className="h-6 w-6 text-success mx-auto mb-2" />
              <p className="text-2xl font-bold text-success">
                ${potentialSavings.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">Potential Savings</p>
            </motion.div>
          </div>

          {/* Price Analysis */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="space-y-3"
          >
            <h4 className="font-semibold text-foreground">Price Trend Analysis</h4>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Current Price</span>
                <span className="font-medium">${currentPrice.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Expected Sale Price</span>
                <span className="font-medium text-success">
                  ${(currentPrice - potentialSavings).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Savings Percentage</span>
                <span className="font-medium text-success">
                  {Math.round((potentialSavings / currentPrice) * 100)}%
                </span>
              </div>
            </div>
          </motion.div>

          {/* AI Insights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="p-4 bg-blue-50 border border-blue-200 rounded-lg"
          >
            <div className="flex items-start space-x-3">
              <Zap className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-800 mb-1">AI Market Insights</p>
                <ul className="text-blue-700 space-y-1">
                  <li>• Historical data shows 15-30% discounts during festive seasons</li>
                  <li>• {productName} typically sees price drops in {recommendedMonth}</li>
                  <li>• Current inventory levels suggest upcoming promotions</li>
                </ul>
              </div>
            </div>
          </motion.div>

          {/* Action Recommendation */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="text-center p-3 bg-gradient-to-r from-purple-500/10 to-pink-500/10 rounded-lg border border-purple-200"
          >
            <p className="text-sm font-medium text-purple-800">
              💡 <span className="font-bold">Smart Move:</span> {
                urgencyLevel === "Wait" ? 
                  `Set a price alert and wait for the ${recommendedMonth} sale season.` :
                urgencyLevel === "Consider Waiting" ?
                  `Monitor prices for 2-4 weeks before purchasing.` :
                  `Current price is fair - safe to purchase now.`
              }
            </p>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default PurchaseTimingCard;