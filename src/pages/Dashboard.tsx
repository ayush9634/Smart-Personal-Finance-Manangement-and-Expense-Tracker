import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import DashboardLayout from "@/components/DashboardLayout";
import StatsCard from "@/components/StatsCard";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Wallet, TrendingUp, TrendingDown, DollarSign } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface DashboardData {
  totalIncome: number;
  totalExpense: number;
  balance: number;
  monthlyExpenses: Array<{ month: string; amount: number; income?: number }>;
  categorySplit: Record<string, number>;
}

const Dashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("This Month");
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await api.get('/dashboard/summary');
      setDashboardData(response.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load dashboard data",
        variant: "destructive",
      });
      // Fallback to mock data
      setDashboardData({
        totalIncome: 8500,
        totalExpense: 3200,
        balance: 5300,
        monthlyExpenses: [
          { month: 'Jul', amount: 2800, income: 7500 },
          { month: 'Aug', amount: 3200, income: 8500 },
          { month: 'Sep', amount: 2900, income: 7800 },
          { month: 'Oct', amount: 3100, income: 8200 },
          { month: 'Nov', amount: 3200, income: 8500 },
          { month: 'Dec', amount: 3500, income: 9000 },
        ],
        categorySplit: { 
          "Food & Dining": 1200, 
          "Transportation": 800, 
          "Shopping": 600, 
          "Bills & Utilities": 400, 
          "Entertainment": 200 
        }
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (!dashboardData) return null;

  const statsData = [
    {
      title: "Total Balance",
      value: `$${dashboardData.balance.toLocaleString()}`,
      change: `+$${Math.round(dashboardData.totalIncome - dashboardData.totalExpense)} this month`,
      icon: Wallet,
      trend: 'up' as const
    },
    {
      title: "Total Income",
      value: `$${dashboardData.totalIncome.toLocaleString()}`,
      change: "+12.5% from last month",
      icon: TrendingUp,
      trend: 'up' as const
    },
    {
      title: "Total Expenses",
      value: `$${dashboardData.totalExpense.toLocaleString()}`,
      change: "-8.2% from last month",
      icon: TrendingDown,
      trend: 'down' as const
    },
    {
      title: "Savings Rate",
      value: `${Math.round(((dashboardData.totalIncome - dashboardData.totalExpense) / dashboardData.totalIncome) * 100)}%`,
      change: "+4.3% improvement",
      icon: DollarSign,
      trend: 'up' as const
    }
  ];

  const monthlyData = dashboardData.monthlyExpenses.map(item => ({
    month: item.month,
    income: item.income || 0,
    expenses: item.amount
  }));

  const categoryData = Object.entries(dashboardData.categorySplit).map(([name, value], index) => ({
    name,
    value,
    color: ['#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'][index % 5]
  }));

  const trendData = monthlyData.map(item => ({
    month: item.month,
    balance: item.income - item.expenses
  }));

  return (
    <DashboardLayout>
      <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {statsData.map((stat, index) => (
              <StatsCard
                key={stat.title}
                title={stat.title}
                value={stat.value}
                change={stat.change}
                icon={stat.icon}
                trend={stat.trend}
                delay={index * 0.1}
              />
            ))}
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Expense Categories Pie Chart */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <Card className="card-elegant">
                <CardHeader>
                  <CardTitle>Expense Categories</CardTitle>
                  <CardDescription>Your spending breakdown for this month</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={100}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value) => [`$${value}`, 'Amount']}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    {categoryData.map((item, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: item.color }}
                        ></div>
                        <span className="text-sm text-muted-foreground">{item.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Monthly Income vs Expenses */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <Card className="card-elegant">
                <CardHeader>
                  <CardTitle>Monthly Overview</CardTitle>
                  <CardDescription>Income vs Expenses over time</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="month" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <Tooltip 
                        formatter={(value) => [`$${value}`, '']}
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '8px'
                        }}
                      />
                      <Bar dataKey="income" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="expenses" fill="hsl(var(--danger))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Balance Trend */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <Card className="card-elegant">
              <CardHeader>
                <CardTitle>Balance Trend</CardTitle>
                <CardDescription>Your account balance growth over the past 6 months</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis 
                      dataKey="month" 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))"
                      fontSize={12}
                    />
                    <Tooltip 
                      formatter={(value) => [`$${value}`, 'Balance']}
                      contentStyle={{
                        backgroundColor: 'hsl(var(--card))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px'
                      }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="balance" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: 'hsl(var(--primary))', strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6, stroke: 'hsl(var(--primary))', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>
    </DashboardLayout>
  );
};

export default Dashboard;