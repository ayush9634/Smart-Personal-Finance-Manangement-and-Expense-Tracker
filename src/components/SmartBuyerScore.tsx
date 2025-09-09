import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Star, Target, TrendingUp } from "lucide-react";
import Confetti from "react-confetti";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface SmartBuyerScoreProps {
  score: number;
  badge: string;
  newBadge?: boolean;
}

const SmartBuyerScore = ({ score, badge, newBadge = false }: SmartBuyerScoreProps) => {
  const [showConfetti, setShowConfetti] = useState(newBadge);

  useEffect(() => {
    if (newBadge) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [newBadge]);

  const getBadgeInfo = (badgeLevel: string) => {
    switch (badgeLevel) {
      case "Beginner Saver":
        return { icon: Target, color: "text-blue-500", bgColor: "bg-blue-100", nextThreshold: 50 };
      case "Deal Hunter":
        return { icon: Star, color: "text-yellow-500", bgColor: "bg-yellow-100", nextThreshold: 100 };
      case "Budget Master":
        return { icon: Trophy, color: "text-purple-500", bgColor: "bg-purple-100", nextThreshold: 200 };
      default:
        return { icon: Target, color: "text-gray-500", bgColor: "bg-gray-100", nextThreshold: 50 };
    }
  };

  const badgeInfo = getBadgeInfo(badge);
  const BadgeIcon = badgeInfo.icon;
  const progress = Math.min((score / badgeInfo.nextThreshold) * 100, 100);

  return (
    <>
      {showConfetti && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={200}
          colors={['#FFD166', '#FF6B6B', '#7C3AED', '#00C2FF']}
        />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="relative"
      >
        <Card className="relative overflow-hidden">
          {/* Gamified gradient background */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-600 via-pink-500 to-cyan-400 opacity-10" />
          
          <CardHeader className="relative z-10 pb-3">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <span className="text-lg font-bold">Smart Buyer Score</span>
              </div>
              <Badge 
                variant="secondary" 
                className={`${badgeInfo.bgColor} ${badgeInfo.color} border-0 font-bold`}
              >
                <BadgeIcon className="h-3 w-3 mr-1" />
                {badge}
              </Badge>
            </CardTitle>
          </CardHeader>

          <CardContent className="relative z-10 space-y-4">
            {/* Score Display */}
            <div className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-cyan-400 bg-clip-text text-transparent"
              >
                {score}
              </motion.div>
              <p className="text-sm text-muted-foreground">Total XP Points</p>
            </div>

            {/* Progress to Next Level */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress to next level</span>
                <span className="font-medium">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center">
                {badgeInfo.nextThreshold - score} XP until next badge
              </p>
            </div>

            {/* Achievement Hint */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="text-center p-3 bg-muted/50 rounded-lg"
            >
              <p className="text-xs text-muted-foreground">
                💡 <span className="font-medium">Pro tip:</span> Follow purchase recommendations to earn more XP!
              </p>
            </motion.div>

            {newBadge && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-center p-3 bg-gradient-to-r from-purple-500/10 to-cyan-500/10 rounded-lg border border-purple-200"
              >
                <p className="text-sm font-bold text-purple-600">🎉 New Badge Unlocked!</p>
                <p className="text-xs text-muted-foreground">You earned the {badge} badge!</p>
              </motion.div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </>
  );
};

export default SmartBuyerScore;