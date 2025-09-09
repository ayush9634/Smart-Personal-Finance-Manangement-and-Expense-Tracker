import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string;
  change: string;
  icon: LucideIcon;
  trend: 'up' | 'down' | 'neutral';
  delay?: number;
}

const StatsCard = ({ title, value, change, icon: Icon, trend, delay = 0 }: StatsCardProps) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return 'text-success';
      case 'down':
        return 'text-danger';
      default:
        return 'text-muted-foreground';
    }
  };

  const getCardBg = () => {
    switch (trend) {
      case 'up':
        return 'bg-gradient-to-br from-success/5 to-success/10';
      case 'down':
        return 'bg-gradient-to-br from-danger/5 to-danger/10';
      default:
        return 'bg-gradient-to-br from-primary/5 to-secondary/10';
    }
  };

  return (
    <motion.div
      className={`stats-card ${getCardBg()}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ scale: 1.02 }}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
          <p className="text-2xl font-bold text-foreground">{value}</p>
          <p className={`text-sm font-medium ${getTrendColor()} flex items-center mt-1`}>
            {change}
          </p>
        </div>
        <div className={`p-3 rounded-xl ${
          trend === 'up' 
            ? 'bg-gradient-to-r from-success to-success/80' 
            : trend === 'down' 
            ? 'bg-gradient-to-r from-danger to-danger/80'
            : 'bg-gradient-to-r from-primary to-secondary'
        }`}>
          <Icon className="h-6 w-6 text-white" />
        </div>
      </div>
    </motion.div>
  );
};

export default StatsCard;