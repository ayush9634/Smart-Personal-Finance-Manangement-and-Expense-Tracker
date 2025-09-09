import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Target, Trophy, Coins, Star, Calendar, DollarSign, Award, Zap, TrendingUp } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import Confetti from 'react-confetti';

interface Goal {
  _id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  startDate: string;
  targetDate: string;
  status: 'active' | 'completed' | 'cancelled';
  xp: number;
  coins: number;
  badges: Array<{
    name: string;
    earnedAt: string;
    description: string;
  }>;
  streak: number;
  icon: string;
  monthlyTarget: number;
  progressPercentage: number;
  daysRemaining: number;
  monthlySavingsNeeded: number;
  level: {
    name: string;
    level: number;
  };
}

interface UserStats {
  totalXP: number;
  totalCoins: number;
  userLevel: {
    name: string;
    level: number;
    nextLevelXP: number | null;
  };
  totalBadges: number;
  uniqueBadges: number;
  completedGoals: number;
  activeGoals: number;
}

interface GoalsData {
  goals: Goal[];
  userStats: UserStats;
  badges: Array<{
    name: string;
    earnedAt: string;
    description: string;
  }>;
}

const SavingGoals = () => {
  const [goalsData, setGoalsData] = useState<GoalsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateGoal, setShowCreateGoal] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showIncrementDialog, setShowIncrementDialog] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<Goal | null>(null);
  const [incrementAmount, setIncrementAmount] = useState('');
  const [newGoal, setNewGoal] = useState({
    name: '',
    targetAmount: 0,
    targetDate: '',
    icon: 'Target',
    monthlyTarget: 0
  });
  const { toast } = useToast();

  const goalIcons = [
    'Target', 'Home', 'Car', 'Plane', 'GraduationCap', 'Heart', 
    'Gift', 'ShoppingBag', 'Laptop', 'Camera', 'Music', 'Book'
  ];

  useEffect(() => {
    fetchGoals();
  }, []);

  const fetchGoals = async () => {
    try {
      const response = await api.get('/goals');
      setGoalsData(response.data.data);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load goals",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const createGoal = async () => {
    if (!newGoal.name || newGoal.targetAmount <= 0 || !newGoal.targetDate) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await api.post('/goals/set', newGoal);
      
      toast({
        title: "Success",
        description: response.data.message,
      });
      
      setShowCreateGoal(false);
      setNewGoal({
        name: '',
        targetAmount: 0,
        targetDate: '',
        icon: 'Target',
        monthlyTarget: 0
      });
      
      fetchGoals();
    } catch (error) {
      toast({
        title: "Error", 
        description: "Failed to create goal",
        variant: "destructive",
      });
    }
  };

  const incrementSavings = async () => {
    if (!selectedGoal || !incrementAmount || Number(incrementAmount) <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid amount",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await api.put(`/goals/update/${selectedGoal._id}`, {
        incrementAmount: Number(incrementAmount)
      });

      // Show confetti if goal completed
      if (response.data.notifications?.some((n: string) => n.includes('completed'))) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 5000);
      }

      toast({
        title: "Success",
        description: response.data.message,
      });

      setShowIncrementDialog(false);
      setSelectedGoal(null);
      setIncrementAmount('');
      fetchGoals();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update savings",
        variant: "destructive",
      });
    }
  };

  const completeGoal = async (goalId: string) => {
    try {
      const response = await api.post(`/goals/complete/${goalId}`);
      
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 5000);

      toast({
        title: "Success",
        description: response.data.message,
      });
      
      fetchGoals();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to complete goal",
        variant: "destructive",
      });
    }
  };

  const getLevelColor = (levelName: string) => {
    switch (levelName) {
      case 'Bronze': return 'text-amber-600';
      case 'Silver': return 'text-gray-500';
      case 'Gold': return 'text-yellow-500';
      case 'Platinum': return 'text-purple-500';
      default: return 'text-primary';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'bg-success';
    if (percentage >= 75) return 'bg-primary';
    if (percentage >= 50) return 'bg-warning';
    return 'bg-muted';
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
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          colors={['#FFD166', '#FF6B6B', '#7C3AED', '#00C2FF']}
          numberOfPieces={200}
          recycle={false}
          gravity={0.3}
        />
      )}
      
      <div 
        className="min-h-screen"
        style={{
          background: 'linear-gradient(135deg, #7C3AED 0%, #FF6B6B 55%, #FFD166 100%)'
        }}
      >
        <div className="p-6">
          {/* Header with Gamified Stats */}
          <div className="flex items-center justify-between mb-8 text-white">
            <div>
              <h1 className="text-4xl font-bold">Saving Goals</h1>
              <p className="text-white/80 mt-2 text-lg">
                Level up your savings game! 🎮
              </p>
            </div>
            
            <Button 
              onClick={() => setShowCreateGoal(true)}
              className="bg-white/20 hover:bg-white/30 text-white border-white/30"
            >
              <Plus className="w-4 h-4 mr-2" />
              Create Goal
            </Button>
          </div>

          {/* User Stats Dashboard */}
          {goalsData && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
              >
                <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Star className="h-12 w-12 text-yellow-300" />
                      <div className="ml-4">
                        <p className="text-white/80">Level</p>
                        <p className={`text-2xl font-bold ${getLevelColor(goalsData.userStats.userLevel.name)}`}>
                          {goalsData.userStats.userLevel.name}
                        </p>
                        <p className="text-sm text-white/60">
                          {goalsData.userStats.totalXP} XP
                          {goalsData.userStats.userLevel.nextLevelXP && 
                            ` / ${goalsData.userStats.userLevel.nextLevelXP}`
                          }
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Coins className="h-12 w-12 text-yellow-400" />
                      <div className="ml-4">
                        <p className="text-white/80">Coins</p>
                        <p className="text-2xl font-bold text-yellow-400">
                          {goalsData.userStats.totalCoins}
                        </p>
                        <p className="text-sm text-white/60">Total earned</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
              >
                <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Trophy className="h-12 w-12 text-orange-400" />
                      <div className="ml-4">
                        <p className="text-white/80">Goals</p>
                        <p className="text-2xl font-bold text-orange-400">
                          {goalsData.userStats.completedGoals}
                        </p>
                        <p className="text-sm text-white/60">Completed</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Card className="bg-white/10 backdrop-blur-lg border-white/20 text-white">
                  <CardContent className="p-6">
                    <div className="flex items-center">
                      <Award className="h-12 w-12 text-purple-400" />
                      <div className="ml-4">
                        <p className="text-white/80">Badges</p>
                        <p className="text-2xl font-bold text-purple-400">
                          {goalsData.userStats.uniqueBadges}
                        </p>
                        <p className="text-sm text-white/60">Earned</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}

          {/* XP Progress Bar */}
          {goalsData?.userStats.userLevel.nextLevelXP && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mb-8"
            >
              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between text-white mb-2">
                    <span>Next Level Progress</span>
                    <span className="text-sm">
                      {goalsData.userStats.totalXP} / {goalsData.userStats.userLevel.nextLevelXP} XP
                    </span>
                  </div>
                  <Progress 
                    value={(goalsData.userStats.totalXP / goalsData.userStats.userLevel.nextLevelXP) * 100}
                    className="h-3 bg-white/20"
                  />
                </CardContent>
              </Card>
            </motion.div>
          )}

          {/* Goals Grid */}
          {goalsData?.goals.length ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              <AnimatePresence>
                {goalsData.goals.map((goal, index) => (
                  <motion.div
                    key={goal._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 + 0.6 }}
                    whileHover={{ scale: 1.05 }}
                    className="group"
                  >
                    <Card className="bg-white/90 backdrop-blur-lg border-white/30 overflow-hidden relative">
                      {goal.status === 'completed' && (
                        <div className="absolute top-2 right-2 z-10">
                          <Badge className="bg-success text-success-foreground">
                            <Trophy className="w-3 h-3 mr-1" />
                            Completed
                          </Badge>
                        </div>
                      )}
                      
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-white mr-3">
                              <Target className="w-5 h-5" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{goal.name}</CardTitle>
                              <CardDescription>
                                ${goal.savedAmount.toLocaleString()} / ${goal.targetAmount.toLocaleString()}
                              </CardDescription>
                            </div>
                          </div>
                        </div>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        {/* Progress Circle */}
                        <div className="relative w-24 h-24 mx-auto">
                          <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 24 24">
                            <circle
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="2"
                              fill="none"
                              className="text-muted"
                            />
                            <circle
                              cx="12"
                              cy="12"
                              r="10"
                              stroke="currentColor"
                              strokeWidth="2"
                              fill="none"
                              strokeDasharray={`${2 * Math.PI * 10}`}
                              strokeDashoffset={`${2 * Math.PI * 10 * (1 - goal.progressPercentage / 100)}`}
                              className="text-primary transition-all duration-300"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-lg font-bold">{Math.round(goal.progressPercentage)}%</span>
                          </div>
                        </div>

                        {/* Goal Stats */}
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Days Left</p>
                            <p className="font-semibold flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              {goal.daysRemaining}
                            </p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Monthly Need</p>
                            <p className="font-semibold flex items-center">
                              <TrendingUp className="w-3 h-3 mr-1" />
                              ${Math.round(goal.monthlySavingsNeeded).toLocaleString()}
                            </p>
                          </div>
                        </div>

                        {/* Rewards */}
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center text-yellow-600">
                            <Zap className="w-3 h-3 mr-1" />
                            {goal.xp} XP
                          </div>
                          <div className="flex items-center text-yellow-500">
                            <Coins className="w-3 h-3 mr-1" />
                            {goal.coins} Coins
                          </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-2">
                          {goal.status === 'active' && (
                            <>
                              <Button
                                size="sm"
                                onClick={() => {
                                  setSelectedGoal(goal);
                                  setShowIncrementDialog(true);
                                }}
                                className="flex-1 bg-primary/90 hover:bg-primary"
                              >
                                <Plus className="w-3 h-3 mr-1" />
                                Add Savings
                              </Button>
                              
                              {goal.progressPercentage < 100 && (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => completeGoal(goal._id)}
                                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                                >
                                  <Trophy className="w-3 h-3" />
                                </Button>
                              )}
                            </>
                          )}
                        </div>

                        {/* Badges */}
                        {goal.badges.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {goal.badges.map((badge, badgeIndex) => (
                              <Badge key={badgeIndex} variant="outline" className="text-xs">
                                {badge.name}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12 text-white"
            >
              <Target className="w-16 h-16 text-white/60 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold mb-2">No Goals Yet</h2>
              <p className="text-white/80 mb-6">
                Create your first savings goal and start earning XP and coins!
              </p>
              <Button 
                onClick={() => setShowCreateGoal(true)}
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Plus className="w-4 h-4 mr-2" />
                Create Your First Goal
              </Button>
            </motion.div>
          )}

          {/* Badges Section */}
          {goalsData?.badges.length ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <Card className="bg-white/10 backdrop-blur-lg border-white/20">
                <CardHeader>
                  <CardTitle className="text-white flex items-center">
                    <Award className="w-5 h-5 mr-2" />
                    Your Badges
                  </CardTitle>
                  <CardDescription className="text-white/80">
                    Achievements you've unlocked
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {goalsData.badges.map((badge, index) => (
                      <div key={index} className="text-center">
                        <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-2">
                          <Award className="w-8 h-8 text-white" />
                        </div>
                        <p className="text-sm font-semibold text-white">{badge.name}</p>
                        <p className="text-xs text-white/60">{badge.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ) : null}
        </div>
      </div>

      {/* Create Goal Dialog */}
      <Dialog open={showCreateGoal} onOpenChange={setShowCreateGoal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Create New Goal</DialogTitle>
            <DialogDescription>
              Set up a new savings goal and start earning rewards!
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="goalName">Goal Name</Label>
              <Input
                id="goalName"
                value={newGoal.name}
                onChange={(e) => setNewGoal(prev => ({ ...prev, name: e.target.value }))}
                placeholder="e.g., New Laptop, Vacation, Emergency Fund"
              />
            </div>

            <div>
              <Label htmlFor="targetAmount">Target Amount ($)</Label>
              <Input
                id="targetAmount"
                type="number"
                value={newGoal.targetAmount || ''}
                onChange={(e) => setNewGoal(prev => ({ ...prev, targetAmount: Number(e.target.value) }))}
                placeholder="10000"
              />
            </div>

            <div>
              <Label htmlFor="targetDate">Target Date</Label>
              <Input
                id="targetDate"
                type="date"
                value={newGoal.targetDate}
                onChange={(e) => setNewGoal(prev => ({ ...prev, targetDate: e.target.value }))}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div>
              <Label htmlFor="monthlyTarget">Monthly Savings Target ($)</Label>
              <Input
                id="monthlyTarget"
                type="number"
                value={newGoal.monthlyTarget || ''}
                onChange={(e) => setNewGoal(prev => ({ ...prev, monthlyTarget: Number(e.target.value) }))}
                placeholder="500"
              />
            </div>

            <div>
              <Label htmlFor="icon">Goal Icon</Label>
              <Select 
                value={newGoal.icon} 
                onValueChange={(value) => setNewGoal(prev => ({ ...prev, icon: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {goalIcons.map((icon) => (
                    <SelectItem key={icon} value={icon}>
                      {icon}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="outline" onClick={() => setShowCreateGoal(false)}>
                Cancel
              </Button>
              <Button onClick={createGoal} className="bg-gradient-to-r from-primary to-secondary">
                Create Goal
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Increment Savings Dialog */}
      <Dialog open={showIncrementDialog} onOpenChange={setShowIncrementDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Savings</DialogTitle>
            <DialogDescription>
              Add to your "{selectedGoal?.name}" goal
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="incrementAmount">Amount to Add ($)</Label>
              <Input
                id="incrementAmount"
                type="number"
                value={incrementAmount}
                onChange={(e) => setIncrementAmount(e.target.value)}
                placeholder="100"
                autoFocus
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowIncrementDialog(false);
                  setSelectedGoal(null);
                  setIncrementAmount('');
                }}
              >
                Cancel
              </Button>
              <Button onClick={incrementSavings} className="bg-gradient-to-r from-success to-primary">
                Add Savings
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default SavingGoals;