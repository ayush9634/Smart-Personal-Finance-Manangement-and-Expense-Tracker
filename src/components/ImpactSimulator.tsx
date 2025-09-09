import { motion } from "framer-motion";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { TrendingDown, TrendingUp, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface ImpactSimulatorProps {
  productCost: number;
  recommendations: Array<{
    method: string;
    totalCost: number;
    monthlyPayment?: number;
  }>;
}

const ImpactSimulator = ({ productCost, recommendations }: ImpactSimulatorProps) => {
  // Generate 24-month cash flow simulation data
  const generateCashFlowData = () => {
    const months = Array.from({ length: 24 }, (_, i) => i + 1);
    
    return months.map(month => {
      const data: any = { month: `M${month}` };
      
      recommendations.forEach(rec => {
        if (rec.method === 'Cash') {
          // One-time payment in month 1
          data[rec.method] = month === 1 ? -rec.totalCost : 0;
        } else if (rec.method === 'Debit Card') {
          // One-time payment in month 1
          data[rec.method] = month === 1 ? -rec.totalCost : 0;
        } else if (rec.method === 'EMI' || rec.method === 'Credit Card') {
          // Monthly payments for 12 months
          data[rec.method] = month <= 12 ? -(rec.monthlyPayment || 0) : 0;
        }
      });
      
      return data;
    });
  };

  const cashFlowData = generateCashFlowData();

  // Calculate cumulative impact
  const generateCumulativeData = () => {
    const cumulativeData: any[] = [];
    const totals: { [key: string]: number } = {};
    
    recommendations.forEach(rec => {
      totals[rec.method] = 0;
    });

    cashFlowData.forEach(monthData => {
      const cumulativeMonth: any = { month: monthData.month };
      
      recommendations.forEach(rec => {
        totals[rec.method] += monthData[rec.method] || 0;
        cumulativeMonth[rec.method] = totals[rec.method];
      });
      
      cumulativeData.push(cumulativeMonth);
    });

    return cumulativeData;
  };

  const cumulativeData = generateCumulativeData();

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'Cash': return '#10B981'; // Green
      case 'Debit Card': return '#3B82F6'; // Blue
      case 'Credit Card': return '#F59E0B'; // Yellow
      case 'EMI': return '#EF4444'; // Red
      default: return '#6B7280'; // Gray
    }
  };

  const calculateTotalImpact = (method: string) => {
    const rec = recommendations.find(r => r.method === method);
    return rec ? rec.totalCost - productCost : 0;
  };

  const getBestMethod = () => {
    return recommendations.reduce((best, current) => 
      current.totalCost < best.totalCost ? current : best
    );
  };

  const bestMethod = getBestMethod();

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
              <TrendingDown className="h-5 w-5 text-primary" />
              <span>Financial Impact Simulator</span>
            </div>
            <Badge variant="secondary" className="text-green-600 border-green-200 bg-green-50">
              Best: {bestMethod.method}
            </Badge>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick Impact Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {recommendations.map((rec, index) => (
              <motion.div
                key={rec.method}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="text-center p-3 bg-muted/50 rounded-lg"
              >
                <p className="text-sm font-medium text-foreground">{rec.method}</p>
                <p className="text-lg font-bold" style={{ color: getMethodColor(rec.method) }}>
                  ${rec.totalCost.toLocaleString()}
                </p>
                <p className="text-xs text-muted-foreground">
                  {calculateTotalImpact(rec.method) > 0 ? '+' : ''}
                  ${calculateTotalImpact(rec.method).toFixed(0)} extra
                </p>
              </motion.div>
            ))}
          </div>

          {/* Chart Tabs */}
          <Tabs defaultValue="monthly" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="monthly">Monthly Cash Flow</TabsTrigger>
              <TabsTrigger value="cumulative">Cumulative Impact</TabsTrigger>
            </TabsList>

            <TabsContent value="monthly" className="space-y-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={cashFlowData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(value) => `$${(value/1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Payment']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    {recommendations.map(rec => (
                      <Line
                        key={rec.method}
                        type="monotone"
                        dataKey={rec.method}
                        stroke={getMethodColor(rec.method)}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                        connectNulls={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
            </TabsContent>

            <TabsContent value="cumulative" className="space-y-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
              >
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={cumulativeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                      tickFormatter={(value) => `$${(value/1000).toFixed(0)}k`}
                    />
                    <Tooltip 
                      formatter={(value: number) => [`$${value.toLocaleString()}`, 'Total Paid']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    {recommendations.map(rec => (
                      <Line
                        key={rec.method}
                        type="monotone"
                        dataKey={rec.method}
                        stroke={getMethodColor(rec.method)}
                        strokeWidth={2}
                        dot={{ r: 4 }}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>
            </TabsContent>
          </Tabs>

          {/* Financial Health Alert */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
          >
            <div className="flex items-start space-x-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800 mb-1">Financial Health Impact</p>
                <p className="text-yellow-700">
                  The {bestMethod.method} option minimizes your total cost by ${(recommendations.reduce((max, rec) => Math.max(max, rec.totalCost), 0) - bestMethod.totalCost).toFixed(0)} compared to the most expensive option.
                </p>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default ImpactSimulator;