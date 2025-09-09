import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Target, AlertTriangle, CheckCircle, DollarSign, Settings } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

interface CategoryBudget {
  category: string;
  limit: number;
  used?: number;
}

interface Budget {
  _id?: string;
  month: string;
  totalBudget: number;
  categories: CategoryBudget[];
  alertSettings: {
    emailAlerts: boolean;
    smsAlerts: boolean;
    warningThreshold: number;
  };
  totalUsed?: number;
  utilizationPercentage?: number;
}

interface BudgetSummary {
  hasBudget: boolean;
  month: string;
  totalBudget?: number;
  totalUsed?: number;
  totalRemaining?: number;
  utilizationPercentage?: number;
  categories?: Array<{
    category: string;
    limit: number;
    used: number;
    remaining: number;
    percentUsed: number;
    status: 'safe' | 'warning' | 'exceeded';
  }>;
  alertSettings?: {
    emailAlerts: boolean;
    smsAlerts: boolean;
    warningThreshold: number;
  };
}

const BudgetManager = () => {
  const [budget, setBudget] = useState<Budget>({
    month: new Date().toISOString().slice(0, 7),
    totalBudget: 0,
    categories: [],
    alertSettings: {
      emailAlerts: true,
      smsAlerts: false,
      warningThreshold: 90
    }
  });
  const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [newCategory, setNewCategory] = useState({ category: '', limit: 0 });
  const { toast } = useToast();

  const commonCategories = [
    'Food', 'Transportation', 'Housing', 'Utilities', 'Entertainment',
    'Shopping', 'Healthcare', 'Education', 'Groceries', 'Gas'
  ];

  useEffect(() => {
    fetchBudgetSummary();
    fetchCurrentBudget();
  }, []);

  const fetchBudgetSummary = async () => {
    try {
      const response = await api.get('/budget/summary');
      setBudgetSummary(response.data.data);
    } catch (error) {
      console.error('Failed to fetch budget summary:', error);
    }
  };

  const fetchCurrentBudget = async () => {
    try {
      const currentMonth = new Date().toISOString().slice(0, 7);
      const response = await api.get(`/budget/get?month=${currentMonth}`);
      
      if (response.data.success && response.data.data) {
        setBudget(response.data.data);
      }
    } catch (error) {
      // Budget not found is expected for new users
      console.log('No budget found for current month');
    } finally {
      setIsLoading(false);
    }
  };

  const addCategory = () => {
    if (!newCategory.category || newCategory.limit <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid category name and limit",
        variant: "destructive",
      });
      return;
    }

    if (budget.categories.some(cat => cat.category === newCategory.category)) {
      toast({
        title: "Error",
        description: "Category already exists",
        variant: "destructive",
      });
      return;
    }

    setBudget(prev => ({
      ...prev,
      categories: [...prev.categories, { ...newCategory }]
    }));
    setNewCategory({ category: '', limit: 0 });
  };

  const removeCategory = (index: number) => {
    setBudget(prev => ({
      ...prev,
      categories: prev.categories.filter((_, i) => i !== index)
    }));
  };

  const updateCategoryLimit = (index: number, limit: number) => {
    setBudget(prev => ({
      ...prev,
      categories: prev.categories.map((cat, i) => 
        i === index ? { ...cat, limit } : cat
      )
    }));
  };

  const saveBudget = async () => {
    if (budget.totalBudget <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid total budget",
        variant: "destructive",
      });
      return;
    }

    if (budget.categories.length === 0) {
      toast({
        title: "Error", 
        description: "Please add at least one category budget",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      await api.post('/budget/set', budget);
      
      toast({
        title: "Success",
        description: "Budget saved successfully",
      });
      
      setShowBudgetForm(false);
      fetchBudgetSummary();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save budget",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'safe': return 'bg-success';
      case 'warning': return 'bg-warning';
      case 'exceeded': return 'bg-danger';
      default: return 'bg-primary';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'safe': return 'On Track';
      case 'warning': return 'Warning';
      case 'exceeded': return 'Exceeded';
      default: return 'Unknown';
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

  return (
    <DashboardLayout>
      <div className="p-6">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Budget Manager</h1>
            <p className="text-muted-foreground mt-2">
              Manage your monthly budgets and track spending limits
            </p>
          </div>
          
          <Dialog open={showBudgetForm} onOpenChange={setShowBudgetForm}>
            <DialogTrigger asChild>
              <Button className="btn-primary">
                <Plus className="w-4 h-4 mr-2" />
                {budgetSummary?.hasBudget ? 'Edit Budget' : 'Create Budget'}
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {budgetSummary?.hasBudget ? 'Edit' : 'Create'} Monthly Budget
                </DialogTitle>
                <DialogDescription>
                  Set up your budget limits for {budget.month}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Month and Total Budget */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="month">Month</Label>
                    <Input
                      id="month"
                      type="month"
                      value={budget.month}
                      onChange={(e) => setBudget(prev => ({ ...prev, month: e.target.value }))}
                    />
                  </div>
                  <div>
                    <Label htmlFor="totalBudget">Total Budget ($)</Label>
                    <Input
                      id="totalBudget"
                      type="number"
                      value={budget.totalBudget || ''}
                      onChange={(e) => setBudget(prev => ({ ...prev, totalBudget: Number(e.target.value) }))}
                      placeholder="Enter total budget"
                    />
                  </div>
                </div>

                {/* Alert Settings */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Settings className="w-4 h-4 mr-2" />
                      Alert Settings
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="emailAlerts">Email Alerts</Label>
                      <Switch
                        id="emailAlerts"
                        checked={budget.alertSettings.emailAlerts}
                        onCheckedChange={(checked) => 
                          setBudget(prev => ({
                            ...prev,
                            alertSettings: { ...prev.alertSettings, emailAlerts: checked }
                          }))
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label htmlFor="smsAlerts">SMS Alerts</Label>
                      <Switch
                        id="smsAlerts"
                        checked={budget.alertSettings.smsAlerts}
                        onCheckedChange={(checked) => 
                          setBudget(prev => ({
                            ...prev,
                            alertSettings: { ...prev.alertSettings, smsAlerts: checked }
                          }))
                        }
                      />
                    </div>
                    <div>
                      <Label htmlFor="warningThreshold">Warning Threshold (%)</Label>
                      <Input
                        id="warningThreshold"
                        type="number"
                        min="50"
                        max="100"
                        value={budget.alertSettings.warningThreshold}
                        onChange={(e) => 
                          setBudget(prev => ({
                            ...prev,
                            alertSettings: { ...prev.alertSettings, warningThreshold: Number(e.target.value) }
                          }))
                        }
                      />
                    </div>
                  </CardContent>
                </Card>

                {/* Category Budgets */}
                <div>
                  <h3 className="font-semibold mb-4">Category Budgets</h3>
                  
                  {/* Add New Category */}
                  <Card className="mb-4">
                    <CardContent className="p-4">
                      <div className="flex gap-3">
                        <Input
                          placeholder="Category name"
                          value={newCategory.category}
                          onChange={(e) => setNewCategory(prev => ({ ...prev, category: e.target.value }))}
                          onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                        />
                        <Input
                          type="number"
                          placeholder="Limit ($)"
                          value={newCategory.limit || ''}
                          onChange={(e) => setNewCategory(prev => ({ ...prev, limit: Number(e.target.value) }))}
                          onKeyPress={(e) => e.key === 'Enter' && addCategory()}
                        />
                        <Button onClick={addCategory} variant="outline">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      {/* Quick Add Categories */}
                      <div className="flex flex-wrap gap-2 mt-3">
                        {commonCategories.map((cat) => (
                          <Badge
                            key={cat}
                            variant="outline"
                            className="cursor-pointer hover:bg-primary hover:text-primary-foreground"
                            onClick={() => setNewCategory(prev => ({ ...prev, category: cat }))}
                          >
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Existing Categories */}
                  <div className="space-y-2">
                    {budget.categories.map((category, index) => (
                      <Card key={index}>
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <span className="font-medium flex-1">{category.category}</span>
                            <Input
                              type="number"
                              value={category.limit}
                              onChange={(e) => updateCategoryLimit(index, Number(e.target.value))}
                              className="w-32"
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removeCategory(index)}
                              className="text-danger hover:bg-danger hover:text-danger-foreground"
                            >
                              Remove
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button variant="outline" onClick={() => setShowBudgetForm(false)}>
                    Cancel
                  </Button>
                  <Button onClick={saveBudget} disabled={isSaving} className="btn-primary">
                    {isSaving ? 'Saving...' : 'Save Budget'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Budget Summary */}
        {budgetSummary?.hasBudget ? (
          <div className="space-y-6">
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="card-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <DollarSign className="h-8 w-8 text-primary" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Total Budget</p>
                        <p className="text-2xl font-bold">${budgetSummary.totalBudget?.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="card-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Target className="h-8 w-8 text-danger" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Total Spent</p>
                        <p className="text-2xl font-bold">${budgetSummary.totalUsed?.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="card-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <CheckCircle className="h-8 w-8 text-success" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Remaining</p>
                        <p className="text-2xl font-bold">${budgetSummary.totalRemaining?.toLocaleString()}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="card-elegant">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <AlertTriangle className="h-8 w-8 text-warning" />
                      <div className="ml-4">
                        <p className="text-sm font-medium text-muted-foreground">Usage</p>
                        <p className="text-2xl font-bold">{Math.round(budgetSummary.utilizationPercentage || 0)}%</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Overall Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="card-elegant">
                <CardHeader>
                  <CardTitle>Overall Budget Progress</CardTitle>
                  <CardDescription>
                    ${budgetSummary.totalUsed?.toLocaleString()} of ${budgetSummary.totalBudget?.toLocaleString()} used
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress 
                    value={budgetSummary.utilizationPercentage || 0} 
                    className="h-4"
                  />
                </CardContent>
              </Card>
            </motion.div>

            {/* Category Breakdown */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="card-elegant">
                <CardHeader>
                  <CardTitle>Category Breakdown</CardTitle>
                  <CardDescription>Track spending by category</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {budgetSummary.categories?.map((category, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{category.category}</span>
                            <Badge variant={category.status === 'safe' ? 'default' : 'destructive'}>
                              {getStatusText(category.status)}
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            ${category.used.toLocaleString()} / ${category.limit.toLocaleString()}
                          </span>
                        </div>
                        <Progress 
                          value={Math.min(category.percentUsed, 100)} 
                          className="h-3"
                        />
                        <div className="text-sm text-muted-foreground">
                          {Math.round(category.percentUsed)}% used • ${category.remaining.toLocaleString()} remaining
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-12"
          >
            <Target className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-2xl font-semibold mb-2">No Budget Set</h2>
            <p className="text-muted-foreground mb-6">
              Start by creating your first monthly budget to track your spending
            </p>
            <Button onClick={() => setShowBudgetForm(true)} className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Budget
            </Button>
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default BudgetManager;
